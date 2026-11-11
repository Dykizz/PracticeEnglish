using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Entities;

public class Article
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TopicId { get; set; }

    public ArticleType Type { get; set; } = ArticleType.Reading;
    public ArticleLevel Level { get; set; } = ArticleLevel.Intermediate;

    public string Slug { get; set; } = string.Empty;
    public string TitleEn { get; set; } = string.Empty;
    public string? TitleVi { get; set; }

    public string? PromptHtml { get; set; }
    public string? Summary { get; set; }

    public string FullEnglishText { get; set; } = string.Empty;
    public string FullVietnameseText { get; set; } = string.Empty;

    public int WordCount { get; set; }
    public int ReadTimeMinutes { get; set; } = 3;
    public int TotalSentences { get; set; }
    public int TotalVocabularies { get; set; }
    public string? AudioUrl { get; set; }

    public bool IsPublished { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? DeletedAt { get; set; }

    public Topic? Topic { get; set; }
    public ICollection<ArticleSentence> Sentences { get; set; } = [];
    public ICollection<UserArticleProgress> UserProgresses { get; set; } = [];
    public ICollection<ArticleSubmission> Submissions { get; set; } = [];
}

