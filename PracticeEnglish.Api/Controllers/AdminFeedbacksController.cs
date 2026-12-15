using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Feedbacks;
using PracticeEnglish.Api.DTOs.Notifications;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/admin/feedbacks")]
public class AdminFeedbacksController(IFeedbackService feedbackService) : BaseApiController
{
    [HttpGet]
    [HasPermission(AppPermissions.Feedbacks.View)]
    public async Task<ActionResult<ApiResponse<AdminFeedbackListResponseDto>>> GetFeedbacks(
        [FromQuery] AdminFeedbackQueryDto query,
        CancellationToken cancellationToken)
    {
        var result = await feedbackService.GetAdminFeedbacksAsync(query, cancellationToken);
        return Ok(ApiResponse<AdminFeedbackListResponseDto>.SuccessResult(result));
    }

    [HttpGet("unread-count")]
    [HasPermission(AppPermissions.Feedbacks.View)]
    public async Task<ActionResult<ApiResponse<UnreadCountDto>>> GetUnreadCount(CancellationToken cancellationToken)
    {
        var count = await feedbackService.GetAdminUnreadCountAsync(cancellationToken);
        return Ok(ApiResponse<UnreadCountDto>.SuccessResult(new UnreadCountDto { UnreadCount = count }));
    }

    [HttpGet("{id:guid}")]
    [HasPermission(AppPermissions.Feedbacks.View)]
    public async Task<ActionResult<ApiResponse<AdminFeedbackDetailDto>>> GetFeedbackDetail(
        Guid id,
        CancellationToken cancellationToken)
    {
        var result = await feedbackService.GetAdminFeedbackDetailAsync(id, cancellationToken);
        return Ok(ApiResponse<AdminFeedbackDetailDto>.SuccessResult(result));
    }

    [HttpGet("{id:guid}/messages")]
    [HasPermission(AppPermissions.Feedbacks.View)]
    public async Task<ActionResult<ApiResponse<FeedbackMessagePageDto>>> GetFeedbackMessages(
        Guid id,
        [FromQuery] Guid? beforeId,
        [FromQuery] int take = 10,
        CancellationToken cancellationToken = default)
    {
        var result = await feedbackService.GetAdminFeedbackMessagesAsync(id, beforeId, take, cancellationToken);
        return Ok(ApiResponse<FeedbackMessagePageDto>.SuccessResult(result));
    }

    [HttpPatch("{id:guid}/status")]
    [HasPermission(AppPermissions.Feedbacks.Manage)]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    public async Task<ActionResult<ApiResponse<AdminFeedbackDetailDto>>> UpdateFeedbackStatus(
        Guid id,
        [FromBody] UpdateFeedbackStatusDto dto,
        CancellationToken cancellationToken)
    {
        var adminId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await feedbackService.UpdateAdminFeedbackStatusAsync(id, adminId, dto, cancellationToken);
        return Ok(ApiResponse<AdminFeedbackDetailDto>.SuccessResult(result, "Cập nhật trạng thái góp ý thành công."));
    }

    [HttpPost("{id:guid}/messages")]
    [HasPermission(AppPermissions.Feedbacks.Manage)]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(12 * 1024 * 1024)]
    public async Task<ActionResult<ApiResponse<AdminFeedbackDetailDto>>> AddAdminMessage(
        Guid id,
        [FromForm] CreateAdminFeedbackMessageFormDto dto,
        CancellationToken cancellationToken)
    {
        var adminId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await feedbackService.AddAdminMessageAsync(id, adminId, dto, cancellationToken);
        return StatusCode(201, ApiResponse<AdminFeedbackDetailDto>.SuccessResult(result, "Đã gửi phản hồi tới người dùng."));
    }

    [HttpDelete("{id:guid}")]
    [HasPermission(AppPermissions.Feedbacks.Delete)]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    public async Task<ActionResult<ApiResponse>> DeleteFeedback(
        Guid id,
        CancellationToken cancellationToken)
    {
        await feedbackService.DeleteAdminFeedbackAsync(id, cancellationToken);
        return Ok(ApiResponse.SuccessResult("Xóa góp ý thành công."));
    }
}
