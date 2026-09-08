using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Topics;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Repositories;

public class TopicRepository(AppDbContext context) : ITopicRepository
{
    public async Task<IReadOnlyList<TopicDto>> GetAllWithStatsAsync(string? userId = null)
    {
        var topics = await context.Topics
            .AsNoTracking()
            .Include(t => t.Essays)
                .ThenInclude(e => e.UserProgresses.Where(p => userId != null && p.UserId == userId))
                .AsSplitQuery()
            .OrderBy(t => t.Name)
            .ToListAsync();

        return topics.Select(t => t.ToDto(userId)).ToList();
    }

    public async Task<Topic?> GetByIdAsync(Guid id)
    {
        return await context.Topics
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Id == id);
    }

    public async Task<Topic?> GetBySlugAsync(string slug)
    {
        return await context.Topics
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Slug == slug);
    }

    public async Task<bool> ExistsAsync(Guid id)
    {
        return await context.Topics
            .AnyAsync(t => t.Id == id);
    }
}
