using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Account;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Authorize]
[Route("api/account")]
public class AccountController(IAccountService accountService) : BaseApiController
{
    [HttpGet("me")]
    public async Task<ActionResult<ApiResponse<AccountProfileDto>>> GetMe(CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var profile = await accountService.GetProfileAsync(userId, cancellationToken);
        return Ok(ApiResponse<AccountProfileDto>.SuccessResult(profile));
    }

    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpPatch("me")]
    public async Task<ActionResult<ApiResponse<AccountProfileDto>>> UpdateMe(
        [FromBody] UpdateAccountProfileDto dto,
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var profile = await accountService.UpdateProfileAsync(userId, dto, cancellationToken);
        return Ok(ApiResponse<AccountProfileDto>.SuccessResult(profile, "Cập nhật thông tin tài khoản thành công."));
    }
}
