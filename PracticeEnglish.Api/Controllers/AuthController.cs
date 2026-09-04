using Google.Apis.Auth;
using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.DTOs;
using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;


public class AuthController(
   IAuthService authService) : BaseApiController
{
    [HttpPost("google")]
    public async Task<ActionResult<UserDto>> LoginWithGoogle([FromBody] GoogleLoginDto request)
    {
        try
        {
            var (user, refreshToken, expiry) = await authService.LoginWithGoogleAsync(request.IdToken);
            SetRefreshTokenCookie(refreshToken, expiry);
            return Ok(user);
        }
        catch (InvalidJwtException)
        {
            return Unauthorized("Token Google không hợp lệ hoặc đã hết hạn.");
        }
    }

    [HttpPost("refresh-token")]
    public async Task<ActionResult<UserDto>> RefreshToken()
    {
        var oldRefreshToken = Request.Cookies["refreshToken"];

        if (string.IsNullOrEmpty(oldRefreshToken))
        {
            return Unauthorized("Không tìm thấy refresh token trong cookie.");
        }

        try
        {
            var (user, newRefreshToken, newExpiry) = await authService.RefreshTokenAsync(oldRefreshToken);
            SetRefreshTokenCookie(newRefreshToken, newExpiry);
            return Ok(user);
        }
        catch (UnauthorizedAccessException ex)
        {
            Response.Cookies.Delete("refreshToken");
            return Unauthorized(ex.Message);
        }
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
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

        return NoContent();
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