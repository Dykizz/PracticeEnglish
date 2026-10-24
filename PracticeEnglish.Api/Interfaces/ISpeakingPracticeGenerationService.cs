using PracticeEnglish.Api.DTOs.Speaking;

namespace PracticeEnglish.Api.Interfaces;

public interface ISpeakingPracticeGenerationService
{
    Task<GeneratedSpeakingPracticeResultDto> GenerateSuggestionAsync(
        GenerateSpeakingPracticeSuggestionRequestDto request,
        CancellationToken cancellationToken = default);
}
