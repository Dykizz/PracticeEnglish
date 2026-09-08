using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Pictures;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Interfaces;

public interface IPicturePracticeRepository
{
    Task<PagedResult<PicturePracticeSetSummaryDto>> GetPracticeSetsAsync(
        PictureSetParams setParams,
        string? userId = null);

    Task<PicturePracticeSetDetailDto?> GetPracticeSetDetailByIdAsync(
        Guid setId,
        string? userId = null);

    Task<PictureSentence?> GetSentenceByIdAsync(
        Guid sentenceId,
        CancellationToken cancellationToken = default);

    Task<UserPictureSetProgress?> GetUserProgressAsync(
        string userId,
        Guid practiceSetId);

    Task UpdateSentenceProgressAsync(
        string userId,
        Guid practiceSetId,
        int sentenceOrderIndex,
        CancellationToken cancellationToken = default);
}
