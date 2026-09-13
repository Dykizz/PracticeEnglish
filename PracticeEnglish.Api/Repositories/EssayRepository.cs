using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Essays;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Repositories;

public class EssayRepository(AppDbContext context) : IEssayRepository
{
    public async Task<PagedResult<EssaySummaryDto>> GetEssaysAsync(
        EssayParams essayParams,
        string? userId = null)
    {
        var query = context.Essays
            .AsNoTracking()
            .Include(e => e.UserProgresses.Where(p => userId != null && p.UserId == userId))
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(essayParams.TopicSlug))
        {
            query = query.Where(e => e.Topic != null && e.Topic.Slug == essayParams.TopicSlug);
        }

        if (!string.IsNullOrWhiteSpace(essayParams.SearchTerm))
        {
            var pattern = $"%{essayParams.SearchTerm.Trim()}%";
            query = query.Where(e =>
                EF.Functions.ILike(e.Title, pattern) ||
                EF.Functions.ILike(e.EnglishPrompt, pattern) ||
                EF.Functions.ILike(e.VietnamesePrompt, pattern));
        }

        query = query.OrderBy(e => e.CreatedAt);

        return await query.ToPagedResultAsync(essayParams, e => e.ToSummaryDto(userId));
    }

    public async Task<EssayDetailDto?> GetEssayDetailByIdAsync(Guid essayId, string? userId = null)
    {
        var essay = await context.Essays
            .AsNoTracking()
            .Include(e => e.Topic)
            .Include(e => e.Sentences)
            .FirstOrDefaultAsync(e => e.Id == essayId);

        if (essay == null) return null;

        UserProgressDto? progressDto = null;
        if (!string.IsNullOrEmpty(userId))
        {
            var progress = await context.UserEssayProgresses
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.UserId == userId && p.EssayId == essayId);

            progressDto = progress?.ToDto();
        }

        return essay.ToDetailDto(progressDto);
    }

    public async Task<Essay?> GetByIdAsync(Guid essayId)
    {
        return await context.Essays
            .AsNoTracking()
            .Include(e => e.Topic)
            .FirstOrDefaultAsync(e => e.Id == essayId);
    }

    public async Task<EssaySentence?> GetSentenceByIdAsync(Guid sentenceId, CancellationToken cancellationToken = default)
    {
        return await context.EssaySentences
            .Include(s => s.Essay)
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == sentenceId, cancellationToken);
    }

    public async Task<UserEssayProgress?> GetUserProgressAsync(string userId, Guid essayId)
    {
        return await context.UserEssayProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.EssayId == essayId);
    }

    public async Task UpdateSentenceProgressAsync(
        string userId,
        Guid essayId,
        int sentenceOrderIndex,
        CancellationToken cancellationToken = default)
    {
        var progress = await context.UserEssayProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.EssayId == essayId, cancellationToken);

        var essay = await context.Essays
            .AsNoTracking()
            .Where(e => e.Id == essayId)
            .Select(e => new { e.TotalSentences })
            .FirstOrDefaultAsync(cancellationToken);

        int totalSentences = essay?.TotalSentences ?? sentenceOrderIndex;
        int currentLastIndex = progress?.LastCompletedSentenceIndex ?? 0;

        int nextDoneIndex = (sentenceOrderIndex == currentLastIndex + 1)
            ? sentenceOrderIndex
            : currentLastIndex;

        if (progress == null)
        {
            progress = new UserEssayProgress
            {
                UserId = userId,
                EssayId = essayId,
                LastCompletedSentenceIndex = nextDoneIndex,
                IsCompleted = nextDoneIndex >= totalSentences,
                LastPracticedAt = DateTime.UtcNow
            };
            await context.UserEssayProgresses.AddAsync(progress, cancellationToken);
        }
        else
        {
            progress.LastCompletedSentenceIndex = nextDoneIndex;
            progress.IsCompleted = progress.IsCompleted || nextDoneIndex >= totalSentences;
            progress.LastPracticedAt = DateTime.UtcNow;
        }

        await context.SaveChangesAsync(cancellationToken);
    }

    public async Task<PagedResult<EssaySubmissionSummaryDto>> GetSubmissionsAsync(
        string userId,
        EssaySubmissionParams queryParams,
        CancellationToken cancellationToken = default)
    {
        var query = context.EssaySubmissions
            .AsNoTracking()
            .Include(s => s.Essay)
                .ThenInclude(e => e!.Topic)
            .Where(s => s.UserId == userId);

        if (queryParams.EssayId.HasValue && queryParams.EssayId.Value != Guid.Empty)
        {
            query = query.Where(s => s.EssayId == queryParams.EssayId.Value);
        }

        query = query.OrderByDescending(s => s.CreatedAt);

        return await query.ToPagedResultAsync(queryParams, s => new EssaySubmissionSummaryDto
        {
            Id = s.Id,
            EssayId = s.EssayId,
            EssayTitle = s.Essay != null ? s.Essay.Title : "Bài tập viết luận",
            TopicName = s.Essay?.Topic?.Name,
            Score = s.Score,
            WordCount = CountWords(s.UserContent),
            CreatedAt = s.CreatedAt
        });
    }

    public async Task<EssaySubmissionDetailDto?> GetSubmissionDetailAsync(
        string userId,
        Guid submissionId,
        CancellationToken cancellationToken = default)
    {
        var submission = await context.EssaySubmissions
            .AsNoTracking()
            .Include(s => s.Essay)
                .ThenInclude(e => e!.Topic)
            .FirstOrDefaultAsync(s => s.Id == submissionId && s.UserId == userId, cancellationToken);

        if (submission == null) return null;

        return new EssaySubmissionDetailDto
        {
            Id = submission.Id,
            EssayId = submission.EssayId,
            EssayTitle = submission.Essay != null ? submission.Essay.Title : "Bài tập viết luận",
            TopicName = submission.Essay?.Topic?.Name,
            UserContent = submission.UserContent,
            Score = submission.Score,
            WordCount = CountWords(submission.UserContent),
            Feedback = submission.Feedback,
            FinalText = submission.FinalText,
            FinalTextVietnamese = submission.FinalTextVietnamese,
            CreatedAt = submission.CreatedAt
        };
    }

    public async Task AddSubmissionAsync(
        EssaySubmission submission,
        CancellationToken cancellationToken = default)
    {
        context.EssaySubmissions.Add(submission);
        await context.SaveChangesAsync(cancellationToken);
    }

    private static int CountWords(string content)
    {
        if (string.IsNullOrWhiteSpace(content)) return 0;
        return content.Trim().Split(new[] { ' ', '\r', '\n', '\t' }, StringSplitOptions.RemoveEmptyEntries).Length;
    }
}
