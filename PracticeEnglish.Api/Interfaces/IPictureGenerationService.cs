using PracticeEnglish.Api.DTOs.Pictures;

namespace PracticeEnglish.Api.Interfaces;

public interface IPictureGenerationService
{
    Task<GeneratedPictureSentenceResultDto> GenerateSentenceAsync(
        GeneratePictureSentenceRequestDto request,
        CancellationToken cancellationToken = default);
}
