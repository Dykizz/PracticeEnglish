using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace PracticeEnglish.Api.DTOs.Speaking;

public class GenerateSpeakingPracticeSuggestionRequestDto : IValidatableObject
{
    [Required(ErrorMessage = "Vui lòng tải lên tệp ảnh đề bài để AI phân tích.")]
    [Description("Tệp ảnh đề bài tải lên trực tiếp (phân tích từ máy người dùng qua multipart/form-data).")]
    public IFormFile ImageFile { get; set; } = null!;

    [Description("Gợi ý bối cảnh hoặc lưu ý chi tiết.")]
    public string? ContextHint { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (ImageFile != null && ImageFile.Length == 0)
        {
            yield return new ValidationResult(
                "Tệp ảnh đề bài tải lên không được rỗng (kích thước phải lớn hơn 0 byte).",
                [nameof(ImageFile)]);
        }
    }
}

[Description("Thông tin cơ bản gợi ý cho đề thi Luyện nói TOEIC Part 2")]
public class SpeakingBasicInfoSuggestionDto
{
    [Required]
    [Description("Tiêu đề ngắn gọn, súc tích bằng tiếng Việt miêu tả đúng nội dung bức tranh đề thi (VD: Mua sắm và Ngồi ngoài trời).")]
    public string Title { get; set; } = string.Empty;

    [Description("Thời gian chuẩn bị theo chuẩn TOEIC (mặc định 45 giây).")]
    public int PrepTimeTotal { get; set; } = 45;

    [Description("Thời gian trả lời theo chuẩn TOEIC (mặc định 30 giây).")]
    public int SpeakTimeTotal { get; set; } = 30;
}

[Description("Thông tin gợi ý về đối tượng người trong ảnh")]
public class SpeakingSubjectSuggestionDto
{
    public string Id { get; set; } = string.Empty;

    [Required]
    [Description("Nhãn định danh đối tượng (VD: '#1: man', '#2: woman').")]
    public string Label { get; set; } = string.Empty;

    [Required]
    [Description("Mô tả tóm tắt trang phục, tư thế hoặc hành động bằng tiếng Anh (VD: 'T-shirt, jeans - sitting on the steps').")]
    public string Desc { get; set; } = string.Empty;
}

[Description("Gợi ý từ khóa Brainstorm trong 45 giây chuẩn bị")]
public class SpeakingBrainstormSuggestionDto
{
    [Required]
    [Description("Danh sách 1-2 người hoặc chủ thể chính hoặc nhóm người đói lập trong ảnh kèm đặc điểm ngoại hình, trang phục, tư thế hành động bằng tiếng Anh.")]
    public List<SpeakingSubjectSuggestionDto> Subjects { get; set; } = [];

    [Required]
    [Description("Danh sách 2-4 đồ vật trọng tâm nổi bật trong ảnh bằng tiếng Anh.")]
    public List<string> Objects { get; set; } = [];

    [Required]
    [Description("Danh sách 2-4 từ/cụm từ bối cảnh, vị trí, địa điểm xung quanh bằng tiếng Anh.")]
    public List<string> Places { get; set; } = [];
}

[Description("Thẻ ngữ âm: nối âm, nuốt âm, biến âm thực tế")]
public class SpeakingPhoneticTagDto
{
    [Required]
    [Description("Cụm từ nối âm hoặc hiện tượng (VD: 'This‿is‿a', 'sitting (Flap T)', 'placed /t/'). Dùng dấu ‿ giữa các từ nối âm.")]
    public string Label { get; set; } = string.Empty;

    [Required]
    [Description("Giải thích kỹ thuật phát âm chuẩn bằng tiếng Việt ngắn gọn (VD: 'Nối âm liên hoàn /ðɪs‿ɪz‿ə/', 'Âm /t/ đọc mềm như /d/ nhẹ chuẩn Mỹ').")]
    public string Note { get; set; } = string.Empty;
}

[Description("Một câu nói mẫu trong bài luyện nói TOEIC Part 2 gồm loại câu và nội dung chi tiết")]
public class AiSpeakingSentenceDto
{
    [Required]
    [Description("Loại câu: phải là một trong 5 giá trị 'Intro', 'Subject', 'Object', 'Background', 'Conclusion'.")]
    public string Type { get; set; } = string.Empty;

    [Required]
    [Description("Một hoặc nhiều câu tiếng Anh tự nhiên chuẩn TOEIC (khoảng 10-18 từ mỗi câu, ngữ pháp chuẩn mực, từ vựng phong phú).")]
    public string English { get; set; } = string.Empty;

