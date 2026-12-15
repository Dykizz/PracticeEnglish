using System.Globalization;
using System.Net;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Credits;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class CreditService(
    AppDbContext context,
    IRedisCacheService cache,
    IUserSecurityCacheService securityCache,
    INotificationService notificationService,
    ILogger<CreditService> logger) : ICreditService
{
    public async Task EnsureWalletExistsAsync(string userId, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(userId))
            return;

        var exists = await context.UserCreditWallets
            .AsNoTracking()
            .AnyAsync(w => w.UserId == userId, cancellationToken);

        if (exists)
            return;

        var settings = await GetSettingsEntityAsync(cancellationToken);
        var bonus = Math.Max(0m, settings.SignupBonusCredits);
        var now = DateTime.UtcNow;

        await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);
        var insertedRows = await context.Database.ExecuteSqlInterpolatedAsync(
            $"""
            INSERT INTO "UserCreditWallets" ("UserId", "Balance", "ReservedBalance", "UpdatedAt")
            VALUES ({userId}, {bonus}, {0m}, {now})
            ON CONFLICT ("UserId") DO NOTHING
            """,
            cancellationToken);

        if (insertedRows > 0 && bonus > 0)
        {
            context.CreditTransactions.Add(new CreditTransaction
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                Type = CreditTransactionType.SignupBonus,
                Amount = bonus,
                BalanceAfter = bonus,
                Description = "Tặng AI Credit khởi tạo tài khoản",
                CreatedAt = now
            });
            await context.SaveChangesAsync(cancellationToken);
        }

        await transaction.CommitAsync(cancellationToken);
    }

    public async Task<CreditReservation> ReserveForAiAsync(
        string? userId,
        CancellationToken cancellationToken = default)
    {
        var settings = await GetSettingsEntityAsync(cancellationToken);
        if (!settings.IsCreditSystemEnabled)
        {
            return new CreditReservation(true, userId ?? string.Empty, 0m, settings);
        }

        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new UnauthorizedException("Bạn cần đăng nhập để sử dụng tính năng AI.");
        }

        if (await securityCache.HasPermissionAsync(userId, AppPermissions.AiCredits.Bypass, cancellationToken))
        {
            return new CreditReservation(true, userId, 0m, settings);
        }

        await EnsureWalletExistsAsync(userId, cancellationToken);

        var reserveAmount = Math.Max(0m, settings.MinRequiredBalance);
        if (reserveAmount == 0m)
        {
            var hasPositiveBalance = await context.UserCreditWallets
                .AsNoTracking()
                .AnyAsync(w => w.UserId == userId && (w.Balance - w.ReservedBalance) > 0m, cancellationToken);

            if (!hasPositiveBalance)
            {
                throw new AppException(
                    "Số dư AI Credit của bạn đã hết. Vui lòng liên hệ quản trị viên để được cấp thêm.",
                    HttpStatusCode.PaymentRequired,
                    ["INSUFFICIENT_CREDITS"]);
            }

            return new CreditReservation(false, userId, 0m, settings);
        }

        var now = DateTime.UtcNow;
        var rowsAffected = await context.UserCreditWallets
            .Where(w => w.UserId == userId && (w.Balance - w.ReservedBalance) >= reserveAmount)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(w => w.ReservedBalance, w => w.ReservedBalance + reserveAmount)
                .SetProperty(w => w.UpdatedAt, now),
                cancellationToken);

        if (rowsAffected == 0)
        {
            throw new AppException(
                $"Số dư AI Credit khả dụng không đủ (cần tối thiểu {reserveAmount:0.##} credit). Vui lòng liên hệ quản trị viên để nạp thêm.",
                HttpStatusCode.PaymentRequired,
                ["INSUFFICIENT_CREDITS"]);
        }

        return new CreditReservation(false, userId, reserveAmount, settings);
    }

    public async Task ReleaseReserveAsync(
        CreditReservation reservation,
        CancellationToken cancellationToken = default)
    {
        if (reservation.IsBypassed || reservation.ReservedAmount <= 0m || string.IsNullOrWhiteSpace(reservation.UserId))
            return;

        var now = DateTime.UtcNow;
        var reserved = reservation.ReservedAmount;

        await context.UserCreditWallets
            .Where(w => w.UserId == reservation.UserId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(
                    w => w.ReservedBalance,
                    w => w.ReservedBalance >= reserved ? w.ReservedBalance - reserved : 0m)
                .SetProperty(w => w.UpdatedAt, now),
                CancellationToken.None);
    }

    public async Task FinalizeAiUsageAsync(
        CreditReservation reservation,
        string description,
        int inputTokens,
        int outputTokens,
        CancellationToken cancellationToken = default)
    {
        if (reservation.IsBypassed || string.IsNullOrWhiteSpace(reservation.UserId))
            return;

        var settings = reservation.SettingsSnapshot;
        var rawCost = (Math.Max(0, inputTokens) * settings.InputTokenRate)
                    + (Math.Max(0, outputTokens) * settings.OutputTokenRate);
        var cost = Math.Round(rawCost, 4, MidpointRounding.AwayFromZero);
        var reserved = reservation.ReservedAmount;
        var now = DateTime.UtcNow;

        await using var transaction = await context.Database.BeginTransactionAsync(CancellationToken.None);

        await context.UserCreditWallets
            .Where(w => w.UserId == reservation.UserId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(w => w.Balance, w => w.Balance >= cost ? w.Balance - cost : 0m)
                .SetProperty(
                    w => w.ReservedBalance,
                    w => w.ReservedBalance >= reserved ? w.ReservedBalance - reserved : 0m)
                .SetProperty(w => w.UpdatedAt, now),
                CancellationToken.None);

        var balanceAfter = await context.UserCreditWallets
            .AsNoTracking()
            .Where(w => w.UserId == reservation.UserId)
            .Select(w => w.Balance)
            .FirstOrDefaultAsync(CancellationToken.None);

        if (cost > 0m)
        {
            context.CreditTransactions.Add(new CreditTransaction
            {
                Id = Guid.NewGuid(),
                UserId = reservation.UserId,
                Type = CreditTransactionType.AiUsage,
                Amount = -cost,
                BalanceAfter = balanceAfter,
                Description = string.IsNullOrWhiteSpace(description) ? "Sử dụng tính năng AI" : description.Trim(),
                CreatedAt = now
            });
            await context.SaveChangesAsync(CancellationToken.None);
        }

        await transaction.CommitAsync(CancellationToken.None);

        logger.LogInformation(
            "AI Credit deducted: UserId={UserId}, Action={Action}, InputTokens={InputTokens}, OutputTokens={OutputTokens}, Cost={Cost}, BalanceAfter={BalanceAfter}",
            reservation.UserId, description, inputTokens, outputTokens, cost, balanceAfter);
    }

    public async Task<UserCreditWalletDto> GetMyWalletAsync(string userId, CancellationToken cancellationToken = default)
    {
        await EnsureWalletExistsAsync(userId, cancellationToken);

        var settings = await GetSettingsEntityAsync(cancellationToken);
        var isBypassed = await securityCache.HasPermissionAsync(userId, AppPermissions.AiCredits.Bypass, cancellationToken);

        var wallet = await context.UserCreditWallets
            .AsNoTracking()
            .Where(w => w.UserId == userId)
            .Select(w => new UserCreditWalletDto
            {
                Balance = w.Balance,
                ReservedBalance = w.ReservedBalance,
                AvailableBalance = w.Balance - w.ReservedBalance,
                MinRequiredBalance = settings.MinRequiredBalance,
                IsCreditSystemEnabled = settings.IsCreditSystemEnabled,
                IsBypassed = isBypassed,
                UpdatedAt = w.UpdatedAt
            })
            .FirstAsync(cancellationToken);

        return wallet;
    }

    public async Task<PagedResult<CreditTransactionDto>> GetMyTransactionsAsync(
        string userId,
        CreditTransactionQueryDto query,
        CancellationToken cancellationToken = default)
    {
        var dbQuery = context.CreditTransactions
            .AsNoTracking()
            .Where(t => t.UserId == userId);

        if (query.Type.HasValue)
        {
            dbQuery = dbQuery.Where(t => t.Type == query.Type.Value);
        }

        var totalItems = await dbQuery.CountAsync(cancellationToken);
        var items = await dbQuery
            .OrderByDescending(t => t.CreatedAt)
            .ThenByDescending(t => t.Id)
            .Skip((query.PageNumber - 1) * query.PageSize)
            .Take(query.PageSize)
            .Select(t => new CreditTransactionDto
            {
                Id = t.Id,
                UserId = t.UserId,
                UserEmail = t.User.Email ?? string.Empty,
                UserFullName = t.User.FullName,
                Type = t.Type,
                Amount = t.Amount,
                BalanceAfter = t.BalanceAfter,
                Description = t.Description,
                CreatedByName = t.CreatedBy != null ? t.CreatedBy.FullName : null,
                CreatedAt = t.CreatedAt
            })
            .ToListAsync(cancellationToken);

        return new PagedResult<CreditTransactionDto>(items, query.PageNumber, query.PageSize, totalItems);
    }

    public async Task<AiCreditSettingDto> GetSettingsDtoAsync(CancellationToken cancellationToken = default)
    {
        var entity = await GetSettingsEntityAsync(cancellationToken);
        return MapSettingsToDto(entity);
    }

    public async Task<AiCreditSettingDto> UpdateSettingsAsync(
        UpdateAiCreditSettingRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (request.InputTokenRate < 0 || request.OutputTokenRate < 0)
            throw new AppException("Tỷ giá quy đổi token không được âm.");
        if (request.MinRequiredBalance < 0)
            throw new AppException("Ngưỡng số dư tối thiểu không được âm.");
        if (request.SignupBonusCredits < 0)
            throw new AppException("Mức credit tặng khi đăng ký không được âm.");

        var entity = await context.AiCreditSettings
            .FirstOrDefaultAsync(s => s.Id == AiCreditSetting.SingletonId, cancellationToken);

        if (entity is null)
        {
            entity = new AiCreditSetting { Id = AiCreditSetting.SingletonId };
            context.AiCreditSettings.Add(entity);
        }

        entity.IsCreditSystemEnabled = request.IsCreditSystemEnabled;
        entity.InputTokenRate = request.InputTokenRate;
        entity.OutputTokenRate = request.OutputTokenRate;
        entity.MinRequiredBalance = request.MinRequiredBalance;
        entity.SignupBonusCredits = request.SignupBonusCredits;
        entity.UpdatedAt = DateTime.UtcNow;

        await context.SaveChangesAsync(cancellationToken);
        await cache.RemoveAsync(CacheKeys.AiCredits.Settings, cancellationToken);

        return MapSettingsToDto(entity);
    }

    public async Task<PagedResult<AdminUserWalletDto>> GetAdminWalletsAsync(
        AdminWalletQueryDto query,
        CancellationToken cancellationToken = default)
    {
        var settings = await GetSettingsEntityAsync(cancellationToken);
        var minThreshold = settings.MinRequiredBalance;

        var dbQuery =
            from u in context.Users.AsNoTracking()
            join w in context.UserCreditWallets.AsNoTracking() on u.Id equals w.UserId into walletGroup
            from w in walletGroup.DefaultIfEmpty()
            select new AdminUserWalletDto
            {
                UserId = u.Id,
                Email = u.Email ?? string.Empty,
                FullName = u.FullName,
                AvatarUrl = u.AvatarUrl,
                Balance = w != null ? w.Balance : settings.SignupBonusCredits,
                ReservedBalance = w != null ? w.ReservedBalance : 0m,
                AvailableBalance = w != null ? (w.Balance - w.ReservedBalance) : settings.SignupBonusCredits,
                UpdatedAt = w != null ? w.UpdatedAt : u.CreatedAt
            };

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLower();
            dbQuery = dbQuery.Where(x =>
                x.Email.ToLower().Contains(term) ||
                x.FullName.ToLower().Contains(term));
        }

        if (query.OnlyLowBalance)
        {
            dbQuery = dbQuery.Where(x => x.AvailableBalance < minThreshold);
        }

        var totalItems = await dbQuery.CountAsync(cancellationToken);
        var items = await dbQuery
            .OrderByDescending(x => x.UpdatedAt)
            .ThenBy(x => x.UserId)
            .Skip((query.PageNumber - 1) * query.PageSize)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedResult<AdminUserWalletDto>(items, query.PageNumber, query.PageSize, totalItems);
    }

    public async Task<AdminUserWalletDto> AdjustUserCreditAsync(
        string actorId,
        AdjustUserCreditRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.UserId))
            throw new AppException("Thiếu UserId cần điều chỉnh.");
        if (request.Amount == 0m)
            throw new AppException("Số lượng credit điều chỉnh phải khác 0.");
        if (string.IsNullOrWhiteSpace(request.Description))
            throw new AppException("Vui lòng nhập lý do điều chỉnh credit.");

        var userInfo = await context.Users
            .AsNoTracking()
            .Where(u => u.Id == request.UserId)
            .Select(u => new { u.Id, u.Email, u.FullName, u.AvatarUrl })
            .FirstOrDefaultAsync(cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy người dùng.");

        await EnsureWalletExistsAsync(request.UserId, cancellationToken);

        var amount = Math.Round(request.Amount, 4, MidpointRounding.AwayFromZero);
        var now = DateTime.UtcNow;

        await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);

        int rowsAffected;
        if (amount > 0m)
        {
            rowsAffected = await context.UserCreditWallets
                .Where(w => w.UserId == request.UserId)
                .ExecuteUpdateAsync(setters => setters
                    .SetProperty(w => w.Balance, w => w.Balance + amount)
                    .SetProperty(w => w.UpdatedAt, now),
                    cancellationToken);
        }
        else
        {
            var deduct = Math.Abs(amount);
            rowsAffected = await context.UserCreditWallets
                .Where(w => w.UserId == request.UserId && (w.Balance - w.ReservedBalance) >= deduct)
                .ExecuteUpdateAsync(setters => setters
                    .SetProperty(w => w.Balance, w => w.Balance - deduct)
                    .SetProperty(w => w.UpdatedAt, now),
                    cancellationToken);
        }

        if (rowsAffected == 0)
        {
            throw new AppException("Số dư khả dụng của người dùng không đủ để trừ số lượng này.");
        }

        var updatedWallet = await context.UserCreditWallets
            .AsNoTracking()
            .FirstAsync(w => w.UserId == request.UserId, cancellationToken);

        context.CreditTransactions.Add(new CreditTransaction
        {
            Id = Guid.NewGuid(),
            UserId = request.UserId,
            Type = CreditTransactionType.AdminAdjustment,
            Amount = amount,
            BalanceAfter = updatedWallet.Balance,
            Description = request.Description.Trim(),
            CreatedById = actorId,
            CreatedAt = now
        });

        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        var formattedAmount = Math.Abs(amount).ToString("0.##", CultureInfo.InvariantCulture);
        var verb = amount > 0m ? "được cộng" : "bị trừ";
        await notificationService.SendPersonalNotificationAsync(
            request.UserId,
            NotificationType.CreditAdjusted,
            amount > 0m ? "Ví AI Credit được cộng thêm" : "Ví AI Credit vừa được điều chỉnh",
            $"Tài khoản của bạn vừa {verb} {formattedAmount} AI Credit. Lý do: {request.Description.Trim()}",
            actionUrl: "/credits",
            createdById: actorId,
            cancellationToken: cancellationToken);

        return new AdminUserWalletDto
        {
            UserId = userInfo.Id,
            Email = userInfo.Email ?? string.Empty,
            FullName = userInfo.FullName,
            AvatarUrl = userInfo.AvatarUrl,
            Balance = updatedWallet.Balance,
            ReservedBalance = updatedWallet.ReservedBalance,
            AvailableBalance = updatedWallet.Balance - updatedWallet.ReservedBalance,
            UpdatedAt = updatedWallet.UpdatedAt
        };
    }

    public async Task<PagedResult<CreditTransactionDto>> GetAdminTransactionsAsync(
        CreditTransactionQueryDto query,
        CancellationToken cancellationToken = default)
    {
        var dbQuery = context.CreditTransactions.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLower();
            dbQuery = dbQuery.Where(t =>
                (t.User.Email != null && t.User.Email.ToLower().Contains(term)) ||
                t.User.FullName.ToLower().Contains(term) ||
                t.Description.ToLower().Contains(term));
        }

        if (query.Type.HasValue)
        {
            dbQuery = dbQuery.Where(t => t.Type == query.Type.Value);
        }

        var totalItems = await dbQuery.CountAsync(cancellationToken);
        var items = await dbQuery
            .OrderByDescending(t => t.CreatedAt)
            .ThenByDescending(t => t.Id)
            .Skip((query.PageNumber - 1) * query.PageSize)
            .Take(query.PageSize)
            .Select(t => new CreditTransactionDto
            {
                Id = t.Id,
                UserId = t.UserId,
                UserEmail = t.User.Email ?? string.Empty,
                UserFullName = t.User.FullName,
                Type = t.Type,
                Amount = t.Amount,
                BalanceAfter = t.BalanceAfter,
                Description = t.Description,
                CreatedByName = t.CreatedBy != null ? t.CreatedBy.FullName : null,
                CreatedAt = t.CreatedAt
            })
            .ToListAsync(cancellationToken);

        return new PagedResult<CreditTransactionDto>(items, query.PageNumber, query.PageSize, totalItems);
    }

    public async Task<AdminCreditStatsDto> GetAdminStatsAsync(
        AdminCreditStatsQueryDto query,
        CancellationToken cancellationToken = default)
    {
        var dbQuery = context.CreditTransactions.AsNoTracking().AsQueryable();

        if (query.FromUtc.HasValue)
        {
            var fromUtc = DateTime.SpecifyKind(query.FromUtc.Value, DateTimeKind.Utc);
            dbQuery = dbQuery.Where(t => t.CreatedAt >= fromUtc);
        }

        if (query.ToUtc.HasValue)
        {
            var toUtc = DateTime.SpecifyKind(query.ToUtc.Value, DateTimeKind.Utc);
            dbQuery = dbQuery.Where(t => t.CreatedAt <= toUtc);
        }

        var aggregated = await dbQuery
            .GroupBy(_ => 1)
            .Select(g => new AdminCreditStatsDto
            {
                TotalConsumed = g
                    .Where(t => t.Type == CreditTransactionType.AiUsage)
                    .Sum(t => -t.Amount),
                AiUsageCount = g
                    .Count(t => t.Type == CreditTransactionType.AiUsage),
                TotalGranted = g
                    .Where(t => t.Amount > 0m &&
                        (t.Type == CreditTransactionType.SignupBonus || t.Type == CreditTransactionType.AdminAdjustment))
                    .Sum(t => t.Amount),
                TotalRevoked = g
                    .Where(t => t.Type == CreditTransactionType.AdminAdjustment && t.Amount < 0m)
                    .Sum(t => -t.Amount)
            })
            .OrderBy(s => s.AiUsageCount)
            .FirstOrDefaultAsync(cancellationToken);

        return aggregated ?? new AdminCreditStatsDto();
    }

    private async Task<AiCreditSetting> GetSettingsEntityAsync(CancellationToken cancellationToken)
    {
        var cached = await cache.GetOrSetAsync(
            CacheKeys.AiCredits.Settings,
            async ct =>
            {
                var dbSetting = await context.AiCreditSettings
                    .AsNoTracking()
                    .FirstOrDefaultAsync(s => s.Id == AiCreditSetting.SingletonId, ct);

                return dbSetting ?? new AiCreditSetting();
            },
            CacheKeys.AiCredits.SettingsTtl,
            ct: cancellationToken);

        return cached ?? new AiCreditSetting();
    }

    private static AiCreditSettingDto MapSettingsToDto(AiCreditSetting entity) => new()
    {
        IsCreditSystemEnabled = entity.IsCreditSystemEnabled,
        InputTokenRate = entity.InputTokenRate,
        OutputTokenRate = entity.OutputTokenRate,
        MinRequiredBalance = entity.MinRequiredBalance,
        SignupBonusCredits = entity.SignupBonusCredits,
        UpdatedAt = entity.UpdatedAt
    };
}
