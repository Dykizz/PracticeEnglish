using PracticeEnglish.Api.DTOs.Topics;

namespace PracticeEnglish.Api.Interfaces;

public interface ITopicService
{
    Task<IReadOnlyList<TopicDto>> GetAllWithStatsAsync();
    Task<TopicDto> GetBySlugAsync(string slug);
    Task<TopicDto> GetByIdAsync(Guid id);
    Task<TopicDto> CreateAsync(CreateTopicDto request);
    Task<TopicDto> UpdateAsync(Guid id, UpdateTopicDto request);
    Task DeleteAsync(Guid id);
}
