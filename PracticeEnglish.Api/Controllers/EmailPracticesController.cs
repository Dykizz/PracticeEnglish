using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Emails;
using PracticeEnglish.Api.DTOs.Sentences;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/email-practices")]
public class EmailPracticesController(
    IEmailPracticeRepository emailRepository,
    IEmailEvaluationService evaluationService) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<EmailPracticeSummaryDto>>>> GetEmailPractices(
        [FromQuery] EmailPracticeParams queryParams,
        CancellationToken cancellationToken)
    {
        var pagedEmails = await emailRepository.GetEmailPracticesAsync(queryParams, CurrentUserId, cancellationToken);
        return Ok(ApiResponse<PagedResult<EmailPracticeSummaryDto>>.SuccessResult(pagedEmails));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<EmailPracticeDetailDto>>> GetEmailPracticeDetail(
        Guid id,
        CancellationToken cancellationToken)
    {
        var email = await emailRepository.GetEmailPracticeDetailByIdAsync(id, CurrentUserId, cancellationToken);

        if (email == null)
        {
            throw new NotFoundException("Không tìm thấy bài luyện viết email.");
        }

        return Ok(ApiResponse<EmailPracticeDetailDto>.SuccessResult(email));
    }

    [Authorize]
    [HttpPost("{id:guid}/evaluate")]
    public async Task<ActionResult<ApiResponse<SentenceEvaluationResultDto>>> EvaluateSentence(
        Guid id,
        [FromBody] EvaluateSentenceRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await evaluationService.EvaluateSentenceAsync(id, request, CurrentUserId!, cancellationToken);
        return Ok(ApiResponse<SentenceEvaluationResultDto>.SuccessResult(result, "Đánh giá câu viết email thành công."));
    }

    [Authorize]
    [HttpPost("{id:guid}/evaluate-full")]
    public async Task<ActionResult<ApiResponse<WritingEvaluationResultDto>>> EvaluateFullWriting(
        Guid id,
        [FromBody] EvaluateWritingRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await evaluationService.EvaluateFullWritingAsync(id, request, CurrentUserId!, cancellationToken);
        return Ok(ApiResponse<WritingEvaluationResultDto>.SuccessResult(result, "Đánh giá toàn bộ bài viết email thành công."));
    }

    [Authorize]
    [HttpGet("submissions")]
    public async Task<ActionResult<ApiResponse<PagedResult<EmailPracticeSubmissionSummaryDto>>>> GetSubmissions(
        [FromQuery] EmailPracticeSubmissionParams queryParams,
        CancellationToken cancellationToken)
    {
        var result = await emailRepository.GetSubmissionsAsync(CurrentUserId!, queryParams, cancellationToken);
        return Ok(ApiResponse<PagedResult<EmailPracticeSubmissionSummaryDto>>.SuccessResult(result));
    }

    [Authorize]
    [HttpGet("submissions/{id:guid}")]
    public async Task<ActionResult<ApiResponse<EmailPracticeSubmissionDetailDto>>> GetSubmissionDetail(
        Guid id,
        CancellationToken cancellationToken)
    {
        var submission = await emailRepository.GetSubmissionDetailAsync(CurrentUserId!, id, cancellationToken);
        if (submission == null)
        {
            throw new NotFoundException("Không tìm thấy bài nộp viết email.");
        }
        return Ok(ApiResponse<EmailPracticeSubmissionDetailDto>.SuccessResult(submission));
    }
}
