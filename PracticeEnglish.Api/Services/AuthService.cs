using Google.Apis.Auth;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class AuthService(
    UserManager<AppUser> userManager,
    ITokenService tokenService,
    IUserSecurityCacheService securityCache,
    ICreditService creditService,
    IConfiguration config) : IAuthService
{
    public async Task<(UserDto User, string RefreshToken, DateTime RefreshTokenExpiry)> LoginWithGoogleAsync(string idToken)
    {
        var clientId = config["Authentication:Google:ClientId"]
            ?? throw new InvalidOperationException("Google ClientId chưa được cấu hình.");

        var additionalClientIds = config
            .GetSection("Authentication:Google:AdditionalClientIds")
            .Get<string[]>() ?? [];

        var validAudiences = new[] { clientId }
            .Concat(additionalClientIds.Where(id => !string.IsNullOrWhiteSpace(id)))
            .Distinct(StringComparer.Ordinal)
            .ToArray();

        var settings = new GoogleJsonWebSignature.ValidationSettings
        {
            Audience = validAudiences
        };

        var payload = await GoogleJsonWebSignature.ValidateAsync(idToken, settings);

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

                (await userManager.CreateAsync(user)).ThrowIfFailed();
            }
            else
            {
                if (!payload.EmailVerified)
                    throw new UnauthorizedAccessException("Tài khoản Google chưa xác thực email để liên kết.");

                user.EmailConfirmed = true;
                if (string.IsNullOrWhiteSpace(user.FullName) && !string.IsNullOrWhiteSpace(payload.Name))
                {
                    user.FullName = payload.Name;
                }
            }

            (await userManager.AddLoginAsync(user, loginInfo)).ThrowIfFailed();
        }

        if (!user.IsActive)
        {
            var reason = string.IsNullOrWhiteSpace(user.LockedReason)
                ? "Tài khoản của bạn đã bị khóa."
                : $"Tài khoản của bạn đã bị khóa: {user.LockedReason}";
            throw new ForbiddenException(reason, [PermissionAuthorizationHandler.AccountLockedCode]);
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

        var currentRoles = (await userManager.GetRolesAsync(user)).ToList();
        if (!currentRoles.Contains(AppRoles.User))
        {
            await userManager.AddToRoleAsync(user, AppRoles.User);
            currentRoles.Add(AppRoles.User);
        }

        var adminEmails = config.GetSection("AdminSettings:AdminEmails").Get<string[]>() ?? [];
        var isAdminByConfig = !string.IsNullOrEmpty(user.Email) &&
            adminEmails.Any(e => string.Equals(e, user.Email, StringComparison.OrdinalIgnoreCase));

        var totalSuperAdmins = (await userManager.GetUsersInRoleAsync(AppRoles.SuperAdmin)).Count;
        if (isAdminByConfig || totalSuperAdmins == 0)
        {
            if (!currentRoles.Contains(AppRoles.SuperAdmin))
            {
                await userManager.AddToRoleAsync(user, AppRoles.SuperAdmin);
                currentRoles.Add(AppRoles.SuperAdmin);
            }
        }

        await securityCache.InvalidateUserAsync(user.Id);
        await creditService.EnsureWalletExistsAsync(user.Id);
        var snapshot = await securityCache.GetUserSecurityAsync(user.Id);

        var token = tokenService.CreateToken(user, snapshot?.Roles.ToList() ?? currentRoles);
        return (user.ToDto(token, snapshot), refreshToken, expiry);
    }

    public async Task<(UserDto User, string RefreshToken, DateTime RefreshTokenExpiry)> RefreshTokenAsync(string oldRefreshToken)
    {
        var user = await userManager.Users
            .FirstOrDefaultAsync(u => u.RefreshToken == oldRefreshToken);

        if (user == null || user.RefreshTokenExpiryTime <= DateTime.UtcNow || !user.IsActive)
        {
            throw new UnauthorizedAccessException("Refresh token không hợp lệ, đã hết hạn hoặc tài khoản đã bị khóa.");
        }

        var newRefreshToken = tokenService.GenerateRefreshToken();
        var refreshDurationDays = double.Parse(config["JwtSettings:RefreshTokenDurationInDays"] ?? "7");
        var newExpiry = DateTime.UtcNow.AddDays(refreshDurationDays);

        user.RefreshToken = newRefreshToken;
        user.RefreshTokenExpiryTime = newExpiry;

        await userManager.UpdateAsync(user);

        await securityCache.InvalidateUserAsync(user.Id);
        await creditService.EnsureWalletExistsAsync(user.Id);
        var snapshot = await securityCache.GetUserSecurityAsync(user.Id);

        var token = tokenService.CreateToken(user, snapshot?.Roles.ToList());
        return (user.ToDto(token, snapshot), newRefreshToken, newExpiry);
    }

    public async Task RevokeTokenAsync(string refreshToken)
    {
        var user = await userManager.Users
            .FirstOrDefaultAsync(u => u.RefreshToken == refreshToken);

        if (user == null) return;

        user.RefreshToken = null;
        user.RefreshTokenExpiryTime = null;

        await userManager.UpdateAsync(user);
        await securityCache.InvalidateUserAsync(user.Id);
    }
}
