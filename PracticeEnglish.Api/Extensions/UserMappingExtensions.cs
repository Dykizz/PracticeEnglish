using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Extensions;

public static class UserMappingExtensions
{
    public static UserDto ToDto(
        this AppUser user,
        string token,
        UserSecuritySnapshot? snapshot = null)
    {
        return new UserDto
        {
            Id = user.Id,
            Email = user.Email ?? string.Empty,
            FullName = user.FullName,
            AvatarUrl = user.AvatarUrl,
            DailyGoal = user.DailyGoal,
            Token = token,
            HierarchyLevel = snapshot?.EffectiveLevel ?? 0,
            Roles = snapshot?.Roles.ToList() ?? [],
            Permissions = snapshot?.Permissions.OrderBy(p => p, StringComparer.Ordinal).ToList() ?? []
        };
    }
}
