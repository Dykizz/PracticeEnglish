using PracticeEnglish.Api.DTOs.Essays;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class EssayGenerationService(
    ITopicService topicService,
    IAiEvaluationEngine aiEngine,
    ILogger<EssayGenerationService> logger) : IEssayGenerationService
{
    public async Task<GeneratedEssayResultDto> GenerateEssayAsync(
        GenerateEssayAiRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var topic = await topicService.GetByIdAsync(request.TopicId);

        var systemMessage =
            "Bạn là chuyên gia khảo thí và biên soạn học liệu tiếng Anh học thuật hàng đầu, chuyên sâu về cả IELTS Writing (Task 2) và TOEIC Writing (Part 3 - Write an opinion essay). " +
            "Nhiệm vụ của bạn là biên soạn một bài luận (Academic Essay) hoàn chỉnh, chuẩn mực và bóc tách thành các câu luyện dịch song ngữ phục vụ học viên.";

        var userPrompt = $$$"""
            Hãy biên soạn một bài luận song ngữ hoàn chỉnh đạt tiêu chuẩn của cả kỳ thi IELTS Writing và TOEIC Writing theo thông tin sau:

            - Chủ đề hệ thống: "{{{topic.Name}}}"
            - Ý tưởng / Yêu cầu chi tiết từ người dùng: "{{{request.Prompt.Trim()}}}"

            [QUY TẮC CẤU TRÚC BÀI LUẬN (IELTS & TOEIC COMPLIANT)]:
            1. Tiêu đề và Đề bài:
               - Title: BẮT BUỘC đặt tiêu đề bài viết bằng TIẾNG VIỆT (ví dụ: "Tác động kép của Trí tuệ Nhân tạo").
               - EnglishPrompt: Đề bài luận học thuật bằng tiếng Anh (Essay Question / Topic Prompt).
               - VietnamesePrompt: Bản dịch đề bài bằng tiếng Việt tương ứng.

            2. Cấu trúc bài luận hoàn chỉnh 4 phần chuẩn IELTS/TOEIC (khoảng 13-18 câu, 250-320 từ):
               - Mở bài (Introduction - ~2-3 câu): Dẫn nhập đề tài (Paraphrase đề bài) và nêu rõ lập trường / luận điểm chính (Thesis statement).
               - Thân bài 1 (Body 1 - ~4-6 câu): Câu chủ đề (Topic sentence) + Phân tích giải thích chi tiết (Explanation) + Ví dụ thực tế cụ thể (Concrete example) + Hệ quả hoặc câu kết đoạn (Result/Implication).
               - Thân bài 2 (Body 2 - ~4-6 câu): Câu chủ đề bổ sung/đối lập + Phân tích luận cứ chi tiết + Ví dụ thực tế cụ thể + Hệ quả hoặc câu kết đoạn.
               - Kết bài (Conclusion - ~2-3 câu): Khẳng định lại quan điểm cá nhân, tóm lược cô đọng các ý chính và đưa ra lời khuyên hoặc dự báo tương lai.

            3. Yêu cầu danh sách câu (Sentences):
               - Bắt buộc bóc tách đầy đủ tất cả các câu từ FullEnglishEssay vào danh sách Sentences.
               - Mỗi câu phải có OrderIndex (từ 1), EnglishText (nguyên văn câu trong bài), VietnameseText (bản dịch câu), AlternativeAnswers (1-2 cách viết tương đương), VocabularyHints (1-2 từ vựng hay), GrammarHints (cấu trúc ngữ pháp chính).

            4. Văn phong & Từ vựng:
               - Văn phong trang trọng, học thuật (Academic Tone) chuẩn IELTS B2-C1.
               - Sử dụng các từ nối liên kết tự nhiên (Furthermore, Consequently, In conclusion...).

            5. Quy tắc phân đoạn (BẮT BUỘC):
               - Cả FullEnglishEssay và FullVietnameseEssay BẮT BUỘC phải chia rõ thành 4 đoạn văn tách biệt (Mở bài, Thân bài 1, Thân bài 2, Kết bài).
               - Ngăn cách giữa mỗi đoạn bằng đúng 2 dấu xuống dòng (\n\n). Tuyệt đối không viết dồn tất cả các câu thành một đoạn văn duy nhất.
            """;

        logger.LogInformation(
            "Bắt đầu yêu cầu AI sinh bài luận cho chủ đề '{TopicName}' với prompt: '{Prompt}'",
            topic.Name,
            request.Prompt);

        var aiResult = await aiEngine.EvaluateAsync<GeneratedEssayAiResponseDto>(
            systemMessage,
            userPrompt,
            temperature: 0.3f,
            cancellationToken);

        if (aiResult == null || string.IsNullOrWhiteSpace(aiResult.Title))
        {
            logger.LogWarning("AI không thể sinh bài luận hoặc dữ liệu trả về rỗng.");
            throw new InvalidOperationException("AI không thể tạo nội dung bài luận theo yêu cầu. Vui lòng thử lại với prompt rõ ràng hơn.");
        }

        var mappedSentences = (aiResult.Sentences ?? [])
            .Where(s => !string.IsNullOrWhiteSpace(s.EnglishText) || !string.IsNullOrWhiteSpace(s.VietnameseText))
            .Select((s, i) => new CreateEssaySentenceDto
            {
                OrderIndex = i + 1,
                VietnameseText = s.VietnameseText?.Trim() ?? string.Empty,
                EnglishText = s.EnglishText?.Trim() ?? string.Empty,
                AlternativeAnswers = s.AlternativeAnswers?
                    .Where(a => !string.IsNullOrWhiteSpace(a))
                    .Select(a => a.Trim())
                    .ToList() ?? [],
                VocabularyHints = s.VocabularyHints?
                    .Where(v => !string.IsNullOrWhiteSpace(v.Word))
                    .Select(v => new VocabularyHint
                    {
                        Word = v.Word.Trim(),
                        Meaning = v.Meaning?.Trim() ?? string.Empty,
                        Type = NormalizeVocabType(v.Type)
                    }).ToList() ?? [],
                GrammarHints = s.GrammarHints?
                    .Where(g => !string.IsNullOrWhiteSpace(g.Pattern))
                    .Select(g => new GrammarHint
                    {
                        Pattern = g.Pattern.Trim(),
                        Usage = g.Usage?.Trim() ?? string.Empty
                    }).ToList() ?? []
            }).ToList();

        if (mappedSentences.Count == 0 && !string.IsNullOrWhiteSpace(aiResult.FullEnglishEssay))
        {
            var enSentences = aiResult.FullEnglishEssay
                .Split(new[] { ". ", "! ", "? " }, StringSplitOptions.RemoveEmptyEntries)
                .Select(s => s.Trim().TrimEnd('.', '!', '?') + ".")
                .ToList();
            var viSentences = aiResult.FullVietnameseEssay
                .Split(new[] { ". ", "! ", "? " }, StringSplitOptions.RemoveEmptyEntries)
                .Select(s => s.Trim().TrimEnd('.', '!', '?') + ".")
                .ToList();

            var max = Math.Max(enSentences.Count, viSentences.Count);
            for (var i = 0; i < max; i++)
            {
                mappedSentences.Add(new CreateEssaySentenceDto
                {
                    OrderIndex = i + 1,
                    EnglishText = i < enSentences.Count ? enSentences[i] : string.Empty,
                    VietnameseText = i < viSentences.Count ? viSentences[i] : string.Empty
                });
            }
        }

        return new GeneratedEssayResultDto
        {
            TopicId = request.TopicId,
            Title = aiResult.Title.Trim(),
            EnglishPrompt = aiResult.EnglishPrompt.Trim(),
            VietnamesePrompt = aiResult.VietnamesePrompt.Trim(),
            FullEnglishEssay = aiResult.FullEnglishEssay.Trim(),
            FullVietnameseEssay = aiResult.FullVietnameseEssay.Trim(),
            Sentences = mappedSentences
        };
    }

    private static string NormalizeVocabType(string? rawType)
    {
        if (string.IsNullOrWhiteSpace(rawType)) return "n";
        var t = rawType.Trim().ToLowerInvariant();
        return t switch
        {
            "noun" => "n",
            "noun phrase" or "noun_phrase" => "np",
            "verb" => "v",
            "verb phrase" or "verb_phrase" => "vp",
            "adjective" => "adj",
            "adjective phrase" or "adjective_phrase" => "adj",
            "adverb" => "adv",
            "adverb phrase" or "adverb_phrase" => "adv",
            "collocation" => "coll",
            "phrase" => "phr",
            "idiom" => "idiom",
            "phrasal verb" or "phrasal_verb" => "phrv",
            "preposition" => "prep",
            "conjunction" => "conj",
            _ => t
        };
    }
}
