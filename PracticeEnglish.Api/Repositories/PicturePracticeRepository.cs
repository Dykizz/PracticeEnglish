using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Pictures;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Repositories;

public class PicturePracticeRepository(AppDbContext context) : IPicturePracticeRepository
{
    public async Task<PagedResult<PicturePracticeSetSummaryDto>> GetPracticeSetsAsync(
        PictureSetParams setParams,
        string? userId = null)
    {
        var query = context.PicturePracticeSets
            .AsNoTracking()
            .Include(s => s.Topic)
            .Include(s => s.UserProgresses.Where(p => userId != null && p.UserId == userId))
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(setParams.TopicSlug))
        {
            query = query.Where(s => s.Topic != null && s.Topic.Slug == setParams.TopicSlug);
        }

        if (!string.IsNullOrWhiteSpace(setParams.SearchTerm))
        {
            var pattern = $"%{setParams.SearchTerm.Trim()}%";
            query = query.Where(s => EF.Functions.ILike(s.Title, pattern));
        }

        query = query.OrderBy(s => s.CreatedAt);

        return await query.ToPagedResultAsync(setParams, s => s.ToSummaryDto(userId));
    }

    public async Task<PicturePracticeSetDetailDto?> GetPracticeSetDetailByIdAsync(
        Guid setId,
        string? userId = null)
    {
        var set = await context.PicturePracticeSets
            .AsNoTracking()
            .Include(s => s.Topic)
            .Include(s => s.Sentences)
            .FirstOrDefaultAsync(s => s.Id == setId);

        if (set == null) return null;

        UserPictureSetProgressDto? progressDto = null;
        if (!string.IsNullOrEmpty(userId))
        {
            var progress = await context.UserPictureSetProgresses
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.UserId == userId && p.PracticeSetId == setId);

            progressDto = progress?.ToDto();
        }

        return set.ToDetailDto(progressDto);
    }

    public async Task<PictureSentence?> GetSentenceByIdAsync(
        Guid sentenceId,
        CancellationToken cancellationToken = default)
    {
        return await context.PictureSentences
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == sentenceId, cancellationToken);
    }

    public async Task<UserPictureSetProgress?> GetUserProgressAsync(string userId, Guid practiceSetId)
    {
        return await context.UserPictureSetProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.PracticeSetId == practiceSetId);
    }

    public async Task UpdateSentenceProgressAsync(
        string userId,
        Guid practiceSetId,
        int sentenceOrderIndex,
        CancellationToken cancellationToken = default)
    {
        var progress = await context.UserPictureSetProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.PracticeSetId == practiceSetId, cancellationToken);

        var set = await context.PicturePracticeSets
            .AsNoTracking()
            .Where(s => s.Id == practiceSetId)
            .Select(s => new { s.TotalQuestions })
            .FirstOrDefaultAsync(cancellationToken);

        int totalQuestions = set?.TotalQuestions ?? sentenceOrderIndex;
        int currentLastIndex = progress?.LastCompletedIndex ?? 0;

        int nextDoneIndex = (sentenceOrderIndex == currentLastIndex + 1)
            ? sentenceOrderIndex
            : currentLastIndex;

        if (progress == null)
        {
            progress = new UserPictureSetProgress
            {
                UserId = userId,
                PracticeSetId = practiceSetId,
                LastCompletedIndex = nextDoneIndex,
                IsCompleted = nextDoneIndex >= totalQuestions,
                LastPracticedAt = DateTime.UtcNow
            };
            await context.UserPictureSetProgresses.AddAsync(progress, cancellationToken);
        }
        else
        {
            progress.LastCompletedIndex = nextDoneIndex;
            progress.IsCompleted = progress.IsCompleted || nextDoneIndex >= totalQuestions;
            progress.LastPracticedAt = DateTime.UtcNow;
        }

        await context.SaveChangesAsync(cancellationToken);
    }
}
