using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Toeic;

public class ToeicAnalyticsQueryParams
{
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int TzOffsetMinutes { get; set; } = 420;
}

public class ToeicQuestionsQueryParams : ToeicAnalyticsQueryParams
{
    public ToeicExamMode? Mode { get; set; }
}

public class ToeicSubmissionsQueryParams : PaginationParams
{
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int TzOffsetMinutes { get; set; } = 420;
    public ToeicExamMode? Mode { get; set; }
}

public class ToeicOverviewAnalyticsDto
{
    public ToeicOverviewKpisDto Kpis { get; set; } = new();
    public List<ToeicScoreBandStatDto> ScoreDistribution { get; set; } = [];
    public List<ToeicDailyTrendPointDto> DailyTrend { get; set; } = [];
    public ToeicPartAccuracyByModeDto<ToeicPartStatDto> PartAccuracyByMode { get; set; } = new();
}

public class ToeicOverviewKpisDto
{
    public int TotalSubmissions { get; set; }
    public int FullSubmissions { get; set; }
    public int PracticeSubmissions { get; set; }
    public int UniqueLearners { get; set; }
    public double? LearnerGrowthPercent { get; set; }
    public int ActiveInProgress { get; set; }
    public int AvgFullScore { get; set; }
    public int MedianFullScore { get; set; }
    public int AvgListeningScore { get; set; }
    public int AvgReadingScore { get; set; }
    public double AvgAccuracy { get; set; }
    public double FullCompletionRate { get; set; }
    public int AvgFullDurationMinutes { get; set; }
}

public class ToeicScoreBandStatDto
{
    public ToeicScoreBand Band { get; set; }
    public int Count { get; set; }
    public double Percentage { get; set; }
}

public class ToeicDailyTrendPointDto
{
    public string DateLabel { get; set; } = string.Empty;
    public DateOnly Date { get; set; }
    public int FullCount { get; set; }
    public int PracticeCount { get; set; }
    public double AvgAccuracy { get; set; }
}

public class ToeicPartStatDto
{
    public int PartNumber { get; set; }
    public double Accuracy { get; set; }
    public int Attempts { get; set; }
    public double? AvgSecondsPerQuestion { get; set; }
}

public class ToeicQuestionAnalyticsResponseDto
{
    public List<ToeicQuestionStatDto> QuestionStats { get; set; } = [];
    public List<ToeicQuestionStatDto> LowestAccuracyQuestions { get; set; } = [];
}

public class ToeicQuestionStatDto
{
    public int QuestionNumber { get; set; }
    public int PartNumber { get; set; }
    public ToeicOptionChoice CorrectChoice { get; set; }
    public double Accuracy { get; set; }
    public double WrongRate { get; set; }
    public double SkipRate { get; set; }
    public Dictionary<ToeicOptionChoice, double> ChoiceDistribution { get; set; } = [];
    public ToeicOptionChoice? TopDistractor { get; set; }
    public double TopDistractorRate { get; set; }
    public int AttemptsCount { get; set; }
}

public class ToeicRecentSubmissionDto
{
    public Guid Id { get; set; }
    public string LearnerName { get; set; } = string.Empty;
    public string LearnerEmail { get; set; } = string.Empty;
    public ToeicExamMode Mode { get; set; }
    public List<int> SelectedParts { get; set; } = [];
    public int? TotalScore { get; set; }
    public int? ListeningScore { get; set; }
    public int? ReadingScore { get; set; }
    public double AccuracyPercentage { get; set; }
    public int DurationMinutes { get; set; }
    public DateTime CompletedAt { get; set; }
}
