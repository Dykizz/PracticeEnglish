using PracticeEnglish.Api.DTOs.Articles;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class ArticleEvaluationService(
    IArticleService articleService,
    IAiEvaluationEngine aiEngine) : IArticleEvaluationService
{
    public async Task<SentenceEvaluationResultDto> EvaluateSentenceAsync(
        Guid articleId,
        EvaluateSentenceRequestDto request,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var cleanTranslation = request.UserTranslation?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(cleanTranslation))
        {
            throw new AppException("Câu dịch không được để trống.");
        }

        var sentence = await articleService.GetSentenceByIdAsync(request.SentenceId, cancellationToken)
            ?? throw new KeyNotFoundException("Không tìm thấy câu hỏi tương ứng trong bài học.");

        // Fast-path: Nếu câu dịch trùng khớp hoàn toàn với đáp án chuẩn (chuẩn hóa hoa thường, dấu câu, khoảng trắng)
        if (IsExactMatch(cleanTranslation, sentence.EnglishText))
        {
            await articleService.UpdateSentenceProgressAsync(userId, articleId, sentence.OrderIndex, cancellationToken);

            return new SentenceEvaluationResultDto
            {
                Score = 100,
                Feedback = new SentenceEvaluationFeedbackDto
                {
                    Overview = "Chính xác tuyệt đối! Bản dịch của bạn hoàn toàn trùng khớp với đáp án mẫu.",
                    CorrectedSentence = sentence.EnglishText,
                    Issues = []
                },
                UserTranslation = cleanTranslation,
                SuggestedAnswer = sentence.EnglishText
            };
        }

        var article = sentence.Article;

        var systemMessage =
            "Bạn là giáo viên tiếng Anh bản ngữ chuyên chấm bài luyện viết và dịch thuật câu. " +
            "Nhiệm vụ của bạn là đánh giá câu dịch của học viên một cách khách quan, chính xác và mang tính xây dựng.";

        // Bổ sung mục tiêu từ vựng & cấu trúc ngữ pháp trọng tâm của câu (nếu có)
        var grammarHints = sentence.GrammarHints.Count > 0
            ? string.Join("\n", sentence.GrammarHints.Select(g => $"- {g.Pattern}: {g.Usage}"))
            : null;

        var targetVocabs = sentence.Vocabularies.Count > 0
            ? string.Join("\n", sentence.Vocabularies.Select(v => $"- {v.Word} ({v.PartOfSpeech}): {v.VietnameseMeaning}"))
            : null;

        var objectivesSection = (grammarHints != null || targetVocabs != null)
            ? $"""
            [THÔNG TIN THAM KHẢO CỦA CÂU]:
            {(grammarHints != null ? $"• Cấu trúc ngữ pháp gợi ý:\n{grammarHints}\n" : "")}{(targetVocabs != null ? $"• Từ vựng gợi ý (chỉ mang tính tham khảo, không bắt buộc):\n{targetVocabs}\n" : "")}
            """
            : string.Empty;

        var userPrompt = $$$"""
            Hãy đánh giá bản dịch tiếng Anh sau đây của học viên:

            [BÀI HỌC]:
            - Tiêu đề: "{{{article?.TitleEn}}}"
            - Thể loại: {{{article?.Type}}}

            [CÂU CẦN ĐÁNH GIÁ (Câu #{sentence.OrderIndex}/{article?.TotalSentences})]:
            - Câu gốc tiếng Việt: "{{{sentence.VietnameseText}}}"
            - Đáp án chuẩn tham khảo: "{{{sentence.EnglishText}}}"
            - Bản dịch của học viên: "{{{cleanTranslation}}}"

            {{{objectivesSection}}}

            [TIÊU CHÍ ĐÁNH GIÁ (Thang điểm 0 - 100)]:
            1. Mức độ sát nghĩa & truyền tải ý: Truyền tải đúng và trọn vẹn ý nghĩa của câu gốc trong ngữ cảnh bài viết.
            2. Ngữ pháp & Cấu trúc câu: Đúng thì, cấu trúc câu hoàn chỉnh, dấu câu, mạo từ và giới từ chuẩn xác.
            3. Văn phong tự nhiên: Phù hợp ngữ cảnh (Academic cho bài luận, Business cho email, Natural cho bài báo).

            [QUY TẮC CHO ĐIỂM (0 - 100 ĐIỂM)]:
            • 90 - 100 ĐIỂM (Xuất sắc): Sát nghĩa hoàn toàn, ngữ pháp hoàn hảo, tự nhiên.
            • 75 - 89 ĐIỂM (Tốt): Truyền tải đầy đủ ý, ngữ pháp chính xác, có thể có lỗi rất nhỏ không ảnh hưởng nghĩa.
            • 60 - 74 ĐIỂM (Đạt): Hiểu được ý chính nhưng còn lỗi ngữ pháp nhỏ hoặc dùng từ còn gượng gạo.
            • 40 - 59 ĐIỂM (Chưa đạt): Lỗi ngữ pháp nghiêm trọng gây tối nghĩa hoặc dịch sai lệch ý.
            • Dưới 40 ĐIỂM (Không đạt): Lạc đề, không phải tiếng Anh, để trống hoặc viết vô nghĩa.

            Yêu cầu đánh giá & sửa lỗi:
            - Chấm điểm khách quan theo thang điểm 0 - 100 dựa trên các tiêu chí trên.
            - LƯU Ý VỀ TỪ VỰNG: Từ vựng gợi ý CHỈ MANG TÍNH THAM KHẢO. Nếu học viên dùng từ đồng nghĩa, cách diễn đạt khác hoặc cấu trúc câu khác mà vẫn đúng nghĩa và ngữ pháp, TUYỆT ĐỐI KHÔNG trừ điểm và KHÔNG coi đó là lỗi.
            - Khi chỉnh sửa câu: Sửa trực tiếp các lỗi ngữ pháp, chính tả trong câu của học viên thành câu đúng, NHƯNG BẮT BUỘC giữ nguyên cấu trúc ngữ pháp và từ vựng học viên đã dùng (tuyệt đối không tự ý thay thế bằng từ vựng gợi ý hoặc câu đáp án mẫu nếu cách diễn đạt của học viên đã chuẩn).
            - Toàn bộ nhận xét, phân loại lỗi và giải thích đều viết bằng tiếng Việt dễ hiểu, mang tính xây dựng.
            """;

        var aiResult = await aiEngine.EvaluateAsync<SentenceAiEvaluationDto>(
            systemMessage,
            userPrompt,
            temperature: 0.2f,
            cancellationToken,
            new AiUsageContext(userId, "Chấm câu luyện viết"))
            ?? throw new AppException("Hệ thống AI không thể chấm điểm câu dịch vào lúc này. Vui lòng thử lại sau.");

        var result = new SentenceEvaluationResultDto
        {
            Score = aiResult.Score,
            Feedback = aiResult.Feedback,
            UserTranslation = cleanTranslation,
            SuggestedAnswer = sentence.EnglishText
        };

        if (result.IsAcceptable)
        {
            await articleService.UpdateSentenceProgressAsync(userId, articleId, sentence.OrderIndex, cancellationToken);
        }

        return result;
    }

    public async Task<WritingEvaluationResultDto> EvaluateFullWritingAsync(
        Guid articleId,
        EvaluateWritingRequestDto request,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var cleanContent = request.UserContent?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(cleanContent))
        {
            throw new AppException("Nội dung bài viết không được để trống.");
        }

        var article = await articleService.GetByIdAsync(articleId, cancellationToken)
            ?? throw new KeyNotFoundException("Không tìm thấy bài viết.");

        var systemMessage =
            "Bạn là giám khảo và chuyên gia khảo thí tiếng Anh bản ngữ chuyên nghiệp (IELTS/TOEIC Writing Examiner). " +
            "Nhiệm vụ của bạn là đánh giá một bài viết/tiểu luận hoặc email hoàn chỉnh do học viên tự viết dựa trên đề bài và ngữ cảnh đã cho.";

        var userPrompt = $$$"""
            Hãy đánh giá và chấm điểm bài viết tiếng Anh sau đây của học viên:

            [BÀI HỌC]:
            - Tiêu đề: "{{{article.TitleEn}}}"
            - Thể loại: {{{article.Type}}}
            - Đề bài / Bối cảnh:
            {{{article.PromptHtml ?? article.TitleVi ?? article.TitleEn}}}

            [BÀI VIẾT MẪU THAM KHẢO]:
            {{{article.FullEnglishText}}}

            [BÀI VIẾT CỦA HỌC VIÊN CẦN ĐÁNH GIÁ]:
            {{{cleanContent}}}

            [TIÊU CHÍ CHẤM ĐIỂM (Thang điểm 0 - 100 cho từng tiêu chí)]:
            1. Hoàn thành nhiệm vụ (Task Achievement): Trả lời đúng, đủ các yêu cầu cốt lõi của đề bài/email.
            2. Mạch lạc & Bố cục (Coherence & Cohesion): Bố cục đoạn rõ ràng, chuyển ý mượt mà giữa các đoạn.
            3. Vốn từ vựng (Lexical Resource): Sử dụng từ ngữ chính xác, tự nhiên, đúng từ loại và văn phong.
            4. Ngữ pháp & Độ chính xác (Grammatical Range & Accuracy): Cấu trúc câu đa dạng, chia thì đúng, hòa hợp chủ ngữ - vị ngữ, ít lỗi ngữ pháp/chính tả.

            Yêu cầu đánh giá & cho điểm:
            - Chấm điểm khách quan từ 0 đến 100 cho từng tiêu chí riêng biệt trong criteriaScores: taskAchievement, coherenceCohesion, lexicalResource, grammaticalAccuracy.
            - Nếu bài viết mắc nhiều lỗi ngữ pháp/chia thì/chủ-vị, BẮT BUỘC trừ điểm sâu ở tiêu chí grammaticalAccuracy tương xứng với số lỗi (ví dụ nhiều lỗi cơ bản thì grammaticalAccuracy dưới 60 điểm).
            - Phân tích chi tiết các điểm mạnh và điểm cần cải thiện.
            - Liệt kê các lỗi sai cụ thể (từ vựng, ngữ pháp, chính tả, dấu câu) kèm vị trí lỗi, cách sửa và giải thích.
            - Viết lại toàn bộ bài của học viên thành một phiên bản chuẩn xác, tự nhiên theo văn phong bản ngữ và kèm bản dịch tiếng Việt chuẩn xác (bắt buộc phân chia các đoạn văn tương ứng và ngăn cách bằng 2 dấu xuống dòng \n\n).
            - Mọi giải thích, nhận xét đều viết bằng tiếng Việt dễ hiểu.
            """;

        var aiResult = await aiEngine.EvaluateAsync<WritingAiEvaluationDto>(
            systemMessage,
            userPrompt,
            temperature: 0.2f,
            cancellationToken,
            new AiUsageContext(userId, "Chấm bài viết tổng thể"))
            ?? throw new AppException("Hệ thống AI không thể chấm điểm bài viết vào lúc này. Vui lòng thử lại sau.");

        // Tự động tính điểm tổng kết là trung bình cộng chuẩn xác toán học từ 4 tiêu chí
        var criteria = aiResult.Feedback.CriteriaScores;
        if (criteria != null && (criteria.TaskAchievement > 0 || criteria.CoherenceCohesion > 0 || criteria.LexicalResource > 0 || criteria.GrammaticalAccuracy > 0))
        {
            aiResult.Score = (int)Math.Round((criteria.TaskAchievement + criteria.CoherenceCohesion + criteria.LexicalResource + criteria.GrammaticalAccuracy) / 4.0);
        }

        var submission = new ArticleSubmission
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            ArticleId = articleId,
            UserContent = cleanContent,
            Score = aiResult.Score,
            Feedback = aiResult.Feedback,
            FinalText = aiResult.FinalText,
            FinalTextVietnamese = aiResult.FinalTextVietnamese,
            CreatedAt = DateTime.UtcNow
        };

        await articleService.AddSubmissionAsync(submission, cancellationToken);

        // Nếu bài viết đạt yêu cầu (Score >= 60), tự động đánh dấu hoàn thành bài học cho học viên
        if (aiResult.Score >= 60)
        {
            await articleService.MarkArticleCompletedAsync(userId, articleId, cancellationToken);
        }

        return new WritingEvaluationResultDto
        {
            Score = aiResult.Score,
            Feedback = aiResult.Feedback,
            FinalText = aiResult.FinalText,
            FinalTextVietnamese = aiResult.FinalTextVietnamese
        };
    }

    private static bool IsExactMatch(string userTranslation, string expectedSentence)
    {
        if (string.IsNullOrWhiteSpace(userTranslation) || string.IsNullOrWhiteSpace(expectedSentence))
            return false;

        static string Normalize(string input)
        {
            var trimmed = input.Trim().TrimEnd('.', '?', '!', ';', ':', ',');
            return string.Join(" ", trimmed.Split([' ', '\t', '\r', '\n'], StringSplitOptions.RemoveEmptyEntries));
        }

        return string.Equals(Normalize(userTranslation), Normalize(expectedSentence), StringComparison.OrdinalIgnoreCase);
    }
}
