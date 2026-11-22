using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Account;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class AccountService(
    AppDbContext context,
    IUserSecurityCacheService securityCache,
    IRedisCacheService redisCache,
    ITokenService tokenService) : IAccountService
{
    public async Task<AccountProfileDto> GetProfileAsync(string userId, CancellationToken cancellationToken = default)
    {
        var user = await context.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => new
            {
                u.Id,
                u.Email,
                u.FullName,
                u.AvatarUrl,
                u.DailyGoal,
                u.IsActive,
                u.CreatedAt,
                u.LastLoginAt
            })
            .FirstOrDefaultAsync(cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy thông tin tài khoản.");

        var roles = await (
            from ur in context.UserRoles.AsNoTracking()
            join r in context.Roles.AsNoTracking() on ur.RoleId equals r.Id
            where ur.UserId == userId
            orderby r.HierarchyLevel descending
            select new AccountRoleSummaryDto
            {
                Id = r.Id,
                Name = r.Name ?? string.Empty,
                DisplayName = r.DisplayName,
                HierarchyLevel = r.HierarchyLevel
            }
        ).ToListAsync(cancellationToken);

        var snapshot = await securityCache.GetUserSecurityAsync(userId, cancellationToken);

        return new AccountProfileDto
        {
            Id = user.Id,
            Email = user.Email ?? string.Empty,
            FullName = user.FullName,
            AvatarUrl = user.AvatarUrl,
            DailyGoal = user.DailyGoal,
            IsActive = user.IsActive,
            CreatedAt = user.CreatedAt,
            LastLoginAt = user.LastLoginAt,
            HierarchyLevel = snapshot?.EffectiveLevel ?? 0,
            Roles = roles,
            Permissions = snapshot?.Permissions.OrderBy(p => p, StringComparer.Ordinal).ToList() ?? []
        };
    }

    public async Task<AccountProfileDto> UpdateProfileAsync(
        string userId,
        UpdateAccountProfileDto dto,
        CancellationToken cancellationToken = default)
    {
        var user = await context.Users
            .FirstOrDefaultAsync(u => u.Id == userId, cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy thông tin tài khoản.");

        user.FullName = dto.FullName.Trim();
        user.DailyGoal = dto.DailyGoal;

        await context.SaveChangesAsync(cancellationToken);
        return await GetProfileAsync(userId, cancellationToken);
    }

    public async Task<IReadOnlyList<UserSessionDto>> GetSessionsAsync(
        string userId,
        Guid? currentSessionId,
        CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var sessions = await context.UserSessions
            .AsNoTracking()
            .Where(s => s.UserId == userId && s.RevokedAt == null && s.ExpiresAt > now)
            .OrderByDescending(s => currentSessionId.HasValue && s.Id == currentSessionId.Value)
            .ThenByDescending(s => s.LastUsedAt)
            .Select(s => new UserSessionDto(
                s.Id,
                s.DeviceName,
                s.Browser,
                s.OperatingSystem,
                s.IpAddress,
                s.CreatedAt,
                s.LastUsedAt,
                s.ExpiresAt,
                currentSessionId.HasValue && s.Id == currentSessionId.Value))
            .ToListAsync(cancellationToken);

        return sessions;
    }

    public async Task RevokeSessionAsync(
        string userId,
        Guid sessionId,
        CancellationToken cancellationToken = default)
    {
        var session = await context.UserSessions
            .FirstOrDefaultAsync(s => s.Id == sessionId && s.UserId == userId, cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy phiên đăng nhập.");

        if (session.RevokedAt == null)
        {
            session.RevokedAt = DateTime.UtcNow;
            session.RevokedReason = "RevokedByUser";
            await context.SaveChangesAsync(cancellationToken);
        }

        await redisCache.SetAsync(
            CacheKeys.Security.RevokedSession(session.Id),
            "1",
            tokenService.GetAccessTokenLifetime(),
            ct: cancellationToken);
    }

    public async Task<int> RevokeOtherSessionsAsync(
        string userId,
        Guid? currentSessionId,
        CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var otherSessions = await context.UserSessions
            .Where(s => s.UserId == userId
                     && s.RevokedAt == null
                     && s.ExpiresAt > now
                     && (!currentSessionId.HasValue || s.Id != currentSessionId.Value))
            .ToListAsync(cancellationToken);

        if (otherSessions.Count == 0) return 0;

        var accessTokenTtl = tokenService.GetAccessTokenLifetime();
        foreach (var session in otherSessions)
        {
            session.RevokedAt = now;
            session.RevokedReason = "RevokedOtherSessions";
        }

        await context.SaveChangesAsync(cancellationToken);

        foreach (var session in otherSessions)
        {
            await redisCache.SetAsync(
                CacheKeys.Security.RevokedSession(session.Id),
                "1",
                accessTokenTtl,
                ct: cancellationToken);
        }

        return otherSessions.Count;
    }
}
