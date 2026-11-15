using Microsoft.EntityFrameworkCore;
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

public class ToeicWrongAnswerService(AppDbContext context) : IToeicWrongAnswerService
{
    /// <summary>
    /// Ghi nhận hoặc cập nhật hàng loạt các câu người dùng chọn sai khi nộp bài TOEIC L&R.
    /// Chỉ ghi nhận các câu đã chọn đáp án nhưng sai (bỏ qua câu chưa trả lời).
    /// </summary>
    public static async Task RecordWrongQuestionsAsync(
        AppDbContext dbContext,
        string userId,
        Guid examId,
        DateTime wrongAtUtc,
        IReadOnlyList<(ToeicQuestion Question, ToeicOptionChoice SelectedChoice)> wrongItems,
        CancellationToken ct)
    {
        if (wrongItems.Count == 0)
        {
            return;
        }

        var ids = new Guid[wrongItems.Count];
        var questionIds = new Guid[wrongItems.Count];
        var partNumbers = new int[wrongItems.Count];
        var questionNumbers = new int[wrongItems.Count];
        var selectedChoices = new string[wrongItems.Count];

        for (var i = 0; i < wrongItems.Count; i++)
        {
            var (q, selected) = wrongItems[i];
            ids[i] = Guid.NewGuid();
            questionIds[i] = q.Id;
            partNumbers[i] = q.PartNumber;
            questionNumbers[i] = q.QuestionNumber;
            selectedChoices[i] = selected.ToString();
        }

        const string sql = """
            INSERT INTO "UserToeicWrongQuestions" (
                "Id", "UserId", "ExamId", "QuestionId",
                "PartNumber", "QuestionNumber",
                "WrongCount", "LastSelectedChoice", "LastWrongAt"
            )
            SELECT
                u."Id",
                @userId,
                @examId,
                u."QuestionId",
                u."PartNumber",
                u."QuestionNumber",
                1,
                u."LastSelectedChoice",
                @wrongAtUtc
            FROM unnest(
                @ids,
                @questionIds,
                @partNumbers,
                @questionNumbers,
                @selectedChoices
            ) AS u(
                "Id",
                "QuestionId",
                "PartNumber",
                "QuestionNumber",
                "LastSelectedChoice"
            )
            ON CONFLICT ("UserId", "QuestionId")
            DO UPDATE SET
                "WrongCount" = LEAST("UserToeicWrongQuestions"."WrongCount" + 1, 6),
                "LastSelectedChoice" = EXCLUDED."LastSelectedChoice",
                "LastWrongAt" = EXCLUDED."LastWrongAt";
            """;

        var parameters = new object[]
        {
            new NpgsqlParameter("@userId", userId),
            new NpgsqlParameter("@examId", examId),
            new NpgsqlParameter("@wrongAtUtc", NpgsqlDbType.TimestampTz) { Value = wrongAtUtc },
            new NpgsqlParameter("@ids", NpgsqlDbType.Array | NpgsqlDbType.Uuid) { Value = ids },
            new NpgsqlParameter("@questionIds", NpgsqlDbType.Array | NpgsqlDbType.Uuid) { Value = questionIds },
            new NpgsqlParameter("@partNumbers", NpgsqlDbType.Array | NpgsqlDbType.Integer) { Value = partNumbers },
            new NpgsqlParameter("@questionNumbers", NpgsqlDbType.Array | NpgsqlDbType.Integer) { Value = questionNumbers },
            new NpgsqlParameter("@selectedChoices", NpgsqlDbType.Array | NpgsqlDbType.Text) { Value = selectedChoices },
        };

        await dbContext.Database.ExecuteSqlRawAsync(sql, parameters, ct);
    }

