using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Vocabularies;

public class VocabularyDto
{
    public Guid Id { get; set; }
    public string Word { get; set; } = string.Empty;
    public string? Phonetic { get; set; }
    public PartOfSpeech PartOfSpeech { get; set; }
    public CefrLevel CefrLevel { get; set; }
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
    public DateTime CreatedAt { get; set; }
}

