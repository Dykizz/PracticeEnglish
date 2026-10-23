using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.Tts;

public class SynthesizeSpeechRequestDto
{
    [Required(ErrorMessage = "Vui lòng nhập văn bản cần chuyển thành giọng nói.")]
    [StringLength(2000, ErrorMessage = "Văn bản không được vượt quá 2000 ký tự.")]
    public string Text { get; set; } = string.Empty;

    [Range(0.5, 2.0, ErrorMessage = "Tốc độ phát âm phải trong khoảng từ 0.5 đến 2.0.")]
    public float Speed { get; set; } = 1.0f;

    [StringLength(10)]
    public string Format { get; set; } = "opus";
}

