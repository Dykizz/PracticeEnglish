using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.DTOs.Vocabularies;

namespace PracticeEnglish.Api.DTOs.Articles;

public class ArticleSummaryDto
{
    public Guid Id { get; set; }
    public Guid TopicId { get; set; }
    public string TopicName { get; set; } = string.Empty;

    public ArticleType Type { get; set; } = ArticleType.Reading;
    public ArticleLevel Level { get; set; } = ArticleLevel.Intermediate;

    public string Slug { get; set; } = string.Empty;
    public string TitleEn { get; set; } = string.Empty;
    public string? TitleVi { get; set; }
    public string? Summary { get; set; }

    public int WordCount { get; set; }
    public int ReadTimeMinutes { get; set; } = 3;
    public int TotalSentences { get; set; }
    public int TotalVocabularies { get; set; }
    public string? AudioUrl { get; set; }
    public bool IsPublished { get; set; } = true;

    public UserArticleProgressDto? UserProgress { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class ArticleDetailDto : ArticleSummaryDto
{
    public string? PromptHtml { get; set; }
    public string FullEnglishText { get; set; } = string.Empty;
    public string FullVietnameseText { get; set; } = string.Empty;

    public List<ArticleSentenceDto> Sentences { get; set; } = [];
    public List<VocabularyDto> Vocabularies { get; set; } = [];
}

public class ArticleStatsDto
{
    public int TotalArticles { get; set; }
    public int TotalPublishedArticles { get; set; }
    public int TotalVocabularies { get; set; }
    public int TotalSentences { get; set; }
    public double AverageReadTimeMinutes { get; set; }
}

