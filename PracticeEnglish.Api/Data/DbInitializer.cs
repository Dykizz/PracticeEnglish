using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(AppDbContext context, RoleManager<IdentityRole> roleManager)
    {
        foreach (var roleName in AppRoles.All)
        {
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                await roleManager.CreateAsync(new IdentityRole(roleName));
            }
        }

        await SeedTopicsAsync(context);
        await SeedPicturePracticeSetsAsync(context);
    }

    private static async Task SeedTopicsAsync(AppDbContext context)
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

    private static async Task SeedPicturePracticeSetsAsync(AppDbContext context)
    {
        if (await context.PicturePracticeSets.AnyAsync())
        {
            return;
        }

        var candidatePaths = new[]
        {
            Path.Combine(AppContext.BaseDirectory, "Data", "SeedData", "picture_practice_sets_seed.json"),
            Path.Combine(Directory.GetCurrentDirectory(), "Data", "SeedData", "picture_practice_sets_seed.json")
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

        var sets = JsonSerializer.Deserialize<List<PicturePracticeSet>>(json, options);
        if (sets == null || sets.Count == 0)
        {
            return;
        }

        await context.PicturePracticeSets.AddRangeAsync(sets);
        await context.SaveChangesAsync();
    }
}
