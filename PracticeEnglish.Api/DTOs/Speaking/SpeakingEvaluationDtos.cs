using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using PracticeEnglish.Api.DTOs.Sentences;

namespace PracticeEnglish.Api.DTOs.Speaking;

[Description("5 câu do người dùng tự soạn theo sườn 5 bước chuẩn TOEIC Speaking Part 2")]
public class SpeakingUserDraftStepsDto
{
    [Description("Câu 1: Khái quát bức tranh (Intro)")]
    public string? Intro { get; set; }

    [Description("Câu 2: Miêu tả người/chủ thể chính (Subject)")]
    public string? Subject { get; set; }

    [Description("Câu 3: Miêu tả đồ vật hoặc người phụ (Object)")]
    public string? Object { get; set; }

    [Description("Câu 4: Miêu tả bối cảnh / hậu cảnh (Background)")]
    public string? Background { get; set; }

    [Description("Câu 5: Cảm nhận / kết luận tổng quan (Conclusion)")]
    public string? Conclusion { get; set; }
}

[Description("Yêu cầu chấm điểm sườn 5 bước bài thi TOEIC Speaking Part 2")]
public class EvaluateSpeakingStepsRequestDto : IValidatableObject
{
    [Description("Tiêu đề hoặc ngữ cảnh của bài luyện tập (VD: Miêu tả tranh: Mua sắm & Ngồi ngoài trời)")]
    public string? ContextTitle { get; set; }

    [Description("Chủ đề bài thi (VD: Shopping & Outdoors)")]
    public string? ContextTopic { get; set; }

    [Description("Bài mẫu tham khảo hoặc bối cảnh tranh để AI đối chiếu")]
    public string? ReferenceContext { get; set; }

    [Description("Đường dẫn URL của bức tranh đề bài để AI quan sát và đối chiếu trực quan")]
    public string? ImageUrl { get; set; }

    [Required(ErrorMessage = "Dữ liệu các câu trả lời của bạn không được để trống.")]
    [Description("Nội dung 5 câu do người dùng tự viết")]
    public SpeakingUserDraftStepsDto UserSentences { get; set; } = new();

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        var hasAtLeastOne = !string.IsNullOrWhiteSpace(UserSentences.Intro) ||
                            !string.IsNullOrWhiteSpace(UserSentences.Subject) ||
                            !string.IsNullOrWhiteSpace(UserSentences.Object) ||
                            !string.IsNullOrWhiteSpace(UserSentences.Background) ||
                            !string.IsNullOrWhiteSpace(UserSentences.Conclusion);

        if (!hasAtLeastOne)
        {
            yield return new ValidationResult(
                "Vui lòng nhập câu trả lời cho ít nhất 1 bước trong sườn 5 bước để AI đánh giá.",
                [nameof(UserSentences)]);
        }
    }
}

[Description("Chi tiết nhận xét và sửa lỗi cho 1 bước")]
public class SpeakingStepFeedbackDetailDto
{
    [Required]
    [Description("Điểm của bước này trên thang điểm 0 - 100")]
    public int Score { get; set; }

    [Required]
    [Description("Đạt yêu cầu hay chưa (true nếu câu miêu tả hoàn chỉnh, đúng tranh và Score >= 70)")]
    public bool IsSatisfied { get; set; }

    [Required]
    [Description("Câu miêu tả hoàn chỉnh chuẩn TOEIC Part 2 dựa trên câu học viên và nội dung thực tế bức tranh đề thi. Đã sửa hết lỗi sai ngữ pháp/chính tả và BẮT BUỘC bổ sung đầy đủ chi tiết bức tranh.")]
    public string CorrectedSentence { get; set; } = string.Empty;

    [Description("Phiên âm IPA quốc tế của câu sửa lỗi (chuẩn giọng Mỹ General American, có trọng âm và ký hiệu nối âm ‿)")]
    public string CorrectedSentenceIpa { get; set; } = string.Empty;

    [Description("Bản dịch nghĩa tiếng Việt tương ứng, tự nhiên của câu sửa lỗi")]
    public string CorrectedSentenceVi { get; set; } = string.Empty;

    [Required]
    [Description("Câu diễn đạt tự nhiên, chuẩn mực nâng cao")]
    public string BetterAlternative { get; set; } = string.Empty;

    [Required]
    [Description("Phiên âm IPA quốc tế của câu nâng cao")]
    public string BetterAlternativeIpa { get; set; } = string.Empty;

    [Description("Bản dịch nghĩa tiếng Việt tương ứng, tự nhiên của câu nâng cao")]
    public string BetterAlternativeVi { get; set; } = string.Empty;

    [Description("Danh sách các lỗi ngữ pháp, từ vựng hoặc chính tả cụ thể trong câu của thí sinh (nếu có lỗi) giống như hệ thống sửa bài Essay.")]
    public List<SentenceIssueDto> Issues { get; set; } = [];
}

[Description("Điểm số 4 tiêu chí cốt lõi của TOEIC Speaking ETS")]
public class SpeakingEvaluationScoresDto
{
    [Description("Điểm Ngữ pháp (Grammar - 0 đến 100)")]
    public int Grammar { get; set; }

    [Description("Điểm Từ vựng (Vocabulary - 0 đến 100)")]
    public int Vocabulary { get; set; }

    [Description("Điểm Hoàn thành nhiệm vụ & Bám sát tranh 5 bước (Task Completion - 0 đến 100)")]
    public int TaskCompletion { get; set; }

