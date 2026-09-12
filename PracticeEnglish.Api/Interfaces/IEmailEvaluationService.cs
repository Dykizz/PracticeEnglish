using PracticeEnglish.Api.DTOs.Sentences;

namespace PracticeEnglish.Api.Interfaces;

public interface IEmailEvaluationService
{
    Task<SentenceEvaluationResultDto> EvaluateSentenceAsync(
        Guid emailPracticeId,
        EvaluateSentenceRequestDto request,
        string userId,
        CancellationToken cancellationToken = default);

    Task<WritingEvaluationResultDto> EvaluateFullWritingAsync(
        Guid emailPracticeId,
        EvaluateWritingRequestDto request,
        string userId,
        CancellationToken cancellationToken = default);
}
