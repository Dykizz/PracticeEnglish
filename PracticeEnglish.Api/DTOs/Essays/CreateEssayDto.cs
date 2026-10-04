using System.ComponentModel.DataAnnotations;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.DTOs.Essays;

public class CreateEssayDto
{
    [Required(ErrorMessage = "Chủ đề không được để trống.")]
    public Guid TopicId { get; set; }

    [Required(ErrorMessage = "Tiêu đề bài viết không được để trống.")]
    [MaxLength(250, ErrorMessage = "Tiêu đề không được vượt quá 250 ký tự.")]
    public string Title { get; set; } = string.Empty;

    [Required(ErrorMessage = "Đề bài tiếng Anh không được để trống.")]
    public string EnglishPrompt { get; set; } = string.Empty;

    public string VietnamesePrompt { get; set; } = string.Empty;

    public string FullEnglishEssay { get; set; } = string.Empty;

    public string FullVietnameseEssay { get; set; } = string.Empty;

    public List<CreateEssaySentenceDto> Sentences { get; set; } = [];
}

public class CreateEssaySentenceDto
{
    public int OrderIndex { get; set; }
    public string VietnameseText { get; set; } = string.Empty;
    public string EnglishText { get; set; } = string.Empty;
    public List<string> AlternativeAnswers { get; set; } = [];
    public List<VocabularyHint> VocabularyHints { get; set; } = [];
    public List<GrammarHint> GrammarHints { get; set; } = [];
}
