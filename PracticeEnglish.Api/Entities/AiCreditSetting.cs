namespace PracticeEnglish.Api.Entities;

public class AiCreditSetting
{
    public const int SingletonId = 1;

    public int Id { get; set; } = SingletonId;
    public bool IsCreditSystemEnabled { get; set; } = true;
    public decimal InputTokenRate { get; set; } = 0.001m;
    public decimal OutputTokenRate { get; set; } = 0.004m;
    public decimal MinRequiredBalance { get; set; } = 1.0000m;
    public decimal SignupBonusCredits { get; set; } = 100.0000m;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
