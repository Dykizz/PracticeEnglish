using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace PracticeEnglish.Api.DTOs.Sentences;

public class EvaluateSentenceRequestDto
{
    [Required(ErrorMessage = "Mã câu hỏi không được để trống.")]
    public Guid SentenceId { get; set; }

    [Required(ErrorMessage = "Câu viết/dịch của bạn không được để trống.")]
    public required string UserTranslation { get; set; }
}

[Description("Kết quả chấm điểm và đánh giá câu tiếng Anh của học viên do AI tạo ra.")]
public class SentenceAiEvaluationDto
{
    [Description("Điểm số từ 0 đến 100 dựa trên độ chính xác ngữ pháp, từ vựng và mức độ truyền tải ý nghĩa so với câu gốc.")]
    public int Score { get; set; }

    [Description("Phản hồi nhận xét chi tiết của giáo viên về câu viết.")]
    public SentenceEvaluationFeedbackDto Feedback { get; set; } = new();
}

[Description("Kết quả chấm điểm và đánh giá chi tiết câu tiếng Anh trả về cho học viên.")]
public class SentenceEvaluationResultDto : SentenceAiEvaluationDto
{
    public bool IsAcceptable => Score >= 60;

    public string UserTranslation { get; set; } = string.Empty;

    public string SuggestedAnswer { get; set; } = string.Empty;

    public List<string> AlternativeAnswers { get; set; } = [];
}

[Description("Nội dung nhận xét, góp ý sửa lỗi chi tiết cho câu viết của học viên.")]
public class SentenceEvaluationFeedbackDto
{
    [Description("Nhận xét tổng quan ngắn gọn 1 câu bằng tiếng Việt về chất lượng câu viết.")]
    public string Overview { get; set; } = string.Empty;

    [Description("Bản chỉnh sửa hoàn thiện cho câu của học viên: sửa trực tiếp các lỗi ngữ pháp, từ vựng, chính tả nhưng giữ nguyên cấu trúc và cách diễn đạt ban đầu của học viên (tuyệt đối không tự ý thay bằng câu đáp án chuẩn nếu học viên chọn cách diễn đạt khác).")]
    public string CorrectedSentence { get; set; } = string.Empty;

    [Description("Danh sách các lỗi cụ thể xuất hiện trực tiếp trong câu của học viên cần đánh dấu và sửa lỗi.")]
    public List<SentenceIssueDto> Issues { get; set; } = [];
}

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum SentenceIssueType
{
    [JsonStringEnumMemberName("grammar")]
    Grammar,

    [JsonStringEnumMemberName("vocabulary")]
    Vocabulary,

    [JsonStringEnumMemberName("spelling")]
    Spelling,

    [JsonStringEnumMemberName("punctuation")]
    Punctuation
}

[Description("Thông tin chi tiết về từng lỗi ngữ pháp, chính tả, dấu câu hoặc từ vựng trong câu của thí sinh.")]
public class SentenceIssueDto
{
    [Description("Từ hoặc cụm từ bị sai trong câu viết của thí sinh.")]
    public string OriginalText { get; set; } = string.Empty;

    [Description("Từ hoặc cụm từ sửa lại cho chuẩn xác.")]
    public string Correction { get; set; } = string.Empty;

    [Description("Phân loại lỗi: grammar (ngữ pháp), vocabulary (từ vựng), spelling (chính tả), punctuation (dấu câu).")]
    public SentenceIssueType Type { get; set; } = SentenceIssueType.Grammar;

    [Description("Giải thích ngắn gọn, dễ hiểu bằng tiếng Việt về lý do vì sao chỗ này sai và cách khắc phục.")]
    public string Explanation { get; set; } = string.Empty;
}

[Description("Yêu cầu chấm điểm toàn bộ bài viết (Email hoặc Essay).")]
public class EvaluateWritingRequestDto
{
    [Required(ErrorMessage = "Nội dung bài viết không được để trống.")]
    public required string UserContent { get; set; }
}

[Description("Kết quả chấm điểm và đánh giá bài viết do AI tạo ra.")]
public class WritingAiEvaluationDto
{
    [Description("Điểm số từ 0 đến 100 dựa trên độ chính xác ngữ pháp, từ vựng và sự mạch lạc.")]
    public int Score { get; set; }

    [Description("Bản bài viết hoàn chỉnh do AI trau chuốt, nâng cấp theo văn phong bản xứ dựa trên bài của học viên. Bắt buộc phân chia rõ ràng thành các đoạn văn và ngăn cách bằng 2 dấu xuống dòng (\\n\\n).")]
    public string FinalText { get; set; } = string.Empty;

    [Description("Bản dịch tiếng Việt chuẩn xác của FinalText, cũng phân chia thành các đoạn văn tương ứng và ngăn cách bằng 2 dấu xuống dòng (\\n\\n).")]
    public string FinalTextVietnamese { get; set; } = string.Empty;

    [Description("Nhận xét và góp ý của giáo viên.")]
    public WritingEvaluationFeedbackDto Feedback { get; set; } = new();
}

[Description("Kết quả chấm điểm và đánh giá toàn diện bài viết (Email/Essay) của học viên.")]
public class WritingEvaluationResultDto : WritingAiEvaluationDto
{
    public bool IsAcceptable => Score >= 60;
}

[Description("Nhận xét chi tiết cho toàn bộ bài viết.")]
public class WritingEvaluationFeedbackDto
{
    [Description("Nhận xét tổng quan ngắn gọn bằng tiếng Việt.")]
    public string Overview { get; set; } = string.Empty;

    [Description("Nhận xét đánh giá việc hoàn thành yêu cầu đề bài hoặc luận điểm bài viết bằng tiếng Việt.")]
    public string TaskResponseFeedback { get; set; } = string.Empty;

    [Description("Định hướng ý tưởng và các tinh chỉnh chiến lược quan trọng bằng tiếng Việt.")]
    public string StrategicSuggestions { get; set; } = string.Empty;

    [Description("Danh sách tất cả các lỗi cụ thể trong bài viết của học viên kèm vị trí từ sai, từ sửa lại và giải thích.")]
    public List<SentenceIssueDto> Issues { get; set; } = [];
}
