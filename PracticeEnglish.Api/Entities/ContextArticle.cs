using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Entities;

public class ContextArticle
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TopicId { get; set; }

    public string Slug { get; set; } = string.Empty;
    public string TitleEn { get; set; } = string.Empty;
    public string TitleVi { get; set; } = string.Empty;
    public ArticleLevel Level { get; set; } = ArticleLevel.Intermediate;
    public int ReadTimeMinutes { get; set; } = 3;
    public int WordCount { get; set; }
    public string Summary { get; set; } = string.Empty;

    public List<Guid> VocabularyIds { get; set; } = [];

    public bool IsPublished { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? DeletedAt { get; set; }

    // Navigation Properties
    public Topic? Topic { get; set; }
    public ICollection<ContextSentence> Sentences { get; set; } = [];
}

