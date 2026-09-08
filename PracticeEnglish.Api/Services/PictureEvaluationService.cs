using System.Text.Json;
using Microsoft.SemanticKernel.ChatCompletion;
using PracticeEnglish.Api.DTOs.Pictures;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class PictureEvaluationService(
    IPicturePracticeRepository practiceRepository,
    IChatCompletionService chatService,
    IAiExecutionSettingsFactory settingsFactory,
    ILogger<PictureEvaluationService> logger) : IPictureEvaluationService
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public async Task<PictureSentenceEvaluationResultDto> EvaluateSentenceAsync(
        Guid setId,
        EvaluatePictureSentenceRequestDto request,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var sentence = await practiceRepository.GetSentenceByIdAsync(request.SentenceId, cancellationToken)
            ?? throw new KeyNotFoundException("Không tìm thấy câu hỏi tương ứng trong bộ đề luyện tập.");

        var chatHistory = new ChatHistory();
        chatHistory.AddSystemMessage(
            "Bạn là giám khảo chấm thi TOEIC Writing Part 1 (Write a Sentence Based on a Picture) chuẩn quốc tế. " +
            "Nhiệm vụ của bạn là đánh giá câu tiếng Anh của thí sinh dựa trên ngữ cảnh thực tế của bức tranh và 2 từ khóa bắt buộc được cho.");

        var userPrompt = $$$"""
            Bạn là giám khảo chấm thi ETS TOEIC Writing Part 1 (Write a Sentence Based on a Picture) chính thức.
            Nhiệm vụ của bạn là đánh giá câu viết tiếng Anh của thí sinh hoàn toàn dựa trên Tiêu chí chấm thi chính thức (Official ETS Scoring Rubric):

            [THÔNG TIN BÀI THI]:
            - Ngữ cảnh thực tế của bức tranh: "{{{sentence.ContextDescription}}}"
            - 2 từ khóa bắt buộc phải dùng: Từ 1: "{{{sentence.FirstWord}}}", Từ 2: "{{{sentence.SecondWord}}}"
            - Câu trả lời của thí sinh: "{{{request.UserAnswer.Trim()}}}"

            [THANG ĐIỂM VÀ TIÊU CHÍ CHẤM CHÍNH THỨC ETS (0 - 3 ĐIỂM)]:
            • ĐIỂM 3 (Score 3):
              - Câu miêu tả chính xác hành động hoặc bối cảnh trong tranh.
              - ĐÃ SỬ DỤNG ĐÚNG CẢ 2 TỪ KHÓA (chấp nhận chia thì V-ing, V-ed, V-s/es hoặc số nhiều tự nhiên).
              - Ngữ pháp hoàn chỉnh, chuẩn xác. Có thể có 1 lỗi rất nhỏ về dấu câu hoặc chính tả không ảnh hưởng đến nghĩa.
              - LƯU Ý ETS: KHÔNG bắt buộc miêu tả mọi người/chi tiết phụ trong tranh. Chỉ cần đúng trọng tâm hành động với 2 từ khóa là ĐỦ ĐIỀU KIỆN ĐẠT 3 ĐIỂM.
            • ĐIỂM 2 (Score 2):
              - Câu liên quan đến tranh và có đủ 2 từ khóa.
              - Có 1 hoặc vài lỗi ngữ pháp (thiếu mạo từ, chia sai thì, giới từ...) nhưng người đọc vẫn hiểu được nội dung.
              - HOẶC ngữ pháp đúng cả 2 từ khóa nhưng miêu tả hơi lệch ngữ cảnh tranh.
            • ĐIỂM 1 (Score 1):
              - Câu liên quan đến tranh nhưng THIẾU 1 TRONG 2 TỪ KHÓA (hoặc dùng sai hoàn toàn dạng từ làm mất nghĩa từ khóa).
              - HOẶC lỗi ngữ pháp nghiêm trọng gây tối nghĩa, khó hiểu.
              - HOẶC viết thành 2 câu riêng biệt (vi phạm quy tắc chỉ viết 1 câu).
            • ĐIỂM 0 (Score 0):
              - Để trống, không phải tiếng Anh, lạc đề hoàn toàn, hoặc chỉ chép lại từ khóa mà không tạo thành câu có nghĩa.

            Hãy đánh giá và xuất kết quả theo đúng cấu trúc schema JSON đã cung cấp. Tất cả nhận xét, giải thích và bản dịch đều viết bằng tiếng Việt.
            """;

        chatHistory.AddUserMessage(userPrompt);

        var executionSettings = settingsFactory.CreateSettings(typeof(PictureSentenceAiEvaluationDto), temperature: 0.1f);

        PictureSentenceAiEvaluationDto? aiResult = null;

        try
        {
            var response = await chatService.GetChatMessageContentAsync(
                chatHistory,
                executionSettings: executionSettings,
                cancellationToken: cancellationToken);

            var rawJson = response.Content?.Trim() ?? string.Empty;

            if (!string.IsNullOrWhiteSpace(rawJson))
            {
                aiResult = JsonSerializer.Deserialize<PictureSentenceAiEvaluationDto>(rawJson, JsonOptions);
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Semantic Kernel gặp lỗi khi chấm điểm câu mô tả tranh {SentenceId}", request.SentenceId);
        }

        aiResult ??= new PictureSentenceAiEvaluationDto
        {
            Score = 1,
            BothWordsUsed = false,
            Feedback = new PictureEvaluationFeedbackDto
            {
                Overview = "Hệ thống đã tiếp nhận câu trả lời của bạn.",
                ScoreExplanation = "Chưa thể đánh giá chi tiết câu trả lời của bạn lúc này.",
                NaturalRephrase = sentence.SampleAnswers.FirstOrDefault()?.English ?? string.Empty,
                NaturalRephraseVietnamese = sentence.SampleAnswers.FirstOrDefault()?.Vietnamese ?? string.Empty
            }
        };

        var result = new PictureSentenceEvaluationResultDto
        {
            Score = aiResult.Score,
            IsAcceptable = aiResult.Score >= 2,
            BothWordsUsed = aiResult.BothWordsUsed,
            UserAnswer = request.UserAnswer.Trim(),
            SampleAnswers = sentence.SampleAnswers
                .Select(s => new PictureSampleAnswerDto
                {
                    English = s.English,
                    Vietnamese = s.Vietnamese
                })
                .ToList(),
            Feedback = aiResult.Feedback
        };

        if (result.IsAcceptable)
        {
            await practiceRepository.UpdateSentenceProgressAsync(userId, setId, sentence.OrderIndex, cancellationToken);
        }

        return result;
    }
}
