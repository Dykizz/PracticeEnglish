namespace PracticeEnglish.Api.Entities;

public class DeckVocabulary
{
    public Guid DeckId { get; set; }
    public Guid VocabularyId { get; set; }
    public int OrderIndex { get; set; } = 0;

    public Deck Deck { get; set; } = null!;
    public Vocabulary Vocabulary { get; set; } = null!;
}

