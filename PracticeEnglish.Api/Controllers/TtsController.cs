using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Tts;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Authorize]
[EnableRateLimiting(RateLimitPolicies.TtsSynthesis)]
public class TtsController(
    IKokoroTtsService ttsService,
    ILogger<TtsController> logger) : BaseApiController
{
    private const string WavFormat = "wav";
    private const string OpusFormat = "opus";
    private const string WavContentType = "audio/wav";
    private const string OpusContentType = "audio/ogg";

    [HttpPost("synthesize")]
    public Task<IActionResult> SynthesizePost(
        [FromBody] SynthesizeSpeechRequestDto request,
        CancellationToken cancellationToken)
    {
        return SynthesizeAudioFileAsync(request.Text, request.Speed, request.Format, cancellationToken);
    }

    [HttpGet("synthesize")]
    public Task<IActionResult> SynthesizeGet(
        [FromQuery] string text,
        [FromQuery] float speed = 1.0f,
        [FromQuery] string format = OpusFormat,
        CancellationToken cancellationToken = default)
    {
        return SynthesizeAudioFileAsync(text, speed, format, cancellationToken);
    }

    private async Task<IActionResult> SynthesizeAudioFileAsync(
        string? text,
        float speed,
        string? format,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return BadRequest(ApiResponse<string>.FailureResult("Vui lòng cung cấp nội dung văn bản cần đọc."));
        }

        try
        {
            float normalizedSpeed = speed <= 0 ? 1.0f : speed;
            var isWav = string.Equals(format, WavFormat, StringComparison.OrdinalIgnoreCase);
            var targetFormat = isWav ? WavFormat : OpusFormat;
            var contentType = isWav ? WavContentType : OpusContentType;

            byte[] audioBytes = await ttsService.SynthesizeSpeechAsync(
                text,
                speed: normalizedSpeed,
                format: targetFormat,
                cancellationToken: cancellationToken);

            return File(audioBytes, contentType, enableRangeProcessing: true);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Lỗi khi tạo giọng nói cho văn bản: {Text}", text);
            return StatusCode(500, ApiResponse<string>.FailureResult($"Không thể tạo giọng nói: {ex.Message}"));
        }
    }
}

