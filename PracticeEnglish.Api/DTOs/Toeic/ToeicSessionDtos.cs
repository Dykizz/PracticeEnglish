using System.ComponentModel.DataAnnotations;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Toeic;

public class SaveToeicSessionRequest
{
    public ToeicExamMode Mode { get; set; } = ToeicExamMode.Full;
    public List<int> SelectedParts { get; set; } = [1, 2, 3, 4, 5, 6, 7];
    public int CurrentQuestionNumber { get; set; } = 1;
    public int RemainingTimeSeconds { get; set; }
    public int ElapsedTimeSeconds { get; set; }
    public int TotalDurationSeconds { get; set; }
    public Dictionary<int, ToeicOptionChoice?> Answers { get; set; } = [];
    public List<int> Flags { get; set; } = [];
    public Dictionary<int, int> PartTimeSpentSeconds { get; set; } = [];
}

public class ToeicSessionStateDto
{
    public Guid Id { get; set; }
    public Guid ExamId { get; set; }
    public ToeicExamMode Mode { get; set; }
    public List<int> SelectedParts { get; set; } = [];
    public int CurrentQuestionNumber { get; set; }
    public int RemainingTimeSeconds { get; set; }
    public int ElapsedTimeSeconds { get; set; }
    public int TotalDurationSeconds { get; set; }
    public Dictionary<int, ToeicOptionChoice?> Answers { get; set; } = [];
    public List<int> Flags { get; set; } = [];
    public Dictionary<int, int> PartTimeSpentSeconds { get; set; } = [];
    public DateTime StartedAt { get; set; }
    public DateTime LastActiveAt { get; set; }
    public bool IsSubmitted { get; set; }
}

public class SubmitToeicExamRequest
{
    public ToeicExamMode Mode { get; set; } = ToeicExamMode.Full;
    public List<int> SelectedParts { get; set; } = [1, 2, 3, 4, 5, 6, 7];
    public int DurationSpentSeconds { get; set; }
    public Dictionary<int, ToeicOptionChoice?> Answers { get; set; } = [];
    public List<int> Flags { get; set; } = [];
    public Dictionary<int, int> PartTimeSpentSeconds { get; set; } = [];
}

public class ToeicSubmissionSummaryDto
{
    public Guid Id { get; set; }
    public Guid ExamId { get; set; }
    public string ExamSlug { get; set; } = string.Empty;
    public string ExamTitle { get; set; } = string.Empty;
    public ToeicExamMode Mode { get; set; }
    public List<int> SelectedParts { get; set; } = [];
    public DateTime CompletedAt { get; set; }
    public int DurationSpentSeconds { get; set; }
    public int ListeningRaw { get; set; }
    public int ReadingRaw { get; set; }
    public int ListeningScore { get; set; }
    public int ReadingScore { get; set; }
    public int TotalScore { get; set; }
    public int CorrectCount { get; set; }
    public int TotalQuestions { get; set; }
    public double AccuracyPercentage { get; set; }
    public CefrLevel CefrLevel { get; set; }
    public string ProficiencySummary { get; set; } = string.Empty;
    public List<ToeicPartPerformanceData> PartPerformance { get; set; } = [];
}

public class ToeicReviewDto
{
    public Guid ExamId { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? AudioUrl { get; set; }
    public ToeicSubmissionSummaryDto Submission { get; set; } = new();
    public List<ToeicExamGroupDto> Groups { get; set; } = [];
}

public class ToeicExamAnalyticsDto
{
    public Guid ExamId { get; set; }
    public int AttemptsCount { get; set; }
    public int FullAttemptsCount { get; set; }
    public int BestTotalScore { get; set; }
    public int? LatestFullScore { get; set; }
    public int? LatestFullDelta { get; set; }
    public int BestListeningScore { get; set; }
    public int BestReadingScore { get; set; }
    public double AvgAccuracy { get; set; }
    public List<ToeicScoreTrendPointDto> FullScoreTrend { get; set; } = [];
    public ToeicPartAccuracyByModeDto PartAccuracy { get; set; } = new();
}

public class ToeicScoreTrendPointDto
{
    public Guid SubmissionId { get; set; }
    public DateTime CompletedAt { get; set; }
    public int TotalScore { get; set; }
    public int ListeningScore { get; set; }
    public int ReadingScore { get; set; }
    public double AccuracyPercentage { get; set; }
}

public class ToeicPartAccuracyByModeDto<T>
{
    public List<T> All { get; set; } = [];
    public List<T> Full { get; set; } = [];
    public List<T> Practice { get; set; } = [];
}

public class ToeicPartAccuracyByModeDto : ToeicPartAccuracyByModeDto<ToeicPartAggregateStatDto>;

public class ToeicPartAggregateStatDto
{
    public int PartNumber { get; set; }
    public int Correct { get; set; }
    public int Total { get; set; }
    public double Accuracy { get; set; }
    public double? AvgSecondsPerQuestion { get; set; }
}

public class SaveToeicDictationSentenceRequest
{
    [Required(ErrorMessage = "SentenceId là bắt buộc.")]
    [MaxLength(128)]
    public string SentenceId { get; set; } = string.Empty;

    [Range(1, 4, ErrorMessage = "PartNumber phải từ 1 đến 4.")]
    public int PartNumber { get; set; }
}

public class ToeicDictationProgressDto
{
    public Guid ExamId { get; set; }
    public List<string> CompletedSentenceIds { get; set; } = [];
    public int CompletedCount { get; set; }
    public int? LastPartNumber { get; set; }
    public string? LastSentenceId { get; set; }
    public DateTime? LastPracticedAt { get; set; }
}
