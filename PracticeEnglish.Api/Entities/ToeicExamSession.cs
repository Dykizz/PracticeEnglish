using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Entities;

public class ToeicExamSession
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public Guid ExamId { get; set; }

    public ToeicExamMode Mode { get; set; } = ToeicExamMode.Full;
    public List<int> SelectedParts { get; set; } = [1, 2, 3, 4, 5, 6, 7];

    public int CurrentQuestionNumber { get; set; } = 1;
    public int RemainingTimeSeconds { get; set; }
    public int ElapsedTimeSeconds { get; set; }
    public int TotalDurationSeconds { get; set; }

    public List<ToeicSessionAnswerData> Answers { get; set; } = [];
    public List<ToeicSessionPartTimeData> PartTimeSpent { get; set; } = [];

    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    public DateTime LastActiveAt { get; set; } = DateTime.UtcNow;
    public bool IsSubmitted { get; set; }

    public AppUser User { get; set; } = null!;
    public ToeicExam Exam { get; set; } = null!;
}

public class ToeicSessionAnswerData
{
    public int QuestionNumber { get; set; }
    public ToeicOptionChoice? SelectedChoice { get; set; }
    public bool IsFlagged { get; set; }
}

public class ToeicSessionPartTimeData
{
    public int PartNumber { get; set; }
    public int TimeSpentSeconds { get; set; }
}

