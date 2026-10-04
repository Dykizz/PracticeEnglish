using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.DTOs.Essays;

public class GenerateEssayAiRequestDto
{
    [Required(ErrorMessage = "Vui lòng chọn chủ đề liên kết.")]
    public Guid TopicId { get; set; }

    [Required(ErrorMessage = "Vui lòng nhập yêu cầu hoặc ý tưởng đề bài.")]
    public string Prompt { get; set; } = string.Empty;
}

[Description("Nội dung bài luận học thuật và danh sách câu luyện dịch song ngữ do AI tạo ra.")]
public class GeneratedEssayAiResponseDto
{
    [Required]
    [Description("Tiêu đề ngắn gọn, súc tích của bài luận bằng TIẾNG VIỆT (ví dụ: 'Tác động kép của Trí tuệ Nhân tạo', 'Lợi ích của việc học ngôn ngữ thứ hai').")]
    public string Title { get; set; } = string.Empty;

    [Required]
    [Description("Đề bài luận bằng tiếng Anh (Essay Question / Topic Prompt, ví dụ: 'Discuss the advantages and disadvantages of technology in daily life.').")]
    public string EnglishPrompt { get; set; } = string.Empty;

    [Required]
    [Description("Bản dịch tiếng Việt ngắn gọn của đề bài luận ở trên (ví dụ: 'Thảo luận về các ưu và nhược điểm của công nghệ trong đời sống hàng ngày.').")]
    public string VietnamesePrompt { get; set; } = string.Empty;

    [Required]
    [Description("Toàn văn bài luận hoàn chỉnh bằng tiếng Anh đạt chuẩn học thuật IELTS Task 2 / TOEIC Writing (khoảng 250-320 từ, gồm 13-18 câu), BẮT BUỘC chia rõ thành 4 đoạn văn tách biệt (Mở bài, Thân bài 1, Thân bài 2, Kết bài) và ngăn cách giữa các đoạn bằng 2 dấu xuống dòng (\\n\\n). Tuyệt đối không viết dồn thành một khối liên tục.")]
    public string FullEnglishEssay { get; set; } = string.Empty;

    [Required]
    [Description("Bản dịch tiếng Việt hoàn chỉnh của toàn bộ bài luận ở trên, cũng BẮT BUỘC chia thành 4 đoạn văn tương ứng và ngăn cách giữa các đoạn bằng 2 dấu xuống dòng (\\n\\n).")]
    public string FullVietnameseEssay { get; set; } = string.Empty;

    [Required]
    [Description("Danh sách bóc tách tất cả các câu từ FullEnglishEssay kèm bản dịch tương ứng.")]
    public List<GeneratedEssaySentenceAiDto> Sentences { get; set; } = [];
}

[Description("Thông tin chi tiết một câu luyện dịch song ngữ kèm gợi ý học tập.")]
public class GeneratedEssaySentenceAiDto
{
    [Required]
    [Description("Thứ tự câu trong bài luận (bắt đầu từ 1).")]
    public int OrderIndex { get; set; }

    [Required]
    [Description("Câu tiếng Việt tương ứng để học viên nhìn vào luyện dịch.")]
    public string VietnameseText { get; set; } = string.Empty;

    [Required]
    [Description("Câu tiếng Anh chuẩn xác (trích nguyên văn từ FullEnglishEssay).")]
    public string EnglishText { get; set; } = string.Empty;

    [Description("Từ 1 đến 2 cách diễn đạt tương đương (paraphrase) chuẩn xác, tự nhiên cho câu này.")]
    public List<string> AlternativeAnswers { get; set; } = [];

    [Description("1 đến 2 từ vựng học thuật hoặc collocation xuất hiện trong câu.")]
    public List<GeneratedVocabularyHintAiDto> VocabularyHints { get; set; } = [];

    [Description("1 cấu trúc ngữ pháp trọng điểm xuất hiện trong câu.")]
    public List<GeneratedGrammarHintAiDto> GrammarHints { get; set; } = [];
}

[Description("Gợi ý từ vựng học thuật.")]
public class GeneratedVocabularyHintAiDto
{
    [Required]
    [Description("Từ hoặc cụm từ tiếng Anh.")]
    public string Word { get; set; } = string.Empty;

    [Required]
    [Description("Nghĩa tiếng Việt ngắn gọn, đúng ngữ cảnh của câu.")]
    public string Meaning { get; set; } = string.Empty;

    [Description("Loại từ dạng viết tắt chuẩn: 'n' (danh từ), 'np' (cụm danh từ), 'v' (động từ), 'vp' (cụm động từ), 'adj' (tính từ), 'adv' (trạng từ), 'phr' (cụm từ), 'coll' (cụm cố định), 'idiom' (thành ngữ), 'phrv' (cụm động từ), 'prep' (giới từ), 'conj' (liên từ).")]
    public string? Type { get; set; }
}

[Description("Gợi ý cấu trúc ngữ pháp.")]
public class GeneratedGrammarHintAiDto
{
    [Description("Cấu trúc ngữ pháp trọng điểm (ví dụ: 'Not only... but also...', 'Inversion with rarely', 'Passive voice').")]
    public string Pattern { get; set; } = string.Empty;

    [Description("Hướng dẫn cách dùng ngắn gọn, dễ hiểu bằng tiếng Việt.")]
    public string Usage { get; set; } = string.Empty;
}

public class GeneratedEssayResultDto
{
    public Guid TopicId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string EnglishPrompt { get; set; } = string.Empty;
    public string VietnamesePrompt { get; set; } = string.Empty;
    public string FullEnglishEssay { get; set; } = string.Empty;
    public string FullVietnameseEssay { get; set; } = string.Empty;
    public List<CreateEssaySentenceDto> Sentences { get; set; } = [];
}
