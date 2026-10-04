using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Emails;
using PracticeEnglish.Api.DTOs.Sentences;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/email-practices")]
public class EmailPracticesController(
    IEmailPracticeService emailPracticeService,
    IEmailEvaluationService evaluationService,
    IEmailGenerationService emailGenerationService) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<EmailPracticeSummaryDto>>>> GetEmailPractices(
        [FromQuery] EmailPracticeParams queryParams,
        CancellationToken cancellationToken)
    {
        var pagedEmails = await emailPracticeService.GetEmailPracticesAsync(queryParams, CurrentUserId, cancellationToken);
        return Ok(ApiResponse<PagedResult<EmailPracticeSummaryDto>>.SuccessResult(pagedEmails));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<EmailPracticeDetailDto>>> GetEmailPracticeDetail(
        Guid id,
        CancellationToken cancellationToken)
    {
        var email = await emailPracticeService.GetEmailPracticeDetailByIdAsync(id, CurrentUserId, cancellationToken);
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
        var result = await emailPracticeService.GetSubmissionsAsync(CurrentUserId!, queryParams, cancellationToken);
        return Ok(ApiResponse<PagedResult<EmailPracticeSubmissionSummaryDto>>.SuccessResult(result));
    }

    [Authorize]
    [HttpGet("submissions/{id:guid}")]
    public async Task<ActionResult<ApiResponse<EmailPracticeSubmissionDetailDto>>> GetSubmissionDetail(
        Guid id,
        CancellationToken cancellationToken)
    {
        var submission = await emailPracticeService.GetSubmissionDetailAsync(CurrentUserId!, id, cancellationToken);
        return Ok(ApiResponse<EmailPracticeSubmissionDetailDto>.SuccessResult(submission));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost("ai-generate")]
    public async Task<ActionResult<ApiResponse<GeneratedEmailResultDto>>> GenerateEmailWithAi(
        [FromBody] GenerateEmailAiRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await emailGenerationService.GenerateEmailAsync(request, cancellationToken);
        return Ok(ApiResponse<GeneratedEmailResultDto>.SuccessResult(result, "Sinh đề luyện viết email bằng AI thành công."));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<EmailPracticeDetailDto>>> CreateEmailPractice([FromBody] CreateEmailPracticeDto request)
    {
        var emailPractice = await emailPracticeService.CreateAsync(request);
        return CreatedAtAction(nameof(GetEmailPracticeDetail), new { id = emailPractice.Id }, ApiResponse<EmailPracticeDetailDto>.SuccessResult(emailPractice, "Tạo bài luyện viết email thành công."));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<EmailPracticeDetailDto>>> UpdateEmailPractice(Guid id, [FromBody] UpdateEmailPracticeDto request)
    {
        var emailPractice = await emailPracticeService.UpdateAsync(id, request);
        return Ok(ApiResponse<EmailPracticeDetailDto>.SuccessResult(emailPractice, "Cập nhật bài luyện viết email thành công."));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse>> DeleteEmailPractice(Guid id)
    {
        await emailPracticeService.DeleteAsync(id);
        return Ok(ApiResponse.SuccessResult("Xóa bài luyện viết email thành công."));
    }
}
