using PracticeEnglish.Api.DTOs.Articles;
using PracticeEnglish.Api.DTOs.Vocabularies;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Extensions;

public static class ArticleMappingExtensions
{
    public static VocabularyDto ToDto(this SentenceVocabularyItem vocab) => new()
    {
        Id = vocab.Id,
        Word = vocab.Word,
        Phonetic = vocab.Phonetic,
        PartOfSpeech = vocab.PartOfSpeech,
        CefrLevel = vocab.CefrLevel,
        VietnameseMeaning = vocab.VietnameseMeaning,
        EnglishDefinition = vocab.EnglishDefinition,
        Example = vocab.Example,
        ExampleVi = vocab.ExampleVi,
        Collocations = vocab.Collocations,
        Mnemonic = vocab.Mnemonic,
        ExampleAudioUrl = vocab.AudioUrl,
        AudioUrl = vocab.AudioUrl,
        CreatedAt = DateTime.UtcNow
    };
    public static UserArticleProgressDto ToDto(this UserArticleProgress progress)
    {
        return new UserArticleProgressDto
        {
            LastCompletedSentenceIndex = progress.LastCompletedSentenceIndex,
            IsCompleted = progress.IsCompleted,
            LastPracticedAt = progress.LastPracticedAt
        };
    }

    public static ArticleSentenceDto ToDto(this ArticleSentence sentence)
    {
        return new ArticleSentenceDto
        {
            Id = sentence.Id,
            OrderIndex = sentence.OrderIndex,
            ParagraphIndex = sentence.ParagraphIndex,
            EnglishText = sentence.EnglishText,
            VietnameseText = sentence.VietnameseText,
            AudioUrl = sentence.AudioUrl,
            Vocabularies = sentence.Vocabularies != null
                ? sentence.Vocabularies.Select(v => v.ToDto()).ToList()
                : [],
            GrammarHints = sentence.GrammarHints
        };
    }

    public static ArticleSummaryDto ToSummaryDto(this Article article, string? userId = null)
    {
        var dto = new ArticleSummaryDto();
        PopulateSummaryFields(dto, article, userId);
        return dto;
    }

    public static ArticleDetailDto ToDetailDto(this Article article, UserArticleProgressDto? userProgress = null)
    {
        var orderedSentences = article.Sentences
            .OrderBy(s => s.OrderIndex)
            .ToList();

        var dto = new ArticleDetailDto
        {
            FullEnglishText = article.FullEnglishText,
            FullVietnameseText = article.FullVietnameseText,
            Sentences = orderedSentences
                .Select(s => s.ToDto())
                .ToList(),
            Vocabularies = orderedSentences
                .SelectMany(s => s.Vocabularies)
                .DistinctBy(v => v.Id)
                .Select(v => v.ToDto())
                .ToList()
        };

        PopulateSummaryFields(dto, article, userId: null);
        dto.UserProgress = userProgress;
        return dto;
    }

    private static void PopulateSummaryFields(ArticleSummaryDto target, Article article, string? userId)
    {
        target.Id = article.Id;
        target.TopicId = article.TopicId;
        target.TopicName = article.Topic?.Name ?? string.Empty;
        target.Type = article.Type;
        target.Level = article.Level;
        target.Slug = article.Slug;
        target.TitleEn = article.TitleEn;
        target.TitleVi = article.TitleVi;
        target.PromptHtml = article.PromptHtml;
        target.Summary = article.Summary;
        target.WordCount = article.WordCount;
        target.ReadTimeMinutes = article.ReadTimeMinutes;
        target.TotalSentences = article.TotalSentences;
        target.TotalVocabularies = article.TotalVocabularies;
        target.AudioUrl = article.AudioUrl;
        target.IsPublished = article.IsPublished;
        target.UserProgress = userId != null
            ? article.UserProgresses.FirstOrDefault(p => p.UserId == userId)?.ToDto()
            : null;
        target.CreatedAt = article.CreatedAt;
    }

    public static ArticleSubmissionDto ToDto(this ArticleSubmission s)
    {
        return new ArticleSubmissionDto
        {
            Id = s.Id,
            ArticleId = s.ArticleId,
            ArticleTitle = s.Article?.TitleEn ?? "Bài luyện viết",
            ArticleType = s.Article?.Type ?? ArticleType.Essay,
            TopicName = s.Article?.Topic?.Name,
            UserContent = s.UserContent,
            Score = s.Score,
            WordCount = CountWords(s.UserContent),
            Feedback = s.Feedback,
            FinalText = s.FinalText,
            FinalTextVietnamese = s.FinalTextVietnamese,
            CreatedAt = s.CreatedAt
        };
    }

    public static int CountWords(string? content)
    {
        if (string.IsNullOrWhiteSpace(content)) return 0;
        return content.Trim().Split([' ', '\r', '\n', '\t'], StringSplitOptions.RemoveEmptyEntries).Length;
    }
}

