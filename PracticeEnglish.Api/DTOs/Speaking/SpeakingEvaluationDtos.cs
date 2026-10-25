using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using PracticeEnglish.Api.DTOs.Sentences;

namespace PracticeEnglish.Api.DTOs.Speaking;

#region 1. Request DTOs (Dữ liệu đầu vào từ Client)

[Description("5 phần nội dung do người dùng tự soạn theo sườn 5 bước chuẩn TOEIC Speaking Part 2 (mỗi phần có thể gồm một hoặc nhiều câu)")]
public class SpeakingUserDraftStepsDto
{
    [Description("Phần 1: Khái quát bức tranh (Intro) - có thể gồm 1 hoặc nhiều câu")]
    public string? Intro { get; set; }

    [Description("Phần 2: Miêu tả người/chủ thể chính (Subject) - có thể gồm 1 hoặc nhiều câu")]
    public string? Subject { get; set; }

    [Description("Phần 3: Miêu tả đồ vật hoặc người phụ (Object) - có thể gồm 1 hoặc nhiều câu")]
    public string? Object { get; set; }

    [Description("Phần 4: Miêu tả bối cảnh / hậu cảnh (Background) - có thể gồm 1 hoặc nhiều câu")]
    public string? Background { get; set; }

    [Description("Phần 5: Cảm nhận / kết luận tổng quan (Conclusion) - có thể gồm 1 hoặc nhiều câu")]
    public string? Conclusion { get; set; }

    [JsonIgnore]
    public bool HasAnySentence =>
        !string.IsNullOrWhiteSpace(Intro) ||
        !string.IsNullOrWhiteSpace(Subject) ||
        !string.IsNullOrWhiteSpace(Object) ||
        !string.IsNullOrWhiteSpace(Background) ||
        !string.IsNullOrWhiteSpace(Conclusion);

    [JsonIgnore]
    public bool HasAnyContent => HasAnySentence;

    public string? GetStepText(string key) => key?.ToLowerInvariant() switch
    {
        "intro" => Intro,
        "subject" => Subject,
        "object" => Object,
        "background" => Background,
        "conclusion" => Conclusion,
        _ => null
    };
}

[Description("Yêu cầu chấm điểm sườn 5 phần bài thi TOEIC Speaking Part 2")]
public class EvaluateSpeakingStepsRequestDto : IValidatableObject
{
    [Required(ErrorMessage = "Vui lòng cung cấp ID bài luyện nói (PracticeId).")]
    [Description("ID của đề thi luyện nói (hệ thống tự động nạp ảnh và bài mẫu từ DB)")]
    public Guid PracticeId { get; set; }

    [Required(ErrorMessage = "Dữ liệu các phần trả lời của bạn không được để trống.")]
    [Description("Nội dung 5 phần do người dùng tự viết (mỗi phần có thể gồm một hoặc nhiều câu)")]
    public SpeakingUserDraftStepsDto UserSentences { get; set; } = new();

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (PracticeId == Guid.Empty)
        {
            yield return new ValidationResult(
                "ID bài luyện nói không hợp lệ.",
                [nameof(PracticeId)]);
        }

        if (UserSentences == null || !UserSentences.HasAnyContent)
        {
            yield return new ValidationResult(
                "Vui lòng nhập nội dung cho ít nhất 1 phần trong sườn 5 bước để AI đánh giá.",
                [nameof(UserSentences)]);
        }
    }
}

[Description("Yêu cầu chấm điểm bài nói TOEIC Speaking Part 2 từ bản thu âm")]
public class EvaluateSpeakingSpeechFormRequestDto
{
    [Required(ErrorMessage = "Vui lòng cung cấp ID bài luyện nói (PracticeId).")]
    [Description("ID của đề thi luyện nói (hệ thống tự động nạp ảnh và bài mẫu từ DB)")]
    public Guid PracticeId { get; set; }

    [Required(ErrorMessage = "Vui lòng cung cấp file âm thanh ghi âm bài nói.")]
    [Description("File âm thanh ghi âm bài nói gửi từ client để Whisper gỡ băng")]
    public required IFormFile AudioFile { get; set; }
}

#endregion

#region 2. AI Evaluation Schema DTOs (Cấu trúc sinh dữ liệu từ AI Gemini)

[Description("Điểm số và lý do chấm chi tiết cho 4 tiêu chí cốt lõi của TOEIC Speaking ETS")]
public class SpeakingEvaluationScoresDto
{
    [Description("Điểm Ngữ pháp (Grammar - 0 đến 100)")]
    public int Grammar { get; set; }

