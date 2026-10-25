using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using PracticeEnglish.Api.DTOs.Speaking;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class CloudflareWhisperService(
    HttpClient httpClient,
    ILogger<CloudflareWhisperService> logger) : ICloudflareWhisperService
{
    private sealed record CloudflareAiResponse(
        [property: JsonPropertyName("result")] CloudflareWhisperResult? Result);

    private sealed record CloudflareWhisperResult(
        [property: JsonPropertyName("text")] string? Text,
        [property: JsonPropertyName("word_count")] int WordCount);

    public async Task<SpeechTranscriptionResultDto> TranscribeAudioAsync(
        Stream audioStream,
        CancellationToken cancellationToken = default)
    {
        if (audioStream == null)
        {
            return new SpeechTranscriptionResultDto { Provider = "cloudflare" };
        }

        using var memoryStream = new MemoryStream();
        await audioStream.CopyToAsync(memoryStream, cancellationToken);
        if (memoryStream.Length == 0)
        {
            logger.LogWarning("Audio stream rỗng khi yêu cầu gỡ băng Whisper.");
            return new SpeechTranscriptionResultDto { Provider = "cloudflare" };
        }

        var base64Audio = Convert.ToBase64String(memoryStream.GetBuffer(), 0, (int)memoryStream.Length);

        using var response = await httpClient.PostAsJsonAsync(
            "@cf/openai/whisper-large-v3-turbo",
            new { audio = base64Audio },
            cancellationToken);

        if (!response.IsSuccessStatusCode)
        {
            var errorBody = await response.Content.ReadAsStringAsync(cancellationToken);
            logger.LogError("Cloudflare Whisper API lỗi ({Status}): {Body}", response.StatusCode, errorBody);
            throw new AppException($"Cloudflare Whisper API lỗi ({response.StatusCode}): {errorBody}", System.Net.HttpStatusCode.BadGateway);
        }

        var aiResponse = await response.Content.ReadFromJsonAsync<CloudflareAiResponse>(cancellationToken: cancellationToken);
        var text = aiResponse?.Result?.Text?.Trim() ?? string.Empty;
        var wordCount = aiResponse?.Result?.WordCount ?? (string.IsNullOrWhiteSpace(text) ? 0 : text.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length);

        return new SpeechTranscriptionResultDto
        {
            Text = text,
            WordCount = wordCount,
            Provider = "cloudflare"
        };
    }
}
