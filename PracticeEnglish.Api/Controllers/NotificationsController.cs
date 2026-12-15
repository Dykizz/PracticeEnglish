using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Notifications;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Authorize]
[Route("api/notifications")]
public class NotificationsController(INotificationService notificationService) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<NotificationListResponseDto>>> GetMyNotifications(
        [FromQuery] NotificationQueryDto query,
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await notificationService.GetMyNotificationsAsync(userId, query, cancellationToken);
        return Ok(ApiResponse<NotificationListResponseDto>.SuccessResult(result));
    }

    [HttpGet("unread-count")]
    public async Task<ActionResult<ApiResponse<UnreadCountDto>>> GetUnreadCount(CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var count = await notificationService.GetUnreadCountAsync(userId, cancellationToken);
        return Ok(ApiResponse<UnreadCountDto>.SuccessResult(new UnreadCountDto { UnreadCount = count }));
    }

    [HttpPatch("{id:guid}/read")]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    public async Task<ActionResult<ApiResponse>> MarkAsRead(
        Guid id,
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        await notificationService.MarkAsReadAsync(userId, id, cancellationToken);
        return Ok(ApiResponse.SuccessResult("Đã đánh dấu thông báo là đã đọc."));
    }

    [HttpPost("read-all")]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    public async Task<ActionResult<ApiResponse>> MarkAllAsRead(CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        await notificationService.MarkAllAsReadAsync(userId, cancellationToken);
        return Ok(ApiResponse.SuccessResult("Đã đánh dấu tất cả thông báo là đã đọc."));
    }

    [HttpDelete("{id:guid}")]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    public async Task<ActionResult<ApiResponse>> DeleteNotification(
        Guid id,
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        await notificationService.DeleteMyNotificationAsync(userId, id, cancellationToken);
        return Ok(ApiResponse.SuccessResult("Đã xóa thông báo."));
    }
}
