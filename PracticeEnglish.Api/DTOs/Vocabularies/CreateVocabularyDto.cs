using System.ComponentModel.DataAnnotations;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Vocabularies;

public class CreateVocabularyDto : IValidatableObject
{
    private string _word = string.Empty;
    private string? _phonetic;
    private string _vietnameseMeaning = string.Empty;
    private string? _englishDefinition;
    private string? _example;
    private string? _exampleVi;
    private List<string> _collocations = [];
    private string? _mnemonic;
    private string? _audioUrl;

    [Required(ErrorMessage = "Từ vựng không được để trống.")]
    [MaxLength(100, ErrorMessage = "Từ vựng không vượt quá 100 ký tự.")]
    public string Word
    {
        get => _word;
        set => _word = value?.Trim() ?? string.Empty;
    }

    [MaxLength(100, ErrorMessage = "Phiên âm không vượt quá 100 ký tự.")]
    public string? Phonetic
    {
        get => _phonetic;
        set => _phonetic = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    [Required(ErrorMessage = "Từ loại không được để trống.")]
    public PartOfSpeech PartOfSpeech { get; set; } = PartOfSpeech.Noun;

    [Required(ErrorMessage = "Cấp độ CEFR không được để trống.")]
    public CefrLevel CefrLevel { get; set; } = CefrLevel.B1;

    [Required(ErrorMessage = "Nghĩa tiếng Việt không được để trống.")]
    [MaxLength(300, ErrorMessage = "Nghĩa tiếng Việt không vượt quá 300 ký tự.")]
    public string VietnameseMeaning
    {
        get => _vietnameseMeaning;
        set => _vietnameseMeaning = value?.Trim() ?? string.Empty;
    }

    public string? EnglishDefinition
    {
        get => _englishDefinition;
        set => _englishDefinition = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    public string? Example
    {
        get => _example;
        set => _example = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    public string? ExampleVi
    {
        get => _exampleVi;
        set => _exampleVi = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    public List<string> Collocations
    {
        get => _collocations;
        set => _collocations = value?
            .Where(c => !string.IsNullOrWhiteSpace(c))
            .Select(c => c.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList() ?? [];
    }

    public string? Mnemonic
    {
        get => _mnemonic;
        set => _mnemonic = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    [MaxLength(500, ErrorMessage = "Audio URL câu ví dụ không vượt quá 500 ký tự.")]
    public string? ExampleAudioUrl
    {
        get => _audioUrl;
        set => _audioUrl = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    [MaxLength(500, ErrorMessage = "Audio URL không vượt quá 500 ký tự.")]
    public string? AudioUrl
    {
        get => _audioUrl;
        set => _audioUrl = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (string.IsNullOrWhiteSpace(Word))
        {
            yield return new ValidationResult("Từ vựng không được chỉ chứa khoảng trắng.", [nameof(Word)]);
        }

        if (string.IsNullOrWhiteSpace(VietnameseMeaning))
        {
            yield return new ValidationResult("Nghĩa tiếng Việt không được chỉ chứa khoảng trắng.", [nameof(VietnameseMeaning)]);
        }
    }
}
