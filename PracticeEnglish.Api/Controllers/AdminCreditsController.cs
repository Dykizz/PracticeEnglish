using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Credits;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/admin/credits")]
public class AdminCreditsController(ICreditService creditService) : BaseApiController
{
    [HttpGet("settings")]
    [HasPermission(AppPermissions.AiCredits.View)]
    public async Task<ActionResult<ApiResponse<AiCreditSettingDto>>> GetSettings(CancellationToken cancellationToken)
    {
        var result = await creditService.GetSettingsDtoAsync(cancellationToken);
        return Ok(ApiResponse<AiCreditSettingDto>.SuccessResult(result));
    }

    [HttpPut("settings")]
    [HasPermission(AppPermissions.AiCredits.UpdateSettings)]
    public async Task<ActionResult<ApiResponse<AiCreditSettingDto>>> UpdateSettings(
        [FromBody] UpdateAiCreditSettingRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await creditService.UpdateSettingsAsync(request, cancellationToken);
        return Ok(ApiResponse<AiCreditSettingDto>.SuccessResult(result, "Cập nhật cấu hình AI Credit thành công."));
    }

    [HttpGet("wallets")]
    [HasPermission(AppPermissions.AiCredits.View)]
    public async Task<ActionResult<ApiResponse<PagedResult<AdminUserWalletDto>>>> GetWallets(
        [FromQuery] AdminWalletQueryDto query,
        CancellationToken cancellationToken)
    {
        var result = await creditService.GetAdminWalletsAsync(query, cancellationToken);
        return Ok(ApiResponse<PagedResult<AdminUserWalletDto>>.SuccessResult(result));
    }

    [HttpPost("adjust")]
    [HasPermission(AppPermissions.AiCredits.Adjust)]
    public async Task<ActionResult<ApiResponse<AdminUserWalletDto>>> AdjustUserCredit(
        [FromBody] AdjustUserCreditRequestDto request,
        CancellationToken cancellationToken)
    {
        var actorId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await creditService.AdjustUserCreditAsync(actorId, request, cancellationToken);
        return Ok(ApiResponse<AdminUserWalletDto>.SuccessResult(result, "Điều chỉnh AI Credit thành công."));
    }

    [HttpGet("transactions")]
    [HasPermission(AppPermissions.AiCredits.View)]
    public async Task<ActionResult<ApiResponse<PagedResult<CreditTransactionDto>>>> GetTransactions(
        [FromQuery] CreditTransactionQueryDto query,
        CancellationToken cancellationToken)
    {
        var result = await creditService.GetAdminTransactionsAsync(query, cancellationToken);
        return Ok(ApiResponse<PagedResult<CreditTransactionDto>>.SuccessResult(result));
    }

    [HttpGet("stats")]
    [HasPermission(AppPermissions.AiCredits.View)]
    public async Task<ActionResult<ApiResponse<AdminCreditStatsDto>>> GetStats(
        [FromQuery] AdminCreditStatsQueryDto query,
        CancellationToken cancellationToken)
    {
        var result = await creditService.GetAdminStatsAsync(query, cancellationToken);
        return Ok(ApiResponse<AdminCreditStatsDto>.SuccessResult(result));
    }
}
