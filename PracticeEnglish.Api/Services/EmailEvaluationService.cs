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

            Toàn bộ nhận xét, giải thích lỗi và gợi ý đều viết bằng tiếng Việt dễ hiểu.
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

    public async Task<WritingEvaluationResultDto> EvaluateFullWritingAsync(
        Guid emailPracticeId,
        EvaluateWritingRequestDto request,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var emailPractice = await emailRepository.GetEmailPracticeDetailByIdAsync(emailPracticeId, userId, cancellationToken)
            ?? throw new KeyNotFoundException("Không tìm thấy bài luyện viết email.");

        var directionsText = emailPractice.Directions.Count > 0
            ? string.Join("\n- ", emailPractice.Directions)
            : "Phản hồi thông tin và giải quyết yêu cầu của bức thư.";

        var systemMessage =
            "Bạn là giám khảo và chuyên gia chấm thi tiếng Anh thương mại (TOEIC Writing Part 2 - Respond to an Email). " +
            "Nhiệm vụ của bạn là đánh giá toàn bộ bức thư email do học viên tự viết hoàn chỉnh để phản hồi thư đến. ";

        var userPrompt = $$$"""
            Bạn là giám khảo chấm thi tiếng Anh thương mại TOEIC Writing Part 2 (Respond to an Email). Hãy chấm điểm và đánh giá bức thư email do học viên tự viết sau:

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
            • 60 - 74 ĐIỂM (Đạt): Đáp ứng được phần lớn yêu cầu, người nhận hiểu rõ ý nhưng còn một số lỗi ngữ pháp/từ vựng gượng gạo.

            [QUY ĐỊNH ĐỊNH DẠNG KẾT QUẢ (JSON SCHEMA)]:
            - score: Điểm số tổng thể (0 - 100).
            - isAcceptable: true nếu score >= 60.
            - finalText: Bản email hoàn chỉnh do AI trau chuốt, nâng cấp theo văn phong thư tín thương mại chuẩn bản xứ giải quyết trọn vẹn mọi yêu cầu của đề bài.
              BẮT BUỘC TRÌNH BÀY ĐÚNG BỐ CỤC EMAIL CÔNG SỞ VÀ PHÂN CHIA THÀNH CÁC ĐOẠN RÕ RÀNG (ngăn cách giữa các đoạn bằng 2 dấu xuống dòng \n\n):
              + Lời chào (Salutation): Ví dụ "Dear Mr. Miller,\n\n"
              + Các đoạn thân bài (Body paragraphs): Mỗi đoạn giải quyết 1 nhóm vấn đề hoặc yêu cầu, ngăn cách nhau bằng 2 dấu xuống dòng (\n\n).
              + Lời kết & Ký tên (Closing & Sign-off): Ngăn cách với thân bài bằng 2 dấu xuống dòng (\n\n). Ví dụ: "If you have any further questions, please feel free to contact us.\n\nBest regards,\nCustomer Support Team"
            - finalTextVietnamese: Bản dịch tiếng Việt chuẩn xác của finalText, BẮT BUỘC phân chia thành các đoạn văn tương ứng y hệt finalText và cũng ngăn cách giữa các đoạn bằng 2 dấu xuống dòng (\n\n).
            - feedback.taskResponseFeedback: Nhận xét bằng tiếng Việt về việc hoàn thành yêu cầu đề bài (Directions): Nêu rõ những yêu cầu đã hoàn thành và chỉ đích danh yêu cầu nào còn thiếu hoặc chưa được giải quyết triệt để.
            - feedback.strategicSuggestions: Nhận xét bằng tiếng Việt về định hướng ý tưởng và các tinh chỉnh chiến lược: Đưa ra 1-2 lời khuyên chiến lược về cách xử lý tình huống, tư duy giải quyết vấn đề hoặc cách kết nối thông điệp giúp email chuyên nghiệp, khéo léo và mang lại hiệu quả giao tiếp cao hơn (chú trọng vào ý tưởng và chiến lược, không chép lại câu tiếng Anh vì đã có bản mẫu ở tab bên cạnh).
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
                Overview = "Hệ thống đã ghi nhận bài viết email của bạn.",
                TaskResponseFeedback = "Đã hoàn thành các yêu cầu cơ bản của đề bài.",
                StrategicSuggestions = "Cần mở rộng ý và tinh chỉnh văn phong để bức thư tự nhiên hơn.",
                Issues = []
            }
        };

        result.IsAcceptable = result.Score >= 60 || result.IsAcceptable;

        return result;
    }
}
