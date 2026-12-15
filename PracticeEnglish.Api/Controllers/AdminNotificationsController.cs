using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Notifications;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/admin/notifications")]
public class AdminNotificationsController(INotificationService notificationService) : BaseApiController
{
    [HttpGet]
    [HasPermission(AppPermissions.Notifications.View)]
    public async Task<ActionResult<ApiResponse<PagedResult<AdminNotificationItemDto>>>> GetNotifications(
        [FromQuery] AdminNotificationQueryDto query,
        CancellationToken cancellationToken)
    {
        var result = await notificationService.GetAdminNotificationsAsync(query, cancellationToken);
        return Ok(ApiResponse<PagedResult<AdminNotificationItemDto>>.SuccessResult(result));
    }

    [HttpPost]
    [HasPermission(AppPermissions.Notifications.Send)]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    public async Task<ActionResult<ApiResponse<AdminNotificationBatchResultDto>>> CreateNotification(
        [FromBody] CreateAdminNotificationDto dto,
        CancellationToken cancellationToken)
    {
        var adminId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await notificationService.CreateAdminNotificationAsync(adminId, dto, cancellationToken);
        var message = result.IsBroadcast
            ? "Đã phát thông báo tới toàn bộ người dùng."
            : $"Đã gửi thông báo tới {result.RecipientCount} người dùng.";

        return StatusCode(201, ApiResponse<AdminNotificationBatchResultDto>.SuccessResult(result, message));
    }

    [HttpDelete("{id:guid}")]
    [HasPermission(AppPermissions.Notifications.Delete)]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    public async Task<ActionResult<ApiResponse>> DeleteNotification(
        Guid id,
        CancellationToken cancellationToken)
    {
        await notificationService.DeleteAdminNotificationAsync(id, cancellationToken);
        return Ok(ApiResponse.SuccessResult("Đã xóa thông báo."));
    }
}
