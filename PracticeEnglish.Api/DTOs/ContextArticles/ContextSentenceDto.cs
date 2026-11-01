using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.ContextArticles;

public class ContextSentenceDto
{
    public Guid Id { get; set; }
    public int ParagraphIndex { get; set; }
    public int OrderIndex { get; set; }
    public string EnglishText { get; set; } = string.Empty;
    public string VietnameseText { get; set; } = string.Empty;
    public string? AudioUrl { get; set; }
}

public class CreateContextSentenceDto
{
    private string _englishText = string.Empty;
    private string _vietnameseText = string.Empty;
    private string? _audioUrl;

    [Range(0, 1000, ErrorMessage = "Chỉ số đoạn văn không hợp lệ.")]
    public int ParagraphIndex { get; set; }

    [Range(0, 10000, ErrorMessage = "Thứ tự câu không hợp lệ.")]
    public int OrderIndex { get; set; }

    [Required(ErrorMessage = "Câu tiếng Anh không được để trống.")]
    public string EnglishText
    {
        get => _englishText;
        set => _englishText = value?.Trim() ?? string.Empty;
    }

    [Required(ErrorMessage = "Câu tiếng Việt không được để trống.")]
    public string VietnameseText
    {
        get => _vietnameseText;
        set => _vietnameseText = value?.Trim() ?? string.Empty;
    }

    [MaxLength(500, ErrorMessage = "Audio URL không vượt quá 500 ký tự.")]
    public string? AudioUrl
    {
        get => _audioUrl;
        set => _audioUrl = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }
}
