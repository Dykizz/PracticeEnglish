namespace PracticeEnglish.Api.DTOs.Essays;

public class UserProgressDto
{
    public int LastCompletedSentenceIndex { get; set; }
    public bool IsCompleted { get; set; }
    public DateTime? LastPracticedAt { get; set; }
}
