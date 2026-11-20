using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Toeic;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Tests.Infrastructure;
using Xunit;

namespace PracticeEnglish.Api.Tests;

[Collection(IntegrationTestCollection.Name)]
public class ToeicScoringTests(ApiIntegrationFixture fixture)
{
    [Fact]
    public async Task SubmitExamAsync_ComputesRawAndScaledScores_AndPersistsSubmission()
    {
        var (user, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);
        Guid examId;

        using (var setup = fixture.Services.CreateScope())
        {
            var db = setup.ServiceProvider.GetRequiredService<AppDbContext>();
            var exam = new ToeicExam
            {
                Id = Guid.NewGuid(),
                Title = "Mini TOEIC Test",
                Slug = $"mini-toeic-{Guid.NewGuid():N}",
                Description = "Test",
                Source = ToeicExamSource.ETS,
                Year = 2024,
                IsPublished = true,
                DurationMinutes = 120,
                TotalQuestions = 2
            };

            var p1Group = new ToeicQuestionGroup
            {
                Id = Guid.NewGuid(),
                ExamId = exam.Id,
                GroupCode = "G1",
                PartNumber = 1,
                OrderIndex = 1,
                Questions =
                [
                    new ToeicQuestion
                    {
                        Id = Guid.NewGuid(),
                        ExamId = exam.Id,
                        PartNumber = 1,
                        QuestionNumber = 1,
                        PromptEn = "Q1",
                        CorrectChoice = ToeicOptionChoice.A
                    }
                ]
            };

            var p5Group = new ToeicQuestionGroup
            {
                Id = Guid.NewGuid(),
                ExamId = exam.Id,
                GroupCode = "G2",
                PartNumber = 5,
                OrderIndex = 2,
                Questions =
                [
                    new ToeicQuestion
                    {
                        Id = Guid.NewGuid(),
                        ExamId = exam.Id,
                        PartNumber = 5,
                        QuestionNumber = 101,
                        PromptEn = "Q101",
                        CorrectChoice = ToeicOptionChoice.C
                    }
                ]
            };

            db.ToeicExams.Add(exam);
            db.ToeicQuestionGroups.AddRange(p1Group, p5Group);
            await db.SaveChangesAsync();
            examId = exam.Id;
        }

        using var scope = fixture.Services.CreateScope();
        var toeicService = scope.ServiceProvider.GetRequiredService<IToeicExamService>();

        var review = await toeicService.SubmitExamAsync(
            examId.ToString(),
            user.Id,
            new SubmitToeicExamRequest
            {
                Mode = ToeicExamMode.Full,
                SelectedParts = [1, 5],
                DurationSpentSeconds = 60,
                Answers = new Dictionary<int, ToeicOptionChoice?>
                {
                    [1] = ToeicOptionChoice.A,   // Đúng
                    [101] = ToeicOptionChoice.B  // Sai
                }
            });

        review.Submission.CorrectCount.Should().Be(1);
        review.Submission.TotalQuestions.Should().Be(2);
        review.Submission.ListeningRaw.Should().Be(1);
        review.Submission.ReadingRaw.Should().Be(0);
        review.Submission.TotalScore.Should().BeGreaterThan(0);

        using var verify = fixture.Services.CreateScope();
        var verifyDb = verify.ServiceProvider.GetRequiredService<AppDbContext>();
        var saved = await verifyDb.ToeicExamSubmissions
            .AnyAsync(s => s.ExamId == examId && s.UserId == user.Id);
        saved.Should().BeTrue();
    }
}
