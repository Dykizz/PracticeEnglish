using System.ComponentModel.DataAnnotations;
using PracticeEnglish.Api.DTOs.Vocabularies;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.ContextArticles;

public class CreateContextArticleDto : IValidatableObject
{
    private string? _slug;
    private string _titleEn = string.Empty;
    private string _titleVi = string.Empty;
    private string _summary = string.Empty;
    private List<Guid> _vocabularyIds = [];
    private List<CreateContextSentenceDto> _sentences = [];
    private int _wordCount;

    [Required(ErrorMessage = "Chủ đề không được để trống.")]
    public Guid TopicId { get; set; }

    [MaxLength(255, ErrorMessage = "Slug không được vượt quá 255 ký tự.")]
    public string? Slug
    {
        get => _slug;
        set => _slug = string.IsNullOrWhiteSpace(value) ? null : value.Trim().ToLowerInvariant();
    }

    [Required(ErrorMessage = "Tiêu đề tiếng Anh không được để trống.")]
    [MaxLength(255, ErrorMessage = "Tiêu đề tiếng Anh không vượt quá 255 ký tự.")]
    public string TitleEn
    {
        get => _titleEn;
        set => _titleEn = value?.Trim() ?? string.Empty;
    }

    [Required(ErrorMessage = "Tiêu đề tiếng Việt không được để trống.")]
    [MaxLength(255, ErrorMessage = "Tiêu đề tiếng Việt không vượt quá 255 ký tự.")]
    public string TitleVi
    {
        get => _titleVi;
        set => _titleVi = value?.Trim() ?? string.Empty;
    }

    [Required(ErrorMessage = "Cấp độ bài viết không được để trống.")]
    public ArticleLevel Level { get; set; } = ArticleLevel.Intermediate;

    [Range(1, 120, ErrorMessage = "Thời gian đọc phải từ 1 đến 120 phút.")]
    public int ReadTimeMinutes { get; set; } = 3;

    public int WordCount
    {
        get
        {
            if (_wordCount <= 0 && _sentences.Count > 0)
            {
                return _sentences.Sum(s => s.EnglishText.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries).Length);
            }
            return _wordCount;
        }
        set => _wordCount = value < 0 ? 0 : value;
    }

    public string Summary
    {
        get => _summary;
        set => _summary = value?.Trim() ?? string.Empty;
    }

    public List<CreateVocabularyDto> Vocabularies { get; set; } = [];

    public List<Guid> VocabularyIds
    {
        get => _vocabularyIds;
        set => _vocabularyIds = value?
            .Where(id => id != Guid.Empty)
            .Distinct()
            .ToList() ?? [];
    }

    public bool IsPublished { get; set; } = true;

    public List<CreateContextSentenceDto> Sentences
    {
        get => _sentences;
        set => _sentences = value ?? [];
    }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (string.IsNullOrWhiteSpace(TitleEn))
        {
            yield return new ValidationResult("Tiêu đề tiếng Anh không được chỉ chứa khoảng trắng.", [nameof(TitleEn)]);
        }

        if (string.IsNullOrWhiteSpace(TitleVi))
        {
            yield return new ValidationResult("Tiêu đề tiếng Việt không được chỉ chứa khoảng trắng.", [nameof(TitleVi)]);
        }

        if (Sentences.Count == 0)
        {
            yield return new ValidationResult("Bài đọc phải chứa ít nhất một câu song ngữ.", [nameof(Sentences)]);
        }

        if (Sentences.Any(s => string.IsNullOrWhiteSpace(s.EnglishText) || string.IsNullOrWhiteSpace(s.VietnameseText)))
        {
            yield return new ValidationResult("Tất cả các câu trong bài đọc đều phải có đầy đủ văn bản tiếng Anh và tiếng Việt.", [nameof(Sentences)]);
        }
    }
}