    [Description("Điểm Mạch lạc & Liên kết (Cohesion - 0 đến 100)")]
    public int Cohesion { get; set; }
}

[Description("Lỗi ngữ pháp/từ vựng cụ thể do AI phát hiện")]
public class AiSpeakingIssueDto
{
    [Description("Từ hoặc cụm từ bị sai trong câu viết của thí sinh")]
    public string OriginalText { get; set; } = string.Empty;

    [Description("Từ hoặc cụm từ sửa lại cho chuẩn xác")]
    public string Correction { get; set; } = string.Empty;

    [Description("Phân loại lỗi: grammar, vocabulary, spelling, hoặc punctuation")]
    public string Type { get; set; } = "grammar";

    [Description("Giải thích ngắn gọn bằng tiếng Việt lý do sai")]
    public string Explanation { get; set; } = string.Empty;
}

[Description("Chi tiết nhận xét từ AI cho 1 bước")]
public class AiSpeakingStepFeedbackDto
{
    [Description("Tên bước: Intro, Subject, Object, Background, hoặc Conclusion")]
    public string StepKey { get; set; } = string.Empty;

    [Description("Điểm của bước này trên thang điểm 0 - 100")]
    public int Score { get; set; }

    [Description("Đạt yêu cầu hay chưa (true nếu câu miêu tả hoàn chỉnh, đúng tranh và Score >= 70)")]
    public bool IsSatisfied { get; set; }

    [Description("Câu miêu tả hoàn chỉnh chuẩn TOEIC Part 2 dựa trên câu học viên và nội dung thực tế bức tranh đề thi. Đã sửa hết lỗi sai ngữ pháp/chính tả và BẮT BUỘC bổ sung đầy đủ chi tiết bức tranh (ví dụ: 'This is a picture of a business meeting in an office.'). Tuyệt đối không để lại câu cụt lủn chung chung.")]
    public string CorrectedSentence { get; set; } = string.Empty;

    [Description("Phiên âm IPA quốc tế đầy đủ cả câu sửa lỗi (chuẩn giọng Mỹ General American, có trọng âm ˈ, ˌ và ký hiệu nối âm ‿)")]
    public string CorrectedSentenceIpa { get; set; } = string.Empty;

    [Description("Bản dịch nghĩa tiếng Việt tương ứng, tự nhiên của câu sửa lỗi")]
    public string CorrectedSentenceVi { get; set; } = string.Empty;

    [Description("Câu diễn đạt tự nhiên, chuẩn mực nâng cao")]
    public string BetterAlternative { get; set; } = string.Empty;

    [Description("Phiên âm IPA quốc tế của câu nâng cao (chuẩn giọng Mỹ General American)")]
    public string BetterAlternativeIpa { get; set; } = string.Empty;

    [Description("Bản dịch nghĩa tiếng Việt tương ứng, tự nhiên của câu nâng cao")]
    public string BetterAlternativeVi { get; set; } = string.Empty;

    [Description("Danh sách các lỗi ngữ pháp, từ vựng hoặc chính tả cụ thể trong câu của thí sinh nếu có")]
    public List<AiSpeakingIssueDto> Issues { get; set; } = [];
}

[Description("Cấu trúc AI sinh ra khi chấm sườn 5 bước")]
public class AiSpeakingStepsEvaluationDto
{
    [Description("Tổng điểm bài thi trên thang điểm 0 - 100")]
    public int OverallScore { get; set; }

    [Description("Ước lượng cấp độ TOEIC Speaking tương đương (VD: 'Level 7 (160-180/200)', 'Level 6 (130-150/200)')")]
    public string EstimatedToeicLevel { get; set; } = string.Empty;

    [Description("Đánh giá tổng quan điểm mạnh và điểm cần cải thiện của cả bài bằng tiếng Việt")]
    public string OverallFeedback { get; set; } = string.Empty;

    [Description("Điểm chi tiết 4 tiêu chí đánh giá")]
    public SpeakingEvaluationScoresDto Scores { get; set; } = new();

    [Description("Danh sách kết quả chấm điểm cho 5 bước lần lượt: Intro, Subject, Object, Background, Conclusion")]
    public List<AiSpeakingStepFeedbackDto> Steps { get; set; } = [];

    [Description("Tổng hợp toàn bộ 5 câu đã được gọt giũa thành bài nói 30 giây hoàn chỉnh")]
    public string CombinedSpeech { get; set; } = string.Empty;

    [Description("Bản dịch nghĩa tiếng Việt của toàn bộ bài nói 30 giây hoàn chỉnh")]
    public string CombinedSpeechVi { get; set; } = string.Empty;
}

[Description("Nhận xét cho một bước trả về cho Client")]
public class SpeakingStepFeedbackDto : SpeakingStepFeedbackDetailDto
{
    public string StepKey { get; set; } = string.Empty;
    public string StepLabel { get; set; } = string.Empty;
    public string UserSentence { get; set; } = string.Empty;
}

[Description("Kết quả chấm điểm sườn 5 bước hoàn chỉnh trả về cho Client")]
public class SpeakingStepsEvaluationResultDto
{
    public int OverallScore { get; set; }
    public string EstimatedToeicLevel { get; set; } = string.Empty;
    public string OverallFeedback { get; set; } = string.Empty;
    public SpeakingEvaluationScoresDto Scores { get; set; } = new();
    public List<SpeakingStepFeedbackDto> StepFeedbacks { get; set; } = [];
    public string CombinedSpeech { get; set; } = string.Empty;
    public string CombinedSpeechVi { get; set; } = string.Empty;
}
