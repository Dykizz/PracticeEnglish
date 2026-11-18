using PracticeEnglish.Api.DTOs.AdminUsers;
using PracticeEnglish.Api.DTOs.Common;

namespace PracticeEnglish.Api.Interfaces;

public interface IAdminUserService
{
    Task<PagedResult<AdminUserListItemDto>> GetUsersAsync(string actorId, AdminUserQueryDto query, CancellationToken cancellationToken = default);
    Task<AdminUserDetailDto> GetUserDetailAsync(string actorId, string targetUserId, CancellationToken cancellationToken = default);
    Task<AdminUserDetailDto> CreateUserAsync(string actorId, CreateAdminUserDto dto, CancellationToken cancellationToken = default);
    Task<AdminUserDetailDto> UpdateUserAsync(string actorId, string targetUserId, UpdateAdminUserDto dto, CancellationToken cancellationToken = default);
    Task<AdminUserDetailDto> AssignRolesAsync(string actorId, string targetUserId, AssignUserRolesDto dto, CancellationToken cancellationToken = default);
    Task<AdminUserDetailDto> SetLockStatusAsync(string actorId, string targetUserId, LockUserDto dto, CancellationToken cancellationToken = default);
    Task RevokeSessionAsync(string actorId, string targetUserId, CancellationToken cancellationToken = default);
    Task DeletePendingUserAsync(string actorId, string targetUserId, CancellationToken cancellationToken = default);
}
