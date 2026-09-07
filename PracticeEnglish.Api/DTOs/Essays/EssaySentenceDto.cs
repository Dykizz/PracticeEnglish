using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.DTOs.Essays;

public class EssaySentenceDto
{
    public Guid Id { get; set; }
    public int OrderIndex { get; set; }
    public string VietnameseText { get; set; } = string.Empty;
    public string EnglishText { get; set; } = string.Empty;
    public List<string> AlternativeAnswers { get; set; } = [];
    public List<VocabularyHint> VocabularyHints { get; set; } = [];
    public List<GrammarHint> GrammarHints { get; set; } = [];
}
