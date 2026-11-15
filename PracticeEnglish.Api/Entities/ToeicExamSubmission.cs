using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Entities;

public class ToeicExamSubmission
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public Guid ExamId { get; set; }

    public ToeicExamMode Mode { get; set; } = ToeicExamMode.Full;
    public List<int> SelectedParts { get; set; } = [1, 2, 3, 4, 5, 6, 7];

    public int DurationSpentSeconds { get; set; }

    public int ListeningRaw { get; set; }
    public int ReadingRaw { get; set; }
    public int ListeningScaledScore { get; set; }
    public int ReadingScaledScore { get; set; }
    public int TotalScore { get; set; }

    public int CorrectCount { get; set; }
    public int TotalQuestions { get; set; }
    public double AccuracyPercentage { get; set; }

    public CefrLevel CefrLevel { get; set; } = CefrLevel.A1;
    public string ProficiencySummary { get; set; } = string.Empty;

    public List<ToeicSubmittedAnswerData> Answers { get; set; } = [];
    public List<ToeicPartPerformanceData> PartPerformances { get; set; } = [];

    public DateTime CompletedAt { get; set; } = DateTime.UtcNow;

    public AppUser User { get; set; } = null!;
    public ToeicExam Exam { get; set; } = null!;
}

public class ToeicSubmittedAnswerData
{
    public int QuestionNumber { get; set; }
    public int PartNumber { get; set; }
    public ToeicOptionChoice? SelectedChoice { get; set; }
    public ToeicOptionChoice CorrectChoice { get; set; }
    public bool IsCorrect { get; set; }
    public bool IsFlagged { get; set; }
}

public class ToeicPartPerformanceData
{
    public int PartNumber { get; set; }
    public ToeicSectionType Section { get; set; }
    public int TotalQuestions { get; set; }
    public int CorrectCount { get; set; }
    public int IncorrectCount { get; set; }
    public int UnansweredCount { get; set; }
    public double AccuracyPercentage { get; set; }
    public int TimeSpentSeconds { get; set; }
}

