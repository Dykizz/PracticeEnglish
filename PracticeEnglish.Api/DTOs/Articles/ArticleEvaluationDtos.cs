using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.DTOs.Common;

namespace PracticeEnglish.Api.DTOs.Articles;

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

public class SentenceEvaluationResultDto : SentenceAiEvaluationDto
{
    public bool IsAcceptable => Score >= 60;

    public string UserTranslation { get; set; } = string.Empty;

    public string SuggestedAnswer { get; set; } = string.Empty;
}

[Description("Nội dung nhận xét, góp ý sửa lỗi chi tiết cho câu viết của học viên.")]
public class SentenceEvaluationFeedbackDto
{
    [Description("Nhận xét tổng quan ngắn gọn 1 câu bằng tiếng Việt về chất lượng câu viết.")]
    public string Overview { get; set; } = string.Empty;

    [Description("Danh sách các lỗi cụ thể xuất hiện trực tiếp trong câu của học viên cần đánh dấu và sửa lỗi.")]
    public List<SentenceIssueDto> Issues { get; set; } = [];
}

public class EvaluateWritingRequestDto
{
    [Required(ErrorMessage = "Nội dung bài viết không được để trống.")]
    public required string UserContent { get; set; }
}

[Description("Kết quả chấm điểm và đánh giá bài viết do AI tạo ra.")]
public class WritingAiEvaluationDto
{
    [Description("Điểm số tổng quan (0 - 100), là trung bình cộng của 4 tiêu chí Task Achievement, Coherence & Cohesion, Lexical Resource, Grammatical Accuracy.")]
    public int Score { get; set; }

    [Description("Bản bài viết hoàn chỉnh do AI trau chuốt, nâng cấp theo văn phong bản xứ dựa trên bài của học viên. Bắt buộc phân chia rõ ràng thành các đoạn văn và ngăn cách bằng 2 dấu xuống dòng (\\n\\n).")]
    public string FinalText { get; set; } = string.Empty;

    [Description("Bản dịch tiếng Việt chuẩn xác của FinalText, cũng phân chia thành các đoạn văn tương ứng và ngăn cách bằng 2 dấu xuống dòng (\\n\\n).")]
    public string FinalTextVietnamese { get; set; } = string.Empty;

    [Description("Nhận xét và góp ý của giáo viên.")]
    public WritingEvaluationFeedbackDto Feedback { get; set; } = new();
}

public class WritingEvaluationResultDto : WritingAiEvaluationDto
{
    public bool IsAcceptable => Score >= 60;
}

[Owned]
[Description("Điểm số chi tiết theo 4 tiêu chí chuẩn quốc tế (0 - 100).")]
public class WritingCriteriaScoresDto
{
    [Description("Điểm Hoàn thành yêu cầu đề bài (Task Achievement / Task Response) từ 0 đến 100.")]
    public int TaskAchievement { get; set; }

    [Description("Lý do chấm điểm tiêu chí Hoàn thành yêu cầu đề bài bằng tiếng Việt (ngắn gọn 1-2 câu).")]
    public string? TaskAchievementFeedback { get; set; }

    [Description("Điểm Mạch lạc & Bố cục liên kết (Coherence & Cohesion) từ 0 đến 100.")]
    public int CoherenceCohesion { get; set; }

    [Description("Lý do chấm điểm tiêu chí Mạch lạc & Bố cục bằng tiếng Việt (ngắn gọn 1-2 câu).")]
    public string? CoherenceCohesionFeedback { get; set; }

    [Description("Điểm Vốn từ vựng & Độ tự nhiên (Lexical Resource) từ 0 đến 100.")]
    public int LexicalResource { get; set; }

    [Description("Lý do chấm điểm tiêu chí Vốn từ vựng bằng tiếng Việt (ngắn gọn 1-2 câu).")]
    public string? LexicalResourceFeedback { get; set; }

    [Description("Điểm Ngữ pháp & Độ chính xác (Grammatical Range & Accuracy) từ 0 đến 100.")]
    public int GrammaticalAccuracy { get; set; }

    [Description("Lý do chấm điểm tiêu chí Ngữ pháp & Độ chính xác bằng tiếng Việt (ngắn gọn 1-2 câu).")]
    public string? GrammaticalAccuracyFeedback { get; set; }
}

[Description("Nhận xét chi tiết cho toàn bộ bài viết.")]
public class WritingEvaluationFeedbackDto
{
    [Description("Điểm số chi tiết theo 4 tiêu chí đánh giá.")]
    public WritingCriteriaScoresDto CriteriaScores { get; set; } = new();

    [Description("Nhận xét tổng quan ngắn gọn bằng tiếng Việt.")]
    public string Overview { get; set; } = string.Empty;

    [Description("Nhận xét đánh giá việc hoàn thành yêu cầu đề bài hoặc luận điểm bài viết bằng tiếng Việt.")]
    public string TaskResponseFeedback { get; set; } = string.Empty;

    [Description("Định hướng ý tưởng và các tinh chỉnh chiến lược quan trọng bằng tiếng Việt.")]
    public string StrategicSuggestions { get; set; } = string.Empty;

    [Description("Danh sách tất cả các lỗi cụ thể trong bài viết của học viên kèm vị trí từ sai, từ sửa lại và giải thích.")]
    public List<SentenceIssueDto> Issues { get; set; } = [];
}
