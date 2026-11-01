using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Vocabularies;

public class VocabularySuggestionDto
{
    public Guid Id { get; set; }
    public string Word { get; set; } = string.Empty;
    public string? Phonetic { get; set; }
    public PartOfSpeech PartOfSpeech { get; set; }
    public CefrLevel CefrLevel { get; set; }
    public string VietnameseMeaning { get; set; } = string.Empty;
}

