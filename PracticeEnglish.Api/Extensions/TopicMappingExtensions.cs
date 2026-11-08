using PracticeEnglish.Api.DTOs.Topics;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Extensions;

public static class TopicMappingExtensions
{
    public static TopicDto ToDto(this Topic topic)
    {
        return new TopicDto
        {
            Id = topic.Id,
            Name = topic.Name,
            Slug = topic.Slug,
            Description = topic.Description,
            TotalEssays = topic.Essays?.Count ?? 0,
            TotalPicturePracticeSets = topic.PicturePracticeSets?.Count ?? 0,
            TotalSpeakingPractices = topic.SpeakingPractices?.Count(s => s.DeletedAt == null) ?? 0,
            TotalContextArticles = topic.ContextArticles?.Count(a => a.DeletedAt == null && a.IsPublished) ?? 0
        };
    }
}
