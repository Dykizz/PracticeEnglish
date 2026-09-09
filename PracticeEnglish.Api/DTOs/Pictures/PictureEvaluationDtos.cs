using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using PracticeEnglish.Api.DTOs.Sentences;

namespace PracticeEnglish.Api.DTOs.Pictures;

public class EvaluatePictureSentenceRequestDto
{
    [Required(ErrorMessage = "Mã câu hỏi không được để trống.")]
    public Guid SentenceId { get; set; }

    [Required(ErrorMessage = "Câu trả lời của bạn không được để trống.")]
    public required string UserAnswer { get; set; }
}

[Description("Kết quả đánh giá câu miêu tả tranh TOEIC Writing Part 1 do AI chấm điểm.")]
public class PictureSentenceAiEvaluationDto
{
    [Description("Điểm số chính thức TOEIC Writing Part 1 từ 0 đến 3 (3: Xuất sắc, đúng tranh, dùng đủ 2 từ, chuẩn ngữ pháp; 2: Đạt yêu cầu, có lỗi ngữ pháp nhỏ; 1: Thiếu 1 từ khóa hoặc lỗi ngữ pháp nặng; 0: Lạc đề, vô nghĩa, không phải tiếng Anh).")]
    public int Score { get; set; }

    [Description("True nếu thí sinh đã sử dụng cả 2 từ khóa bắt buộc (chấp nhận biến thể thì/số nhiều phù hợp), false nếu thiếu ít nhất 1 từ.")]
    public bool BothWordsUsed { get; set; }

    [Description("Phản hồi chi tiết của giám khảo về bài làm của thí sinh.")]
    public PictureEvaluationFeedbackDto Feedback { get; set; } = new();
}

[Description("Kết quả chấm điểm và đánh giá đầy đủ câu miêu tả tranh TOEIC Writing Part 1 trả về cho học viên.")]
public class PictureSentenceEvaluationResultDto : PictureSentenceAiEvaluationDto
{
    [Description("True nếu câu đạt yêu cầu (Score >= 2), ngược lại là false.")]
    public bool IsAcceptable { get; set; }

    [Description("Câu gốc mà thí sinh đã nhập.")]
    public string UserAnswer { get; set; } = string.Empty;

    [Description("Danh sách các câu mẫu chuẩn tham khảo kèm bản dịch tiếng Việt.")]
    public List<PictureSampleAnswerDto> SampleAnswers { get; set; } = [];
}

[Description("Câu mẫu tiếng Anh kèm bản dịch tiếng Việt tương ứng.")]
public class PictureSampleAnswerDto
{
    [Description("Câu tiếng Anh chuẩn tham khảo miêu tả bức tranh.")]
    public string English { get; set; } = string.Empty;

    [Description("Bản dịch tiếng Việt tương ứng của câu mẫu.")]
    public string Vietnamese { get; set; } = string.Empty;
}

[Description("Nội dung đánh giá, nhận xét chi tiết cho bài làm của thí sinh.")]
public class PictureEvaluationFeedbackDto
{
    [Description("Nhận xét tổng quan ngắn gọn 1 câu bằng tiếng Việt về câu viết của thí sinh.")]
    public string Overview { get; set; } = string.Empty;

    [Description("Giải thích rõ ràng, chi tiết bằng tiếng Việt lý do cho mức điểm đạt được dựa trên tiêu chuẩn chấm ETS TOEIC Part 1.")]
    public string ScoreExplanation { get; set; } = string.Empty;

    [Description("Tóm tắt danh sách lỗi ngữ pháp nếu có.")]
    public List<string> GrammarErrors { get; set; } = [];

    [Description("Danh sách gợi ý nâng cấp hoặc chỉnh sửa từ vựng nếu có.")]
    public List<string> VocabularySuggestions { get; set; } = [];

    [Description("Câu tiếng Anh được viết lại tự nhiên, chuẩn mực nhất dựa trên ý diễn đạt của thí sinh.")]
    public string NaturalRephrase { get; set; } = string.Empty;

    [Description("Bản dịch tiếng Việt chuẩn xác của câu naturalRephrase.")]
    public string NaturalRephraseVietnamese { get; set; } = string.Empty;

    [Description("Danh sách các lỗi cụ thể trong câu của thí sinh cần highlight sửa lỗi (từ gốc, cách sửa, loại lỗi, giải thích).")]
    public List<SentenceIssueDto> Issues { get; set; } = [];
}

