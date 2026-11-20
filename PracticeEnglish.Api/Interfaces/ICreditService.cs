using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Credits;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Interfaces;

public sealed record AiUsageContext(string? UserId, string Description);

public sealed record CreditReservation(
    bool IsBypassed,
    string UserId,
    decimal ReservedAmount,
    AiCreditSetting SettingsSnapshot);

public interface ICreditService
{
    Task EnsureWalletExistsAsync(string userId, CancellationToken cancellationToken = default);

    Task<CreditReservation> ReserveForAiAsync(string? userId, CancellationToken cancellationToken = default);

    Task ReleaseReserveAsync(CreditReservation reservation, CancellationToken cancellationToken = default);

    Task FinalizeAiUsageAsync(
        CreditReservation reservation,
        string description,
        int inputTokens,
        int outputTokens,
        CancellationToken cancellationToken = default);

    Task<UserCreditWalletDto> GetMyWalletAsync(string userId, CancellationToken cancellationToken = default);

    Task<PagedResult<CreditTransactionDto>> GetMyTransactionsAsync(
        string userId,
        CreditTransactionQueryDto query,
        CancellationToken cancellationToken = default);

    Task<AiCreditSettingDto> GetSettingsDtoAsync(CancellationToken cancellationToken = default);

    Task<AiCreditSettingDto> UpdateSettingsAsync(
        UpdateAiCreditSettingRequestDto request,
        CancellationToken cancellationToken = default);

    Task<PagedResult<AdminUserWalletDto>> GetAdminWalletsAsync(
        AdminWalletQueryDto query,
        CancellationToken cancellationToken = default);

    Task<AdminUserWalletDto> AdjustUserCreditAsync(
        string actorId,
        AdjustUserCreditRequestDto request,
        CancellationToken cancellationToken = default);

    Task<PagedResult<CreditTransactionDto>> GetAdminTransactionsAsync(
        CreditTransactionQueryDto query,
        CancellationToken cancellationToken = default);

    Task<AdminCreditStatsDto> GetAdminStatsAsync(
        AdminCreditStatsQueryDto query,
        CancellationToken cancellationToken = default);
}
