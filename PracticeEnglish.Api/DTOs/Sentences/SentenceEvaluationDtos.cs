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

[Description("Kết quả chấm điểm và đánh giá chi tiết câu tiếng Anh của học viên.")]
public class SentenceEvaluationResultDto
{
    [Description("Điểm số từ 0 đến 100 dựa trên độ chính xác ngữ pháp, ngữ nghĩa và độ tự nhiên so với câu gốc.")]
    public int Score { get; set; }

    [Description("True nếu câu viết đạt yêu cầu (Score >= 60), ngược lại là false.")]
    public bool IsAcceptable { get; set; }

    [Description("Câu tiếng Anh do học viên nhập vào.")]
    public string UserTranslation { get; set; } = string.Empty;

    [Description("Đáp án tiếng Anh chuẩn tham khảo.")]
    public string SuggestedAnswer { get; set; } = string.Empty;

    [Description("Các phương án tiếng Anh chuẩn khác (nếu có).")]
    public List<string> AlternativeAnswers { get; set; } = [];

    [Description("Phản hồi nhận xét chi tiết của giáo viên về câu viết.")]
    public SentenceEvaluationFeedbackDto Feedback { get; set; } = new();
}

[Description("Nội dung nhận xét, góp ý sửa lỗi chi tiết cho câu viết của học viên.")]
public class SentenceEvaluationFeedbackDto
{
    [Description("Nhận xét tổng quan ngắn gọn 1 câu bằng tiếng Việt về chất lượng câu viết.")]
    public string Overview { get; set; } = string.Empty;

    [Description("Giải thích lý do cho điểm dựa trên tiêu chí đánh giá.")]
    public string ScoreExplanation { get; set; } = string.Empty;

    [Description("Đánh giá văn phong và sắc thái câu viết (học thuật hoặc công sở thương mại nếu có).")]
    public string ToneAssessment { get; set; } = string.Empty;

    [Description("Danh sách tóm tắt các lỗi ngữ pháp phát hiện trong câu (nếu có).")]
    public List<string> GrammarErrors { get; set; } = [];

    [Description("Danh sách gợi ý từ vựng hoặc collocation phù hợp hơn bằng tiếng Việt (nếu có).")]
    public List<string> VocabularySuggestions { get; set; } = [];

    [Description("Câu viết lại tự nhiên, chuẩn mực nhất theo văn phong người bản xứ dựa trên ý của học viên.")]
    public string NaturalRephrase { get; set; } = string.Empty;

    [Description("Bản dịch tiếng Việt chuẩn xác của câu naturalRephrase.")]
    public string NaturalRephraseVietnamese { get; set; } = string.Empty;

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

[Description("Kết quả chấm điểm và đánh giá toàn diện bài viết (Email/Essay) của học viên.")]
public class WritingEvaluationResultDto
{
    [Description("Điểm số từ 0 đến 100 dựa trên độ chính xác ngữ pháp, từ vựng và sự mạch lạc.")]
    public int Score { get; set; }

    [Description("True nếu bài viết đạt yêu cầu (Score >= 60), ngược lại là false.")]
    public bool IsAcceptable { get; set; }

    [Description("Bản bài viết hoàn chỉnh do AI trau chuốt, nâng cấp theo văn phong bản xứ dựa trên bài của học viên.")]
    public string FinalText { get; set; } = string.Empty;

    [Description("Bản dịch tiếng Việt của FinalText.")]
    public string FinalTextVietnamese { get; set; } = string.Empty;

    [Description("Nhận xét và góp ý của giáo viên.")]
    public WritingEvaluationFeedbackDto Feedback { get; set; } = new();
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
