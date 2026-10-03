using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.Topics;

public class CreateTopicDto
{
    [Required(ErrorMessage = "Tên chủ đề không được để trống.")]
    [MaxLength(150, ErrorMessage = "Tên chủ đề không được vượt quá 150 ký tự.")]
    public string Name { get; set; } = string.Empty;

    [MaxLength(150, ErrorMessage = "Slug không được vượt quá 150 ký tự.")]
    public string? Slug { get; set; }

    public string? Description { get; set; }
}
