using PracticeEnglish.Api.DTOs.Topics;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Extensions;

public static class TopicMappingExtensions
{
    public static TopicDto ToDto(this Topic topic)
    {
        var activeArticles = topic.Articles?.Where(a => a.DeletedAt == null && a.IsPublished).ToList() ?? [];

        return new TopicDto
        {
            Id = topic.Id,
            Name = topic.Name,
            Slug = topic.Slug,
            Description = topic.Description,
            TotalArticles = activeArticles.Count,
            TotalPicturePracticeSets = topic.PicturePracticeSets?.Count ?? 0,
            TotalSpeakingPractices = topic.SpeakingPractices?.Count(s => s.DeletedAt == null) ?? 0
        };
    }
}
