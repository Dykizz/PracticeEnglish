namespace PracticeEnglish.Api.DTOs.Articles;

public class UserArticleProgressDto
{
    public int LastCompletedSentenceIndex { get; set; }
    public bool IsCompleted { get; set; }
    public DateTime? LastPracticedAt { get; set; }
}

