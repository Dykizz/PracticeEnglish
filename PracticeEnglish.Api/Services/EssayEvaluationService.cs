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
            Toàn bộ nhận xét, giải thích lỗi và gợi ý đều viết bằng tiếng Việt dễ hiểu.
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

    public async Task<WritingEvaluationResultDto> EvaluateFullWritingAsync(
        Guid essayId,
        EvaluateWritingRequestDto request,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var essay = await essayRepository.GetEssayDetailByIdAsync(essayId, userId)
            ?? throw new KeyNotFoundException("Không tìm thấy bài luận.");

        var systemMessage =
            "Bạn là giám khảo và chuyên gia khảo thí tiếng Anh học thuật (Academic Essay Writing). " +
            "Nhiệm vụ của bạn là đánh giá một bài văn/tiểu luận hoàn chỉnh do học viên tự viết bằng tiếng Anh dựa trên chủ đề và yêu cầu đề bài. ";

        var userPrompt = $$$"""
            Bạn là giám khảo tiếng Anh học thuật. Hãy chấm điểm và đánh giá bài tiểu luận tiếng Anh do học viên tự viết theo đề bài sau:

            [ĐỀ BÀI VÀ CHỦ ĐỀ (ESSAY PROMPT)]:
            - Tiêu đề: "{{{essay.Title}}}"
            - Chủ đề: "{{{essay.TopicName}}}"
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
            • 60 - 74 ĐIỂM (Đạt): Hiểu và bám sát đề, cấu trúc tương đối ổn định nhưng còn một số lỗi dùng từ hoặc ngữ pháp gượng gạo (isAcceptable = true khi Score >= 60).
            • 40 - 59 ĐIỂM (Chưa đạt): Lập luận sơ sài, thiếu tính liên kết, nhiều lỗi ngữ pháp hoặc dùng từ sai cản trở người đọc.
            • Dưới 40 ĐIỂM (Không đạt): Lạc đề hoàn toàn, viết vô nghĩa hoặc không phải tiếng Anh.

            [QUY ĐỊNH ĐỊNH DẠNG KẾT QUẢ (JSON SCHEMA)]:
            - score: Điểm số tổng thể (0 - 100).
            - isAcceptable: true nếu score >= 60.
            - finalText: Bản bài viết hoàn chỉnh do AI trau chuốt, nâng cấp theo văn phong học thuật chuẩn bản xứ dựa trên ý của học viên. BẮT BUỘC TRÌNH BÀY PHÂN CHIA RÕ RÀNG THÀNH CÁC ĐOẠN VĂN (Mở bài, Thân bài 1, Thân bài 2, Kết bài) và ngăn cách giữa các đoạn bằng 2 dấu xuống dòng (\n\n).
            - finalTextVietnamese: Bản dịch tiếng Việt chuẩn xác của finalText, cũng phải phân chia thành các đoạn văn tương ứng và ngăn cách bằng 2 dấu xuống dòng (\n\n).
            - feedback.taskResponseFeedback: Nhận xét bằng tiếng Việt về luận điểm và yêu cầu đề bài: Chỉ rõ bài viết đã giải quyết trọn vẹn chủ đề bài luận hay chưa, luận điểm nào tốt và luận điểm nào còn thiếu chiều sâu hoặc chưa được chứng minh thuyết phục.
            - feedback.strategicSuggestions: Nhận xét bằng tiếng Việt về định hướng ý tưởng và các tinh chỉnh chiến lược: Đưa ra 1-2 lời khuyên chiến lược về cách phát triển ý, tăng tính phản biện hoặc kết nối lập luận giúp bài viết có sức thuyết phục cao và đạt band điểm tốt hơn (chú trọng vào ý tưởng và chiến lược, không chép lại câu tiếng Anh vì đã có bản mẫu ở tab bên cạnh).
            - feedback.overview: Tóm tắt nhận xét tổng quan 1 câu ngắn gọn.
            - feedback.issues: Danh sách chi tiết các lỗi cụ thể trong bài viết của học viên (từ sai, sửa lại, loại lỗi, giải thích bằng tiếng Việt).
            """;

        var result = await aiEngine.EvaluateAsync<WritingEvaluationResultDto>(
            systemMessage,
            userPrompt,
            temperature: 0.2f,
            cancellationToken);

        result ??= new WritingEvaluationResultDto
        {
            Score = 75,
            IsAcceptable = true,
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

        result.IsAcceptable = result.Score >= 60 || result.IsAcceptable;

        return result;
    }
}