    [Description("Lý do chấm điểm Ngữ pháp chi tiết bằng tiếng Việt: chỉ rõ điểm mạnh, lỗi ngữ pháp cụ thể và cấu trúc cần cải thiện")]
    public string GrammarFeedback { get; set; } = string.Empty;

    [Description("Điểm Từ vựng (Vocabulary - 0 đến 100)")]
    public int Vocabulary { get; set; }

    [Description("Lý do chấm điểm Từ vựng chi tiết bằng tiếng Việt: nhận xét vốn từ, độ chuẩn xác với ngữ cảnh bức tranh và collocations")]
    public string VocabularyFeedback { get; set; } = string.Empty;

    [Description("Điểm Hoàn thành nhiệm vụ & Bám sát tranh 5 phần (Task Completion - 0 đến 100)")]
    public int TaskCompletion { get; set; }

    [Description("Lý do chấm điểm Bám sát tranh bằng tiếng Việt: đối chiếu chi tiết với các đối tượng trong ảnh và độ hoàn thiện các phần")]
    public string TaskCompletionFeedback { get; set; } = string.Empty;

    [Description("Điểm Mạch lạc & Liên kết (Cohesion - 0 đến 100)")]
    public int Cohesion { get; set; }

    [Description("Lý do chấm điểm Mạch lạc bằng tiếng Việt: nhận xét trật tự miêu tả, liên từ định vị không gian và sự kết nối giữa các câu, các phần")]
    public string CohesionFeedback { get; set; } = string.Empty;
}

[Description("Chi tiết nhận xét từ AI cho 1 phần")]
public class AiSpeakingStepFeedbackDto
{
    [Description("Tên phần: Intro, Subject, Object, Background, hoặc Conclusion")]
    public string StepKey { get; set; } = string.Empty;

    [Description("Nội dung/câu nói thực tế của thí sinh được bóc tách từ bài thu âm ứng với phần này (hoặc nội dung gốc học viên đã nhập, có thể gồm nhiều câu). Nếu thí sinh chưa nói/chưa nhập phần này thì để trống \"\"")]
    public string SpokenSentence { get; set; } = string.Empty;

    [Description("Điểm của phần này trên thang điểm 0 - 100 (Nếu thí sinh chưa làm phần này, chấm 0 điểm)")]
    public int Score { get; set; }

    [Description("Đạt yêu cầu hay chưa (true nếu phần miêu tả hoàn chỉnh, đúng tranh và Score >= 70)")]
    public bool IsSatisfied { get; set; }

    [Required]
    [Description("BẮT BUỘC: Phần/câu miêu tả hoàn chỉnh chuẩn TOEIC Part 2 theo bức tranh (sửa lỗi nếu thí sinh đã nói/nhập, hoặc câu gợi ý chuẩn mực nếu thí sinh chưa làm, có thể gồm 1 hoặc nhiều câu). TUYỆT ĐỐI KHÔNG ĐƯỢC ĐỂ TRỐNG.")]
    public string CorrectedSentence { get; set; } = string.Empty;

    [Required]
    [Description("Phiên âm IPA quốc tế đầy đủ cho phần sửa lỗi/gợi ý (chuẩn giọng Mỹ General American, có trọng âm ˈ, ˌ và ký hiệu nối âm ‿). TUYỆT ĐỐI KHÔNG ĐƯỢC ĐỂ TRỐNG.")]
    public string CorrectedSentenceIpa { get; set; } = string.Empty;

    [Required]
    [Description("Bản dịch nghĩa tiếng Việt tương ứng, tự nhiên của phần sửa lỗi/gợi ý. TUYỆT ĐỐI KHÔNG ĐƯỢC ĐỂ TRỐNG.")]
    public string CorrectedSentenceVi { get; set; } = string.Empty;

    [Description("Phần diễn đạt tự nhiên, chuẩn mực nâng cao Band 7-8 (có thể gồm 1 hoặc nhiều câu)")]
    public string BetterAlternative { get; set; } = string.Empty;

    [Description("Phiên âm IPA quốc tế của phần nâng cao (chuẩn giọng Mỹ General American)")]
    public string BetterAlternativeIpa { get; set; } = string.Empty;

    [Description("Bản dịch nghĩa tiếng Việt tương ứng, tự nhiên của phần nâng cao")]
    public string BetterAlternativeVi { get; set; } = string.Empty;

