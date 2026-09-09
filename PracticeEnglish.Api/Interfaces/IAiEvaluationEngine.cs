namespace PracticeEnglish.Api.Interfaces;

public interface IAiEvaluationEngine
{
    Task<T?> EvaluateAsync<T>(
        string systemMessage,
        string userPrompt,
        float temperature = 0.2f,
        CancellationToken cancellationToken = default)
        where T : class;
}