    public async Task<ToeicWrongAnswerSummaryDto> GetSummaryAsync(
        string userId,
        CancellationToken ct = default)
    {
        var byPart = await context.UserToeicWrongQuestions
            .AsNoTracking()
            .Where(w => w.UserId == userId)
            .GroupBy(w => w.PartNumber)
            .Select(g => new ToeicWrongPartCountDto
            {
                PartNumber = g.Key,
                Count = g.Count()
            })
            .OrderBy(x => x.PartNumber)
            .ToListAsync(ct);

        var byExam = await context.UserToeicWrongQuestions
            .AsNoTracking()
            .Where(w => w.UserId == userId)
            .GroupBy(w => new { w.ExamId, w.Exam.Title, w.Exam.Slug })
            .Select(g => new ToeicWrongExamCountDto
            {
                ExamId = g.Key.ExamId,
                ExamTitle = g.Key.Title,
                ExamSlug = g.Key.Slug,
                Count = g.Count()
            })
            .OrderByDescending(x => x.Count)
            .ThenBy(x => x.ExamTitle)
            .ToListAsync(ct);

        return new ToeicWrongAnswerSummaryDto
        {
            TotalCount = byPart.Sum(p => p.Count),
            ByPart = byPart,
            ByExam = byExam
        };
    }

    public async Task<PagedResult<ToeicWrongQuestionItemDto>> GetPagedAsync(
        string userId,
        ToeicWrongAnswerParams queryParams,
        CancellationToken ct = default)
    {
        var query = context.UserToeicWrongQuestions
            .AsNoTracking()
            .Where(w => w.UserId == userId);

        if (queryParams.ExamId.HasValue)
        {
            query = query.Where(w => w.ExamId == queryParams.ExamId.Value);
        }

        if (queryParams.PartNumber.HasValue)
        {
            query = query.Where(w => w.PartNumber == queryParams.PartNumber.Value);
        }

        query = string.Equals(queryParams.SortBy, "mostWrong", StringComparison.OrdinalIgnoreCase)
            ? query.OrderByDescending(w => w.WrongCount).ThenByDescending(w => w.LastWrongAt)
            : query.OrderByDescending(w => w.LastWrongAt);

        return await query
            .Select(w => new ToeicWrongQuestionItemDto
            {
                Id = w.Id,
                QuestionId = w.QuestionId,
                ExamId = w.ExamId,
                ExamTitle = w.Exam.Title,
                ExamSlug = w.Exam.Slug,
                PartNumber = w.PartNumber,
                QuestionNumber = w.QuestionNumber,
                PromptEn = w.Question.PromptEn,
                CorrectChoice = w.Question.CorrectChoice,
                LastSelectedChoice = w.LastSelectedChoice,
                WrongCount = w.WrongCount,
                LastWrongAt = w.LastWrongAt
            })
            .ToPagedResultAsync(queryParams);
    }

    public async Task<ToeicWrongAnswerDrillDto> GetDrillAsync(
        string userId,
        ToeicWrongAnswerDrillParams queryParams,
        CancellationToken ct = default)
    {
        var limit = Math.Clamp(queryParams.Limit, 1, 50);

        var query = context.UserToeicWrongQuestions
            .AsNoTracking()
            .Where(w => w.UserId == userId);

        if (queryParams.QuestionId.HasValue)
        {
            query = query.Where(w => w.QuestionId == queryParams.QuestionId.Value);
        }
        else
        {
            if (queryParams.ExamId.HasValue)
            {
                query = query.Where(w => w.ExamId == queryParams.ExamId.Value);
            }

            if (queryParams.PartNumber.HasValue)
            {
                query = query.Where(w => w.PartNumber == queryParams.PartNumber.Value);
            }
        }

        var totalMatching = await query.CountAsync(ct);
        if (totalMatching == 0)
        {
            return new ToeicWrongAnswerDrillDto();
        }

        var selectedItems = await query
            .OrderByDescending(w => w.LastWrongAt)
            .Take(limit)
            .Select(w => new
            {
                w.QuestionId,
                w.Question.GroupId,
                w.WrongCount,
                w.LastSelectedChoice,
                w.LastWrongAt
            })
            .ToListAsync(ct);

        var selectedQuestionIds = selectedItems.Select(x => x.QuestionId).ToHashSet();
        var groupIds = selectedItems.Select(x => x.GroupId).Distinct().ToList();

        var groups = await context.ToeicQuestionGroups
            .AsNoTracking()
            .Where(g => groupIds.Contains(g.Id))
            .Include(g => g.Exam)
            .Include(g => g.Questions.Where(q => selectedQuestionIds.Contains(q.Id)).OrderBy(q => q.QuestionNumber))
            .OrderBy(g => g.PartNumber)
            .ThenBy(g => g.Exam.Title)
            .ThenBy(g => g.OrderIndex)
            .ToListAsync(ct);

        var drillGroups = groups.Select(g => new ToeicWrongAnswerDrillGroupDto
        {
            ExamId = g.ExamId,
            ExamTitle = g.Exam.Title,
            ExamSlug = g.Exam.Slug,
            ExamAudioUrl = g.Exam.AudioUrl,
            Group = g.ToDto(includeSolutions: true)
        }).ToList();

        var wrongMeta = selectedItems.ToDictionary(
            x => x.QuestionId,
            x => new ToeicWrongQuestionMetaDto
            {
                WrongCount = x.WrongCount,
                LastSelectedChoice = x.LastSelectedChoice,
                LastWrongAt = x.LastWrongAt
            });

        return new ToeicWrongAnswerDrillDto
        {
            TotalMatching = totalMatching,
            Groups = drillGroups,
            WrongMeta = wrongMeta
        };
    }

