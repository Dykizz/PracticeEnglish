namespace PracticeEnglish.Api.Entities;

public class ContextSentence
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ArticleId { get; set; }

    public int ParagraphIndex { get; set; } = 1;
    public int OrderIndex { get; set; }

    public string EnglishText { get; set; } = string.Empty;
    public string VietnameseText { get; set; } = string.Empty;
    public string? AudioUrl { get; set; }

    // Navigation Property
    public ContextArticle? Article { get; set; }
}

