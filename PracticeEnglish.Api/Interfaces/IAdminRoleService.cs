using PracticeEnglish.Api.DTOs.AdminRoles;

namespace PracticeEnglish.Api.Interfaces;

public interface IAdminRoleService
{
    Task<IReadOnlyList<PermissionGroupDto>> GetPermissionCatalogAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<AdminRoleListItemDto>> GetRolesAsync(string actorId, CancellationToken cancellationToken = default);
    Task<AdminRoleDetailDto> GetRoleDetailAsync(string actorId, string roleId, CancellationToken cancellationToken = default);
    Task<AdminRoleDetailDto> CreateRoleAsync(string actorId, CreateRoleDto dto, CancellationToken cancellationToken = default);
    Task<AdminRoleDetailDto> UpdateRoleAsync(string actorId, string roleId, UpdateRoleDto dto, CancellationToken cancellationToken = default);
    Task DeleteRoleAsync(string actorId, string roleId, CancellationToken cancellationToken = default);
}
