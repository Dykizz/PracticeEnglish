using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PracticeEnglish.Api.DTOs.AudioJobs;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Services.Background;

namespace PracticeEnglish.Api.Controllers;

[Authorize]
[Route("api/audio-jobs")]
public class AudioJobsController(
    AudioJobStateStore stateStore,
    ILogger<AudioJobsController> logger) : BaseApiController
{
    [DisableRateLimiting]
    [HttpGet("{jobId:guid}")]
    public ActionResult<ApiResponse<AudioJobStatusDto>> GetJobStatus(Guid jobId)
    {
        var job = stateStore.GetJob(jobId);
        if (job == null)
        {
            return NotFound(ApiResponse<AudioJobStatusDto>.FailureResult("Không tìm thấy thông tin tiến trình âm thanh."));
        }

        return Ok(ApiResponse<AudioJobStatusDto>.SuccessResult(job));
    }

    [DisableRateLimiting]
    [HttpGet("active")]
    public ActionResult<ApiResponse<IReadOnlyList<AudioJobStatusDto>>> GetActiveJobs([FromQuery] AudioJobTargetType? targetType = null)
    {
        var activeJobs = stateStore.GetActiveJobs(targetType);
        return Ok(ApiResponse<IReadOnlyList<AudioJobStatusDto>>.SuccessResult(activeJobs));
    }

    [DisableRateLimiting]
    [HttpGet("target/{targetType}/{targetId:guid}")]
    public ActionResult<ApiResponse<AudioJobStatusDto?>> GetActiveJobByTarget(AudioJobTargetType targetType, Guid targetId)
    {
        var job = stateStore.GetLatestJobByTarget(targetType, targetId);
        return Ok(ApiResponse<AudioJobStatusDto?>.SuccessResult(job));
    }

    [HttpPost("{jobId:guid}/cancel")]
    public ActionResult<ApiResponse> CancelJob(Guid jobId)
    {
        var cancelled = stateStore.CancelJob(jobId);
        if (!cancelled)
        {
            return BadRequest(ApiResponse.FailureResult("Không thể hủy tiến trình (tiến trình không tồn tại hoặc đã kết thúc)."));
        }

        logger.LogInformation("Người dùng {UserId} đã yêu cầu hủy Job {JobId}", CurrentUserId, jobId);
        return Ok(ApiResponse.SuccessResult("Đã gửi yêu cầu dừng tiến trình sinh âm thanh."));
    }

    [HttpPost("target/{targetType}/{targetId:guid}/cancel")]
    public ActionResult<ApiResponse> CancelJobByTarget(AudioJobTargetType targetType, Guid targetId)
    {
        var cancelled = stateStore.CancelActiveJobByTarget(targetType, targetId);
        if (!cancelled)
        {
            return BadRequest(ApiResponse.FailureResult("Không có tiến trình nào đang chạy cho đối tượng này."));
        }

        logger.LogInformation("Người dùng {UserId} đã yêu cầu hủy tiến trình của {TargetType} ID {TargetId}",
            CurrentUserId, targetType, targetId);
        return Ok(ApiResponse.SuccessResult("Đã gửi yêu cầu dừng tiến trình sinh âm thanh."));
    }
}

