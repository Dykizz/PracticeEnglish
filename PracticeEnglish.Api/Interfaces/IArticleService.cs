using PracticeEnglish.Api.DTOs.Articles;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Interfaces;

public interface IArticleService
{
    Task<PagedResult<ArticleSummaryDto>> GetPagedAsync(ArticleParams queryParams, string? userId = null, CancellationToken ct = default);
    Task<ArticleDetailDto> GetDetailByIdOrSlugAsync(string idOrSlug, string? userId = null, bool includeUnpublished = false, CancellationToken ct = default);
    Task<Article?> GetByIdAsync(Guid articleId, CancellationToken ct = default);
    Task<ArticleDetailDto> CreateAsync(CreateArticleDto request, CancellationToken ct = default);
    Task<ArticleDetailDto> UpdateAsync(Guid id, UpdateArticleDto request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<bool> TogglePublishAsync(Guid id, CancellationToken ct = default);
    Task<ArticleStatsDto> GetStatsAsync(CancellationToken ct = default);
    Task<(int TotalMissing, string TitleEn)?> GetAudioJobPreconditionAsync(Guid articleId, CancellationToken ct = default);

    Task<ArticleSentence?> GetSentenceByIdAsync(Guid sentenceId, CancellationToken ct = default);
    Task UpdateSentenceProgressAsync(string userId, Guid articleId, int sentenceOrderIndex, CancellationToken ct = default);
    Task MarkArticleCompletedAsync(string userId, Guid articleId, CancellationToken ct = default);

    Task<PagedResult<ArticleSubmissionSummaryDto>> GetSubmissionsAsync(string userId, ArticleSubmissionParams queryParams, CancellationToken ct = default);
    Task<ArticleSubmissionDto?> GetSubmissionByIdAsync(Guid id, string userId, CancellationToken ct = default);
    Task AddSubmissionAsync(ArticleSubmission submission, CancellationToken ct = default);
}

