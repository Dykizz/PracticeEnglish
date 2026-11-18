using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Toeic;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/toeic/lr")]
public class ToeicExamsController(
    IToeicExamService toeicExamService,
    IToeicAnalyticsService toeicAnalyticsService,
    IToeicWrongAnswerService toeicWrongAnswerService,
    IUserSecurityCacheService securityCache) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<ToeicCatalogDto>>>> GetCatalog(
        [FromQuery] ToeicExamParams queryParams,
        CancellationToken ct)
    {
        if (!await securityCache.HasPermissionAsync(CurrentUserId, AppPermissions.ToeicExams.ViewUnpublished, ct))
        {
            queryParams.IsPublished = true;
        }

        var result = await toeicExamService.GetCatalogPagedAsync(queryParams, CurrentUserId, ct);
        return Ok(ApiResponse<PagedResult<ToeicCatalogDto>>.SuccessResult(result));
    }

    [HttpGet("{idOrSlug}")]
    public async Task<ActionResult<ApiResponse<ToeicExamDetailDto>>> GetExam(
        string idOrSlug,
        [FromQuery] ToeicExamMode mode = ToeicExamMode.Full,
        [FromQuery] string? parts = null,
        [FromQuery] bool includeSolutions = false,
        CancellationToken ct = default)
    {
        List<int>? parsedParts = null;
        if (!string.IsNullOrWhiteSpace(parts))
        {
            parsedParts = parts
                .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Select(s => int.TryParse(s, out var p) ? p : -1)
                .Where(p => p >= 1 && p <= 7)
                .Distinct()
                .ToList();

            if (parsedParts.Count == 0)
            {
                throw new AppException("Danh sách part không hợp lệ (chỉ chấp nhận từ 1 đến 7).");
            }
        }

        var canViewUnpublished = await securityCache.HasPermissionAsync(
            CurrentUserId, AppPermissions.ToeicExams.ViewUnpublished, ct);
        var exam = await toeicExamService.GetExamForTakingAsync(
            idOrSlug,
            mode,
            parsedParts,
            includeSolutions: includeSolutions && canViewUnpublished,
            includeUnpublished: canViewUnpublished,
            ct);

        return Ok(ApiResponse<ToeicExamDetailDto>.SuccessResult(exam));
    }

    [Authorize]
    [HttpGet("{idOrSlug}/session")]
    public async Task<ActionResult<ApiResponse<ToeicSessionStateDto?>>> GetSession(
        string idOrSlug,
        [FromQuery] ToeicExamMode mode = ToeicExamMode.Full,
        CancellationToken ct = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var session = await toeicExamService.GetActiveSessionAsync(idOrSlug, userId, mode, ct);
        return Ok(ApiResponse<ToeicSessionStateDto?>.SuccessResult(session));
    }

    [Authorize]
    [HttpPut("{idOrSlug}/session")]
    public async Task<ActionResult<ApiResponse<ToeicSessionStateDto>>> UpsertSession(
        string idOrSlug,
        [FromBody] SaveToeicSessionRequest request,
        CancellationToken ct = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var session = await toeicExamService.UpsertSessionAsync(idOrSlug, userId, request, ct);
        return Ok(ApiResponse<ToeicSessionStateDto>.SuccessResult(session, "Đã lưu tiến trình làm bài."));
    }

    [Authorize]
    [HttpDelete("{idOrSlug}/session")]
    public async Task<ActionResult<ApiResponse>> ClearSession(
        string idOrSlug,
        [FromQuery] ToeicExamMode mode = ToeicExamMode.Full,
        CancellationToken ct = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        await toeicExamService.ClearSessionAsync(idOrSlug, userId, mode, ct);
        return Ok(ApiResponse.SuccessResult("Đã xóa tiến trình làm bài."));
    }

    [Authorize]
    [HttpGet("{idOrSlug}/dictation/progress")]
    public async Task<ActionResult<ApiResponse<ToeicDictationProgressDto>>> GetDictationProgress(
        string idOrSlug,
        CancellationToken ct = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var progress = await toeicExamService.GetDictationProgressAsync(idOrSlug, userId, ct);
        return Ok(ApiResponse<ToeicDictationProgressDto>.SuccessResult(progress));
    }

    [Authorize]
    [HttpPut("{idOrSlug}/dictation/progress")]
    public async Task<ActionResult<ApiResponse<ToeicDictationProgressDto>>> MarkDictationSentenceCompleted(
        string idOrSlug,
        [FromBody] SaveToeicDictationSentenceRequest request,
        CancellationToken ct = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var progress = await toeicExamService.MarkDictationSentenceCompletedAsync(idOrSlug, userId, request, ct);
        return Ok(ApiResponse<ToeicDictationProgressDto>.SuccessResult(progress, "Đã lưu tiến trình nghe chép."));
    }

    [Authorize]
    [HttpDelete("{idOrSlug}/dictation/progress")]
    public async Task<ActionResult<ApiResponse>> ClearDictationProgress(
        string idOrSlug,
        CancellationToken ct = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        await toeicExamService.ClearDictationProgressAsync(idOrSlug, userId, ct);
        return Ok(ApiResponse.SuccessResult("Đã đặt lại tiến trình nghe chép."));
    }

    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpPost("{idOrSlug}/submit")]
    public async Task<ActionResult<ApiResponse<ToeicReviewDto>>> SubmitExam(
        string idOrSlug,
        [FromBody] SubmitToeicExamRequest request,
        CancellationToken ct = default)
    {
        var review = await toeicExamService.SubmitExamAsync(idOrSlug, CurrentUserId, request, ct);
        return Ok(ApiResponse<ToeicReviewDto>.SuccessResult(review, "Nộp bài thành công."));
    }

    [Authorize]
    [HttpGet("{idOrSlug}/analytics")]
    public async Task<ActionResult<ApiResponse<ToeicExamAnalyticsDto>>> GetExamAnalytics(
        string idOrSlug,
        CancellationToken ct = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var canViewAll = await securityCache.HasPermissionAsync(
            userId, AppPermissions.ToeicExams.ViewAllSessions, ct);
        var analytics = await toeicExamService.GetExamAnalyticsAsync(idOrSlug, userId, canViewAll, ct);
        return Ok(ApiResponse<ToeicExamAnalyticsDto>.SuccessResult(analytics));
    }

    [HasPermission(AppPermissions.ToeicExams.ViewAllSessions)]
    [HttpGet("{idOrSlug}/analytics/overview")]
    public async Task<ActionResult<ApiResponse<ToeicOverviewAnalyticsDto>>> GetExamOverviewAnalytics(
        string idOrSlug,
        [FromQuery] ToeicAnalyticsQueryParams queryParams,
        CancellationToken ct = default)
    {
        var result = await toeicAnalyticsService.GetOverviewAnalyticsAsync(idOrSlug, queryParams, ct);
        return Ok(ApiResponse<ToeicOverviewAnalyticsDto>.SuccessResult(result));
    }

    [HasPermission(AppPermissions.ToeicExams.ViewAllSessions)]
    [HttpGet("{idOrSlug}/analytics/questions")]
    public async Task<ActionResult<ApiResponse<ToeicQuestionAnalyticsResponseDto>>> GetExamQuestionAnalytics(
        string idOrSlug,
        [FromQuery] ToeicQuestionsQueryParams queryParams,
        CancellationToken ct = default)
    {
        var result = await toeicAnalyticsService.GetQuestionAnalyticsAsync(idOrSlug, queryParams, ct);
        return Ok(ApiResponse<ToeicQuestionAnalyticsResponseDto>.SuccessResult(result));
    }

    [HasPermission(AppPermissions.ToeicExams.ViewAllSessions)]
    [HttpGet("{idOrSlug}/analytics/submissions")]
    public async Task<ActionResult<ApiResponse<PagedResult<ToeicRecentSubmissionDto>>>> GetExamRecentSubmissions(
        string idOrSlug,
        [FromQuery] ToeicSubmissionsQueryParams queryParams,
        CancellationToken ct = default)
    {
        var result = await toeicAnalyticsService.GetRecentSubmissionsAsync(idOrSlug, queryParams, ct);
        return Ok(ApiResponse<PagedResult<ToeicRecentSubmissionDto>>.SuccessResult(result));
    }

    [Authorize]
    [HttpGet("submissions")]
    public async Task<ActionResult<ApiResponse<PagedResult<ToeicSubmissionSummaryDto>>>> GetSubmissionHistory(
        [FromQuery] ToeicSubmissionHistoryParams queryParams,
        CancellationToken ct = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await toeicExamService.GetUserSubmissionHistoryAsync(userId, queryParams, ct);
        return Ok(ApiResponse<PagedResult<ToeicSubmissionSummaryDto>>.SuccessResult(result));
    }

    [Authorize]
    [HttpGet("submissions/{submissionId:guid}")]
    public async Task<ActionResult<ApiResponse<ToeicReviewDto>>> GetSubmissionReview(
        Guid submissionId,
        CancellationToken ct = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var canViewAll = await securityCache.HasPermissionAsync(
            userId, AppPermissions.ToeicExams.ViewAllSessions, ct);
        var review = await toeicExamService.GetSubmissionReviewAsync(submissionId, userId, canViewAll, ct);
        return Ok(ApiResponse<ToeicReviewDto>.SuccessResult(review));
    }

    [HasPermission(AppPermissions.ToeicExams.Create)]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<ToeicExamDetailDto>>> CreateExam(
        [FromBody] UpsertToeicExamRequest request,
        CancellationToken ct = default)
    {
        var created = await toeicExamService.CreateOrUpdateExamAsync(request, null, ct);
        return CreatedAtAction(
            nameof(GetExam),
            new { idOrSlug = created.Id },
            ApiResponse<ToeicExamDetailDto>.SuccessResult(created, "Tạo đề thi TOEIC thành công."));
    }

    [HasPermission(AppPermissions.ToeicExams.Update)]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<ToeicExamDetailDto>>> UpdateExam(
        Guid id,
        [FromBody] UpsertToeicExamRequest request,
        CancellationToken ct = default)
    {
        var updated = await toeicExamService.CreateOrUpdateExamAsync(request, id, ct);
        return Ok(ApiResponse<ToeicExamDetailDto>.SuccessResult(updated, "Cập nhật đề thi TOEIC thành công."));
    }

    [HasPermission(AppPermissions.ToeicExams.Delete)]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse>> DeleteExam(
        Guid id,
        CancellationToken ct = default)
    {
        await toeicExamService.DeleteExamAsync(id, ct);
        return Ok(ApiResponse.SuccessResult("Đã xóa đề thi TOEIC."));
    }

    [Authorize]
    [HttpGet("wrong-answers/summary")]
    public async Task<ActionResult<ApiResponse<ToeicWrongAnswerSummaryDto>>> GetWrongAnswerSummary(
        CancellationToken ct = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var summary = await toeicWrongAnswerService.GetSummaryAsync(userId, ct);
        return Ok(ApiResponse<ToeicWrongAnswerSummaryDto>.SuccessResult(summary));
    }

    [Authorize]
    [HttpGet("wrong-answers")]
    public async Task<ActionResult<ApiResponse<PagedResult<ToeicWrongQuestionItemDto>>>> GetWrongAnswers(
        [FromQuery] ToeicWrongAnswerParams queryParams,
        CancellationToken ct = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await toeicWrongAnswerService.GetPagedAsync(userId, queryParams, ct);
        return Ok(ApiResponse<PagedResult<ToeicWrongQuestionItemDto>>.SuccessResult(result));
    }

    [Authorize]
    [HttpGet("wrong-answers/drill")]
    public async Task<ActionResult<ApiResponse<ToeicWrongAnswerDrillDto>>> GetWrongAnswerDrill(
        [FromQuery] ToeicWrongAnswerDrillParams queryParams,
        CancellationToken ct = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await toeicWrongAnswerService.GetDrillAsync(userId, queryParams, ct);
        return Ok(ApiResponse<ToeicWrongAnswerDrillDto>.SuccessResult(result));
    }

    [Authorize]
    [HttpPost("wrong-answers/attempt")]
    public async Task<ActionResult<ApiResponse<ToeicWrongAnswerAttemptResultDto>>> SubmitWrongAnswerAttempt(
        [FromBody] SubmitWrongAnswerAttemptRequest request,
        CancellationToken ct = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await toeicWrongAnswerService.SubmitDrillAttemptAsync(userId, request, ct);
        return Ok(ApiResponse<ToeicWrongAnswerAttemptResultDto>.SuccessResult(result));
    }

    [Authorize]
    [HttpDelete("wrong-answers/{questionId:guid}")]
    public async Task<ActionResult<ApiResponse>> DeleteWrongQuestion(
        Guid questionId,
        CancellationToken ct = default)
    {
        var userId = CurrentUserId ?? throw new UnauthorizedException();
        await toeicWrongAnswerService.DeleteWrongQuestionAsync(userId, questionId, ct);
        return Ok(ApiResponse.SuccessResult("Đã xóa câu hỏi khỏi Sổ tay câu sai."));
    }
}

