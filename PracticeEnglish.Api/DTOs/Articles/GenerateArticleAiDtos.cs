using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Articles;

public class GenerateArticleAiRequestDto
{
    [Required(ErrorMessage = "Vui lòng chọn chủ đề liên kết.")]
    public Guid TopicId { get; set; }

    public ArticleType Type { get; set; } = ArticleType.Reading;

    public ArticleLevel Level { get; set; } = ArticleLevel.Intermediate;

    [Required(ErrorMessage = "Vui lòng nhập chủ đề hoặc yêu cầu đề bài.")]
    public string Prompt { get; set; } = string.Empty;
}

[Description("Dữ liệu bài học song ngữ do AI tạo ra.")]
public class GeneratedArticleAiResponseDto
{
    [Required]
    [MaxLength(255)]
    [Description("Tiêu đề tiếng Anh của bài viết (tối đa 255 ký tự).")]
    public string TitleEn { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    [Description("Tiêu đề tiếng Việt tương ứng (tối đa 255 ký tự).")]
    public string TitleVi { get; set; } = string.Empty;

    [Description("Đoạn đề bài / bối cảnh / thẻ thông tin thư (hỗ trợ HTML/Markdown ngắn gọn).")]
    public string? PromptHtml { get; set; }

    [Required]
    [Description("Toàn văn bài viết bằng tiếng Anh chuẩn xác.")]
    public string FullEnglishText { get; set; } = string.Empty;

    [Required]
    [Description("Toàn văn bản dịch tiếng Việt chuẩn xác.")]
    public string FullVietnameseText { get; set; } = string.Empty;

    [Required]
    [Description("Danh sách bóc tách tất cả các câu từ FullEnglishText kèm bản dịch tiếng Việt, từ vựng và ngữ pháp.")]
    public List<GeneratedArticleSentenceAiDto> Sentences { get; set; } = [];
}

[Description("Thông tin chi tiết một câu học tập song ngữ.")]
public class GeneratedArticleSentenceAiDto
{
    [Required]
    [Description("Thứ tự câu trong bài (bắt đầu từ 1).")]
    public int OrderIndex { get; set; }

    [Description("Đoạn văn (paragraph index) để format layout bài đọc (bắt đầu từ 1).")]
    public int ParagraphIndex { get; set; } = 1;

    [Required]
    [Description("Câu tiếng Việt tương ứng.")]
    public string VietnameseText { get; set; } = string.Empty;

    [Required]
    [Description("Câu tiếng Anh chuẩn xác trích từ FullEnglishText.")]
    public string EnglishText { get; set; } = string.Empty;

    [Description("1 đến 2 từ vựng trọng tâm trong câu.")]
    public List<GeneratedSentenceVocabularyAiDto> Vocabularies { get; set; } = [];

    [Description("1 cấu trúc ngữ pháp trọng điểm xuất hiện trong câu.")]
    public List<GeneratedGrammarHintAiDto> GrammarHints { get; set; } = [];
}

public class GeneratedArticleResultDto
{
    public Guid TopicId { get; set; }
    public ArticleType Type { get; set; }
    public ArticleLevel Level { get; set; }
    public string TitleEn { get; set; } = string.Empty;
    public string TitleVi { get; set; } = string.Empty;
    public string? PromptHtml { get; set; }
    public string FullEnglishText { get; set; } = string.Empty;
    public string FullVietnameseText { get; set; } = string.Empty;
    public List<CreateArticleSentenceDto> Sentences { get; set; } = [];
}

[Description("Từ vựng trọng tâm trong câu do AI gợi ý.")]
public class GeneratedSentenceVocabularyAiDto
{
    [Required]
    [MaxLength(100)]
    [Description("Từ hoặc cụm từ vựng trọng tâm trong câu (tối đa 100 ký tự).")]
    public string Word { get; set; } = string.Empty;

    [MaxLength(100)]
    [Description("Phiên âm IPA chuẩn quốc tế (tối đa 100 ký tự).")]
    public string? Phonetic { get; set; }

    [Description("Từ loại (Noun, Verb, Adjective, Adverb, Phrase, PhrasalVerb, Idiom, Preposition, Conjunction).")]
    public PartOfSpeech PartOfSpeech { get; set; } = PartOfSpeech.Noun;

    [Required]
    [MaxLength(300)]
    [Description("Nghĩa tiếng Việt ngắn gọn theo đúng ngữ cảnh trong câu (tối đa 300 ký tự).")]
    public string VietnameseMeaning { get; set; } = string.Empty;

    [Description("Định nghĩa ngắn gọn bằng tiếng Anh chuẩn Oxford/Cambridge.")]
    public string? EnglishDefinition { get; set; }

    [Description("2 - 3 cụm từ hay đi kèm (collocations) phổ biến chứa từ này.")]
    public List<string> Collocations { get; set; } = [];

    [Description("Mẹo ghi nhớ nhanh ngắn gọn bằng tiếng Việt (tùy chọn).")]
    public string? Mnemonic { get; set; }
}

[Description("Gợi ý cấu trúc ngữ pháp do AI sinh ra.")]
public class GeneratedGrammarHintAiDto
{
    [Description("Cấu trúc ngữ pháp trọng điểm (ví dụ: 'Not only... but also...', 'Inversion with rarely', 'Passive voice').")]
    public string Pattern { get; set; } = string.Empty;

    [Description("Hướng dẫn cách dùng ngắn gọn, dễ hiểu bằng tiếng Việt.")]
    public string Usage { get; set; } = string.Empty;
}

