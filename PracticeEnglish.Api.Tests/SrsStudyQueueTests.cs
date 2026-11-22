using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Decks;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Services;
using PracticeEnglish.Api.Tests.Infrastructure;
using Xunit;

namespace PracticeEnglish.Api.Tests;

[Collection(IntegrationTestCollection.Name)]
public class SrsStudyQueueTests(ApiIntegrationFixture fixture)
{
    private sealed record SeededStudyDeck(
        Guid DeckId,
        Guid DueOlderId,
        Guid DueNewerId,
        Guid NewWithoutProgressId,
        Guid NewWithProgressId,
        Guid LearningFutureId,
        Guid ReviewNullNextReviewId,
        Guid MasteredFutureId);

    private async Task<SeededStudyDeck> SeedDeckAsync(string userId, string otherUserId)
    {
        using var setup = fixture.Services.CreateScope();
        var db = setup.ServiceProvider.GetRequiredService<AppDbContext>();

        var now = DateTime.UtcNow;
        var deck = new Deck
        {
            Id = Guid.NewGuid(),
            CreatedByUserId = userId,
            Title = $"SRS Queue Test {Guid.NewGuid():N}",
            IsSystem = false,
            IsPublic = false
        };
        db.Decks.Add(deck);

        Vocabulary CreateVocab(string suffix) => new()
        {
            Id = Guid.NewGuid(),
            Word = $"word_{suffix}_{Guid.NewGuid():N}"[..24],
            VietnameseMeaning = $"nghĩa {suffix}"
        };

        var vDueOlder = CreateVocab("due_old");
        var vDueNewer = CreateVocab("due_new");
        var vNewNoProg = CreateVocab("new_null");
        var vNewWithProg = CreateVocab("new_prog");
        var vLearningFuture = CreateVocab("learn");
        var vReviewNull = CreateVocab("rev_null");
        var vMastered = CreateVocab("mastered");

        var orderedVocabs = new[]
        {
            vMastered,
            vReviewNull,
            vLearningFuture,
            vNewWithProg,
            vNewNoProg,
            vDueNewer,
            vDueOlder
        };

        db.Vocabularies.AddRange(orderedVocabs);
        for (var i = 0; i < orderedVocabs.Length; i++)
        {
            db.DeckVocabularies.Add(new DeckVocabulary
            {
                DeckId = deck.Id,
                VocabularyId = orderedVocabs[i].Id,
                OrderIndex = i
            });
        }

        db.UserVocabProgresses.AddRange(
            new UserVocabProgress
            {
                UserId = userId,
                VocabularyId = vDueOlder.Id,
                State = SrsState.Review,
                Repetition = 2,
                IntervalDays = 3,
                NextReviewAt = now.AddHours(-5)
            },
            new UserVocabProgress
            {
                UserId = userId,
                VocabularyId = vDueNewer.Id,
                State = SrsState.Learning,
                Repetition = 1,
                IntervalDays = 1,
                NextReviewAt = now.AddMinutes(-10)
            },
            new UserVocabProgress
            {
                UserId = userId,
                VocabularyId = vNewWithProg.Id,
                State = SrsState.New,
                Repetition = 0,
                IntervalDays = 0,
                NextReviewAt = now.AddDays(-1)
            },
            new UserVocabProgress
            {
                UserId = userId,
                VocabularyId = vLearningFuture.Id,
                State = SrsState.Learning,
                Repetition = 1,
                IntervalDays = 1,
                NextReviewAt = now.AddDays(2)
            },
            new UserVocabProgress
            {
                UserId = userId,
                VocabularyId = vReviewNull.Id,
                State = SrsState.Review,
                Repetition = 2,
                IntervalDays = 6,
                NextReviewAt = null
            },
            new UserVocabProgress
            {
                UserId = userId,
                VocabularyId = vMastered.Id,
                State = SrsState.Mastered,
                Repetition = 6,
                IntervalDays = 30,
                NextReviewAt = now.AddDays(30)
            },
            // Tiến trình của user khác trên thẻ vNewNoProg để kiểm chứng LEFT JOIN cô lập đúng theo userId
            new UserVocabProgress
            {
                UserId = otherUserId,
                VocabularyId = vNewNoProg.Id,
                State = SrsState.Review,
                Repetition = 3,
                IntervalDays = 10,
                NextReviewAt = now.AddHours(-24)
            });

        await db.SaveChangesAsync();

        return new SeededStudyDeck(
            deck.Id,
            vDueOlder.Id,
            vDueNewer.Id,
            vNewNoProg.Id,
            vNewWithProg.Id,
            vLearningFuture.Id,
            vReviewNull.Id,
            vMastered.Id);
    }

