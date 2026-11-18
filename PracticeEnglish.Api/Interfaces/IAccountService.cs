using PracticeEnglish.Api.DTOs.Account;

namespace PracticeEnglish.Api.Interfaces;

public interface IAccountService
{
    Task<AccountProfileDto> GetProfileAsync(string userId, CancellationToken cancellationToken = default);
    Task<AccountProfileDto> UpdateProfileAsync(string userId, UpdateAccountProfileDto dto, CancellationToken cancellationToken = default);
}
