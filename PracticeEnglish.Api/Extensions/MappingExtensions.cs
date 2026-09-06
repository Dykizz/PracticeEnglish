using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.DTOs.Topics;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Extensions;

public static class MappingExtensions
{
    public static UserDto ToDto(this AppUser user, string token)
    {
        return new UserDto
        {
            Id = user.Id,
            Email = user.Email ?? string.Empty,
            FullName = user.FullName,
            AvatarUrl = user.AvatarUrl,
            Token = token
        };
    }

    public static TopicDto ToDto(this Topic topic, string? userId = null)
    {
        return new TopicDto
        {
            Id = topic.Id,
            Name = topic.Name,
            Slug = topic.Slug,
            Description = topic.Description,
            TotalEssays = topic.Essays.Count,
            CompletedEssays = userId != null
                ? topic.Essays.Count(e => e.UserProgresses.Any(p => p.UserId == userId && p.IsCompleted))
                : 0
        };
    }
}
