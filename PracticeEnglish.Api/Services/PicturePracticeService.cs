using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Pictures;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class PicturePracticeService(
    AppDbContext context,
    IRedisCacheService cache) : IPicturePracticeService
{
    public async Task<PagedResult<PicturePracticeSetSummaryDto>> GetPracticeSetsAsync(
        PictureSetParams setParams,
        string? userId = null,
        CancellationToken cancellationToken = default)
    {
        var query = context.PicturePracticeSets
            .AsNoTracking()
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

        if (!string.IsNullOrWhiteSpace(setParams.SortBy))
        {
            var isDesc = setParams.IsDescending ?? true;
            query = setParams.SortBy.Trim().ToLowerInvariant() switch
            {
                "title" => isDesc
                    ? query.OrderByDescending(s => s.Title).ThenByDescending(s => s.CreatedAt)
                    : query.OrderBy(s => s.Title).ThenByDescending(s => s.CreatedAt),
                "totalquestions" => isDesc
                    ? query.OrderByDescending(s => s.TotalQuestions).ThenByDescending(s => s.CreatedAt)
                    : query.OrderBy(s => s.TotalQuestions).ThenByDescending(s => s.CreatedAt),
                "totalsubmissions" => isDesc
                    ? query.OrderByDescending(s => s.Submissions.Count()).ThenByDescending(s => s.CreatedAt)
                    : query.OrderBy(s => s.Submissions.Count()).ThenByDescending(s => s.CreatedAt),
                "createdat" => isDesc
                    ? query.OrderByDescending(s => s.CreatedAt)
                    : query.OrderBy(s => s.CreatedAt),
                _ => isDesc
                    ? query.OrderByDescending(s => s.CreatedAt)
                    : query.OrderBy(s => s.CreatedAt)
            };
        }
        else
        {
            var isDesc = setParams.IsDescending ?? false;
            query = isDesc
                ? query.OrderByDescending(s => s.CreatedAt)
                : query.OrderBy(s => s.CreatedAt);
        }

        var projectedQuery = query.Select(s => new PicturePracticeSetSummaryDto
        {
            Id = s.Id,
            TopicId = s.TopicId,
            TopicName = s.Topic != null ? s.Topic.Name : null,
            Title = s.Title,
            TotalQuestions = s.TotalQuestions,
            TotalSubmissions = s.Submissions.Count(),
            CreatedAt = s.CreatedAt,
            UserProgress = userId != null
                ? s.UserProgresses
                    .Where(p => p.UserId == userId)
                    .OrderByDescending(p => p.LastPracticedAt)
                    .Select(p => new UserPictureSetProgressDto
                    {
                        LastCompletedIndex = p.LastCompletedIndex,
                        IsCompleted = p.IsCompleted,
                        LastPracticedAt = p.LastPracticedAt
                    })
                    .FirstOrDefault()
                : null
        });

        return await projectedQuery.ToPagedResultAsync(setParams);
    }

    public async Task<PicturePracticeSetDetailDto> GetPracticeSetDetailByIdAsync(
        Guid setId,
        string? userId = null,
        CancellationToken cancellationToken = default)
    {
        var detail = await cache.GetOrSetAsync(
            CacheKeys.PicturePractice.Detail(setId),
            async ct =>
            {
                var set = await context.PicturePracticeSets
                    .AsNoTracking()
                    .Include(s => s.Topic)
                    .Include(s => s.Sentences)
                    .FirstOrDefaultAsync(s => s.Id == setId, ct)
                    ?? throw new NotFoundException("Không tìm thấy bộ đề luyện tập.");

                return set.ToDetailDto(null);
            },
            CacheKeys.PicturePractice.Ttl,
            [CacheKeys.PicturePractice.SetTag(setId)],
            cancellationToken);

        if (!string.IsNullOrEmpty(userId))
        {
            var progress = await context.UserPictureSetProgresses
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.UserId == userId && p.PracticeSetId == setId, cancellationToken);

            detail.UserProgress = progress?.ToDto();
        }

        return detail;
    }

    public async Task<PicturePracticeSet?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        return await context.PicturePracticeSets
            .AsNoTracking()
            .Include(s => s.Topic)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);
    }

    public async Task<PictureSentence?> GetSentenceByIdAsync(
        Guid sentenceId,
        CancellationToken cancellationToken = default)
    {
        return await context.PictureSentences
            .AsNoTracking()
            .Include(s => s.PracticeSet)
            .FirstOrDefaultAsync(s => s.Id == sentenceId, cancellationToken);
    }

    public async Task<UserPictureSetProgress?> GetUserProgressAsync(
        string userId,
        Guid practiceSetId,
        CancellationToken cancellationToken = default)
    {
        return await context.UserPictureSetProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.PracticeSetId == practiceSetId, cancellationToken);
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
        ApplySentenceProgress(progress, userId, practiceSetId, sentenceOrderIndex, totalQuestions, out var createdProgress);
        if (createdProgress != null)
        {
            await context.UserPictureSetProgresses.AddAsync(createdProgress, cancellationToken);
        }

        try
        {
            await context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException)
        {
            context.ChangeTracker.Clear();
            var existing = await context.UserPictureSetProgresses
                .FirstOrDefaultAsync(p => p.UserId == userId && p.PracticeSetId == practiceSetId, cancellationToken);

            if (existing == null) throw;

            ApplySentenceProgress(existing, userId, practiceSetId, sentenceOrderIndex, totalQuestions, out _);
            await context.SaveChangesAsync(cancellationToken);
        }
    }

    private static void ApplySentenceProgress(
        UserPictureSetProgress? existing,
        string userId,
        Guid practiceSetId,
        int sentenceOrderIndex,
        int totalQuestions,
        out UserPictureSetProgress? created)
    {
        int currentLastIndex = existing?.LastCompletedIndex ?? 0;
        int nextDoneIndex = (sentenceOrderIndex == currentLastIndex + 1)
            ? sentenceOrderIndex
            : currentLastIndex;

        if (existing == null)
        {
            created = new UserPictureSetProgress
            {
                UserId = userId,
                PracticeSetId = practiceSetId,
                LastCompletedIndex = nextDoneIndex,
                IsCompleted = nextDoneIndex >= totalQuestions,
                LastPracticedAt = DateTime.UtcNow
            };
            return;
        }

        created = null;
        existing.LastCompletedIndex = nextDoneIndex;
        existing.IsCompleted = existing.IsCompleted || nextDoneIndex >= totalQuestions;
        existing.LastPracticedAt = DateTime.UtcNow;
    }

    public async Task<PicturePracticeSetDetailDto> CreateAsync(
        CreatePicturePracticeSetDto request,
        CancellationToken cancellationToken = default)
    {
        if (request.TopicId.HasValue)
        {
            var topicExists = await context.Topics.AnyAsync(t => t.Id == request.TopicId.Value, cancellationToken);
            if (!topicExists)
            {
                throw new NotFoundException($"Không tìm thấy chủ đề với ID '{request.TopicId.Value}'.");
            }
        }

        var set = new PicturePracticeSet
        {
            Id = Guid.NewGuid(),
            TopicId = request.TopicId,
            Title = request.Title.Trim(),
            TotalQuestions = request.Sentences.Count > 0 ? request.Sentences.Count : 5,
            CreatedAt = DateTime.UtcNow
        };

        if (request.Sentences.Count > 0)
        {
            int orderIndex = 1;
            foreach (var s in request.Sentences.OrderBy(x => x.OrderIndex))
            {
                set.Sentences.Add(new PictureSentence
                {
                    Id = Guid.NewGuid(),
                    PracticeSetId = set.Id,
                    OrderIndex = orderIndex++,
                    ImageUrl = s.ImageUrl.Trim(),
                    ContextDescription = s.ContextDescription.Trim(),
                    FirstWord = s.FirstWord.Trim(),
                    SecondWord = s.SecondWord.Trim(),
                    Explanation = s.Explanation?.Trim(),
                    SampleAnswers = s.SampleAnswers.Select(a => new PictureSampleAnswer
                    {
                        English = a.English.Trim(),
                        Vietnamese = a.Vietnamese.Trim()
                    }).ToList()
                });
            }
        }

        context.PicturePracticeSets.Add(set);
        await context.SaveChangesAsync(cancellationToken);
        await cache.RemoveByTagAsync(CacheKeys.Topics.AllTopicsTag, cancellationToken);

        return await GetPracticeSetDetailByIdAsync(set.Id, cancellationToken: cancellationToken);
    }

    public async Task<PicturePracticeSetDetailDto> UpdateAsync(
        Guid id,
        UpdatePicturePracticeSetDto request,
        CancellationToken cancellationToken = default)
    {
        var set = await context.PicturePracticeSets
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Không tìm thấy bộ đề luyện tập với ID '{id}'.");

        if (request.TopicId.HasValue)
        {
            var topicExists = await context.Topics.AnyAsync(t => t.Id == request.TopicId.Value, cancellationToken);
            if (!topicExists)
            {
                throw new NotFoundException($"Không tìm thấy chủ đề với ID '{request.TopicId.Value}'.");
            }
        }

        set.TopicId = request.TopicId;
        set.Title = request.Title.Trim();
        set.TotalQuestions = request.Sentences.Count > 0 ? request.Sentences.Count : set.TotalQuestions;

        await context.PictureSentences
            .Where(s => s.PracticeSetId == id)
            .ExecuteDeleteAsync(cancellationToken);

        if (request.Sentences.Count > 0)
        {
            int orderIndex = 1;
            var newSentences = request.Sentences
                .OrderBy(x => x.OrderIndex)
                .Select(s => new PictureSentence
                {
                    Id = Guid.NewGuid(),
                    PracticeSetId = set.Id,
                    OrderIndex = orderIndex++,
                    ImageUrl = s.ImageUrl.Trim(),
                    ContextDescription = s.ContextDescription.Trim(),
                    FirstWord = s.FirstWord.Trim(),
                    SecondWord = s.SecondWord.Trim(),
                    Explanation = s.Explanation?.Trim(),
                    SampleAnswers = s.SampleAnswers.Select(a => new PictureSampleAnswer
                    {
                        English = a.English.Trim(),
                        Vietnamese = a.Vietnamese.Trim()
                    }).ToList()
                })
                .ToList();

            await context.PictureSentences.AddRangeAsync(newSentences, cancellationToken);
        }

        await context.SaveChangesAsync(cancellationToken);
        await cache.RemoveByTagAsync(CacheKeys.Topics.AllTopicsTag, cancellationToken);
        await cache.RemoveByTagAsync(CacheKeys.PicturePractice.SetTag(id), cancellationToken);

        return await GetPracticeSetDetailByIdAsync(set.Id, cancellationToken: cancellationToken);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var set = await context.PicturePracticeSets
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Không tìm thấy bộ đề luyện tập với ID '{id}'.");

        var hasSubmissions = await context.PicturePracticeSubmissions.AnyAsync(s => s.PracticeSetId == id, cancellationToken);
        if (hasSubmissions)
        {
            set.DeletedAt = DateTime.UtcNow;
        }
        else
        {
            context.PicturePracticeSets.Remove(set);
        }

        await context.SaveChangesAsync(cancellationToken);
        await cache.RemoveByTagAsync(CacheKeys.Topics.AllTopicsTag, cancellationToken);
        await cache.RemoveByTagAsync(CacheKeys.PicturePractice.SetTag(id), cancellationToken);
    }

    public async Task<PicturePracticeSubmissionDto> SubmitPracticeSetAsync(
        string userId,
        Guid setId,
        SubmitPicturePracticeSetRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var set = await context.PicturePracticeSets
            .Include(s => s.Sentences)
            .FirstOrDefaultAsync(s => s.Id == setId, cancellationToken)
            ?? throw new NotFoundException($"Không tìm thấy bộ đề luyện tập với ID '{setId}'.");

        var totalScore = request.Answers.Sum(a => a.Score);
        var totalQuestions = set.TotalQuestions > 0 ? set.TotalQuestions : set.Sentences.Count;
        var completedQuestions = request.Answers.Count;

        var submission = new PicturePracticeSubmission
        {
            UserId = userId,
            PracticeSetId = setId,
            Score = totalScore,
            TotalQuestions = totalQuestions,
            CompletedQuestions = completedQuestions,
            CreatedAt = DateTime.UtcNow,
            Answers = request.Answers.Select(a => new PictureSentenceSubmissionAnswer
            {
                SentenceId = a.SentenceId,
                OrderIndex = a.OrderIndex,
                UserAnswer = a.UserAnswer.Trim(),
                Score = a.Score,
                BothWordsUsed = a.BothWordsUsed,
                Overview = a.Overview.Trim(),
                ScoreExplanation = a.ScoreExplanation.Trim(),
                NaturalRephrase = a.NaturalRephrase.Trim(),
                NaturalRephraseVietnamese = a.NaturalRephraseVietnamese.Trim()
            }).ToList()
        };

        context.PicturePracticeSubmissions.Add(submission);

        var progress = await context.UserPictureSetProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.PracticeSetId == setId, cancellationToken);

        ApplyCompletedProgress(progress, userId, setId, totalQuestions);

        try
        {
            await context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException)
        {
            context.ChangeTracker.Clear();
            context.PicturePracticeSubmissions.Add(submission);

            var existing = await context.UserPictureSetProgresses
                .FirstOrDefaultAsync(p => p.UserId == userId && p.PracticeSetId == setId, cancellationToken);

            ApplyCompletedProgress(existing, userId, setId, totalQuestions);
            await context.SaveChangesAsync(cancellationToken);
        }

        return submission.ToDto();
    }

    private void ApplyCompletedProgress(
        UserPictureSetProgress? progress,
        string userId,
        Guid setId,
        int totalQuestions)
    {
        if (progress == null)
        {
            context.UserPictureSetProgresses.Add(new UserPictureSetProgress
            {
                UserId = userId,
                PracticeSetId = setId,
                LastCompletedIndex = totalQuestions,
                IsCompleted = true,
                LastPracticedAt = DateTime.UtcNow
            });
            return;
        }

        progress.LastCompletedIndex = totalQuestions;
        progress.IsCompleted = true;
        progress.LastPracticedAt = DateTime.UtcNow;
    }
}
