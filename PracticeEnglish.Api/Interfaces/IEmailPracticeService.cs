using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Emails;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Interfaces;

public interface IEmailPracticeService
{
    Task<PagedResult<EmailPracticeSummaryDto>> GetEmailPracticesAsync(
        EmailPracticeParams queryParams,
        string? userId = null,
        CancellationToken cancellationToken = default);

    Task<EmailPracticeDetailDto> GetEmailPracticeDetailByIdAsync(
        Guid id,
        string? userId = null,
        CancellationToken cancellationToken = default);

    Task<EmailPractice?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<EmailPracticeSentence?> GetSentenceByIdAsync(
        Guid sentenceId,
        CancellationToken cancellationToken = default);

    Task<UserEmailPracticeProgress?> GetUserProgressAsync(
        string userId,
        Guid emailPracticeId,
        CancellationToken cancellationToken = default);

    Task UpdateSentenceProgressAsync(
        string userId,
        Guid emailPracticeId,
        int sentenceOrderIndex,
        CancellationToken cancellationToken = default);

    Task<PagedResult<EmailPracticeSubmissionSummaryDto>> GetSubmissionsAsync(
        string userId,
        EmailPracticeSubmissionParams queryParams,
        CancellationToken cancellationToken = default);

    Task<EmailPracticeSubmissionDetailDto> GetSubmissionDetailAsync(
        string userId,
        Guid submissionId,
        CancellationToken cancellationToken = default);

    Task AddSubmissionAsync(
        EmailPracticeSubmission submission,
        CancellationToken cancellationToken = default);

    Task<EmailPracticeDetailDto> CreateAsync(CreateEmailPracticeDto request);
    Task<EmailPracticeDetailDto> UpdateAsync(Guid id, UpdateEmailPracticeDto request);
    Task DeleteAsync(Guid id);
}
