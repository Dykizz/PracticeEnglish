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
    [EnableRateLimiting(RateLimitPolicies.AuthStrict)]
    [HttpPost("google")]
    public async Task<ActionResult<ApiResponse<UserDto>>> LoginWithGoogle([FromBody] GoogleLoginDto request)
    {
        var (user, refreshToken, expiry) = await authService.LoginWithGoogleAsync(request.IdToken);
        SetRefreshTokenCookie(refreshToken, expiry);
        return Ok(ApiResponse<UserDto>.SuccessResult(user, "Đăng nhập thành công."));
    }

    [HttpPost("refresh-token")]
    public async Task<ActionResult<ApiResponse<UserDto>>> RefreshToken()
    {
        var oldRefreshToken = Request.Cookies["refreshToken"];

        if (string.IsNullOrEmpty(oldRefreshToken))
        {
            throw new UnauthorizedException("Không tìm thấy refresh token trong cookie.");
        }

        try
        {
            var (user, newRefreshToken, newExpiry) = await authService.RefreshTokenAsync(oldRefreshToken);
            SetRefreshTokenCookie(newRefreshToken, newExpiry);
            return Ok(ApiResponse<UserDto>.SuccessResult(user, "Làm mới token thành công."));
        }
        catch (UnauthorizedAccessException)
        {
            Response.Cookies.Delete("refreshToken");
            throw;
        }
    }

    [HttpPost("logout")]
    public async Task<ActionResult<ApiResponse>> Logout()
    {
        var refreshToken = Request.Cookies["refreshToken"];

        if (!string.IsNullOrEmpty(refreshToken))
        {
            await authService.RevokeTokenAsync(refreshToken);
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