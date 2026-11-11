using System.ComponentModel.DataAnnotations;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Articles;

public class CreateArticleDto
{
    [Required(ErrorMessage = "Vui lòng chọn chủ đề liên kết.")]
    public Guid TopicId { get; set; }

    public ArticleType Type { get; set; } = ArticleType.Reading;
    public ArticleLevel Level { get; set; } = ArticleLevel.Intermediate;

    private string? _slug;
    public string? Slug
    {
        get => _slug;
        set => _slug = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    private string _titleEn = string.Empty;
    [Required(ErrorMessage = "Tiêu đề tiếng Anh không được để trống.")]
    [MaxLength(255, ErrorMessage = "Tiêu đề tiếng Anh không vượt quá 255 ký tự.")]
    public string TitleEn
    {
        get => _titleEn;
        set => _titleEn = value?.Trim() ?? string.Empty;
    }

    private string? _titleVi = string.Empty;
    [Required(ErrorMessage = "Tiêu đề tiếng Việt không được để trống.")]
    [MaxLength(255, ErrorMessage = "Tiêu đề tiếng Việt không vượt quá 255 ký tự.")]
    public string? TitleVi
    {
        get => _titleVi;
        set => _titleVi = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    private string? _promptHtml;
    public string? PromptHtml
    {
        get => _promptHtml;
        set => _promptHtml = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    private string? _summary;
    [MaxLength(1000, ErrorMessage = "Tóm tắt không vượt quá 1000 ký tự.")]
    public string? Summary
    {
        get => _summary;
        set => _summary = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    private string _fullEnglishText = string.Empty;
    public string FullEnglishText
    {
        get => !string.IsNullOrWhiteSpace(_fullEnglishText)
            ? _fullEnglishText
            : string.Join(" ", Sentences.Select(s => s.EnglishText).Where(s => !string.IsNullOrWhiteSpace(s)));
        set => _fullEnglishText = value?.Trim() ?? string.Empty;
    }

    private string _fullVietnameseText = string.Empty;
    public string FullVietnameseText
    {
        get => !string.IsNullOrWhiteSpace(_fullVietnameseText)
            ? _fullVietnameseText
            : string.Join(" ", Sentences.Select(s => s.VietnameseText).Where(s => !string.IsNullOrWhiteSpace(s)));
        set => _fullVietnameseText = value?.Trim() ?? string.Empty;
    }

    private string? _audioUrl;
    public string? AudioUrl
    {
        get => _audioUrl;
        set => _audioUrl = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    public int? ReadTimeMinutes { get; set; }
    public bool IsPublished { get; set; } = true;
    public List<CreateArticleSentenceDto> Sentences { get; set; } = [];
}

public class UpdateArticleDto : CreateArticleDto
{
}

public class CreateArticleSentenceDto
{
    public int OrderIndex { get; set; }
    public int ParagraphIndex { get; set; } = 1;

    private string _englishText = string.Empty;
    [Required(ErrorMessage = "Nội dung câu tiếng Anh không được để trống.")]
    public string EnglishText
    {
        get => _englishText;
        set => _englishText = value?.Trim() ?? string.Empty;
    }

    private string _vietnameseText = string.Empty;
    [Required(ErrorMessage = "Nội dung câu tiếng Việt không được để trống.")]
    public string VietnameseText
    {
        get => _vietnameseText;
        set => _vietnameseText = value?.Trim() ?? string.Empty;
    }

    private string? _audioUrl;
    public string? AudioUrl
    {
        get => _audioUrl;
        set => _audioUrl = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    public List<SentenceVocabInputDto> Vocabularies { get; set; } = [];
    public List<GrammarHint>? GrammarHints { get; set; } = [];
}

public class SentenceVocabInputDto
{
    private string _word = string.Empty;
    private string? _phonetic;
    private string _vietnameseMeaning = string.Empty;
    private string? _englishDefinition;
    private string? _example;
    private string? _exampleVi;
    private List<string>? _collocations = [];
    private string? _mnemonic;
    private string? _audioUrl;

    public Guid? Id { get; set; }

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

    public PartOfSpeech PartOfSpeech { get; set; } = PartOfSpeech.Noun;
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

    public List<string>? Collocations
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

    [MaxLength(500, ErrorMessage = "Audio URL không vượt quá 500 ký tự.")]
    public string? AudioUrl
    {
        get => _audioUrl;
        set => _audioUrl = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }
}
