using PracticeEnglish.Api.DTOs.Essays;

namespace PracticeEnglish.Api.Interfaces;

public interface IEssayGenerationService
{
    Task<GeneratedEssayResultDto> GenerateEssayAsync(
        GenerateEssayAiRequestDto request,
        CancellationToken cancellationToken = default);
}
