namespace PracticeEnglish.Api.Entities;

public class UserCreditWallet
{
    public string UserId { get; set; } = string.Empty;
    public AppUser User { get; set; } = null!;

    public decimal Balance { get; set; }
    public decimal ReservedBalance { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
