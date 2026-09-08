using PracticeEnglish.Api.DTOs.Pictures;

namespace PracticeEnglish.Api.Interfaces;

public interface IPictureEvaluationService
{
    Task<PictureSentenceEvaluationResultDto> EvaluateSentenceAsync(
        Guid setId,
        EvaluatePictureSentenceRequestDto request,
        string userId,
        CancellationToken cancellationToken = default);
}
