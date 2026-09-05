namespace PracticeEnglish.Api.Entities;

public class EssaySentence
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid EssayId { get; set; }

    public int OrderIndex { get; set; }
    public string VietnameseText { get; set; } = string.Empty;
    public string EnglishText { get; set; } = string.Empty;

    public List<string> AlternativeAnswers { get; set; } = [];
    public List<VocabularyHint> VocabularyHints { get; set; } = [];
    public List<GrammarHint> GrammarHints { get; set; } = [];

    public Essay? Essay { get; set; }
}

public class VocabularyHint
{
    public string Word { get; set; } = string.Empty;
    public string Meaning { get; set; } = string.Empty;
    public string? Type { get; set; }
}

public class GrammarHint
{
    public string Pattern { get; set; } = string.Empty;
    public string Usage { get; set; } = string.Empty;
}
