using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Pictures;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/picture-practice-sets")]
public class PicturePracticeSetsController(
    IPicturePracticeService practiceService,
    IPictureEvaluationService evaluationService,
    IPictureGenerationService generationService) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<PicturePracticeSetSummaryDto>>>> GetPracticeSets(
        [FromQuery] PictureSetParams setParams,
        CancellationToken cancellationToken)
    {
        var pagedSets = await practiceService.GetPracticeSetsAsync(setParams, CurrentUserId, cancellationToken);
        return Ok(ApiResponse<PagedResult<PicturePracticeSetSummaryDto>>.SuccessResult(pagedSets));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<PicturePracticeSetDetailDto>>> GetPracticeSetDetail(
        Guid id,
        CancellationToken cancellationToken)
    {
        var set = await practiceService.GetPracticeSetDetailByIdAsync(id, CurrentUserId, cancellationToken);
        return Ok(ApiResponse<PicturePracticeSetDetailDto>.SuccessResult(set));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.AiHeavy)]
    [HttpPost("{id:guid}/evaluate")]
    public async Task<ActionResult<ApiResponse<PictureSentenceEvaluationResultDto>>> EvaluateSentence(
        Guid id,
        [FromBody] EvaluatePictureSentenceRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await evaluationService.EvaluateSentenceAsync(id, request, CurrentUserId!, cancellationToken);
        return Ok(ApiResponse<PictureSentenceEvaluationResultDto>.SuccessResult(result, "Đánh giá câu miêu tả tranh thành công."));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpPost("{id:guid}/submit")]
    public async Task<ActionResult<ApiResponse<PicturePracticeSubmissionDto>>> SubmitPracticeSet(
        Guid id,
        [FromBody] SubmitPicturePracticeSetRequestDto request,
        CancellationToken cancellationToken)
    {
        var submission = await practiceService.SubmitPracticeSetAsync(CurrentUserId!, id, request, cancellationToken);
        return Ok(ApiResponse<PicturePracticeSubmissionDto>.SuccessResult(submission, "Nộp bài luyện tập miêu tả tranh thành công."));
    }

    [HasPermission(AppPermissions.PicturePractice.Create)]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<PicturePracticeSetDetailDto>>> CreatePracticeSet(
        [FromBody] CreatePicturePracticeSetDto request,
        CancellationToken cancellationToken)
    {
        var set = await practiceService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(
            nameof(GetPracticeSetDetail),
            new { id = set.Id },
            ApiResponse<PicturePracticeSetDetailDto>.SuccessResult(set, "Tạo bộ đề luyện tập tranh thành công."));
    }

    [HasPermission(AppPermissions.PicturePractice.Update)]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<PicturePracticeSetDetailDto>>> UpdatePracticeSet(
        Guid id,
        [FromBody] UpdatePicturePracticeSetDto request,
        CancellationToken cancellationToken)
    {
        var set = await practiceService.UpdateAsync(id, request, cancellationToken);
        return Ok(ApiResponse<PicturePracticeSetDetailDto>.SuccessResult(set, "Cập nhật bộ đề luyện tập tranh thành công."));
    }

    [HasPermission(AppPermissions.PicturePractice.Create)]
    [EnableRateLimiting(RateLimitPolicies.AiHeavy)]
    [HttpPost("generate-sentence")]
    public async Task<ActionResult<ApiResponse<GeneratedPictureSentenceResultDto>>> GenerateSentence(
        [FromBody] GeneratePictureSentenceRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await generationService.GenerateSentenceAsync(request, cancellationToken);
        return Ok(ApiResponse<GeneratedPictureSentenceResultDto>.SuccessResult(result, "AI sinh dữ liệu câu hỏi tranh thành công."));
    }

    [HasPermission(AppPermissions.PicturePractice.Delete)]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse>> DeletePracticeSet(
        Guid id,
        CancellationToken cancellationToken)
    {
        await practiceService.DeleteAsync(id, cancellationToken);
        return Ok(ApiResponse.SuccessResult("Xóa bộ đề luyện tập tranh thành công."));
    }
}
