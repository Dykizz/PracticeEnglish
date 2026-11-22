using PracticeEnglish.Api.DTOs.Auth;

namespace PracticeEnglish.Api.Interfaces;

public record SessionClientInfo(string? UserAgent, string? IpAddress);

public record RefreshTokenResult(UserDto User, string? RefreshToken, DateTime? RefreshTokenExpiry);

public interface IAuthService
{
    Task<(UserDto User, string RefreshToken, DateTime RefreshTokenExpiry)> LoginWithGoogleAsync(
        string idToken,
        SessionClientInfo clientInfo,
        CancellationToken cancellationToken = default);

    Task<RefreshTokenResult> RefreshTokenAsync(
        string oldRefreshToken,
        SessionClientInfo clientInfo,
        CancellationToken cancellationToken = default);

    Task RevokeTokenAsync(
        string? refreshToken,
        Guid? currentSessionId = null,
        CancellationToken cancellationToken = default);
}