    public async Task<ToeicWrongAnswerAttemptResultDto> SubmitDrillAttemptAsync(
        string userId,
        SubmitWrongAnswerAttemptRequest request,
        CancellationToken ct = default)
    {
        if (request.Attempts.Count == 0)
        {
            throw new AppException("Vui lòng chọn ít nhất một câu trả lời để kiểm tra.");
        }

        var deduplicatedAttempts = request.Attempts
            .GroupBy(a => a.QuestionId)
            .Select(g => g.Last())
            .ToList();

        var questionIds = deduplicatedAttempts.Select(a => a.QuestionId).ToList();

        var records = await context.UserToeicWrongQuestions
            .Include(w => w.Question)
            .Where(w => w.UserId == userId && questionIds.Contains(w.QuestionId))
            .ToDictionaryAsync(w => w.QuestionId, ct);

        var now = DateTime.UtcNow;
        var results = new List<ToeicWrongAnswerAttemptItemResultDto>(deduplicatedAttempts.Count);
        var removedCount = 0;
        var stillWrongCount = 0;

        foreach (var attempt in deduplicatedAttempts)
        {
            if (!records.TryGetValue(attempt.QuestionId, out var record))
            {
                continue;
            }

            var isCorrect = attempt.SelectedChoice == record.Question.CorrectChoice;
            var removedFromNotebook = false;

            if (isCorrect)
            {
                record.WrongCount -= 2;
                if (record.WrongCount <= 0)
                {
                    record.WrongCount = 0;
                    context.UserToeicWrongQuestions.Remove(record);
                    removedFromNotebook = true;
                    removedCount++;
                }
            }
            else
            {
                record.WrongCount = Math.Min(record.WrongCount + 1, 6);
                record.LastSelectedChoice = attempt.SelectedChoice;
                record.LastWrongAt = now;
                stillWrongCount++;
            }

            results.Add(new ToeicWrongAnswerAttemptItemResultDto
            {
                QuestionId = record.QuestionId,
                IsCorrect = isCorrect,
                CorrectChoice = record.Question.CorrectChoice,
                SelectedChoice = attempt.SelectedChoice,
                RemovedFromNotebook = removedFromNotebook,
                WrongCount = record.WrongCount,
                RemainingCorrectToRemove = removedFromNotebook
                    ? 0
                    : (int)Math.Ceiling(record.WrongCount / 2.0)
            });
        }

        if (results.Count == 0)
        {
            throw new NotFoundException("Không tìm thấy câu hỏi tương ứng trong Sổ tay câu sai.");
        }

        await context.SaveChangesAsync(ct);

        return new ToeicWrongAnswerAttemptResultDto
        {
            Results = results,
            RemovedCount = removedCount,
            StillWrongCount = stillWrongCount
        };
    }

    public async Task DeleteWrongQuestionAsync(
        string userId,
        Guid questionId,
        CancellationToken ct = default)
    {
        var deletedCount = await context.UserToeicWrongQuestions
            .Where(w => w.UserId == userId && w.QuestionId == questionId)
            .ExecuteDeleteAsync(ct);

        if (deletedCount == 0)
        {
            throw new NotFoundException("Không tìm thấy câu hỏi trong Sổ tay câu sai.");
        }
    }
}
