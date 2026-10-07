using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.Pictures;

public class CreatePicturePracticeSetDto
{
    public Guid? TopicId { get; set; }

    [Required(ErrorMessage = "Tiêu đề không được để trống.")]
    [MaxLength(255, ErrorMessage = "Tiêu đề không được vượt quá 255 ký tự.")]
    public string Title { get; set; } = string.Empty;

    public List<CreatePictureSentenceDto> Sentences { get; set; } = [];
}

public class UpdatePicturePracticeSetDto : CreatePicturePracticeSetDto
{
}

public class CreatePictureSentenceDto
{
    public int OrderIndex { get; set; }

    [Required(ErrorMessage = "Đường dẫn hình ảnh không được để trống.")]
    public string ImageUrl { get; set; } = string.Empty;

    [Required(ErrorMessage = "Mô tả ngữ cảnh không được để trống.")]
    public string ContextDescription { get; set; } = string.Empty;

    [Required(ErrorMessage = "Từ khóa thứ nhất không được để trống.")]
    [MaxLength(100, ErrorMessage = "Từ khóa không được vượt quá 100 ký tự.")]
    public string FirstWord { get; set; } = string.Empty;

    [Required(ErrorMessage = "Từ khóa thứ hai không được để trống.")]
    [MaxLength(100, ErrorMessage = "Từ khóa không được vượt quá 100 ký tự.")]
    public string SecondWord { get; set; } = string.Empty;

    public List<PictureSampleAnswerDto> SampleAnswers { get; set; } = [];

    public string? Explanation { get; set; }
}
