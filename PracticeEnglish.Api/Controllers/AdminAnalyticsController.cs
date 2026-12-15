using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Analytics;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/admin/analytics")]
public class AdminAnalyticsController(IAnalyticsService analyticsService) : BaseApiController
{
    [HttpGet("overview")]
    [HasPermission(AppPermissions.AdminPanel.DashboardView)]
    public async Task<ActionResult<ApiResponse<AdminAnalyticsOverviewDto>>> GetOverview(
        [FromQuery] int days = 7,
        [FromQuery] DateOnly? from = null,
        [FromQuery] DateOnly? to = null,
        [FromQuery] int tzOffset = 420,
        CancellationToken cancellationToken = default)
    {
        var result = await analyticsService.GetAdminOverviewAsync(
            days,
            from,
            to,
            tzOffset,
            excludeUserId: CurrentUserId,
            cancellationToken: cancellationToken);
        return Ok(ApiResponse<AdminAnalyticsOverviewDto>.SuccessResult(result));
    }
}
