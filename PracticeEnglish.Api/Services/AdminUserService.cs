using System.Net;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Account;
using PracticeEnglish.Api.DTOs.AdminUsers;
using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Notifications;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Hubs;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class AdminUserService(
    AppDbContext context,
    UserManager<AppUser> userManager,
    IUserSecurityCacheService securityCache,
    IRedisCacheService redisCache,
    ITokenService tokenService,
    IHubContext<NotificationHub, INotificationClient> hubContext,
    ILogger<AdminUserService> logger,
    StudyPresenceTracker? presenceTracker = null) : IAdminUserService
{
    public async Task<PagedResult<AdminUserListItemDto>> GetUsersAsync(
        string actorId,
        AdminUserQueryDto query,
        CancellationToken cancellationToken = default)
    {
        var actor = await securityCache.GetRequiredUserSecurityAsync(actorId, cancellationToken);
        var usersQuery = context.Users.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLowerInvariant();
            usersQuery = usersQuery.Where(u =>
                (u.Email != null && u.Email.ToLower().Contains(term)) ||
                u.FullName.ToLower().Contains(term));
        }

        if (!string.IsNullOrWhiteSpace(query.RoleId))
        {
            usersQuery = usersQuery.Where(u =>
                context.UserRoles.Any(ur => ur.UserId == u.Id && ur.RoleId == query.RoleId));
        }

        usersQuery = query.Status switch
        {
            AdminUserStatusFilter.Active => usersQuery.Where(u => u.IsActive && u.LastLoginAt != null),
            AdminUserStatusFilter.Locked => usersQuery.Where(u => !u.IsActive),
            AdminUserStatusFilter.PendingLink => usersQuery.Where(u =>
                u.LastLoginAt == null && !context.UserLogins.Any(ul => ul.UserId == u.Id)),
            _ => usersQuery
        };

        var pageNumber = Math.Max(1, query.PageNumber);
        var totalItems = await usersQuery.CountAsync(cancellationToken);

        var pageUsers = await usersQuery
            .OrderByDescending(u => u.CreatedAt)
            .Skip((pageNumber - 1) * query.PageSize)
            .Take(query.PageSize)
            .Select(u => new
            {
                u.Id,
                u.Email,
                u.FullName,
                u.AvatarUrl,
                u.IsActive,
                u.LockedReason,
                u.LockedAt,
                u.CreatedAt,
                u.LastLoginAt,
                IsGoogleLinked = context.UserLogins.Any(ul => ul.UserId == u.Id)
            })
            .ToListAsync(cancellationToken);

        var pageUserIds = pageUsers.Select(u => u.Id).ToList();
        var rolesByUserId = await GetRolesByUserIdsAsync(pageUserIds, cancellationToken);
        var onlineUserIds = presenceTracker?.GetOnlineUserIds();

        var items = pageUsers.Select(u =>
        {
            var roles = rolesByUserId.GetValueOrDefault(u.Id) ?? [];
            var effectiveLevel = roles.Count > 0 ? roles.Max(r => r.HierarchyLevel) : 0;
            var canManage = actor.UserId != u.Id && effectiveLevel < actor.EffectiveLevel;

            return new AdminUserListItemDto
            {
                Id = u.Id,
                Email = u.Email ?? string.Empty,
                FullName = u.FullName,
                AvatarUrl = u.AvatarUrl,
                IsActive = u.IsActive,
                IsOnline = onlineUserIds?.Contains(u.Id) == true,
                IsGoogleLinked = u.IsGoogleLinked,
                LockedReason = u.LockedReason,
                LockedAt = u.LockedAt,
                CreatedAt = u.CreatedAt,
                LastLoginAt = u.LastLoginAt,
                EffectiveLevel = effectiveLevel,
                CanManage = canManage,
                CanDelete = canManage && u.LastLoginAt == null && !u.IsGoogleLinked,
                Roles = roles
            };
        }).ToList();

        return new PagedResult<AdminUserListItemDto>(items, pageNumber, query.PageSize, totalItems);
    }

    public async Task<AdminUserDetailDto> GetUserDetailAsync(
        string actorId,
        string targetUserId,
        CancellationToken cancellationToken = default)
    {
        var actor = await securityCache.GetRequiredUserSecurityAsync(actorId, cancellationToken);

        var user = await context.Users
            .AsNoTracking()
            .Where(u => u.Id == targetUserId)
            .Select(u => new
            {
                u.Id,
                u.Email,
                u.FullName,
                u.AvatarUrl,
                u.DailyGoal,
                u.IsActive,
                u.LockedReason,
                u.LockedAt,
                u.LockedById,
                LockedByName = u.LockedBy != null ? u.LockedBy.FullName : null,
                u.CreatedAt,
                u.LastLoginAt,
                IsGoogleLinked = context.UserLogins.Any(ul => ul.UserId == u.Id)
            })
            .FirstOrDefaultAsync(cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy tài khoản.");

        var rolesByUserId = await GetRolesByUserIdsAsync([user.Id], cancellationToken);
        var roles = rolesByUserId.GetValueOrDefault(user.Id) ?? [];
        var effectiveLevel = roles.Count > 0 ? roles.Max(r => r.HierarchyLevel) : 0;
        var canManage = actor.UserId != user.Id && effectiveLevel < actor.EffectiveLevel;

        var totalStudyDays = await context.UserDailyStudyStats
            .AsNoTracking()
            .CountAsync(s => s.UserId == user.Id, cancellationToken);

        var totalCardsReviewed = await context.UserDailyStudyStats
            .AsNoTracking()
            .Where(s => s.UserId == user.Id)
            .SumAsync(s => (int?)s.ReviewCount, cancellationToken) ?? 0;

        var createdDecksCount = await context.Decks
            .AsNoTracking()
            .CountAsync(d => d.CreatedByUserId == user.Id, cancellationToken);

        var toeicSessionsCount = await context.ToeicExamSessions
            .AsNoTracking()
            .CountAsync(s => s.UserId == user.Id, cancellationToken);

        return new AdminUserDetailDto
        {
            Id = user.Id,
            Email = user.Email ?? string.Empty,
            FullName = user.FullName,
            AvatarUrl = user.AvatarUrl,
            DailyGoal = user.DailyGoal,
            IsActive = user.IsActive,
            IsOnline = presenceTracker?.IsUserOnline(user.Id) == true,
            IsGoogleLinked = user.IsGoogleLinked,
            LockedReason = user.LockedReason,
            LockedAt = user.LockedAt,
            LockedById = user.LockedById,
            LockedByName = user.LockedByName,
            CreatedAt = user.CreatedAt,
            LastLoginAt = user.LastLoginAt,
            EffectiveLevel = effectiveLevel,
            CanManage = canManage,
            CanDelete = canManage && user.LastLoginAt == null && !user.IsGoogleLinked,
            Roles = roles,
            StudyStats = new AdminUserStudyStatsDto
            {
                TotalStudyDays = totalStudyDays,
                TotalCardsReviewed = totalCardsReviewed,
                CreatedDecksCount = createdDecksCount,
                ToeicSessionsCount = toeicSessionsCount
            }
        };
    }

    public async Task<AdminUserDetailDto> CreateUserAsync(
        string actorId,
        CreateAdminUserDto dto,
        CancellationToken cancellationToken = default)
    {
        var actor = await securityCache.GetRequiredUserSecurityAsync(actorId, cancellationToken);
        var email = dto.Email.Trim();

        if (await userManager.FindByEmailAsync(email) != null)
        {
            throw new AppException($"Email '{email}' đã tồn tại trong hệ thống.", HttpStatusCode.Conflict);
        }

        List<AppRole> targetRoles;
        if (dto.RoleIds.Count == 0)
        {
            var defaultUserRole = await context.Roles
                .FirstOrDefaultAsync(r => r.Name == AppRoles.User, cancellationToken)
                ?? throw new InvalidOperationException("Không tìm thấy vai trò mặc định 'User'.");
            targetRoles = [defaultUserRole];
        }
        else
        {
            var distinctRoleIds = dto.RoleIds.Distinct().ToList();
            targetRoles = await context.Roles
                .Where(r => distinctRoleIds.Contains(r.Id))
                .ToListAsync(cancellationToken);

            if (targetRoles.Count != distinctRoleIds.Count)
            {
                throw new AppException("Có vai trò không tồn tại trong hệ thống.");
            }
        }

        foreach (var role in targetRoles)
        {
            if (role.HierarchyLevel >= actor.EffectiveLevel)
            {
                throw new ForbiddenException(
                    $"Bạn không thể gán vai trò '{role.DisplayName}' (Level {role.HierarchyLevel}) vì ngang hoặc cao hơn cấp bậc của mình.");
            }
        }

        var user = new AppUser
        {
            UserName = email,
            Email = email,
            FullName = dto.FullName.Trim(),
            EmailConfirmed = false,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        (await userManager.CreateAsync(user)).ThrowIfFailed();
        (await userManager.AddToRolesAsync(user, targetRoles.Select(r => r.Name!).ToList())).ThrowIfFailed();

        return await GetUserDetailAsync(actorId, user.Id, cancellationToken);
    }

    public async Task<AdminUserDetailDto> UpdateUserAsync(
        string actorId,
        string targetUserId,
        UpdateAdminUserDto dto,
        CancellationToken cancellationToken = default)
    {
        var actor = await securityCache.GetRequiredUserSecurityAsync(actorId, cancellationToken);
        var targetUser = await userManager.FindByIdAsync(targetUserId)
            ?? throw new NotFoundException("Không tìm thấy tài khoản.");

        await EnsureCanManageTargetUserAsync(actor, targetUserId, allowSelf: false, cancellationToken);

        targetUser.FullName = dto.FullName.Trim();
        targetUser.DailyGoal = dto.DailyGoal;

        (await userManager.UpdateAsync(targetUser)).ThrowIfFailed();

        return await GetUserDetailAsync(actorId, targetUserId, cancellationToken);
    }

    public async Task<AdminUserDetailDto> AssignRolesAsync(
        string actorId,
        string targetUserId,
        AssignUserRolesDto dto,
        CancellationToken cancellationToken = default)
    {
        var actor = await securityCache.GetRequiredUserSecurityAsync(actorId, cancellationToken);
        if (actorId == targetUserId)
        {
            throw new ForbiddenException("Bạn không thể tự thay đổi vai trò của chính mình.");
        }

        var targetUser = await userManager.FindByIdAsync(targetUserId)
            ?? throw new NotFoundException("Không tìm thấy tài khoản.");

        await EnsureCanManageTargetUserAsync(actor, targetUserId, allowSelf: false, cancellationToken);

        var requestedRoleIds = dto.RoleIds.Distinct().ToList();
        var requestedRoles = await context.Roles
            .Where(r => requestedRoleIds.Contains(r.Id))
            .ToListAsync(cancellationToken);

        if (requestedRoles.Count != requestedRoleIds.Count)
        {
            throw new AppException("Danh sách vai trò chứa phần tử không tồn tại.");
        }

        var currentRoles = await (
            from ur in context.UserRoles
            join r in context.Roles on ur.RoleId equals r.Id
            where ur.UserId == targetUserId
            select r
        ).ToListAsync(cancellationToken);

        var currentRoleIds = currentRoles.Select(r => r.Id).ToHashSet();
        var requestedRoleIdSet = requestedRoleIds.ToHashSet();

        var rolesToAdd = requestedRoles.Where(r => !currentRoleIds.Contains(r.Id)).ToList();
        var rolesToRemove = currentRoles.Where(r => !requestedRoleIdSet.Contains(r.Id)).ToList();

        foreach (var role in rolesToAdd.Concat(rolesToRemove))
        {
            if (role.HierarchyLevel >= actor.EffectiveLevel)
            {
                throw new ForbiddenException(
                    $"Bạn không có quyền gán hoặc gỡ vai trò '{role.DisplayName}' (Level {role.HierarchyLevel}).");
            }
        }

        if (rolesToRemove.Any(r => r.Name == AppRoles.SuperAdmin))
        {
            await EnsureNotLastActiveSuperAdminAsync(targetUserId, cancellationToken);
        }

        if (rolesToRemove.Count > 0)
        {
            (await userManager.RemoveFromRolesAsync(
                targetUser,
                rolesToRemove.Select(r => r.Name!).ToList())).ThrowIfFailed();
        }

        if (rolesToAdd.Count > 0)
        {
            (await userManager.AddToRolesAsync(
                targetUser,
                rolesToAdd.Select(r => r.Name!).ToList())).ThrowIfFailed();
        }

        await securityCache.InvalidateUserAsync(targetUserId, cancellationToken);
        return await GetUserDetailAsync(actorId, targetUserId, cancellationToken);
    }

    public async Task<AdminUserDetailDto> SetLockStatusAsync(
        string actorId,
        string targetUserId,
        LockUserDto dto,
        CancellationToken cancellationToken = default)
    {
        var actor = await securityCache.GetRequiredUserSecurityAsync(actorId, cancellationToken);
        if (actorId == targetUserId)
        {
            throw new ForbiddenException("Bạn không thể tự khóa hoặc mở khóa chính mình.");
        }

        var targetUser = await userManager.FindByIdAsync(targetUserId)
            ?? throw new NotFoundException("Không tìm thấy tài khoản.");

        await EnsureCanManageTargetUserAsync(actor, targetUserId, allowSelf: false, cancellationToken);

        if (!dto.IsActive)
        {
            if (string.IsNullOrWhiteSpace(dto.Reason))
            {
                throw new AppException("Vui lòng nhập lý do khi khóa tài khoản.");
            }

            if (await userManager.IsInRoleAsync(targetUser, AppRoles.SuperAdmin))
            {
                await EnsureNotLastActiveSuperAdminAsync(targetUserId, cancellationToken);
            }

            targetUser.IsActive = false;
            targetUser.LockedReason = dto.Reason.Trim();
            targetUser.LockedAt = DateTime.UtcNow;
            targetUser.LockedById = actorId;
            await RevokeAllUserSessionsAsync(targetUserId, "AccountLocked", cancellationToken);
        }
        else
        {
            targetUser.IsActive = true;
            targetUser.LockedReason = null;
            targetUser.LockedAt = null;
            targetUser.LockedById = null;
        }

        await userManager.UpdateAsync(targetUser);
        await securityCache.InvalidateUserAsync(targetUserId, cancellationToken);

        if (!dto.IsActive)
        {
            await TryForceLogoutAsync(
                targetUserId,
                targetUser.LockedReason ?? "Tài khoản của bạn đã bị khóa bởi quản trị viên.",
                isAccountLocked: true);
        }

        return await GetUserDetailAsync(actorId, targetUserId, cancellationToken);
    }

    public async Task RevokeSessionAsync(
        string actorId,
        string targetUserId,
        CancellationToken cancellationToken = default)
    {
        var actor = await securityCache.GetRequiredUserSecurityAsync(actorId, cancellationToken);
        _ = await userManager.FindByIdAsync(targetUserId)
            ?? throw new NotFoundException("Không tìm thấy tài khoản.");

        await EnsureCanManageTargetUserAsync(actor, targetUserId, allowSelf: true, cancellationToken);

        await RevokeAllUserSessionsAsync(targetUserId, "RevokedByAdmin", cancellationToken);
        await securityCache.InvalidateUserAsync(targetUserId, cancellationToken);

        await TryForceLogoutAsync(
            targetUserId,
            "Phiên đăng nhập của bạn đã bị thu hồi bởi quản trị viên. Vui lòng đăng nhập lại.",
            isAccountLocked: false);
    }

    private async Task TryForceLogoutAsync(string targetUserId, string reason, bool isAccountLocked)
    {
        try
        {
            await hubContext.Clients
                .User(targetUserId)
                .ForceLogout(new ForceLogoutEventDto
                {
                    Reason = reason,
                    IsAccountLocked = isAccountLocked
                });
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Không thể đẩy sự kiện ForceLogout tới user {UserId}.", targetUserId);
        }
    }

    private async Task RevokeAllUserSessionsAsync(
        string userId,
        string reason,
        CancellationToken cancellationToken)
    {
        var now = DateTime.UtcNow;
        var activeSessions = await context.UserSessions
            .Where(s => s.UserId == userId && s.RevokedAt == null && s.ExpiresAt > now)
            .ToListAsync(cancellationToken);

        if (activeSessions.Count == 0) return;

        var accessTokenTtl = tokenService.GetAccessTokenLifetime();
        foreach (var session in activeSessions)
        {
            session.RevokedAt = now;
            session.RevokedReason = reason;
        }

        await context.SaveChangesAsync(cancellationToken);

        foreach (var session in activeSessions)
        {
            await redisCache.SetAsync(
                CacheKeys.Security.RevokedSession(session.Id),
                "1",
                accessTokenTtl,
                ct: cancellationToken);
        }
    }

    public async Task DeletePendingUserAsync(
        string actorId,
        string targetUserId,
        CancellationToken cancellationToken = default)
    {
        var actor = await securityCache.GetRequiredUserSecurityAsync(actorId, cancellationToken);
        if (actorId == targetUserId)
        {
            throw new ForbiddenException("Bạn không thể tự xóa chính mình.");
        }

        var targetUser = await userManager.FindByIdAsync(targetUserId)
            ?? throw new NotFoundException("Không tìm thấy tài khoản.");

        await EnsureCanManageTargetUserAsync(actor, targetUserId, allowSelf: false, cancellationToken);

        var hasLogin = await context.UserLogins.AnyAsync(ul => ul.UserId == targetUserId, cancellationToken);
        if (targetUser.LastLoginAt != null || hasLogin)
        {
            throw new AppException(
                "Không thể xóa tài khoản đã từng đăng nhập. Vui lòng sử dụng chức năng khóa tài khoản để bảo toàn dữ liệu học tập.",
                HttpStatusCode.Conflict);
        }

        (await userManager.DeleteAsync(targetUser)).ThrowIfFailed();

        await securityCache.InvalidateUserAsync(targetUserId, cancellationToken);
    }

    private async Task EnsureCanManageTargetUserAsync(
        UserSecuritySnapshot actor,
        string targetUserId,
        bool allowSelf,
        CancellationToken cancellationToken)
    {
        if (allowSelf && actor.UserId == targetUserId)
            return;

        var targetMaxLevel = await (
            from ur in context.UserRoles.AsNoTracking()
            join r in context.Roles.AsNoTracking() on ur.RoleId equals r.Id
            where ur.UserId == targetUserId
            select (int?)r.HierarchyLevel
        ).MaxAsync(cancellationToken) ?? 0;

        if (targetMaxLevel >= actor.EffectiveLevel)
        {
            throw new ForbiddenException(
                $"Bạn không có quyền thao tác trên tài khoản có cấp bậc ngang hoặc cao hơn mình (Target Level: {targetMaxLevel}, Your Level: {actor.EffectiveLevel}).");
        }
    }

    private async Task EnsureNotLastActiveSuperAdminAsync(string targetUserId, CancellationToken cancellationToken)
    {
        var superAdminRoleId = await context.Roles
            .Where(r => r.Name == AppRoles.SuperAdmin)
            .Select(r => r.Id)
            .FirstOrDefaultAsync(cancellationToken);

        if (superAdminRoleId == null)
            return;

        var otherActiveSuperAdminCount = await (
            from ur in context.UserRoles
            join u in context.Users on ur.UserId equals u.Id
            where ur.RoleId == superAdminRoleId && u.IsActive && u.Id != targetUserId
            select u.Id
        ).CountAsync(cancellationToken);

        if (otherActiveSuperAdminCount == 0)
        {
            throw new AppException(
                "Không thể thực hiện vì hệ thống phải luôn có ít nhất 1 tài khoản SuperAdmin đang hoạt động.",
                HttpStatusCode.Conflict);
        }
    }

    private async Task<Dictionary<string, List<AccountRoleSummaryDto>>> GetRolesByUserIdsAsync(
        IReadOnlyCollection<string> userIds,
        CancellationToken cancellationToken)
    {
        if (userIds.Count == 0)
            return [];

        var rows = await (
            from ur in context.UserRoles.AsNoTracking()
            join r in context.Roles.AsNoTracking() on ur.RoleId equals r.Id
            where userIds.Contains(ur.UserId)
            orderby r.HierarchyLevel descending
            select new
            {
                ur.UserId,
                Role = new AccountRoleSummaryDto
                {
                    Id = r.Id,
                    Name = r.Name ?? string.Empty,
                    DisplayName = r.DisplayName,
                    HierarchyLevel = r.HierarchyLevel
                }
            }
        ).ToListAsync(cancellationToken);

        return rows
            .GroupBy(x => x.UserId)
            .ToDictionary(g => g.Key, g => g.Select(x => x.Role).ToList());
    }
}
