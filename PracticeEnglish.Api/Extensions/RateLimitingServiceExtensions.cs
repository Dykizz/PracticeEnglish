using System.Globalization;
using System.Net;
using System.Security.Claims;
using System.Text.Json;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.RateLimiting;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Helpers;

namespace PracticeEnglish.Api.Extensions;

public static class RateLimitingServiceExtensions
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public static IServiceCollection AddAppRateLimiting(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var section = configuration.GetSection(RateLimitSettings.SectionName);
        services.Configure<RateLimitSettings>(section);

        var settings = section.Get<RateLimitSettings>() ?? new RateLimitSettings();

        services.Configure<ForwardedHeadersOptions>(options =>
        {
            options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
            options.KnownIPNetworks.Clear();
            options.KnownProxies.Clear();
        });

        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

            options.OnRejected = async (context, cancellationToken) =>
            {
                var httpContext = context.HttpContext;
                var tier = ResolveRoleTier(httpContext);
                var policy = httpContext.Items.TryGetValue(RateLimitPolicies.TriggeredPolicyItemKey, out var policyObj)
                    && policyObj is string policyName
                    ? policyName
                    : RateLimitPolicies.Global;

                var retryAfterSeconds = context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter)
                    ? Math.Max(1, (int)Math.Ceiling(retryAfter.TotalSeconds))
                    : 15;

                var logger = httpContext.RequestServices
                    .GetService<ILoggerFactory>()
                    ?.CreateLogger("PracticeEnglish.Api.RateLimiting");
                var actor = httpContext.User.FindFirstValue(ClaimTypes.NameIdentifier) ?? ResolveClientIp(httpContext);
                logger?.LogWarning(
                    "Rate limit exceeded: Policy={Policy}, Tier={Tier}, Actor={Actor}, Method={Method}, Path={Path}, RetryAfter={RetryAfter}s",
                    policy, tier, actor, httpContext.Request.Method, httpContext.Request.Path, retryAfterSeconds);

                httpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;
                httpContext.Response.ContentType = "application/json";
                httpContext.Response.Headers.RetryAfter = retryAfterSeconds.ToString(CultureInfo.InvariantCulture);
                httpContext.Response.Headers["X-RateLimit-Policy"] = policy;
                httpContext.Response.Headers["X-RateLimit-Tier"] = tier.ToString();

                var message = BuildRejectionMessage(policy, retryAfterSeconds);
                var response = ApiResponse.FailureResult(message, [RateLimitPolicies.RateLimitExceededCode]);
                await httpContext.Response.WriteAsync(
                    JsonSerializer.Serialize(response, JsonOptions),
                    cancellationToken);
            };

            if (!settings.Enabled)
            {
                options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(_ =>
                    RateLimitPartition.GetNoLimiter("disabled"));
                return;
            }

            options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
            {
                if (HttpMethods.IsOptions(httpContext.Request.Method))
                {
                    return RateLimitPartition.GetNoLimiter("cors-preflight");
                }

                if (httpContext.Request.Path.StartsWithSegments("/hubs", StringComparison.OrdinalIgnoreCase))
                {
                    return RateLimitPartition.GetNoLimiter("signalr-hub");
                }

                if (httpContext.GetEndpoint()?.Metadata.GetMetadata<DisableRateLimitingAttribute>() is not null)
                {
                    return RateLimitPartition.GetNoLimiter("endpoint-disabled");
                }

                return CreateSlidingWindowPartition(
                    httpContext,
                    RateLimitPolicies.Global,
                    settings.Global);
            });

            options.AddPolicy(RateLimitPolicies.AuthStrict, httpContext =>
                CreateFixedIpSlidingWindowPartition(
                    httpContext,
                    RateLimitPolicies.AuthStrict,
                    settings.AuthStrict));

            options.AddPolicy(RateLimitPolicies.AiHeavy, httpContext =>
                CreateTokenBucketPartition(
                    httpContext,
                    RateLimitPolicies.AiHeavy,
                    settings.AiHeavy));

            options.AddPolicy(RateLimitPolicies.TtsSynthesis, httpContext =>
                CreateTokenBucketPartition(
                    httpContext,
                    RateLimitPolicies.TtsSynthesis,
                    settings.TtsSynthesis));

            options.AddPolicy(RateLimitPolicies.WriteMutation, httpContext =>
                CreateSlidingWindowPartition(
                    httpContext,
                    RateLimitPolicies.WriteMutation,
                    settings.WriteMutation));

            options.AddPolicy(RateLimitPolicies.FeedbackSubmit, httpContext =>
                CreateSlidingWindowPartition(
                    httpContext,
                    RateLimitPolicies.FeedbackSubmit,
                    settings.FeedbackSubmit));
        });

        return services;
    }

    private static RateLimitPartition<string> CreateFixedIpSlidingWindowPartition(
        HttpContext httpContext,
        string policyName,
        FixedIpSlidingWindowOptions options)
    {
        httpContext.Items[RateLimitPolicies.TriggeredPolicyItemKey] = policyName;

        var clientIp = ResolveClientIp(httpContext);
        var partitionKey = $"{policyName}:ip:{clientIp}";

        return RateLimitPartition.GetSlidingWindowLimiter(partitionKey, _ => new SlidingWindowRateLimiterOptions
        {
            PermitLimit = Math.Max(1, options.PermitLimit),
            Window = TimeSpan.FromSeconds(Math.Max(1, options.WindowSeconds)),
            SegmentsPerWindow = Math.Max(1, options.SegmentsPerWindow),
            QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
            QueueLimit = 0,
            AutoReplenishment = true
        });
    }

    private static RateLimitPartition<string> CreateSlidingWindowPartition(
        HttpContext httpContext,
        string policyName,
        SlidingWindowTierOptions options)
    {
        httpContext.Items[RateLimitPolicies.TriggeredPolicyItemKey] = policyName;

        var tier = ResolveRoleTier(httpContext);
        var partitionKey = BuildPartitionKey(httpContext, policyName, tier);

        return RateLimitPartition.GetSlidingWindowLimiter(partitionKey, _ => new SlidingWindowRateLimiterOptions
        {
            PermitLimit = Math.Max(1, options.GetLimit(tier)),
            Window = TimeSpan.FromSeconds(Math.Max(1, options.WindowSeconds)),
            SegmentsPerWindow = Math.Max(1, options.SegmentsPerWindow),
            QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
            QueueLimit = 0,
            AutoReplenishment = true
        });
    }

    private static RateLimitPartition<string> CreateTokenBucketPartition(
        HttpContext httpContext,
        string policyName,
        TokenBucketTierOptions options)
    {
        var tier = ResolveRoleTier(httpContext);
        if (tier == RateLimitRoleTier.Guest)
        {
            // Nhường cho UseAuthorization trả về 401 Unauthorized thay vì tạo bucket hoặc trả 429
            return RateLimitPartition.GetNoLimiter("guest-unauth");
        }

        httpContext.Items[RateLimitPolicies.TriggeredPolicyItemKey] = policyName;

        var partitionKey = BuildPartitionKey(httpContext, policyName, tier);
        var quota = options.GetQuota(tier);

        return RateLimitPartition.GetTokenBucketLimiter(partitionKey, _ => new TokenBucketRateLimiterOptions
        {
            TokenLimit = Math.Max(1, quota.TokenLimit),
            TokensPerPeriod = Math.Max(1, quota.TokensPerPeriod),
            ReplenishmentPeriod = TimeSpan.FromSeconds(Math.Max(1, options.ReplenishmentPeriodSeconds)),
            QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
            QueueLimit = 0,
            AutoReplenishment = true
        });
    }

    private static string BuildPartitionKey(
        HttpContext httpContext,
        string policyName,
        RateLimitRoleTier tier)
    {
        var tierName = tier.ToString().ToLowerInvariant();
        if (httpContext.User.Identity?.IsAuthenticated == true)
        {
            var userId = httpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!string.IsNullOrWhiteSpace(userId))
            {
                return $"{policyName}:{tierName}:user:{userId}";
            }
        }

        var clientIp = ResolveClientIp(httpContext);
        return $"{policyName}:{tierName}:ip:{clientIp}";
    }

    private static RateLimitRoleTier ResolveRoleTier(HttpContext httpContext)
    {
        if (httpContext.User.Identity?.IsAuthenticated != true)
        {
            return RateLimitRoleTier.Guest;
        }

        if (httpContext.Items.TryGetValue(RateLimitPolicies.SecuritySnapshotItemKey, out var obj)
            && obj is UserSecuritySnapshot snapshot)
        {
            if (snapshot.EffectiveLevel >= AppRoles.AdminLevel)
                return RateLimitRoleTier.Admin;
            if (snapshot.EffectiveLevel >= AppRoles.ModeratorLevel)
                return RateLimitRoleTier.Staff;
            return RateLimitRoleTier.Member;
        }

        return RateLimitRoleTier.Member;
    }

    private static string ResolveClientIp(HttpContext httpContext)
    {
        var cfIp = httpContext.Request.Headers["CF-Connecting-IP"].FirstOrDefault();
        if (IPAddress.TryParse(cfIp?.Trim(), out var parsedCfIp))
        {
            return NormalizeIp(parsedCfIp);
        }

        return httpContext.Connection.RemoteIpAddress is { } remoteIp
            ? NormalizeIp(remoteIp)
            : "unknown";
    }

    private static string NormalizeIp(IPAddress address)
    {
        return address.IsIPv4MappedToIPv6
            ? address.MapToIPv4().ToString()
            : address.ToString();
    }

    private static string BuildRejectionMessage(string policy, int retryAfterSeconds) => policy switch
    {
        RateLimitPolicies.AuthStrict =>
            $"Bạn thao tác đăng nhập/làm mới phiên quá nhanh. Vui lòng thử lại sau {retryAfterSeconds} giây.",
        RateLimitPolicies.AiHeavy =>
            $"Bạn đã đạt giới hạn lượt chấm/sinh nội dung AI trong phút này. Vui lòng đợi {retryAfterSeconds} giây trước khi thử lại.",
        RateLimitPolicies.TtsSynthesis =>
            $"Bạn đã đạt giới hạn lượt tạo âm thanh. Vui lòng đợi {retryAfterSeconds} giây trước khi thử lại.",
        RateLimitPolicies.WriteMutation =>
            $"Bạn gửi quá nhiều yêu cầu lưu/nộp dữ liệu trong thời gian ngắn. Vui lòng thử lại sau {retryAfterSeconds} giây.",
        RateLimitPolicies.FeedbackSubmit =>
            $"Bạn đã gửi quá nhiều góp ý trong thời gian ngắn. Vui lòng thử lại sau {retryAfterSeconds} giây.",
        _ =>
            $"Hệ thống đang nhận quá nhiều yêu cầu từ bạn. Vui lòng chậm lại và thử lại sau {retryAfterSeconds} giây."
    };
}
