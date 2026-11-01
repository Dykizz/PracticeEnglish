using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.DTOs.Emails;
using PracticeEnglish.Api.DTOs.Essays;
using PracticeEnglish.Api.DTOs.Pictures;
using PracticeEnglish.Api.DTOs.Speaking;
using PracticeEnglish.Api.DTOs.Topics;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Extensions;

public static class MappingExtensions
{
    public static UserDto ToDto(this AppUser user, string token, IList<string>? roles = null)
    {
        return new UserDto
        {
            Id = user.Id,
            Email = user.Email ?? string.Empty,
            FullName = user.FullName,
            AvatarUrl = user.AvatarUrl,
            Token = token,
            Roles = roles?.ToList() ?? []
        };
    }

    public static TopicDto ToDto(this Topic topic)
    {
        return new TopicDto
        {
            Id = topic.Id,
            Name = topic.Name,
            Slug = topic.Slug,
            Description = topic.Description,
            TotalEssays = topic.Essays?.Count ?? 0,
            TotalPicturePracticeSets = topic.PicturePracticeSets?.Count ?? 0,
            TotalSpeakingPractices = topic.SpeakingPractices?.Count(s => s.DeletedAt == null) ?? 0,
            TotalContextArticles = topic.ContextArticles?.Count(a => a.DeletedAt == null && a.IsPublished) ?? 0
        };
    }

    public static UserProgressDto ToDto(this UserEssayProgress progress)
    {
        return new UserProgressDto
        {
            LastCompletedSentenceIndex = progress.LastCompletedSentenceIndex,
            IsCompleted = progress.IsCompleted,
            LastPracticedAt = progress.LastPracticedAt
        };
    }

    public static EssaySentenceDto ToDto(this EssaySentence sentence)
    {
        return new EssaySentenceDto
        {
            Id = sentence.Id,
            OrderIndex = sentence.OrderIndex,
            VietnameseText = sentence.VietnameseText,
            EnglishText = sentence.EnglishText,
            AlternativeAnswers = sentence.AlternativeAnswers,
            VocabularyHints = sentence.VocabularyHints,
            GrammarHints = sentence.GrammarHints
        };
    }

    public static EssaySummaryDto ToSummaryDto(this Essay essay, string? userId = null)
    {
        var progress = userId != null
            ? essay.UserProgresses.FirstOrDefault(p => p.UserId == userId)?.ToDto()
            : null;

        return new EssaySummaryDto
        {
            Id = essay.Id,
            TopicId = essay.TopicId,
            Title = essay.Title,
            EnglishPrompt = essay.EnglishPrompt,
            VietnamesePrompt = essay.VietnamesePrompt,
            TotalSentences = essay.TotalSentences,
            UserProgress = progress
        };
    }

    public static EssayDetailDto ToDetailDto(this Essay essay, UserProgressDto? userProgress = null)
    {
        return new EssayDetailDto
        {
            Id = essay.Id,
            TopicId = essay.TopicId,
            TopicName = essay.Topic?.Name ?? string.Empty,
            Title = essay.Title,
            EnglishPrompt = essay.EnglishPrompt,
            VietnamesePrompt = essay.VietnamesePrompt,
            FullEnglishEssay = essay.FullEnglishEssay,
            FullVietnameseEssay = essay.FullVietnameseEssay,
            TotalSentences = essay.TotalSentences,
            UserProgress = userProgress,
            Sentences = essay.Sentences
                .OrderBy(s => s.OrderIndex)
                .Select(s => s.ToDto())
                .ToList()
        };
    }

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

    public static UserEmailPracticeProgressDto ToDto(this UserEmailPracticeProgress progress)
    {
        return new UserEmailPracticeProgressDto
        {
            LastCompletedSentenceIndex = progress.LastCompletedSentenceIndex,
            IsCompleted = progress.IsCompleted,
            LastPracticedAt = progress.LastPracticedAt
        };
    }

    public static EmailPracticeSentenceDto ToDto(this EmailPracticeSentence sentence)
    {
        return new EmailPracticeSentenceDto
        {
            Id = sentence.Id,
            OrderIndex = sentence.OrderIndex,
            VietnameseText = sentence.VietnameseText,
            EnglishText = sentence.EnglishText,
            AlternativeAnswers = sentence.AlternativeAnswers,
            VocabularyHints = sentence.VocabularyHints,
            GrammarHints = sentence.GrammarHints
        };
    }

    public static EmailPracticeSummaryDto ToSummaryDto(this EmailPractice email, string? userId = null)
    {
        var progress = userId != null
            ? email.UserProgresses.FirstOrDefault(p => p.UserId == userId)?.ToDto()
            : null;

        return new EmailPracticeSummaryDto
        {
            Id = email.Id,
            Title = email.Title,
            Sender = email.Sender,
            Recipient = email.Recipient,
            Subject = email.Subject,
            TotalSentences = email.TotalSentences,
            TotalSubmissions = email.Submissions.Count,
            CreatedAt = email.CreatedAt,
            UserProgress = progress
        };
    }

