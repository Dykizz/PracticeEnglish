using PracticeEnglish.Api.DTOs.Sentences;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class EssayEvaluationService(
    IEssayRepository essayRepository,
    IAiEvaluationEngine aiEngine) : IEssayEvaluationService
{
    public async Task<SentenceEvaluationResultDto> EvaluateSentenceAsync(
        Guid essayId,
        EvaluateSentenceRequestDto request,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var sentence = await essayRepository.GetSentenceByIdAsync(request.SentenceId, cancellationToken)
            ?? throw new KeyNotFoundException("Không tìm thấy câu hỏi tương ứng trong bài luận.");

        var systemMessage =
            "Bạn là giáo viên tiếng Anh bản ngữ chuyên chấm bài luyện viết và dịch thuật học thuật. " +
            "Nhiệm vụ của bạn là đánh giá câu dịch của học viên một cách khách quan, chính xác và mang tính xây dựng.";

        var userPrompt = $$$"""
            Hãy đánh giá bản dịch tiếng Anh sau đây của học viên:
            - Câu gốc tiếng Việt: "{{{sentence.VietnameseText}}}"
            - Đáp án chuẩn tham khảo: "{{{sentence.EnglishText}}}"
            - Bản dịch của học viên: "{{{request.UserTranslation.Trim()}}}"

            Hãy đánh giá bản dịch theo thang điểm 0-100 (dựa trên ngữ pháp, từ vựng và mức độ truyền tải ý nghĩa so với câu gốc).
            Xuất kết quả theo đúng cấu trúc schema JSON đã cung cấp. Tất cả nhận xét, giải thích và gợi ý đều viết bằng tiếng Việt.
            """;

        var result = await aiEngine.EvaluateAsync<SentenceEvaluationResultDto>(
            systemMessage,
            userPrompt,
            temperature: 0.2f,
            cancellationToken);

        result ??= new SentenceEvaluationResultDto
        {
            Score = 70,
            IsAcceptable = true,
            Feedback = new SentenceEvaluationFeedbackDto
            {
                Overview = "Hệ thống đã tiếp nhận câu dịch của bạn.",
                NaturalRephrase = sentence.EnglishText
            }
        };

        result.UserTranslation = request.UserTranslation.Trim();
        result.SuggestedAnswer = sentence.EnglishText;
        result.AlternativeAnswers = sentence.AlternativeAnswers ?? [];

        if (result.IsAcceptable || result.Score >= 60)
        {
            await essayRepository.UpdateSentenceProgressAsync(userId, essayId, sentence.OrderIndex, cancellationToken);
        }

        return result;
    }
}
