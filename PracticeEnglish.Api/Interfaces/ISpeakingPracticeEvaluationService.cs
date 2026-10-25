using PracticeEnglish.Api.DTOs.Speaking;

namespace PracticeEnglish.Api.Interfaces;

public interface ISpeakingPracticeEvaluationService
{
    Task<SpeakingStepsEvaluationResultDto> EvaluateStepsAsync(
        EvaluateSpeakingStepsRequestDto request,
        CancellationToken cancellationToken = default);

    Task<SpeakingStepsEvaluationResultDto> EvaluateSpeechAsync(
        EvaluateSpeakingSpeechFormRequestDto request,
        CancellationToken cancellationToken = default);
}
