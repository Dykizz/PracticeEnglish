namespace PracticeEnglish.Api.Entities;

public class UserEmailPracticeProgress
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public Guid EmailPracticeId { get; set; }

    public int LastCompletedSentenceIndex { get; set; }
    public bool IsCompleted { get; set; }
    public DateTime LastPracticedAt { get; set; } = DateTime.UtcNow;

    public AppUser? User { get; set; }
    public EmailPractice? EmailPractice { get; set; }
}
