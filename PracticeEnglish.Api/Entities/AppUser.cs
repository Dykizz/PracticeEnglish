using Microsoft.AspNetCore.Identity;

namespace PracticeEnglish.Api.Entities;

public class AppUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LastLoginAt { get; set; }
    public bool IsActive { get; set; } = true;
    public string? RefreshToken { get; set; }
    public DateTime? RefreshTokenExpiryTime { get; set; }
    public int DailyGoal { get; set; } = 20;

    public ICollection<UserEssayProgress> EssayProgresses { get; set; } = [];
    public ICollection<UserPictureSetProgress> PictureSetProgresses { get; set; } = [];
    public ICollection<UserEmailPracticeProgress> EmailPracticeProgresses { get; set; } = [];
    public ICollection<EssaySubmission> EssaySubmissions { get; set; } = [];
    public ICollection<EmailPracticeSubmission> EmailPracticeSubmissions { get; set; } = [];
    public ICollection<PicturePracticeSubmission> PicturePracticeSubmissions { get; set; } = [];

    public ICollection<Deck> CreatedDecks { get; set; } = [];
    public ICollection<UserVocabProgress> VocabProgresses { get; set; } = [];
    public ICollection<UserDailyStudyStat> DailyStudyStats { get; set; } = [];
}