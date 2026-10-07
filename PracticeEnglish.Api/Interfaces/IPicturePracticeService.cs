using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Pictures;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Interfaces;

public interface IPicturePracticeService
{
    Task<PagedResult<PicturePracticeSetSummaryDto>> GetPracticeSetsAsync(
        PictureSetParams setParams,
        string? userId = null,
        CancellationToken cancellationToken = default);

    Task<PicturePracticeSetDetailDto> GetPracticeSetDetailByIdAsync(
        Guid setId,
        string? userId = null,
        CancellationToken cancellationToken = default);

    Task<PicturePracticeSet?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<PictureSentence?> GetSentenceByIdAsync(
        Guid sentenceId,
        CancellationToken cancellationToken = default);

    Task<UserPictureSetProgress?> GetUserProgressAsync(
        string userId,
        Guid practiceSetId,
        CancellationToken cancellationToken = default);

    Task UpdateSentenceProgressAsync(
        string userId,
        Guid practiceSetId,
        int sentenceOrderIndex,
        CancellationToken cancellationToken = default);

    Task<PicturePracticeSetDetailDto> CreateAsync(
        CreatePicturePracticeSetDto request,
        CancellationToken cancellationToken = default);

    Task<PicturePracticeSetDetailDto> UpdateAsync(
        Guid id,
        UpdatePicturePracticeSetDto request,
        CancellationToken cancellationToken = default);

    Task DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<PicturePracticeSubmissionDto> SubmitPracticeSetAsync(
        string userId,
        Guid setId,
        SubmitPicturePracticeSetRequestDto request,
        CancellationToken cancellationToken = default);
}
