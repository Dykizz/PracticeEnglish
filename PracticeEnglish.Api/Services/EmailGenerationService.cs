using PracticeEnglish.Api.DTOs.Emails;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class EmailGenerationService(
    IAiEvaluationEngine aiEngine,
    ILogger<EmailGenerationService> logger) : IEmailGenerationService
{
    public async Task<GeneratedEmailResultDto> GenerateEmailAsync(
        GenerateEmailAiRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var categoryText = string.IsNullOrWhiteSpace(request.Category)
            ? "Tình huống giao tiếp văn phòng / thương mại tổng quát"
            : request.Category.Trim();

        var systemMessage =
            "Bạn là chuyên gia khảo thí và biên soạn đề thi ETS TOEIC Writing Part 2 (Respond to a written request) hàng đầu. " +
            "Nhiệm vụ của bạn là biên soạn một đề luyện viết email hoàn chỉnh, bối cảnh thực tế chuẩn mực trong môi trường kinh doanh và bóc tách thành các câu luyện dịch song ngữ phục vụ học viên.";

        var userPrompt = $$$"""
            Hãy biên soạn một đề luyện viết email hoàn chỉnh chuẩn ETS TOEIC Writing Part 2 (Respond to a written request) theo thông tin sau:

            - Bối cảnh tình huống: "{{{categoryText}}}"
            - Ý tưởng / Yêu cầu chi tiết: "{{{request.Prompt.Trim()}}}"

            [LƯU Ý TRỌNG TÂM]:
            1. Title đặt bằng TIẾNG VIỆT, các trường email bằng tiếng Anh (kèm bản dịch tiếng Việt tương ứng theo schema).
            2. Directions: BẮT BUỘC có đúng 2 đến 3 chỉ dẫn hành động cụ thể theo chuẩn đề thi TOEIC.
            3. FullEnglishResponse: Phản hồi giải quyết trọn vẹn mọi yêu cầu trong Directions, văn phong Business English trang trọng. Chia các đoạn bằng 2 dấu xuống dòng (\n\n).
            4. Sentences: Bóc tách đầy đủ từng câu từ FullEnglishResponse theo thứ tự tuần tự (OrderIndex từ 1).
            """;

        logger.LogInformation(
            "Bắt đầu yêu cầu AI sinh đề Email TOEIC với category '{Category}' và prompt: '{Prompt}'",
            categoryText,
            request.Prompt);

        var aiResult = await aiEngine.EvaluateAsync<GeneratedEmailAiResponseDto>(
            systemMessage,
            userPrompt,
            temperature: 0.3f,
            cancellationToken);

        if (aiResult == null || string.IsNullOrWhiteSpace(aiResult.Title))
        {
            logger.LogWarning("AI không thể sinh đề email hoặc dữ liệu trả về rỗng.");
            throw new InvalidOperationException("AI không thể tạo nội dung đề luyện email theo yêu cầu. Vui lòng thử lại với mô tả rõ ràng hơn.");
        }

        var mappedSentences = (aiResult.Sentences ?? [])
            .Where(s => !string.IsNullOrWhiteSpace(s.EnglishText) || !string.IsNullOrWhiteSpace(s.VietnameseText))
            .Select((s, i) => new CreateEmailPracticeSentenceDto
            {
                OrderIndex = i + 1,
                VietnameseText = s.VietnameseText?.Trim() ?? string.Empty,
                EnglishText = s.EnglishText?.Trim() ?? string.Empty,
                AlternativeAnswers = s.AlternativeAnswers?
                    .Where(a => !string.IsNullOrWhiteSpace(a))
                    .Select(a => a.Trim())
                    .ToList() ?? [],
                VocabularyHints = (s.VocabularyHints ?? [])
                    .Where(v => !string.IsNullOrWhiteSpace(v.Word) && !string.IsNullOrWhiteSpace(v.Meaning))
                    .Select(v => new VocabularyHint
                    {
                        Word = v.Word.Trim(),
                        Meaning = v.Meaning.Trim(),
                        Type = v.Type.ToString()
                    })
                    .ToList(),
                GrammarHints = (s.GrammarHints ?? [])
                    .Where(g => !string.IsNullOrWhiteSpace(g.Pattern) && !string.IsNullOrWhiteSpace(g.Usage))
                    .Select(g => new GrammarHint
                    {
                        Pattern = g.Pattern.Trim(),
                        Usage = g.Usage.Trim()
                    })
                    .ToList()
            })
            .ToList();

        return new GeneratedEmailResultDto
        {
            Title = aiResult.Title.Trim(),
            Sender = aiResult.Sender.Trim(),
            Recipient = aiResult.Recipient.Trim(),
            Subject = aiResult.Subject.Trim(),
            IncomingEmail = aiResult.IncomingEmail.Trim(),
            Directions = (aiResult.Directions ?? [])
                .Where(d => !string.IsNullOrWhiteSpace(d))
                .Select(d => d.Trim())
                .ToList(),
            FullEnglishResponse = aiResult.FullEnglishResponse.Trim(),
            FullVietnameseResponse = aiResult.FullVietnameseResponse.Trim(),
            Sentences = mappedSentences
        };
    }
}
