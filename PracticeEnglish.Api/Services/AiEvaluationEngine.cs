using System.Net;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.SemanticKernel;
using Microsoft.SemanticKernel.ChatCompletion;
using PracticeEnglish.Api.Exceptions;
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

            if (string.IsNullOrWhiteSpace(rawJson) && response.Items?.Count > 0)
            {
                var textParts = response.Items.OfType<TextContent>().Select(t => t.Text);
                rawJson = string.Join("\n", textParts).Trim();
            }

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

            var metadataStr = response.Metadata != null ? JsonSerializer.Serialize(response.Metadata) : "null";
            logger.LogWarning("Semantic Kernel trả về phản hồi rỗng cho kiểu dữ liệu {TargetType}. Metadata: {Metadata}, Items count: {ItemsCount}", 
                typeof(T).Name, metadataStr, response.Items?.Count ?? 0);
        }
        catch (Exception ex) when (ex is HttpOperationException { StatusCode: HttpStatusCode.ServiceUnavailable }
                               || ex is HttpRequestException { StatusCode: HttpStatusCode.ServiceUnavailable }
                               || ex.Message.Contains("503")
                               || ex.InnerException?.Message.Contains("503") == true)
        {
            logger.LogWarning(ex, "Máy chủ AI phản hồi mã 503 (Service Unavailable) khi xử lý kiểu dữ liệu {TargetType}.", typeof(T).Name);
            throw new AppException("Máy chủ AI hiện đang quá tải (503 Service Unavailable). Vui lòng thử lại sau giây lát.", HttpStatusCode.BadRequest);
        }
        catch (HttpOperationException ex) when (ex.StatusCode == HttpStatusCode.TooManyRequests || (int?)ex.StatusCode == 429)
        {
            logger.LogWarning(ex, "AI API đạt giới hạn lượt yêu cầu (429 Too Many Requests).");
            throw new AppException("Hệ thống AI đạt giới hạn lượt yêu cầu trong thời gian ngắn (429). Vui lòng đợi vài giây và thử lại.", HttpStatusCode.BadRequest);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (AppException)
        {
            throw;
        }
        catch (HttpOperationException ex)
        {
            logger.LogError(ex, "Semantic Kernel HttpOperationException [{StatusCode}] khi xử lý kiểu {TargetType}. Chi tiết từ AI: {ResponseContent}. Raw content: {RawJson}", 
                ex.StatusCode, typeof(T).Name, ex.ResponseContent, rawJson);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Semantic Kernel gặp lỗi khi xử lý kiểu dữ liệu {TargetType}. Raw content: {RawJson}", typeof(T).Name, rawJson);
        }

        return null;
    }
}
