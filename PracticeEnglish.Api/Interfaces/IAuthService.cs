using PracticeEnglish.Api.DTOs.Auth;

namespace PracticeEnglish.Api.Interfaces;

public interface IAuthService
{
    Task<(UserDto User, string RefreshToken, DateTime RefreshTokenExpiry)> LoginWithGoogleAsync(string idToken);
    Task<(UserDto User, string RefreshToken, DateTime RefreshTokenExpiry)> RefreshTokenAsync(string oldRefreshToken);
    Task RevokeTokenAsync(string refreshToken);
}