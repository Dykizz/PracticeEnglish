using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Analytics;
using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/analytics")]
[Authorize]
public class AnalyticsController(IAnalyticsService analyticsService) : BaseApiController
{
    [HttpPost("heartbeat")]
    public async Task<ActionResult<ApiResponse>> Heartbeat(
        [FromBody] StudyHeartbeatDto dto,
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();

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
}
