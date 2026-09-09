using System.Text.Json;
using Microsoft.SemanticKernel.ChatCompletion;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class AiEvaluationEngine(
    IChatCompletionService chatService,
    IAiExecutionSettingsFactory settingsFactory,
    ILogger<AiEvaluationEngine> logger) : IAiEvaluationEngine
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public async Task<T?> EvaluateAsync<T>(
        string systemMessage,
        string userPrompt,
        float temperature = 0.2f,
        CancellationToken cancellationToken = default)
        where T : class
    {
        var chatHistory = new ChatHistory();
        if (!string.IsNullOrWhiteSpace(systemMessage))
        {
            chatHistory.AddSystemMessage(systemMessage);
        }
        chatHistory.AddUserMessage(userPrompt);

        var executionSettings = settingsFactory.CreateSettings(typeof(T), temperature);

        try
        {
            var response = await chatService.GetChatMessageContentAsync(
                chatHistory,
                executionSettings: executionSettings,
                cancellationToken: cancellationToken);

            var rawJson = response.Content?.Trim() ?? string.Empty;

            if (!string.IsNullOrWhiteSpace(rawJson))
            {
                return JsonSerializer.Deserialize<T>(rawJson, JsonOptions);
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Semantic Kernel gặp lỗi khi chấm điểm cho kiểu dữ liệu {TargetType}", typeof(T).Name);
        }

        return null;
    }
}
