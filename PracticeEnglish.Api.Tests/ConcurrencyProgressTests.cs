using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Decks;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Tests.Infrastructure;
using Xunit;

namespace PracticeEnglish.Api.Tests;

[Collection(IntegrationTestCollection.Name)]
public class ConcurrencyProgressTests(ApiIntegrationFixture fixture)
{
    [Fact]
    public async Task ConcurrentArticleProgressUpdates_DoNotThrowDuplicateKey()
    {
        var (user, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);
        Guid articleId;

        using (var setup = fixture.Services.CreateScope())
        {
            var db = setup.ServiceProvider.GetRequiredService<AppDbContext>();
            var topic = new Topic { Id = Guid.NewGuid(), Name = "Test Topic", Slug = $"topic-{Guid.NewGuid():N}" };
            var article = new Article
            {
                Id = Guid.NewGuid(),
                TopicId = topic.Id,
                TitleEn = "Concurrent Article",
                Slug = $"article-{Guid.NewGuid():N}",
                FullEnglishText = "Hello world.",
                FullVietnameseText = "Xin chào.",
                TotalSentences = 5,
                IsPublished = true
            };
            db.Topics.Add(topic);
            db.Articles.Add(article);
            await db.SaveChangesAsync();
            articleId = article.Id;
        }

        var tasks = Enumerable.Range(0, 4).Select(async _ =>
        {
            using var scope = fixture.Services.CreateScope();
            var articleService = scope.ServiceProvider.GetRequiredService<IArticleService>();
            await articleService.UpdateSentenceProgressAsync(user.Id, articleId, 1);
        });

        await Task.WhenAll(tasks);

        using var verify = fixture.Services.CreateScope();
        var verifyDb = verify.ServiceProvider.GetRequiredService<AppDbContext>();
        var count = await verifyDb.UserArticleProgresses
            .CountAsync(p => p.UserId == user.Id && p.ArticleId == articleId);
        count.Should().Be(1);
    }

    [Fact]
    public async Task ConcurrentPictureProgressUpdates_DoNotThrowDuplicateKey()
    {
        var (user, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);
        Guid setId;

        using (var setup = fixture.Services.CreateScope())
        {
            var db = setup.ServiceProvider.GetRequiredService<AppDbContext>();
            var set = new PicturePracticeSet
            {
                Id = Guid.NewGuid(),
                Title = "Concurrent Picture Set",
                TotalQuestions = 5
            };
            db.PicturePracticeSets.Add(set);
            await db.SaveChangesAsync();
            setId = set.Id;
        }

        var tasks = Enumerable.Range(0, 4).Select(async _ =>
        {
            using var scope = fixture.Services.CreateScope();
            var picService = scope.ServiceProvider.GetRequiredService<IPicturePracticeService>();
            await picService.UpdateSentenceProgressAsync(user.Id, setId, 1);
        });

        await Task.WhenAll(tasks);

        using var verify = fixture.Services.CreateScope();
        var verifyDb = verify.ServiceProvider.GetRequiredService<AppDbContext>();
        var count = await verifyDb.UserPictureSetProgresses
            .CountAsync(p => p.UserId == user.Id && p.PracticeSetId == setId);
        count.Should().Be(1);
    }

    [Fact]
    public async Task ConcurrentVocabStateUpdates_DoNotThrowDuplicateKey()
    {
        var (user, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);
        Guid vocabId;

        using (var setup = fixture.Services.CreateScope())
        {
            var db = setup.ServiceProvider.GetRequiredService<AppDbContext>();
            var vocab = new Vocabulary
            {
                Id = Guid.NewGuid(),
                Word = $"word_{Guid.NewGuid():N}"[..16],
                VietnameseMeaning = "nghĩa test"
            };
            db.Vocabularies.Add(vocab);
            await db.SaveChangesAsync();
            vocabId = vocab.Id;
        }

        var tasks = Enumerable.Range(0, 4).Select(async _ =>
        {
            using var scope = fixture.Services.CreateScope();
            var srsService = scope.ServiceProvider.GetRequiredService<ISrsStudyService>();
            await srsService.UpdateWordStateAsync(
                user.Id,
                vocabId,
                new UpdateWordProgressStateDto { State = SrsState.Mastered });
        });

        await Task.WhenAll(tasks);

        using var verify = fixture.Services.CreateScope();
        var verifyDb = verify.ServiceProvider.GetRequiredService<AppDbContext>();
        var count = await verifyDb.UserVocabProgresses
            .CountAsync(p => p.UserId == user.Id && p.VocabularyId == vocabId);
        count.Should().Be(1);
    }
}
