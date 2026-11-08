using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Entities;

public class Vocabulary
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Word { get; set; } = string.Empty;
    public string? Phonetic { get; set; }
    public PartOfSpeech PartOfSpeech { get; set; } = PartOfSpeech.Noun;
    public CefrLevel CefrLevel { get; set; } = CefrLevel.B1;

    public string VietnameseMeaning { get; set; } = string.Empty;
    public string? EnglishDefinition { get; set; }

    public string? Example { get; set; }
    public string? ExampleVi { get; set; }

    public List<string> Collocations { get; set; } = [];
    public string? Mnemonic { get; set; }
    public string? ExampleAudioUrl { get; set; }

    public string? AudioUrl
    {
        get => ExampleAudioUrl;
        set => ExampleAudioUrl = value;
    }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<DeckVocabulary> DeckVocabularies { get; set; } = [];
    public ICollection<UserVocabProgress> UserProgresses { get; set; } = [];
}

