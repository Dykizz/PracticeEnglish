using PracticeEnglish.Api.DTOs.Pictures;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Extensions;

public static class PicturePracticeMappingExtensions
{
    public static UserPictureSetProgressDto ToDto(this UserPictureSetProgress progress)
    {
        return new UserPictureSetProgressDto
        {
            LastCompletedIndex = progress.LastCompletedIndex,
            IsCompleted = progress.IsCompleted,
            LastPracticedAt = progress.LastPracticedAt
        };
    }

    public static PictureSentenceDto ToDto(this PictureSentence sentence)
    {
        return new PictureSentenceDto
        {
            Id = sentence.Id,
            OrderIndex = sentence.OrderIndex,
            ImageUrl = sentence.ImageUrl,
            ContextDescription = sentence.ContextDescription,
            FirstWord = sentence.FirstWord,
            SecondWord = sentence.SecondWord,
            SampleAnswers = sentence.SampleAnswers
                .Select(s => new PictureSampleAnswerDto
                {
                    English = s.English,
                    Vietnamese = s.Vietnamese
                })
                .ToList(),
            Explanation = sentence.Explanation
        };
    }

    public static PicturePracticeSetSummaryDto ToSummaryDto(this PicturePracticeSet set, string? userId = null)
    {
        var progress = userId != null
            ? set.UserProgresses.FirstOrDefault(p => p.UserId == userId)?.ToDto()
            : null;

        return new PicturePracticeSetSummaryDto
        {
            Id = set.Id,
            TopicId = set.TopicId,
            TopicName = set.Topic?.Name,
            Title = set.Title,
            TotalQuestions = set.TotalQuestions,
            TotalSubmissions = set.Submissions.Count,
            CreatedAt = set.CreatedAt,
            UserProgress = progress
        };
    }

    public static PicturePracticeSubmissionDto ToDto(this PicturePracticeSubmission submission)
    {
        return new PicturePracticeSubmissionDto
        {
            Id = submission.Id,
            PracticeSetId = submission.PracticeSetId,
            PracticeSetTitle = submission.PracticeSet?.Title ?? string.Empty,
            Score = submission.Score,
            TotalQuestions = submission.TotalQuestions,
            CompletedQuestions = submission.CompletedQuestions,
            CreatedAt = submission.CreatedAt,
            Answers = submission.Answers.Select(a => new PictureSentenceSubmissionAnswerDto
            {
                SentenceId = a.SentenceId,
                OrderIndex = a.OrderIndex,
                UserAnswer = a.UserAnswer,
                Score = a.Score,
                BothWordsUsed = a.BothWordsUsed,
                Overview = a.Overview,
                ScoreExplanation = a.ScoreExplanation,
                NaturalRephrase = a.NaturalRephrase,
                NaturalRephraseVietnamese = a.NaturalRephraseVietnamese
            }).ToList()
        };
    }

    public static PicturePracticeSetDetailDto ToDetailDto(
        this PicturePracticeSet set,
        UserPictureSetProgressDto? userProgress = null)
    {
        return new PicturePracticeSetDetailDto
        {
            Id = set.Id,
            TopicId = set.TopicId,
            TopicName = set.Topic?.Name,
            Title = set.Title,
            TotalQuestions = set.TotalQuestions,
            CreatedAt = set.CreatedAt,
            UserProgress = userProgress,
            Sentences = set.Sentences
                .OrderBy(s => s.OrderIndex)
                .Select(s => s.ToDto())
                .ToList()
        };
    }
}

