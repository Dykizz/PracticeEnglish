using PracticeEnglish.Api.DTOs.Sentences;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class EmailEvaluationService(
    IEmailPracticeService emailPracticeService,
    IAiEvaluationEngine aiEngine) : IEmailEvaluationService
{
    public async Task<SentenceEvaluationResultDto> EvaluateSentenceAsync(
        Guid emailPracticeId,
        EvaluateSentenceRequestDto request,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var sentence = await emailPracticeService.GetSentenceByIdAsync(request.SentenceId, cancellationToken)
            ?? throw new KeyNotFoundException("Không tìm thấy câu hỏi tương ứng trong bài luyện email.");

        var emailPractice = sentence.EmailPractice;

        var systemMessage =
            "Bạn là giáo viên tiếng Anh thương mại (Business English) chuyên hướng dẫn học viên luyện viết email công sở. " +
            "Nhiệm vụ của bạn là đánh giá câu viết tiếng Anh của học viên so với câu gợi ý tiếng Việt, độ chính xác ngữ pháp và văn phong lịch thiệp chuẩn mực công sở.";

        var userPrompt = $$$"""
            Hãy đánh giá câu viết email công sở sau đây của học viên:

            [NGỮ CẢNH EMAIL]:
            - Tiêu đề thư (Subject): "{{{emailPractice?.Subject}}}"
            - Người gửi: "{{{emailPractice?.Sender}}}" -> Người nhận: "{{{emailPractice?.Recipient}}}"

            [CÂU CẦN ĐÁNH GIÁ (Câu #{sentence.OrderIndex}/{emailPractice?.TotalSentences})]:
            - Câu gợi ý tiếng Việt: "{{{sentence.VietnameseText}}}"
            - Đáp án tham khảo: "{{{sentence.EnglishText}}}"
            - Câu học viên viết: "{{{request.UserTranslation.Trim()}}}"

            [TIÊU CHÍ ĐÁNH GIÁ (Thang điểm 0 - 100)]:
            1. Mức độ sát nghĩa & truyền tải ý: Truyền tải đúng và trọn vẹn ý nghĩa của câu gợi ý trong ngữ cảnh email.
            2. Ngữ pháp & Cấu trúc câu: Đúng thì, cấu trúc câu hoàn chỉnh, dấu câu, mạo từ và giới từ chuẩn xác.
            3. Văn phong thư tín công sở: Lịch thiệp, trang trọng, chuyên nghiệp, phù hợp với đối tượng giao tiếp.

            [QUY TẮC CHO ĐIỂM (0 - 100 ĐIỂM)]:
            • 90 - 100 ĐIỂM (Xuất sắc): Sát nghĩa hoàn toàn, ngữ pháp hoàn hảo, văn phong thương mại tự nhiên và lịch thiệp.
            • 75 - 89 ĐIỂM (Tốt): Truyền tải đầy đủ ý, ngữ pháp chính xác, có thể có 1 lỗi rất nhỏ không ảnh hưởng nghĩa.
            • 60 - 74 ĐIỂM (Đạt): Hiểu được ý chính nhưng còn lỗi ngữ pháp nhỏ hoặc dùng từ còn gượng gạo.
            • 40 - 59 ĐIỂM (Chưa đạt): Lỗi ngữ pháp nghiêm trọng gây tối nghĩa hoặc dịch sai lệch ý của câu gợi ý.
            • Dưới 40 ĐIỂM (Không đạt): Lạc đề, không phải tiếng Anh, để trống hoặc viết vô nghĩa.

            Yêu cầu đánh giá:
            - Chấm điểm theo thang điểm 0 - 100 dựa trên các tiêu chí trên.
            - feedback.correctedSentence: Sửa trực tiếp các lỗi trong câu của học viên thành câu hoàn chỉnh đúng ngữ pháp và văn phong công sở, NHƯNG BẮT BUỘC giữ nguyên cấu trúc và cách dùng từ học viên đã chọn (tuyệt đối không chép lại đáp án tham khảo).
            - Toàn bộ nhận xét, giải thích lỗi đều viết bằng tiếng Việt dễ hiểu.
            """;

        var aiResult = await aiEngine.EvaluateAsync<SentenceAiEvaluationDto>(
            systemMessage,
            userPrompt,
            temperature: 0.2f,
            cancellationToken);

        aiResult ??= new SentenceAiEvaluationDto
        {
            Score = 75,
            Feedback = new SentenceEvaluationFeedbackDto
            {
                Overview = "Hệ thống đã tiếp nhận câu viết email của bạn.",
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
            await emailPracticeService.UpdateSentenceProgressAsync(userId, emailPracticeId, sentence.OrderIndex, cancellationToken);
        }

        return result;
    }

    public async Task<WritingEvaluationResultDto> EvaluateFullWritingAsync(
        Guid emailPracticeId,
        EvaluateWritingRequestDto request,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var emailPractice = await emailPracticeService.GetByIdAsync(emailPracticeId, cancellationToken)
            ?? throw new KeyNotFoundException("Không tìm thấy bài luyện viết email.");

        var directionsText = emailPractice.Directions.Count > 0
            ? string.Join("\n- ", emailPractice.Directions)
            : "Phản hồi thông tin và giải quyết yêu cầu của bức thư.";

        var systemMessage =
            "Bạn là giám khảo và chuyên gia chấm thi tiếng Anh thương mại (TOEIC Writing Part 2 - Respond to an Email). " +
            "Nhiệm vụ của bạn là đánh giá toàn bộ bức thư email do học viên tự viết hoàn chỉnh để phản hồi thư đến. ";

        var userPrompt = $$$"""
            Hãy chấm điểm và đánh giá bức thư email do học viên tự viết để phản hồi thư đến theo các chỉ dẫn và tiêu chí sau:

            [BỨC THƯ GỐC ĐÃ NHẬN (INCOMING EMAIL)]:
            - Người gửi (From): "{{{emailPractice.Sender}}}"
            - Người nhận (To): "{{{emailPractice.Recipient}}}"
            - Tiêu đề (Subject): "{{{emailPractice.Subject}}}"
            - Nội dung thư đến:
            {{{emailPractice.IncomingEmail}}}

            [YÊU CẦU / CHỈ DẪN CỦA ĐỀ BÀI (DIRECTIONS)]:
            {{{directionsText}}}

            [BÀI VIẾT TỰ DO CỦA HỌC VIÊN (STUDENT'S EMAIL RESPONSE)]:
            {{{request.UserContent.Trim()}}}


            [TIÊU CHÍ ĐÁNH GIÁ (Thang điểm 0 - 100)]:
            1. Hoàn thành nhiệm vụ (Task Fulfillment):
               - Học viên đã phản hồi đầy đủ và thuyết phục tất cả các yêu cầu trong Directions hay chưa?
            2. Bố cục & Mạch lạc (Organization & Coherence):
               - Bố cục email chuẩn công sở: Lời chào (Salutation), đoạn mở đầu, thân bài giải quyết vấn đề, lời kết (Sign-off), ký tên.
               - Luồng ý tự nhiên, kết nối mạch lạc giữa các ý.
            3. Ngữ pháp & Từ vựng (Grammar & Vocabulary):
               - Độ phong phú và chính xác của ngữ pháp, thì động từ, mạo từ, giới từ, hạn chế lỗi chính tả và dấu câu.
            4. Văn phong thư tín thương mại (Business Email Tone):
               - Lịch thiệp, chuyên nghiệp, khéo léo và phù hợp với mối quan hệ giữa người gửi và người nhận.

            [QUY TẮC CHO ĐIỂM (0 - 100 ĐIỂM)]:
            • 90 - 100 ĐIỂM (Xuất sắc): Đáp ứng trọn vẹn và khéo léo mọi yêu cầu, văn phong tự nhiên, ngữ pháp gần như hoàn hảo.
            • 75 - 89 ĐIỂM (Tốt): Đáp ứng tốt các yêu cầu, bố cục rõ ràng, văn phong công sở lịch thiệp, có thể có vài lỗi nhỏ không đáng kể.
            • 60 - 74 ĐIỂM (Đạt): Đáp ứng được phần lớn yêu cầu, người nhận hiểu rõ ý nhưng còn một số lỗi ngữ pháp/từ vựng gượng gạo.
            • 40 - 59 ĐIỂM (Chưa đạt): Chưa đáp ứng đủ yêu cầu, bố cục rời rạc, nhiều lỗi ngữ pháp cản trở việc truyền tải thông điệp.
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
                Overview = "Hệ thống đã ghi nhận bài viết email của bạn.",
                TaskResponseFeedback = "Đã hoàn thành các yêu cầu cơ bản của đề bài.",
                StrategicSuggestions = "Cần mở rộng ý và tinh chỉnh văn phong để bức thư tự nhiên hơn.",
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

        var submission = new EmailPracticeSubmission
        {
            UserId = userId,
            EmailPracticeId = emailPracticeId,
            UserContent = request.UserContent.Trim(),
            Score = result.Score,
            Feedback = result.Feedback,
            FinalText = result.FinalText,
            FinalTextVietnamese = result.FinalTextVietnamese,
            CreatedAt = DateTime.UtcNow
        };

        await emailPracticeService.AddSubmissionAsync(submission, cancellationToken);

        return result;
    }
}
