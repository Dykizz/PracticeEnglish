using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(AppDbContext context, RoleManager<AppRole> roleManager)
    {
        var newlyAddedCodes = await SyncPermissionsAsync(context);
        await SeedSystemRolesAsync(context, roleManager, newlyAddedCodes);

        await SeedTopicsAsync(context);
        await SeedPicturePracticeSetsAsync(context);
        await SeedAiCreditSettingAsync(context);
    }

    private static async Task<HashSet<string>> SyncPermissionsAsync(AppDbContext context)
    {
        var existingPermissions = await context.Permissions.ToDictionaryAsync(p => p.Code);
        var definedCodes = AppPermissions.AllCodes;
        var newlyAddedCodes = new HashSet<string>(StringComparer.Ordinal);

        var obsolete = existingPermissions.Values
            .Where(p => !definedCodes.Contains(p.Code))
            .ToList();
        if (obsolete.Count > 0)
        {
            context.Permissions.RemoveRange(obsolete);
        }

        foreach (var def in AppPermissions.All)
        {
            if (existingPermissions.TryGetValue(def.Code, out var existing))
            {
                if (existing.Module != def.Module ||
                    existing.Name != def.Name ||
                    existing.Description != def.Description ||
                    existing.DisplayOrder != def.DisplayOrder)
                {
                    existing.Module = def.Module;
                    existing.Name = def.Name;
                    existing.Description = def.Description;
                    existing.DisplayOrder = def.DisplayOrder;
                }
            }
            else
            {
                newlyAddedCodes.Add(def.Code);
                context.Permissions.Add(new Permission
                {
                    Code = def.Code,
                    Module = def.Module,
                    Name = def.Name,
                    Description = def.Description,
                    DisplayOrder = def.DisplayOrder
                });
            }
        }

        await context.SaveChangesAsync();
        return newlyAddedCodes;
    }

    private static async Task SeedSystemRolesAsync(
        AppDbContext context,
        RoleManager<AppRole> roleManager,
        IReadOnlySet<string> newlyAddedCodes)
    {
        foreach (var def in AppRoles.SystemRoles)
        {
            var role = await roleManager.FindByNameAsync(def.Name);
            var isNewlyCreated = false;

            if (role == null)
            {
                role = new AppRole
                {
                    Name = def.Name,
                    DisplayName = def.DisplayName,
                    Description = def.Description,
                    HierarchyLevel = def.HierarchyLevel,
                    IsSystem = def.IsSystem,
                    CreatedAt = DateTime.UtcNow
                };

                var createResult = await roleManager.CreateAsync(role);
                if (!createResult.Succeeded)
                {
                    throw new InvalidOperationException(
                        $"Không thể khởi tạo vai trò hệ thống '{def.Name}': {string.Join(", ", createResult.Errors.Select(e => e.Description))}");
                }

                isNewlyCreated = true;
            }
            else if (!role.IsSystem || string.IsNullOrWhiteSpace(role.DisplayName) || role.Name == AppRoles.SuperAdmin)
            {
                role.DisplayName = def.DisplayName;
                role.Description = def.Description;
                role.HierarchyLevel = def.HierarchyLevel;
                role.IsSystem = def.IsSystem;
                await roleManager.UpdateAsync(role);
            }

            var currentPerms = await context.RolePermissions
                .Where(rp => rp.RoleId == role.Id)
                .Select(rp => rp.PermissionCode)
                .ToListAsync();

            if (def.Name == AppRoles.SuperAdmin)
            {
                var missingForSuperAdmin = AppPermissions.AllCodes
                    .Where(code => !currentPerms.Contains(code))
                    .Select(code => new RolePermission
                    {
                        RoleId = role.Id,
                        PermissionCode = code
                    })
                    .ToList();

                if (missingForSuperAdmin.Count > 0)
                {
                    context.RolePermissions.AddRange(missingForSuperAdmin);
                    await context.SaveChangesAsync();
                }
            }
            else
            {
                var defaults = AppPermissions.GetDefaultPermissionsForSystemRole(def.Name);
                var codesToSeed = (isNewlyCreated || currentPerms.Count == 0)
                    ? defaults
                    : defaults.Where(newlyAddedCodes.Contains).ToArray();

                if (codesToSeed.Count > 0)
                {
                    var toAdd = codesToSeed
                        .Where(code => !currentPerms.Contains(code))
                        .Select(code => new RolePermission
                        {
                            RoleId = role.Id,
                            PermissionCode = code
                        });

                    context.RolePermissions.AddRange(toAdd);
                    await context.SaveChangesAsync();
                }
            }
        }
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

    private static async Task SeedAiCreditSettingAsync(AppDbContext context)
    {
        if (await context.AiCreditSettings.AnyAsync(s => s.Id == AiCreditSetting.SingletonId))
        {
            return;
        }

        context.AiCreditSettings.Add(new AiCreditSetting
        {
            Id = AiCreditSetting.SingletonId,
            IsCreditSystemEnabled = true,
            InputTokenRate = 0.001m,
            OutputTokenRate = 0.004m,
            MinRequiredBalance = 1.0000m,
            SignupBonusCredits = 100.0000m,
            UpdatedAt = DateTime.UtcNow
        });

        await context.SaveChangesAsync();
    }
}
