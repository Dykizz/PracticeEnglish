using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(AppDbContext context)
    {
        if (await context.Topics.AnyAsync())
        {
            return;
        }

        var candidatePaths = new[]
        {
            Path.Combine(AppContext.BaseDirectory, "Data", "SeedData", "topics_essays_seed.json"),
            Path.Combine(Directory.GetCurrentDirectory(), "Data", "SeedData", "topics_essays_seed.json")
        };

        var filePath = candidatePaths.FirstOrDefault(File.Exists);
        if (filePath == null)
        {
            return;
        }

        var json = await File.ReadAllTextAsync(filePath);
        var options = new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        };

        var topics = JsonSerializer.Deserialize<List<Topic>>(json, options);
        if (topics == null || topics.Count == 0)
        {
            return;
        }

        await context.Topics.AddRangeAsync(topics);
        await context.SaveChangesAsync();
    }
}
