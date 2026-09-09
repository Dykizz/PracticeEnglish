using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Emails;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Repositories;

public class EmailPracticeRepository(AppDbContext context) : IEmailPracticeRepository
{
    public async Task<PagedResult<EmailPracticeSummaryDto>> GetEmailPracticesAsync(
        EmailPracticeParams queryParams,
        string? userId = null,
        CancellationToken cancellationToken = default)
    {
        var query = context.EmailPractices
            .AsNoTracking()
            .Include(e => e.UserProgresses.Where(p => userId != null && p.UserId == userId))
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(queryParams.SearchTerm))
        {
            var pattern = $"%{queryParams.SearchTerm.Trim()}%";
            query = query.Where(e =>
                EF.Functions.ILike(e.Title, pattern));
        }

        query = query.OrderBy(e => e.CreatedAt);

        return await query.ToPagedResultAsync(
            queryParams,
            e => e.ToSummaryDto(userId));
    }

    public async Task<EmailPracticeDetailDto?> GetEmailPracticeDetailByIdAsync(
        Guid id,
        string? userId = null,
        CancellationToken cancellationToken = default)
    {
        var emailPractice = await context.EmailPractices
            .AsNoTracking()
            .Include(e => e.Sentences)
            .FirstOrDefaultAsync(e => e.Id == id, cancellationToken);

        if (emailPractice == null)
        {
            return null;
        }

        UserEmailPracticeProgressDto? progressDto = null;
        if (!string.IsNullOrEmpty(userId))
        {
            var progress = await context.UserEmailPracticeProgresses
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.UserId == userId && p.EmailPracticeId == id, cancellationToken);

            progressDto = progress?.ToDto();
        }

        return emailPractice.ToDetailDto(progressDto);
    }

    public async Task<EmailPracticeSentence?> GetSentenceByIdAsync(
        Guid sentenceId,
        CancellationToken cancellationToken = default)
    {
        return await context.EmailPracticeSentences
            .AsNoTracking()
            .Include(s => s.EmailPractice)
            .FirstOrDefaultAsync(s => s.Id == sentenceId, cancellationToken);
    }

    public async Task<UserEmailPracticeProgress?> GetUserProgressAsync(
        string userId,
        Guid emailPracticeId,
        CancellationToken cancellationToken = default)
    {
        return await context.UserEmailPracticeProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.EmailPracticeId == emailPracticeId, cancellationToken);
    }

    public async Task UpdateSentenceProgressAsync(
        string userId,
        Guid emailPracticeId,
        int sentenceOrderIndex,
        CancellationToken cancellationToken = default)
    {
        var progress = await context.UserEmailPracticeProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.EmailPracticeId == emailPracticeId, cancellationToken);

        var emailPractice = await context.EmailPractices
            .AsNoTracking()
            .Where(e => e.Id == emailPracticeId)
            .Select(e => new { e.TotalSentences })
            .FirstOrDefaultAsync(cancellationToken);

        int totalSentences = emailPractice?.TotalSentences ?? sentenceOrderIndex;
        int currentLastIndex = progress?.LastCompletedSentenceIndex ?? 0;

        int nextDoneIndex = Math.Max(currentLastIndex, sentenceOrderIndex);

        if (progress == null)
        {
            progress = new UserEmailPracticeProgress
            {
                UserId = userId,
                EmailPracticeId = emailPracticeId,
                LastCompletedSentenceIndex = nextDoneIndex,
                IsCompleted = nextDoneIndex >= totalSentences,
                LastPracticedAt = DateTime.UtcNow
            };
            await context.UserEmailPracticeProgresses.AddAsync(progress, cancellationToken);
        }
        else
        {
            progress.LastCompletedSentenceIndex = nextDoneIndex;
            progress.IsCompleted = progress.IsCompleted || nextDoneIndex >= totalSentences;
            progress.LastPracticedAt = DateTime.UtcNow;
        }

        await context.SaveChangesAsync(cancellationToken);
    }
}
