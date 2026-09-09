using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Essays;
using PracticeEnglish.Api.DTOs.Sentences;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

public class EssaysController(
    IEssayRepository essayRepository,
    IEssayEvaluationService evaluationService) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<EssaySummaryDto>>>> GetEssays(
        [FromQuery] EssayParams essayParams)
    {
        var pagedEssays = await essayRepository.GetEssaysAsync(essayParams, CurrentUserId);
        return Ok(ApiResponse<PagedResult<EssaySummaryDto>>.SuccessResult(pagedEssays));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<EssayDetailDto>>> GetEssayDetail(Guid id)
    {
        var essay = await essayRepository.GetEssayDetailByIdAsync(id, CurrentUserId);

        if (essay == null)
        {
            throw new NotFoundException("Không tìm thấy bài viết.");
        }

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
}
