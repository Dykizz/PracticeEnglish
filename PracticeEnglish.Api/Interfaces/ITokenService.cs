using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Interfaces;

public interface ITokenService
{
    string CreateToken(AppUser user);
    string GenerateRefreshToken();
}