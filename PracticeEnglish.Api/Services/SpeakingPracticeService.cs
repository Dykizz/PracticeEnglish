using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Speaking;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class SpeakingPracticeService(
    AppDbContext context,
    IStorageService storageService,
    IRedisCacheService cache,
    ILogger<SpeakingPracticeService> logger) : ISpeakingPracticeService
{
    private const int DefaultPrepTimeSeconds = 45;
    private const int DefaultSpeakTimeSeconds = 30;

    public async Task<PagedResult<SpeakingPracticeDetailDto>> GetAllAsync(
        SpeakingSetParams queryParams,
        CancellationToken cancellationToken)
    {
        var query = context.SpeakingPractices
            .AsNoTracking()
            .Include(s => s.Topic)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(queryParams.TopicSlug))
        {
            query = query.Where(s => s.Topic != null && s.Topic.Slug == queryParams.TopicSlug);
        }

        if (!string.IsNullOrWhiteSpace(queryParams.SearchTerm))
        {
            var pattern = $"%{queryParams.SearchTerm.Trim()}%";
            query = query.Where(s => EF.Functions.ILike(s.Title, pattern));
        }

        var isDesc = queryParams.IsDescending ?? true;
        query = queryParams.SortBy?.Trim().ToLowerInvariant() switch
        {
            "title" => isDesc
                ? query.OrderByDescending(s => s.Title).ThenByDescending(s => s.CreatedAt)
                : query.OrderBy(s => s.Title).ThenByDescending(s => s.CreatedAt),
            _ => isDesc
                ? query.OrderByDescending(s => s.CreatedAt)
                : query.OrderBy(s => s.CreatedAt)
        };

        return await query.ToPagedResultAsync(queryParams, s => s.ToDetailDto());
    }

    public async Task<SpeakingPracticeDetailDto> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        return await cache.GetOrSetAsync(
            CacheKeys.SpeakingPractice.Detail(id),
            async ct =>
            {
                var set = await context.SpeakingPractices
                    .AsNoTracking()
                    .Include(s => s.Topic)
                    .FirstOrDefaultAsync(s => s.Id == id, ct)
                    ?? throw new NotFoundException($"Không tìm thấy đề thi luyện nói với ID '{id}'.");

                return set.ToDetailDto();
            },
            CacheKeys.SpeakingPractice.Ttl,
            [CacheKeys.SpeakingPractice.ItemTag(id)],
            cancellationToken);
    }

    public async Task<SpeakingPracticeDetailDto> CreateAsync(
        CreateSpeakingPracticeRequestDto request,
        CancellationToken cancellationToken)
    {
        if (request.TopicId.HasValue)
        {
            await EnsureTopicExistsAsync(request.TopicId.Value, cancellationToken);
        }

        var entity = new SpeakingPractice
        {
            Id = Guid.NewGuid(),
            Title = request.Title.Trim(),
            TopicId = request.TopicId,
            ImageUrl = request.ImageUrl.Trim(),
            PrepTimeTotal = request.PrepTimeTotal > 0 ? request.PrepTimeTotal : DefaultPrepTimeSeconds,
            SpeakTimeTotal = request.SpeakTimeTotal > 0 ? request.SpeakTimeTotal : DefaultSpeakTimeSeconds,
            BrainstormGuide = request.BrainstormGuide.ToEntity(),
            ModelAnswer = request.ModelAnswer.ToEntity(),
            CreatedAt = DateTime.UtcNow,
        };

        context.SpeakingPractices.Add(entity);
        await context.SaveChangesAsync(cancellationToken);
        await cache.RemoveByTagAsync(CacheKeys.Topics.AllTopicsTag, cancellationToken);

        return await GetByIdAsync(entity.Id, cancellationToken);
    }

    public async Task<SpeakingPracticeDetailDto> UpdateAsync(
        Guid id,
        UpdateSpeakingPracticeRequestDto request,
        CancellationToken cancellationToken)
    {
        var entity = await context.SpeakingPractices
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Không tìm thấy đề thi luyện nói với ID '{id}'.");

        if (request.TopicId.HasValue && request.TopicId != entity.TopicId)
        {
            await EnsureTopicExistsAsync(request.TopicId.Value, cancellationToken);
        }

        // Thu thập danh sách audio URL cũ của đề thi để so sánh
        var oldAudios = new List<string>();
        if (entity.ModelAnswer?.Sections != null)
        {
            oldAudios.AddRange(entity.ModelAnswer.Sections
                .Where(s => !string.IsNullOrWhiteSpace(s.AudioUrl))
                .Select(s => s.AudioUrl!));
        }
        if (!string.IsNullOrWhiteSpace(entity.ModelAnswer?.FullAudioUrl))
        {
            oldAudios.Add(entity.ModelAnswer.FullAudioUrl);
        }

        var newAudios = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        if (request.ModelAnswer?.Sections != null)
        {
            foreach (var s in request.ModelAnswer.Sections.Where(s => !string.IsNullOrWhiteSpace(s.AudioUrl)))
            {
                newAudios.Add(s.AudioUrl!);
            }
        }
        if (!string.IsNullOrWhiteSpace(request.ModelAnswer?.FullAudioUrl))
        {
            newAudios.Add(request.ModelAnswer.FullAudioUrl);
        }

        var orphanedAudios = oldAudios.Where(u => !newAudios.Contains(u)).ToList();

        entity.Title = request.Title.Trim();
        entity.TopicId = request.TopicId;
        entity.ImageUrl = request.ImageUrl.Trim();
        entity.PrepTimeTotal = request.PrepTimeTotal > 0 ? request.PrepTimeTotal : DefaultPrepTimeSeconds;
        entity.SpeakTimeTotal = request.SpeakTimeTotal > 0 ? request.SpeakTimeTotal : DefaultSpeakTimeSeconds;
        entity.BrainstormGuide = request.BrainstormGuide.ToEntity();
        entity.ModelAnswer = request.ModelAnswer.ToEntity();
        entity.UpdatedAt = DateTime.UtcNow;

        await context.SaveChangesAsync(cancellationToken);
        await cache.RemoveByTagAsync(CacheKeys.Topics.AllTopicsTag, cancellationToken);
        await cache.RemoveByTagAsync(CacheKeys.SpeakingPractice.ItemTag(id), cancellationToken);

        if (orphanedAudios.Count > 0)
        {
            try
            {
                await storageService.DeleteRangeAsync(orphanedAudios, cancellationToken);
            }
            catch (Exception ex)
            {
                logger.LogWarning(ex, "Không thể dọn dẹp hàng loạt audio cũ trên Cloudflare R2 (Speaking)");
            }
        }

        return await GetByIdAsync(entity.Id, cancellationToken);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken)
    {
        var entity = await context.SpeakingPractices
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Không tìm thấy đề thi luyện nói với ID '{id}'.");

        entity.DeletedAt = DateTime.UtcNow;
        await context.SaveChangesAsync(cancellationToken);
        await cache.RemoveByTagAsync(CacheKeys.Topics.AllTopicsTag, cancellationToken);
        await cache.RemoveByTagAsync(CacheKeys.SpeakingPractice.ItemTag(id), cancellationToken);
    }

    private async Task EnsureTopicExistsAsync(Guid topicId, CancellationToken cancellationToken)
    {
        var topicExists = await context.Topics.AnyAsync(t => t.Id == topicId, cancellationToken);
        if (!topicExists)
        {
            throw new NotFoundException($"Không tìm thấy chủ đề với ID '{topicId}'.");
        }
    }
}
