using Microsoft.SemanticKernel;

namespace PracticeEnglish.Api.Interfaces;

public interface IAiEvaluationEngine
{
    Task<T?> EvaluateAsync<T>(
        string systemMessage,
        string userPrompt,
        float temperature = 0.2f,
        CancellationToken cancellationToken = default,
        AiUsageContext? usageContext = null)
        where T : class;

    Task<T?> EvaluateWithMediaAsync<T>(
        string systemMessage,
        string userPrompt,
        IEnumerable<KernelContent> mediaItems,
        float temperature = 0.2f,
        CancellationToken cancellationToken = default,
        AiUsageContext? usageContext = null)
        where T : class;
}
