using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Toeic;

namespace PracticeEnglish.Api.Interfaces;

public interface IToeicAnalyticsService
{
    Task<ToeicOverviewAnalyticsDto> GetOverviewAnalyticsAsync(
        string idOrSlug,
        ToeicAnalyticsQueryParams queryParams,
        CancellationToken ct = default);

    Task<ToeicQuestionAnalyticsResponseDto> GetQuestionAnalyticsAsync(
        string idOrSlug,
        ToeicQuestionsQueryParams queryParams,
        CancellationToken ct = default);

    Task<PagedResult<ToeicRecentSubmissionDto>> GetRecentSubmissionsAsync(
        string idOrSlug,
        ToeicSubmissionsQueryParams queryParams,
        CancellationToken ct = default);

    Task InvalidateExamCacheAsync(Guid examId, CancellationToken ct = default);
}
