using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Speaking;

namespace PracticeEnglish.Api.Interfaces;

public interface ISpeakingPracticeService
{
    Task<PagedResult<SpeakingPracticeDetailDto>> GetAllAsync(SpeakingSetParams queryParams, CancellationToken cancellationToken);
    Task<SpeakingPracticeDetailDto> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<SpeakingPracticeDetailDto> CreateAsync(CreateSpeakingPracticeRequestDto request, CancellationToken cancellationToken);
    Task<SpeakingPracticeDetailDto> UpdateAsync(Guid id, UpdateSpeakingPracticeRequestDto request, CancellationToken cancellationToken);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken);
}
