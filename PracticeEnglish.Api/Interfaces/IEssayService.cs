using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Essays;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Interfaces;

public interface IEssayService
{
    Task<PagedResult<EssaySummaryDto>> GetEssaysAsync(EssayParams essayParams, string? userId = null);
    Task<EssayDetailDto> GetEssayDetailByIdAsync(Guid essayId, string? userId = null);
    Task<Essay?> GetByIdAsync(Guid essayId);
    Task<EssaySentence?> GetSentenceByIdAsync(Guid sentenceId, CancellationToken cancellationToken = default);
    Task<UserEssayProgress?> GetUserProgressAsync(string userId, Guid essayId);
    Task UpdateSentenceProgressAsync(string userId, Guid essayId, int sentenceOrderIndex, CancellationToken cancellationToken = default);

    Task<PagedResult<EssaySubmissionSummaryDto>> GetSubmissionsAsync(string userId, EssaySubmissionParams queryParams, CancellationToken cancellationToken = default);
    Task<EssaySubmissionDetailDto> GetSubmissionDetailAsync(string userId, Guid submissionId, CancellationToken cancellationToken = default);
    Task AddSubmissionAsync(EssaySubmission submission, CancellationToken cancellationToken = default);

    Task<EssayDetailDto> CreateAsync(CreateEssayDto request);
    Task<EssayDetailDto> UpdateAsync(Guid id, UpdateEssayDto request);
    Task DeleteAsync(Guid id);
}
