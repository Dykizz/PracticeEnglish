using System.Net.Http.Json;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public sealed class NoopOpsNotifier : IOpsNotifier
{
    public Task NotifyStartupAsync(string environmentName, CancellationToken ct = default) => Task.CompletedTask;
    public Task NotifyErrorAsync(string method, string path, Exception exception, CancellationToken ct = default) => Task.CompletedTask;
}

public sealed class TelegramOpsNotifier(
    HttpClient httpClient,
    IOptions<OpsAlertSettings> options,
    IMemoryCache memoryCache,
    ILogger<TelegramOpsNotifier> logger) : IOpsNotifier
{
    private const int MaxMessageLength = 3500;

    public Task NotifyStartupAsync(string environmentName, CancellationToken ct = default)
    {
        var text = $"🚀 PracticeEnglish API started ({environmentName}) at {DateTimeOffset.UtcNow:yyyy-MM-dd HH:mm:ss} UTC";
        return SendSafeAsync(text, ct);
    }

    public Task NotifyErrorAsync(string method, string path, Exception exception, CancellationToken ct = default)
    {
        var throttleMinutes = Math.Max(1, options.Value.ErrorThrottleMinutes);
        var cacheKey = $"ops_alert:{exception.GetType().FullName}:{method}:{path}";

        if (memoryCache.TryGetValue(cacheKey, out _))
        {
            return Task.CompletedTask;
        }

        memoryCache.Set(cacheKey, true, TimeSpan.FromMinutes(throttleMinutes));

        var raw = $"🔥 Unhandled 500: {method} {path}\n{exception.GetType().Name}: {exception.Message}";
        var text = raw.Length > MaxMessageLength ? raw[..MaxMessageLength] + "..." : raw;
        return SendSafeAsync(text, ct);
    }

    private async Task SendSafeAsync(string text, CancellationToken ct)
    {
        var token = options.Value.TelegramBotToken?.Trim();
        var chatId = options.Value.TelegramChatId?.Trim();
        if (string.IsNullOrWhiteSpace(token) || string.IsNullOrWhiteSpace(chatId))
        {
            return;
        }

        try
        {
            var url = $"https://api.telegram.org/bot{token}/sendMessage";
            using var response = await httpClient.PostAsJsonAsync(url, new { chat_id = chatId, text }, ct);
            if (!response.IsSuccessStatusCode)
            {
                logger.LogWarning("Telegram ops alert returned HTTP {StatusCode}.", (int)response.StatusCode);
            }
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed to send Telegram ops alert.");
        }
    }
}
