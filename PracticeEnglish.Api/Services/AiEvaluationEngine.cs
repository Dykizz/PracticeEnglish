using System.Text.Json;
using System.Text.Json.Serialization;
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
        PropertyNameCaseInsensitive = true,
        Converters = { new JsonStringEnumConverter() }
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

        string rawJson = string.Empty;
        try
        {
            var response = await chatService.GetChatMessageContentAsync(
                chatHistory,
                executionSettings: executionSettings,
                cancellationToken: cancellationToken);

            rawJson = response.Content?.Trim() ?? string.Empty;

            if (rawJson.StartsWith("```json", StringComparison.OrdinalIgnoreCase))
            {
                rawJson = rawJson.Substring(7);
            }
            else if (rawJson.StartsWith("```"))
            {
                rawJson = rawJson.Substring(3);
            }

            if (rawJson.EndsWith("```"))
            {
                rawJson = rawJson.Substring(0, rawJson.Length - 3);
            }

            rawJson = rawJson.Trim();

            if (!string.IsNullOrWhiteSpace(rawJson))
            {
                return JsonSerializer.Deserialize<T>(rawJson, JsonOptions);
            }

            logger.LogWarning("Semantic Kernel trả về phản hồi rỗng cho kiểu dữ liệu {TargetType}", typeof(T).Name);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Semantic Kernel gặp lỗi khi xử lý kiểu dữ liệu {TargetType}. Raw content: {RawJson}", typeof(T).Name, rawJson);
        }

        return null;
    }
}
