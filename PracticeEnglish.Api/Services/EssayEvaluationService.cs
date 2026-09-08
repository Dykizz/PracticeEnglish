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

            Hãy đánh giá bản dịch theo thang điểm 0-100 (dựa trên ngữ pháp, từ vựng và mức độ truyền tải ý nghĩa so với câu gốc).
            Xuất kết quả theo đúng cấu trúc schema JSON đã cung cấp. Tất cả nhận xét, giải thích và gợi ý đều viết bằng tiếng Việt.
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
