using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class UserSecurityCacheService(
    AppDbContext context,
    IMemoryCache cache) : IUserSecurityCacheService
{
    private static readonly TimeSpan CacheDuration = TimeSpan.FromMinutes(15);

    private static string GetCacheKey(string userId) => $"user_security:{userId}";

    public async Task<UserSecuritySnapshot?> GetUserSecurityAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(userId))
            return null;

        var cacheKey = GetCacheKey(userId);
        if (cache.TryGetValue(cacheKey, out UserSecuritySnapshot? cached) && cached is not null)
        {
            return cached;
        }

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

        var snapshot = new UserSecuritySnapshot(
            userInfo.Id,
            userInfo.IsActive,
            userInfo.LockedReason,
            effectiveLevel,
            roleNames,
            permissions
        );

        cache.Set(cacheKey, snapshot, new MemoryCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = CacheDuration
        });

        return snapshot;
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

    public void InvalidateUser(string userId)
    {
        if (!string.IsNullOrWhiteSpace(userId))
        {
            cache.Remove(GetCacheKey(userId));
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
            cache.Remove(GetCacheKey(userId));
        }
    }
}
