using Google.Apis.Auth;
using Microsoft.AspNetCore.Identity;
using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Interfaces;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Extensions;


namespace PracticeEnglish.Api.Services;

public class AuthService(
    UserManager<AppUser> userManager,
    ITokenService tokenService,
    IConfiguration config) : IAuthService
{
    public async Task<(UserDto User, string RefreshToken, DateTime RefreshTokenExpiry)> LoginWithGoogleAsync(string idToken)
    {
        var clientId = config["Authentication:Google:ClientId"]
            ?? throw new InvalidOperationException("Google ClientId chưa được cấu hình.");

        var settings = new GoogleJsonWebSignature.ValidationSettings
        {
            Audience = [clientId]
        };

        // Xác thực token với Google (throw InvalidJwtException nếu không hợp lệ)
        var payload = await GoogleJsonWebSignature.ValidateAsync(idToken, settings);

        // Tìm hoặc tạo tài khoản
        const string provider = "Google";
        var loginInfo = new UserLoginInfo(provider, payload.Subject, provider);
        var user = await userManager.FindByLoginAsync(loginInfo.LoginProvider, loginInfo.ProviderKey);

        if (user == null)
        {
            user = await userManager.FindByEmailAsync(payload.Email);
            if (user == null)
            {
                user = new AppUser
                {
                    UserName = payload.Email,
                    Email = payload.Email,
                    FullName = payload.Name ?? string.Empty,
                    AvatarUrl = payload.Picture,
                    EmailConfirmed = payload.EmailVerified,
                    CreatedAt = DateTime.UtcNow
                };

                var createResult = await userManager.CreateAsync(user);
                if (!createResult.Succeeded)
                    throw new ApplicationException(string.Join(", ", createResult.Errors.Select(e => e.Description)));
            }

            var linkResult = await userManager.AddLoginAsync(user, loginInfo);
            if (!linkResult.Succeeded)
                throw new ApplicationException(string.Join(", ", linkResult.Errors.Select(e => e.Description)));
        }

        if (!string.IsNullOrEmpty(payload.Picture) && user.AvatarUrl != payload.Picture)
        {
            user.AvatarUrl = payload.Picture;
        }

        var refreshToken = tokenService.GenerateRefreshToken();
        var refreshDurationDays = double.Parse(config["JwtSettings:RefreshTokenDurationInDays"] ?? "7");
        var expiry = DateTime.UtcNow.AddDays(refreshDurationDays);

        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiryTime = expiry;
        user.LastLoginAt = DateTime.UtcNow;

        await userManager.UpdateAsync(user);

        return (user.ToDto(tokenService.CreateToken(user)), refreshToken, expiry);
    }

    public async Task<(UserDto User, string RefreshToken, DateTime RefreshTokenExpiry)> RefreshTokenAsync(string oldRefreshToken)
    {
        // 1. Tìm user sở hữu refresh token này
        var user = await userManager.Users
            .FirstOrDefaultAsync(u => u.RefreshToken == oldRefreshToken);

        // 2. Validate token tồn tại, chưa hết hạn và user còn hoạt động
        if (user == null || user.RefreshTokenExpiryTime <= DateTime.UtcNow || !user.IsActive)
        {
            throw new UnauthorizedAccessException("Refresh token không hợp lệ hoặc đã hết hạn.");
        }

        // 3. Cấp mã refresh token mới mỗi lần làm mới phiên
        var newRefreshToken = tokenService.GenerateRefreshToken();
        var refreshDurationDays = double.Parse(config["JwtSettings:RefreshTokenDurationInDays"] ?? "7");
        var newExpiry = DateTime.UtcNow.AddDays(refreshDurationDays);

        user.RefreshToken = newRefreshToken;
        user.RefreshTokenExpiryTime = newExpiry;

        await userManager.UpdateAsync(user);

        return (user.ToDto(tokenService.CreateToken(user)), newRefreshToken, newExpiry);
    }
    public async Task RevokeTokenAsync(string refreshToken)
    {
        var user = await userManager.Users
            .FirstOrDefaultAsync(u => u.RefreshToken == refreshToken);

        if (user == null) return;

        user.RefreshToken = null;
        user.RefreshTokenExpiryTime = null;

        await userManager.UpdateAsync(user);
    }
}