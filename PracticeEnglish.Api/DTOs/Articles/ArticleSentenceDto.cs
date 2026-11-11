using PracticeEnglish.Api.DTOs.Vocabularies;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.DTOs.Articles;

public class ArticleSentenceDto
{
    public Guid Id { get; set; }
    public int OrderIndex { get; set; }
    public int ParagraphIndex { get; set; } = 1;

    public string EnglishText { get; set; } = string.Empty;
    public string VietnameseText { get; set; } = string.Empty;
    public string? AudioUrl { get; set; }

    public List<VocabularyDto> Vocabularies { get; set; } = [];
    public List<GrammarHint> GrammarHints { get; set; } = [];
}

