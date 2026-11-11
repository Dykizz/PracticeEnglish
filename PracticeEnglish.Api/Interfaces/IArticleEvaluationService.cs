using PracticeEnglish.Api.DTOs.Articles;

namespace PracticeEnglish.Api.Interfaces;

public interface IArticleEvaluationService
{
    Task<SentenceEvaluationResultDto> EvaluateSentenceAsync(
        Guid articleId,
        EvaluateSentenceRequestDto request,
        string userId,
        CancellationToken cancellationToken = default);

    Task<WritingEvaluationResultDto> EvaluateFullWritingAsync(
        Guid articleId,
        EvaluateWritingRequestDto request,
        string userId,
        CancellationToken cancellationToken = default);
}

