using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Sentences;

namespace PracticeEnglish.Api.DTOs.Emails;

public class EmailPracticeSubmissionParams : PaginationParams
{
    public Guid? EmailPracticeId { get; set; }
}

public class EmailPracticeSubmissionSummaryDto
{
    public Guid Id { get; set; }
    public Guid EmailPracticeId { get; set; }
    public string EmailTitle { get; set; } = string.Empty;
    public string Sender { get; set; } = string.Empty;
    public string Recipient { get; set; } = string.Empty;
    public int Score { get; set; }
    public bool IsAcceptable => Score >= 60;
    public int WordCount { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class EmailPracticeSubmissionDetailDto
{
    public Guid Id { get; set; }
    public Guid EmailPracticeId { get; set; }
    public string EmailTitle { get; set; } = string.Empty;
    public string Sender { get; set; } = string.Empty;
    public string Recipient { get; set; } = string.Empty;
    public string UserContent { get; set; } = string.Empty;
    public int Score { get; set; }
    public bool IsAcceptable => Score >= 60;
    public int WordCount { get; set; }
    public WritingEvaluationFeedbackDto Feedback { get; set; } = new();
    public string FinalText { get; set; } = string.Empty;
    public string? FinalTextVietnamese { get; set; }
    public DateTime CreatedAt { get; set; }
}
