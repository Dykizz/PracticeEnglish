using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Entities;

public class UserToeicWrongQuestion
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public Guid ExamId { get; set; }
    public Guid QuestionId { get; set; }

    public int PartNumber { get; set; }
    public int QuestionNumber { get; set; }

    public int WrongCount { get; set; } = 1;
    public ToeicOptionChoice? LastSelectedChoice { get; set; }
    public DateTime LastWrongAt { get; set; } = DateTime.UtcNow;

    public AppUser User { get; set; } = null!;
    public ToeicExam Exam { get; set; } = null!;
    public ToeicQuestion Question { get; set; } = null!;
}
