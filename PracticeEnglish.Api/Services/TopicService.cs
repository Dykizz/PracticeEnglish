using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Topics;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class TopicService(
    AppDbContext context,
    IRedisCacheService cache) : ITopicService
{
    public async Task<IReadOnlyList<TopicDto>> GetAllWithStatsAsync()
    {
        return await cache.GetOrSetAsync(
            CacheKeys.Topics.AllWithStats,
            async ct => await context.Topics
                .AsNoTracking()
                .OrderBy(t => t.Name)
                .Select(t => new TopicDto
                {
                    Id = t.Id,
                    Name = t.Name,
                    Slug = t.Slug,
                    Description = t.Description,
                    TotalArticles = t.Articles.Count(a => a.DeletedAt == null && a.IsPublished),
                    TotalPicturePracticeSets = t.PicturePracticeSets.Count,
                    TotalSpeakingPractices = t.SpeakingPractices.Count(s => s.DeletedAt == null)
                })
                .ToListAsync(ct),
            CacheKeys.Topics.Ttl,
            [CacheKeys.Topics.AllTopicsTag]);
    }

    public async Task<TopicDto> GetBySlugAsync(string slug)
    {
        return await cache.GetOrSetAsync(
            CacheKeys.Topics.BySlug(slug),
            async ct =>
            {
                var topic = await context.Topics
                    .AsNoTracking()
                    .Where(t => t.Slug == slug)
                    .Select(t => new TopicDto
                    {
                        Id = t.Id,
                        Name = t.Name,
                        Slug = t.Slug,
                        Description = t.Description,
                        TotalArticles = t.Articles.Count(a => a.DeletedAt == null && a.IsPublished),
                        TotalPicturePracticeSets = t.PicturePracticeSets.Count,
                        TotalSpeakingPractices = t.SpeakingPractices.Count(s => s.DeletedAt == null)
                    })
                    .FirstOrDefaultAsync(ct);

                return topic ?? throw new NotFoundException($"Không tìm thấy chủ đề với slug '{slug}'.");
            },
            CacheKeys.Topics.Ttl,
            [CacheKeys.Topics.AllTopicsTag]);
    }

    public async Task<TopicDto> GetByIdAsync(Guid id)
    {
        var topic = await context.Topics
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Id == id)
            ?? throw new NotFoundException($"Không tìm thấy chủ đề với ID '{id}'.");

        return topic.ToDto();
    }

    public async Task<TopicDto> CreateAsync(CreateTopicDto request)
    {
        var slug = string.IsNullOrWhiteSpace(request.Slug)
            ? SlugHelper.GenerateSlug(request.Name)
            : SlugHelper.GenerateSlug(request.Slug);

        if (string.IsNullOrWhiteSpace(slug))
        {
            throw new AppException("Slug không hợp lệ hoặc không thể tạo tự động từ tên.");
        }

        var slugExists = await context.Topics.AnyAsync(t => t.Slug == slug);
        if (slugExists)
        {
            throw new AppException($"Slug '{slug}' đã tồn tại trong hệ thống. Vui lòng chọn slug khác.");
        }

        var topic = new Topic
        {
            Id = Guid.NewGuid(),
            Name = request.Name.Trim(),
            Slug = slug,
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim()
        };

        context.Topics.Add(topic);
        await context.SaveChangesAsync();
        await cache.RemoveByTagAsync(CacheKeys.Topics.AllTopicsTag);

        return topic.ToDto();
    }

    public async Task<TopicDto> UpdateAsync(Guid id, UpdateTopicDto request)
    {
        var topic = await context.Topics.FindAsync(id)
            ?? throw new NotFoundException($"Không tìm thấy chủ đề với ID '{id}'.");

        var slug = string.IsNullOrWhiteSpace(request.Slug)
            ? SlugHelper.GenerateSlug(request.Name)
            : SlugHelper.GenerateSlug(request.Slug);

        if (string.IsNullOrWhiteSpace(slug))
        {
            throw new AppException("Slug không hợp lệ hoặc không thể tạo tự động từ tên.");
        }

        var slugExists = await context.Topics.AnyAsync(t => t.Slug == slug && t.Id != id);
        if (slugExists)
        {
            throw new AppException($"Slug '{slug}' đã được sử dụng bởi chủ đề khác.");
        }

        topic.Name = request.Name.Trim();
        topic.Slug = slug;
        topic.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();

        await context.SaveChangesAsync();
        await cache.RemoveByTagAsync(CacheKeys.Topics.AllTopicsTag);

        return topic.ToDto();
    }

    public async Task DeleteAsync(Guid id)
    {
        var topic = await context.Topics.FindAsync(id)
            ?? throw new NotFoundException($"Không tìm thấy chủ đề với ID '{id}'.");

        var hasContent = await context.Articles.AnyAsync(a => a.TopicId == id)
            || await context.PicturePracticeSets.AnyAsync(p => p.TopicId == id);

        if (hasContent)
        {
            throw new AppException("Không thể xóa chủ đề đang chứa bài học.");
        }

        context.Topics.Remove(topic);
        await context.SaveChangesAsync();
        await cache.RemoveByTagAsync(CacheKeys.Topics.AllTopicsTag);
    }
}
