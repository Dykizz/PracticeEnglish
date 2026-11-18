using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class UserSecurityCacheService(
    AppDbContext context,
    IRedisCacheService cache) : IUserSecurityCacheService
{
    private readonly Dictionary<string, UserSecuritySnapshot?> _requestCache = new(StringComparer.Ordinal);

    public async Task<UserSecuritySnapshot?> GetUserSecurityAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(userId))
            return null;

        if (_requestCache.TryGetValue(userId, out var requestCached))
            return requestCached;

        var cacheKey = CacheKeys.Security.User(userId);
        var snapshot = await cache.GetOrSetAsync(
            cacheKey,
            async ct => await LoadUserSecurityFromDbAsync(userId, ct),
            CacheKeys.Security.Ttl,
            ct: cancellationToken);

        _requestCache[userId] = snapshot;
        return snapshot;
    }

    private async Task<UserSecuritySnapshot?> LoadUserSecurityFromDbAsync(
        string userId,
        CancellationToken cancellationToken)
    {

        var userInfo = await context.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => new { u.Id, u.IsActive, u.LockedReason })
            .FirstOrDefaultAsync(cancellationToken);

        if (userInfo is null)
            return null;

        var roleRows = await (
            from ur in context.UserRoles.AsNoTracking()
            join r in context.Roles.AsNoTracking() on ur.RoleId equals r.Id
            where ur.UserId == userId
            select new { r.Id, r.Name, r.HierarchyLevel }
        ).ToListAsync(cancellationToken);

        var roleIds = roleRows.Select(r => r.Id).ToList();
        var roleNames = roleRows
            .Where(r => !string.IsNullOrWhiteSpace(r.Name))
            .Select(r => r.Name!)
            .Distinct(StringComparer.Ordinal)
            .ToList();

        var effectiveLevel = roleRows.Count > 0
            ? roleRows.Max(r => r.HierarchyLevel)
            : 0;

        HashSet<string> permissions;
        if (roleNames.Contains(AppRoles.SuperAdmin, StringComparer.Ordinal))
        {
            permissions = new HashSet<string>(AppPermissions.AllCodes, StringComparer.Ordinal);
        }
        else if (roleIds.Count > 0)
        {
            var permissionCodes = await context.RolePermissions
                .AsNoTracking()
                .Where(rp => roleIds.Contains(rp.RoleId))
                .Select(rp => rp.PermissionCode)
                .Distinct()
                .ToListAsync(cancellationToken);

            permissions = new HashSet<string>(permissionCodes, StringComparer.Ordinal);
        }
        else
        {
            permissions = new HashSet<string>(StringComparer.Ordinal);
        }

        return new UserSecuritySnapshot(
            userInfo.Id,
            userInfo.IsActive,
            userInfo.LockedReason,
            effectiveLevel,
            roleNames,
            permissions
        );
    }

    public async Task<UserSecuritySnapshot> GetRequiredUserSecurityAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        return await GetUserSecurityAsync(userId, cancellationToken)
            ?? throw new UnauthorizedException("Không xác định được quyền hạn của người thực hiện.");
    }

    public async Task<bool> HasPermissionAsync(
        string? userId,
        string permissionCode,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(userId))
            return false;

        var snapshot = await GetUserSecurityAsync(userId, cancellationToken);
        return snapshot is { IsActive: true } && snapshot.HasPermission(permissionCode);
    }

    public async Task InvalidateUserAsync(string userId, CancellationToken cancellationToken = default)
    {
        if (!string.IsNullOrWhiteSpace(userId))
        {
            _requestCache.Remove(userId);
            await cache.RemoveAsync(CacheKeys.Security.User(userId), cancellationToken);
        }
    }

    public async Task InvalidateRoleAsync(string roleId, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(roleId))
            return;

        var userIds = await context.UserRoles
            .AsNoTracking()
            .Where(ur => ur.RoleId == roleId)
            .Select(ur => ur.UserId)
            .ToListAsync(cancellationToken);

        foreach (var userId in userIds)
        {
            _requestCache.Remove(userId);
        }

        await Task.WhenAll(
            userIds.Select(userId => cache.RemoveAsync(CacheKeys.Security.User(userId), cancellationToken)));
    }
}
