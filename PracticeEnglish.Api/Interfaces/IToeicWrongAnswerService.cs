using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Toeic;

namespace PracticeEnglish.Api.Interfaces;

public interface IToeicWrongAnswerService
{
    Task<ToeicWrongAnswerSummaryDto> GetSummaryAsync(
        string userId,
        CancellationToken ct = default);

    Task<PagedResult<ToeicWrongQuestionItemDto>> GetPagedAsync(
        string userId,
        ToeicWrongAnswerParams queryParams,
        CancellationToken ct = default);

    Task<ToeicWrongAnswerDrillDto> GetDrillAsync(
        string userId,
        ToeicWrongAnswerDrillParams queryParams,
        CancellationToken ct = default);

    Task<ToeicWrongAnswerAttemptResultDto> SubmitDrillAttemptAsync(
        string userId,
        SubmitWrongAnswerAttemptRequest request,
        CancellationToken ct = default);

    Task DeleteWrongQuestionAsync(
        string userId,
        Guid questionId,
        CancellationToken ct = default);
}
