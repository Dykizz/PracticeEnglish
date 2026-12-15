namespace PracticeEnglish.Api.Entities;

public class FeedbackMessage
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid FeedbackId { get; set; }
    public Feedback Feedback { get; set; } = null!;

    public string? SenderUserId { get; set; }
    public AppUser? SenderUser { get; set; }

    public bool IsFromAdmin { get; set; }
    public string Content { get; set; } = string.Empty;
    public List<string> AttachmentUrls { get; set; } = [];

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
