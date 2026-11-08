using PracticeEnglish.Api.DTOs.Emails;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Extensions;

public static class EmailPracticeMappingExtensions
{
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
}
