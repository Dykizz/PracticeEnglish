namespace PracticeEnglish.Api.DTOs.Essays;

public class EssaySummaryDto
{
    public Guid Id { get; set; }
    public Guid TopicId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string EnglishPrompt { get; set; } = string.Empty;
    public string VietnamesePrompt { get; set; } = string.Empty;
    public int TotalSentences { get; set; }
    public int TotalSubmissions { get; set; }
    public DateTime CreatedAt { get; set; }
    public UserProgressDto? UserProgress { get; set; }
}
