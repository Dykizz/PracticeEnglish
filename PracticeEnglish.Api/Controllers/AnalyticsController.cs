using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Analytics;
using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/analytics")]
[Authorize]
public partial class AnalyticsController(IAnalyticsService analyticsService) : BaseApiController
{
    [GeneratedRegex("^[a-zA-Z0-9_-]{8,64}$")]
    private static partial Regex GuestIdPattern();

    [HttpPost("heartbeat")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse>> Heartbeat(
        [FromBody] StudyHeartbeatDto dto,
        CancellationToken cancellationToken)
    {
        if (CurrentUserId is { Length: > 0 } userId)
        {
            // Bỏ qua tài khoản Admin để tránh làm nhiễu số liệu học viên
            if (HttpContext.Items.TryGetValue(RateLimitPolicies.SecuritySnapshotItemKey, out var obj)
                && obj is UserSecuritySnapshot snapshot
                && snapshot.Permissions.Contains(AppPermissions.AdminPanel.Access))
            {
                return Ok(ApiResponse.SuccessResult("Admin session ignored."));
            }

            await analyticsService.RecordStudyHeartbeatAsync(userId, dto, cancellationToken);
            return Ok(ApiResponse.SuccessResult("Heartbeat recorded."));
        }

        var guestId = dto.GuestId?.Trim();
        if (string.IsNullOrEmpty(guestId) || !GuestIdPattern().IsMatch(guestId))
        {
            return BadRequest(ApiResponse.FailureResult("Invalid guest identifier."));
        }

        await analyticsService.RecordGuestStudyHeartbeatAsync(guestId, dto, cancellationToken);
        return Ok(ApiResponse.SuccessResult("Guest heartbeat recorded."));
    }
}
