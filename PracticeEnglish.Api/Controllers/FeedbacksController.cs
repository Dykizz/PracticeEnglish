using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Feedbacks;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/feedbacks")]
public class FeedbacksController(IFeedbackService feedbackService) : BaseApiController
{
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.FeedbackSubmit)]
    [HttpPost]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(12 * 1024 * 1024)]
    public async Task<ActionResult<ApiResponse<FeedbackSubmitResultDto>>> SubmitFeedback(
        [FromForm] CreateFeedbackFormDto dto,
        CancellationToken cancellationToken)
    {
        var userAgent = Request.Headers.UserAgent.FirstOrDefault();
        var result = await feedbackService.SubmitFeedbackAsync(CurrentUserId, dto, userAgent, cancellationToken);
        return StatusCode(201, ApiResponse<FeedbackSubmitResultDto>.SuccessResult(result, "Cảm ơn bạn đã gửi góp ý!"));
    }

    [Authorize]
    [HttpGet("mine")]
    public async Task<ActionResult<ApiResponse<MyFeedbackListResponseDto>>> GetMyFeedbacks(
        [FromQuery] MyFeedbackQueryDto query,
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await feedbackService.GetMyFeedbacksAsync(userId, query, cancellationToken);
        return Ok(ApiResponse<MyFeedbackListResponseDto>.SuccessResult(result));
    }

    [Authorize]
    [HttpGet("mine/{id:guid}")]
    public async Task<ActionResult<ApiResponse<MyFeedbackDetailDto>>> GetMyFeedbackDetail(
        Guid id,
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await feedbackService.GetMyFeedbackDetailAsync(userId, id, cancellationToken);
        return Ok(ApiResponse<MyFeedbackDetailDto>.SuccessResult(result));
    }

    [Authorize]
    [HttpGet("mine/{id:guid}/messages")]
    public async Task<ActionResult<ApiResponse<FeedbackMessagePageDto>>> GetMyFeedbackMessages(
        Guid id,
        [FromQuery] Guid? beforeId,
        [FromQuery] int take = 10,
        CancellationToken cancellationToken = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await feedbackService.GetMyFeedbackMessagesAsync(userId, id, beforeId, take, cancellationToken);
        return Ok(ApiResponse<FeedbackMessagePageDto>.SuccessResult(result));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpPost("{id:guid}/messages")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(12 * 1024 * 1024)]
    public async Task<ActionResult<ApiResponse<FeedbackMessageDto>>> AddUserMessage(
        Guid id,
        [FromForm] CreateFeedbackMessageFormDto dto,
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await feedbackService.AddUserMessageAsync(userId, id, dto, cancellationToken);
        return StatusCode(201, ApiResponse<FeedbackMessageDto>.SuccessResult(result, "Đã gửi phản hồi."));
    }
}
