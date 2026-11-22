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

    [HttpGet("sessions")]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<UserSessionDto>>>> GetSessions(CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var sessions = await accountService.GetSessionsAsync(userId, CurrentSessionId, cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<UserSessionDto>>.SuccessResult(sessions));
    }

    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpDelete("sessions/{sessionId:guid}")]
    public async Task<ActionResult<ApiResponse>> RevokeSession(Guid sessionId, CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        await accountService.RevokeSessionAsync(userId, sessionId, cancellationToken);

        if (CurrentSessionId.HasValue && CurrentSessionId.Value == sessionId)
        {
            Response.Cookies.Delete("refreshToken", new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None
            });
        }

        return Ok(ApiResponse.SuccessResult("Đã đăng xuất thiết bị thành công."));
    }

    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpDelete("sessions/others")]
    public async Task<ActionResult<ApiResponse<int>>> RevokeOtherSessions(CancellationToken cancellationToken)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var revokedCount = await accountService.RevokeOtherSessionsAsync(userId, CurrentSessionId, cancellationToken);
        return Ok(ApiResponse<int>.SuccessResult(revokedCount, $"Đã đăng xuất {revokedCount} thiết bị khác."));
    }
}
