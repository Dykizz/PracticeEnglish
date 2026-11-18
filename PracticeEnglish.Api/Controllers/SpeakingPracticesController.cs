using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Speaking;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/speaking-practice")]
public class SpeakingPracticesController(
    ISpeakingPracticeGenerationService generationService,
    ISpeakingPracticeEvaluationService evaluationService,
    ISpeakingPracticeService practiceService,
    ICloudflareWhisperService whisperService) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<SpeakingPracticeDetailDto>>>> GetSpeakingSets(
        [FromQuery] SpeakingSetParams queryParams,
        CancellationToken cancellationToken)
    {
        var result = await practiceService.GetAllAsync(queryParams, cancellationToken);
        return Ok(ApiResponse<PagedResult<SpeakingPracticeDetailDto>>.SuccessResult(result));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<SpeakingPracticeDetailDto>>> GetSpeakingSetDetail(
        Guid id,
        CancellationToken cancellationToken)
    {
        var set = await practiceService.GetByIdAsync(id, cancellationToken);
        return Ok(ApiResponse<SpeakingPracticeDetailDto>.SuccessResult(set));
    }

    [HasPermission(AppPermissions.SpeakingPractice.Create)]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<SpeakingPracticeDetailDto>>> CreateSpeakingSet(
        [FromBody] CreateSpeakingPracticeRequestDto request,
        CancellationToken cancellationToken)
    {
        var set = await practiceService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(
            nameof(GetSpeakingSetDetail),
            new { id = set.Id },
            ApiResponse<SpeakingPracticeDetailDto>.SuccessResult(set, "Tạo bài luyện nói mới thành công."));
    }

    [HasPermission(AppPermissions.SpeakingPractice.Update)]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<SpeakingPracticeDetailDto>>> UpdateSpeakingSet(
        Guid id,
        [FromBody] UpdateSpeakingPracticeRequestDto request,
        CancellationToken cancellationToken)
    {
        var set = await practiceService.UpdateAsync(id, request, cancellationToken);
        return Ok(ApiResponse<SpeakingPracticeDetailDto>.SuccessResult(set, "Cập nhật bài luyện nói thành công."));
    }

    [HasPermission(AppPermissions.SpeakingPractice.Delete)]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse>> DeleteSpeakingSet(
        Guid id,
        CancellationToken cancellationToken)
    {
        await practiceService.DeleteAsync(id, cancellationToken);
        return Ok(ApiResponse.SuccessResult("Xóa bài luyện nói thành công."));
    }

    [HasPermission(AppPermissions.SpeakingPractice.Create)]
    [EnableRateLimiting(RateLimitPolicies.AiHeavy)]
    [HttpPost("generate-suggestion")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<ApiResponse<GeneratedSpeakingPracticeResultDto>>> GenerateSuggestion(
        [FromForm] GenerateSpeakingPracticeSuggestionRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await generationService.GenerateSuggestionAsync(request, cancellationToken);
        return Ok(ApiResponse<GeneratedSpeakingPracticeResultDto>.SuccessResult(
            result,
            "AI đã gợi ý thành công toàn bộ thông tin cơ bản, brainstorm và bài mẫu 5 câu."));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.AiHeavy)]
    [HttpPost("evaluate-steps")]
    public async Task<ActionResult<ApiResponse<SpeakingStepsEvaluationResultDto>>> EvaluateSteps(
        [FromBody] EvaluateSpeakingStepsRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await evaluationService.EvaluateStepsAsync(request, cancellationToken);
        return Ok(ApiResponse<SpeakingStepsEvaluationResultDto>.SuccessResult(
            result,
            "AI đã hoàn thành đánh giá và chấm điểm sườn 5 bước của bạn."));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.AiHeavy)]
    [HttpPost("transcribe")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<ApiResponse<SpeechTranscriptionResultDto>>> Transcribe(
        IFormFile audioFile,
        CancellationToken cancellationToken)
    {
        if (audioFile == null || audioFile.Length == 0)
        {
            return BadRequest(ApiResponse<SpeechTranscriptionResultDto>.FailureResult(
                "Vui lòng cung cấp file ghi âm để gỡ băng."));
        }

        using var stream = audioFile.OpenReadStream();
        var result = await whisperService.TranscribeAudioAsync(stream, cancellationToken);

        return Ok(ApiResponse<SpeechTranscriptionResultDto>.SuccessResult(
            result,
            "Gỡ băng bằng Whisper Cloud thành công."));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.AiHeavy)]
    [HttpPost("evaluate-speech")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<ApiResponse<SpeakingStepsEvaluationResultDto>>> EvaluateSpeech(
        [FromForm] EvaluateSpeakingSpeechFormRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await evaluationService.EvaluateSpeechAsync(request, cancellationToken);
        return Ok(ApiResponse<SpeakingStepsEvaluationResultDto>.SuccessResult(
            result,
            "AI đã hoàn thành đánh giá và chấm điểm bài nói của bạn."));
    }
}
