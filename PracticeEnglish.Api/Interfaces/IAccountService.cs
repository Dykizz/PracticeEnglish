using PracticeEnglish.Api.DTOs.Account;

namespace PracticeEnglish.Api.Interfaces;

public interface IAccountService
{
    Task<AccountProfileDto> GetProfileAsync(string userId, CancellationToken cancellationToken = default);
    Task<AccountProfileDto> UpdateProfileAsync(string userId, UpdateAccountProfileDto dto, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<UserSessionDto>> GetSessionsAsync(string userId, Guid? currentSessionId, CancellationToken cancellationToken = default);
    Task RevokeSessionAsync(string userId, Guid sessionId, CancellationToken cancellationToken = default);
    Task<int> RevokeOtherSessionsAsync(string userId, Guid? currentSessionId, CancellationToken cancellationToken = default);
}
