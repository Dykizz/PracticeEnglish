using PracticeEnglish.Api.DTOs.Decks;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Extensions;

public static class DeckMappingExtensions
{
    public static DeckSummaryDto ToSummaryDto(this Deck deck, DeckCountsDto? counts = null, int? learnerCount = null) => new()
    {
        Id = deck.Id,
        Title = deck.Title,
        Description = deck.Description,
        Category = deck.Category,
        Color = deck.Color,
        IsSystem = deck.IsSystem,
        IsPublic = deck.IsPublic,
        LearnerCount = learnerCount ?? deck.LearnerCount,
        CreatedByUserId = deck.CreatedByUserId,
        CreatedAt = deck.CreatedAt,
        Counts = counts ?? new DeckCountsDto()
    };

    public static DeckDetailDto ToDetailDto(this Deck deck, List<DeckWordDto> words, int? learnerCount = null) => new()
    {
        Id = deck.Id,
        Title = deck.Title,
        Description = deck.Description,
        Category = deck.Category,
        Color = deck.Color,
        IsSystem = deck.IsSystem,
        IsPublic = deck.IsPublic,
        LearnerCount = learnerCount ?? deck.LearnerCount,
        CreatedByUserId = deck.CreatedByUserId,
        CreatedAt = deck.CreatedAt,
        Words = words
    };

    public static Deck ToEntity(this CreateDeckDto dto, string? userId = null, bool isSystem = false) => new()
    {
        Id = Guid.NewGuid(),
        Title = dto.Title,
        Description = dto.Description,
        Category = dto.Category,
        Color = dto.Color,
        IsSystem = isSystem,
        IsPublic = isSystem && dto.IsPublic,
        CreatedByUserId = isSystem ? null : userId,
        LearnerCount = 0,
        CreatedAt = DateTime.UtcNow
    };

    public static void ApplyUpdate(this Deck deck, UpdateDeckDto dto, bool isAdmin = false)
    {
        deck.Title = dto.Title;
        deck.Description = dto.Description;
        deck.Category = dto.Category;
        deck.Color = dto.Color;
        if (deck.IsSystem && isAdmin)
        {
            deck.IsPublic = dto.IsPublic;
        }
    }

    public static UserVocabProgressDto ToDto(this UserVocabProgress progress) => new()
    {
        Id = progress.Id,
        VocabularyId = progress.VocabularyId,
        State = progress.State,
        Repetition = progress.Repetition,
        IntervalDays = progress.IntervalDays,
        EaseFactor = progress.EaseFactor,
        NextReviewAt = progress.NextReviewAt,
        LastReviewedAt = progress.LastReviewedAt,
        AgainCount = progress.AgainCount
    };

    public static DeckWordDto ToWordDto(this DeckVocabulary dv, UserVocabProgress? progress = null, DateTime? now = null)
    {
        var v = dv.Vocabulary;
        return new DeckWordDto
        {
            Id = v.Id,
            Word = v.Word,
            Phonetic = v.Phonetic,
            PartOfSpeech = v.PartOfSpeech,
            CefrLevel = v.CefrLevel,
            VietnameseMeaning = v.VietnameseMeaning,
            EnglishDefinition = v.EnglishDefinition,
            Example = v.Example,
            ExampleVi = v.ExampleVi,
            Collocations = v.Collocations,
            Mnemonic = v.Mnemonic,
            ExampleAudioUrl = v.ExampleAudioUrl,
            CreatedAt = v.CreatedAt,
            OrderIndex = dv.OrderIndex,
            State = progress?.State ?? SrsState.New,
            Repetition = progress?.Repetition ?? 0,
            IntervalDays = progress?.IntervalDays ?? 0,
            EaseFactor = progress?.EaseFactor ?? 2.5,
            NextReviewAt = progress?.NextReviewAt,
            LastReviewedAt = progress?.LastReviewedAt,
            IsDue = progress?.NextReviewAt != null && now.HasValue && progress.NextReviewAt <= now.Value
        };
    }
}

