using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Emails;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class EmailPracticeService(AppDbContext context) : IEmailPracticeService
{
    public async Task<PagedResult<EmailPracticeSummaryDto>> GetEmailPracticesAsync(
        EmailPracticeParams queryParams,
        string? userId = null,
        CancellationToken cancellationToken = default)
    {
        var query = context.EmailPractices
            .AsNoTracking()
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(queryParams.SearchTerm))
        {
            var pattern = $"%{queryParams.SearchTerm.Trim()}%";
            query = query.Where(e =>
                EF.Functions.ILike(e.Title, pattern) ||
                EF.Functions.ILike(e.Subject, pattern) ||
                EF.Functions.ILike(e.Sender, pattern) ||
                EF.Functions.ILike(e.Recipient, pattern));
        }

        var isDesc = queryParams.IsDescending ?? true;

        query = queryParams.SortBy?.Trim().ToLowerInvariant() switch
        {
            "title" => isDesc
                ? query.OrderByDescending(e => e.Title).ThenByDescending(e => e.CreatedAt)
                : query.OrderBy(e => e.Title).ThenByDescending(e => e.CreatedAt),
            "subject" => isDesc
                ? query.OrderByDescending(e => e.Subject).ThenByDescending(e => e.CreatedAt)
                : query.OrderBy(e => e.Subject).ThenByDescending(e => e.CreatedAt),
            "sender" => isDesc
                ? query.OrderByDescending(e => e.Sender).ThenByDescending(e => e.CreatedAt)
                : query.OrderBy(e => e.Sender).ThenByDescending(e => e.CreatedAt),
            "recipient" => isDesc
                ? query.OrderByDescending(e => e.Recipient).ThenByDescending(e => e.CreatedAt)
                : query.OrderBy(e => e.Recipient).ThenByDescending(e => e.CreatedAt),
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

        return await query.ToPagedResultAsync(queryParams, e => new EmailPracticeSummaryDto
        {
            Id = e.Id,
            Title = e.Title,
            Sender = e.Sender,
            Recipient = e.Recipient,
            Subject = e.Subject,
            TotalSentences = e.TotalSentences,
            TotalSubmissions = e.Submissions.Count(),
            CreatedAt = e.CreatedAt,
            UserProgress = userId != null
                ? e.UserProgresses
                    .Where(p => p.UserId == userId)
                    .Select(p => new UserEmailPracticeProgressDto
                    {
                        LastCompletedSentenceIndex = p.LastCompletedSentenceIndex,
                        IsCompleted = p.IsCompleted,
                        LastPracticedAt = p.LastPracticedAt
                    }).FirstOrDefault()
                : null
        });
    }

    public async Task<EmailPracticeDetailDto> GetEmailPracticeDetailByIdAsync(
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
            throw new NotFoundException("Không tìm thấy bài luyện viết email.");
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

    public async Task<EmailPractice?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        return await context.EmailPractices
            .AsNoTracking()
            .FirstOrDefaultAsync(e => e.Id == id, cancellationToken);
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

    public async Task<PagedResult<EmailPracticeSubmissionSummaryDto>> GetSubmissionsAsync(
        string userId,
        EmailPracticeSubmissionParams queryParams,
        CancellationToken cancellationToken = default)
    {
        var query = context.EmailPracticeSubmissions
            .AsNoTracking()
            .IgnoreQueryFilters()
            .Include(s => s.EmailPractice)
            .Where(s => s.UserId == userId);

        if (queryParams.EmailPracticeId.HasValue && queryParams.EmailPracticeId.Value != Guid.Empty)
        {
            query = query.Where(s => s.EmailPracticeId == queryParams.EmailPracticeId.Value);
        }

        query = query.OrderByDescending(s => s.CreatedAt);

        return await query.ToPagedResultAsync(queryParams, s => new EmailPracticeSubmissionSummaryDto
        {
            Id = s.Id,
            EmailPracticeId = s.EmailPracticeId,
            EmailTitle = s.EmailPractice != null ? s.EmailPractice.Title : "Bài tập viết email",
            Sender = s.EmailPractice != null ? s.EmailPractice.Sender : string.Empty,
            Recipient = s.EmailPractice != null ? s.EmailPractice.Recipient : string.Empty,
            Score = s.Score,
            WordCount = CountWords(s.UserContent),
            CreatedAt = s.CreatedAt
        });
    }

    public async Task<EmailPracticeSubmissionDetailDto> GetSubmissionDetailAsync(
        string userId,
        Guid submissionId,
        CancellationToken cancellationToken = default)
    {
        var submission = await context.EmailPracticeSubmissions
            .AsNoTracking()
            .IgnoreQueryFilters()
            .Include(s => s.EmailPractice)
            .FirstOrDefaultAsync(s => s.Id == submissionId && s.UserId == userId, cancellationToken);

        if (submission == null)
        {
            throw new NotFoundException("Không tìm thấy bài nộp viết email.");
        }

        return new EmailPracticeSubmissionDetailDto
        {
            Id = submission.Id,
            EmailPracticeId = submission.EmailPracticeId,
            EmailTitle = submission.EmailPractice != null ? submission.EmailPractice.Title : "Bài tập viết email",
            Sender = submission.EmailPractice != null ? submission.EmailPractice.Sender : string.Empty,
            Recipient = submission.EmailPractice != null ? submission.EmailPractice.Recipient : string.Empty,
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
        EmailPracticeSubmission submission,
        CancellationToken cancellationToken = default)
    {
        context.EmailPracticeSubmissions.Add(submission);
        await context.SaveChangesAsync(cancellationToken);
    }

    public async Task<EmailPracticeDetailDto> CreateAsync(CreateEmailPracticeDto request)
    {
        var emailPractice = new EmailPractice
        {
            Id = Guid.NewGuid(),
            Title = request.Title.Trim(),
            Sender = request.Sender.Trim(),
            Recipient = request.Recipient.Trim(),
            Subject = request.Subject.Trim(),
            IncomingEmail = request.IncomingEmail.Trim(),
            Directions = request.Directions?.Where(d => !string.IsNullOrWhiteSpace(d)).Select(d => d.Trim()).ToList() ?? [],
            FullEnglishResponse = request.FullEnglishResponse.Trim(),
            FullVietnameseResponse = request.FullVietnameseResponse.Trim(),
            TotalSentences = request.Sentences.Count,
            CreatedAt = DateTime.UtcNow
        };

        if (request.Sentences.Count > 0)
        {
            int orderIndex = 1;
            foreach (var s in request.Sentences.OrderBy(x => x.OrderIndex))
            {
                emailPractice.Sentences.Add(new EmailPracticeSentence
                {
                    Id = Guid.NewGuid(),
                    EmailPracticeId = emailPractice.Id,
                    OrderIndex = orderIndex++,
                    VietnameseText = s.VietnameseText.Trim(),
                    EnglishText = s.EnglishText.Trim(),
                    AlternativeAnswers = s.AlternativeAnswers,
                    VocabularyHints = s.VocabularyHints,
                    GrammarHints = s.GrammarHints
                });
            }
        }

        context.EmailPractices.Add(emailPractice);
        await context.SaveChangesAsync();

        return await GetEmailPracticeDetailByIdAsync(emailPractice.Id);
    }

    public async Task<EmailPracticeDetailDto> UpdateAsync(Guid id, UpdateEmailPracticeDto request)
    {
        var emailPractice = await context.EmailPractices
            .FirstOrDefaultAsync(e => e.Id == id)
            ?? throw new NotFoundException($"Không tìm thấy bài luyện viết email với ID '{id}'.");

        emailPractice.Title = request.Title.Trim();
        emailPractice.Sender = request.Sender.Trim();
        emailPractice.Recipient = request.Recipient.Trim();
        emailPractice.Subject = request.Subject.Trim();
        emailPractice.IncomingEmail = request.IncomingEmail.Trim();
        emailPractice.Directions = request.Directions?.Where(d => !string.IsNullOrWhiteSpace(d)).Select(d => d.Trim()).ToList() ?? [];
        emailPractice.FullEnglishResponse = request.FullEnglishResponse.Trim();
        emailPractice.FullVietnameseResponse = request.FullVietnameseResponse.Trim();
        emailPractice.TotalSentences = request.Sentences.Count;

        await context.EmailPracticeSentences
            .Where(s => s.EmailPracticeId == id)
            .ExecuteDeleteAsync();

        if (request.Sentences.Count > 0)
        {
            int orderIndex = 1;
            var newSentences = request.Sentences
                .OrderBy(x => x.OrderIndex)
                .Select(s => new EmailPracticeSentence
                {
                    Id = Guid.NewGuid(),
                    EmailPracticeId = emailPractice.Id,
                    OrderIndex = orderIndex++,
                    VietnameseText = s.VietnameseText.Trim(),
                    EnglishText = s.EnglishText.Trim(),
                    AlternativeAnswers = s.AlternativeAnswers,
                    VocabularyHints = s.VocabularyHints,
                    GrammarHints = s.GrammarHints
                })
                .ToList();

            await context.EmailPracticeSentences.AddRangeAsync(newSentences);
        }

        await context.SaveChangesAsync();

        return await GetEmailPracticeDetailByIdAsync(emailPractice.Id);
    }

    public async Task DeleteAsync(Guid id)
    {
        var emailPractice = await context.EmailPractices.FindAsync(id)
            ?? throw new NotFoundException($"Không tìm thấy bài luyện viết email với ID '{id}'.");

        var hasSubmissions = await context.EmailPracticeSubmissions.AnyAsync(s => s.EmailPracticeId == id);
        if (hasSubmissions)
        {
            emailPractice.DeletedAt = DateTime.UtcNow;
        }
        else
        {
            context.EmailPractices.Remove(emailPractice);
        }

        await context.SaveChangesAsync();
    }

    private static int CountWords(string content)
    {
        if (string.IsNullOrWhiteSpace(content)) return 0;
        return content.Trim().Split(new[] { ' ', '\r', '\n', '\t' }, StringSplitOptions.RemoveEmptyEntries).Length;
    }
}
