using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Decks;
using PracticeEnglish.Api.DTOs.Vocabularies;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Services.Algorithms;

namespace PracticeEnglish.Api.Services;

public class SrsStudyService(
    AppDbContext context,
    IRedisCacheService cache) : ISrsStudyService
{
    // --- Cấu hình giới hạn hàng đợi học tập ---
    public const int DefaultDailyDueLimit = 50;
    public const int DefaultStudyQueueLimit = 20;
    public const int MaxNewCardsPerStandardSession = 15;

    // --- Cấu hình thuật toán Spaced Repetition (SRS) ---
    public const double DefaultEaseFactor = 2.5;
    public const int MasteredIntervalDays = 30;
    public const int MasteredMinRepetition = 5;

    // --- Cấu hình thống kê chuỗi học (Streak) ---
    private const int StreakHistoryDays = 365;

    public async Task<IReadOnlyList<StudyCardDto>> GetDailyDueQueueAsync(
        string userId, int limit = DefaultDailyDueLimit, CancellationToken ct = default)
    {
        var now = DateTime.UtcNow;

        var dueProgresses = await context.UserVocabProgresses
            .AsNoTracking()
            .Where(p => p.UserId == userId
                     && p.NextReviewAt != null
                     && p.NextReviewAt <= now
                     && p.State != SrsState.New)
            .Where(p => p.Vocabulary.DeckVocabularies.Any(dv =>
                (!dv.Deck.IsSystem && dv.Deck.CreatedByUserId == userId) ||
                (dv.Deck.IsSystem && dv.Deck.IsPublic)
            ))
            .OrderBy(p => p.NextReviewAt)
            .Take(limit)
            .Include(p => p.Vocabulary)
            .ToListAsync(ct);

        return dueProgresses.Select(p => new StudyCardDto
        {
            Vocabulary = p.Vocabulary.ToDto(),
            Progress = p.ToDto(),
            IsDue = true
        }).ToList();
    }

    public async Task<IReadOnlyList<StudyCardDto>> GetStudyQueueAsync(
        Guid deckId, string userId, StudyQueueFilter filter = StudyQueueFilter.Standard, int limit = DefaultStudyQueueLimit, CancellationToken ct = default)
    {
        var deck = await context.Decks
            .AsNoTracking()
            .FirstOrDefaultAsync(d => d.Id == deckId, ct)
            ?? throw new NotFoundException($"Không tìm thấy bộ từ vựng với mã: {deckId}");

        if (deck.IsSystem && !deck.IsPublic)
        {
            throw new ForbiddenException("Bộ từ vựng này hiện đang ở chế độ bản nháp.");
        }

        if (!deck.IsSystem && !string.IsNullOrEmpty(deck.CreatedByUserId))
        {
            if (string.IsNullOrEmpty(userId))
            {
                throw new UnauthorizedException("Vui lòng đăng nhập để học bộ từ vựng riêng tư này.");
            }

            if (deck.CreatedByUserId != userId)
            {
                throw new ForbiddenException("Bạn không có quyền truy cập bộ từ vựng riêng tư này.");
            }
        }

        var deckVocabs = await context.DeckVocabularies
            .AsNoTracking()
            .Where(dv => dv.DeckId == deckId)
            .OrderBy(dv => dv.OrderIndex)
            .Include(dv => dv.Vocabulary)
            .ToListAsync(ct);

        if (deckVocabs.Count == 0) return [];

        var vocabIds = deckVocabs.Select(dv => dv.VocabularyId).ToList();

        var progresses = await context.UserVocabProgresses
            .AsNoTracking()
            .Where(p => p.UserId == userId && vocabIds.Contains(p.VocabularyId))
            .ToListAsync(ct);

        var progressMap = progresses.ToDictionary(p => p.VocabularyId);
        var now = DateTime.UtcNow;

        var allCards = deckVocabs.Select(dv =>
        {
            var v = dv.Vocabulary;
            var hasProg = progressMap.TryGetValue(v.Id, out var p);

            var progEntity = p ?? new UserVocabProgress
            {
                Id = Guid.Empty,
                UserId = userId,
                VocabularyId = v.Id,
                State = SrsState.New,
                Repetition = 0,
                IntervalDays = 0,
                EaseFactor = DefaultEaseFactor,
                NextReviewAt = null,
                LastReviewedAt = null,
                AgainCount = 0
            };

            var isDue = progEntity.NextReviewAt != null && progEntity.NextReviewAt <= now && progEntity.State != SrsState.New;

            return new StudyCardDto
            {
                Vocabulary = v.ToDto(),
                Progress = progEntity.ToDto(),
                IsDue = isDue
            };
        }).ToList();

        // Lọc theo chế độ học (StudyQueueFilter)
        return filter switch
        {
            StudyQueueFilter.Learned => allCards
                .Where(c => c.Progress.State != SrsState.New)
                .OrderBy(c => c.Progress.NextReviewAt ?? DateTime.MaxValue)
                .Take(limit)
                .ToList(),

            StudyQueueFilter.Due => allCards
                .Where(c => c.IsDue)
                .Take(limit)
                .ToList(),

            StudyQueueFilter.New => allCards
                .Where(c => c.Progress.State == SrsState.New)
                .Take(limit)
                .ToList(),

            StudyQueueFilter.All => allCards.Take(limit).ToList(),

            // Mặc định Standard: Ưu tiên từ đến hạn + tối đa từ mới theo cấu hình
            _ => CombineStandardStudyQueue(allCards, limit)
        };
    }

    public async Task<UserVocabProgressDto> RecordRatingAsync(string userId, RecordStudyRatingDto request, CancellationToken ct = default)
    {
        var vocabExists = await context.Vocabularies.AnyAsync(v => v.Id == request.VocabularyId, ct);
        if (!vocabExists)
        {
            throw new NotFoundException($"Không tìm thấy từ vựng với mã: {request.VocabularyId}");
        }

        var progress = await context.UserVocabProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.VocabularyId == request.VocabularyId, ct);

        if (progress == null)
        {
            progress = new UserVocabProgress
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                VocabularyId = request.VocabularyId,
                State = SrsState.New,
                Repetition = 0,
                IntervalDays = 0,
                EaseFactor = DefaultEaseFactor,
                AgainCount = 0
            };
            context.UserVocabProgresses.Add(progress);
        }

        var sm2 = Sm2Algorithm.Calculate(
            progress.Repetition,
            progress.IntervalDays,
            progress.EaseFactor,
            progress.State,
            request.Rating
        );

        progress.Repetition = sm2.Repetition;
        progress.IntervalDays = sm2.IntervalDays;
        progress.EaseFactor = sm2.EaseFactor;
        progress.NextReviewAt = sm2.NextReviewAt;
        progress.State = sm2.State;
        progress.LastReviewedAt = DateTime.UtcNow;

        if (request.Rating == 1)
        {
            progress.AgainCount += 1;
        }

        // Ghi nhận nhật ký lượt học vào UserDailyStudyStats (UPSERT an toàn với concurrency)
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var dailyStat = await context.UserDailyStudyStats
            .FirstOrDefaultAsync(s => s.UserId == userId && s.StudyDate == today, ct);

        if (dailyStat == null)
        {
            dailyStat = new UserDailyStudyStat
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                StudyDate = today,
                ReviewCount = 1
            };
            context.UserDailyStudyStats.Add(dailyStat);
        }
        else
        {
            dailyStat.ReviewCount += 1;
        }

        try
        {
            await context.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            // Tranh chấp ghi đồng thời (race condition): request song song vừa tạo bản ghi hôm nay
            context.ChangeTracker.Clear();

            var dbProgress = await context.UserVocabProgresses
                .FirstOrDefaultAsync(p => p.UserId == userId && p.VocabularyId == request.VocabularyId, ct);

            if (dbProgress == null)
            {
                context.UserVocabProgresses.Add(progress);
            }
            else
            {
                dbProgress.Repetition = progress.Repetition;
                dbProgress.IntervalDays = progress.IntervalDays;
                dbProgress.EaseFactor = progress.EaseFactor;
                dbProgress.NextReviewAt = progress.NextReviewAt;
                dbProgress.State = progress.State;
                dbProgress.LastReviewedAt = progress.LastReviewedAt;
                dbProgress.AgainCount = progress.AgainCount;
            }

            var existingStat = await context.UserDailyStudyStats
                .FirstOrDefaultAsync(s => s.UserId == userId && s.StudyDate == today, ct);

            if (existingStat != null)
            {
                existingStat.ReviewCount += 1;
            }
            else
            {
                context.UserDailyStudyStats.Add(new UserDailyStudyStat
                {
                    Id = Guid.NewGuid(),
                    UserId = userId,
                    StudyDate = today,
                    ReviewCount = 1
                });
            }

            await context.SaveChangesAsync(ct);
        }
        return progress.ToDto();
    }

    public async Task<UserVocabProgressDto> UpdateWordStateAsync(
        string userId, Guid vocabId, UpdateWordProgressStateDto request, CancellationToken ct = default)
    {
        var vocabExists = await context.Vocabularies.AnyAsync(v => v.Id == vocabId, ct);
        if (!vocabExists)
        {
            throw new NotFoundException($"Không tìm thấy từ vựng với mã: {vocabId}");
        }

        var progress = await context.UserVocabProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.VocabularyId == vocabId, ct);

        if (progress == null)
        {
            progress = new UserVocabProgress
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                VocabularyId = vocabId,
                State = request.State,
                EaseFactor = DefaultEaseFactor
            };
            context.UserVocabProgresses.Add(progress);
        }
        else
        {
            progress.State = request.State;
        }

        var now = DateTime.UtcNow;
        if (request.State == SrsState.Mastered)
        {
            progress.Repetition = Math.Max(progress.Repetition, MasteredMinRepetition);
            progress.IntervalDays = Math.Max(progress.IntervalDays, MasteredIntervalDays);
            progress.NextReviewAt = now.AddDays(MasteredIntervalDays);
        }
        else if (request.State == SrsState.New)
        {
            progress.Repetition = 0;
            progress.IntervalDays = 0;
            progress.NextReviewAt = null;
        }

        progress.LastReviewedAt = now;
        await context.SaveChangesAsync(ct);

        return progress.ToDto();
    }

    public async Task<StudyStreakDto> GetStreakStatsAsync(string userId, CancellationToken ct = default)
    {
        var oneYearAgo = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-StreakHistoryDays));

        var stats = await context.UserDailyStudyStats
            .AsNoTracking()
            .Where(s => s.UserId == userId && s.StudyDate >= oneYearAgo)
            .OrderBy(s => s.StudyDate)
            .ToListAsync(ct);

        var activityMap = stats.ToDictionary(
            s => s.StudyDate.ToString("yyyy-MM-dd"),
            s => s.ReviewCount
        );

        // Tổng số lượt ôn tập toàn thời gian
        var totalReviews = await context.UserDailyStudyStats
            .AsNoTracking()
            .Where(s => s.UserId == userId)
            .SumAsync(s => (long)s.ReviewCount, ct);

        // Tổng số lần bấm Quên / Học lại (Rating 1 - Again)
        var totalAgain = await context.UserVocabProgresses
            .AsNoTracking()
            .Where(p => p.UserId == userId)
            .SumAsync(p => (long)p.AgainCount, ct);

        // Tỷ lệ nhớ thực tế chuẩn SRS (Recall Retention Rate):
        // Retention = (Tổng lượt ôn - Số lần quên) / Tổng lượt ôn
        var retentionRate = totalReviews > 0
            ? Math.Clamp((int)Math.Round((double)(totalReviews - totalAgain) / totalReviews * 100.0), 0, 100)
            : 100;

        var activeDaysCount = stats.Count(s => s.ReviewCount > 0);

        var wordsLearned = await context.UserVocabProgresses
            .AsNoTracking()
            .CountAsync(p => p.UserId == userId && p.State != SrsState.New, ct);

        var (currentStreak, longestStreak) = CalculateStreaks(stats.Select(s => s.StudyDate).ToList());

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var todayReviews = stats.FirstOrDefault(s => s.StudyDate == today)?.ReviewCount ?? 0;

        var rawGoal = await context.Users
            .Where(u => u.Id == userId)
            .Select(u => (int?)u.DailyGoal)
            .FirstOrDefaultAsync(ct);
        var dailyGoal = (rawGoal.HasValue && rawGoal.Value > 0) ? rawGoal.Value : 20;

        return new StudyStreakDto
        {
            CurrentStreak = currentStreak,
            LongestStreak = longestStreak,
            TotalReviews = (int)totalReviews,
            WordsLearnedCount = wordsLearned,
            ActiveDaysCount = activeDaysCount,
            RetentionRate = retentionRate,
            DailyGoal = dailyGoal,
            TodayReviews = todayReviews,
            ActivityMap = activityMap
        };
    }

    public async Task<int> UpdateDailyGoalAsync(string userId, int dailyGoal, CancellationToken ct = default)
    {
        var clampedGoal = Math.Clamp(dailyGoal, 5, 200);
        var user = await context.Users.FindAsync([userId], cancellationToken: ct)
            ?? throw new NotFoundException("Không tìm thấy thông tin người dùng.");

        user.DailyGoal = clampedGoal;
        await context.SaveChangesAsync(ct);
        return user.DailyGoal;
    }

    // --- Các hàm phụ trợ ---

    private static List<StudyCardDto> CombineStandardStudyQueue(List<StudyCardDto> allCards, int limit)
    {
        var dueCards = allCards.Where(c => c.IsDue).ToList();
        var newCards = allCards.Where(c => c.Progress.State == SrsState.New).Take(MaxNewCardsPerStandardSession).ToList();

        var result = new List<StudyCardDto>();
        result.AddRange(dueCards);

        var remainingSlots = Math.Max(0, limit - result.Count);
        result.AddRange(newCards.Take(remainingSlots));

        // Nếu chưa đủ limit và không còn từ đến hạn/từ mới, lấy các từ đang học để ôn
        if (result.Count < limit)
        {
            var alreadyIds = result.Select(r => r.Vocabulary.Id).ToHashSet();
            var learningCards = allCards
                .Where(c => !alreadyIds.Contains(c.Vocabulary.Id) && c.Progress.State is SrsState.Learning or SrsState.Review)
                .Take(limit - result.Count);
            result.AddRange(learningCards);
        }

        return result.Take(limit).ToList();
    }

    private static (int currentStreak, int longestStreak) CalculateStreaks(List<DateOnly> sortedDates)
    {
        if (sortedDates.Count == 0) return (0, 0);

        var dateSet = sortedDates.ToHashSet();
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var yesterday = today.AddDays(-1);

        // Tính CurrentStreak: đếm ngược từ today hoặc yesterday
        int currentStreak = 0;
        var checkDate = dateSet.Contains(today) ? today : (dateSet.Contains(yesterday) ? yesterday : (DateOnly?)null);

        if (checkDate.HasValue)
        {
            var iter = checkDate.Value;
            while (dateSet.Contains(iter))
            {
                currentStreak++;
                iter = iter.AddDays(-1);
            }
        }

        // Tính LongestStreak: chuỗi ngày liên tiếp dài nhất
        int longestStreak = 0;
        int runningStreak = 0;
        DateOnly? prevDate = null;

        foreach (var d in sortedDates)
        {
            if (prevDate.HasValue && d == prevDate.Value.AddDays(1))
            {
                runningStreak++;
            }
            else
            {
                runningStreak = 1;
            }

            if (runningStreak > longestStreak)
            {
                longestStreak = runningStreak;
            }

            prevDate = d;
        }

        longestStreak = Math.Max(longestStreak, currentStreak);
        return (currentStreak, longestStreak);
    }

    public async Task<IReadOnlyList<QuizDistractorItemDto>> GetDistractorPoolAsync(int limit = 40, CancellationToken ct = default)
    {
        const int poolCapacity = 200;
        var clampedLimit = Math.Clamp(limit, 10, 100);

        var pool = await cache.GetOrSetAsync(
            CacheKeys.Decks.DistractorPool,
            async token => await context.Vocabularies
                .AsNoTracking()
                .Where(v => !string.IsNullOrEmpty(v.VietnameseMeaning) && !string.IsNullOrEmpty(v.Word))
                .OrderBy(_ => EF.Functions.Random())
                .Take(poolCapacity)
                .Select(v => new QuizDistractorItemDto(
                    v.Id,
                    v.Word,
                    v.PartOfSpeech,
                    v.CefrLevel,
                    v.VietnameseMeaning
                ))
                .ToListAsync(token),
            CacheKeys.Decks.DistractorTtl,
            ct: ct);

        if (pool.Count <= clampedLimit)
        {
            return pool;
        }

        var copy = pool.ToArray();
        Random.Shared.Shuffle(copy);
        return copy[..clampedLimit];
    }
}

