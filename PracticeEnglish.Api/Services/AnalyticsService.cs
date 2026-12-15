using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Analytics;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;
using StackExchange.Redis;

namespace PracticeEnglish.Api.Services;

public class AnalyticsService(
    AppDbContext context,
    IRedisCacheService cache,
    IOptions<RedisSettings> redisSettings,
    ILogger<AnalyticsService> logger,
    StudyPresenceTracker? presenceTracker = null,
    IConnectionMultiplexer? mux = null) : IAnalyticsService
{
    private static readonly TimeSpan DefaultVietnamOffset = TimeSpan.FromMinutes(420);

    private static readonly HashSet<string> AllowedModules = new(StringComparer.Ordinal)
    {
        "toeic_lr",
        "toeic_dictation",
        "toeic_drill",
        "srs",
        "article",
        "picture",
        "speaking"
    };

    private string Prefix(string key) => $"{redisSettings.Value.InstancePrefix}{key}";

    private bool IsRedisConnected => mux is { IsConnected: true };

    public async Task RecordDailyActiveAsync(string userId, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(userId))
            return;

        var nowUtc = DateTime.UtcNow;
        var todayVn = DateOnly.FromDateTime(nowUtc + DefaultVietnamOffset);
        var syncedKey = CacheKeys.Analytics.DauSynced(todayVn, userId);

        try
        {
            if (IsRedisConnected)
            {
                var db = mux!.GetDatabase();
                // Dùng SET NX để các request song song khi mở trang chỉ ghi DB tối đa 1 lần/ngày
                var acquired = await db.StringSetAsync(
                    Prefix(syncedKey),
                    "1",
                    CacheKeys.Analytics.DauSyncedTtl,
                    When.NotExists);

                if (!acquired)
                    return;
            }

            await UpsertDailyActivityAsync(userId, todayVn, 0, nowUtc, cancellationToken);
        }
        catch (Exception ex)
        {
            // Không để lỗi tracking làm gián đoạn luồng request chính của người dùng
            logger.LogWarning(ex, "Failed to record daily active user {UserId}.", userId);
        }
    }

    private const string GuestActorPrefix = "guest:";

    public async Task RecordStudyTimeOnlyAsync(
        string actorId,
        bool isGuest,
        string module,
        int elapsedSeconds,
        int timezoneOffsetMinutes,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(actorId))
            return;

        if (isGuest && !IsRedisConnected)
            return;

        var nowUtc = DateTime.UtcNow;
        var offset = TimeSpan.FromMinutes(Math.Clamp(timezoneOffsetMinutes, -720, 840));
        var studyDate = DateOnly.FromDateTime(nowUtc + offset);
        var normalizedModule = NormalizeModule(module);
        var trimmedId = actorId.Trim();
        var throttleKey = isGuest ? $"{GuestActorPrefix}{trimmedId}" : trimmedId;

        try
        {
            var (shouldIncrement, safeSeconds) = await TryConsumeStudyPingQuotaAsync(throttleKey, elapsedSeconds);
            if (!shouldIncrement)
                return;

            if (isGuest)
            {
                var db = mux!.GetDatabase();
                var guestSecKey = Prefix(CacheKeys.Analytics.GuestStudySeconds(studyDate));
                await db.StringIncrementAsync(guestSecKey, safeSeconds);
                await db.KeyExpireAsync(guestSecKey, CacheKeys.Analytics.GuestStudySecondsTtl);
                return;
            }

            await UpsertDailyActivityAsync(trimmedId, studyDate, safeSeconds, nowUtc, cancellationToken);

            if (IsRedisConnected)
            {
                var db = mux!.GetDatabase();
                var syncedKey = Prefix(CacheKeys.Analytics.DauSynced(studyDate, trimmedId));
                await db.StringSetAsync(syncedKey, "1", CacheKeys.Analytics.DauSyncedTtl);
            }
        }
        catch (Exception ex)
        {
            logger.LogWarning(
                ex,
                "Failed to record study time for {ActorType} {ActorId} (module {Module}).",
                isGuest ? "guest" : "user",
                trimmedId,
                normalizedModule);
        }
    }

    private async Task<(bool ShouldIncrement, int SafeSeconds)> TryConsumeStudyPingQuotaAsync(
        string actorKey,
        int elapsedSeconds)
    {
        var safeSeconds = Math.Clamp(elapsedSeconds, 1, 60);
        if (!IsRedisConnected)
            return (true, safeSeconds);

        var nowUnix = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        var shouldIncrement = true;
        var db = mux!.GetDatabase();
        var lastPingKey = Prefix(CacheKeys.Analytics.HeartbeatLastPing(actorKey));
        var lastPingVal = await db.StringGetAsync(lastPingKey);

        if (!lastPingVal.IsNullOrEmpty && long.TryParse((string)lastPingVal!, out var lastPingUnix))
        {
            var delta = nowUnix - lastPingUnix;
            if (delta < 15)
            {
                shouldIncrement = false;
            }
            else
            {
                safeSeconds = (int)Math.Min(safeSeconds, Math.Max(1, delta + 5));
            }
        }

        await db.StringSetAsync(lastPingKey, nowUnix.ToString(), CacheKeys.Analytics.HeartbeatLastPingTtl);
        return (shouldIncrement, safeSeconds);
    }

    public async Task<AdminAnalyticsOverviewDto> GetAdminOverviewAsync(
        int days = 7,
        DateOnly? fromDate = null,
        DateOnly? toDate = null,
        int tzOffsetMinutes = 420,
        string? excludeUserId = null,
        CancellationToken cancellationToken = default)
    {
        var clampedOffset = Math.Clamp(tzOffsetMinutes, -720, 840);
        var offset = TimeSpan.FromMinutes(clampedOffset);
        var today = DateOnly.FromDateTime(DateTime.UtcNow + offset);

        DateOnly startDate;
        DateOnly endDate;

        if (fromDate.HasValue && toDate.HasValue)
        {
            startDate = fromDate.Value <= toDate.Value ? fromDate.Value : toDate.Value;
            endDate = fromDate.Value <= toDate.Value ? toDate.Value : fromDate.Value;
            if (endDate > today)
                endDate = today;
            if (startDate > endDate)
                startDate = endDate;

            // Giới hạn tối đa 365 ngày để tránh truy vấn quá rộng
            if (endDate.DayNumber - startDate.DayNumber + 1 > 365)
                startDate = endDate.AddDays(-364);
        }
        else
        {
            var clampedDays = Math.Clamp(days, 1, 365);
            endDate = today;
            startDate = today.AddDays(-(clampedDays - 1));
        }

        var cacheKey = CacheKeys.Analytics.AdminOverview(startDate, endDate, clampedOffset);

        var overview = await cache.GetOrSetAsync(
            cacheKey,
            ct => BuildHistoricalOverviewAsync(startDate, endDate, clampedOffset, ct),
            CacheKeys.Analytics.AdminOverviewTtl,
            ct: cancellationToken) ?? new AdminAnalyticsOverviewDto();

        var liveSnapshot = presenceTracker?.GetSnapshot(excludeActorKey: excludeUserId) ?? new LiveLearnersSnapshotDto();
        overview.OnlineUsersNow = liveSnapshot.OnlineUsersNow;
        overview.OnlineLearnersNow = liveSnapshot.OnlineLearnersNow;
        overview.OnlineGuestsNow = liveSnapshot.OnlineGuestsNow;
        overview.OnlineByModule = liveSnapshot.OnlineByModule;
        overview.GuestStudyMinutesToday = await GetGuestStudyMinutesAsync(today);

        return overview;
    }

    private async Task<AdminAnalyticsOverviewDto> BuildHistoricalOverviewAsync(
        DateOnly startDate,
        DateOnly endDate,
        int tzOffsetMinutes,
        CancellationToken cancellationToken)
    {
        var offset = TimeSpan.FromMinutes(tzOffsetMinutes);
        var today = DateOnly.FromDateTime(DateTime.UtcNow + offset);
        var yesterday = today.AddDays(-1);

        // Mở rộng vùng query tối thiểu bao gồm hôm qua và hôm nay cho 4 thẻ KPI
        var queryStartDate = startDate < yesterday ? startDate : yesterday;
        var queryEndDate = endDate > today ? endDate : today;

        var queryStartUtc = DateTime.SpecifyKind(
            queryStartDate.ToDateTime(TimeOnly.MinValue) - offset,
            DateTimeKind.Utc);
        var queryEndUtc = DateTime.SpecifyKind(
            queryEndDate.AddDays(1).ToDateTime(TimeOnly.MinValue) - offset,
            DateTimeKind.Utc);

        var registrationRows = await context.Users
            .AsNoTracking()
            .Where(u => u.CreatedAt >= queryStartUtc && u.CreatedAt < queryEndUtc)
            .GroupBy(u => u.CreatedAt.AddMinutes(tzOffsetMinutes).Date)
            .Select(g => new { Date = g.Key, Count = g.Count() })
            .ToListAsync(cancellationToken);

        var registrationsByDate = registrationRows
            .ToDictionary(x => DateOnly.FromDateTime(x.Date), x => x.Count);

        var dailyStatRows = await context.UserDailyStudyStats
            .AsNoTracking()
            .Where(s => s.StudyDate >= queryStartDate && s.StudyDate <= queryEndDate)
            .GroupBy(s => s.StudyDate)
            .Select(g => new
            {
                Date = g.Key,
                ActiveUsers = g.Count(),
                ActiveLearners = g.Count(x => x.StudySeconds > 0 || x.ReviewCount > 0),
                TotalStudySeconds = g.Sum(x => x.StudySeconds),
                TotalReviews = g.Sum(x => x.ReviewCount)
            })
            .ToListAsync(cancellationToken);

        var statsByDate = dailyStatRows.ToDictionary(x => x.Date);

        var activeUsers7Days = await context.UserDailyStudyStats
            .AsNoTracking()
            .Where(s => s.StudyDate >= today.AddDays(-6) && s.StudyDate <= today)
            .Select(s => s.UserId)
            .Distinct()
            .CountAsync(cancellationToken);

        var totalSeriesDays = endDate.DayNumber - startDate.DayNumber + 1;
        var dailySeries = new List<AdminDailyAnalyticsPointDto>(totalSeriesDays);
        for (var date = startDate; date <= endDate; date = date.AddDays(1))
        {
            registrationsByDate.TryGetValue(date, out var regCount);
            statsByDate.TryGetValue(date, out var dayStat);

            dailySeries.Add(new AdminDailyAnalyticsPointDto
            {
                Date = date,
                Registrations = regCount,
                ActiveUsers = dayStat?.ActiveUsers ?? 0,
                StudyMinutes = (int)Math.Round((dayStat?.TotalStudySeconds ?? 0) / 60.0)
            });
        }

        registrationsByDate.TryGetValue(today, out var regToday);
        registrationsByDate.TryGetValue(yesterday, out var regYesterday);
        statsByDate.TryGetValue(today, out var todayStat);
        statsByDate.TryGetValue(yesterday, out var yesterdayStat);

        var totalStudyMinutesToday = (int)Math.Round((todayStat?.TotalStudySeconds ?? 0) / 60.0);
        var activeLearnersToday = todayStat?.ActiveLearners ?? 0;
        var avgMinutes = activeLearnersToday > 0
            ? (int)Math.Round(totalStudyMinutesToday / (double)activeLearnersToday)
            : 0;

        return new AdminAnalyticsOverviewDto
        {
            RegistrationsToday = regToday,
            RegistrationsYesterday = regYesterday,
            ActiveUsersToday = todayStat?.ActiveUsers ?? 0,
            ActiveUsersYesterday = yesterdayStat?.ActiveUsers ?? 0,
            ActiveUsers7Days = activeUsers7Days,
            ActiveLearnersToday = activeLearnersToday,
            TotalStudyMinutesToday = totalStudyMinutesToday,
            AvgStudyMinutesPerLearnerToday = avgMinutes,
            TotalReviewsToday = todayStat?.TotalReviews ?? 0,
            DailySeries = dailySeries
        };
    }

    private async Task<int> GetGuestStudyMinutesAsync(DateOnly date)
    {
        if (!IsRedisConnected)
            return 0;

        try
        {
            var db = mux!.GetDatabase();
            var val = await db.StringGetAsync(Prefix(CacheKeys.Analytics.GuestStudySeconds(date)));
            if (!val.IsNullOrEmpty && long.TryParse((string)val!, out var totalSeconds) && totalSeconds > 0)
            {
                return (int)Math.Round(totalSeconds / 60.0);
            }
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed to read guest study seconds from Redis.");
        }

        return 0;
    }

    private Task UpsertDailyActivityAsync(
        string userId,
        DateOnly studyDate,
        int addedSeconds,
        DateTime nowUtc,
        CancellationToken cancellationToken)
    {
        return context.Database.ExecuteSqlInterpolatedAsync($"""
            INSERT INTO "UserDailyStudyStats" ("Id", "UserId", "StudyDate", "ReviewCount", "StudySeconds", "LastActiveAt")
            VALUES ({Guid.NewGuid()}, {userId}, {studyDate}, 0, {addedSeconds}, {nowUtc})
            ON CONFLICT ("UserId", "StudyDate")
            DO UPDATE SET
                "StudySeconds" = "UserDailyStudyStats"."StudySeconds" + {addedSeconds},
                "LastActiveAt" = {nowUtc};
            """, cancellationToken);
    }

    public static bool TryNormalizeStudyModule(string? module, out string normalizedModule)
    {
        if (!string.IsNullOrWhiteSpace(module))
        {
            var candidate = module.Trim().ToLowerInvariant();
            if (AllowedModules.Contains(candidate))
            {
                normalizedModule = candidate;
                return true;
            }
        }

        normalizedModule = string.Empty;
        return false;
    }

    public static string NormalizeModule(string? module)
        => TryNormalizeStudyModule(module, out var normalized) ? normalized : "other";
}
