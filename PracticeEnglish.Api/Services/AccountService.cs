using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Account;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class AccountService(
    AppDbContext context,
    IUserSecurityCacheService securityCache) : IAccountService
{
    public async Task<AccountProfileDto> GetProfileAsync(string userId, CancellationToken cancellationToken = default)
    {
        var user = await context.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => new
            {
                u.Id,
                u.Email,
                u.FullName,
                u.AvatarUrl,
                u.DailyGoal,
                u.IsActive,
                u.CreatedAt,
                u.LastLoginAt
            })
            .FirstOrDefaultAsync(cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy thông tin tài khoản.");

        var roles = await (
            from ur in context.UserRoles.AsNoTracking()
            join r in context.Roles.AsNoTracking() on ur.RoleId equals r.Id
            where ur.UserId == userId
            orderby r.HierarchyLevel descending
            select new AccountRoleSummaryDto
            {
                Id = r.Id,
                Name = r.Name ?? string.Empty,
                DisplayName = r.DisplayName,
                HierarchyLevel = r.HierarchyLevel
            }
        ).ToListAsync(cancellationToken);

        var snapshot = await securityCache.GetUserSecurityAsync(userId, cancellationToken);

        return new AccountProfileDto
        {
            Id = user.Id,
            Email = user.Email ?? string.Empty,
            FullName = user.FullName,
            AvatarUrl = user.AvatarUrl,
            DailyGoal = user.DailyGoal,
            IsActive = user.IsActive,
            CreatedAt = user.CreatedAt,
            LastLoginAt = user.LastLoginAt,
            HierarchyLevel = snapshot?.EffectiveLevel ?? 0,
            Roles = roles,
            Permissions = snapshot?.Permissions.OrderBy(p => p, StringComparer.Ordinal).ToList() ?? []
        };
    }

    public async Task<AccountProfileDto> UpdateProfileAsync(
        string userId,
        UpdateAccountProfileDto dto,
        CancellationToken cancellationToken = default)
    {
        var user = await context.Users
            .FirstOrDefaultAsync(u => u.Id == userId, cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy thông tin tài khoản.");

        user.FullName = dto.FullName.Trim();
        user.DailyGoal = dto.DailyGoal;

        await context.SaveChangesAsync(cancellationToken);
        return await GetProfileAsync(userId, cancellationToken);
    }
}
