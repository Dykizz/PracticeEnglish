using System.Collections.Concurrent;
using System.Data;
using System.Data.Common;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Npgsql;
using NpgsqlTypes;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Toeic;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

/// <summary>
/// Lưu epoch cache theo từng đề thi để invalidate O(1) mà không cần quét key trong IMemoryCache.
/// </summary>
public sealed class ToeicAnalyticsCacheEpochStore
{
    private readonly ConcurrentDictionary<Guid, long> _epochs = new();

    public long GetEpoch(Guid examId) => _epochs.GetOrAdd(examId, 0);

    public void Bump(Guid examId) => _epochs.AddOrUpdate(examId, 1, (_, current) => current + 1);
}

public class ToeicAnalyticsService(
    AppDbContext context,
    IMemoryCache memoryCache,
    ToeicAnalyticsCacheEpochStore epochStore) : IToeicAnalyticsService
{
    private static readonly TimeSpan CacheTtl = TimeSpan.FromMinutes(2);
    private const string FullModeName = nameof(ToeicExamMode.Full);
    private const int VietnamUtcOffsetHours = 7;

    private static readonly ToeicScoreBand[] ScoreBands = Enum.GetValues<ToeicScoreBand>();

    public void InvalidateExamCache(Guid examId) => epochStore.Bump(examId);

    public async Task<ToeicOverviewAnalyticsDto> GetOverviewAnalyticsAsync(
        string idOrSlug,
        ToeicAnalyticsQueryParams queryParams,
        CancellationToken ct = default)
    {
        var examId = await ResolveExamIdAsync(idOrSlug, ct);
        var window = BuildDateWindow(queryParams.FromDate, queryParams.ToDate, queryParams.TzOffsetMinutes);
        var epoch = epochStore.GetEpoch(examId);
        var cacheKey =
            $"toeic:analytics:overview:{examId}:{epoch}:{window.FromUtc?.Ticks ?? 0}:{window.ToUtcExclusive?.Ticks ?? 0}:{window.TzOffsetMinutes}";

        return await GetOrComputeCachedAsync(cacheKey, ct, conn => BuildOverviewAsync(conn, examId, window, ct));
    }

    public async Task<ToeicQuestionAnalyticsResponseDto> GetQuestionAnalyticsAsync(
        string idOrSlug,
        ToeicQuestionsQueryParams queryParams,
        CancellationToken ct = default)
    {
        var examId = await ResolveExamIdAsync(idOrSlug, ct);
        var window = BuildDateWindow(queryParams.FromDate, queryParams.ToDate, queryParams.TzOffsetMinutes);
        var modeKey = queryParams.Mode?.ToString() ?? "All";
        var epoch = epochStore.GetEpoch(examId);
        var cacheKey =
            $"toeic:analytics:questions:{examId}:{epoch}:{window.FromLocalDate?.DayNumber ?? 0}:{window.ToLocalDate?.DayNumber ?? 0}:{modeKey}";

        return await GetOrComputeCachedAsync(
            cacheKey,
            ct,
            async conn =>
            {
                var questionStats = await QueryQuestionRollupStatsAsync(conn, examId, window, queryParams.Mode, ct);
                return new ToeicQuestionAnalyticsResponseDto
                {
                    QuestionStats = questionStats,
                    LowestAccuracyQuestions = PickLowestAccuracyQuestions(questionStats),
                };
            });
    }

    public async Task<PagedResult<ToeicRecentSubmissionDto>> GetRecentSubmissionsAsync(
        string idOrSlug,
        ToeicSubmissionsQueryParams queryParams,
        CancellationToken ct = default)
    {
        var examId = await ResolveExamIdAsync(idOrSlug, ct);
        var window = BuildDateWindow(queryParams.FromDate, queryParams.ToDate, queryParams.TzOffsetMinutes);

        var query = context.ToeicExamSubmissions
            .AsNoTracking()
            .Where(s => s.ExamId == examId);

        if (window.FromUtc.HasValue)
        {
            query = query.Where(s => s.CompletedAt >= window.FromUtc.Value);
        }

        if (window.ToUtcExclusive.HasValue)
        {
            query = query.Where(s => s.CompletedAt < window.ToUtcExclusive.Value);
        }

        if (queryParams.Mode.HasValue)
        {
            var mode = queryParams.Mode.Value;
            query = query.Where(s => s.Mode == mode);
        }

        return await query
            .OrderByDescending(s => s.CompletedAt)
            .Select(s => new ToeicRecentSubmissionDto
            {
                Id = s.Id,
                LearnerName = !string.IsNullOrWhiteSpace(s.User.FullName)
                    ? s.User.FullName
                    : (s.User.UserName ?? s.User.Email ?? "Học viên"),
                LearnerEmail = s.User.Email ?? string.Empty,
                Mode = s.Mode,
                SelectedParts = s.SelectedParts,
                TotalScore = s.Mode == ToeicExamMode.Full ? s.TotalScore : null,
                ListeningScore = s.Mode == ToeicExamMode.Full ? s.ListeningScaledScore : null,
                ReadingScore = s.Mode == ToeicExamMode.Full ? s.ReadingScaledScore : null,
                AccuracyPercentage = Math.Round(s.AccuracyPercentage, 1),
                DurationMinutes = (int)Math.Max(1, Math.Round(s.DurationSpentSeconds / 60.0)),
                CompletedAt = s.CompletedAt,
            })
            .ToPagedResultAsync(queryParams);
    }

    /// <summary>
    /// Cộng dồn thống kê theo ngày khi có bài nộp mới.
    /// StatDate được chốt theo giờ Việt Nam (UTC+7) để bảng rollup gọn nhẹ.
    /// </summary>
    public static async Task RecordQuestionDailyStatsAsync(
        AppDbContext dbContext,
        Guid examId,
        ToeicExamMode mode,
        DateTime completedAtUtc,
        IReadOnlyList<ToeicSubmittedAnswerData> submittedAnswers,
        CancellationToken ct)
    {
        if (submittedAnswers.Count == 0)
        {
            return;
        }

        var statDate = DateOnly.FromDateTime(completedAtUtc.AddHours(VietnamUtcOffsetHours));
        var columns = BuildQuestionStatColumns(submittedAnswers);

        const string sql = """
            INSERT INTO "ToeicQuestionDailyStats" (
                "ExamId", "StatDate", "Mode", "QuestionNumber", "PartNumber",
                "AttemptsCount", "CorrectCount", "WrongCount", "SkipCount",
                "ChoiceACount", "ChoiceBCount", "ChoiceCCount", "ChoiceDCount"
            )
            SELECT
                @examId,
                @statDate,
                @mode,
                u."QuestionNumber",
                u."PartNumber",
                1,
                u."CorrectCount",
                u."WrongCount",
                u."SkipCount",
                u."ChoiceACount",
                u."ChoiceBCount",
                u."ChoiceCCount",
                u."ChoiceDCount"
            FROM unnest(
                @qNums,
                @pNums,
                @corrects,
                @wrongs,
                @skips,
                @choiceAs,
                @choiceBs,
                @choiceCs,
                @choiceDs
            ) AS u(
                "QuestionNumber", "PartNumber",
                "CorrectCount", "WrongCount", "SkipCount",
                "ChoiceACount", "ChoiceBCount", "ChoiceCCount", "ChoiceDCount"
            )
            ON CONFLICT ("ExamId", "StatDate", "Mode", "QuestionNumber")
            DO UPDATE SET
                "AttemptsCount" = "ToeicQuestionDailyStats"."AttemptsCount" + 1,
                "CorrectCount"  = "ToeicQuestionDailyStats"."CorrectCount"  + EXCLUDED."CorrectCount",
                "WrongCount"    = "ToeicQuestionDailyStats"."WrongCount"    + EXCLUDED."WrongCount",
                "SkipCount"     = "ToeicQuestionDailyStats"."SkipCount"     + EXCLUDED."SkipCount",
                "ChoiceACount"  = "ToeicQuestionDailyStats"."ChoiceACount"  + EXCLUDED."ChoiceACount",
                "ChoiceBCount"  = "ToeicQuestionDailyStats"."ChoiceBCount"  + EXCLUDED."ChoiceBCount",
                "ChoiceCCount"  = "ToeicQuestionDailyStats"."ChoiceCCount"  + EXCLUDED."ChoiceCCount",
                "ChoiceDCount"  = "ToeicQuestionDailyStats"."ChoiceDCount"  + EXCLUDED."ChoiceDCount";
            """;

        var parameters = new object[]
        {
            new NpgsqlParameter("@examId", examId),
            new NpgsqlParameter("@statDate", NpgsqlDbType.Date) { Value = statDate },
            new NpgsqlParameter("@mode", mode.ToString()),
            new NpgsqlParameter("@qNums", NpgsqlDbType.Array | NpgsqlDbType.Integer) { Value = columns.QuestionNumbers },
            new NpgsqlParameter("@pNums", NpgsqlDbType.Array | NpgsqlDbType.Integer) { Value = columns.PartNumbers },
            new NpgsqlParameter("@corrects", NpgsqlDbType.Array | NpgsqlDbType.Integer) { Value = columns.Corrects },
            new NpgsqlParameter("@wrongs", NpgsqlDbType.Array | NpgsqlDbType.Integer) { Value = columns.Wrongs },
            new NpgsqlParameter("@skips", NpgsqlDbType.Array | NpgsqlDbType.Integer) { Value = columns.Skips },
            new NpgsqlParameter("@choiceAs", NpgsqlDbType.Array | NpgsqlDbType.Integer) { Value = columns.ChoiceAs },
            new NpgsqlParameter("@choiceBs", NpgsqlDbType.Array | NpgsqlDbType.Integer) { Value = columns.ChoiceBs },
            new NpgsqlParameter("@choiceCs", NpgsqlDbType.Array | NpgsqlDbType.Integer) { Value = columns.ChoiceCs },
            new NpgsqlParameter("@choiceDs", NpgsqlDbType.Array | NpgsqlDbType.Integer) { Value = columns.ChoiceDs },
        };

        await dbContext.Database.ExecuteSqlRawAsync(sql, parameters, ct);
    }

    private async Task<T> GetOrComputeCachedAsync<T>(
        string cacheKey,
        CancellationToken ct,
        Func<DbConnection, Task<T>> compute)
    {
        if (memoryCache.TryGetValue(cacheKey, out T? cached) && cached is not null)
        {
            return cached;
        }

        var result = await ExecuteWithOpenConnectionAsync(compute, ct);
        memoryCache.Set(cacheKey, result, CacheTtl);
        return result;
    }

    private async Task<T> ExecuteWithOpenConnectionAsync<T>(
        Func<DbConnection, Task<T>> action,
        CancellationToken ct)
    {
        var conn = context.Database.GetDbConnection();
        var shouldClose = conn.State != ConnectionState.Open;
        if (shouldClose)
        {
            await conn.OpenAsync(ct);
        }

        try
        {
            return await action(conn);
        }
        finally
        {
            if (shouldClose && conn.State == ConnectionState.Open)
            {
                await conn.CloseAsync();
            }
        }
    }

    private static async Task<ToeicOverviewAnalyticsDto> BuildOverviewAsync(
        DbConnection conn,
        Guid examId,
        DateWindow window,
        CancellationToken ct)
    {
        var (kpis, bands) = await QueryKpisAndBandsAsync(conn, examId, window, ct);
        var (activeInProgress, activeFullSessions) = await QueryActiveSessionsAsync(conn, examId, window, ct);
        var dailyTrend = await QueryDailyTrendAsync(conn, examId, window, ct);
        var partStats = await QueryPartStatsAsync(conn, examId, window, ct);

        kpis.ActiveInProgress = activeInProgress;
        var fullTotalAttempts = kpis.FullSubmissions + activeFullSessions;
        kpis.FullCompletionRate = fullTotalAttempts > 0
            ? Round1((double)kpis.FullSubmissions / fullTotalAttempts * 100)
            : 0;
        kpis.LearnerGrowthPercent = await QueryLearnerGrowthAsync(conn, examId, window, kpis.UniqueLearners, ct);

        return new ToeicOverviewAnalyticsDto
        {
            Kpis = kpis,
            ScoreDistribution = bands,
            DailyTrend = dailyTrend,
            PartAccuracyByMode = partStats,
        };
    }

    private async Task<Guid> ResolveExamIdAsync(string idOrSlug, CancellationToken ct)
    {
        var isGuid = Guid.TryParse(idOrSlug, out var examGuid);
        var examId = await context.ToeicExams
            .AsNoTracking()
            .Where(e => e.DeletedAt == null && (isGuid ? e.Id == examGuid : e.Slug == idOrSlug))
            .Select(e => (Guid?)e.Id)
            .FirstOrDefaultAsync(ct);

        return examId ?? throw new NotFoundException($"Không tìm thấy đề thi TOEIC '{idOrSlug}'.");
    }

    private static DateWindow BuildDateWindow(DateTime? fromDate, DateTime? toDate, int tzOffsetMinutes)
    {
        var clampedOffset = Math.Clamp(tzOffsetMinutes, -720, 840);
        DateTime? fromUtc = null;
        DateTime? toUtcExclusive = null;
        DateOnly? fromLocalDate = null;
        DateOnly? toLocalDate = null;

        if (fromDate.HasValue)
        {
            var localFrom = ToLocalDate(fromDate.Value, clampedOffset);
            fromLocalDate = DateOnly.FromDateTime(localFrom);
            fromUtc = DateTime.SpecifyKind(localFrom.AddMinutes(-clampedOffset), DateTimeKind.Utc);
        }

        if (toDate.HasValue)
        {
            var localTo = ToLocalDate(toDate.Value, clampedOffset);
            toLocalDate = DateOnly.FromDateTime(localTo);
            toUtcExclusive = DateTime.SpecifyKind(localTo.AddDays(1).AddMinutes(-clampedOffset), DateTimeKind.Utc);
        }

        return new DateWindow(fromUtc, toUtcExclusive, fromLocalDate, toLocalDate, clampedOffset);
    }

    private static DateTime ToLocalDate(DateTime value, int offsetMinutes)
        => value.Kind == DateTimeKind.Utc
            ? value.AddMinutes(offsetMinutes).Date
            : value.Date;

    private static string AppendDateFilter(
        string alias,
        string columnName,
        DateWindow window,
        List<NpgsqlParameter> parameters)
    {
        var clauses = string.Empty;
        if (window.FromUtc.HasValue)
        {
            clauses += $" AND {alias}.\"{columnName}\" >= @fromUtc";
            parameters.Add(new NpgsqlParameter("@fromUtc", window.FromUtc.Value));
        }

        if (window.ToUtcExclusive.HasValue)
        {
            clauses += $" AND {alias}.\"{columnName}\" < @toUtcExclusive";
            parameters.Add(new NpgsqlParameter("@toUtcExclusive", window.ToUtcExclusive.Value));
        }

        return clauses;
    }

    private static DbCommand CreateCommand(
        DbConnection conn,
        string sql,
        IEnumerable<NpgsqlParameter> parameters)
    {
        var cmd = conn.CreateCommand();
        cmd.CommandText = sql;
        foreach (var param in parameters)
        {
            cmd.Parameters.Add(param);
        }
        return cmd;
    }

    private static async Task<(ToeicOverviewKpisDto Kpis, List<ToeicScoreBandStatDto> Bands)>
        QueryKpisAndBandsAsync(
            DbConnection conn,
            Guid examId,
            DateWindow window,
            CancellationToken ct)
    {
        var parameters = new List<NpgsqlParameter>
        {
            new("@examId", examId),
            new("@fullMode", FullModeName),
        };
        var dateFilter = AppendDateFilter("s", "CompletedAt", window, parameters);

        var sql = $"""
            SELECT
                COUNT(*)::int AS total_submissions,
                COUNT(*) FILTER (WHERE s."Mode" = @fullMode)::int AS full_submissions,
                COUNT(*) FILTER (WHERE s."Mode" <> @fullMode)::int AS practice_submissions,
                COUNT(DISTINCT s."UserId")::int AS unique_learners,
                COALESCE(ROUND(AVG(s."TotalScore") FILTER (WHERE s."Mode" = @fullMode)), 0)::int AS avg_full_score,
                COALESCE(ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY s."TotalScore") FILTER (WHERE s."Mode" = @fullMode)), 0)::int AS median_full_score,
                COALESCE(ROUND(AVG(s."ListeningScaledScore") FILTER (WHERE s."Mode" = @fullMode)), 0)::int AS avg_listening_score,
                COALESCE(ROUND(AVG(s."ReadingScaledScore") FILTER (WHERE s."Mode" = @fullMode)), 0)::int AS avg_reading_score,
                COALESCE(AVG(s."AccuracyPercentage"), 0)::double precision AS avg_accuracy,
                COALESCE(ROUND(AVG(s."DurationSpentSeconds" / 60.0) FILTER (WHERE s."Mode" = @fullMode)), 0)::int AS avg_full_duration_minutes,
                COUNT(*) FILTER (WHERE s."Mode" = @fullMode AND s."TotalScore" < 350)::int AS band_lt350,
                COUNT(*) FILTER (WHERE s."Mode" = @fullMode AND s."TotalScore" >= 350 AND s."TotalScore" <= 495)::int AS band_350_495,
                COUNT(*) FILTER (WHERE s."Mode" = @fullMode AND s."TotalScore" >= 500 AND s."TotalScore" <= 645)::int AS band_500_645,
                COUNT(*) FILTER (WHERE s."Mode" = @fullMode AND s."TotalScore" >= 650 AND s."TotalScore" <= 795)::int AS band_650_795,
                COUNT(*) FILTER (WHERE s."Mode" = @fullMode AND s."TotalScore" >= 800 AND s."TotalScore" <= 900)::int AS band_800_900,
                COUNT(*) FILTER (WHERE s."Mode" = @fullMode AND s."TotalScore" > 900)::int AS band_gt900
            FROM "ToeicExamSubmissions" s
            WHERE s."ExamId" = @examId{dateFilter};
            """;

        await using var cmd = CreateCommand(conn, sql, parameters);
        await using var reader = await cmd.ExecuteReaderAsync(ct);
        if (!await reader.ReadAsync(ct))
        {
            return (new ToeicOverviewKpisDto(), BuildScoreBands([0, 0, 0, 0, 0, 0], 0));
        }

        var fullCount = reader.GetInt32(1);
        var kpis = new ToeicOverviewKpisDto
        {
            TotalSubmissions = reader.GetInt32(0),
            FullSubmissions = fullCount,
            PracticeSubmissions = reader.GetInt32(2),
            UniqueLearners = reader.GetInt32(3),
            AvgFullScore = reader.GetInt32(4),
            MedianFullScore = reader.GetInt32(5),
            AvgListeningScore = reader.GetInt32(6),
            AvgReadingScore = reader.GetInt32(7),
            AvgAccuracy = Round1(reader.GetDouble(8)),
            AvgFullDurationMinutes = reader.GetInt32(9),
        };

        var bandCounts = new[]
        {
            reader.GetInt32(10),
            reader.GetInt32(11),
            reader.GetInt32(12),
            reader.GetInt32(13),
            reader.GetInt32(14),
            reader.GetInt32(15),
        };

        return (kpis, BuildScoreBands(bandCounts, fullCount));
    }

    private static List<ToeicScoreBandStatDto> BuildScoreBands(int[] counts, int fullTotal)
    {
        var list = new List<ToeicScoreBandStatDto>(ScoreBands.Length);
        for (var i = 0; i < ScoreBands.Length; i++)
        {
            var count = counts[i];
            list.Add(new ToeicScoreBandStatDto
            {
                Band = ScoreBands[i],
                Count = count,
                Percentage = ToPercent(count, fullTotal),
            });
        }
        return list;
    }

    private static async Task<(int ActiveInProgress, int ActiveFullSessions)> QueryActiveSessionsAsync(
        DbConnection conn,
        Guid examId,
        DateWindow window,
        CancellationToken ct)
    {
        var parameters = new List<NpgsqlParameter>
        {
            new("@examId", examId),
            new("@fullMode", FullModeName),
        };
        var dateFilter = AppendDateFilter("sess", "LastActiveAt", window, parameters);

        var sql = $"""
            SELECT
                COUNT(*)::int AS active_in_progress,
                COUNT(*) FILTER (WHERE sess."Mode" = @fullMode)::int AS active_full_sessions
            FROM "ToeicExamSessions" sess
            WHERE sess."ExamId" = @examId
              AND NOT sess."IsSubmitted"{dateFilter};
            """;

        await using var cmd = CreateCommand(conn, sql, parameters);
        await using var reader = await cmd.ExecuteReaderAsync(ct);
        return await reader.ReadAsync(ct)
            ? (reader.GetInt32(0), reader.GetInt32(1))
            : (0, 0);
    }

    private static async Task<double?> QueryLearnerGrowthAsync(
        DbConnection conn,
        Guid examId,
        DateWindow window,
        int currentLearners,
        CancellationToken ct)
    {
        if (!window.FromUtc.HasValue || !window.ToUtcExclusive.HasValue)
        {
            return null;
        }

        var span = window.ToUtcExclusive.Value - window.FromUtc.Value;
        if (span <= TimeSpan.Zero)
        {
            return null;
        }

        const string sql = """
            SELECT COUNT(DISTINCT s."UserId")::int
            FROM "ToeicExamSubmissions" s
            WHERE s."ExamId" = @examId
              AND s."CompletedAt" >= @prevFromUtc
              AND s."CompletedAt" < @prevToUtcExclusive;
            """;

        await using var cmd = CreateCommand(conn, sql,
        [
            new("@examId", examId),
            new("@prevFromUtc", window.FromUtc.Value - span),
            new("@prevToUtcExclusive", window.FromUtc.Value),
        ]);

        var scalar = await cmd.ExecuteScalarAsync(ct);
        var prevLearners = scalar is int count ? count : Convert.ToInt32(scalar ?? 0);
        if (prevLearners <= 0)
        {
            return null;
        }

        return Round1((double)(currentLearners - prevLearners) / prevLearners * 100);
    }

    private static async Task<List<ToeicDailyTrendPointDto>> QueryDailyTrendAsync(
        DbConnection conn,
        Guid examId,
        DateWindow window,
        CancellationToken ct)
    {
        var parameters = new List<NpgsqlParameter>
        {
            new("@examId", examId),
            new("@tzOffset", window.TzOffsetMinutes),
            new("@fullMode", FullModeName),
        };
        var dateFilter = AppendDateFilter("s", "CompletedAt", window, parameters);

        var sql = $"""
            SELECT
                (s."CompletedAt" + make_interval(mins => @tzOffset))::date AS local_date,
                COUNT(*) FILTER (WHERE s."Mode" = @fullMode)::int AS full_count,
                COUNT(*) FILTER (WHERE s."Mode" <> @fullMode)::int AS practice_count,
                COALESCE(AVG(s."AccuracyPercentage"), 0)::double precision AS avg_accuracy
            FROM "ToeicExamSubmissions" s
            WHERE s."ExamId" = @examId{dateFilter}
            GROUP BY local_date
            ORDER BY local_date ASC;
            """;

        await using var cmd = CreateCommand(conn, sql, parameters);
        var rawMap = new Dictionary<DateOnly, (int FullCount, int PracticeCount, double AvgAccuracy)>();
        await using var reader = await cmd.ExecuteReaderAsync(ct);
        while (await reader.ReadAsync(ct))
        {
            var dt = reader.GetFieldValue<DateOnly>(0);
            rawMap[dt] = (reader.GetInt32(1), reader.GetInt32(2), Round1(reader.GetDouble(3)));
        }

        return BuildContinuousDailySeries(rawMap, window);
    }

    private static List<ToeicDailyTrendPointDto> BuildContinuousDailySeries(
        Dictionary<DateOnly, (int FullCount, int PracticeCount, double AvgAccuracy)> rawMap,
        DateWindow window)
    {
        // Lấp đầy các ngày trống khi lọc <= 90 ngày để biểu đồ xu hướng liên tục.
        if (window.FromLocalDate.HasValue && window.ToLocalDate.HasValue)
        {
            var totalDays = window.ToLocalDate.Value.DayNumber - window.FromLocalDate.Value.DayNumber + 1;
            if (totalDays is >= 1 and <= 90)
            {
                var filled = new List<ToeicDailyTrendPointDto>(totalDays);
                for (var i = 0; i < totalDays; i++)
                {
                    var d = window.FromLocalDate.Value.AddDays(i);
                    rawMap.TryGetValue(d, out var vals);
                    filled.Add(CreateDailyTrendPoint(d, vals));
                }
                return filled;
            }
        }

        return rawMap
            .OrderBy(kvp => kvp.Key)
            .TakeLast(60)
            .Select(kvp => CreateDailyTrendPoint(kvp.Key, kvp.Value))
            .ToList();
    }

    private static ToeicDailyTrendPointDto CreateDailyTrendPoint(
        DateOnly date,
        (int FullCount, int PracticeCount, double AvgAccuracy) vals) => new()
    {
        Date = date,
        DateLabel = date.ToString("dd/MM"),
        FullCount = vals.FullCount,
        PracticeCount = vals.PracticeCount,
        AvgAccuracy = vals.AvgAccuracy,
    };

    private static async Task<ToeicPartAccuracyByModeDto<ToeicPartStatDto>> QueryPartStatsAsync(
        DbConnection conn,
        Guid examId,
        DateWindow window,
        CancellationToken ct)
    {
        var parameters = new List<NpgsqlParameter>
        {
            new("@examId", examId),
            new("@fullMode", FullModeName),
        };
        var dateFilter = AppendDateFilter("s", "CompletedAt", window, parameters);

        var sql = $"""
            SELECT
                s."Mode",
                p."PartNumber",
                COUNT(*)::int AS attempts,
                COALESCE(SUM(p."CorrectCount"), 0)::bigint AS correct_sum,
                COALESCE(SUM(
                    CASE WHEN s."Mode" = @fullMode
                         THEN p."TotalQuestions"
                         ELSE p."CorrectCount" + p."IncorrectCount"
                    END
                ), 0)::bigint AS denominator_sum,
                COALESCE(SUM(
                    CASE WHEN COALESCE(p."TimeSpentSeconds", 0) > 0
                         THEN p."TimeSpentSeconds"
                         ELSE 0
                    END
                ), 0)::bigint AS time_spent_sum,
                COALESCE(SUM(
                    CASE WHEN COALESCE(p."TimeSpentSeconds", 0) > 0
                         THEN CASE WHEN s."Mode" = @fullMode
                                   THEN p."TotalQuestions"
                                   ELSE p."CorrectCount" + p."IncorrectCount"
                              END
                         ELSE 0
                    END
                ), 0)::bigint AS timed_question_sum
            FROM "ToeicExamSubmissions" s
            CROSS JOIN LATERAL jsonb_to_recordset(s."PartPerformances") AS p(
                "PartNumber" integer,
                "TotalQuestions" integer,
                "CorrectCount" integer,
                "IncorrectCount" integer,
                "TimeSpentSeconds" integer
            )
            WHERE s."ExamId" = @examId
              AND s."PartPerformances" IS NOT NULL
              AND jsonb_typeof(s."PartPerformances") = 'array'{dateFilter}
            GROUP BY s."Mode", p."PartNumber"
            ORDER BY p."PartNumber" ASC;
            """;

        await using var cmd = CreateCommand(conn, sql, parameters);
        var fullBuckets = new Dictionary<int, (int Attempts, long Correct, long Denom, long TimeSpent, long TimedQuestions)>();
        var practiceBuckets = new Dictionary<int, (int Attempts, long Correct, long Denom, long TimeSpent, long TimedQuestions)>();
        var allBuckets = new Dictionary<int, (int Attempts, long Correct, long Denom, long TimeSpent, long TimedQuestions)>();

        await using var reader = await cmd.ExecuteReaderAsync(ct);
        while (await reader.ReadAsync(ct))
        {
            var isFull = Enum.TryParse<ToeicExamMode>(reader.GetString(0), out var parsedMode)
                && parsedMode == ToeicExamMode.Full;
            var partNumber = reader.GetInt32(1);
            var attempts = reader.GetInt32(2);
            var correct = reader.GetInt64(3);
            var denom = reader.GetInt64(4);
            var timeSpent = reader.GetInt64(5);
            var timedQuestions = reader.GetInt64(6);

            var target = isFull ? fullBuckets : practiceBuckets;
            target[partNumber] = (attempts, correct, denom, timeSpent, timedQuestions);

            allBuckets.TryGetValue(partNumber, out var existing);
            allBuckets[partNumber] = (
                existing.Attempts + attempts,
                existing.Correct + correct,
                existing.Denom + denom,
                existing.TimeSpent + timeSpent,
                existing.TimedQuestions + timedQuestions);
        }

        return new ToeicPartAccuracyByModeDto<ToeicPartStatDto>
        {
            All = FormatPartList(allBuckets),
            Full = FormatPartList(fullBuckets),
            Practice = FormatPartList(practiceBuckets),
        };
    }

    private static List<ToeicPartStatDto> FormatPartList(
        Dictionary<int, (int Attempts, long Correct, long Denom, long TimeSpent, long TimedQuestions)> buckets)
    {
        var result = new List<ToeicPartStatDto>(7);
        for (var part = 1; part <= 7; part++)
        {
            buckets.TryGetValue(part, out var stat);
            result.Add(new ToeicPartStatDto
            {
                PartNumber = part,
                Attempts = stat.Attempts,
                Accuracy = stat.Denom > 0 ? Round1((double)stat.Correct / stat.Denom * 100) : 0,
                AvgSecondsPerQuestion = stat.TimedQuestions > 0
                    ? Round1((double)stat.TimeSpent / stat.TimedQuestions)
                    : null,
            });
        }
        return result;
    }

    private static async Task<List<ToeicQuestionStatDto>> QueryQuestionRollupStatsAsync(
        DbConnection conn,
        Guid examId,
        DateWindow window,
        ToeicExamMode? modeFilter,
        CancellationToken ct)
    {
        var parameters = new List<NpgsqlParameter> { new("@examId", examId) };
        var rollupClauses = string.Empty;

        if (window.FromLocalDate.HasValue)
        {
            rollupClauses += " AND d.\"StatDate\" >= @fromLocalDate";
            parameters.Add(new NpgsqlParameter("@fromLocalDate", NpgsqlDbType.Date) { Value = window.FromLocalDate.Value });
        }

        if (window.ToLocalDate.HasValue)
        {
            rollupClauses += " AND d.\"StatDate\" <= @toLocalDate";
            parameters.Add(new NpgsqlParameter("@toLocalDate", NpgsqlDbType.Date) { Value = window.ToLocalDate.Value });
        }

        if (modeFilter.HasValue)
        {
            rollupClauses += " AND d.\"Mode\" = @modeFilter";
            parameters.Add(new NpgsqlParameter("@modeFilter", modeFilter.Value.ToString()));
        }

        var sql = $"""
            WITH agg AS (
                SELECT
                    d."QuestionNumber",
                    COALESCE(SUM(d."AttemptsCount"), 0)::int AS attempts_count,
                    COALESCE(SUM(d."CorrectCount"), 0)::int AS correct_count,
                    COALESCE(SUM(d."WrongCount"), 0)::int AS wrong_count,
                    COALESCE(SUM(d."SkipCount"), 0)::int AS skip_count,
                    COALESCE(SUM(d."ChoiceACount"), 0)::int AS choice_a,
                    COALESCE(SUM(d."ChoiceBCount"), 0)::int AS choice_b,
                    COALESCE(SUM(d."ChoiceCCount"), 0)::int AS choice_c,
                    COALESCE(SUM(d."ChoiceDCount"), 0)::int AS choice_d
                FROM "ToeicQuestionDailyStats" d
                WHERE d."ExamId" = @examId{rollupClauses}
                GROUP BY d."QuestionNumber"
            )
            SELECT
                q."QuestionNumber",
                q."PartNumber",
                q."CorrectChoice",
                COALESCE(a.attempts_count, 0)::int,
                COALESCE(a.correct_count, 0)::int,
                COALESCE(a.wrong_count, 0)::int,
                COALESCE(a.skip_count, 0)::int,
                COALESCE(a.choice_a, 0)::int,
                COALESCE(a.choice_b, 0)::int,
                COALESCE(a.choice_c, 0)::int,
                COALESCE(a.choice_d, 0)::int
            FROM "ToeicQuestions" q
            LEFT JOIN agg a ON a."QuestionNumber" = q."QuestionNumber"
            WHERE q."ExamId" = @examId
            ORDER BY q."QuestionNumber" ASC;
            """;

        await using var cmd = CreateCommand(conn, sql, parameters);
        var result = new List<ToeicQuestionStatDto>(200);
        await using var reader = await cmd.ExecuteReaderAsync(ct);
        while (await reader.ReadAsync(ct))
        {
            result.Add(MapQuestionStatRow(reader));
        }

        return result;
    }

    private static ToeicQuestionStatDto MapQuestionStatRow(DbDataReader reader)
    {
        var questionNumber = reader.GetInt32(0);
        var partNumber = reader.GetInt32(1);
        var correctChoice = Enum.TryParse<ToeicOptionChoice>(reader.GetString(2), true, out var parsed)
            ? parsed
            : ToeicOptionChoice.A;

        var attempts = reader.GetInt32(3);
        var correct = reader.GetInt32(4);
        var wrong = reader.GetInt32(5);
        var skip = reader.GetInt32(6);

        var choiceDist = new Dictionary<ToeicOptionChoice, double>
        {
            [ToeicOptionChoice.A] = ToPercent(reader.GetInt32(7), attempts),
            [ToeicOptionChoice.B] = ToPercent(reader.GetInt32(8), attempts),
            [ToeicOptionChoice.C] = ToPercent(reader.GetInt32(9), attempts),
        };

        if (partNumber != 2)
        {
            choiceDist[ToeicOptionChoice.D] = ToPercent(reader.GetInt32(10), attempts);
        }

        var (topDistractor, topDistractorRate) = FindTopDistractor(choiceDist, correctChoice);

        return new ToeicQuestionStatDto
        {
            QuestionNumber = questionNumber,
            PartNumber = partNumber,
            CorrectChoice = correctChoice,
            Accuracy = ToPercent(correct, attempts),
            WrongRate = ToPercent(wrong, attempts),
            SkipRate = ToPercent(skip, attempts),
            ChoiceDistribution = choiceDist,
            TopDistractor = topDistractor,
            TopDistractorRate = topDistractorRate,
            AttemptsCount = attempts,
        };
    }

    private static (ToeicOptionChoice? Choice, double Rate) FindTopDistractor(
        Dictionary<ToeicOptionChoice, double> choiceDist,
        ToeicOptionChoice correctChoice)
    {
        ToeicOptionChoice? topDistractor = null;
        var topRate = 0.0;

        foreach (var (choice, rate) in choiceDist)
        {
            if (choice == correctChoice || rate <= 0)
            {
                continue;
            }

            if (!topDistractor.HasValue || rate > topRate)
            {
                topDistractor = choice;
                topRate = rate;
            }
        }

        return (topDistractor, topRate);
    }

    private static List<ToeicQuestionStatDto> PickLowestAccuracyQuestions(List<ToeicQuestionStatDto> questionStats)
    {
        // Ưu tiên câu có >= 5 lượt làm để tránh nhiễu xếp hạng từ vài lượt nộp đầu tiên.
        var candidates = questionStats.Where(q => q.AttemptsCount >= 5).ToList();
        if (candidates.Count < 5)
        {
            candidates = questionStats.Where(q => q.AttemptsCount > 0).ToList();
        }

        return candidates
            .OrderBy(q => q.Accuracy)
            .ThenByDescending(q => q.AttemptsCount)
            .ThenBy(q => q.QuestionNumber)
            .Take(5)
            .ToList();
    }

    private static QuestionStatColumns BuildQuestionStatColumns(IReadOnlyList<ToeicSubmittedAnswerData> submittedAnswers)
    {
        var count = submittedAnswers.Count;
        var qNums = new int[count];
        var pNums = new int[count];
        var corrects = new int[count];
        var wrongs = new int[count];
        var skips = new int[count];
        var choiceAs = new int[count];
        var choiceBs = new int[count];
        var choiceCs = new int[count];
        var choiceDs = new int[count];

        for (var i = 0; i < count; i++)
        {
            var ans = submittedAnswers[i];
            qNums[i] = ans.QuestionNumber;
            pNums[i] = ans.PartNumber;

            if (!ans.SelectedChoice.HasValue)
            {
                skips[i] = 1;
            }
            else if (ans.IsCorrect)
            {
                corrects[i] = 1;
            }
            else
            {
                wrongs[i] = 1;
            }

            switch (ans.SelectedChoice)
            {
                case ToeicOptionChoice.A: choiceAs[i] = 1; break;
                case ToeicOptionChoice.B: choiceBs[i] = 1; break;
                case ToeicOptionChoice.C: choiceCs[i] = 1; break;
                case ToeicOptionChoice.D: choiceDs[i] = 1; break;
            }
        }

        return new QuestionStatColumns(qNums, pNums, corrects, wrongs, skips, choiceAs, choiceBs, choiceCs, choiceDs);
    }

    private static double ToPercent(int count, int total) =>
        total > 0 ? Round1((double)count / total * 100) : 0;

    private static double Round1(double value) => Math.Round(value, 1, MidpointRounding.AwayFromZero);

    private readonly record struct DateWindow(
        DateTime? FromUtc,
        DateTime? ToUtcExclusive,
        DateOnly? FromLocalDate,
        DateOnly? ToLocalDate,
        int TzOffsetMinutes);

    private readonly record struct QuestionStatColumns(
        int[] QuestionNumbers,
        int[] PartNumbers,
        int[] Corrects,
        int[] Wrongs,
        int[] Skips,
        int[] ChoiceAs,
        int[] ChoiceBs,
        int[] ChoiceCs,
        int[] ChoiceDs);
}
