using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Essays;
using PracticeEnglish.Api.DTOs.Sentences;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

public class EssaysController(
    IEssayService essayService,
    IEssayEvaluationService evaluationService,
    IEssayGenerationService essayGenerationService) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<EssaySummaryDto>>>> GetEssays(
        [FromQuery] EssayParams essayParams)
    {
        var pagedEssays = await essayService.GetEssaysAsync(essayParams, CurrentUserId);
        return Ok(ApiResponse<PagedResult<EssaySummaryDto>>.SuccessResult(pagedEssays));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<EssayDetailDto>>> GetEssayDetail(Guid id)
    {
        var essay = await essayService.GetEssayDetailByIdAsync(id, CurrentUserId);
        return Ok(ApiResponse<EssayDetailDto>.SuccessResult(essay));
    }

    [Authorize]
    [HttpPost("{id:guid}/evaluate")]
    public async Task<ActionResult<ApiResponse<SentenceEvaluationResultDto>>> EvaluateSentence(
        Guid id,
        [FromBody] EvaluateSentenceRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await evaluationService.EvaluateSentenceAsync(id, request, CurrentUserId!, cancellationToken);
        return Ok(ApiResponse<SentenceEvaluationResultDto>.SuccessResult(result, "Đánh giá câu thành công."));
    }

    [Authorize]
    [HttpPost("{id:guid}/evaluate-full")]
    public async Task<ActionResult<ApiResponse<WritingEvaluationResultDto>>> EvaluateFullWriting(
        Guid id,
        [FromBody] EvaluateWritingRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await evaluationService.EvaluateFullWritingAsync(id, request, CurrentUserId!, cancellationToken);
        return Ok(ApiResponse<WritingEvaluationResultDto>.SuccessResult(result, "Đánh giá toàn bộ bài luận thành công."));
    }

    [Authorize]
    [HttpGet("submissions")]
    public async Task<ActionResult<ApiResponse<PagedResult<EssaySubmissionSummaryDto>>>> GetSubmissions(
        [FromQuery] EssaySubmissionParams queryParams,
        CancellationToken cancellationToken)
    {
        var result = await essayService.GetSubmissionsAsync(CurrentUserId!, queryParams, cancellationToken);
        return Ok(ApiResponse<PagedResult<EssaySubmissionSummaryDto>>.SuccessResult(result));
    }

    [Authorize]
    [HttpGet("submissions/{id:guid}")]
    public async Task<ActionResult<ApiResponse<EssaySubmissionDetailDto>>> GetSubmissionDetail(
        Guid id,
        CancellationToken cancellationToken)
    {
        var submission = await essayService.GetSubmissionDetailAsync(CurrentUserId!, id, cancellationToken);
        return Ok(ApiResponse<EssaySubmissionDetailDto>.SuccessResult(submission));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost("ai-generate")]
    public async Task<ActionResult<ApiResponse<GeneratedEssayResultDto>>> GenerateEssayWithAi(
        [FromBody] GenerateEssayAiRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await essayGenerationService.GenerateEssayAsync(request, cancellationToken);
        return Ok(ApiResponse<GeneratedEssayResultDto>.SuccessResult(result, "Sinh nội dung bài luận bằng AI thành công."));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<EssayDetailDto>>> CreateEssay([FromBody] CreateEssayDto request)
    {
        var essay = await essayService.CreateAsync(request);
        return CreatedAtAction(nameof(GetEssayDetail), new { id = essay.Id }, ApiResponse<EssayDetailDto>.SuccessResult(essay, "Tạo bài luận thành công."));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<EssayDetailDto>>> UpdateEssay(Guid id, [FromBody] UpdateEssayDto request)
    {
        var essay = await essayService.UpdateAsync(id, request);
        return Ok(ApiResponse<EssayDetailDto>.SuccessResult(essay, "Cập nhật bài luận thành công."));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse>> DeleteEssay(Guid id)
    {
        await essayService.DeleteAsync(id);
        return Ok(ApiResponse.SuccessResult("Xóa bài luận thành công."));
    }
}
