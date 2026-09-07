using PracticeEnglish.Api.DTOs.Essays;

namespace PracticeEnglish.Api.Interfaces;

public interface IEssayEvaluationService
{
    Task<SentenceEvaluationResultDto> EvaluateSentenceAsync(
        Guid essayId,
        EvaluateSentenceRequestDto request,
        string userId,
        CancellationToken cancellationToken = default);
}
