using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.ContextArticles;

public class ContextArticleSummaryDto
{
    public Guid Id { get; set; }
    public Guid TopicId { get; set; }
    public string TopicName { get; set; } = string.Empty;
    public string TopicSlug { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string TitleEn { get; set; } = string.Empty;
    public string TitleVi { get; set; } = string.Empty;
    public ArticleLevel Level { get; set; }
    public int ReadTimeMinutes { get; set; }
    public int WordCount { get; set; }
    public string Summary { get; set; } = string.Empty;
    public int TotalSentences { get; set; }
    public int TotalVocabularies { get; set; }
    public bool IsPublished { get; set; }
    public DateTime CreatedAt { get; set; }
}

