using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Essays;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class EssayService(AppDbContext context) : IEssayService
{
    public async Task<PagedResult<EssaySummaryDto>> GetEssaysAsync(
        EssayParams essayParams,
        string? userId = null)
    {
        var query = context.Essays
            .AsNoTracking()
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

        var isDesc = essayParams.IsDescending ?? true;

        query = essayParams.SortBy?.Trim().ToLowerInvariant() switch
        {
            "title" => isDesc
                ? query.OrderByDescending(e => e.Title).ThenByDescending(e => e.CreatedAt)
                : query.OrderBy(e => e.Title).ThenByDescending(e => e.CreatedAt),
            "totalsentences" => isDesc
                ? query.OrderByDescending(e => e.TotalSentences).ThenByDescending(e => e.CreatedAt)
                : query.OrderBy(e => e.TotalSentences).ThenByDescending(e => e.CreatedAt),
            "totalsubmissions" => isDesc
                ? query.OrderByDescending(e => e.Submissions.Count()).ThenByDescending(e => e.CreatedAt)
                : query.OrderBy(e => e.Submissions.Count()).ThenByDescending(e => e.CreatedAt),
            "createdat" => isDesc
                ? query.OrderByDescending(e => e.CreatedAt)
                : query.OrderBy(e => e.CreatedAt),
            _ => isDesc
                ? query.OrderByDescending(e => e.CreatedAt)
                : query.OrderBy(e => e.CreatedAt)
        };

        return await query.ToPagedResultAsync(essayParams, e => new EssaySummaryDto
        {
            Id = e.Id,
            TopicId = e.TopicId,
            Title = e.Title,
            EnglishPrompt = e.EnglishPrompt,
            VietnamesePrompt = e.VietnamesePrompt,
            TotalSentences = e.TotalSentences,
            TotalSubmissions = e.Submissions.Count(),
            CreatedAt = e.CreatedAt,
            UserProgress = userId != null
                ? e.UserProgresses
                    .Where(p => p.UserId == userId)
                    .Select(p => new UserProgressDto
                    {
                        LastCompletedSentenceIndex = p.LastCompletedSentenceIndex,
                        IsCompleted = p.IsCompleted,
                        LastPracticedAt = p.LastPracticedAt
                    }).FirstOrDefault()
                : null
        });
    }

    public async Task<EssayDetailDto> GetEssayDetailByIdAsync(Guid essayId, string? userId = null)
    {
        var essay = await context.Essays
            .AsNoTracking()
            .Where(e => e.Id == essayId)
            .Select(e => new EssayDetailDto
            {
                Id = e.Id,
                TopicId = e.TopicId,
                TopicName = e.Topic != null ? e.Topic.Name : string.Empty,
                Title = e.Title,
                EnglishPrompt = e.EnglishPrompt,
                VietnamesePrompt = e.VietnamesePrompt,
                FullEnglishEssay = e.FullEnglishEssay,
                FullVietnameseEssay = e.FullVietnameseEssay,
                TotalSentences = e.TotalSentences,
                UserProgress = userId != null ? e.UserProgresses
                    .Where(p => p.UserId == userId)
                    .Select(p => new UserProgressDto
                    {
                        LastCompletedSentenceIndex = p.LastCompletedSentenceIndex,
                        IsCompleted = p.IsCompleted,
                        LastPracticedAt = p.LastPracticedAt
                    }).FirstOrDefault() : null,
                Sentences = e.Sentences
                    .OrderBy(s => s.OrderIndex)
                    .Select(s => new EssaySentenceDto
                    {
                        Id = s.Id,
                        OrderIndex = s.OrderIndex,
                        VietnameseText = s.VietnameseText,
                        EnglishText = s.EnglishText,
                        AlternativeAnswers = s.AlternativeAnswers,
                        VocabularyHints = s.VocabularyHints,
                        GrammarHints = s.GrammarHints
                    }).ToList()
            })
            .FirstOrDefaultAsync();

        if (essay == null)
        {
            throw new NotFoundException("Không tìm thấy bài viết.");
        }

        return essay;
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
            .IgnoreQueryFilters()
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

    public async Task<EssaySubmissionDetailDto> GetSubmissionDetailAsync(
        string userId,
        Guid submissionId,
        CancellationToken cancellationToken = default)
    {
        var submission = await context.EssaySubmissions
            .AsNoTracking()
            .IgnoreQueryFilters()
            .Include(s => s.Essay)
                .ThenInclude(e => e!.Topic)
            .FirstOrDefaultAsync(s => s.Id == submissionId && s.UserId == userId, cancellationToken);

        if (submission == null)
        {
            throw new NotFoundException("Không tìm thấy bài nộp viết luận.");
        }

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

    public async Task<EssayDetailDto> CreateAsync(CreateEssayDto request)
    {
        var topicExists = await context.Topics.AnyAsync(t => t.Id == request.TopicId);
        if (!topicExists)
        {
            throw new NotFoundException($"Không tìm thấy chủ đề với ID '{request.TopicId}'.");
        }

        var essay = new Essay
        {
            Id = Guid.NewGuid(),
            TopicId = request.TopicId,
            Title = request.Title.Trim(),
            EnglishPrompt = request.EnglishPrompt.Trim(),
            VietnamesePrompt = request.VietnamesePrompt.Trim(),
            FullEnglishEssay = request.FullEnglishEssay.Trim(),
            FullVietnameseEssay = request.FullVietnameseEssay.Trim(),
            TotalSentences = request.Sentences.Count,
            CreatedAt = DateTime.UtcNow
        };

        if (request.Sentences.Count > 0)
        {
            int orderIndex = 1;
            foreach (var s in request.Sentences.OrderBy(x => x.OrderIndex))
            {
                essay.Sentences.Add(new EssaySentence
                {
                    Id = Guid.NewGuid(),
                    EssayId = essay.Id,
                    OrderIndex = orderIndex++,
                    VietnameseText = s.VietnameseText.Trim(),
                    EnglishText = s.EnglishText.Trim(),
                    AlternativeAnswers = s.AlternativeAnswers,
                    VocabularyHints = s.VocabularyHints,
                    GrammarHints = s.GrammarHints
                });
            }
        }

        context.Essays.Add(essay);
        await context.SaveChangesAsync();

        return await GetEssayDetailByIdAsync(essay.Id);
    }

    public async Task<EssayDetailDto> UpdateAsync(Guid id, UpdateEssayDto request)
    {
        var essay = await context.Essays
            .FirstOrDefaultAsync(e => e.Id == id)
            ?? throw new NotFoundException($"Không tìm thấy bài luận với ID '{id}'.");

        var topicExists = await context.Topics.AnyAsync(t => t.Id == request.TopicId);
        if (!topicExists)
        {
            throw new NotFoundException($"Không tìm thấy chủ đề với ID '{request.TopicId}'.");
        }

        essay.TopicId = request.TopicId;
        essay.Title = request.Title.Trim();
        essay.EnglishPrompt = request.EnglishPrompt.Trim();
        essay.VietnamesePrompt = request.VietnamesePrompt.Trim();
        essay.FullEnglishEssay = request.FullEnglishEssay.Trim();
        essay.FullVietnameseEssay = request.FullVietnameseEssay.Trim();
        essay.TotalSentences = request.Sentences.Count;

        await context.EssaySentences
            .Where(s => s.EssayId == id)
            .ExecuteDeleteAsync();

        if (request.Sentences.Count > 0)
        {
            int orderIndex = 1;
            var newSentences = request.Sentences
                .OrderBy(x => x.OrderIndex)
                .Select(s => new EssaySentence
                {
                    Id = Guid.NewGuid(),
                    EssayId = essay.Id,
                    OrderIndex = orderIndex++,
                    VietnameseText = s.VietnameseText.Trim(),
                    EnglishText = s.EnglishText.Trim(),
                    AlternativeAnswers = s.AlternativeAnswers,
                    VocabularyHints = s.VocabularyHints,
                    GrammarHints = s.GrammarHints
                })
                .ToList();

            await context.EssaySentences.AddRangeAsync(newSentences);
        }

        await context.SaveChangesAsync();

        return await GetEssayDetailByIdAsync(essay.Id);
    }

    public async Task DeleteAsync(Guid id)
    {
        var essay = await context.Essays.FindAsync(id)
            ?? throw new NotFoundException($"Không tìm thấy bài luận với ID '{id}'.");

        var hasSubmissions = await context.EssaySubmissions.AnyAsync(s => s.EssayId == id);
        if (hasSubmissions)
        {
            essay.DeletedAt = DateTime.UtcNow;
        }
        else
        {
            context.Essays.Remove(essay);
        }

        await context.SaveChangesAsync();
    }

    private static int CountWords(string content)
    {
        if (string.IsNullOrWhiteSpace(content)) return 0;
        return content.Trim().Split(new[] { ' ', '\r', '\n', '\t' }, StringSplitOptions.RemoveEmptyEntries).Length;
    }
}
