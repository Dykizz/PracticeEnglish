using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Articles;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class ArticleGenerationService(
    AppDbContext context,
    IAiEvaluationEngine aiEngine,
    ILogger<ArticleGenerationService> logger) : IArticleGenerationService
{
    public async Task<GeneratedArticleResultDto> GenerateArticleAsync(
        GenerateArticleAiRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var topic = await context.Topics
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Id == request.TopicId, cancellationToken)
            ?? throw new NotFoundException($"Không tìm thấy chủ đề với ID '{request.TopicId}'.");

        var typeSpecificInstruction = request.Type switch
        {
            ArticleType.Essay => """
                [QUY CÁCH BÀI LUẬN (IELTS & TOEIC Writing Task 2)]:
                - Văn phong học thuật, lập luận sắc bén với cấu trúc chuẩn mực 4 đoạn (Mở bài, Thân bài 1, Thân bài 2, Kết bài).
                - PromptHtml: Đề bài luận song ngữ kèm yêu cầu phân tích cụ thể.
                """,
            ArticleType.Email => """
                [QUY CÁCH EMAIL THƯƠNG MẠI (TOEIC Writing Part 2)]:
                - Văn phong giao tiếp công sở chuyên nghiệp (Business English), bố cục thư chuẩn mực (Chào hỏi, giải quyết vấn đề, lời kết, ký tên).
                - PromptHtml: Thẻ thư nhận được (From, To, Subject, Context) và 3 gạch đầu dòng yêu cầu phản hồi (Directions).
                  Ví dụ: <div class="email-card"><p><strong>From:</strong> ...</p><p><strong>To:</strong> ...</p><p><strong>Subject:</strong> ...</p></div><div class="directions"><strong>Yêu cầu:</strong><ul><li>...</li></ul></div>
                """,
            _ => """
                [QUY CÁCH BÀI ĐỌC BÁO CHÍ (Reading)]:
                - Văn phong báo chí tin tức tự nhiên (BBC, Reuters, The Verge), nội dung lôi cuốn chia thành 3 - 5 đoạn.
                - PromptHtml: Tóm tắt hoặc bối cảnh giới thiệu bài báo song ngữ (Lead / Summary).
                """
        };

        var systemMessage =
            "Bạn là chuyên gia ngôn ngữ và biên soạn học liệu tiếng Anh bản ngữ hàng đầu. " +
            "Nhiệm vụ của bạn là biên soạn nội dung bài học song ngữ hoàn chỉnh, tự nhiên, chuẩn mực sư phạm và bóc tách câu học tập theo đúng cấu trúc JSON được yêu cầu.";

        var userPrompt = $$$"""
            Hãy biên soạn bài học song ngữ theo thông tin sau:
            - Thể loại: {{{request.Type}}}
            - Cấp độ bài viết: {{{request.Level}}}
            - Chủ đề: "{{{topic.Name}}}"
            - Yêu cầu / Bối cảnh: "{{{request.Prompt.Trim()}}}"

            {{{typeSpecificInstruction}}}

            [QUY TẮC BẮT BUỘC]:
            1. Bóc tách câu: Trích xuất đầy đủ, tuần tự 100% tất cả các câu từ FullEnglishText vào danh sách Sentences, không được bỏ sót, gộp câu hay sửa đổi câu chữ.
            2. Phân đoạn: FullEnglishText và FullVietnameseText phải phân tách các đoạn bằng đúng 2 dấu xuống dòng (\n\n). ParagraphIndex của mỗi câu phải tương ứng với đoạn văn đó (bắt đầu từ 1).
            3. Từ vựng trọng tâm: Chọn 1 - 2 từ/cụm từ học thuật đắt giá phù hợp với cấp độ {{{request.Level}}}; cung cấp phiên âm IPA, nghĩa tiếng Việt và định nghĩa tiếng Anh sát với ngữ cảnh của câu.
            4. Ngữ pháp: Chỉ gắn cấu trúc ngữ pháp thực sự tiêu biểu có trong câu (nếu có).
            """;

        logger.LogInformation("Bắt đầu gọi AI biên soạn bài học [{Type}] cho chủ đề '{TopicName}'.", request.Type, topic.Name);

        var aiResponse = await aiEngine.EvaluateAsync<GeneratedArticleAiResponseDto>(
            systemMessage,
            userPrompt,
            temperature: 0.3f,
            cancellationToken,
            new AiUsageContext(null, "Tạo bài viết bằng AI"))
            ?? throw new AppException("AI không thể tạo nội dung bài học hợp lệ vào lúc này. Vui lòng thử lại.");

        var cefrLevel = request.Level switch
        {
            ArticleLevel.Beginner => CefrLevel.A2,
            ArticleLevel.Advanced => CefrLevel.C1,
            _ => CefrLevel.B1
        };

        return new GeneratedArticleResultDto
        {
            TopicId = request.TopicId,
            Type = request.Type,
            Level = request.Level,
            TitleEn = Truncate(aiResponse.TitleEn, 255) ?? string.Empty,
            TitleVi = Truncate(aiResponse.TitleVi, 255) ?? string.Empty,
            PromptHtml = aiResponse.PromptHtml?.Trim(),
            FullEnglishText = aiResponse.FullEnglishText.Trim(),
            FullVietnameseText = aiResponse.FullVietnameseText.Trim(),
            Sentences = aiResponse.Sentences
                .OrderBy(s => s.OrderIndex)
                .Select(s =>
                {
                    var englishText = s.EnglishText.Trim();
                    var vietnameseText = s.VietnameseText.Trim();

                    return new CreateArticleSentenceDto
                    {
                        OrderIndex = s.OrderIndex,
                        ParagraphIndex = s.ParagraphIndex > 0 ? s.ParagraphIndex : 1,
                        EnglishText = englishText,
                        VietnameseText = vietnameseText,
                        Vocabularies = s.Vocabularies?
                            .Where(v => !string.IsNullOrWhiteSpace(v.Word) && !string.IsNullOrWhiteSpace(v.VietnameseMeaning))
                            .Select(v => new SentenceVocabInputDto
                            {
                                Word = Truncate(v.Word, 100) ?? string.Empty,
                                Phonetic = Truncate(v.Phonetic, 100),
                                VietnameseMeaning = Truncate(v.VietnameseMeaning, 300) ?? string.Empty,
                                EnglishDefinition = v.EnglishDefinition?.Trim(),
                                PartOfSpeech = v.PartOfSpeech,
                                CefrLevel = cefrLevel,
                                Example = englishText,
                                ExampleVi = vietnameseText,
                                Collocations = v.Collocations?
                                    .Where(c => !string.IsNullOrWhiteSpace(c))
                                    .Select(c => c.Trim())
                                    .Distinct(StringComparer.OrdinalIgnoreCase)
                                    .ToList() ?? [],
                                Mnemonic = v.Mnemonic?.Trim()
                            })
                            .ToList() ?? [],
                        GrammarHints = s.GrammarHints?
                            .Where(g => !string.IsNullOrWhiteSpace(g.Pattern) && !string.IsNullOrWhiteSpace(g.Usage))
                            .Select(g => new Entities.GrammarHint
                            {
                                Pattern = g.Pattern.Trim(),
                                Usage = g.Usage.Trim()
                            })
                            .ToList() ?? []
                    };
                })
                .ToList()
        };
    }

    private static string? Truncate(string? value, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        var trimmed = value.Trim();
        return trimmed.Length <= maxLength ? trimmed : trimmed[..maxLength].TrimEnd();
    }
}
