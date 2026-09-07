using System.Text.Json;
using Microsoft.SemanticKernel.ChatCompletion;
using PracticeEnglish.Api.DTOs.Essays;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class EssayEvaluationService(
    IEssayRepository essayRepository,
    IChatCompletionService chatService,
    IAiExecutionSettingsFactory settingsFactory,
    ILogger<EssayEvaluationService> logger) : IEssayEvaluationService
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public async Task<SentenceEvaluationResultDto> EvaluateSentenceAsync(
        Guid essayId,
        EvaluateSentenceRequestDto request,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var sentence = await essayRepository.GetSentenceByIdAsync(request.SentenceId, cancellationToken)
            ?? throw new KeyNotFoundException("Không tìm thấy câu hỏi tương ứng trong bài luận.");

        var chatHistory = new ChatHistory();
        chatHistory.AddSystemMessage(
            "Bạn là giáo viên tiếng Anh bản ngữ chuyên chấm bài luyện viết và dịch thuật học thuật. " +
            "Nhiệm vụ của bạn là đánh giá câu dịch của học viên một cách khách quan, chính xác và mang tính xây dựng.");

        var userPrompt = $$$"""
            Hãy đánh giá bản dịch tiếng Anh sau đây của học viên:
            - Câu gốc tiếng Việt: "{{{sentence.VietnameseText}}}"
            - Đáp án chuẩn tham khảo: "{{{sentence.EnglishText}}}"
            - Bản dịch của học viên: "{{{request.UserTranslation.Trim()}}}"

            Tiêu chí đánh giá và định dạng JSON:
            1. similarityScore: Điểm từ 0-100 dựa trên độ chính xác ngữ pháp và ý nghĩa.
            2. isAcceptable: true nếu câu đúng ngữ pháp và sát nghĩa, ngược lại false.
            3. feedback.overview: Nhận xét ngắn gọn 1 câu bằng tiếng Việt.
            4. feedback.grammarErrors: Danh sách các lỗi ngữ pháp cụ thể bằng tiếng Việt (nếu có).
            5. feedback.vocabularySuggestions: Gợi ý từ vựng hoặc collocation hay hơn bằng tiếng Việt (nếu có).
            6. feedback.naturalRephrase: Viết lại câu tự nhiên nhất theo văn phong người bản xứ.
            7. feedback.issues: Danh sách chi tiết các lỗi cần sửa trực tiếp trên câu của học viên (nếu câu hoàn hảo để mảng rỗng []):
               - originalText: Cụm từ hoặc từ chính xác xuất hiện trong bản dịch của học viên bị sai hoặc chưa tối ưu.
               - correction: Từ hoặc cụm từ viết lại chuẩn ngữ pháp và tự nhiên.
               - type: "grammar" (lỗi ngữ pháp), "vocabulary" (dùng từ chưa chuẩn), "spelling" (chính tả), hoặc "punctuation" (dấu câu).
               - explanation: Giải thích ngắn gọn bằng tiếng Việt vì sao sai và quy tắc ngữ pháp tương ứng.
            """;

        chatHistory.AddUserMessage(userPrompt);

        var executionSettings = settingsFactory.CreateSettings(typeof(SentenceEvaluationResultDto), temperature: 0.2f);

        SentenceEvaluationResultDto? result = null;

        try
        {
            var response = await chatService.GetChatMessageContentAsync(
                chatHistory,
                executionSettings: executionSettings,
                cancellationToken: cancellationToken);

            var rawJson = response.Content?.Trim() ?? string.Empty;

            if (!string.IsNullOrWhiteSpace(rawJson))
            {
                result = JsonSerializer.Deserialize<SentenceEvaluationResultDto>(rawJson, JsonOptions);
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Semantic Kernel gặp lỗi khi chấm bài dịch câu {SentenceId}", request.SentenceId);
        }

        result ??= new SentenceEvaluationResultDto
        {
            SimilarityScore = 70,
            IsAcceptable = true,
            Feedback = new EvaluationFeedbackDto
            {
                Overview = "Hệ thống đã tiếp nhận câu dịch của bạn.",
                NaturalRephrase = sentence.EnglishText
            }
        };

        result.UserTranslation = request.UserTranslation.Trim();
        result.SuggestedAnswer = sentence.EnglishText;
        result.AlternativeAnswers = sentence.AlternativeAnswers ?? [];

        if (result.IsAcceptable || result.SimilarityScore >= 60)
        {
            await essayRepository.UpdateSentenceProgressAsync(userId, essayId, sentence.OrderIndex, cancellationToken);
        }

        return result;
    }
}
