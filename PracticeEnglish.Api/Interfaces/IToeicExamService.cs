using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Toeic;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Interfaces;

public interface IToeicExamService
{
    Task<PagedResult<ToeicCatalogDto>> GetCatalogPagedAsync(
        ToeicExamParams queryParams,
        string? userId = null,
        CancellationToken ct = default);

    Task<ToeicExamDetailDto> GetExamForTakingAsync(
        string idOrSlug,
        ToeicExamMode mode,
        List<int>? parts,
        bool includeSolutions,
        bool includeUnpublished = false,
        CancellationToken ct = default);

    Task<ToeicSessionStateDto?> GetActiveSessionAsync(
        string idOrSlug,
        string userId,
        ToeicExamMode mode,
        CancellationToken ct = default);

    Task<ToeicSessionStateDto> UpsertSessionAsync(
        string idOrSlug,
        string userId,
        SaveToeicSessionRequest request,
        CancellationToken ct = default);

    Task ClearSessionAsync(
        string idOrSlug,
        string userId,
        ToeicExamMode mode,
        CancellationToken ct = default);

    Task<ToeicDictationProgressDto> GetDictationProgressAsync(
        string idOrSlug,
        string userId,
        CancellationToken ct = default);

    Task<ToeicDictationProgressDto> MarkDictationSentenceCompletedAsync(
        string idOrSlug,
        string userId,
        SaveToeicDictationSentenceRequest request,
        CancellationToken ct = default);

    Task ClearDictationProgressAsync(
        string idOrSlug,
        string userId,
        CancellationToken ct = default);

    Task<ToeicReviewDto> SubmitExamAsync(
        string idOrSlug,
        string? userId,
        SubmitToeicExamRequest request,
        CancellationToken ct = default);

    Task<ToeicReviewDto> GetSubmissionReviewAsync(
        Guid submissionId,
        string userId,
        bool isAdmin = false,
        CancellationToken ct = default);

    Task<ToeicExamAnalyticsDto> GetExamAnalyticsAsync(
        string idOrSlug,
        string userId,
        bool includeUnpublished = false,
        CancellationToken ct = default);

    Task<PagedResult<ToeicSubmissionSummaryDto>> GetUserSubmissionHistoryAsync(
        string userId,
        ToeicSubmissionHistoryParams queryParams,
        CancellationToken ct = default);

    Task<ToeicExamDetailDto> CreateOrUpdateExamAsync(
        UpsertToeicExamRequest request,
        Guid? examId = null,
        CancellationToken ct = default);

    Task DeleteExamAsync(Guid examId, CancellationToken ct = default);
}

