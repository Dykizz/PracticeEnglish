namespace PracticeEnglish.Api.Entities;

public class UserToeicDictationProgress
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public Guid ExamId { get; set; }

    public List<string> CompletedSentenceIds { get; set; } = [];
    public int CompletedCount { get; set; }
    public int? LastPartNumber { get; set; }
    public string? LastSentenceId { get; set; }
    public DateTime LastPracticedAt { get; set; } = DateTime.UtcNow;

    public AppUser User { get; set; } = null!;
    public ToeicExam Exam { get; set; } = null!;
}
