namespace PracticeEnglish.Api.Entities;

public class EmailPractice
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Title { get; set; } = string.Empty;
    public string Sender { get; set; } = string.Empty;
    public string Recipient { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string IncomingEmail { get; set; } = string.Empty;
    public List<string> Directions { get; set; } = [];

    public string FullEnglishResponse { get; set; } = string.Empty;
    public string FullVietnameseResponse { get; set; } = string.Empty;

    public int TotalSentences { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? DeletedAt { get; set; }

    public ICollection<EmailPracticeSentence> Sentences { get; set; } = [];
    public ICollection<UserEmailPracticeProgress> UserProgresses { get; set; } = [];
    public ICollection<EmailPracticeSubmission> Submissions { get; set; } = [];
}
