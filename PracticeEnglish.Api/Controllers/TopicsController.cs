using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Topics;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

public class TopicsController(ITopicRepository topicRepository) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<TopicDto>>>> GetTopics()
    {
        var topics = await topicRepository.GetAllWithStatsAsync(CurrentUserId);
        return Ok(ApiResponse<IReadOnlyList<TopicDto>>.SuccessResult(topics));
    }

    [HttpGet("{slug}")]
    public async Task<ActionResult<ApiResponse<TopicDto>>> GetTopicBySlug(string slug)
    {
        var topic = await topicRepository.GetBySlugAsync(slug);

        if (topic == null)
        {
            throw new NotFoundException($"Không tìm thấy chủ đề với slug '{slug}'.");
        }

        return Ok(ApiResponse<TopicDto>.SuccessResult(topic.ToDto(CurrentUserId)));
    }
}
