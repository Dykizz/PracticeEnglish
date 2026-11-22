using Google.Apis.Auth;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class AuthService(
    AppDbContext context,
    UserManager<AppUser> userManager,
    ITokenService tokenService,
    IUserSecurityCacheService securityCache,
    IRedisCacheService redisCache,
    ICreditService creditService,
    IConfiguration config) : IAuthService
{
    private const int DefaultMaxActiveSessions = 5;
    private static readonly TimeSpan RotationGraceWindow = TimeSpan.FromSeconds(15);
    private static readonly TimeSpan SessionRetentionPeriod = TimeSpan.FromDays(30);

    public async Task<(UserDto User, string RefreshToken, DateTime RefreshTokenExpiry)> LoginWithGoogleAsync(
        string idToken,
        SessionClientInfo clientInfo,
        CancellationToken cancellationToken = default)
    {
        var clientId = config["Authentication:Google:ClientId"]
            ?? throw new InvalidOperationException("Google ClientId chưa được cấu hình.");

        var additionalClientIds = config
            .GetSection("Authentication:Google:AdditionalClientIds")
            .Get<string[]>() ?? [];

        var validAudiences = new[] { clientId }
            .Concat(additionalClientIds.Where(id => !string.IsNullOrWhiteSpace(id)))
            .Distinct(StringComparer.Ordinal)
            .ToArray();

        var settings = new GoogleJsonWebSignature.ValidationSettings
        {
            Audience = validAudiences
        };

        var payload = await GoogleJsonWebSignature.ValidateAsync(idToken, settings);

        const string provider = "Google";
        var loginInfo = new UserLoginInfo(provider, payload.Subject, provider);
        var user = await userManager.FindByLoginAsync(loginInfo.LoginProvider, loginInfo.ProviderKey);

        if (user == null)
        {
            user = await userManager.FindByEmailAsync(payload.Email);
            if (user == null)
            {
                user = new AppUser
                {
                    UserName = payload.Email,
                    Email = payload.Email,
                    FullName = payload.Name ?? string.Empty,
                    AvatarUrl = payload.Picture,
                    EmailConfirmed = payload.EmailVerified,
                    CreatedAt = DateTime.UtcNow
                };

                (await userManager.CreateAsync(user)).ThrowIfFailed();
            }
            else
            {
                if (!payload.EmailVerified)
                    throw new UnauthorizedAccessException("Tài khoản Google chưa xác thực email để liên kết.");

                user.EmailConfirmed = true;
                if (string.IsNullOrWhiteSpace(user.FullName) && !string.IsNullOrWhiteSpace(payload.Name))
                {
                    user.FullName = payload.Name;
                }
            }

            (await userManager.AddLoginAsync(user, loginInfo)).ThrowIfFailed();
        }

        if (!user.IsActive)
        {
            var reason = string.IsNullOrWhiteSpace(user.LockedReason)
                ? "Tài khoản của bạn đã bị khóa."
                : $"Tài khoản của bạn đã bị khóa: {user.LockedReason}";
            throw new ForbiddenException(reason, [PermissionAuthorizationHandler.AccountLockedCode]);
        }

        if (!string.IsNullOrEmpty(payload.Picture) && user.AvatarUrl != payload.Picture)
        {
            user.AvatarUrl = payload.Picture;
        }

        var now = DateTime.UtcNow;
        user.LastLoginAt = now;
        await userManager.UpdateAsync(user);

        var (session, refreshToken) = await CreateSessionWithSoftLimitAsync(user.Id, clientInfo, now, cancellationToken);
        var expiry = session.ExpiresAt;

        var currentRoles = (await userManager.GetRolesAsync(user)).ToList();
        if (!currentRoles.Contains(AppRoles.User))
        {
            await userManager.AddToRoleAsync(user, AppRoles.User);
            currentRoles.Add(AppRoles.User);
        }

        var adminEmails = config.GetSection("AdminSettings:AdminEmails").Get<string[]>() ?? [];
        var isAdminByConfig = !string.IsNullOrEmpty(user.Email) &&
            adminEmails.Any(e => string.Equals(e, user.Email, StringComparison.OrdinalIgnoreCase));

        var totalSuperAdmins = (await userManager.GetUsersInRoleAsync(AppRoles.SuperAdmin)).Count;
        if (isAdminByConfig || totalSuperAdmins == 0)
        {
            if (!currentRoles.Contains(AppRoles.SuperAdmin))
            {
                await userManager.AddToRoleAsync(user, AppRoles.SuperAdmin);
                currentRoles.Add(AppRoles.SuperAdmin);
            }
        }

        await securityCache.InvalidateUserAsync(user.Id, cancellationToken);
        await creditService.EnsureWalletExistsAsync(user.Id);
        var snapshot = await securityCache.GetUserSecurityAsync(user.Id, cancellationToken);

        var token = tokenService.CreateToken(user, session.Id, snapshot?.Roles.ToList() ?? currentRoles);
        return (user.ToDto(token, snapshot), refreshToken, expiry);
    }

    public async Task<RefreshTokenResult> RefreshTokenAsync(
        string oldRefreshToken,
        SessionClientInfo clientInfo,
        CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var oldHash = tokenService.HashRefreshToken(oldRefreshToken);

        var session = await context.UserSessions
            .Include(s => s.User)
            .FirstOrDefaultAsync(
                s => s.TokenHash == oldHash || s.PreviousTokenHash == oldHash,
                cancellationToken);

        if (session == null || session.RevokedAt != null || session.ExpiresAt <= now || !session.User.IsActive)
        {
            throw new UnauthorizedAccessException("Refresh token không hợp lệ, đã hết hạn hoặc tài khoản đã bị khóa.");
        }

        string? newRefreshToken = null;
        DateTime? newExpiry = null;

        if (session.PreviousTokenHash == oldHash && session.TokenHash != oldHash)
        {
            // Grace window ngắn (15s) cho các request refresh đồng thời từ nhiều tab
            if (session.RotatedAt.HasValue && (now - session.RotatedAt.Value) <= RotationGraceWindow)
            {
                session.LastUsedAt = now;
                await context.SaveChangesAsync(cancellationToken);
            }
            else
            {
                session.RevokedAt = now;
                session.RevokedReason = "TokenReuseDetected";
                await context.SaveChangesAsync(cancellationToken);

                await redisCache.SetAsync(
                    CacheKeys.Security.RevokedSession(session.Id),
                    "1",
                    tokenService.GetAccessTokenLifetime(),
                    ct: cancellationToken);

                throw new UnauthorizedAccessException("Phát hiện sử dụng lại refresh token cũ. Phiên đã bị thu hồi.");
            }
        }
        else
        {
            newRefreshToken = tokenService.GenerateRefreshToken();
            var refreshDurationDays = double.Parse(config["JwtSettings:RefreshTokenDurationInDays"] ?? "7");
            newExpiry = now.AddDays(refreshDurationDays);

            session.PreviousTokenHash = oldHash;
            session.TokenHash = tokenService.HashRefreshToken(newRefreshToken);
            session.RotatedAt = now;
            session.LastUsedAt = now;
            session.ExpiresAt = newExpiry.Value;

            if (!string.IsNullOrWhiteSpace(clientInfo.UserAgent))
            {
                var (deviceName, browser, os) = DeviceInfoParser.ParseUserAgent(clientInfo.UserAgent);
                session.DeviceName = deviceName;
                session.Browser = browser;
                session.OperatingSystem = os;
                session.UserAgent = DeviceInfoParser.Truncate(clientInfo.UserAgent, 512);
            }

            if (!string.IsNullOrWhiteSpace(clientInfo.IpAddress))
            {
                session.IpAddress = DeviceInfoParser.Truncate(clientInfo.IpAddress, 64);
            }

            await context.SaveChangesAsync(cancellationToken);
        }

        await securityCache.InvalidateUserAsync(session.UserId, cancellationToken);
        await creditService.EnsureWalletExistsAsync(session.UserId);
        var snapshot = await securityCache.GetUserSecurityAsync(session.UserId, cancellationToken);

        var token = tokenService.CreateToken(session.User, session.Id, snapshot?.Roles.ToList());
        return new RefreshTokenResult(session.User.ToDto(token, snapshot), newRefreshToken, newExpiry);
    }

    public async Task RevokeTokenAsync(
        string? refreshToken,
        Guid? currentSessionId = null,
        CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        UserSession? session = null;

        if (!string.IsNullOrEmpty(refreshToken))
        {
            var tokenHash = tokenService.HashRefreshToken(refreshToken);
            session = await context.UserSessions
                .FirstOrDefaultAsync(
                    s => s.TokenHash == tokenHash || s.PreviousTokenHash == tokenHash,
                    cancellationToken);
        }

        if (session == null && currentSessionId.HasValue)
        {
            session = await context.UserSessions
                .FirstOrDefaultAsync(s => s.Id == currentSessionId.Value, cancellationToken);
        }

        if (session == null) return;

        if (session.RevokedAt == null)
        {
            session.RevokedAt = now;
            session.RevokedReason = "UserLogout";
            await context.SaveChangesAsync(cancellationToken);
        }

        await redisCache.SetAsync(
            CacheKeys.Security.RevokedSession(session.Id),
            "1",
            tokenService.GetAccessTokenLifetime(),
            ct: cancellationToken);
        await securityCache.InvalidateUserAsync(session.UserId, cancellationToken);
    }

    internal async Task<(UserSession Session, string RefreshToken)> CreateSessionWithSoftLimitAsync(
        string userId,
        SessionClientInfo clientInfo,
        DateTime now,
        CancellationToken cancellationToken = default)
    {
        var refreshToken = tokenService.GenerateRefreshToken();
        var refreshDurationDays = double.Parse(config["JwtSettings:RefreshTokenDurationInDays"] ?? "7");
        var expiry = now.AddDays(refreshDurationDays);

        // Dọn dẹp các phiên đã hết hạn hoặc bị thu hồi quá 30 ngày của người dùng
        var retentionCutoff = now.Subtract(SessionRetentionPeriod);
        await context.UserSessions
            .Where(s => s.UserId == userId && (s.ExpiresAt <= retentionCutoff || (s.RevokedAt != null && s.RevokedAt <= retentionCutoff)))
            .ExecuteDeleteAsync(cancellationToken);

        // Giới hạn mềm số thiết bị đồng thời: thu hồi phiên ít dùng nhất nếu đạt ngưỡng
        var maxSessions = int.TryParse(config["JwtSettings:MaxActiveSessionsPerUser"], out var configuredMax) && configuredMax > 0
            ? configuredMax
            : DefaultMaxActiveSessions;

        var activeSessions = await context.UserSessions
            .Where(s => s.UserId == userId && s.RevokedAt == null && s.ExpiresAt > now)
            .OrderBy(s => s.LastUsedAt)
            .ThenBy(s => s.CreatedAt)
            .ToListAsync(cancellationToken);

        var evictedIds = new List<Guid>();
        var excessCount = activeSessions.Count - maxSessions + 1;
        if (excessCount > 0)
        {
            foreach (var evicted in activeSessions.Take(excessCount))
            {
                evicted.RevokedAt = now;
                evicted.RevokedReason = "MaxSessionsExceeded";
                evictedIds.Add(evicted.Id);
            }
        }

        var (deviceName, browser, os) = DeviceInfoParser.ParseUserAgent(clientInfo.UserAgent);
        var session = new UserSession
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            TokenHash = tokenService.HashRefreshToken(refreshToken),
            DeviceName = deviceName,
            Browser = browser,
            OperatingSystem = os,
            UserAgent = DeviceInfoParser.Truncate(clientInfo.UserAgent, 512),
            IpAddress = DeviceInfoParser.Truncate(clientInfo.IpAddress, 64),
            CreatedAt = now,
            LastUsedAt = now,
            ExpiresAt = expiry
        };

        context.UserSessions.Add(session);
        await context.SaveChangesAsync(cancellationToken);

        if (evictedIds.Count > 0)
        {
            var accessTokenTtl = tokenService.GetAccessTokenLifetime();
            foreach (var evictedId in evictedIds)
            {
                await redisCache.SetAsync(
                    CacheKeys.Security.RevokedSession(evictedId),
                    "1",
                    accessTokenTtl,
                    ct: cancellationToken);
            }
        }

        return (session, refreshToken);
    }
}