    [Fact]
    public async Task GetStudyQueueAsync_StandardFilter_PrioritizesDueThenNewThenLearning()
    {
        var (user, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);
        var (otherUser, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);
        var seeded = await SeedDeckAsync(user.Id, otherUser.Id);

        using var scope = fixture.Services.CreateScope();
        var srsService = scope.ServiceProvider.GetRequiredService<ISrsStudyService>();

        var cards = await srsService.GetStudyQueueAsync(
            seeded.DeckId, user.Id, StudyQueueFilter.Standard, limit: 20);

        // Thứ tự chuẩn: Due (theo NextReviewAt) -> New (theo OrderIndex) -> Learning/Review fallback (NextReviewAt non-null trước null)
        cards.Select(c => c.Vocabulary.Id).Should().Equal(
            seeded.DueOlderId,
            seeded.DueNewerId,
            seeded.NewWithProgressId,
            seeded.NewWithoutProgressId,
            seeded.LearningFutureId,
            seeded.ReviewNullNextReviewId);

        var newNoProgCard = cards.Single(c => c.Vocabulary.Id == seeded.NewWithoutProgressId);
        newNoProgCard.Progress.State.Should().Be(SrsState.New);
        newNoProgCard.IsDue.Should().BeFalse();

        cards.Where(c => c.IsDue).Select(c => c.Vocabulary.Id).Should().Equal(
            seeded.DueOlderId,
            seeded.DueNewerId);
    }

    [Fact]
    public async Task GetStudyQueueAsync_AllFilters_TranslateAndReturnExpectedCards()
    {
        var (user, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);
        var (otherUser, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);
        var seeded = await SeedDeckAsync(user.Id, otherUser.Id);

        using var scope = fixture.Services.CreateScope();
        var srsService = scope.ServiceProvider.GetRequiredService<ISrsStudyService>();

        var dueCards = await srsService.GetStudyQueueAsync(
            seeded.DeckId, user.Id, StudyQueueFilter.Due, limit: 20);
        dueCards.Select(c => c.Vocabulary.Id).Should().Equal(
            seeded.DueOlderId,
            seeded.DueNewerId);

        var newCards = await srsService.GetStudyQueueAsync(
            seeded.DeckId, user.Id, StudyQueueFilter.New, limit: 20);
        newCards.Select(c => c.Vocabulary.Id).Should().Equal(
            seeded.NewWithProgressId,
            seeded.NewWithoutProgressId);

        var learnedCards = await srsService.GetStudyQueueAsync(
            seeded.DeckId, user.Id, StudyQueueFilter.Learned, limit: 20);
        learnedCards.Select(c => c.Vocabulary.Id).Should().Equal(
            seeded.DueOlderId,
            seeded.DueNewerId,
            seeded.LearningFutureId,
            seeded.MasteredFutureId,
            seeded.ReviewNullNextReviewId);

        var allCards = await srsService.GetStudyQueueAsync(
            seeded.DeckId, user.Id, StudyQueueFilter.All, limit: 20);
        allCards.Select(c => c.Vocabulary.Id).Should().Equal(
            seeded.MasteredFutureId,
            seeded.ReviewNullNextReviewId,
            seeded.LearningFutureId,
            seeded.NewWithProgressId,
            seeded.NewWithoutProgressId,
            seeded.DueNewerId,
            seeded.DueOlderId);
    }

