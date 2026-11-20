using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Credits;

public class UserCreditWalletDto
{
    public decimal Balance { get; set; }
    public decimal ReservedBalance { get; set; }
    public decimal AvailableBalance { get; set; }
    public decimal MinRequiredBalance { get; set; }
    public bool IsCreditSystemEnabled { get; set; }
    public bool IsBypassed { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class CreditTransactionDto
{
    public Guid Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string UserEmail { get; set; } = string.Empty;
    public string UserFullName { get; set; } = string.Empty;
    public CreditTransactionType Type { get; set; }
    public decimal Amount { get; set; }
    public decimal BalanceAfter { get; set; }
    public string Description { get; set; } = string.Empty;
    public string? CreatedByName { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreditTransactionQueryDto : PaginationParams
{
    public string? Search { get; set; }
    public CreditTransactionType? Type { get; set; }
}

public class AiCreditSettingDto
{
    public bool IsCreditSystemEnabled { get; set; }
    public decimal InputTokenRate { get; set; }
    public decimal OutputTokenRate { get; set; }
    public decimal MinRequiredBalance { get; set; }
    public decimal SignupBonusCredits { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class UpdateAiCreditSettingRequestDto
{
    public bool IsCreditSystemEnabled { get; set; }
    public decimal InputTokenRate { get; set; }
    public decimal OutputTokenRate { get; set; }
    public decimal MinRequiredBalance { get; set; }
    public decimal SignupBonusCredits { get; set; }
}

public class AdminUserWalletDto
{
    public string UserId { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public decimal Balance { get; set; }
    public decimal ReservedBalance { get; set; }
    public decimal AvailableBalance { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class AdminWalletQueryDto : PaginationParams
{
    public string? Search { get; set; }
    public bool OnlyLowBalance { get; set; }
}

public class AdjustUserCreditRequestDto
{
    public string UserId { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Description { get; set; } = string.Empty;
}

public class AdminCreditStatsQueryDto
{
    public DateTime? FromUtc { get; set; }
    public DateTime? ToUtc { get; set; }
}

public class AdminCreditStatsDto
{
    public decimal TotalConsumed { get; set; }
    public int AiUsageCount { get; set; }
    public decimal TotalGranted { get; set; }
    public decimal TotalRevoked { get; set; }
    public decimal NetFlow => TotalGranted - TotalConsumed - TotalRevoked;
}
