using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Interfaces;

public interface ITokenService
{
    string CreateToken(AppUser user, Guid sessionId, IList<string>? roles = null);
    string GenerateRefreshToken();
    string HashRefreshToken(string rawToken);
    TimeSpan GetAccessTokenLifetime();
}