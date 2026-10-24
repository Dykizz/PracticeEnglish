using Microsoft.SemanticKernel;
using PracticeEnglish.Api.DTOs.Sentences;
using PracticeEnglish.Api.DTOs.Speaking;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class SpeakingPracticeEvaluationService(
    IAiEvaluationEngine aiEngine,
    IHttpClientFactory httpClientFactory,
    ILogger<SpeakingPracticeEvaluationService> logger) : ISpeakingPracticeEvaluationService
{
    private const string SystemMessage =
        "Bạn là chuyên gia giám khảo khảo thí kỳ thi TOEIC Speaking (ETS) chuyên sâu phần Part 2 (Describe a Picture). " +
        "Nhiệm vụ của bạn là quan sát kỹ bức ảnh đề thi (nếu có) và đánh giá, chấm điểm toàn diện các câu trả lời do học viên tự soạn theo sườn 5 bước chuẩn TOEIC: " +
        "1. Khái quát (Intro), 2. Người chính (Subject), 3. Đồ vật (Object), 4. Hậu cảnh (Background), 5. Kết luận (Conclusion).";

    public async Task<SpeakingStepsEvaluationResultDto> EvaluateStepsAsync(
        EvaluateSpeakingStepsRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var userPrompt = BuildUserPrompt(request);

        logger.LogInformation(
            "Bắt đầu chấm bài nói 5 bước TOEIC Part 2 cho đề '{Title}' (Topic: '{Topic}', ImageUrl: '{ImageUrl}')...",
            request.ContextTitle ?? "Chung",
            request.ContextTopic ?? "Chung",
            request.ImageUrl ?? "None");

        AiSpeakingStepsEvaluationDto? aiResult = null;

        // Nếu có ImageUrl, tải ảnh và gửi cho AI dưới dạng Multimodal (ImageContent)
        if (!string.IsNullOrWhiteSpace(request.ImageUrl))
        {
            try
            {
                var httpClient = httpClientFactory.CreateClient();
                using var responseMessage = await httpClient.GetAsync(request.ImageUrl.Trim(), cancellationToken);
                if (responseMessage.IsSuccessStatusCode)
                {
                    var mimeType = responseMessage.ResolveMimeType(request.ImageUrl);
                    var imageBytes = await responseMessage.Content.ReadAsByteArrayAsync(cancellationToken);
                    var imageContent = new ImageContent(new ReadOnlyMemory<byte>(imageBytes), mimeType);

                    logger.LogInformation("Đã tải ảnh đề bài ({Bytes} bytes, mime: {Mime}), gửi cho AI quan sát trực tiếp...", imageBytes.Length, mimeType);

                    aiResult = await aiEngine.EvaluateWithMediaAsync<AiSpeakingStepsEvaluationDto>(
                        SystemMessage,
                        userPrompt,
                        [imageContent],
                        temperature: 0.35f,
                        cancellationToken: cancellationToken);
                }
            }
            catch (Exception ex)
            {
                logger.LogWarning(ex, "Không thể tải ảnh từ URL '{ImageUrl}', chuyển sang chấm bằng bối cảnh văn bản.", request.ImageUrl);
            }
        }

        // Fallback chấm bằng text nếu không có ảnh hoặc tải ảnh thất bại
        aiResult ??= await aiEngine.EvaluateAsync<AiSpeakingStepsEvaluationDto>(
            SystemMessage,
            userPrompt,
            temperature: 0.35f,
            cancellationToken: cancellationToken);

        if (aiResult == null)
        {
            throw new AppException("AI không thể chấm điểm bài nói sườn 5 bước vào lúc này. Vui lòng thử lại sau giây lát.", System.Net.HttpStatusCode.BadRequest);
        }

        return MapToResult(aiResult, request.UserSentences);
    }

    private static string BuildUserPrompt(EvaluateSpeakingStepsRequestDto request)
    {
        var sentences = request.UserSentences;

        var introText = string.IsNullOrWhiteSpace(sentences.Intro) ? "(Học viên chưa viết câu này)" : sentences.Intro.Trim();
        var subjectText = string.IsNullOrWhiteSpace(sentences.Subject) ? "(Học viên chưa viết câu này)" : sentences.Subject.Trim();
        var objectText = string.IsNullOrWhiteSpace(sentences.Object) ? "(Học viên chưa viết câu này)" : sentences.Object.Trim();
        var backgroundText = string.IsNullOrWhiteSpace(sentences.Background) ? "(Học viên chưa viết câu này)" : sentences.Background.Trim();
        var conclusionText = string.IsNullOrWhiteSpace(sentences.Conclusion) ? "(Học viên chưa viết câu này)" : sentences.Conclusion.Trim();

        var contextDescription = string.IsNullOrWhiteSpace(request.ReferenceContext)
            ? "Bức tranh đề thi TOEIC Speaking Part 2 tiêu chuẩn."
            : request.ReferenceContext.Trim();

        return $$$"""
            Hãy quan sát kỹ bức ảnh đề thi TOEIC Speaking Part 2 (nếu có) và đánh giá chi tiết bài nói 5 bước của học viên:

            [BỐI CẢNH ĐỀ THI]:
            - Tiêu đề: {{{request.ContextTitle ?? "Miêu tả tranh TOEIC Part 2"}}}
            - Chủ đề: {{{request.ContextTopic ?? "General TOEIC Topic"}}}
            - Ngữ cảnh & Bài mẫu tham khảo: {{{contextDescription}}}

            [BÀI LÀM CỦA HỌC VIÊN]:
            1. Intro: "{{{introText}}}"
            2. Subject: "{{{subjectText}}}"
            3. Object: "{{{objectText}}}"
            4. Background: "{{{backgroundText}}}"
            5. Conclusion: "{{{conclusionText}}}"

            [QUY TẮC ĐÁNH GIÁ & SỬA LỖI]:
            1. Bám sát hình ảnh: Đối chiếu trực tiếp với tranh (người, hành động, trang phục, đồ vật, vị trí, hậu cảnh) để đánh giá độ chính xác của từng câu.
            2. Thang điểm chấm từng bước (Score: 0 - 100):
               • 85 - 100 (Xuất sắc): Câu hoàn chỉnh, từ vựng và ngữ pháp tự nhiên, miêu tả chuẩn xác vai trò của bước theo tranh.
               • 70 - 84 (Đạt yêu cầu): Miêu tả đúng tranh và hoàn thành nhiệm vụ của bước; có thể có lỗi ngữ pháp/từ vựng rất nhỏ không ảnh hưởng đến nghĩa.
               • 45 - 69 (Chưa đạt): Câu thiếu thông tin cốt lõi, cụt lủn hoặc có lỗi ngữ pháp rõ rệt.
               • 0 - 44 (Yếu / Bỏ trống): Câu cụt lủn tối nghĩa, sai lệch nghiêm trọng hoặc học viên chưa làm.
            3. Câu sửa lỗi & Câu nâng cao:
               - CorrectedSentence: BẮT BUỘC là câu miêu tả hoàn chỉnh nội dung thực tế trong tranh chuẩn TOEIC Speaking. Tuyệt đối không để câu cụt lủn thiếu thông tin.
               - Kèm đầy đủ phiên âm IPA chuẩn Mỹ (General American có trọng âm, nối âm) và bản dịch nghĩa tiếng Việt tự nhiên cho cả câu sửa lỗi và câu nâng cao.
            4. Bắt lỗi chi tiết (Issues):
               - Soi kỹ từng từ ngữ (chia thì, mạo từ, giới từ, từ vựng, chính tả). Chỉ để danh sách rỗng khi câu hoàn toàn đúng chuẩn hoặc học viên bỏ trống.
            5. Toàn bộ nhận xét đánh giá tổng quan và giải thích lỗi Issues viết bằng tiếng Việt dễ hiểu.
            """;
    }

    private static SpeakingStepsEvaluationResultDto MapToResult(
        AiSpeakingStepsEvaluationDto raw,
        SpeakingUserDraftStepsDto userSentences)
    {
        var stepDict = (raw.Steps ?? []).ToDictionary(
            s => s.StepKey?.Trim() ?? string.Empty,
            StringComparer.OrdinalIgnoreCase);

        var introDetail = stepDict.GetValueOrDefault("Intro") ?? raw.Steps?.ElementAtOrDefault(0) ?? new();
        var subjectDetail = stepDict.GetValueOrDefault("Subject") ?? raw.Steps?.ElementAtOrDefault(1) ?? new();
        var objectDetail = stepDict.GetValueOrDefault("Object") ?? raw.Steps?.ElementAtOrDefault(2) ?? new();
        var backgroundDetail = stepDict.GetValueOrDefault("Background") ?? raw.Steps?.ElementAtOrDefault(3) ?? new();
        var conclusionDetail = stepDict.GetValueOrDefault("Conclusion") ?? raw.Steps?.ElementAtOrDefault(4) ?? new();

        return new SpeakingStepsEvaluationResultDto
        {
            OverallScore = raw.OverallScore,
            EstimatedToeicLevel = raw.EstimatedToeicLevel,
            OverallFeedback = raw.OverallFeedback,
            Scores = raw.Scores,
            CombinedSpeech = raw.CombinedSpeech,
            CombinedSpeechVi = raw.CombinedSpeechVi,
            StepFeedbacks =
            [
                ToFeedbackDto("Intro", "1. Khái quát", userSentences.Intro ?? string.Empty, introDetail),
                ToFeedbackDto("Subject", "2. Người chính", userSentences.Subject ?? string.Empty, subjectDetail),
                ToFeedbackDto("Object", "3. Đồ vật", userSentences.Object ?? string.Empty, objectDetail),
                ToFeedbackDto("Background", "4. Bối cảnh", userSentences.Background ?? string.Empty, backgroundDetail),
                ToFeedbackDto("Conclusion", "5. Kết luận", userSentences.Conclusion ?? string.Empty, conclusionDetail)
            ]
        };
    }

    private static SpeakingStepFeedbackDto ToFeedbackDto(
        string key,
        string label,
        string userSentence,
        AiSpeakingStepFeedbackDto detail) => new()
    {
        StepKey = key,
        StepLabel = label,
        UserSentence = userSentence,
        Score = detail.Score,
        IsSatisfied = detail.IsSatisfied,
        CorrectedSentence = detail.CorrectedSentence,
        CorrectedSentenceIpa = detail.CorrectedSentenceIpa,
        CorrectedSentenceVi = detail.CorrectedSentenceVi,
        BetterAlternative = detail.BetterAlternative,
        BetterAlternativeIpa = detail.BetterAlternativeIpa,
        BetterAlternativeVi = detail.BetterAlternativeVi,
        Issues = detail.Issues?.Select(i => new SentenceIssueDto
        {
            OriginalText = i.OriginalText ?? string.Empty,
            Correction = i.Correction ?? string.Empty,
            Type = ParseIssueType(i.Type),
            Explanation = i.Explanation ?? string.Empty
        }).ToList() ?? []
    };

    private static SentenceIssueType ParseIssueType(string? type)
    {
        return type?.Trim().ToLowerInvariant() switch
        {
            "vocabulary" => SentenceIssueType.Vocabulary,
            "spelling" => SentenceIssueType.Spelling,
            "punctuation" => SentenceIssueType.Punctuation,
            _ => SentenceIssueType.Grammar
        };
    }
}
