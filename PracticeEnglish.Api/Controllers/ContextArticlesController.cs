using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.ContextArticles;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/context-articles")]
public class ContextArticlesController(IContextArticleService articleService) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<ContextArticleSummaryDto>>>> GetArticles(
        [FromQuery] ContextArticleParams queryParams, CancellationToken ct)
    {
        var isAdmin = User.IsInRole(AppRoles.Admin);
        var result = await articleService.GetArticlesAsync(queryParams, isAdmin, ct);
        return Ok(ApiResponse<PagedResult<ContextArticleSummaryDto>>.SuccessResult(result));
    }

    [HttpGet("stats")]
    public async Task<ActionResult<ApiResponse<ContextArticleStatsDto>>> GetStats(CancellationToken ct)
    {
        var stats = await articleService.GetStatsAsync(ct);
        return Ok(ApiResponse<ContextArticleStatsDto>.SuccessResult(stats));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<ContextArticleDetailDto>>> GetById(
        Guid id, CancellationToken ct)
    {
        var isAdmin = User.IsInRole(AppRoles.Admin);
        var article = await articleService.GetByIdAsync(id, isAdmin, ct);
        return Ok(ApiResponse<ContextArticleDetailDto>.SuccessResult(article));
    }

    [HttpGet("by-slug/{slug}")]
    public async Task<ActionResult<ApiResponse<ContextArticleDetailDto>>> GetBySlug(
        string slug, CancellationToken ct)
    {
        var isAdmin = User.IsInRole(AppRoles.Admin);
        var article = await articleService.GetBySlugAsync(slug, isAdmin, ct);
        return Ok(ApiResponse<ContextArticleDetailDto>.SuccessResult(article));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<ContextArticleDetailDto>>> Create(
        [FromBody] CreateContextArticleDto request, CancellationToken ct)
    {
        var article = await articleService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = article.Id },
            ApiResponse<ContextArticleDetailDto>.SuccessResult(article, "Tạo bài đọc thành công."));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<ContextArticleDetailDto>>> Update(
        Guid id, [FromBody] UpdateContextArticleDto request, CancellationToken ct)
    {
        var article = await articleService.UpdateAsync(id, request, ct);
        return Ok(ApiResponse<ContextArticleDetailDto>.SuccessResult(article, "Cập nhật bài đọc thành công."));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPatch("{id:guid}/toggle-publish")]
    public async Task<ActionResult<ApiResponse<bool>>> TogglePublish(
        Guid id, CancellationToken ct)
    {
        var isPublished = await articleService.TogglePublishAsync(id, ct);
        var msg = isPublished ? "Đã công khai bài đọc." : "Đã hủy công khai bài đọc.";
        return Ok(ApiResponse<bool>.SuccessResult(isPublished, msg));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse>> Delete(
        Guid id, CancellationToken ct)
    {
        await articleService.DeleteAsync(id, ct);
        return Ok(ApiResponse.SuccessResult("Xóa bài đọc thành công."));
    }
}

