using System.Net;
using System.Security.Claims;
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
    ICreditService creditService,
    IHttpContextAccessor httpContextAccessor,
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
        CancellationToken cancellationToken = default,
        AiUsageContext? usageContext = null)
        where T : class
    {
        return EvaluateWithMediaAsync<T>(
            systemMessage,
            userPrompt,
            mediaItems: [],
            temperature: temperature,
            cancellationToken: cancellationToken,
            usageContext: usageContext);
    }

    public async Task<T?> EvaluateWithMediaAsync<T>(
        string systemMessage,
        string userPrompt,
        IEnumerable<KernelContent> mediaItems,
        float temperature = 0.2f,
        CancellationToken cancellationToken = default,
        AiUsageContext? usageContext = null)
        where T : class
    {
        var userId = usageContext?.UserId
            ?? httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
        var description = !string.IsNullOrWhiteSpace(usageContext?.Description)
            ? usageContext.Description
            : $"Sử dụng AI ({typeof(T).Name})";

        var reservation = await creditService.ReserveForAiAsync(userId, cancellationToken);
        var finalized = false;

        try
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
                    var deserialized = JsonSerializer.Deserialize<T>(rawJson, JsonOptions);
                    if (deserialized != null)
                    {
                        var (inputTokens, outputTokens) = ExtractTokenUsage(response, systemMessage, userPrompt, rawJson);
                        await creditService.FinalizeAiUsageAsync(
                            reservation,
                            description,
                            inputTokens,
                            outputTokens,
                            cancellationToken);
                        finalized = true;
                        return deserialized;
                    }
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
        finally
        {
            if (!finalized)
            {
                await creditService.ReleaseReserveAsync(reservation, CancellationToken.None);
            }
        }
    }

    private static (int InputTokens, int OutputTokens) ExtractTokenUsage(
        ChatMessageContent response,
        string systemMessage,
        string userPrompt,
        string rawJson)
    {
        if (response.Metadata is { Count: > 0 } metadata)
        {
            // Google Gemini connector metadata keys
            if (TryGetIntMetadata(metadata, "PromptTokenCount", out var promptTokens) ||
                TryGetIntMetadata(metadata, "InputTokenCount", out promptTokens))
            {
                TryGetIntMetadata(metadata, "CandidatesTokenCount", out var outputTokens);
                if (outputTokens == 0)
                    TryGetIntMetadata(metadata, "OutputTokenCount", out outputTokens);

                return (promptTokens, outputTokens);
            }

            // OpenAI connector metadata ("Usage")
            if (metadata.TryGetValue("Usage", out var usageObj) && usageObj is not null)
            {
                var usageType = usageObj.GetType();
                var inProp = usageType.GetProperty("InputTokenCount") ?? usageType.GetProperty("PromptTokens");
                var outProp = usageType.GetProperty("OutputTokenCount") ?? usageType.GetProperty("CompletionTokens");

                if (inProp?.GetValue(usageObj) is int inVal)
                {
                    var outVal = outProp?.GetValue(usageObj) is int o ? o : 0;
                    return (inVal, outVal);
                }
            }
        }

        // Fallback ước lượng theo độ dài ký tự (~4 chars/token) nếu provider không trả Metadata
        var estimatedInput = Math.Max(1, (systemMessage.Length + userPrompt.Length) / 4);
        var estimatedOutput = Math.Max(1, rawJson.Length / 4);
        return (estimatedInput, estimatedOutput);
    }

    private static bool TryGetIntMetadata(IReadOnlyDictionary<string, object?> metadata, string key, out int value)
    {
        value = 0;
        if (!metadata.TryGetValue(key, out var raw) || raw is null)
            return false;

        switch (raw)
        {
            case int i:
                value = i;
                return true;
            case long l:
                value = (int)l;
                return true;
            case JsonElement { ValueKind: JsonValueKind.Number } je when je.TryGetInt32(out var jv):
                value = jv;
                return true;
            default:
                return int.TryParse(raw.ToString(), out value);
        }
    }
}
