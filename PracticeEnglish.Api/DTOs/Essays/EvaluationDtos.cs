using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace PracticeEnglish.Api.DTOs.Essays;

public class EvaluateSentenceRequestDto
{
    [Required(ErrorMessage = "Mã câu hỏi không được để trống.")]
    public Guid SentenceId { get; set; }

    [Required(ErrorMessage = "Bản dịch của bạn không được để trống.")]
    public required string UserTranslation { get; set; }
}

public class SentenceEvaluationResultDto
{
    public int SimilarityScore { get; set; }
    public bool IsAcceptable { get; set; }
    public string UserTranslation { get; set; } = string.Empty;
    public string SuggestedAnswer { get; set; } = string.Empty;
    public List<string> AlternativeAnswers { get; set; } = [];
    public EvaluationFeedbackDto Feedback { get; set; } = new();
}

public class EvaluationFeedbackDto
{
    public string Overview { get; set; } = string.Empty;
    public List<string> GrammarErrors { get; set; } = [];
    public List<string> VocabularySuggestions { get; set; } = [];
    public string NaturalRephrase { get; set; } = string.Empty;
    public List<SentenceIssueDto> Issues { get; set; } = [];
}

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

public class SentenceIssueDto
{
    public string OriginalText { get; set; } = string.Empty;
    public string Correction { get; set; } = string.Empty;
    public SentenceIssueType Type { get; set; } = SentenceIssueType.Grammar;
    public string Explanation { get; set; } = string.Empty;
}
