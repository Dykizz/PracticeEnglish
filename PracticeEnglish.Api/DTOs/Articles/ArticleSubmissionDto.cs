using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Articles;

public class ArticleSubmissionSummaryDto
{
    public Guid Id { get; set; }
    public Guid ArticleId { get; set; }
    public string ArticleTitle { get; set; } = string.Empty;
    public ArticleType ArticleType { get; set; }
    public string? TopicName { get; set; }

    public int Score { get; set; }
    public bool IsAcceptable => Score >= 60;
    public int WordCount { get; set; }

    public DateTime CreatedAt { get; set; }
}

public class ArticleSubmissionDto : ArticleSubmissionSummaryDto
{
    public string UserContent { get; set; } = string.Empty;

    public WritingEvaluationFeedbackDto Feedback { get; set; } = new();
    public string FinalText { get; set; } = string.Empty;
    public string? FinalTextVietnamese { get; set; }
}

