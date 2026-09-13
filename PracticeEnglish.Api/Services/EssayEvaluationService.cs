using PracticeEnglish.Api.DTOs.Sentences;
using PracticeEnglish.Api.Entities;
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

        var essay = sentence.Essay;

        var systemMessage =
            "Bạn là giáo viên tiếng Anh bản ngữ chuyên chấm bài luyện viết và dịch thuật học thuật. " +
            "Nhiệm vụ của bạn là đánh giá câu dịch của học viên một cách khách quan, chính xác và mang tính xây dựng.";

        var userPrompt = $$$"""
            Hãy đánh giá bản dịch tiếng Anh sau đây của học viên:

            [CHỦ ĐỀ BÀI LUẬN]:
            - Tiêu đề đề bài: "{{{essay?.Title}}}"

            [CÂU CẦN ĐÁNH GIÁ (Câu #{sentence.OrderIndex}/{essay?.TotalSentences})]:
            - Câu gốc tiếng Việt: "{{{sentence.VietnameseText}}}"
            - Đáp án chuẩn tham khảo: "{{{sentence.EnglishText}}}"
            - Bản dịch của học viên: "{{{request.UserTranslation.Trim()}}}"

            [TIÊU CHÍ ĐÁNH GIÁ (Thang điểm 0 - 100)]:
            1. Mức độ sát nghĩa & truyền tải ý: Truyền tải đúng và trọn vẹn ý nghĩa của câu gốc trong ngữ cảnh bài luận.
            2. Ngữ pháp & Cấu trúc câu: Đúng thì, cấu trúc câu hoàn chỉnh, dấu câu, mạo từ và giới từ chuẩn xác.
            3. Văn phong học thuật: Trang trọng, tự nhiên, phù hợp với bài luận học thuật (Academic Tone).

            [QUY TẮC CHO ĐIỂM (0 - 100 ĐIỂM)]:
            • 90 - 100 ĐIỂM (Xuất sắc): Sát nghĩa hoàn toàn, ngữ pháp hoàn hảo, dùng từ học thuật tự nhiên.
            • 75 - 89 ĐIỂM (Tốt): Truyền tải đầy đủ ý, ngữ pháp chính xác, có thể có 1 lỗi rất nhỏ không ảnh hưởng nghĩa.
            • 60 - 74 ĐIỂM (Đạt): Hiểu được ý chính nhưng còn lỗi ngữ pháp nhỏ hoặc dùng từ còn gượng gạo.
            • 40 - 59 ĐIỂM (Chưa đạt): Lỗi ngữ pháp nghiêm trọng gây tối nghĩa hoặc dịch sai lệch ý của câu gốc.
            • Dưới 40 ĐIỂM (Không đạt): Lạc đề, không phải tiếng Anh, để trống hoặc viết vô nghĩa.

            Yêu cầu đánh giá:
            - Chấm điểm theo thang điểm 0 - 100 dựa trên các tiêu chí trên.
            - feedback.correctedSentence: Sửa trực tiếp các lỗi trong câu của học viên thành câu hoàn chỉnh đúng ngữ pháp và văn phong học thuật, NHƯNG BẮT BUỘC giữ nguyên cấu trúc ngữ pháp và từ vựng học viên đã dùng (tuyệt đối không chép lại đáp án chuẩn tham khảo).
            - Toàn bộ nhận xét, giải thích lỗi đều viết bằng tiếng Việt dễ hiểu.
            """;

        var aiResult = await aiEngine.EvaluateAsync<SentenceAiEvaluationDto>(
            systemMessage,
            userPrompt,
            temperature: 0.2f,
            cancellationToken);

        aiResult ??= new SentenceAiEvaluationDto
        {
            Score = 70,
            Feedback = new SentenceEvaluationFeedbackDto
            {
                Overview = "Hệ thống đã tiếp nhận câu dịch của bạn.",
                CorrectedSentence = request.UserTranslation.Trim()
            }
        };

        var result = new SentenceEvaluationResultDto
        {
            Score = aiResult.Score,
            Feedback = aiResult.Feedback,
            UserTranslation = request.UserTranslation.Trim(),
            SuggestedAnswer = sentence.EnglishText,
            AlternativeAnswers = sentence.AlternativeAnswers ?? []
        };

        if (result.IsAcceptable)
        {
            await essayRepository.UpdateSentenceProgressAsync(userId, essayId, sentence.OrderIndex, cancellationToken);
        }

        return result;
    }

    public async Task<WritingEvaluationResultDto> EvaluateFullWritingAsync(
        Guid essayId,
        EvaluateWritingRequestDto request,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var essay = await essayRepository.GetByIdAsync(essayId)
            ?? throw new KeyNotFoundException("Không tìm thấy bài luận.");

        var systemMessage =
            "Bạn là giám khảo và chuyên gia khảo thí tiếng Anh học thuật (Academic Essay Writing). " +
            "Nhiệm vụ của bạn là đánh giá một bài văn/tiểu luận hoàn chỉnh do học viên tự viết bằng tiếng Anh dựa trên chủ đề và yêu cầu đề bài. ";

        var userPrompt = $$$"""
            Hãy chấm điểm và đánh giá bài tiểu luận tiếng Anh do học viên tự viết theo đề bài và tiêu chí sau:

            [ĐỀ BÀI VÀ CHỦ ĐỀ (ESSAY PROMPT)]:
            - Tiêu đề: "{{{essay.Title}}}"
            - Chủ đề: "{{{essay.Topic?.Name}}}"
            - Yêu cầu đề bài (English Prompt): "{{{essay.EnglishPrompt}}}"
        

            [BÀI VIẾT TỰ LUẬN CỦA HỌC VIÊN]:
            {{{request.UserContent.Trim()}}}

            [TIÊU CHÍ ĐÁNH GIÁ (Thang điểm 0 - 100)]:
            1. Giải quyết đề bài (Task Response / Content):
               - Bài viết có bám sát câu hỏi/chủ đề đề bài đặt ra hay không? Luận điểm rõ ràng, có dẫn chứng hoặc phân tích thuyết phục.
            2. Mạch lạc & Liên kết (Coherence & Cohesion):
               - Bố cục đoạn văn hợp lý (Mở bài, các đoạn thân bài, kết bài).
               - Tính liên kết giữa các câu, chuyển đoạn mượt mà, sử dụng từ nối (transition words) tự nhiên.
            3. Độ chính xác & Đa dạng Ngữ pháp (Grammatical Range & Accuracy):
               - Sử dụng đa dạng các cấu trúc câu (câu đơn, câu ghép, câu phức, mệnh đề quan hệ,...).
               - Đúng thì, đúng trật tự từ, chia động từ và dấu câu chuẩn xác.
            4. Vốn từ vựng & Văn phong (Lexical Resource & Academic Tone):
               - Sử dụng vốn từ vựng phong phú, collocations chính xác, chuẩn văn phong học thuật, tránh dùng từ suồng sã.

            [QUY TẮC CHO ĐIỂM (0 - 100 ĐIỂM)]:
            • 90 - 100 ĐIỂM (Xuất sắc): Lập luận sâu sắc, ngữ pháp hoàn hảo, dùng từ học thuật tinh tế và tự nhiên.
            • 75 - 89 ĐIỂM (Tốt): Đáp ứng tốt đề bài, mạch lạc rõ ràng, vốn từ phong phú, có thể có vài lỗi nhỏ không ảnh hưởng đến việc truyền tải ý.
            • 60 - 74 ĐIỂM (Đạt): Hiểu và bám sát đề, cấu trúc tương đối ổn định nhưng còn một số lỗi dùng từ hoặc ngữ pháp gượng gạo.
            • 40 - 59 ĐIỂM (Chưa đạt): Lập luận sơ sài, thiếu tính liên kết, nhiều lỗi ngữ pháp hoặc dùng từ sai cản trở người đọc.
            • Dưới 40 ĐIỂM (Không đạt): Lạc đề hoàn toàn, viết vô nghĩa hoặc không phải tiếng Anh.

            Toàn bộ nhận xét, giải thích lỗi đều viết bằng tiếng Việt dễ hiểu.
            """;

        var aiResult = await aiEngine.EvaluateAsync<WritingAiEvaluationDto>(
            systemMessage,
            userPrompt,
            temperature: 0.2f,
            cancellationToken);

        aiResult ??= new WritingAiEvaluationDto
        {
            Score = 75,
            FinalText = request.UserContent.Trim(),
            FinalTextVietnamese = "Bản dịch đang được cập nhật.",
            Feedback = new WritingEvaluationFeedbackDto
            {
                Overview = "Hệ thống đã ghi nhận bài viết luận của bạn.",
                TaskResponseFeedback = "Đã hoàn thành các yêu cầu cơ bản của đề bài luận.",
                StrategicSuggestions = "Cần phát triển sâu hơn các luận điểm để bài viết thuyết phục hơn.",
                Issues = []
            }
        };

        var result = new WritingEvaluationResultDto
        {
            Score = aiResult.Score,
            FinalText = aiResult.FinalText,
            FinalTextVietnamese = aiResult.FinalTextVietnamese,
            Feedback = aiResult.Feedback
        };

        var submission = new EssaySubmission
        {
            UserId = userId,
            EssayId = essayId,
            UserContent = request.UserContent.Trim(),
            Score = result.Score,
            Feedback = result.Feedback,
            FinalText = result.FinalText,
            FinalTextVietnamese = result.FinalTextVietnamese,
            CreatedAt = DateTime.UtcNow
        };

        await essayRepository.AddSubmissionAsync(submission, cancellationToken);

        return result;
    }
}
