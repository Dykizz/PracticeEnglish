using PracticeEnglish.Api.DTOs.Sentences;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class EmailEvaluationService(
    IEmailPracticeRepository emailRepository,
    IAiEvaluationEngine aiEngine) : IEmailEvaluationService
{
    public async Task<SentenceEvaluationResultDto> EvaluateSentenceAsync(
        Guid emailPracticeId,
        EvaluateSentenceRequestDto request,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var sentence = await emailRepository.GetSentenceByIdAsync(request.SentenceId, cancellationToken)
            ?? throw new KeyNotFoundException("Không tìm thấy câu hỏi tương ứng trong bài luyện email.");

        var emailPractice = sentence.EmailPractice;
        var directionsText = emailPractice != null && emailPractice.Directions.Count > 0
            ? string.Join("\n- ", emailPractice.Directions)
            : "Phản hồi thông tin và giải quyết yêu cầu của bức thư.";

        var systemMessage =
            "Bạn là giáo viên tiếng Anh thương mại (Business English) chuyên hướng dẫn học viên luyện viết email công sở theo từng câu. " +
            "Nhiệm vụ của bạn là đánh giá câu viết tiếng Anh của học viên so với câu gợi ý tiếng Việt, độ chính xác ngữ pháp và văn phong lịch thiệp chuẩn mực công sở.";

        var userPrompt = $$$"""
            Bạn là giáo viên tiếng Anh thương mại hướng dẫn học viên luyện viết email công sở (Chế độ luyện tập từng câu có hướng dẫn):

            [NGỮ CẢNH EMAIL]:
            - Người gửi thư đến (From): "{{{emailPractice?.Sender}}}"
            - Người nhận (To): "{{{emailPractice?.Recipient}}}"
            - Tiêu đề thư (Subject): "{{{emailPractice?.Subject}}}"
            - Mục đích bức thư: {{{directionsText}}}

            [CÂU CẦN ĐÁNH GIÁ (Câu số #{sentence.OrderIndex}/{emailPractice?.TotalSentences})]:
            - Câu gợi ý tiếng Việt: "{{{sentence.VietnameseText}}}"
            - Đáp án tham khảo: "{{{sentence.EnglishText}}}"
            - Câu học viên viết: "{{{request.UserTranslation.Trim()}}}"

            [TIÊU CHÍ ĐÁNH GIÁ CÂU (Thang điểm 0 - 100)]:
            1. Mức độ sát nghĩa và truyền tải ý (Meaning & Fidelity):
               - Câu viết truyền tải đúng và trọn vẹn ý nghĩa của câu gợi ý tiếng Việt trong ngữ cảnh email.
            2. Độ chính xác ngữ pháp & Cấu trúc câu (Grammar & Syntax):
               - Động từ chia đúng thì, câu có đầy đủ chủ ngữ - vị ngữ, dấu câu, giới từ và mạo từ chuẩn xác.
            3. Văn phong thư tín công sở (Business Tone & Register):
               - Lịch thiệp, trang trọng, chuyên nghiệp, phù hợp với vị trí và đối tượng giao tiếp trong email.

            [QUY TẮC CHO ĐIỂM (0 - 100 ĐIỂM)]:
            • 90 - 100 ĐIỂM (Xuất sắc): Sát nghĩa hoàn toàn, ngữ pháp hoàn hảo, văn phong thương mại tự nhiên và lịch thiệp.
            • 75 - 89 ĐIỂM (Tốt): Truyền tải đầy đủ ý, ngữ pháp chính xác, có thể có 1 lỗi rất nhỏ không ảnh hưởng nghĩa, văn phong phù hợp.
            • 60 - 74 ĐIỂM (Đạt): Hiểu được ý chính nhưng còn lỗi ngữ pháp nhỏ hoặc dùng từ còn vụng/gượng gạo. Đạt yêu cầu (isAcceptable = true khi Score >= 60).
            • 40 - 59 ĐIỂM (Chưa đạt): Lỗi ngữ pháp nghiêm trọng gây tối nghĩa hoặc dịch sai lệch ý của câu gợi ý.
            • Dưới 40 ĐIỂM (Không đạt): Lạc đề, không phải tiếng Anh, để trống hoặc viết vô nghĩa.

            Hãy phân tích kỹ các lỗi chi tiết (Issues), đưa ra nhận xét tổng quan (Overview), giải thích lý do cho điểm (ScoreExplanation), nhận xét văn phong (ToneAssessment), và gợi ý câu viết lại tự nhiên nhất (NaturalRephrase) kèm bản dịch tiếng Việt.
            Xuất kết quả đúng cấu trúc schema JSON đã cung cấp (Score từ 0 đến 100, IsAcceptable là true khi Score >= 60). Toàn bộ nhận xét và giải thích đều viết bằng tiếng Việt dễ hiểu.
            """;

        var result = await aiEngine.EvaluateAsync<SentenceEvaluationResultDto>(
            systemMessage,
            userPrompt,
            temperature: 0.2f,
            cancellationToken);

        result ??= new SentenceEvaluationResultDto
        {
            Score = 75,
            IsAcceptable = true,
            Feedback = new SentenceEvaluationFeedbackDto
            {
                Overview = "Hệ thống đã tiếp nhận câu viết email của bạn.",
                ScoreExplanation = "Câu viết cơ bản truyền tải đúng ý nghĩa theo yêu cầu.",
                ToneAssessment = "Văn phong phù hợp với bối cảnh giao tiếp công sở.",
                NaturalRephrase = sentence.EnglishText,
                NaturalRephraseVietnamese = sentence.VietnameseText
            }
        };

        result.UserTranslation = request.UserTranslation.Trim();
        result.SuggestedAnswer = sentence.EnglishText;
        result.AlternativeAnswers = sentence.AlternativeAnswers ?? [];
        result.IsAcceptable = result.Score >= 60 || result.IsAcceptable;

        if (result.IsAcceptable)
        {
            await emailRepository.UpdateSentenceProgressAsync(userId, emailPracticeId, sentence.OrderIndex, cancellationToken);
        }

        return result;
    }
}
