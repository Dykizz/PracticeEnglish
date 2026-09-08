using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Pictures;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/picture-practice-sets")]
public class PicturePracticeSetsController(
    IPicturePracticeRepository practiceRepository,
    IPictureEvaluationService evaluationService) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<PicturePracticeSetSummaryDto>>>> GetPracticeSets(
        [FromQuery] PictureSetParams setParams)
    {
        var pagedSets = await practiceRepository.GetPracticeSetsAsync(setParams, CurrentUserId);
        return Ok(ApiResponse<PagedResult<PicturePracticeSetSummaryDto>>.SuccessResult(pagedSets));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<PicturePracticeSetDetailDto>>> GetPracticeSetDetail(Guid id)
    {
        var set = await practiceRepository.GetPracticeSetDetailByIdAsync(id, CurrentUserId);

        if (set == null)
        {
            throw new NotFoundException("Không tìm thấy bộ đề luyện tập.");
        }

        return Ok(ApiResponse<PicturePracticeSetDetailDto>.SuccessResult(set));
    }

    [Authorize]
    [HttpPost("{id:guid}/evaluate")]
    public async Task<ActionResult<ApiResponse<PictureSentenceEvaluationResultDto>>> EvaluateSentence(
        Guid id,
        [FromBody] EvaluatePictureSentenceRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await evaluationService.EvaluateSentenceAsync(id, request, CurrentUserId!, cancellationToken);
        return Ok(ApiResponse<PictureSentenceEvaluationResultDto>.SuccessResult(result, "Đánh giá câu miêu tả tranh thành công."));
    }
}
