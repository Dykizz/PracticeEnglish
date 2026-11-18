using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.AudioJobs;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Decks;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Services.Background;

namespace PracticeEnglish.Api.Controllers;

[Route("api/decks")]
public class DecksController(
    IDeckService deckService,
    ISrsStudyService srsService,
    IUserSecurityCacheService securityCache
) : BaseApiController
{
    private async Task<bool> CanManageDecksAsync(CancellationToken ct)
    {
        return await securityCache.HasPermissionAsync(CurrentUserId, AppPermissions.Decks.ViewAll, ct)
            || await securityCache.HasPermissionAsync(CurrentUserId, AppPermissions.Decks.CreateSystem, ct)
            || await securityCache.HasPermissionAsync(CurrentUserId, AppPermissions.Decks.UpdateSystem, ct);
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<DeckSummaryDto>>>> GetDecks(
        [FromQuery] DeckParams queryParams, CancellationToken ct)
    {
        var isAdmin = await CanManageDecksAsync(ct);
        var result = await deckService.GetDecksAsync(CurrentUserId, queryParams, isAdmin, ct);
        return Ok(ApiResponse<PagedResult<DeckSummaryDto>>.SuccessResult(result));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<DeckDetailDto>>> GetById(
        Guid id, CancellationToken ct)
    {
        var isAdmin = await CanManageDecksAsync(ct);
        var detail = await deckService.GetDeckDetailAsync(id, CurrentUserId, isAdmin, ct);
        return Ok(ApiResponse<DeckDetailDto>.SuccessResult(detail));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<DeckSummaryDto>>> Create(
        [FromBody] CreateDeckDto request, CancellationToken ct)
    {
        var isAdmin = await securityCache.HasPermissionAsync(CurrentUserId, AppPermissions.Decks.CreateSystem, ct);
        var deck = await deckService.CreateDeckAsync(CurrentUserId, isAdmin, request, ct);
        return CreatedAtAction(nameof(GetById), new { id = deck.Id },
            ApiResponse<DeckSummaryDto>.SuccessResult(deck, "Tạo bộ từ vựng mới thành công."));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<DeckSummaryDto>>> Update(
        Guid id, [FromBody] UpdateDeckDto request, CancellationToken ct)
    {
        var isAdmin = await securityCache.HasPermissionAsync(CurrentUserId, AppPermissions.Decks.UpdateSystem, ct);
        var deck = await deckService.UpdateDeckAsync(id, CurrentUserId, isAdmin, request, ct);
        return Ok(ApiResponse<DeckSummaryDto>.SuccessResult(deck, "Cập nhật bộ từ vựng thành công."));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse>> Delete(
        Guid id, CancellationToken ct)
    {
        var isAdmin = await securityCache.HasPermissionAsync(CurrentUserId, AppPermissions.Decks.DeleteSystem, ct);
        await deckService.DeleteDeckAsync(id, CurrentUserId, isAdmin, ct);
        return Ok(ApiResponse.SuccessResult("Xóa bộ từ vựng thành công."));
    }

    [HasPermission(AppPermissions.Decks.Publish)]
    [HttpPatch("{id:guid}/toggle-public")]
    public async Task<ActionResult<ApiResponse<bool>>> TogglePublic(
        Guid id, CancellationToken ct)
    {
        var isPublic = await deckService.TogglePublicAsync(id, ct);
        var msg = isPublic ? "Đã công khai bộ từ vựng." : "Đã chuyển bộ từ vựng về bản nháp.";
        return Ok(ApiResponse<bool>.SuccessResult(isPublic, msg));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpPost("{id:guid}/words")]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<DeckWordDto>>>> AddWords(
        Guid id, [FromBody] AddWordsToDeckDto request, CancellationToken ct)
    {
        var isAdmin = await securityCache.HasPermissionAsync(CurrentUserId, AppPermissions.Decks.UpdateSystem, ct);
        var added = await deckService.AddWordsToDeckAsync(id, CurrentUserId, isAdmin, request, ct);
        return Ok(ApiResponse<IReadOnlyList<DeckWordDto>>.SuccessResult(added, $"Đã thêm {added.Count} từ vựng vào bộ thẻ thành công."));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpPost("{id:guid}/words/from-vocabularies")]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<DeckWordDto>>>> AddWordsFromVocabularies(
        Guid id, [FromBody] AddWordsByIdsDto request, CancellationToken ct)
    {
        var isAdmin = await securityCache.HasPermissionAsync(CurrentUserId, AppPermissions.Decks.UpdateSystem, ct);
        var added = await deckService.AddWordsByIdsToDeckAsync(id, CurrentUserId, isAdmin, request, ct);
        return Ok(ApiResponse<IReadOnlyList<DeckWordDto>>.SuccessResult(added, $"Đã thêm {added.Count} từ vựng vào bộ thẻ thành công."));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpPost("{id:guid}/words/single")]
    public async Task<ActionResult<ApiResponse<DeckWordDto>>> AddSingleWord(
        Guid id, [FromBody] DTOs.Vocabularies.CreateVocabularyDto request, CancellationToken ct)
    {
        var isAdmin = await securityCache.HasPermissionAsync(CurrentUserId, AppPermissions.Decks.UpdateSystem, ct);
        var added = await deckService.AddSingleWordToDeckAsync(id, CurrentUserId, isAdmin, request, ct);
        return Ok(ApiResponse<DeckWordDto>.SuccessResult(added, "Đã thêm từ vựng vào bộ thẻ thành công."));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpDelete("{id:guid}/words/{vocabId:guid}")]
    public async Task<ActionResult<ApiResponse>> RemoveWord(
        Guid id, Guid vocabId, CancellationToken ct)
    {
        var isAdmin = await securityCache.HasPermissionAsync(CurrentUserId, AppPermissions.Decks.UpdateSystem, ct);
        await deckService.RemoveWordFromDeckAsync(id, vocabId, CurrentUserId, isAdmin, ct);
        return Ok(ApiResponse.SuccessResult("Đã xóa từ vựng khỏi bộ thẻ thành công."));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpPatch("{id:guid}/words/reorder")]
    public async Task<ActionResult<ApiResponse>> ReorderWords(
        Guid id, [FromBody] ReorderDeckWordsDto request, CancellationToken ct)
    {
        var isAdmin = await securityCache.HasPermissionAsync(CurrentUserId, AppPermissions.Decks.UpdateSystem, ct);
        await deckService.ReorderWordsAsync(id, CurrentUserId, isAdmin, request, ct);
        return Ok(ApiResponse.SuccessResult("Đã cập nhật thứ tự từ vựng thành công."));
    }

    [Authorize]
    [HttpPatch("vocabularies/{vocabId:guid}/state")]
    public async Task<ActionResult<ApiResponse<UserVocabProgressDto>>> UpdateWordState(
        Guid vocabId, [FromBody] UpdateWordProgressStateDto request, CancellationToken ct)
    {
        var result = await srsService.UpdateWordStateAsync(CurrentUserId!, vocabId, request, ct);
        return Ok(ApiResponse<UserVocabProgressDto>.SuccessResult(result, "Cập nhật trạng thái từ vựng thành công."));
    }

    [Authorize]
    [HttpGet("study-queue/due")]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<StudyCardDto>>>> GetDailyDueQueue(
        [FromQuery] int limit = 50, CancellationToken ct = default)
    {
        var queue = await srsService.GetDailyDueQueueAsync(CurrentUserId!, limit, ct);
        return Ok(ApiResponse<IReadOnlyList<StudyCardDto>>.SuccessResult(queue));
    }

    [Authorize]
    [HttpGet("{id:guid}/study-queue")]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<StudyCardDto>>>> GetStudyQueue(
        Guid id, [FromQuery] StudyQueueFilter filter = StudyQueueFilter.Standard, [FromQuery] int limit = 20, CancellationToken ct = default)
    {
        var queue = await srsService.GetStudyQueueAsync(id, CurrentUserId!, filter, limit, ct);
        return Ok(ApiResponse<IReadOnlyList<StudyCardDto>>.SuccessResult(queue));
    }

    [Authorize]
    [HttpGet("study/distractor-pool")]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<QuizDistractorItemDto>>>> GetDistractorPool(
        [FromQuery] int limit = 40, CancellationToken ct = default)
    {
        var pool = await srsService.GetDistractorPoolAsync(limit, ct);
        return Ok(ApiResponse<IReadOnlyList<QuizDistractorItemDto>>.SuccessResult(pool));
    }

    [Authorize]
    [HttpPost("study/rate")]
    public async Task<ActionResult<ApiResponse<UserVocabProgressDto>>> RecordRating(
        [FromBody] RecordStudyRatingDto request, CancellationToken ct)
    {
        var progress = await srsService.RecordRatingAsync(CurrentUserId!, request, ct);
        return Ok(ApiResponse<UserVocabProgressDto>.SuccessResult(progress, "Ghi nhận kết quả ôn tập thành công."));
    }

    [Authorize]
    [HttpGet("streak-stats")]
    public async Task<ActionResult<ApiResponse<StudyStreakDto>>> GetStreakStats(CancellationToken ct)
    {
        var stats = await srsService.GetStreakStatsAsync(CurrentUserId!, ct);
        return Ok(ApiResponse<StudyStreakDto>.SuccessResult(stats));
    }

    [Authorize]
    [HttpPatch("daily-goal")]
    public async Task<ActionResult<ApiResponse<int>>> UpdateDailyGoal(
        [FromBody] UpdateDailyGoalDto request, CancellationToken ct)
    {
        var updatedGoal = await srsService.UpdateDailyGoalAsync(CurrentUserId!, request.DailyGoal, ct);
        return Ok(ApiResponse<int>.SuccessResult(updatedGoal, "Cập nhật mục tiêu học mỗi ngày thành công."));
    }

    [Authorize]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpPost("{id:guid}/generate-audio-job")]
    public async Task<ActionResult<ApiResponse<AudioJobStatusDto>>> GenerateAudioJob(
        Guid id,
        [FromServices] AudioGenerationQueue audioQueue,
        [FromServices] AudioJobStateStore stateStore,
        [FromServices] AppDbContext dbContext,
        CancellationToken ct)
    {
        var deckExists = await dbContext.Decks.AnyAsync(d => d.Id == id, ct);
        if (!deckExists)
        {
            return NotFound(ApiResponse<AudioJobStatusDto>.FailureResult("Không tìm thấy bộ từ vựng."));
        }

        var existingJob = stateStore.GetLatestJobByTarget(AudioJobTargetType.Deck, id);
        if (existingJob is { Status: AudioJobStatus.Pending or AudioJobStatus.Processing })
        {
            return Ok(ApiResponse<AudioJobStatusDto>.SuccessResult(existingJob, "Tiến trình sinh audio cho bộ thẻ này đang được xử lý ngầm."));
        }

        var count = await dbContext.DeckVocabularies
            .Where(dv => dv.DeckId == id &&
                         !string.IsNullOrWhiteSpace(dv.Vocabulary.Example) &&
                         string.IsNullOrWhiteSpace(dv.Vocabulary.ExampleAudioUrl))
            .CountAsync(ct);

        if (count == 0)
        {
            return BadRequest(ApiResponse<AudioJobStatusDto>.FailureResult("Tất cả câu ví dụ trong bộ thẻ đều đã có audio."));
        }

        var jobId = Guid.NewGuid();
        var tracker = stateStore.CreateJob(jobId, AudioJobTargetType.Deck, id, count);
        await audioQueue.EnqueueAsync(new AudioJobRequest(jobId, AudioJobTargetType.Deck, id), ct);

        return Accepted(ApiResponse<AudioJobStatusDto>.SuccessResult(tracker.ToDto(), $"Đã đưa {count} câu ví dụ vào hàng đợi sinh audio ngầm."));
    }
}

