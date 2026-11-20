using Microsoft.SemanticKernel;
using PracticeEnglish.Api.DTOs.Speaking;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class SpeakingPracticeEvaluationService(
    IAiEvaluationEngine aiEngine,
    IHttpClientFactory httpClientFactory,
    ICloudflareWhisperService whisperService,
    ISpeakingPracticeService practiceService,
    ILogger<SpeakingPracticeEvaluationService> logger) : ISpeakingPracticeEvaluationService
{
    private const string SystemMessage =
        "Bạn là giám khảo kỳ thi TOEIC Speaking (ETS) chuyên sâu Part 2 (Describe a Picture). " +
        "Nhiệm vụ của bạn là quan sát tranh và đánh giá bài làm của thí sinh theo sườn miêu tả tranh 5 phần (mỗi phần có thể gồm một hoặc nhiều câu). " +
        "Nhận xét chi tiết bằng tiếng Việt và tuân thủ chặt chẽ cấu trúc schema được cung cấp.";

    public async Task<SpeakingStepsEvaluationResultDto> EvaluateStepsAsync(
        EvaluateSpeakingStepsRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var practice = await practiceService.GetByIdAsync(request.PracticeId, cancellationToken);
        var imageUrl = practice.ImageUrl;
        var referenceContext = ExtractReferenceContext(practice.ModelAnswer);
        var userPrompt = BuildUserPrompt(request.UserSentences, referenceContext);

        logger.LogInformation(
            "Bắt đầu chấm bài viết sườn 5 phần TOEIC Part 2 cho đề '{Id}'...",
            practice.Id);

        var aiResult = await ExecuteAiEvaluationAsync(userPrompt, imageUrl, cancellationToken);
        return MapToResult(aiResult, request.UserSentences);
    }

    public async Task<SpeakingStepsEvaluationResultDto> EvaluateSpeechAsync(
        EvaluateSpeakingSpeechFormRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var practice = await practiceService.GetByIdAsync(request.PracticeId, cancellationToken);
        var imageUrl = practice.ImageUrl;
        var referenceContext = ExtractReferenceContext(practice.ModelAnswer);
        if (request.AudioFile == null || request.AudioFile.Length == 0)
        {
            throw new AppException("Vui lòng cung cấp file âm thanh ghi âm bài nói.", System.Net.HttpStatusCode.BadRequest);
        }

        SpeechTranscriptionResultDto whisperResult;
        try
        {
            using var stream = request.AudioFile.OpenReadStream();
            whisperResult = await whisperService.TranscribeAudioAsync(stream, cancellationToken);
        }
        catch (Exception ex) when (ex is not AppException)
        {
            logger.LogError(ex, "Lỗi khi gỡ băng Cloudflare Whisper trên Backend.");
            throw new AppException($"Hệ thống nhận diện giọng nói gặp sự cố: {ex.Message}. Vui lòng thử lại sau.", System.Net.HttpStatusCode.BadGateway);
        }

        var spokenTranscript = whisperResult.Text?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(spokenTranscript))
        {
            throw new AppException("Hệ thống không nhận diện được giọng nói trong bản thu âm. Vui lòng nói to rõ hơn hoặc kiểm tra lại micro.", System.Net.HttpStatusCode.BadRequest);
        }

        var userPrompt = BuildSpokenSpeechUserPrompt(
            referenceContext,
            spokenTranscript);

        logger.LogInformation(
            "Bắt đầu chấm bài nói TOEIC Part 2 cho đề '{Id}' (Provider: Cloudflare Whisper)...",
            practice.Id);

        var aiResult = await ExecuteAiEvaluationAsync(userPrompt, imageUrl, cancellationToken);
        var result = MapToResult(aiResult);
        result.TranscribedText = spokenTranscript;
        result.TranscriptionProvider = "cloudflare-whisper";
        return result;
    }

    private async Task<AiSpeakingStepsEvaluationDto> ExecuteAiEvaluationAsync(
        string userPrompt,
        string? imageUrl,
        CancellationToken cancellationToken)
    {
        var imageContent = await TryLoadImageContentAsync(imageUrl, cancellationToken);
        AiSpeakingStepsEvaluationDto? aiResult = null;

        if (imageContent != null)
        {
            aiResult = await aiEngine.EvaluateWithMediaAsync<AiSpeakingStepsEvaluationDto>(
                SystemMessage,
                userPrompt,
                [imageContent],
                temperature: 0.35f,
                cancellationToken: cancellationToken,
                usageContext: new AiUsageContext(null, "Chấm bài luyện nói"));
        }

        aiResult ??= await aiEngine.EvaluateAsync<AiSpeakingStepsEvaluationDto>(
            SystemMessage,
            userPrompt,
            temperature: 0.35f,
            cancellationToken: cancellationToken,
            usageContext: new AiUsageContext(null, "Chấm bài luyện nói"));

        if (aiResult == null)
        {
            throw new AppException("AI không thể chấm điểm bài nói vào lúc này. Vui lòng thử lại sau giây lát.", System.Net.HttpStatusCode.BadRequest);
        }

        return aiResult;
    }

    private async Task<ImageContent?> TryLoadImageContentAsync(string? imageUrl, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(imageUrl))
        {
            return null;
        }

        try
        {
            var httpClient = httpClientFactory.CreateClient();
            using var responseMessage = await httpClient.GetAsync(imageUrl.Trim(), cancellationToken);
            if (responseMessage.IsSuccessStatusCode)
            {
                var mimeType = responseMessage.ResolveMimeType(imageUrl);
                var imageBytes = await responseMessage.Content.ReadAsByteArrayAsync(cancellationToken);
                return new ImageContent(new ReadOnlyMemory<byte>(imageBytes), mimeType);
            }
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Không thể tải ảnh từ URL '{ImageUrl}', chuyển sang chấm bằng bối cảnh văn bản.", imageUrl);
        }

        return null;
    }

    private static string? ExtractReferenceContext(SpeakingModelAnswerDto? modelAnswer)
    {
        return modelAnswer?.Sections?.Count > 0
            ? string.Join(" ", modelAnswer.Sections
                .Select(s => s.English)
                .Where(s => !string.IsNullOrWhiteSpace(s)))
            : null;
    }

    private static string BuildSpokenSpeechUserPrompt(
        string? referenceContext,
        string actualTranscript)
    {
        return $"""
            [BỐI CẢNH & BÀI MẪU]:
            {referenceContext ?? "Tranh đề thi TOEIC Speaking Part 2."}

            [LỜI THOẠI BÀI NÓI (TRANSCRIPT)]:
            "{actualTranscript}"

            [CHỈ DẪN CHẤM THI]:
            1. Bóc tách transcript vào đúng các phần tương ứng trong 5 Steps (Intro, Subject, Object, Background, Conclusion). Phần nào thí sinh không nói đến thì để SpokenSentence = "", Score = 0 nhưng vẫn gợi ý CorrectedSentence theo tranh.
            2. Thí sinh thi nói 30s không bắt buộc nói đủ 5 phần (có thể bỏ qua Background hoặc Conclusion nếu đã tả kỹ Subject/Object). Đánh giá chất lượng thực tế các phần đã nói, không trừ điểm TaskCompletion hay OverallScore vì thiếu phần phụ.
            3. Toàn bộ nhận xét và phản hồi (Feedback, Issues) viết bằng tiếng Việt.
            """;
    }

    private static string BuildUserPrompt(
        SpeakingUserDraftStepsDto sentences,
        string? referenceContext)
    {
        return $$$"""
            [BỐI CẢNH & BÀI MẪU]:
            {{{referenceContext ?? "Tranh đề thi TOEIC Speaking Part 2."}}}

            [BÀI LÀM CỦA HỌC VIÊN]:
            1. Intro: "{{{sentences.Intro?.Trim()}}}"
            2. Subject: "{{{sentences.Subject?.Trim()}}}"
            3. Object: "{{{sentences.Object?.Trim()}}}"
            4. Background: "{{{sentences.Background?.Trim()}}}"
            5. Conclusion: "{{{sentences.Conclusion?.Trim()}}}"

            [CHỈ DẪN CHẤM THI]:
            1. Chấm điểm từng phần học viên đã làm dựa trên mức độ bám sát tranh thực tế. Phần nào học viên để trống thì chấm Score = 0 nhưng vẫn gợi ý CorrectedSentence theo tranh.
            2. Học viên không bắt buộc làm đủ 5 phần (có thể bỏ qua bối cảnh hoặc kết luận). Không trừ điểm TaskCompletion hay OverallScore vì thiếu phần phụ nếu các phần đã làm bám sát tranh tốt.
            3. Toàn bộ nhận xét và phản hồi (Feedback, Issues) viết bằng tiếng Việt.
            """;
    }

    private static readonly (string Key, string Label)[] CanonicalSteps =
    [
        ("Intro", "1. Khái quát"),
        ("Subject", "2. Người chính"),
        ("Object", "3. Đồ vật"),
        ("Background", "4. Hậu cảnh"),
        ("Conclusion", "5. Kết luận")
    ];

    private static SpeakingStepsEvaluationResultDto MapToResult(
        AiSpeakingStepsEvaluationDto raw,
        SpeakingUserDraftStepsDto? userSentences = null)
    {
        var steps = raw.Steps ?? [];

        return new SpeakingStepsEvaluationResultDto
        {
            OverallScore = raw.OverallScore,
            EstimatedToeicLevel = raw.EstimatedToeicLevel,
            OverallFeedback = raw.OverallFeedback,
            Scores = raw.Scores,
            CombinedSpeech = raw.CombinedSpeech,
            CombinedSpeechVi = raw.CombinedSpeechVi,
            StepFeedbacks = CanonicalSteps.Select((step, index) =>
            {
                var detail = steps.FirstOrDefault(s =>
                    string.Equals(s.StepKey?.Trim(), step.Key, StringComparison.OrdinalIgnoreCase))
                    ?? steps.ElementAtOrDefault(index)
                    ?? new();

                var draft = userSentences?.GetStepText(step.Key)?.Trim();
                var userSentence = !string.IsNullOrWhiteSpace(draft)
                    ? draft
                    : detail.SpokenSentence?.Trim() ?? string.Empty;

                return new SpeakingStepFeedbackDto
                {
                    StepKey = step.Key,
                    StepLabel = step.Label,
                    UserSentence = userSentence,
                    Score = detail.Score,
                    IsSatisfied = detail.IsSatisfied,
                    CorrectedSentence = detail.CorrectedSentence,
                    CorrectedSentenceIpa = detail.CorrectedSentenceIpa,
                    CorrectedSentenceVi = detail.CorrectedSentenceVi,
                    BetterAlternative = detail.BetterAlternative,
                    BetterAlternativeIpa = detail.BetterAlternativeIpa,
                    BetterAlternativeVi = detail.BetterAlternativeVi,
                    Issues = detail.Issues
                };
            }).ToList()
        };
    }
}