    [Fact]
    public async Task GetStudyQueueAsync_RespectsLimitAndNonPositiveLimit()
    {
        var (user, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);
        var (otherUser, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);
        var seeded = await SeedDeckAsync(user.Id, otherUser.Id);

        using var scope = fixture.Services.CreateScope();
        var srsService = scope.ServiceProvider.GetRequiredService<ISrsStudyService>();

        var limitedCards = await srsService.GetStudyQueueAsync(
            seeded.DeckId, user.Id, StudyQueueFilter.Standard, limit: 3);
        limitedCards.Select(c => c.Vocabulary.Id).Should().Equal(
            seeded.DueOlderId,
            seeded.DueNewerId,
            seeded.NewWithProgressId);

        var zeroLimitCards = await srsService.GetStudyQueueAsync(
            seeded.DeckId, user.Id, StudyQueueFilter.Standard, limit: 0);
        zeroLimitCards.Should().BeEmpty();

        var negativeLimitCards = await srsService.GetStudyQueueAsync(
            seeded.DeckId, user.Id, StudyQueueFilter.All, limit: -5);
        negativeLimitCards.Should().BeEmpty();
    }

    [Fact]
    public async Task GetStudyQueueAsync_StandardFilter_CapsNewCardsAtMaxPerSession()
    {
        var (user, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);
        var deckId = Guid.NewGuid();
        var vocabIds = new List<Guid>();

        using (var setup = fixture.Services.CreateScope())
        {
            var db = setup.ServiceProvider.GetRequiredService<AppDbContext>();
            db.Decks.Add(new Deck
            {
                Id = deckId,
                CreatedByUserId = user.Id,
                Title = $"Cap New Cards Deck {Guid.NewGuid():N}",
                IsSystem = false,
                IsPublic = false
            });

            for (var i = 0; i < SrsStudyService.MaxNewCardsPerStandardSession + 3; i++)
            {
                var vocab = new Vocabulary
                {
                    Id = Guid.NewGuid(),
                    Word = $"newcap_{i}_{Guid.NewGuid():N}"[..24],
                    VietnameseMeaning = $"nghĩa {i}"
                };
                vocabIds.Add(vocab.Id);
                db.Vocabularies.Add(vocab);
                db.DeckVocabularies.Add(new DeckVocabulary
                {
                    DeckId = deckId,
                    VocabularyId = vocab.Id,
                    OrderIndex = i
                });
            }

            await db.SaveChangesAsync();
        }

        using var scope = fixture.Services.CreateScope();
        var srsService = scope.ServiceProvider.GetRequiredService<ISrsStudyService>();

        var cards = await srsService.GetStudyQueueAsync(
            deckId, user.Id, StudyQueueFilter.Standard, limit: 20);

        cards.Should().HaveCount(SrsStudyService.MaxNewCardsPerStandardSession);
        cards.Select(c => c.Vocabulary.Id).Should().Equal(
            vocabIds.Take(SrsStudyService.MaxNewCardsPerStandardSession));
    }

    [Fact]
    public async Task GetStudyQueueAsync_GuestOnPublicSystemDeck_ReturnsNewCardsWithoutLeakingProgress()
    {
        var (otherUser, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);
        var deckId = Guid.NewGuid();
        var vocabId = Guid.NewGuid();

        using (var setup = fixture.Services.CreateScope())
        {
            var db = setup.ServiceProvider.GetRequiredService<AppDbContext>();
            db.Decks.Add(new Deck
            {
                Id = deckId,
                Title = $"Public System Deck {Guid.NewGuid():N}",
                IsSystem = true,
                IsPublic = true
            });
            db.Vocabularies.Add(new Vocabulary
            {
                Id = vocabId,
                Word = $"guest_{Guid.NewGuid():N}"[..24],
                VietnameseMeaning = "nghĩa khách"
            });
            db.DeckVocabularies.Add(new DeckVocabulary
            {
                DeckId = deckId,
                VocabularyId = vocabId,
                OrderIndex = 0
            });
            db.UserVocabProgresses.Add(new UserVocabProgress
            {
                UserId = otherUser.Id,
                VocabularyId = vocabId,
                State = SrsState.Mastered,
                Repetition = 6,
                IntervalDays = 30,
                NextReviewAt = DateTime.UtcNow.AddDays(30)
            });

            await db.SaveChangesAsync();
        }

        using var scope = fixture.Services.CreateScope();
        var srsService = scope.ServiceProvider.GetRequiredService<ISrsStudyService>();

        var cards = await srsService.GetStudyQueueAsync(
            deckId, userId: string.Empty, StudyQueueFilter.Standard, limit: 10);

        cards.Should().ContainSingle();
        cards[0].Vocabulary.Id.Should().Be(vocabId);
        cards[0].Progress.State.Should().Be(SrsState.New);
        cards[0].IsDue.Should().BeFalse();
    }

