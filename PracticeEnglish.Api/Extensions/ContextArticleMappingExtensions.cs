using PracticeEnglish.Api.DTOs.ContextArticles;
using PracticeEnglish.Api.DTOs.Vocabularies;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Extensions;

public static class ContextArticleMappingExtensions
{
    public static ContextSentenceDto ToDto(this ContextSentence sentence) => new()
    {
        Id = sentence.Id,
        ParagraphIndex = sentence.ParagraphIndex,
        OrderIndex = sentence.OrderIndex,
        EnglishText = sentence.EnglishText,
        VietnameseText = sentence.VietnameseText,
        AudioUrl = sentence.AudioUrl
    };

    public static ContextSentence ToEntity(this CreateContextSentenceDto dto, Guid? articleId = null) => new()
    {
        Id = Guid.NewGuid(),
        ArticleId = articleId ?? Guid.Empty,
        ParagraphIndex = dto.ParagraphIndex,
        OrderIndex = dto.OrderIndex,
        EnglishText = dto.EnglishText,
        VietnameseText = dto.VietnameseText,
        AudioUrl = dto.AudioUrl
    };

    public static ContextArticle ToEntity(this CreateContextArticleDto req, string slug) => new()
    {
        Id = Guid.NewGuid(),
        TopicId = req.TopicId,
        Slug = slug,
        TitleEn = req.TitleEn,
        TitleVi = req.TitleVi,
        Level = req.Level,
        ReadTimeMinutes = req.ReadTimeMinutes,
        WordCount = req.WordCount,
        Summary = req.Summary,
        VocabularyIds = req.VocabularyIds,
        IsPublished = req.IsPublished,
        CreatedAt = DateTime.UtcNow,
        Sentences = req.Sentences.Select(s => s.ToEntity()).ToList()
    };

    public static void ApplyUpdate(this ContextArticle article, UpdateContextArticleDto req, string slug)
    {
        article.TopicId = req.TopicId;
        article.Slug = slug;
        article.TitleEn = req.TitleEn;
        article.TitleVi = req.TitleVi;
        article.Level = req.Level;
        article.ReadTimeMinutes = req.ReadTimeMinutes;
        article.WordCount = req.WordCount;
        article.Summary = req.Summary;
        article.VocabularyIds = req.VocabularyIds;
        article.IsPublished = req.IsPublished;
    }

    public static ContextArticleSummaryDto ToSummaryDto(this ContextArticle article) => new()
    {
        Id = article.Id,
        TopicId = article.TopicId,
        TopicName = article.Topic?.Name ?? string.Empty,
        TopicSlug = article.Topic?.Slug ?? string.Empty,
        Slug = article.Slug,
        TitleEn = article.TitleEn,
        TitleVi = article.TitleVi,
        Level = article.Level,
        ReadTimeMinutes = article.ReadTimeMinutes,
        WordCount = article.WordCount,
        Summary = article.Summary,
        TotalSentences = article.Sentences?.Count ?? 0,
        TotalVocabularies = article.VocabularyIds?.Count ?? 0,
        IsPublished = article.IsPublished,
        CreatedAt = article.CreatedAt
    };

    public static ContextArticleDetailDto ToDetailDto(
        this ContextArticle article,
        List<VocabularyDto>? resolvedVocabularies = null) => new()
    {
        Id = article.Id,
        TopicId = article.TopicId,
        TopicName = article.Topic?.Name ?? string.Empty,
        TopicSlug = article.Topic?.Slug ?? string.Empty,
        Slug = article.Slug,
        TitleEn = article.TitleEn,
        TitleVi = article.TitleVi,
        Level = article.Level,
        ReadTimeMinutes = article.ReadTimeMinutes,
        WordCount = article.WordCount,
        Summary = article.Summary,
        TotalSentences = article.Sentences?.Count ?? 0,
        TotalVocabularies = article.VocabularyIds?.Count ?? 0,
        IsPublished = article.IsPublished,
        CreatedAt = article.CreatedAt,
        VocabularyIds = article.VocabularyIds ?? [],
        Sentences = article.Sentences?
            .OrderBy(s => s.ParagraphIndex)
            .ThenBy(s => s.OrderIndex)
            .Select(s => s.ToDto())
            .ToList() ?? [],
        Vocabularies = resolvedVocabularies ?? []
    };
}