    public static EmailPracticeDetailDto ToDetailDto(
        this EmailPractice email,
        UserEmailPracticeProgressDto? userProgress = null)
    {
        return new EmailPracticeDetailDto
        {
            Id = email.Id,
            Title = email.Title,
            Sender = email.Sender,
            Recipient = email.Recipient,
            Subject = email.Subject,
            IncomingEmail = email.IncomingEmail,
            Directions = email.Directions,
            FullEnglishResponse = email.FullEnglishResponse,
            FullVietnameseResponse = email.FullVietnameseResponse,
            TotalSentences = email.TotalSentences,
            CreatedAt = email.CreatedAt,
            UserProgress = userProgress,
            Sentences = email.Sentences
                .OrderBy(s => s.OrderIndex)
                .Select(s => s.ToDto())
                .ToList()
        };
    }

    public static SpeakingPracticeDetailDto ToDetailDto(this SpeakingPractice entity)
    {
        return new SpeakingPracticeDetailDto
        {
            Id = entity.Id,
            Title = entity.Title,
            TopicId = entity.TopicId,
            TopicName = entity.Topic?.Name,
            ImageUrl = entity.ImageUrl,
            PrepTimeTotal = entity.PrepTimeTotal,
            SpeakTimeTotal = entity.SpeakTimeTotal,
            BrainstormGuide = new SpeakingBrainstormSuggestionDto
            {
                Subjects = entity.BrainstormGuide.Subjects.Select(s => new SpeakingSubjectSuggestionDto
                {
                    Id = s.Id,
                    Label = s.Label,
                    Desc = s.Desc,
                }).ToList(),
                Objects = entity.BrainstormGuide.Objects,
                Places = entity.BrainstormGuide.Places,
            },
            ModelAnswer = new SpeakingModelAnswerDto
            {
                FullAudioUrl = entity.ModelAnswer.FullAudioUrl,
                Sections = entity.ModelAnswer.Sections.Select(sec => new SpeakingModelSentenceDto
                {
                    Type = sec.Type,
                    Label = sec.Label,
                    English = sec.English,
                    Vietnamese = sec.Vietnamese,
                    Ipa = sec.Ipa ?? string.Empty,
                    StressedWords = sec.StressedWords,
                    AudioUrl = sec.AudioUrl,
                    PhoneticTags = sec.PhoneticTags.Select(tag => new SpeakingPhoneticTagDto
                    {
                        Label = tag.Label,
                        Note = tag.Note,
                    }).ToList(),
                }).ToList(),
            },
            CreatedAt = entity.CreatedAt,
            UpdatedAt = entity.UpdatedAt,
        };
    }

    public static SpeakingBrainstormGuide ToEntity(this SpeakingBrainstormSuggestionDto dto)
    {
        return new SpeakingBrainstormGuide
        {
            Subjects = dto.Subjects?.Select(s => new SpeakingSubjectItem
            {
                Id = string.IsNullOrWhiteSpace(s.Id) ? $"s_{Guid.NewGuid():N}" : s.Id,
                Label = s.Label?.Trim() ?? string.Empty,
                Desc = s.Desc?.Trim() ?? string.Empty,
            }).ToList() ?? [],
            Objects = dto.Objects?.Select(o => o.Trim()).Where(o => !string.IsNullOrEmpty(o)).ToList() ?? [],
            Places = dto.Places?.Select(p => p.Trim()).Where(p => !string.IsNullOrEmpty(p)).ToList() ?? [],
        };
    }

    public static SpeakingModelAnswer ToEntity(this SpeakingModelAnswerDto dto)
    {
        return new SpeakingModelAnswer
        {
            FullAudioUrl = string.IsNullOrWhiteSpace(dto.FullAudioUrl) ? null : dto.FullAudioUrl.Trim(),
            Sections = dto.Sections?.Select(s => new SpeakingModelSentenceItem
            {
                Type = s.Type?.Trim() ?? string.Empty,
                Label = s.Label?.Trim() ?? string.Empty,
                English = s.English?.Trim() ?? string.Empty,
                Vietnamese = s.Vietnamese?.Trim() ?? string.Empty,
                Ipa = string.IsNullOrWhiteSpace(s.Ipa) ? null : s.Ipa.Trim(),
                StressedWords = s.StressedWords ?? [],
                AudioUrl = string.IsNullOrWhiteSpace(s.AudioUrl) ? null : s.AudioUrl.Trim(),
                PhoneticTags = s.PhoneticTags?.Select(t => new SpeakingPhoneticTagItem
                {
                    Label = t.Label?.Trim() ?? string.Empty,
                    Note = t.Note?.Trim() ?? string.Empty,
                }).ToList() ?? [],
            }).ToList() ?? [],
        };
    }
}
