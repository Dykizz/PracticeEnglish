namespace PracticeEnglish.Api.DTOs.Topics;

public class TopicDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int TotalEssays { get; set; }
    public int TotalPicturePracticeSets { get; set; }
    public int TotalSpeakingPractices { get; set; }
    public int TotalContextArticles { get; set; }
}