    [Fact]
    public async Task RecordRatingAndStreakStats_UseConsistentTimezoneOffset()
    {
        var (user, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);
        var vocabId = Guid.NewGuid();

        using (var setup = fixture.Services.CreateScope())
        {
            var db = setup.ServiceProvider.GetRequiredService<AppDbContext>();
            db.Vocabularies.Add(new Vocabulary
            {
                Id = vocabId,
                Word = $"tz_{Guid.NewGuid():N}"[..24],
                VietnameseMeaning = "nghĩa múi giờ"
            });
            await db.SaveChangesAsync();
        }

        const int utcPlus7 = 420;
        var expectedLocalDate = DateOnly.FromDateTime(DateTime.UtcNow + TimeSpan.FromMinutes(utcPlus7));

        using (var scope = fixture.Services.CreateScope())
        {
            var srsService = scope.ServiceProvider.GetRequiredService<ISrsStudyService>();

            await srsService.RecordRatingAsync(user.Id, new RecordStudyRatingDto
            {
                VocabularyId = vocabId,
                Rating = 3,
                TimezoneOffsetMinutes = utcPlus7
            });

            var streak = await srsService.GetStreakStatsAsync(user.Id, utcPlus7);
            streak.TodayReviews.Should().Be(1);
            streak.CurrentStreak.Should().Be(1);
            streak.LongestStreak.Should().Be(1);
            streak.ActivityMap.Should().ContainKey(expectedLocalDate.ToString("yyyy-MM-dd"));
        }

        using var verify = fixture.Services.CreateScope();
        var verifyDb = verify.ServiceProvider.GetRequiredService<AppDbContext>();
        var stat = await verifyDb.UserDailyStudyStats
            .SingleAsync(s => s.UserId == user.Id);
        stat.StudyDate.Should().Be(expectedLocalDate);
        stat.ReviewCount.Should().Be(1);
    }

    [Fact]
    public async Task GetDecksAsync_DefaultParams_ReturnsAlphabeticalAscendingOrder()
    {
        var (user, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);
        var prefix = $"SortTest_{Guid.NewGuid():N}_";

        using (var setup = fixture.Services.CreateScope())
        {
            var db = setup.ServiceProvider.GetRequiredService<AppDbContext>();
            db.Decks.AddRange(
                new Deck { Id = Guid.NewGuid(), CreatedByUserId = user.Id, Title = $"{prefix}Zebra", IsSystem = false },
                new Deck { Id = Guid.NewGuid(), CreatedByUserId = user.Id, Title = $"{prefix}Apple", IsSystem = false },
                new Deck { Id = Guid.NewGuid(), CreatedByUserId = user.Id, Title = $"{prefix}Banana", IsSystem = false },
                new Deck { Id = Guid.NewGuid(), CreatedByUserId = user.Id, Title = $"{prefix}Apricot", IsSystem = false });
            await db.SaveChangesAsync();
        }

        using var scope = fixture.Services.CreateScope();
        var deckService = scope.ServiceProvider.GetRequiredService<IDeckService>();

        var result = await deckService.GetDecksAsync(
            user.Id,
            new DeckParams { IsSystem = false, SearchTerm = prefix });

        result.Items.Select(d => d.Title).Should().Equal(
            $"{prefix}Apple",
            $"{prefix}Apricot",
            $"{prefix}Banana",
            $"{prefix}Zebra");
    }
}
