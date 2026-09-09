namespace PracticeEnglish.Api.Entities;

public class EmailPracticeSentence
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid EmailPracticeId { get; set; }

    public int OrderIndex { get; set; }
    public string VietnameseText { get; set; } = string.Empty;
    public string EnglishText { get; set; } = string.Empty;

    public List<string> AlternativeAnswers { get; set; } = [];
    public List<VocabularyHint> VocabularyHints { get; set; } = [];
    public List<GrammarHint> GrammarHints { get; set; } = [];

    public EmailPractice? EmailPractice { get; set; }
}
