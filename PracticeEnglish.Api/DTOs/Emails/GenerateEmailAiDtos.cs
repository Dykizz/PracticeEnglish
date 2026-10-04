using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using PracticeEnglish.Api.DTOs.Essays;

namespace PracticeEnglish.Api.DTOs.Emails;

public class GenerateEmailAiRequestDto
{
    [Description("Chủ đề / bối cảnh công sở (ví dụ: Customer Service, Meeting, Logistics, Facility, HR, Quotation...).")]
    public string? Category { get; set; }

    [Required(ErrorMessage = "Vui lòng nhập yêu cầu hoặc ý tưởng đề bài email.")]
    public string Prompt { get; set; } = string.Empty;
}

[Description("Nội dung bài luyện viết email TOEIC Part 2 và danh sách câu luyện dịch song ngữ do AI tạo ra.")]
public class GeneratedEmailAiResponseDto
{
    [Required]
    [Description("Tiêu đề ngắn gọn, dễ hiểu của bài viết bằng TIẾNG VIỆT (ví dụ: 'Phản hồi thư khiếu nại về hàng giao trễ', 'Yêu cầu báo giá thiết bị văn phòng').")]
    public string Title { get; set; } = string.Empty;

    [Required]
    [Description("Người gửi thư nhận được (From), gồm tên và chức vụ/phòng ban nếu có (ví dụ: 'Mark Davis (Procurement Manager)', 'Sarah Jenkins (Customer)').")]
    public string Sender { get; set; } = string.Empty;

    [Required]
    [Description("Người nhận thư nhận được (To), gồm tên hoặc phòng ban tiếp nhận (ví dụ: 'Customer Support Department', 'All Staff Members').")]
    public string Recipient { get; set; } = string.Empty;

    [Required]
    [Description("Tiêu đề email nhận được bằng tiếng Anh (Subject), chuẩn văn phong công sở (ví dụ: 'Inquiry regarding shipment delay - Order #9921', 'Request for conference room reservation').")]
    public string Subject { get; set; } = string.Empty;

    [Required]
    [Description("Nội dung email nhận được (Incoming Email) bằng tiếng Anh chuẩn đề thi TOEIC Writing Part 2 (khoảng 80-120 từ), văn phong chuyên nghiệp, nêu rõ ngữ cảnh, vấn đề hoặc câu hỏi cần người học phản hồi.")]
    public string IncomingEmail { get; set; } = string.Empty;

    [Required]
    [Description("Danh sách 3 yêu cầu cụ thể (Directions) bằng tiếng Anh theo format chuẩn ETS TOEIC Part 2 (ví dụ: 'In your email, apologize for the inconvenience and explain the delay', 'Provide two possible solutions', 'Ask one question about their delivery preferences').")]
    public List<string> Directions { get; set; } = [];

    [Required]
    [Description("Toàn văn email phản hồi mẫu hoàn chỉnh bằng tiếng Anh (FullEnglishResponse) đạt chuẩn văn phong tiếng Anh thương mại (Business English), đáp ứng đầy đủ tất cả các yêu cầu trong Directions (gồm lời chào Dear..., các đoạn giải quyết từng yêu cầu, lời kết và chữ ký). Ngăn cách các đoạn văn bằng 2 dấu xuống dòng (\\n\\n).")]
    public string FullEnglishResponse { get; set; } = string.Empty;

    [Required]
    [Description("Bản dịch tiếng Việt hoàn chỉnh của toàn bộ email phản hồi mẫu ở trên (FullVietnameseResponse), cũng chia thành các đoạn tương ứng và ngăn cách bằng 2 dấu xuống dòng (\\n\\n).")]
    public string FullVietnameseResponse { get; set; } = string.Empty;

    [Required]
    [Description("Danh sách bóc tách tất cả các câu từ FullEnglishResponse kèm bản dịch tiếng Việt tương ứng.")]
    public List<GeneratedEssaySentenceAiDto> Sentences { get; set; } = [];
}

public class GeneratedEmailResultDto
{
    public string Title { get; set; } = string.Empty;
    public string Sender { get; set; } = string.Empty;
    public string Recipient { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string IncomingEmail { get; set; } = string.Empty;
    public List<string> Directions { get; set; } = [];
    public string FullEnglishResponse { get; set; } = string.Empty;
    public string FullVietnameseResponse { get; set; } = string.Empty;
    public List<CreateEmailPracticeSentenceDto> Sentences { get; set; } = [];
}
