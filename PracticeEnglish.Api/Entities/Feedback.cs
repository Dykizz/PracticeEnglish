using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Entities;

public class Feedback
{
    public Guid Id { get; set; } = Guid.NewGuid();

    // Null khi người gửi là khách chưa đăng nhập
    public string? UserId { get; set; }
    public AppUser? User { get; set; }

    public FeedbackCategory Category { get; set; } = FeedbackCategory.BugReport;
    public FeedbackStatus Status { get; set; } = FeedbackStatus.New;

    public string Content { get; set; } = string.Empty;
    public string? ContactEmail { get; set; }
    public string? PageUrl { get; set; }
    public string? UserAgent { get; set; }

    public List<string> AttachmentUrls { get; set; } = [];

    public string? HandledById { get; set; }
    public AppUser? HandledBy { get; set; }
    public DateTime? RepliedAt { get; set; }
    public DateTime? UserLastReadAt { get; set; }
    public DateTime? AdminLastReadAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<FeedbackMessage> Messages { get; set; } = [];
}