    [Required]
    [Description("Bản dịch nghĩa tiếng Việt tương ứng, tự nhiên.")]
    public string Vietnamese { get; set; } = string.Empty;

    [Required]
    [Description("Phiên âm IPA quốc tế đầy đủ cả câu (chuẩn giọng Mỹ General American, có đánh dấu trọng âm ˈ, ˌ và ký hiệu nối âm ‿).")]
    public string Ipa { get; set; } = string.Empty;

    [Required]
    [Description("Danh sách các từ mang trọng âm ý nghĩa (content words) cần nhấn giọng khi nói.")]
    public List<string> StressedWords { get; set; } = [];

    [Required]
    [Description("Danh sách 1-2 mẹo phát âm / nối âm / biến âm thực tế trong câu.")]
    public List<SpeakingPhoneticTagDto> PhoneticTags { get; set; } = [];
}

[Description("Nội dung chi tiết của một câu nói mẫu và ngữ âm")]
public class SpeakingSentenceContentDto
{
    [Required]
    [Description("Câu tiếng Anh tự nhiên chuẩn TOEIC (khoảng 10-18 từ, ngữ pháp chuẩn mực, từ vựng phong phú).")]
    public string English { get; set; } = string.Empty;

    [Required]
    [Description("Bản dịch nghĩa tiếng Việt tương ứng, tự nhiên.")]
    public string Vietnamese { get; set; } = string.Empty;

    [Required]
    [Description("Phiên âm IPA quốc tế đầy đủ cả câu (chuẩn giọng Mỹ General American, có đánh dấu trọng âm ˈ, ˌ và ký hiệu nối âm ‿).")]
    public string Ipa { get; set; } = string.Empty;

    [Required]
    [Description("Danh sách các từ mang trọng âm ý nghĩa (content words) cần nhấn giọng khi nói.")]
    public List<string> StressedWords { get; set; } = [];

    [Required]
    [Description("Danh sách 1-2 mẹo phát âm / nối âm / biến âm thực tế trong câu.")]
    public List<SpeakingPhoneticTagDto> PhoneticTags { get; set; } = [];
}

[Description("Câu nói mẫu trong bài luyện nói 5 bước TOEIC Part 2")]
public class SpeakingModelSentenceDto : SpeakingSentenceContentDto
{
    public string Type { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public string? AudioUrl { get; set; }
}

[Description("Khung bài mẫu chuẩn TOEIC Part 2 do AI sinh ra, gồm đúng 5 câu theo thứ tự Intro → Subject → Object → Background → Conclusion")]
public class AiSpeakingModelAnswerDto
{
    [Required]
    [Description("Danh sách chính xác 5 câu nói mẫu theo thứ tự cố định: " +
        "1) Type='Intro' (khái quát bức tranh, bắt đầu 'This is a picture of...'), " +
        "2) Type='Subject' (người chính, trang phục, hành động), " +
        "3) Type='Object' (người phụ/đồ vật xung quanh), " +
        "4) Type='Background' (bối cảnh, quang cảnh nền), " +
        "5) Type='Conclusion' (cảm nhận, ấn tượng chung).")]
    public List<AiSpeakingSentenceDto> Sentences { get; set; } = [];
}

[Description("Cấu trúc phản hồi thô từ AI cho bài thi TOEIC Speaking Part 2")]
public class AiGeneratedSpeakingPracticeDto
{
    [Required]
    [Description("Gợi ý phần thông tin cơ bản của đề thi.")]
    public SpeakingBasicInfoSuggestionDto BasicInfo { get; set; } = new();

    [Required]
    [Description("Gợi ý từ khóa Brainstorm trong 45 giây chuẩn bị.")]
    public SpeakingBrainstormSuggestionDto BrainstormGuide { get; set; } = new();

    [Required]
    [Description("Khung 5 câu bài mẫu chuẩn hóa bắt buộc gồm đúng 5 bước cố định: Intro, Subject, Object, Background, Conclusion.")]
    public AiSpeakingModelAnswerDto ModelAnswer { get; set; } = new();
}

public class SpeakingModelAnswerResultDto
{
    public List<SpeakingModelSentenceDto> Sections { get; set; } = [];
}

[Description("Toàn bộ dữ liệu gợi ý chuẩn hóa trả về cho Client")]
public class GeneratedSpeakingPracticeResultDto
{
    public SpeakingBasicInfoSuggestionDto BasicInfo { get; set; } = new();
    public SpeakingBrainstormSuggestionDto BrainstormGuide { get; set; } = new();
    public SpeakingModelAnswerResultDto ModelAnswer { get; set; } = new();
}
