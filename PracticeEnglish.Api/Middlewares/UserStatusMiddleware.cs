using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Security.Claims;
using System.Text.Json;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Middlewares;

public class UserStatusMiddleware(RequestDelegate next)
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public async Task InvokeAsync(
        HttpContext context,
        IUserSecurityCacheService securityCache,
        IRedisCacheService redisCache,
        IAnalyticsService analyticsService)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            var sidRaw = context.User.FindFirstValue(JwtRegisteredClaimNames.Sid);
            if (Guid.TryParse(sidRaw, out var sessionId))
            {
                var revokedFlag = await redisCache.GetAsync<string>(
                    CacheKeys.Security.RevokedSession(sessionId),
                    context.RequestAborted);
                if (!string.IsNullOrEmpty(revokedFlag))
                {
                    context.Response.StatusCode = (int)HttpStatusCode.Unauthorized;
                    context.Response.ContentType = "application/json";

                    var response = ApiResponse.FailureResult(
                        "Phiên đăng nhập đã hết hiệu lực hoặc bị thu hồi.",
                        ["SESSION_REVOKED"]);
                    await context.Response.WriteAsync(JsonSerializer.Serialize(response, JsonOptions));
                    return;
                }
            }

            var userId = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!string.IsNullOrWhiteSpace(userId))
            {
                var snapshot = await securityCache.GetUserSecurityAsync(userId, context.RequestAborted);
                if (snapshot is null || !snapshot.IsActive)
                {
                    var message = snapshot?.GetLockedMessage() ?? "Tài khoản của bạn đã bị khóa.";
                    context.Response.StatusCode = (int)HttpStatusCode.Forbidden;
                    context.Response.ContentType = "application/json";

                    var response = ApiResponse.FailureResult(message, [PermissionAuthorizationHandler.AccountLockedCode]);
                    await context.Response.WriteAsync(JsonSerializer.Serialize(response, JsonOptions));
                    return;
                }

                context.Items[RateLimitPolicies.SecuritySnapshotItemKey] = snapshot;

                if (!snapshot.Permissions.Contains(AppPermissions.AdminPanel.Access))
                {
                    await analyticsService.RecordDailyActiveAsync(userId, context.RequestAborted);
                }
            }
        }

        await next(context);
    }
}
