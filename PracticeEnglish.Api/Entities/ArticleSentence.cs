namespace PracticeEnglish.Api.Entities;

public class ArticleSentence
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ArticleId { get; set; }

    public int ParagraphIndex { get; set; } = 1;
    public int OrderIndex { get; set; }

    public string EnglishText { get; set; } = string.Empty;
    public string VietnameseText { get; set; } = string.Empty;
    public string? AudioUrl { get; set; }

    public List<GrammarHint> GrammarHints { get; set; } = [];
    public List<SentenceVocabularyItem> Vocabularies { get; set; } = [];

    public Article? Article { get; set; }
}

/// <summary>
/// Gợi ý cấu trúc ngữ pháp thuộc câu bài đọc (lưu dạng JSONB trong bảng ArticleSentences).
/// </summary>
public class GrammarHint
{
    public string Pattern { get; set; } = string.Empty;
    public string Usage { get; set; } = string.Empty;
}

