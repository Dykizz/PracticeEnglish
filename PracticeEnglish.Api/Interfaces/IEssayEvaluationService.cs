using PracticeEnglish.Api.DTOs.Sentences;

namespace PracticeEnglish.Api.Interfaces;

public interface IEssayEvaluationService
{
    Task<SentenceEvaluationResultDto> EvaluateSentenceAsync(
        Guid essayId,
        EvaluateSentenceRequestDto request,
        string userId,
        CancellationToken cancellationToken = default);

    Task<WritingEvaluationResultDto> EvaluateFullWritingAsync(
        Guid essayId,
        EvaluateWritingRequestDto request,
        string userId,
        CancellationToken cancellationToken = default);
}
