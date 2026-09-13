using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Sentences;

namespace PracticeEnglish.Api.DTOs.Essays;

public class EssaySubmissionParams : PaginationParams
{
    public Guid? EssayId { get; set; }
}

public class EssaySubmissionSummaryDto
{
    public Guid Id { get; set; }
    public Guid EssayId { get; set; }
    public string EssayTitle { get; set; } = string.Empty;
    public string? TopicName { get; set; }
    public int Score { get; set; }
    public bool IsAcceptable => Score >= 60;
    public int WordCount { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class EssaySubmissionDetailDto
{
    public Guid Id { get; set; }
    public Guid EssayId { get; set; }
    public string EssayTitle { get; set; } = string.Empty;
    public string? TopicName { get; set; }
    public string UserContent { get; set; } = string.Empty;
    public int Score { get; set; }
    public bool IsAcceptable => Score >= 60;
    public int WordCount { get; set; }
    public WritingEvaluationFeedbackDto Feedback { get; set; } = new();
    public string FinalText { get; set; } = string.Empty;
    public string? FinalTextVietnamese { get; set; }
    public DateTime CreatedAt { get; set; }
}
