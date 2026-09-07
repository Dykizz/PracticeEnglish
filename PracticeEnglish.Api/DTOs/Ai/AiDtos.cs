namespace PracticeEnglish.Api.DTOs.Ai;

public class AiRequestOptions
{
    public float Temperature { get; set; } = 0.2f;
    public int MaxOutputTokens { get; set; } = 1024;
    public string SystemInstruction { get; set; } = string.Empty;
}

public class SentenceEvaluationAiResponse
{
    public int SimilarityScore { get; set; } // 0 - 100
    public bool IsAcceptable { get; set; }
    public string SuggestedAnswer { get; set; } = string.Empty;
    public List<string> AlternativeAnswers { get; set; } = [];
    public AiFeedbackDetail Feedback { get; set; } = new();
}

public class AiFeedbackDetail
{
    public string Overview { get; set; } = string.Empty;
    public List<string> GrammarErrors { get; set; } = [];
    public List<string> VocabularySuggestions { get; set; } = [];
    public string NaturalRephrase { get; set; } = string.Empty;
}
