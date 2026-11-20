using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Articles;
using PracticeEnglish.Api.DTOs.AudioJobs;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Services.Background;

namespace PracticeEnglish.Api.Controllers;

[Route("api/articles")]
public class ArticlesController(
    IArticleService articleService,
    IArticleEvaluationService evaluationService,
    IArticleGenerationService generationService,
    IUserSecurityCacheService securityCache) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<ArticleSummaryDto>>>> GetArticles(
        [FromQuery] ArticleParams queryParams,
        CancellationToken ct)
    {
        if (!await securityCache.HasPermissionAsync(CurrentUserId, AppPermissions.Articles.ViewUnpublished, ct))
        {
            queryParams.IsPublished = true;
        }

        var result = await articleService.GetPagedAsync(queryParams, CurrentUserId, ct);
        return Ok(ApiResponse<PagedResult<ArticleSummaryDto>>.SuccessResult(result));
    }

    [HttpGet("stats")]
    public async Task<ActionResult<ApiResponse<ArticleStatsDto>>> GetStats(CancellationToken ct)
    {
        var result = await articleService.GetStatsAsync(ct);
        return Ok(ApiResponse<ArticleStatsDto>.SuccessResult(result));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<ArticleDetailDto>>> GetById(
        Guid id,
        CancellationToken ct)
    {
        var includeUnpublished = await securityCache.HasPermissionAsync(
            CurrentUserId, AppPermissions.Articles.ViewUnpublished, ct);
        var article = await articleService.GetDetailByIdOrSlugAsync(
            id.ToString(),
            CurrentUserId,
            includeUnpublished: includeUnpublished,
            ct);
        return Ok(ApiResponse<ArticleDetailDto>.SuccessResult(article));
    }

    [HttpGet("by-slug/{slug}")]
    public async Task<ActionResult<ApiResponse<ArticleDetailDto>>> GetBySlug(
        string slug,
        CancellationToken ct)
    {
        var includeUnpublished = await securityCache.HasPermissionAsync(
            CurrentUserId, AppPermissions.Articles.ViewUnpublished, ct);
        var article = await articleService.GetDetailByIdOrSlugAsync(
            slug,
            CurrentUserId,
            includeUnpublished: includeUnpublished,
            ct);
        return Ok(ApiResponse<ArticleDetailDto>.SuccessResult(article));
    }

    [HasPermission(AppPermissions.Articles.Create)]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<ArticleDetailDto>>> Create(
        [FromBody] CreateArticleDto request,
        CancellationToken ct)
    {
        var article = await articleService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = article.Id },
            ApiResponse<ArticleDetailDto>.SuccessResult(article, "Tạo bài học thành công."));
    }

    [HasPermission(AppPermissions.Articles.Update)]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<ArticleDetailDto>>> Update(
        Guid id,
        [FromBody] UpdateArticleDto request,
        CancellationToken ct)
    {
        var article = await articleService.UpdateAsync(id, request, ct);
        return Ok(ApiResponse<ArticleDetailDto>.SuccessResult(article, "Cập nhật bài học thành công."));
    }

    [HasPermission(AppPermissions.Articles.Delete)]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> Delete(
        Guid id,
        CancellationToken ct)
    {
        await articleService.DeleteAsync(id, ct);
        return Ok(ApiResponse<string>.SuccessResult("OK", "Xóa bài học thành công."));
    }

    [HasPermission(AppPermissions.Articles.Publish)]
    [HttpPatch("{id:guid}/toggle-publish")]
    public async Task<ActionResult<ApiResponse<bool>>> TogglePublish(
        Guid id,
        CancellationToken ct)
    {
        var isPublished = await articleService.TogglePublishAsync(id, ct);
        return Ok(ApiResponse<bool>.SuccessResult(isPublished, "Cập nhật trạng thái xuất bản thành công."));
    }

    [HasPermission(AppPermissions.Articles.Update)]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpPost("{id:guid}/generate-audio-job")]
    public async Task<ActionResult<ApiResponse<AudioJobStatusDto>>> GenerateAudioJob(
        Guid id,
        [FromServices] AudioGenerationQueue audioQueue,
        [FromServices] AudioJobStateStore stateStore,
        CancellationToken ct)
    {
        var existingJob = stateStore.GetLatestJobByTarget(AudioJobTargetType.Article, id);
        if (existingJob is { Status: AudioJobStatus.Pending or AudioJobStatus.Processing })
        {
            return Ok(ApiResponse<AudioJobStatusDto>.SuccessResult(existingJob, "Tiến trình sinh audio cho bài học này đang được xử lý ngầm."));
        }

        var precondition = await articleService.GetAudioJobPreconditionAsync(id, ct);
        if (precondition == null)
        {
            return NotFound(ApiResponse<AudioJobStatusDto>.FailureResult("Không tìm thấy bài học."));
        }

        var (totalItems, titleEn) = precondition.Value;
        if (totalItems == 0)
        {
            return BadRequest(ApiResponse<AudioJobStatusDto>.FailureResult("Tất cả câu và ví dụ từ vựng trong bài học đều đã có âm thanh."));
        }

        var jobId = Guid.NewGuid();
        var tracker = stateStore.CreateJob(jobId, AudioJobTargetType.Article, id, totalItems);
        await audioQueue.EnqueueAsync(new AudioJobRequest(jobId, AudioJobTargetType.Article, id, titleEn), ct);

        return Accepted(ApiResponse<AudioJobStatusDto>.SuccessResult(
            tracker.ToDto(),
            $"Đã đưa {totalItems} mục âm thanh của bài học vào hàng đợi sinh ngầm."
        ));
    }

    [HasPermission(AppPermissions.Articles.Create)]
    [EnableRateLimiting(RateLimitPolicies.AiHeavy)]
    [HttpPost("generate-ai")]
    public async Task<ActionResult<ApiResponse<GeneratedArticleResultDto>>> GenerateArticleAi(
        [FromBody] GenerateArticleAiRequestDto request,
        CancellationToken ct)
    {
        var result = await generationService.GenerateArticleAsync(request, ct);
        return Ok(ApiResponse<GeneratedArticleResultDto>.SuccessResult(result, "Tạo nội dung bài học bằng AI thành công."));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.AiHeavy)]
    [HttpPost("{id:guid}/evaluate")]
    public async Task<ActionResult<ApiResponse<SentenceEvaluationResultDto>>> EvaluateSentence(
        Guid id,
        [FromBody] EvaluateSentenceRequestDto request,
        CancellationToken ct)
    {
        var result = await evaluationService.EvaluateSentenceAsync(id, request, CurrentUserId!, ct);
        return Ok(ApiResponse<SentenceEvaluationResultDto>.SuccessResult(result, "Đánh giá câu thành công."));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.AiHeavy)]
    [HttpPost("{id:guid}/evaluate-full")]
    public async Task<ActionResult<ApiResponse<WritingEvaluationResultDto>>> EvaluateFullWriting(
        Guid id,
        [FromBody] EvaluateWritingRequestDto request,
        CancellationToken ct)
    {
        var result = await evaluationService.EvaluateFullWritingAsync(id, request, CurrentUserId!, ct);
        return Ok(ApiResponse<WritingEvaluationResultDto>.SuccessResult(result, "Đánh giá bài viết thành công."));
    }

    [Authorize]
    [HttpPost("{id:guid}/progress/{orderIndex:int}")]
    public async Task<ActionResult<ApiResponse<bool>>> UpdateSentenceProgress(
        Guid id,
        int orderIndex,
        CancellationToken ct)
    {
        await articleService.UpdateSentenceProgressAsync(CurrentUserId!, id, orderIndex, ct);
        return Ok(ApiResponse<bool>.SuccessResult(true, "Cập nhật tiến độ thành công."));
    }

    [Authorize]
    [HttpGet("submissions")]
    public async Task<ActionResult<ApiResponse<PagedResult<ArticleSubmissionSummaryDto>>>> GetSubmissions(
        [FromQuery] ArticleSubmissionParams queryParams,
        CancellationToken ct)
    {
        var result = await articleService.GetSubmissionsAsync(CurrentUserId!, queryParams, ct);
        return Ok(ApiResponse<PagedResult<ArticleSubmissionSummaryDto>>.SuccessResult(result));
    }

    [Authorize]
    [HttpGet("submissions/{id:guid}")]
    public async Task<ActionResult<ApiResponse<ArticleSubmissionDto>>> GetSubmissionDetail(
        Guid id,
        CancellationToken ct)
    {
        var result = await articleService.GetSubmissionByIdAsync(id, CurrentUserId!, ct);
        if (result == null)
        {
            return NotFound(ApiResponse<ArticleSubmissionDto>.FailureResult("Không tìm thấy bài nộp."));
        }
        return Ok(ApiResponse<ArticleSubmissionDto>.SuccessResult(result));
    }
}
