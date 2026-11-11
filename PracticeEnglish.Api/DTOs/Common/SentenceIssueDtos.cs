using System.ComponentModel;
using System.Text.Json.Serialization;

namespace PracticeEnglish.Api.DTOs.Common;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum SentenceIssueType
{
    [JsonStringEnumMemberName("grammar")]
    Grammar,

    [JsonStringEnumMemberName("vocabulary")]
    Vocabulary,

    [JsonStringEnumMemberName("spelling")]
    Spelling,

    [JsonStringEnumMemberName("punctuation")]
    Punctuation
}

[Description("Thông tin chi tiết về từng lỗi ngữ pháp, chính tả, dấu câu hoặc từ vựng trong câu của thí sinh.")]
public class SentenceIssueDto
{
    [Description("Từ hoặc cụm từ bị sai trong câu viết của thí sinh.")]
    public string OriginalText { get; set; } = string.Empty;

    [Description("Từ hoặc cụm từ sửa lại cho chuẩn xác.")]
    public string Correction { get; set; } = string.Empty;

    [Description("Phân loại lỗi: grammar (ngữ pháp), vocabulary (từ vựng), spelling (chính tả), punctuation (dấu câu).")]
    public SentenceIssueType Type { get; set; } = SentenceIssueType.Grammar;

    [Description("Giải thích ngắn gọn, dễ hiểu bằng tiếng Việt về lý do vì sao chỗ này sai và cách khắc phục.")]
    public string Explanation { get; set; } = string.Empty;
}
