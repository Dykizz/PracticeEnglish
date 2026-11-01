using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.ContextArticles;

namespace PracticeEnglish.Api.Interfaces;

public interface IContextArticleService
{
    Task<PagedResult<ContextArticleSummaryDto>> GetArticlesAsync(ContextArticleParams queryParams, bool isAdmin = false, CancellationToken ct = default);
    Task<ContextArticleDetailDto> GetByIdAsync(Guid id, bool isAdmin = false, CancellationToken ct = default);
    Task<ContextArticleDetailDto> GetBySlugAsync(string slug, bool isAdmin = false, CancellationToken ct = default);
    Task<ContextArticleDetailDto> CreateAsync(CreateContextArticleDto request, CancellationToken ct = default);
    Task<ContextArticleDetailDto> UpdateAsync(Guid id, UpdateContextArticleDto request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<bool> TogglePublishAsync(Guid id, CancellationToken ct = default);
    Task<ContextArticleStatsDto> GetStatsAsync(CancellationToken ct = default);
}

