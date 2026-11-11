using PracticeEnglish.Api.DTOs.Articles;

namespace PracticeEnglish.Api.Entities;

public class ArticleSubmission
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public Guid ArticleId { get; set; }

    public string UserContent { get; set; } = string.Empty;
    public int Score { get; set; }

    public WritingEvaluationFeedbackDto Feedback { get; set; } = new();
    public string FinalText { get; set; } = string.Empty;
    public string? FinalTextVietnamese { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public AppUser? User { get; set; }
    public Article? Article { get; set; }
}

