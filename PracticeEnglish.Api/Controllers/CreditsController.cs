using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Credits;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Authorize]
[Route("api/credits")]
public class CreditsController(ICreditService creditService) : BaseApiController
{
    [HttpGet("me")]
    public async Task<ActionResult<ApiResponse<UserCreditWalletDto>>> GetMyWallet(CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await creditService.GetMyWalletAsync(userId, cancellationToken);
        return Ok(ApiResponse<UserCreditWalletDto>.SuccessResult(result));
    }

    [HttpGet("me/transactions")]
    public async Task<ActionResult<ApiResponse<PagedResult<CreditTransactionDto>>>> GetMyTransactions(
        [FromQuery] CreditTransactionQueryDto query,
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await creditService.GetMyTransactionsAsync(userId, query, cancellationToken);
        return Ok(ApiResponse<PagedResult<CreditTransactionDto>>.SuccessResult(result));
    }
}
