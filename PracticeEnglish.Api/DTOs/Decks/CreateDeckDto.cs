using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.Decks;

public class CreateDeckDto
{
    private string _title = string.Empty;
    private string _description = string.Empty;
    private string _category = "Cá nhân";
    private string _color = "from-teal-500 to-emerald-600";

    [Required(ErrorMessage = "Tiêu đề bộ từ không được để trống.")]
    [MinLength(2, ErrorMessage = "Tiêu đề bộ từ phải có ít nhất 2 ký tự.")]
    [MaxLength(200, ErrorMessage = "Tiêu đề không được vượt quá 200 ký tự.")]
    public string Title
    {
        get => _title;
        set => _title = value?.Trim() ?? string.Empty;
    }

    [MaxLength(500, ErrorMessage = "Mô tả không được vượt quá 500 ký tự.")]
    public string Description
    {
        get => _description;
        set => _description = value?.Trim() ?? string.Empty;
    }

    [Required(ErrorMessage = "Danh mục không được để trống.")]
    [MaxLength(100, ErrorMessage = "Danh mục không được vượt quá 100 ký tự.")]
    public string Category
    {
        get => _category;
        set => _category = string.IsNullOrWhiteSpace(value) ? "Cá nhân" : value.Trim();
    }

    [MaxLength(100, ErrorMessage = "Mã màu không được vượt quá 100 ký tự.")]
    public string Color
    {
        get => _color;
        set => _color = string.IsNullOrWhiteSpace(value) ? "from-teal-500 to-emerald-600" : value.Trim();
    }

    public bool IsSystem { get; set; } = false;
    public bool IsPublic { get; set; } = true;
}

