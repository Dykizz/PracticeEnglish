using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Toeic;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class ToeicExamService(
    AppDbContext context,
    IStorageService storageService,
    IRedisCacheService cache,
    ILogger<ToeicExamService> logger) : IToeicExamService
{
    public async Task<PagedResult<ToeicCatalogDto>> GetCatalogPagedAsync(
        ToeicExamParams queryParams,
        string? userId = null,
        CancellationToken ct = default)
    {
        var query = context.ToeicExams.AsNoTracking().AsQueryable();

        if (queryParams.Source.HasValue)
        {
            query = query.Where(e => e.Source == queryParams.Source.Value);
        }

        if (queryParams.Year.HasValue)
        {
            query = query.Where(e => e.Year == queryParams.Year.Value);
        }

        if (queryParams.IsPublished.HasValue)
        {
            query = query.Where(e => e.IsPublished == queryParams.IsPublished.Value);
        }

        if (!string.IsNullOrWhiteSpace(queryParams.SearchTerm))
        {
            var escaped = queryParams.SearchTerm.Trim()
                .Replace(@"\", @"\\")
                .Replace("%", @"\%")
                .Replace("_", @"\_");
            var pattern = $"%{escaped}%";
            query = query.Where(e =>
                EF.Functions.ILike(e.Title, pattern, @"\") ||
                EF.Functions.ILike(e.Description, pattern, @"\"));
        }

        query = query.OrderByDescending(e => e.Year).ThenByDescending(e => e.CreatedAt);

        var pagedExams = await query.ToPagedResultAsync(queryParams);
        var examIds = pagedExams.Items.Select(e => e.Id).ToList();

        Dictionary<Guid, int> highestScores = [];
        HashSet<Guid> activeSessionExamIds = [];
        Dictionary<Guid, (int CompletedCount, DateTime LastPracticedAt)> dictationProgressMap = [];

        if (!string.IsNullOrEmpty(userId) && examIds.Count > 0)
        {
            highestScores = await context.ToeicExamSubmissions
                .AsNoTracking()
                .Where(s => s.UserId == userId && examIds.Contains(s.ExamId) && s.Mode == ToeicExamMode.Full)
                .GroupBy(s => s.ExamId)
                .Select(g => new { ExamId = g.Key, MaxScore = g.Max(x => x.TotalScore) })
                .ToDictionaryAsync(x => x.ExamId, x => x.MaxScore, ct);

            var sessionCutoff = DateTime.UtcNow.AddHours(-SessionExpirationHours);
            activeSessionExamIds = (await context.ToeicExamSessions
                .AsNoTracking()
                .Where(s => s.UserId == userId
                    && examIds.Contains(s.ExamId)
                    && !s.IsSubmitted
                    && s.LastActiveAt >= sessionCutoff)
                .Select(s => s.ExamId)
                .Distinct()
                .ToListAsync(ct))
                .ToHashSet();

            var dictationRows = await context.UserToeicDictationProgresses
                .AsNoTracking()
                .Where(p => p.UserId == userId && examIds.Contains(p.ExamId))
                .Select(p => new { p.ExamId, p.CompletedCount, p.LastPracticedAt })
                .ToListAsync(ct);

            dictationProgressMap = dictationRows.ToDictionary(
                p => p.ExamId,
                p => (p.CompletedCount, p.LastPracticedAt));
        }

        var items = pagedExams.Items.Select(e =>
        {
            var hasDictation = dictationProgressMap.TryGetValue(e.Id, out var dp);
            return e.ToCatalogDto(
                highestScores.TryGetValue(e.Id, out var best) ? best : null,
                activeSessionExamIds.Contains(e.Id),
                hasDictation ? dp.CompletedCount : 0,
                hasDictation && dp.CompletedCount > 0 ? dp.LastPracticedAt : null);
        }).ToList();

        return new PagedResult<ToeicCatalogDto>(
            items,
            pagedExams.PageNumber,
            pagedExams.PageSize,
            pagedExams.TotalItems);
    }

    public async Task<ToeicExamDetailDto> GetExamForTakingAsync(
        string idOrSlug,
        ToeicExamMode mode,
        List<int>? parts,
        bool includeSolutions,
        bool includeUnpublished = false,
        CancellationToken ct = default)
    {
        // Thi thử toàn bộ (Full) ẩn đáp án/lời giải trừ khi được yêu cầu tường minh
        var shouldRevealSolutions = includeSolutions || mode != ToeicExamMode.Full;

        if (!includeUnpublished)
        {
            var partsKey = parts is { Count: > 0 }
                ? string.Join(",", parts.OrderBy(p => p))
                : "all";
            var cacheKey = CacheKeys.ToeicExam.Detail(idOrSlug, mode.ToString(), partsKey, shouldRevealSolutions);

            return await cache.GetOrSetAsync(
                cacheKey,
                token => LoadExamForTakingAsync(idOrSlug, mode, parts, shouldRevealSolutions, includeUnpublished: false, token),
                CacheKeys.ToeicExam.Ttl,
                [CacheKeys.ToeicExam.AllExamsTag, CacheKeys.ToeicExam.SlugTag(idOrSlug)],
                ct);
        }

        return await LoadExamForTakingAsync(idOrSlug, mode, parts, shouldRevealSolutions, includeUnpublished: true, ct);
    }

    private async Task<ToeicExamDetailDto> LoadExamForTakingAsync(
        string idOrSlug,
        ToeicExamMode mode,
        List<int>? parts,
        bool shouldRevealSolutions,
        bool includeUnpublished,
        CancellationToken ct)
    {
        var exam = await ResolveExamAsync(idOrSlug, includeUnpublished, ct);

        var groupsQuery = context.ToeicQuestionGroups
            .AsNoTracking()
            .Where(g => g.ExamId == exam.Id)
            .Include(g => g.Questions.OrderBy(q => q.QuestionNumber))
            .OrderBy(g => g.PartNumber)
            .ThenBy(g => g.OrderIndex)
            .AsQueryable();

        if (parts is { Count: > 0 })
        {
            groupsQuery = groupsQuery.Where(g => parts.Contains(g.PartNumber));
        }

        var groups = await groupsQuery.ToListAsync(ct);

        var isStructureLocked = false;
        if (includeUnpublished)
        {
            var (hasLiveSession, hasSubmissions) = await GetAttemptLockStateAsync(exam.Id, ct);
            isStructureLocked = hasLiveSession || hasSubmissions;
        }

        return exam.ToDetailDto(groups, shouldRevealSolutions, isStructureLocked);
    }

    private const int SessionExpirationHours = 6;

    public async Task<ToeicSessionStateDto?> GetActiveSessionAsync(
        string idOrSlug,
        string userId,
        ToeicExamMode mode,
        CancellationToken ct = default)
    {
        var examId = await ResolvePublishedExamIdAsync(idOrSlug, ct);

        var session = await context.ToeicExamSessions
            .AsNoTracking()
            .FirstOrDefaultAsync(
                s => s.UserId == userId && s.ExamId == examId && s.Mode == mode && !s.IsSubmitted,
                ct);

        if (session is null) return null;

        // Tự động hủy phiên làm bài nếu không hoạt động quá 6 giờ
        if (session.LastActiveAt < DateTime.UtcNow.AddHours(-SessionExpirationHours))
        {
            await context.ToeicExamSessions
                .Where(s => s.Id == session.Id)
                .ExecuteDeleteAsync(ct);
            return null;
        }

        return session.ToDto();
    }

    public async Task<ToeicSessionStateDto> UpsertSessionAsync(
        string idOrSlug,
        string userId,
        SaveToeicSessionRequest request,
        CancellationToken ct = default)
    {
        var examId = await ResolvePublishedExamIdAsync(idOrSlug, ct);
        var normalizedAnswers = BuildSessionAnswers(request.Answers, request.Flags);
        var now = DateTime.UtcNow;

        var existing = await context.ToeicExamSessions
            .FirstOrDefaultAsync(
                s => s.UserId == userId && s.ExamId == examId && s.Mode == request.Mode,
                ct);

        if (existing is not null)
        {
            ApplySessionUpdates(existing, request, normalizedAnswers, now);
            await context.SaveChangesAsync(ct);
            return existing.ToDto();
        }

        var created = new ToeicExamSession
        {
            UserId = userId,
            ExamId = examId,
            Mode = request.Mode,
            StartedAt = now
        };
        ApplySessionUpdates(created, request, normalizedAnswers, now);

        context.ToeicExamSessions.Add(created);

        try
        {
            await context.SaveChangesAsync(ct);
            return created.ToDto();
        }
        catch (DbUpdateException)
        {
            // Thử cập nhật lại khi có race condition lúc lưu tiến trình đồng thời (Unique Index trên UserId, ExamId, Mode)
            context.Entry(created).State = EntityState.Detached;

            var concurrent = await context.ToeicExamSessions
                .FirstOrDefaultAsync(
                    s => s.UserId == userId && s.ExamId == examId && s.Mode == request.Mode,
                    ct) ?? throw new AppException("Không thể lưu tiến trình làm bài.");

            ApplySessionUpdates(concurrent, request, normalizedAnswers, now);
            await context.SaveChangesAsync(ct);
            return concurrent.ToDto();
        }
    }

    public async Task ClearSessionAsync(
        string idOrSlug,
        string userId,
        ToeicExamMode mode,
        CancellationToken ct = default)
    {
        var examId = await ResolvePublishedExamIdAsync(idOrSlug, ct);

        await context.ToeicExamSessions
            .Where(s => s.UserId == userId && s.ExamId == examId && s.Mode == mode)
            .ExecuteDeleteAsync(ct);
    }

    public async Task<ToeicDictationProgressDto> GetDictationProgressAsync(
        string idOrSlug,
        string userId,
        CancellationToken ct = default)
    {
        var exam = await ResolveExamAsync(idOrSlug, includeUnpublished: false, ct);

        var progress = await context.UserToeicDictationProgresses
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.UserId == userId && p.ExamId == exam.Id, ct);

        return progress?.ToDictationDto() ?? new ToeicDictationProgressDto
        {
            ExamId = exam.Id
        };
    }

    public async Task<ToeicDictationProgressDto> MarkDictationSentenceCompletedAsync(
        string idOrSlug,
        string userId,
        SaveToeicDictationSentenceRequest request,
        CancellationToken ct = default)
    {
        var exam = await ResolveExamAsync(idOrSlug, includeUnpublished: false, ct);
        var sentenceId = request.SentenceId.Trim();
        if (string.IsNullOrEmpty(sentenceId))
        {
            throw new AppException("SentenceId không hợp lệ.");
        }

        // Xác thực sentenceId thuộc Part 1–4 của đề thi này
        var partSentences = await context.ToeicQuestionGroups
            .AsNoTracking()
            .Where(g => g.ExamId == exam.Id && g.PartNumber == request.PartNumber && g.PartNumber <= 4)
            .Select(g => g.TranscriptSentences)
            .ToListAsync(ct);

        var sentenceExists = partSentences
            .SelectMany(list => list)
            .Any(s => string.Equals(s.Id, sentenceId, StringComparison.Ordinal) &&
                      !string.IsNullOrWhiteSpace(s.EnglishText));

        if (!sentenceExists)
        {
            throw new NotFoundException($"Không tìm thấy câu nghe chép '{sentenceId}' trong Part {request.PartNumber}.");
        }

        var now = DateTime.UtcNow;
        var existing = await context.UserToeicDictationProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.ExamId == exam.Id, ct);

        if (existing is not null)
        {
            ApplyDictationCompletion(existing, sentenceId, request.PartNumber, now);
            await context.SaveChangesAsync(ct);
            return existing.ToDictationDto();
        }

        var created = new UserToeicDictationProgress
        {
            UserId = userId,
            ExamId = exam.Id
        };
        ApplyDictationCompletion(created, sentenceId, request.PartNumber, now);
        context.UserToeicDictationProgresses.Add(created);

        try
        {
            await context.SaveChangesAsync(ct);
            return created.ToDictationDto();
        }
        catch (DbUpdateException)
        {
            // Xử lý race condition khi user hoàn thành 2 câu liên tiếp cùng lúc (Unique Index UserId + ExamId)
            context.ChangeTracker.Clear();

            var concurrent = await context.UserToeicDictationProgresses
                .FirstOrDefaultAsync(p => p.UserId == userId && p.ExamId == exam.Id, ct)
                ?? throw new AppException("Không thể lưu tiến trình nghe chép.");

            ApplyDictationCompletion(concurrent, sentenceId, request.PartNumber, now);
            await context.SaveChangesAsync(ct);
            return concurrent.ToDictationDto();
        }
    }

    public async Task ClearDictationProgressAsync(
        string idOrSlug,
        string userId,
        CancellationToken ct = default)
    {
        var exam = await ResolveExamAsync(idOrSlug, includeUnpublished: false, ct);

        await context.UserToeicDictationProgresses
            .Where(p => p.UserId == userId && p.ExamId == exam.Id)
            .ExecuteDeleteAsync(ct);
    }

    private static void ApplyDictationCompletion(
        UserToeicDictationProgress progress,
        string sentenceId,
        int partNumber,
        DateTime now)
    {
        if (!progress.CompletedSentenceIds.Contains(sentenceId, StringComparer.Ordinal))
        {
            progress.CompletedSentenceIds.Add(sentenceId);
        }

        progress.CompletedCount = progress.CompletedSentenceIds.Count;
        progress.LastPartNumber = partNumber;
        progress.LastSentenceId = sentenceId;
        progress.LastPracticedAt = now;
    }

    public async Task<ToeicReviewDto> SubmitExamAsync(
        string idOrSlug,
        string? userId,
        SubmitToeicExamRequest request,
        CancellationToken ct = default)
    {
        var exam = await ResolveExamAsync(idOrSlug, includeUnpublished: false, ct);

        var targetParts = request.SelectedParts.Count > 0
            ? request.SelectedParts.Distinct().Order().ToList()
            : [1, 2, 3, 4, 5, 6, 7];

        var groups = await context.ToeicQuestionGroups
            .AsNoTracking()
            .Where(g => g.ExamId == exam.Id && targetParts.Contains(g.PartNumber))
            .Include(g => g.Questions.OrderBy(q => q.QuestionNumber))
            .OrderBy(g => g.PartNumber)
            .ThenBy(g => g.OrderIndex)
            .ToListAsync(ct);

        var allQuestions = groups.SelectMany(g => g.Questions).OrderBy(q => q.QuestionNumber).ToList();
        if (allQuestions.Count == 0)
        {
            throw new AppException("Đề thi không có câu hỏi hợp lệ để chấm điểm.");
        }

        var flagSet = request.Flags.ToHashSet();
        var submittedAnswers = new List<ToeicSubmittedAnswerData>(allQuestions.Count);
        var wrongItems = new List<(ToeicQuestion Question, ToeicOptionChoice SelectedChoice)>();

        var listeningRaw = 0;
        var readingRaw = 0;

        foreach (var q in allQuestions)
        {
            request.Answers.TryGetValue(q.QuestionNumber, out var selectedChoice);
            var isCorrect = selectedChoice.HasValue && selectedChoice.Value == q.CorrectChoice;

            if (isCorrect)
            {
                if (q.PartNumber <= 4)
                {
                    listeningRaw++;
                }
                else
                {
                    readingRaw++;
                }
            }
            else if (selectedChoice.HasValue)
            {
                wrongItems.Add((q, selectedChoice.Value));
            }

            submittedAnswers.Add(new ToeicSubmittedAnswerData
            {
                QuestionNumber = q.QuestionNumber,
                PartNumber = q.PartNumber,
                SelectedChoice = selectedChoice,
                CorrectChoice = q.CorrectChoice,
                IsCorrect = isCorrect,
                IsFlagged = flagSet.Contains(q.QuestionNumber)
            });
        }

        var partPerformances = targetParts
            .Select(part =>
            {
                var partItems = submittedAnswers.Where(a => a.PartNumber == part).ToList();
                var total = partItems.Count;
                var correct = partItems.Count(a => a.IsCorrect);
                var unanswered = partItems.Count(a => !a.SelectedChoice.HasValue);
                var incorrect = total - correct - unanswered;
                var accuracyDenominator = request.Mode == ToeicExamMode.Practice
                    ? correct + incorrect
                    : total;
                var partTimeSpent = request.PartTimeSpentSeconds.TryGetValue(part, out var sec)
                    ? Math.Max(0, sec)
                    : 0;

                return new ToeicPartPerformanceData
                {
                    PartNumber = part,
                    Section = ToeicScoreHelper.GetSectionForPart(part),
                    TotalQuestions = total,
                    CorrectCount = correct,
                    IncorrectCount = incorrect,
                    UnansweredCount = unanswered,
                    AccuracyPercentage = accuracyDenominator > 0
                        ? (double)correct / accuracyDenominator * 100
                        : 0,
                    TimeSpentSeconds = partTimeSpent
                };
            })
            .ToList();

        var listeningScaled = ToeicScoreHelper.GetScaledListeningScore(listeningRaw);
        var readingScaled = ToeicScoreHelper.GetScaledReadingScore(readingRaw);
        var totalScore = listeningScaled + readingScaled;
        var correctCount = listeningRaw + readingRaw;
        var totalQuestions = allQuestions.Count;
        var answeredCount = submittedAnswers.Count(a => a.SelectedChoice.HasValue);
        var overallAccuracyDenominator = request.Mode == ToeicExamMode.Practice
            ? answeredCount
            : totalQuestions;
        var accuracyPercentage = overallAccuracyDenominator > 0
            ? (double)correctCount / overallAccuracyDenominator * 100
            : 0;
        var cefrLevel = ToeicScoreHelper.GetCefrLevel(totalScore);
        var proficiencySummary = ToeicScoreHelper.GetProficiencySummary(cefrLevel);

        var submission = new ToeicExamSubmission
        {
            UserId = userId ?? string.Empty,
            ExamId = exam.Id,
            Mode = request.Mode,
            SelectedParts = targetParts,
            DurationSpentSeconds = Math.Max(0, request.DurationSpentSeconds),
            ListeningRaw = listeningRaw,
            ReadingRaw = readingRaw,
            ListeningScaledScore = listeningScaled,
            ReadingScaledScore = readingScaled,
            TotalScore = totalScore,
            CorrectCount = correctCount,
            TotalQuestions = totalQuestions,
            AccuracyPercentage = accuracyPercentage,
            CefrLevel = cefrLevel,
            ProficiencySummary = proficiencySummary,
            Answers = submittedAnswers,
            PartPerformances = partPerformances,
            CompletedAt = DateTime.UtcNow
        };

        var answerLookup = submittedAnswers.ToDictionary(a => a.QuestionNumber);

        if (string.IsNullOrEmpty(userId))
        {
            return submission.ToReviewDto(exam, groups, answerLookup);
        }

        await using var transaction = await context.Database.BeginTransactionAsync(ct);

        context.ToeicExamSubmissions.Add(submission);
        await context.SaveChangesAsync(ct);

        await ToeicAnalyticsService.RecordQuestionDailyStatsAsync(
            context,
            exam.Id,
            request.Mode,
            submission.CompletedAt,
            submittedAnswers,
            ct);

        await ToeicWrongAnswerService.RecordWrongQuestionsAsync(
            context,
            userId,
            exam.Id,
            submission.CompletedAt,
            wrongItems,
            ct);

        await context.ToeicExamSessions
            .Where(s => s.UserId == userId && s.ExamId == exam.Id && s.Mode == request.Mode)
            .ExecuteUpdateAsync(
                s => s.SetProperty(x => x.IsSubmitted, true)
                      .SetProperty(x => x.LastActiveAt, DateTime.UtcNow),
                ct);

        if (submittedAnswers.Any(a => a.SelectedChoice.HasValue))
        {
            await context.ToeicExams
                .Where(e => e.Id == exam.Id)
                .ExecuteUpdateAsync(
                    e => e.SetProperty(x => x.ParticipantsCount, x => x.ParticipantsCount + 1),
                    ct);
        }

        await transaction.CommitAsync(ct);
        await cache.RemoveByTagAsync(CacheKeys.ToeicAnalytics.ExamAnalyticsTag(exam.Id), ct);

        return submission.ToReviewDto(exam, groups, answerLookup);
    }

    public async Task<ToeicReviewDto> GetSubmissionReviewAsync(
        Guid submissionId,
        string userId,
        bool isAdmin = false,
        CancellationToken ct = default)
    {
        var submission = await context.ToeicExamSubmissions
            .AsNoTracking()
            .Include(s => s.Exam)
            .FirstOrDefaultAsync(s => s.Id == submissionId, ct)
            ?? throw new NotFoundException($"Không tìm thấy kết quả bài thi '{submissionId}'.");

        if (!isAdmin && submission.UserId != userId)
        {
            throw new ForbiddenException("Bạn không có quyền xem kết quả bài thi này.");
        }

        var selectedParts = submission.SelectedParts.Count > 0
            ? submission.SelectedParts
            : [1, 2, 3, 4, 5, 6, 7];

        var groups = await context.ToeicQuestionGroups
            .AsNoTracking()
            .Where(g => g.ExamId == submission.ExamId && selectedParts.Contains(g.PartNumber))
            .Include(g => g.Questions.OrderBy(q => q.QuestionNumber))
            .OrderBy(g => g.PartNumber)
            .ThenBy(g => g.OrderIndex)
            .ToListAsync(ct);

        var answerLookup = submission.Answers.ToDictionary(a => a.QuestionNumber);

        return submission.ToReviewDto(submission.Exam, groups, answerLookup);
    }

    public async Task<ToeicExamAnalyticsDto> GetExamAnalyticsAsync(
        string idOrSlug,
        string userId,
        bool includeUnpublished = false,
        CancellationToken ct = default)
    {
        var exam = await ResolveExamAsync(idOrSlug, includeUnpublished, ct);

        var rows = await context.ToeicExamSubmissions
            .AsNoTracking()
            .Where(s => s.UserId == userId && s.ExamId == exam.Id)
            .OrderBy(s => s.CompletedAt)
            .Select(s => new
            {
                s.Id,
                s.Mode,
                s.TotalScore,
                s.ListeningScaledScore,
                s.ReadingScaledScore,
                s.AccuracyPercentage,
                s.CompletedAt,
                s.PartPerformances
            })
            .ToListAsync(ct);

        if (rows.Count == 0)
        {
            return new ToeicExamAnalyticsDto { ExamId = exam.Id };
        }

        var fullRows = rows.Where(r => r.Mode == ToeicExamMode.Full).ToList();
        var latestFullScore = fullRows.Count > 0 ? fullRows[^1].TotalScore : (int?)null;
        var latestFullDelta = fullRows.Count >= 2
            ? fullRows[^1].TotalScore - fullRows[^2].TotalScore
            : (int?)null;

        return new ToeicExamAnalyticsDto
        {
            ExamId = exam.Id,
            AttemptsCount = rows.Count,
            FullAttemptsCount = fullRows.Count,
            BestTotalScore = fullRows.Count > 0 ? fullRows.Max(r => r.TotalScore) : 0,
            LatestFullScore = latestFullScore,
            LatestFullDelta = latestFullDelta,
            BestListeningScore = fullRows.Count > 0 ? fullRows.Max(r => r.ListeningScaledScore) : 0,
            BestReadingScore = fullRows.Count > 0 ? fullRows.Max(r => r.ReadingScaledScore) : 0,
            AvgAccuracy = rows.Average(r => r.AccuracyPercentage),
            FullScoreTrend = fullRows
                .Select(r => new ToeicScoreTrendPointDto
                {
                    SubmissionId = r.Id,
                    CompletedAt = r.CompletedAt,
                    TotalScore = r.TotalScore,
                    ListeningScore = r.ListeningScaledScore,
                    ReadingScore = r.ReadingScaledScore,
                    AccuracyPercentage = r.AccuracyPercentage
                })
                .ToList(),
            PartAccuracy = new ToeicPartAccuracyByModeDto
            {
                All = AggregatePartAccuracy(rows.Select(r => (r.Mode, r.PartPerformances))),
                Full = AggregatePartAccuracy(fullRows.Select(r => (r.Mode, r.PartPerformances))),
                Practice = AggregatePartAccuracy(
                    rows.Where(r => r.Mode == ToeicExamMode.Practice)
                        .Select(r => (r.Mode, r.PartPerformances)))
            }
        };
    }

    public async Task<PagedResult<ToeicSubmissionSummaryDto>> GetUserSubmissionHistoryAsync(
        string userId,
        ToeicSubmissionHistoryParams queryParams,
        CancellationToken ct = default)
    {
        var query = context.ToeicExamSubmissions
            .AsNoTracking()
            .Include(s => s.Exam)
            .Where(s => s.UserId == userId);

        if (queryParams.ExamId.HasValue && queryParams.ExamId.Value != Guid.Empty)
        {
            query = query.Where(s => s.ExamId == queryParams.ExamId.Value);
        }

        if (queryParams.FromDate.HasValue)
        {
            var fromUtc = NormalizeToUtc(queryParams.FromDate.Value);
            query = query.Where(s => s.CompletedAt >= fromUtc);
        }

        if (queryParams.ToDate.HasValue)
        {
            var toUtc = NormalizeToUtc(queryParams.ToDate.Value, isEndOfDay: true);
            query = query.Where(s => s.CompletedAt <= toUtc);
        }

        return await query
            .OrderByDescending(s => s.CompletedAt)
            .Select(s => new ToeicSubmissionSummaryDto
            {
                Id = s.Id,
                ExamId = s.ExamId,
                ExamSlug = s.Exam.Slug,
                ExamTitle = s.Exam.Title,
                Mode = s.Mode,
                SelectedParts = s.SelectedParts,
                CompletedAt = s.CompletedAt,
                DurationSpentSeconds = s.DurationSpentSeconds,
                ListeningRaw = s.ListeningRaw,
                ReadingRaw = s.ReadingRaw,
                ListeningScore = s.ListeningScaledScore,
                ReadingScore = s.ReadingScaledScore,
                TotalScore = s.TotalScore,
                CorrectCount = s.CorrectCount,
                TotalQuestions = s.TotalQuestions,
                AccuracyPercentage = s.AccuracyPercentage,
                CefrLevel = s.CefrLevel,
                ProficiencySummary = s.ProficiencySummary,
                PartPerformance = s.PartPerformances
            })
            .ToPagedResultAsync(queryParams);
    }

    private static DateTime NormalizeToUtc(DateTime dt, bool isEndOfDay = false)
    {
        var normalized = dt.Kind == DateTimeKind.Unspecified && isEndOfDay && dt.TimeOfDay == TimeSpan.Zero
            ? dt.Date.AddDays(1).AddTicks(-1)
            : dt;

        return normalized.Kind switch
        {
            DateTimeKind.Utc => normalized,
            DateTimeKind.Local => normalized.ToUniversalTime(),
            _ => DateTime.SpecifyKind(normalized, DateTimeKind.Utc)
        };
    }

    private static List<ToeicPartAggregateStatDto> AggregatePartAccuracy(
        IEnumerable<(ToeicExamMode Mode, List<ToeicPartPerformanceData> Parts)> submissions)
    {
        var buckets = new Dictionary<int, (int Correct, int Total, long TimeSpent, int TimedQuestions)>();

        foreach (var (mode, parts) in submissions)
        {
            if (parts is null) continue;
            foreach (var part in parts)
            {
                // Chế độ luyện tập tính độ chính xác trên số câu đã trả lời (đúng + sai)
                // để các câu bỏ qua không làm sai lệch tỷ lệ đúng theo từng Part.
                var denominator = mode == ToeicExamMode.Practice
                    ? part.CorrectCount + part.IncorrectCount
                    : part.TotalQuestions;
                if (denominator <= 0) continue;

                buckets.TryGetValue(part.PartNumber, out var current);
                var addTime = part.TimeSpentSeconds > 0 ? part.TimeSpentSeconds : 0;
                var addTimedQuestions = part.TimeSpentSeconds > 0 ? denominator : 0;
                buckets[part.PartNumber] = (
                    current.Correct + part.CorrectCount,
                    current.Total + denominator,
                    current.TimeSpent + addTime,
                    current.TimedQuestions + addTimedQuestions);
            }
        }

        return buckets
            .OrderBy(kvp => kvp.Key)
            .Select(kvp => new ToeicPartAggregateStatDto
            {
                PartNumber = kvp.Key,
                Correct = kvp.Value.Correct,
                Total = kvp.Value.Total,
                Accuracy = kvp.Value.Total > 0
                    ? (double)kvp.Value.Correct / kvp.Value.Total * 100
                    : 0,
                AvgSecondsPerQuestion = kvp.Value.TimedQuestions > 0
                    ? Math.Round((double)kvp.Value.TimeSpent / kvp.Value.TimedQuestions, 1)
                    : null
            })
            .ToList();
    }

    public async Task<ToeicExamDetailDto> CreateOrUpdateExamAsync(
        UpsertToeicExamRequest request,
        Guid? examId = null,
        CancellationToken ct = default)
    {
        var slug = request.Slug.Trim().ToLowerInvariant();

        var existingBySlug = await context.ToeicExams
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(e => e.Slug == slug && (!examId.HasValue || e.Id != examId.Value), ct);

        if (existingBySlug is not null)
        {
            if (existingBySlug.DeletedAt is null)
            {
                throw new AppException($"Slug '{slug}' đã tồn tại.");
            }

            // Giải phóng slug từ đề thi đã xóa mềm trước đó để có thể tái sử dụng
            existingBySlug.Slug = BuildDeletedSlug(existingBySlug.Slug, existingBySlug.Id);
        }

        var totalQuestions = request.Groups.Sum(g => g.Questions.Count);
        var totalDictationSentences = request.Groups
            .Where(g => g.PartNumber <= 4)
            .Sum(g => g.TranscriptSentences.Count(s => !string.IsNullOrWhiteSpace(s.EnglishText)));
        var availableParts = request.AvailableParts is { Count: > 0 }
            ? request.AvailableParts.Distinct().Order().ToList()
            : request.Groups.Select(g => g.PartNumber).Distinct().Order().ToList();

        ToeicExam exam;
        List<string> orphanedMediaUrls = [];
        var hasActiveSession = false;

        if (examId.HasValue)
        {
            exam = await context.ToeicExams
                .Include(e => e.Groups)
                .FirstOrDefaultAsync(e => e.Id == examId.Value, ct)
                ?? throw new NotFoundException($"Không tìm thấy đề thi '{examId}'.");

            hasActiveSession = await EnsureExamStructureUnchangedIfAttemptedAsync(exam.Id, request, ct);

            var oldMediaUrls = CollectExamMediaUrls(exam);
            var newMediaUrls = CollectRequestMediaUrls(request);
            orphanedMediaUrls = oldMediaUrls.Where(url => !newMediaUrls.Contains(url)).ToList();

            exam.Slug = slug;
            exam.Title = request.Title.Trim();
            exam.Description = request.Description.Trim();
            exam.Source = request.Source;
            exam.Year = request.Year;
            exam.DurationMinutes = request.DurationMinutes;
            exam.TotalQuestions = totalQuestions;
            exam.TotalDictationSentences = totalDictationSentences;
            exam.AudioUrl = request.AudioUrl;
            exam.AvailableParts = availableParts;
            exam.IsPublished = request.IsPublished;
            exam.UpdatedAt = DateTime.UtcNow;

            context.ToeicQuestionGroups.RemoveRange(exam.Groups);
            exam.Groups.Clear();
        }
        else
        {
            exam = new ToeicExam
            {
                Slug = slug,
                Title = request.Title.Trim(),
                Description = request.Description.Trim(),
                Source = request.Source,
                Year = request.Year,
                DurationMinutes = request.DurationMinutes,
                TotalQuestions = totalQuestions,
                TotalDictationSentences = totalDictationSentences,
                AudioUrl = request.AudioUrl,
                AvailableParts = availableParts,
                IsPublished = request.IsPublished
            };
            context.ToeicExams.Add(exam);
        }

        foreach (var groupDto in request.Groups)
        {
            var groupEntity = groupDto.ToEntity(exam.Id);
            if (examId.HasValue)
            {
                // Đánh dấu Added tường minh vì entity tự khởi tạo sẵn Guid.NewGuid()
                context.ToeicQuestionGroups.Add(groupEntity);
            }
            else
            {
                exam.Groups.Add(groupEntity);
            }
        }

        await context.SaveChangesAsync(ct);

        if (!hasActiveSession && orphanedMediaUrls.Count > 0)
        {
            try
            {
                await storageService.DeleteRangeAsync(orphanedMediaUrls, ct);
            }
            catch (Exception ex)
            {
                logger.LogWarning(ex, "Không thể dọn dẹp media cũ trên Cloudflare R2 cho đề TOEIC '{ExamId}'.", exam.Id);
            }
        }

        await cache.RemoveByTagAsync(CacheKeys.ToeicExam.AllExamsTag, ct);
        await cache.RemoveByTagAsync(CacheKeys.ToeicAnalytics.ExamAnalyticsTag(exam.Id), ct);

        return await GetExamForTakingAsync(
            exam.Id.ToString(),
            ToeicExamMode.Practice,
            parts: null,
            includeSolutions: true,
            includeUnpublished: true,
            ct);
    }

    public async Task DeleteExamAsync(Guid examId, CancellationToken ct = default)
    {
        var exam = await context.ToeicExams.FirstOrDefaultAsync(e => e.Id == examId, ct)
            ?? throw new NotFoundException($"Không tìm thấy đề thi '{examId}'.");

        exam.Slug = BuildDeletedSlug(exam.Slug, exam.Id);
        exam.DeletedAt = DateTime.UtcNow;
        exam.IsPublished = false;
        await context.SaveChangesAsync(ct);
        await cache.RemoveByTagAsync(CacheKeys.ToeicExam.AllExamsTag, ct);
        await cache.RemoveByTagAsync(CacheKeys.ToeicAnalytics.ExamAnalyticsTag(examId), ct);
    }

    private static string BuildDeletedSlug(string slug, Guid examId)
    {
        var suffix = $"__del_{examId:N}";
        var maxPrefixLength = 150 - suffix.Length;
        var prefix = slug.Length > maxPrefixLength ? slug[..maxPrefixLength] : slug;
        return $"{prefix}{suffix}";
    }

    private async Task<ToeicExam> ResolveExamAsync(
        string idOrSlug,
        bool includeUnpublished,
        CancellationToken ct)
    {
        var isGuid = Guid.TryParse(idOrSlug, out var examId);
        var exam = await context.ToeicExams
            .AsNoTracking()
            .FirstOrDefaultAsync(e => isGuid ? e.Id == examId : e.Slug == idOrSlug, ct);

        if (exam is null || (!includeUnpublished && !exam.IsPublished))
        {
            throw new NotFoundException($"Không tìm thấy đề thi TOEIC '{idOrSlug}'.");
        }

        return exam;
    }

    private async Task<Guid> ResolvePublishedExamIdAsync(
        string idOrSlug,
        CancellationToken ct)
    {
        var isGuid = Guid.TryParse(idOrSlug, out var examId);
        var exam = await context.ToeicExams
            .AsNoTracking()
            .Where(e => isGuid ? e.Id == examId : e.Slug == idOrSlug)
            .Select(e => new { e.Id, e.IsPublished })
            .FirstOrDefaultAsync(ct);

        if (exam is null || !exam.IsPublished)
        {
            throw new NotFoundException($"Không tìm thấy đề thi TOEIC '{idOrSlug}'.");
        }

        return exam.Id;
    }

    private static List<ToeicSessionAnswerData> BuildSessionAnswers(
        Dictionary<int, ToeicOptionChoice?> answers,
        List<int> flags)
    {
        var flagSet = flags.ToHashSet();
        var questionNumbers = answers.Keys.Union(flagSet).Order();

        return questionNumbers
            .Select(qNum => new ToeicSessionAnswerData
            {
                QuestionNumber = qNum,
                SelectedChoice = answers.TryGetValue(qNum, out var choice) ? choice : null,
                IsFlagged = flagSet.Contains(qNum)
            })
            .ToList();
    }

    private static void ApplySessionUpdates(
        ToeicExamSession session,
        SaveToeicSessionRequest request,
        List<ToeicSessionAnswerData> normalizedAnswers,
        DateTime now)
    {
        session.SelectedParts = request.SelectedParts.Count > 0 ? request.SelectedParts : [1, 2, 3, 4, 5, 6, 7];
        session.CurrentQuestionNumber = Math.Max(1, request.CurrentQuestionNumber);
        session.RemainingTimeSeconds = Math.Max(0, request.RemainingTimeSeconds);
        session.ElapsedTimeSeconds = Math.Max(0, request.ElapsedTimeSeconds);
        session.TotalDurationSeconds = Math.Max(0, request.TotalDurationSeconds);
        session.Answers = normalizedAnswers;
        session.PartTimeSpent = request.PartTimeSpentSeconds
            .Where(kvp => kvp.Key is >= 1 and <= 7 && kvp.Value > 0)
            .OrderBy(kvp => kvp.Key)
            .Select(kvp => new ToeicSessionPartTimeData
            {
                PartNumber = kvp.Key,
                TimeSpentSeconds = kvp.Value
            })
            .ToList();
        session.LastActiveAt = now;
        session.IsSubmitted = false;
    }

    private const int LiveSessionWindowHours = 3;

    private async Task<(bool HasLiveSession, bool HasSubmissions)> GetAttemptLockStateAsync(
        Guid examId,
        CancellationToken ct)
    {
        // Chỉ coi là phiên đang thi trực tiếp nếu chưa nộp và có tương tác gần đây (tránh treo vĩnh viễn khi user tắt tab)
        var liveSessionCutoff = DateTime.UtcNow.AddHours(-LiveSessionWindowHours);
        var hasLiveSession = await context.ToeicExamSessions
            .AnyAsync(s => s.ExamId == examId && !s.IsSubmitted && s.LastActiveAt >= liveSessionCutoff, ct);

        var hasSubmissions = await context.ToeicExamSubmissions
            .AnyAsync(s => s.ExamId == examId, ct);

        return (hasLiveSession, hasSubmissions);
    }

    private async Task<bool> EnsureExamStructureUnchangedIfAttemptedAsync(
        Guid examId,
        UpsertToeicExamRequest request,
        CancellationToken ct)
    {
        var (hasLiveSession, hasSubmissions) = await GetAttemptLockStateAsync(examId, ct);

        if (!hasLiveSession && !hasSubmissions)
        {
            return false;
        }

        var existingStructure = await context.ToeicQuestions
            .AsNoTracking()
            .Where(q => q.ExamId == examId)
            .OrderBy(q => q.QuestionNumber)
            .Select(q => new { q.PartNumber, q.QuestionNumber })
            .ToListAsync(ct);

        var incomingStructure = request.Groups
            .SelectMany(g => g.Questions.Select(q => new { g.PartNumber, q.QuestionNumber }))
            .OrderBy(q => q.QuestionNumber)
            .ToList();

        if (!existingStructure.SequenceEqual(incomingStructure))
        {
            throw new AppException(
                "Đề thi đã có lượt làm bài hoặc phiên đang thi, không thể thêm, xóa, đổi số thứ tự câu hỏi hoặc chuyển Part. Vui lòng giữ nguyên cấu trúc câu hỏi hoặc tạo đề thi mới.");
        }

        return hasLiveSession;
    }

    private static HashSet<string> CollectExamMediaUrls(ToeicExam exam)
    {
        var urls = new HashSet<string>(StringComparer.Ordinal);
        AddIfNotEmpty(urls, exam.AudioUrl);

        foreach (var group in exam.Groups)
        {
            AddIfNotEmpty(urls, group.AudioUrl);
            AddIfNotEmpty(urls, group.ImageUrl);
            foreach (var passage in group.Passages)
            {
                AddIfNotEmpty(urls, passage.ImageUrl);
            }
        }

        return urls;
    }

    private static HashSet<string> CollectRequestMediaUrls(UpsertToeicExamRequest request)
    {
        var urls = new HashSet<string>(StringComparer.Ordinal);
        AddIfNotEmpty(urls, request.AudioUrl);

        foreach (var group in request.Groups)
        {
            AddIfNotEmpty(urls, group.AudioUrl);
            AddIfNotEmpty(urls, group.ImageUrl);
            foreach (var passage in group.Passages)
            {
                AddIfNotEmpty(urls, passage.ImageUrl);
            }
        }

        return urls;
    }

    private static void AddIfNotEmpty(HashSet<string> urls, string? url)
    {
        if (!string.IsNullOrWhiteSpace(url))
        {
            urls.Add(url.Trim());
        }
    }
}