    [Description("Danh sách các lỗi ngữ pháp, từ vựng hoặc chính tả cụ thể trong phần của thí sinh nếu có")]
    public List<SentenceIssueDto> Issues { get; set; } = [];
}

[Description("Cấu trúc AI sinh ra khi chấm sườn 5 phần")]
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

    [Description("BẮT BUỘC trả về danh sách ĐỦ 5 phần tử tương ứng 5 phần lần lượt: Intro, Subject, Object, Background, Conclusion")]
    public List<AiSpeakingStepFeedbackDto> Steps { get; set; } = [];

    [Description("Tổng hợp toàn bộ 5 phần đã được gọt giũa thành bài nói 30 giây hoàn chỉnh")]
    public string CombinedSpeech { get; set; } = string.Empty;

    [Description("Bản dịch nghĩa tiếng Việt của toàn bộ bài nói 30 giây hoàn chỉnh")]
    public string CombinedSpeechVi { get; set; } = string.Empty;
}

#endregion

#region 3. Result & Feedback DTOs (Kết quả trả về cho Client)

[Description("Kết quả gỡ băng bài nói từ Cloudflare Whisper")]
public class SpeechTranscriptionResultDto
{
    public string Text { get; set; } = string.Empty;
    public int WordCount { get; set; }
    public string Provider { get; set; } = "cloudflare";
}

[Description("Nhận xét cho một phần trả về cho Client")]
public class SpeakingStepFeedbackDto
{
    public string StepKey { get; set; } = string.Empty;
    public string StepLabel { get; set; } = string.Empty;
    public string UserSentence { get; set; } = string.Empty;

    [Required]
    [Description("Điểm của phần này trên thang điểm 0 - 100")]
    public int Score { get; set; }

    [Required]
    [Description("Đạt yêu cầu hay chưa (true nếu phần miêu tả hoàn chỉnh, đúng tranh và Score >= 70)")]
    public bool IsSatisfied { get; set; }

    [Required]
    [Description("Phần miêu tả hoàn chỉnh chuẩn TOEIC Part 2 dựa trên nội dung học viên và thực tế bức tranh đề thi (có thể gồm 1 hoặc nhiều câu)")]
    public string CorrectedSentence { get; set; } = string.Empty;

    [Description("Phiên âm IPA quốc tế của phần sửa lỗi (chuẩn giọng Mỹ General American, có trọng âm và ký hiệu nối âm ‿)")]
    public string CorrectedSentenceIpa { get; set; } = string.Empty;

    [Description("Bản dịch nghĩa tiếng Việt tương ứng, tự nhiên của phần sửa lỗi")]
    public string CorrectedSentenceVi { get; set; } = string.Empty;

    [Required]
    [Description("Phần diễn đạt tự nhiên, chuẩn mực nâng cao (có thể gồm 1 hoặc nhiều câu)")]
    public string BetterAlternative { get; set; } = string.Empty;

    [Required]
    [Description("Phiên âm IPA quốc tế của phần nâng cao")]
    public string BetterAlternativeIpa { get; set; } = string.Empty;

    [Description("Bản dịch nghĩa tiếng Việt tương ứng, tự nhiên của phần nâng cao")]
    public string BetterAlternativeVi { get; set; } = string.Empty;

    [Description("Danh sách các lỗi ngữ pháp, từ vựng hoặc chính tả cụ thể trong phần của thí sinh (nếu có lỗi)")]
    public List<SentenceIssueDto> Issues { get; set; } = [];
}

[Description("Kết quả chấm điểm sườn 5 phần hoàn chỉnh trả về cho Client")]
public class SpeakingStepsEvaluationResultDto
{
    public int OverallScore { get; set; }
    public string EstimatedToeicLevel { get; set; } = string.Empty;
    public string OverallFeedback { get; set; } = string.Empty;
    public SpeakingEvaluationScoresDto Scores { get; set; } = new();
    public List<SpeakingStepFeedbackDto> StepFeedbacks { get; set; } = [];
    public string CombinedSpeech { get; set; } = string.Empty;
    public string CombinedSpeechVi { get; set; } = string.Empty;

    [Description("Nội dung lời thoại bài nói chính thức được gỡ băng hoặc sử dụng để chấm")]
    public string? TranscribedText { get; set; }

    [Description("Nguồn gỡ băng: 'cloudflare' (Whisper) hoặc 'google'")]
    public string? TranscriptionProvider { get; set; }
}

#endregion
