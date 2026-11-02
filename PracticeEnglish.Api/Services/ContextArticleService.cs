using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.ContextArticles;
using PracticeEnglish.Api.DTOs.Vocabularies;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class ContextArticleService(
    AppDbContext context,
    IVocabularyService vocabularyService,
    IStorageService storageService,
    ILogger<ContextArticleService> logger) : IContextArticleService
{
    public async Task<PagedResult<ContextArticleSummaryDto>> GetArticlesAsync(
        ContextArticleParams queryParams, bool isAdmin = false, CancellationToken ct = default)
    {
        var query = context.ContextArticles.AsNoTracking();

        if (!isAdmin) query = query.Where(a => a.IsPublished);
        else if (queryParams.IsPublished.HasValue) query = query.Where(a => a.IsPublished == queryParams.IsPublished.Value);

        if (queryParams.TopicId.HasValue) query = query.Where(a => a.TopicId == queryParams.TopicId.Value);
        if (!string.IsNullOrWhiteSpace(queryParams.TopicSlug)) query = query.Where(a => a.Topic != null && a.Topic.Slug == queryParams.TopicSlug);
        if (queryParams.Level.HasValue) query = query.Where(a => a.Level == queryParams.Level.Value);

        if (!string.IsNullOrWhiteSpace(queryParams.SearchTerm))
        {
            var pattern = $"%{queryParams.SearchTerm.Trim()}%";
            query = query.Where(a =>
                EF.Functions.ILike(a.TitleEn, pattern) ||
                EF.Functions.ILike(a.TitleVi, pattern) ||
                EF.Functions.ILike(a.Slug, pattern));
        }

        query = queryParams.SortBy?.ToLower() switch
        {
            "title" => queryParams.IsDescending == true ? query.OrderByDescending(a => a.TitleEn) : query.OrderBy(a => a.TitleEn),
            "readtime" => queryParams.IsDescending == true ? query.OrderByDescending(a => a.ReadTimeMinutes) : query.OrderBy(a => a.ReadTimeMinutes),
            "level" => queryParams.IsDescending == true ? query.OrderByDescending(a => a.Level) : query.OrderBy(a => a.Level),
            _ => queryParams.IsDescending == false ? query.OrderBy(a => a.CreatedAt) : query.OrderByDescending(a => a.CreatedAt)
        };

        var projected = query.Select(a => new ContextArticleSummaryDto
        {
            Id = a.Id,
            TopicId = a.TopicId,
            TopicName = a.Topic != null ? a.Topic.Name : string.Empty,
            TopicSlug = a.Topic != null ? a.Topic.Slug : string.Empty,
            Slug = a.Slug,
            TitleEn = a.TitleEn,
            TitleVi = a.TitleVi,
            Level = a.Level,
            ReadTimeMinutes = a.ReadTimeMinutes,
            WordCount = a.WordCount,
            Summary = a.Summary,
            TotalSentences = a.Sentences.Count,
            TotalVocabularies = a.VocabularyIds != null ? a.VocabularyIds.Count : 0,
            IsPublished = a.IsPublished,
            CreatedAt = a.CreatedAt
        });

        return await projected.ToPagedResultAsync(queryParams);
    }

    public async Task<ContextArticleDetailDto> GetByIdAsync(Guid id, bool isAdmin = false, CancellationToken ct = default)
    {
        var article = await context.ContextArticles
            .AsNoTracking()
            .Include(a => a.Topic)
            .Include(a => a.Sentences)
            .FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new NotFoundException($"Không tìm thấy bài đọc với ID '{id}'.");

        if (!isAdmin && !article.IsPublished)
            throw new NotFoundException($"Không tìm thấy bài đọc với ID '{id}'.");

        var vocabs = await ResolveVocabulariesAsync(article.VocabularyIds, ct);
        return article.ToDetailDto(vocabs);
    }

    public async Task<ContextArticleDetailDto> GetBySlugAsync(string slug, bool isAdmin = false, CancellationToken ct = default)
    {
        var normalizedSlug = slug.Trim().ToLower();
        var article = await context.ContextArticles
            .AsNoTracking()
            .Include(a => a.Topic)
            .Include(a => a.Sentences)
            .FirstOrDefaultAsync(a => a.Slug.ToLower() == normalizedSlug, ct)
            ?? throw new NotFoundException($"Không tìm thấy bài đọc với slug '{slug}'.");

        if (!isAdmin && !article.IsPublished)
            throw new NotFoundException($"Không tìm thấy bài đọc với slug '{slug}'.");

        var vocabs = await ResolveVocabulariesAsync(article.VocabularyIds, ct);
        return article.ToDetailDto(vocabs);
    }

    public async Task<ContextArticleDetailDto> CreateAsync(CreateContextArticleDto request, CancellationToken ct = default)
    {
        if (!await context.Topics.AnyAsync(t => t.Id == request.TopicId, ct))
            throw new NotFoundException($"Không tìm thấy chủ đề với ID '{request.TopicId}'.");

        var slug = string.IsNullOrWhiteSpace(request.Slug) ? SlugHelper.GenerateSlug(request.TitleEn) : SlugHelper.GenerateSlug(request.Slug);
        if (string.IsNullOrWhiteSpace(slug)) throw new AppException("Không thể tạo slug tự động từ tiêu đề tiếng Anh.");
        if (await context.ContextArticles.AnyAsync(a => a.Slug == slug, ct))
            throw new AppException($"Slug '{slug}' đã tồn tại trong hệ thống. Vui lòng chọn slug khác.");

        request.VocabularyIds = await SyncVocabularyIdsAsync(request, ct);
        var article = request.ToEntity(slug);
        context.ContextArticles.Add(article);
        await context.SaveChangesAsync(ct);
        return await GetByIdAsync(article.Id, isAdmin: true, ct);
    }

    public async Task<ContextArticleDetailDto> UpdateAsync(Guid id, UpdateContextArticleDto request, CancellationToken ct = default)
    {
        var article = await context.ContextArticles.FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new NotFoundException($"Không tìm thấy bài đọc với ID '{id}'.");

        if (!await context.Topics.AnyAsync(t => t.Id == request.TopicId, ct))
            throw new NotFoundException($"Không tìm thấy chủ đề với ID '{request.TopicId}'.");

        var slug = string.IsNullOrWhiteSpace(request.Slug) ? SlugHelper.GenerateSlug(request.TitleEn) : SlugHelper.GenerateSlug(request.Slug);
        if (await context.ContextArticles.AnyAsync(a => a.Slug == slug && a.Id != id, ct))
            throw new AppException($"Slug '{slug}' đã được sử dụng bởi bài viết khác.");

        // Thu thập danh sách audio URL cũ để so sánh dọn dẹp R2
        var oldAudioUrls = await context.ContextSentences
            .AsNoTracking()
            .Where(s => s.ArticleId == id && !string.IsNullOrWhiteSpace(s.AudioUrl))
            .Select(s => s.AudioUrl!)
            .ToListAsync(ct);

        var oldAudioSet = new HashSet<string>(oldAudioUrls, StringComparer.OrdinalIgnoreCase);

        var newAudioUrls = request.Sentences
            .Where(s => !string.IsNullOrWhiteSpace(s.AudioUrl))
            .Select(s => s.AudioUrl!)
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        var orphanedAudioUrls = oldAudioSet.Except(newAudioUrls).ToList();

        request.VocabularyIds = await SyncVocabularyIdsAsync(request, ct);
        article.ApplyUpdate(request, slug);

        // Xóa câu cũ bằng ExecuteDeleteAsync để tránh xung đột Change Tracker của EF Core
        await context.ContextSentences
            .Where(s => s.ArticleId == id)
            .ExecuteDeleteAsync(ct);

        // Thêm các câu mới với AddRangeAsync để EF Core gán trạng thái Added
        if (request.Sentences.Count > 0)
        {
            var newSentences = request.Sentences
                .Select(s => s.ToEntity(article.Id))
                .ToList();

            await context.ContextSentences.AddRangeAsync(newSentences, ct);
        }

        await context.SaveChangesAsync(ct);

        if (orphanedAudioUrls.Count > 0)
        {
            await CleanupOrphanedAudiosAsync(orphanedAudioUrls, ct);
        }

        return await GetByIdAsync(article.Id, isAdmin: true, ct);
    }

    private async Task CleanupOrphanedAudiosAsync(IEnumerable<string> audioUrls, CancellationToken ct)
    {
        foreach (var url in audioUrls)
        {
            try
            {
                await storageService.DeleteAsync(url, ct);
                logger.LogInformation("Đã dọn dẹp audio cũ trên Cloudflare R2: {Url}", url);
            }
            catch (Exception ex)
            {
                logger.LogWarning(ex, "Không thể xóa audio cũ trên Cloudflare R2: {Url}", url);
            }
        }
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var article = await context.ContextArticles.FindAsync([id], cancellationToken: ct)
            ?? throw new NotFoundException($"Không tìm thấy bài đọc với ID '{id}'.");

        article.DeletedAt = DateTime.UtcNow;
        await context.SaveChangesAsync(ct);
    }

    public async Task<bool> TogglePublishAsync(Guid id, CancellationToken ct = default)
    {
        var article = await context.ContextArticles.FindAsync([id], cancellationToken: ct)
            ?? throw new NotFoundException($"Không tìm thấy bài đọc với ID '{id}'.");

        article.IsPublished = !article.IsPublished;
        await context.SaveChangesAsync(ct);
        return article.IsPublished;
    }

    public async Task<ContextArticleStatsDto> GetStatsAsync(CancellationToken ct = default)
    {
        var query = context.ContextArticles.AsNoTracking().Where(a => a.DeletedAt == null);
        var total = await query.CountAsync(ct);
        if (total == 0) return new ContextArticleStatsDto();

        var publishedQuery = query.Where(a => a.IsPublished);
        var totalPublished = await publishedQuery.CountAsync(ct);
        var avgReadTime = await publishedQuery.AverageAsync(a => (double?)a.ReadTimeMinutes, ct) ?? 0;
        var totalVocab = await context.Vocabularies.AsNoTracking().CountAsync(ct);
        var totalSentences = await context.ContextSentences.AsNoTracking().CountAsync(s => s.Article!.DeletedAt == null, ct);

        return new ContextArticleStatsDto
        {
            TotalArticles = total,
            TotalPublishedArticles = totalPublished,
            TotalVocabularies = totalVocab,
            TotalSentences = totalSentences,
            AverageReadTimeMinutes = Math.Round(avgReadTime, 1)
        };
    }

    private async Task<List<VocabularyDto>> ResolveVocabulariesAsync(List<Guid>? ids, CancellationToken ct)
    {
        if (ids == null || ids.Count == 0) return [];
        var vocabs = await vocabularyService.GetByIdsAsync(ids, ct);
        var dict = vocabs.ToDictionary(v => v.Id);
        return ids.Where(dict.ContainsKey).Select(id => dict[id]).ToList();
    }

    private async Task<List<Guid>> SyncVocabularyIdsAsync(CreateContextArticleDto request, CancellationToken ct)
    {
        var ids = new List<Guid>(request.VocabularyIds);
        if (request.Vocabularies.Count > 0)
        {
            var upserted = await vocabularyService.BatchUpsertAsync(request.Vocabularies, ct);
            ids.AddRange(upserted.Select(v => v.Id));
        }
        return ids.Distinct().ToList();
    }
}
