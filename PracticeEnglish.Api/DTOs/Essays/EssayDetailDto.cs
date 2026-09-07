namespace PracticeEnglish.Api.DTOs.Essays;

public class EssayDetailDto
{
    public Guid Id { get; set; }
    public Guid TopicId { get; set; }
    public string TopicName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string EnglishPrompt { get; set; } = string.Empty;
    public string VietnamesePrompt { get; set; } = string.Empty;
    public string FullEnglishEssay { get; set; } = string.Empty;
    public string FullVietnameseEssay { get; set; } = string.Empty;
    public int TotalSentences { get; set; }
    public UserProgressDto? UserProgress { get; set; }
    public List<EssaySentenceDto> Sentences { get; set; } = [];
}
