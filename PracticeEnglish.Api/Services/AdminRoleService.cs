using System.Net;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.AdminRoles;
using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class AdminRoleService(
    AppDbContext context,
    RoleManager<AppRole> roleManager,
    IUserSecurityCacheService securityCache) : IAdminRoleService
{
    public async Task<IReadOnlyList<PermissionGroupDto>> GetPermissionCatalogAsync(CancellationToken cancellationToken = default)
    {
        var permissions = await context.Permissions
            .AsNoTracking()
            .OrderBy(p => p.DisplayOrder)
            .ThenBy(p => p.Code)
            .ToListAsync(cancellationToken);

        return permissions
            .GroupBy(p => p.Module)
            .Select(g => new PermissionGroupDto
            {
                Module = g.Key,
                Permissions = g.Select(p => new PermissionDto
                {
                    Code = p.Code,
                    Module = p.Module,
                    Name = p.Name,
                    Description = p.Description,
                    DisplayOrder = p.DisplayOrder
                }).ToList()
            })
            .ToList();
    }

    public async Task<IReadOnlyList<AdminRoleListItemDto>> GetRolesAsync(
        string actorId,
        CancellationToken cancellationToken = default)
    {
        var actor = await securityCache.GetRequiredUserSecurityAsync(actorId, cancellationToken);

        var roles = await context.Roles
            .AsNoTracking()
            .OrderByDescending(r => r.HierarchyLevel)
            .ThenBy(r => r.Name)
            .Select(r => new
            {
                r.Id,
                r.Name,
                r.DisplayName,
                r.Description,
                r.HierarchyLevel,
                r.IsSystem,
                r.CreatedAt,
                UserCount = context.UserRoles.Count(ur => ur.RoleId == r.Id),
                PermissionCount = r.RolePermissions.Count
            })
            .ToListAsync(cancellationToken);

        return roles.Select(r =>
        {
            var isSuperAdminRole = r.Name == AppRoles.SuperAdmin;
            var canManageLevel = r.HierarchyLevel < actor.EffectiveLevel;

            return new AdminRoleListItemDto
            {
                Id = r.Id,
                Name = r.Name ?? string.Empty,
                DisplayName = r.DisplayName,
                Description = r.Description,
                HierarchyLevel = r.HierarchyLevel,
                IsSystem = r.IsSystem,
                UserCount = r.UserCount,
                PermissionCount = isSuperAdminRole ? AppPermissions.AllCodes.Count : r.PermissionCount,
                CanEdit = !isSuperAdminRole && canManageLevel,
                CanDelete = !r.IsSystem && canManageLevel && r.UserCount == 0,
                CreatedAt = r.CreatedAt
            };
        }).ToList();
    }

    public async Task<AdminRoleDetailDto> GetRoleDetailAsync(
        string actorId,
        string roleId,
        CancellationToken cancellationToken = default)
    {
        var actor = await securityCache.GetRequiredUserSecurityAsync(actorId, cancellationToken);

        var role = await context.Roles
            .AsNoTracking()
            .Include(r => r.RolePermissions)
            .FirstOrDefaultAsync(r => r.Id == roleId, cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy vai trò.");

        var userCount = await context.UserRoles.CountAsync(ur => ur.RoleId == roleId, cancellationToken);
        var isSuperAdminRole = role.Name == AppRoles.SuperAdmin;
        var canManageLevel = role.HierarchyLevel < actor.EffectiveLevel;

        var permissionCodes = isSuperAdminRole
            ? AppPermissions.AllCodes.OrderBy(c => c, StringComparer.Ordinal).ToList()
            : role.RolePermissions.Select(rp => rp.PermissionCode).OrderBy(c => c, StringComparer.Ordinal).ToList();

        return new AdminRoleDetailDto
        {
            Id = role.Id,
            Name = role.Name ?? string.Empty,
            DisplayName = role.DisplayName,
            Description = role.Description,
            HierarchyLevel = role.HierarchyLevel,
            IsSystem = role.IsSystem,
            UserCount = userCount,
            PermissionCount = permissionCodes.Count,
            CanEdit = !isSuperAdminRole && canManageLevel,
            CanDelete = !role.IsSystem && canManageLevel && userCount == 0,
            CreatedAt = role.CreatedAt,
            PermissionCodes = permissionCodes
        };
    }

    public async Task<AdminRoleDetailDto> CreateRoleAsync(
        string actorId,
        CreateRoleDto dto,
        CancellationToken cancellationToken = default)
    {
        var actor = await securityCache.GetRequiredUserSecurityAsync(actorId, cancellationToken);
        EnsureLevelBelowActor(actor, dto.HierarchyLevel);

        var normalizedName = dto.Name.Trim();
        if (await roleManager.RoleExistsAsync(normalizedName))
        {
            throw new AppException($"Mã vai trò '{normalizedName}' đã tồn tại.", HttpStatusCode.Conflict);
        }

        List<string> targetCodes;
        if (!string.IsNullOrWhiteSpace(dto.CloneFromRoleId))
        {
            var sourceCodes = await context.RolePermissions
                .AsNoTracking()
                .Where(rp => rp.RoleId == dto.CloneFromRoleId)
                .Select(rp => rp.PermissionCode)
                .ToListAsync(cancellationToken);

            // Chỉ nhân bản các quyền mà người tạo đang sở hữu
            targetCodes = sourceCodes
                .Where(actor.HasPermission)
                .Concat(dto.PermissionCodes)
                .Distinct(StringComparer.Ordinal)
                .ToList();
        }
        else
        {
            targetCodes = dto.PermissionCodes.Distinct(StringComparer.Ordinal).ToList();
        }

        ValidatePermissionCodesExist(targetCodes);
        EnsureActorOwnsPermissions(actor, targetCodes);

        var role = new AppRole
        {
            Name = normalizedName,
            DisplayName = dto.DisplayName.Trim(),
            Description = dto.Description?.Trim(),
            HierarchyLevel = dto.HierarchyLevel,
            IsSystem = false,
            CreatedAt = DateTime.UtcNow
        };

        var createResult = await roleManager.CreateAsync(role);
        createResult.ThrowIfFailed();

        if (targetCodes.Count > 0)
        {
            context.RolePermissions.AddRange(targetCodes.Select(code => new RolePermission
            {
                RoleId = role.Id,
                PermissionCode = code
            }));
            await context.SaveChangesAsync(cancellationToken);
        }

        return await GetRoleDetailAsync(actorId, role.Id, cancellationToken);
    }

    public async Task<AdminRoleDetailDto> UpdateRoleAsync(
        string actorId,
        string roleId,
        UpdateRoleDto dto,
        CancellationToken cancellationToken = default)
    {
        var actor = await securityCache.GetRequiredUserSecurityAsync(actorId, cancellationToken);

        var role = await context.Roles
            .Include(r => r.RolePermissions)
            .FirstOrDefaultAsync(r => r.Id == roleId, cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy vai trò.");

        if (role.Name == AppRoles.SuperAdmin)
        {
            throw new ForbiddenException("Không thể chỉnh sửa vai trò SuperAdmin bất biến của hệ thống.");
        }

        EnsureLevelBelowActor(actor, role.HierarchyLevel);
        EnsureLevelBelowActor(actor, dto.HierarchyLevel);

        var requestedCodes = dto.PermissionCodes
            .Distinct(StringComparer.Ordinal)
            .ToHashSet(StringComparer.Ordinal);
        ValidatePermissionCodesExist(requestedCodes);

        var currentCodes = role.RolePermissions
            .Select(rp => rp.PermissionCode)
            .ToHashSet(StringComparer.Ordinal);

        var addedCodes = requestedCodes.Except(currentCodes, StringComparer.Ordinal).ToList();
        var removedCodes = currentCodes.Except(requestedCodes, StringComparer.Ordinal).ToList();

        // Anti-escalation: chỉ được thêm hoặc gỡ các quyền mà Actor đang sở hữu
        EnsureActorOwnsPermissions(actor, addedCodes);
        EnsureActorOwnsPermissions(actor, removedCodes);

        role.DisplayName = dto.DisplayName.Trim();
        role.Description = dto.Description?.Trim();
        if (!role.IsSystem)
        {
            role.HierarchyLevel = dto.HierarchyLevel;
        }

        if (removedCodes.Count > 0)
        {
            var toRemove = role.RolePermissions.Where(rp => removedCodes.Contains(rp.PermissionCode)).ToList();
            context.RolePermissions.RemoveRange(toRemove);
        }

        if (addedCodes.Count > 0)
        {
            context.RolePermissions.AddRange(addedCodes.Select(code => new RolePermission
            {
                RoleId = role.Id,
                PermissionCode = code
            }));
        }

        await context.SaveChangesAsync(cancellationToken);
        await securityCache.InvalidateRoleAsync(role.Id, cancellationToken);

        return await GetRoleDetailAsync(actorId, role.Id, cancellationToken);
    }

    public async Task DeleteRoleAsync(
        string actorId,
        string roleId,
        CancellationToken cancellationToken = default)
    {
        var actor = await securityCache.GetRequiredUserSecurityAsync(actorId, cancellationToken);

        var role = await roleManager.FindByIdAsync(roleId)
            ?? throw new NotFoundException("Không tìm thấy vai trò.");

        if (role.IsSystem)
        {
            throw new ForbiddenException("Không thể xóa vai trò mặc định của hệ thống.");
        }

        EnsureLevelBelowActor(actor, role.HierarchyLevel);

        var userCount = await context.UserRoles.CountAsync(ur => ur.RoleId == roleId, cancellationToken);
        if (userCount > 0)
        {
            throw new AppException(
                $"Vai trò đang được gán cho {userCount} tài khoản. Vui lòng gỡ vai trò khỏi các tài khoản trước khi xóa.",
                HttpStatusCode.Conflict);
        }

        var deleteResult = await roleManager.DeleteAsync(role);
        deleteResult.ThrowIfFailed();

        await securityCache.InvalidateRoleAsync(roleId, cancellationToken);
    }

    private static void EnsureLevelBelowActor(UserSecuritySnapshot actor, int targetLevel)
    {
        if (targetLevel >= actor.EffectiveLevel)
        {
            throw new ForbiddenException(
                $"Bạn chỉ có thể thao tác với vai trò có cấp bậc thấp hơn cấp bậc hiện tại của mình ({actor.EffectiveLevel}).");
        }
    }

    private static void ValidatePermissionCodesExist(IEnumerable<string> codes)
    {
        var invalid = codes.Where(c => !AppPermissions.AllCodes.Contains(c)).ToList();
        if (invalid.Count > 0)
        {
            throw new AppException($"Mã quyền không hợp lệ: {string.Join(", ", invalid)}");
        }
    }

    private static void EnsureActorOwnsPermissions(UserSecuritySnapshot actor, IEnumerable<string> codes)
    {
        if (actor.Roles.Contains(AppRoles.SuperAdmin, StringComparer.Ordinal))
            return;

        var unauthorized = codes.Where(c => !actor.HasPermission(c)).ToList();
        if (unauthorized.Count > 0)
        {
            throw new ForbiddenException(
                $"Bạn không thể cấp hoặc thu hồi quyền mà bản thân không sở hữu: {string.Join(", ", unauthorized)}");
        }
    }
}
