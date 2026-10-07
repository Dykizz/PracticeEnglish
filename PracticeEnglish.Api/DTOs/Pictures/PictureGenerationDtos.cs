using System.ComponentModel;
using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.Pictures;

public class GeneratePictureSentenceRequestDto
{
    [Required(ErrorMessage = "Đường dẫn hình ảnh không được để trống.")]
    public string ImageUrl { get; set; } = string.Empty;

    public string? FirstWord { get; set; }

    public string? SecondWord { get; set; }
}

[Description("Nội dung AI sinh ra cho câu hỏi luyện thi tranh TOEIC Writing Part 1")]
public class GeneratedPictureSentenceResultDto
{
    [Required]
    [Description("Mô tả chi tiết bối cảnh bức tranh bằng tiếng Anh (dùng làm căn cứ đánh giá câu của học viên).")]
    public string ContextDescription { get; set; } = string.Empty;

    [Required]
    [Description("Từ khóa thứ nhất phù hợp với hành động hoặc đối tượng chính trong ảnh.")]
    public string FirstWord { get; set; } = string.Empty;

    [Required]
    [Description("Từ khóa thứ hai phù hợp với hành động hoặc đối tượng chính trong ảnh.")]
    public string SecondWord { get; set; } = string.Empty;

    [Required]
    [Description("Danh sách 2-3 câu trả lời mẫu chuẩn ngữ pháp TOEIC kèm bản dịch tiếng Việt, bắt buộc sử dụng cả 2 từ khóa.")]
    public List<PictureSampleAnswerDto> SampleAnswers { get; set; } = [];

    [Required]
    [Description("Giải thích ngữ pháp, điểm lưu ý hoặc mẹo làm bài khi kết hợp 2 từ khóa trong tranh bằng tiếng Việt một cách ngắn gọn.")]
    public string Explanation { get; set; } = string.Empty;
}
