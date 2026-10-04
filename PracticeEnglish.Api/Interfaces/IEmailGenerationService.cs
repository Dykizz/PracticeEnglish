using PracticeEnglish.Api.DTOs.Emails;

namespace PracticeEnglish.Api.Interfaces;

public interface IEmailGenerationService
{
    Task<GeneratedEmailResultDto> GenerateEmailAsync(
        GenerateEmailAiRequestDto request,
        CancellationToken cancellationToken = default);
}
