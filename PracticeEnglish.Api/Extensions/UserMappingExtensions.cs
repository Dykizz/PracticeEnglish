using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Extensions;

public static class UserMappingExtensions
{
    public static UserDto ToDto(this AppUser user, string token, IList<string>? roles = null)
    {
        return new UserDto
        {
            Id = user.Id,
            Email = user.Email ?? string.Empty,
            FullName = user.FullName,
            AvatarUrl = user.AvatarUrl,
            Token = token,
            Roles = roles?.ToList() ?? []
        };
    }
}

