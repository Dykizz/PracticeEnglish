using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs;
using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

public class AuthController(
    IAuthService authService) : BaseApiController
{
    private SessionClientInfo ExtractClientInfo()
    {
        var userAgent = Request.Headers.UserAgent.ToString();
        var forwardedFor = Request.Headers["X-Forwarded-For"].FirstOrDefault();
        var ipAddress = !string.IsNullOrWhiteSpace(forwardedFor)
            ? forwardedFor.Split(',')[0].Trim()
            : HttpContext.Connection.RemoteIpAddress?.ToString();

        return new SessionClientInfo(userAgent, ipAddress);
    }

    [EnableRateLimiting(RateLimitPolicies.AuthStrict)]
    [HttpPost("google")]
    public async Task<ActionResult<ApiResponse<UserDto>>> LoginWithGoogle(
        [FromBody] GoogleLoginDto request,
        CancellationToken cancellationToken)
    {
        var (user, refreshToken, expiry) = await authService.LoginWithGoogleAsync(
            request.IdToken,
            ExtractClientInfo(),
            cancellationToken);
        SetRefreshTokenCookie(refreshToken, expiry);
        return Ok(ApiResponse<UserDto>.SuccessResult(user, "Đăng nhập thành công."));
    }

    [HttpPost("refresh-token")]
    public async Task<ActionResult<ApiResponse<UserDto>>> RefreshToken(CancellationToken cancellationToken)
    {
        var oldRefreshToken = Request.Cookies["refreshToken"];

        if (string.IsNullOrEmpty(oldRefreshToken))
        {
            throw new UnauthorizedException("Không tìm thấy refresh token trong cookie.");
        }

        try
        {
            var result = await authService.RefreshTokenAsync(
                oldRefreshToken,
                ExtractClientInfo(),
                cancellationToken);
            if (!string.IsNullOrEmpty(result.RefreshToken) && result.RefreshTokenExpiry.HasValue)
            {
                SetRefreshTokenCookie(result.RefreshToken, result.RefreshTokenExpiry.Value);
            }
            return Ok(ApiResponse<UserDto>.SuccessResult(result.User, "Làm mới token thành công."));
        }
        catch (UnauthorizedAccessException)
        {
            Response.Cookies.Delete("refreshToken");
            throw;
        }
    }

    [HttpPost("logout")]
    public async Task<ActionResult<ApiResponse>> Logout(CancellationToken cancellationToken)
    {
        var refreshToken = Request.Cookies["refreshToken"];

        if (!string.IsNullOrEmpty(refreshToken) || CurrentSessionId.HasValue)
        {
            await authService.RevokeTokenAsync(refreshToken, CurrentSessionId, cancellationToken);
        }

        Response.Cookies.Delete("refreshToken", new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.None
        });

        return Ok(ApiResponse.SuccessResult("Đăng xuất thành công."));
    }

    private void SetRefreshTokenCookie(string refreshToken, DateTime expires)
    {
        var cookieOptions = new CookieOptions
        {
            HttpOnly = true,
            Expires = expires,
            IsEssential = true,
            SameSite = SameSiteMode.None,
            Secure = true
        };

        Response.Cookies.Append("refreshToken", refreshToken, cookieOptions);
    }
}