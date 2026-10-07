using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.SemanticKernel;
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

    public Task<T?> EvaluateAsync<T>(
        string systemMessage,
        string userPrompt,
        float temperature = 0.2f,
        CancellationToken cancellationToken = default)
        where T : class
    {
        return EvaluateWithMediaAsync<T>(
            systemMessage,
            userPrompt,
            mediaItems: [],
            temperature: temperature,
            cancellationToken: cancellationToken);
    }

    public async Task<T?> EvaluateWithMediaAsync<T>(
        string systemMessage,
        string userPrompt,
        IEnumerable<KernelContent> mediaItems,
        float temperature = 0.2f,
        CancellationToken cancellationToken = default)
        where T : class
    {
        var chatHistory = new ChatHistory();
        if (!string.IsNullOrWhiteSpace(systemMessage))
        {
            chatHistory.AddSystemMessage(systemMessage);
        }

        var messageItems = new ChatMessageContentItemCollection
        {
            new TextContent(userPrompt)
        };

        foreach (var item in mediaItems)
        {
            messageItems.Add(item);
        }

        chatHistory.AddUserMessage(messageItems);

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
                rawJson = rawJson[7..];
            }
            else if (rawJson.StartsWith("```"))
            {
                rawJson = rawJson[3..];
            }

            if (rawJson.EndsWith("```"))
            {
                rawJson = rawJson[..^3];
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
