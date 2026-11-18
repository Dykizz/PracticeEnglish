using PracticeEnglish.Api.DTOs.Auth;

namespace PracticeEnglish.Api.Interfaces;

public interface IUserSecurityCacheService
{
    Task<UserSecuritySnapshot?> GetUserSecurityAsync(string userId, CancellationToken cancellationToken = default);
    Task<UserSecuritySnapshot> GetRequiredUserSecurityAsync(string userId, CancellationToken cancellationToken = default);
    Task<bool> HasPermissionAsync(string? userId, string permissionCode, CancellationToken cancellationToken = default);
    void InvalidateUser(string userId);
    Task InvalidateRoleAsync(string roleId, CancellationToken cancellationToken = default);
}
