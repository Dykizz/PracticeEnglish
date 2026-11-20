using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Articles;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class ArticleService(
    AppDbContext context,
    IRedisCacheService cache) : IArticleService
{
    public async Task<PagedResult<ArticleSummaryDto>> GetPagedAsync(
        ArticleParams queryParams,
        string? userId = null,
        CancellationToken ct = default)
    {
        var query = context.Articles
            .AsNoTracking()
            .AsQueryable();

        if (queryParams.TopicId.HasValue && queryParams.TopicId.Value != Guid.Empty)
        {
            query = query.Where(a => a.TopicId == queryParams.TopicId.Value);
        }

        if (queryParams.Type.HasValue)
        {
            query = query.Where(a => a.Type == queryParams.Type.Value);
        }

        if (queryParams.Level.HasValue)
        {
            query = query.Where(a => a.Level == queryParams.Level.Value);
        }

        if (queryParams.IsPublished.HasValue)
        {
            query = query.Where(a => a.IsPublished == queryParams.IsPublished.Value);
        }

        if (!string.IsNullOrWhiteSpace(queryParams.SearchTerm))
        {
            var search = queryParams.SearchTerm.Trim().ToLower();
            query = query.Where(a => a.TitleEn.ToLower().Contains(search) ||
                                     (a.TitleVi != null && a.TitleVi.ToLower().Contains(search)));
        }

        query = query.OrderByDescending(a => a.CreatedAt);

        var projectedQuery = query.Select(a => new ArticleSummaryDto
        {
            Id = a.Id,
            TopicId = a.TopicId,
            TopicName = a.Topic != null ? a.Topic.Name : string.Empty,
            Type = a.Type,
            Level = a.Level,
            Slug = a.Slug,
            TitleEn = a.TitleEn,
            TitleVi = a.TitleVi,
            Summary = a.Summary,
            WordCount = a.WordCount,
            ReadTimeMinutes = a.ReadTimeMinutes,
            TotalSentences = a.TotalSentences,
            TotalVocabularies = a.TotalVocabularies,
            AudioUrl = a.AudioUrl,
            IsPublished = a.IsPublished,
            UserProgress = userId != null
                ? a.UserProgresses
                    .Where(p => p.UserId == userId)
                    .OrderByDescending(p => p.LastPracticedAt)
                    .Select(p => new UserArticleProgressDto
                    {
                        LastCompletedSentenceIndex = p.LastCompletedSentenceIndex,
                        IsCompleted = p.IsCompleted,
                        LastPracticedAt = p.LastPracticedAt
                    })
                    .FirstOrDefault()
                : null,
            CreatedAt = a.CreatedAt
        });

        return await projectedQuery.ToPagedResultAsync(queryParams);
    }

    public async Task<ArticleDetailDto> GetDetailByIdOrSlugAsync(
        string idOrSlug,
        string? userId = null,
        bool includeUnpublished = false,
        CancellationToken ct = default)
    {
        if (!includeUnpublished)
        {
            var detail = await cache.GetOrSetAsync(
                CacheKeys.Articles.Detail(idOrSlug),
                token => LoadPublishedArticleDetailAsync(idOrSlug, token),
                CacheKeys.Articles.Ttl,
                [CacheKeys.Articles.AllArticlesTag],
                ct);

            if (!string.IsNullOrEmpty(userId))
            {
                var progress = await context.UserArticleProgresses
                    .AsNoTracking()
                    .FirstOrDefaultAsync(p => p.ArticleId == detail.Id && p.UserId == userId, ct);
                detail.UserProgress = progress?.ToDto();
            }

            return detail;
        }

        var isGuid = Guid.TryParse(idOrSlug, out var articleId);

        var article = await context.Articles
            .AsNoTracking()
            .Include(a => a.Topic)
            .Include(a => a.Sentences.OrderBy(s => s.OrderIndex))
            .Include(a => a.UserProgresses.Where(p => userId != null && p.UserId == userId))
            .AsSplitQuery()
            .FirstOrDefaultAsync(a => isGuid ? a.Id == articleId : a.Slug == idOrSlug, ct);

        if (article == null)
        {
            throw new NotFoundException($"Không tìm thấy bài viết với mã hoặc đường dẫn '{idOrSlug}'.");
        }

        var userProgress = userId != null
            ? article.UserProgresses.FirstOrDefault(p => p.UserId == userId)?.ToDto()
            : null;

        return article.ToDetailDto(userProgress);
    }

    private async Task<ArticleDetailDto> LoadPublishedArticleDetailAsync(
        string idOrSlug,
        CancellationToken ct)
    {
        var isGuid = Guid.TryParse(idOrSlug, out var articleId);

        var article = await context.Articles
            .AsNoTracking()
            .Include(a => a.Topic)
            .Include(a => a.Sentences.OrderBy(s => s.OrderIndex))
            .FirstOrDefaultAsync(a => isGuid ? a.Id == articleId : a.Slug == idOrSlug, ct);

        if (article == null || !article.IsPublished)
        {
            throw new NotFoundException($"Không tìm thấy bài viết với mã hoặc đường dẫn '{idOrSlug}'.");
        }

        return article.ToDetailDto(null);
    }

    public async Task<Article?> GetByIdAsync(Guid articleId, CancellationToken ct = default)
    {
        return await context.Articles
            .AsNoTracking()
            .Include(a => a.Topic)
            .FirstOrDefaultAsync(a => a.Id == articleId, ct);
    }

    public async Task<ArticleSentence?> GetSentenceByIdAsync(Guid sentenceId, CancellationToken ct = default)
    {
        return await context.ArticleSentences
            .Include(s => s.Article)
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == sentenceId, ct);
    }

    public async Task UpdateSentenceProgressAsync(
        string userId,
        Guid articleId,
        int sentenceOrderIndex,
        CancellationToken ct = default)
    {
        var progress = await context.UserArticleProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.ArticleId == articleId, ct);

        var article = await context.Articles
            .AsNoTracking()
            .Where(a => a.Id == articleId)
            .Select(a => new { a.TotalSentences })
            .FirstOrDefaultAsync(ct);

        int totalSentences = article?.TotalSentences ?? sentenceOrderIndex;
        int currentLastIndex = progress?.LastCompletedSentenceIndex ?? 0;

        int nextDoneIndex = (sentenceOrderIndex == currentLastIndex + 1)
            ? sentenceOrderIndex
            : currentLastIndex;

        if (progress == null)
        {
            progress = new UserArticleProgress
            {
                UserId = userId,
                ArticleId = articleId,
                LastCompletedSentenceIndex = nextDoneIndex,
                IsCompleted = nextDoneIndex >= totalSentences,
                LastPracticedAt = DateTime.UtcNow
            };
            await context.UserArticleProgresses.AddAsync(progress, ct);
        }
        else
        {
            progress.LastCompletedSentenceIndex = nextDoneIndex;
            progress.IsCompleted = progress.IsCompleted || nextDoneIndex >= totalSentences;
            progress.LastPracticedAt = DateTime.UtcNow;
        }

        try
        {
            await context.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            context.ChangeTracker.Clear();
            var existing = await context.UserArticleProgresses
                .FirstOrDefaultAsync(p => p.UserId == userId && p.ArticleId == articleId, ct);

            if (existing != null)
            {
                var recomputedNext = sentenceOrderIndex == existing.LastCompletedSentenceIndex + 1
                    ? sentenceOrderIndex
                    : existing.LastCompletedSentenceIndex;
                existing.LastCompletedSentenceIndex = recomputedNext;
                existing.IsCompleted = existing.IsCompleted || recomputedNext >= totalSentences;
                existing.LastPracticedAt = DateTime.UtcNow;
                await context.SaveChangesAsync(ct);
            }
        }
    }

    public async Task MarkArticleCompletedAsync(
        string userId,
        Guid articleId,
        CancellationToken ct = default)
    {
        var progress = await context.UserArticleProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.ArticleId == articleId, ct);

        if (progress == null)
        {
            progress = new UserArticleProgress
            {
                UserId = userId,
                ArticleId = articleId,
                LastCompletedSentenceIndex = 0,
                IsCompleted = true,
                LastPracticedAt = DateTime.UtcNow
            };
            await context.UserArticleProgresses.AddAsync(progress, ct);
        }
        else
        {
            progress.IsCompleted = true;
            progress.LastPracticedAt = DateTime.UtcNow;
        }

        try
        {
            await context.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            context.ChangeTracker.Clear();
            var existing = await context.UserArticleProgresses
                .FirstOrDefaultAsync(p => p.UserId == userId && p.ArticleId == articleId, ct);

            if (existing != null)
            {
                existing.IsCompleted = true;
                existing.LastPracticedAt = DateTime.UtcNow;
                await context.SaveChangesAsync(ct);
            }
        }
    }

    public async Task<ArticleDetailDto> CreateAsync(CreateArticleDto request, CancellationToken ct = default)
    {
        var topicExists = await context.Topics.AnyAsync(t => t.Id == request.TopicId, ct);
        if (!topicExists)
        {
            throw new NotFoundException($"Không tìm thấy chủ đề với ID '{request.TopicId}'.");
        }

        var baseSlug = string.IsNullOrWhiteSpace(request.Slug)
            ? SlugHelper.GenerateSlug(request.TitleEn)
            : SlugHelper.GenerateSlug(request.Slug);

        var slug = await GenerateUniqueSlugAsync(baseSlug, null, ct);
        var wordCount = ArticleMappingExtensions.CountWords(request.FullEnglishText);
        var readTimeMinutes = request.ReadTimeMinutes is > 0
            ? request.ReadTimeMinutes.Value
            : Math.Max(1, (int)Math.Ceiling(wordCount / 200.0));

        var article = new Article
        {
            Id = Guid.NewGuid(),
            TopicId = request.TopicId,
            Type = request.Type,
            Level = request.Level,
            Slug = slug,
            TitleEn = request.TitleEn,
            TitleVi = request.TitleVi,
            PromptHtml = request.PromptHtml,
            Summary = request.Summary,
            FullEnglishText = request.FullEnglishText,
            FullVietnameseText = request.FullVietnameseText,
            WordCount = wordCount,
            ReadTimeMinutes = readTimeMinutes,
            TotalSentences = request.Sentences.Count,
            AudioUrl = request.AudioUrl,
            IsPublished = request.IsPublished,
            CreatedAt = DateTime.UtcNow
        };

        if (request.Sentences.Count > 0)
        {
            var sentences = BuildArticleSentences(article.Id, request.Sentences);

            foreach (var sentence in sentences)
            {
                article.Sentences.Add(sentence);
            }

            article.TotalVocabularies = sentences.Sum(s => s.Vocabularies.Count);
        }

        context.Articles.Add(article);
        await context.SaveChangesAsync(ct);
        await cache.RemoveByTagAsync(CacheKeys.Topics.AllTopicsTag, ct);
        await cache.RemoveByTagAsync(CacheKeys.Articles.AllArticlesTag, ct);

        return await GetDetailByIdOrSlugAsync(article.Id.ToString(), null, includeUnpublished: true, ct);
    }

    public async Task<ArticleDetailDto> UpdateAsync(Guid id, UpdateArticleDto request, CancellationToken ct = default)
    {
        var article = await context.Articles
            .FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new NotFoundException($"Không tìm thấy bài viết với ID '{id}'.");

        var topicExists = await context.Topics.AnyAsync(t => t.Id == request.TopicId, ct);
        if (!topicExists)
        {
            throw new NotFoundException($"Không tìm thấy chủ đề với ID '{request.TopicId}'.");
        }

        var baseSlug = string.IsNullOrWhiteSpace(request.Slug)
            ? SlugHelper.GenerateSlug(request.TitleEn)
            : SlugHelper.GenerateSlug(request.Slug);

        article.Slug = await GenerateUniqueSlugAsync(baseSlug, id, ct);
        article.TopicId = request.TopicId;
        article.Type = request.Type;
        article.Level = request.Level;
        article.TitleEn = request.TitleEn;
        article.TitleVi = request.TitleVi;
        article.PromptHtml = request.PromptHtml;
        article.Summary = request.Summary;
        article.FullEnglishText = request.FullEnglishText;
        article.FullVietnameseText = request.FullVietnameseText;
        article.WordCount = ArticleMappingExtensions.CountWords(request.FullEnglishText);
        article.ReadTimeMinutes = request.ReadTimeMinutes is > 0
            ? request.ReadTimeMinutes.Value
            : Math.Max(1, (int)Math.Ceiling(article.WordCount / 200.0));
        article.TotalSentences = request.Sentences.Count;
        article.AudioUrl = request.AudioUrl;
        article.IsPublished = request.IsPublished;

        await context.ArticleSentences
            .Where(s => s.ArticleId == id)
            .ExecuteDeleteAsync(ct);

        if (request.Sentences.Count > 0)
        {
            var newSentences = BuildArticleSentences(id, request.Sentences);

            article.TotalVocabularies = newSentences.Sum(s => s.Vocabularies.Count);
            await context.ArticleSentences.AddRangeAsync(newSentences, ct);
        }
        else
        {
            article.TotalVocabularies = 0;
        }

        await context.SaveChangesAsync(ct);
        await cache.RemoveByTagAsync(CacheKeys.Topics.AllTopicsTag, ct);
        await cache.RemoveByTagAsync(CacheKeys.Articles.AllArticlesTag, ct);

        return await GetDetailByIdOrSlugAsync(article.Id.ToString(), null, includeUnpublished: true, ct);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var article = await context.Articles.FindAsync([id], ct)
            ?? throw new NotFoundException($"Không tìm thấy bài viết với ID '{id}'.");

        var hasSubmissions = await context.ArticleSubmissions.AnyAsync(s => s.ArticleId == id, ct);
        if (hasSubmissions)
        {
            article.DeletedAt = DateTime.UtcNow;
        }
        else
        {
            context.Articles.Remove(article);
        }

        await context.SaveChangesAsync(ct);
        await cache.RemoveByTagAsync(CacheKeys.Topics.AllTopicsTag, ct);
        await cache.RemoveByTagAsync(CacheKeys.Articles.AllArticlesTag, ct);
    }

    public async Task<bool> TogglePublishAsync(Guid id, CancellationToken ct = default)
    {
        var article = await context.Articles.FindAsync([id], ct)
            ?? throw new NotFoundException($"Không tìm thấy bài viết với ID '{id}'.");

        article.IsPublished = !article.IsPublished;
        await context.SaveChangesAsync(ct);
        await cache.RemoveByTagAsync(CacheKeys.Topics.AllTopicsTag, ct);
        await cache.RemoveByTagAsync(CacheKeys.Articles.AllArticlesTag, ct);
        return article.IsPublished;
    }

    public async Task<ArticleStatsDto> GetStatsAsync(CancellationToken ct = default)
    {
        return await cache.GetOrSetAsync(
            CacheKeys.Articles.Stats,
            async token =>
            {
                var articleStats = await context.Articles
                    .GroupBy(_ => 1)
                    .Select(g => new
                    {
                        Total = g.Count(),
                        TotalPublished = g.Count(a => a.IsPublished),
                        TotalVocab = g.Sum(a => a.TotalVocabularies),
                        AvgReadTime = g.Average(a => (double)a.ReadTimeMinutes)
                    })
                    .OrderBy(s => s.Total)
                    .FirstOrDefaultAsync(token);

                var totalSentences = await context.ArticleSentences.CountAsync(token);

                return new ArticleStatsDto
                {
                    TotalArticles = articleStats?.Total ?? 0,
                    TotalPublishedArticles = articleStats?.TotalPublished ?? 0,
                    TotalVocabularies = articleStats?.TotalVocab ?? 0,
                    TotalSentences = totalSentences,
                    AverageReadTimeMinutes = Math.Round(articleStats?.AvgReadTime ?? 3.0, 1)
                };
            },
            CacheKeys.Articles.Ttl,
            [CacheKeys.Articles.AllArticlesTag],
            ct);
    }

    public async Task<(int TotalMissing, string TitleEn)?> GetAudioJobPreconditionAsync(
        Guid articleId,
        CancellationToken ct = default)
    {
        var article = await context.Articles
            .AsNoTracking()
            .Include(a => a.Sentences)
            .FirstOrDefaultAsync(a => a.Id == articleId, ct);

        if (article == null) return null;

        var sentenceAudioCount = article.Sentences.Count(s =>
            string.IsNullOrWhiteSpace(s.AudioUrl) && !string.IsNullOrWhiteSpace(s.EnglishText));

        var vocabAudioCount = article.Sentences
            .SelectMany(s => s.Vocabularies)
            .Where(v => string.IsNullOrWhiteSpace(v.AudioUrl) && !string.IsNullOrWhiteSpace(v.Example))
            .DistinctBy(v => v.Id)
            .Count();

        return (sentenceAudioCount + vocabAudioCount, article.TitleEn);
    }

    public async Task<PagedResult<ArticleSubmissionSummaryDto>> GetSubmissionsAsync(
        string userId,
        ArticleSubmissionParams queryParams,
        CancellationToken ct = default)
    {
        var query = context.ArticleSubmissions
            .AsNoTracking()
            .IgnoreQueryFilters()
            .Where(s => s.UserId == userId);

        if (queryParams.ArticleId.HasValue && queryParams.ArticleId.Value != Guid.Empty)
        {
            query = query.Where(s => s.ArticleId == queryParams.ArticleId.Value);
        }

        if (queryParams.Type.HasValue)
        {
            query = query.Where(s => s.Article != null && s.Article.Type == queryParams.Type.Value);
        }

        query = query.OrderByDescending(s => s.CreatedAt);

        var projected = query.Select(s => new
        {
            s.Id,
            s.ArticleId,
            ArticleTitle = s.Article != null ? s.Article.TitleEn : "Bài luyện viết",
            ArticleType = s.Article != null ? s.Article.Type : ArticleType.Essay,
            TopicName = s.Article != null && s.Article.Topic != null ? s.Article.Topic.Name : null,
            s.UserContent,
            s.Score,
            s.CreatedAt
        });

        return await projected.ToPagedResultAsync(queryParams, x => new ArticleSubmissionSummaryDto
        {
            Id = x.Id,
            ArticleId = x.ArticleId,
            ArticleTitle = x.ArticleTitle,
            ArticleType = x.ArticleType,
            TopicName = x.TopicName,
            Score = x.Score,
            WordCount = ArticleMappingExtensions.CountWords(x.UserContent),
            CreatedAt = x.CreatedAt
        });
    }

    public async Task<ArticleSubmissionDto?> GetSubmissionByIdAsync(Guid id, string userId, CancellationToken ct = default)
    {
        var submission = await context.ArticleSubmissions
            .AsNoTracking()
            .IgnoreQueryFilters()
            .Include(s => s.Article)
                .ThenInclude(a => a!.Topic)
            .FirstOrDefaultAsync(s => s.Id == id && s.UserId == userId, ct);

        return submission?.ToDto();
    }

    public async Task AddSubmissionAsync(ArticleSubmission submission, CancellationToken ct = default)
    {
        context.ArticleSubmissions.Add(submission);
        await context.SaveChangesAsync(ct);
    }

    private static List<ArticleSentence> BuildArticleSentences(
        Guid articleId,
        List<CreateArticleSentenceDto> sentenceDtos)
    {
        if (sentenceDtos.Count == 0)
            return [];

        var orderedSentences = sentenceDtos.OrderBy(x => x.OrderIndex).ToList();
        var result = new List<ArticleSentence>(orderedSentences.Count);

        for (int i = 0; i < orderedSentences.Count; i++)
        {
            var s = orderedSentences[i];
            var vocabList = new List<SentenceVocabularyItem>();

            foreach (var v in s.Vocabularies)
            {
                if (!string.IsNullOrWhiteSpace(v.Word))
                {
                    vocabList.Add(ToSentenceVocabularyItem(v, s.EnglishText, s.VietnameseText));
                }
            }

            result.Add(new ArticleSentence
            {
                Id = Guid.NewGuid(),
                ArticleId = articleId,
                OrderIndex = i + 1,
                ParagraphIndex = s.ParagraphIndex > 0 ? s.ParagraphIndex : 1,
                VietnameseText = s.VietnameseText,
                EnglishText = s.EnglishText,
                AudioUrl = s.AudioUrl,
                GrammarHints = s.GrammarHints ?? [],
                Vocabularies = vocabList
            });
        }

        return result;
    }

    private static SentenceVocabularyItem ToSentenceVocabularyItem(
        SentenceVocabInputDto v,
        string? fallbackExample = null,
        string? fallbackExampleVi = null) => new()
    {
        Id = v.Id.HasValue && v.Id.Value != Guid.Empty ? v.Id.Value : Guid.NewGuid(),
        Word = v.Word.Trim(),
        Phonetic = v.Phonetic?.Trim(),
        PartOfSpeech = v.PartOfSpeech,
        CefrLevel = v.CefrLevel,
        VietnameseMeaning = v.VietnameseMeaning.Trim(),
        EnglishDefinition = v.EnglishDefinition?.Trim(),
        Example = !string.IsNullOrWhiteSpace(v.Example) ? v.Example.Trim() : fallbackExample,
        ExampleVi = !string.IsNullOrWhiteSpace(v.ExampleVi) ? v.ExampleVi.Trim() : fallbackExampleVi,
        Collocations = v.Collocations ?? [],
        Mnemonic = v.Mnemonic?.Trim(),
        AudioUrl = v.AudioUrl?.Trim()
    };

    private async Task<string> GenerateUniqueSlugAsync(
        string baseSlug,
        Guid? currentId = null,
        CancellationToken ct = default)
    {
        var slug = baseSlug;
        var count = 1;

        while (await context.Articles.AnyAsync(
            a => a.Slug == slug && (!currentId.HasValue || a.Id != currentId.Value),
            ct))
        {
            slug = $"{baseSlug}-{count++}";
        }

        return slug;
    }
}

