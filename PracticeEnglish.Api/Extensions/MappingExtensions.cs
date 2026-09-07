using PracticeEnglish.Api.DTOs.Auth;
using PracticeEnglish.Api.DTOs.Essays;
using PracticeEnglish.Api.DTOs.Topics;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Extensions;

public static class MappingExtensions
{
    public static UserDto ToDto(this AppUser user, string token)
    {
        return new UserDto
        {
            Id = user.Id,
            Email = user.Email ?? string.Empty,
            FullName = user.FullName,
            AvatarUrl = user.AvatarUrl,
            Token = token
        };
    }

    public static TopicDto ToDto(this Topic topic, string? userId = null)
    {
        return new TopicDto
        {
            Id = topic.Id,
            Name = topic.Name,
            Slug = topic.Slug,
            Description = topic.Description,
            TotalEssays = topic.Essays.Count,
            CompletedEssays = userId != null
                ? topic.Essays.Count(e => e.UserProgresses.Any(p => p.UserId == userId && p.IsCompleted))
                : 0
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
}
