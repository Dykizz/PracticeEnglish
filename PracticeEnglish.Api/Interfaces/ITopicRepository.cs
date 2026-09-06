using PracticeEnglish.Api.DTOs.Topics;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Interfaces;

public interface ITopicRepository
{
    Task<IReadOnlyList<TopicDto>> GetAllWithStatsAsync(string? userId = null);
    Task<Topic?> GetByIdAsync(Guid id);
    Task<Topic?> GetBySlugAsync(string slug);
    Task<bool> ExistsAsync(Guid id);
}
