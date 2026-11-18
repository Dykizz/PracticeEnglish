using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Topics;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

public class TopicsController(ITopicService topicService) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<TopicDto>>>> GetTopics()
    {
        var topics = await topicService.GetAllWithStatsAsync();
        return Ok(ApiResponse<IReadOnlyList<TopicDto>>.SuccessResult(topics));
    }

    [HttpGet("{slug}")]
    public async Task<ActionResult<ApiResponse<TopicDto>>> GetTopicBySlug(string slug)
    {
        var topic = await topicService.GetBySlugAsync(slug);
        return Ok(ApiResponse<TopicDto>.SuccessResult(topic));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<TopicDto>>> GetTopicById(Guid id)
    {
        var topic = await topicService.GetByIdAsync(id);
        return Ok(ApiResponse<TopicDto>.SuccessResult(topic));
    }

    [HasPermission(AppPermissions.Topics.Create)]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<TopicDto>>> CreateTopic([FromBody] CreateTopicDto request)
    {
        var topic = await topicService.CreateAsync(request);
        return CreatedAtAction(nameof(GetTopicById), new { id = topic.Id }, ApiResponse<TopicDto>.SuccessResult(topic, "Tạo chủ đề thành công."));
    }

    [HasPermission(AppPermissions.Topics.Update)]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<TopicDto>>> UpdateTopic(Guid id, [FromBody] UpdateTopicDto request)
    {
        var topic = await topicService.UpdateAsync(id, request);
        return Ok(ApiResponse<TopicDto>.SuccessResult(topic, "Cập nhật chủ đề thành công."));
    }

    [HasPermission(AppPermissions.Topics.Delete)]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse>> DeleteTopic(Guid id)
    {
        await topicService.DeleteAsync(id);
        return Ok(ApiResponse.SuccessResult("Xóa chủ đề thành công."));
    }
}
