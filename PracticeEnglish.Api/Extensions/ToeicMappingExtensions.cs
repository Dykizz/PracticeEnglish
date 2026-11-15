using PracticeEnglish.Api.DTOs.Toeic;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Extensions;

public static class ToeicMappingExtensions
{
    public static ToeicCatalogDto ToCatalogDto(
        this ToeicExam exam,
        int? userHighestScore,
        bool hasActiveSession,
        int dictationCompletedCount = 0,
        DateTime? dictationLastPracticedAt = null) => new()
        {
            Id = exam.Id,
            Slug = exam.Slug,
            Title = exam.Title,
            Description = exam.Description,
            Source = exam.Source,
            Year = exam.Year,
            DurationMinutes = exam.DurationMinutes,
            TotalQuestions = exam.TotalQuestions,
            ParticipantsCount = exam.ParticipantsCount,
            AvailableParts = exam.AvailableParts,
            IsPublished = exam.IsPublished,
            UserHighestScore = userHighestScore,
            HasActiveSession = hasActiveSession,
            TotalDictationSentences = exam.TotalDictationSentences,
            DictationCompletedCount = dictationCompletedCount,
            DictationLastPracticedAt = dictationLastPracticedAt
        };

    public static ToeicDictationProgressDto ToDictationDto(
        this UserToeicDictationProgress progress) => new()
        {
            ExamId = progress.ExamId,
            CompletedSentenceIds = progress.CompletedSentenceIds,
            CompletedCount = progress.CompletedCount,
            LastPartNumber = progress.LastPartNumber,
            LastSentenceId = progress.LastSentenceId,
            LastPracticedAt = progress.LastPracticedAt
        };

    public static ToeicExamDetailDto ToDetailDto(
        this ToeicExam exam,
        IEnumerable<ToeicQuestionGroup> groups,
        bool includeSolutions,
        bool isStructureLocked = false) => new()
        {
            Id = exam.Id,
            Slug = exam.Slug,
            Title = exam.Title,
            Description = exam.Description,
            Source = exam.Source,
            Year = exam.Year,
            DurationMinutes = exam.DurationMinutes,
            TotalQuestions = exam.TotalQuestions,
            AudioUrl = exam.AudioUrl,
            IsPublished = exam.IsPublished,
            IsStructureLocked = isStructureLocked,
            AvailableParts = exam.AvailableParts,
            Groups = groups.Select(g => g.ToDto(includeSolutions)).ToList()
        };

    public static ToeicSessionStateDto ToDto(this ToeicExamSession session) => new()
    {
        Id = session.Id,
        ExamId = session.ExamId,
        Mode = session.Mode,
        SelectedParts = session.SelectedParts,
        CurrentQuestionNumber = session.CurrentQuestionNumber,
        RemainingTimeSeconds = session.RemainingTimeSeconds,
        ElapsedTimeSeconds = session.ElapsedTimeSeconds,
        TotalDurationSeconds = session.TotalDurationSeconds,
        Answers = session.Answers.ToDictionary(a => a.QuestionNumber, a => a.SelectedChoice),
        Flags = session.Answers.Where(a => a.IsFlagged).Select(a => a.QuestionNumber).ToList(),
        PartTimeSpentSeconds = session.PartTimeSpent.ToDictionary(p => p.PartNumber, p => p.TimeSpentSeconds),
        StartedAt = session.StartedAt,
        LastActiveAt = session.LastActiveAt,
        IsSubmitted = session.IsSubmitted
    };

    private static ToeicTranscriptSentenceDto ToSentenceDto(this ToeicSentenceData s) => new()
    {
        Id = s.Id,
        OrderIndex = s.Index,
        Speaker = s.Speaker,
        EnglishText = s.EnglishText,
        VietnameseText = s.VietnameseText,
        StartSeconds = s.AudioStartSeconds,
        EndSeconds = s.AudioEndSeconds
    };

    public static ToeicExamGroupDto ToDto(
        this ToeicQuestionGroup group,
        bool includeSolutions,
        Dictionary<int, ToeicSubmittedAnswerData>? answerLookup = null) => new()
        {
            Id = group.Id,
            GroupCode = group.GroupCode,
            PartNumber = group.PartNumber,
            OrderIndex = group.OrderIndex,
            AudioUrl = group.AudioUrl,
            ImageUrl = group.ImageUrl,
            ImageAlt = group.ImageAlt,
            PassageText = group.PassageText,
            Documents = group.Passages.Select(p => new ToeicExamDocumentDto
            {
                Id = p.Id,
                PassageIndex = p.PassageIndex,
                Title = p.Title,
                Content = p.Content,
                ContentHtmlEn = p.HtmlContent,
                ContentHtmlVi = includeSolutions ? p.HtmlContentVi : null,
                ImageUrl = p.ImageUrl,
                ImageAlt = p.ImageAlt,
                EvidenceRegions = includeSolutions ? p.EvidenceRegions : [],
                Sentences = includeSolutions ? p.BilingualSentences.Select(s => s.ToSentenceDto()).ToList() : []
            }).ToList(),
            TranscriptSentences = includeSolutions ? group.TranscriptSentences.Select(s => s.ToSentenceDto()).ToList() : [],
            EvidenceRegions = includeSolutions ? group.EvidenceRegions : [],
            Vocabularies = includeSolutions ? group.TargetVocabularies : [],
            Questions = group.Questions
                .OrderBy(q => q.QuestionNumber)
                .Select(q =>
                {
                    ToeicSubmittedAnswerData? userAnswer = null;
                    answerLookup?.TryGetValue(q.QuestionNumber, out userAnswer);

                    return new ToeicExamQuestionDto
                    {
                        Id = q.Id,
                        QuestionNumber = q.QuestionNumber,
                        PartNumber = q.PartNumber,
                        PromptEn = q.PromptEn,
                        PromptVi = includeSolutions ? q.PromptVi : null,
                        Options = q.Options.Select(o => new ToeicExamOptionDto
                        {
                            Key = o.Choice,
                            Text = o.TextEn,
                            Translation = includeSolutions ? o.TextVi : null
                        }).ToList(),
                        CorrectChoice = includeSolutions
                            ? userAnswer?.CorrectChoice ?? q.CorrectChoice
                            : null,
                        EvidenceSentenceIds = includeSolutions ? q.EvidenceSentenceIds : [],
                        Explanation = includeSolutions ? q.Explanation : null,
                        Vocabularies = includeSolutions ? q.TargetVocabularies : [],
                        UserChoice = userAnswer?.SelectedChoice,
                        IsCorrect = userAnswer?.IsCorrect,
                        IsFlagged = userAnswer?.IsFlagged ?? false
                    };
                }).ToList()
        };

    public static ToeicSubmissionSummaryDto ToSummaryDto(
        this ToeicExamSubmission submission,
        ToeicExam exam) => new()
        {
            Id = submission.Id,
            ExamId = submission.ExamId,
            ExamSlug = exam.Slug,
            ExamTitle = exam.Title,
            Mode = submission.Mode,
            SelectedParts = submission.SelectedParts,
            CompletedAt = submission.CompletedAt,
            DurationSpentSeconds = submission.DurationSpentSeconds,
            ListeningRaw = submission.ListeningRaw,
            ReadingRaw = submission.ReadingRaw,
            ListeningScore = submission.ListeningScaledScore,
            ReadingScore = submission.ReadingScaledScore,
            TotalScore = submission.TotalScore,
            CorrectCount = submission.CorrectCount,
            TotalQuestions = submission.TotalQuestions,
            AccuracyPercentage = submission.AccuracyPercentage,
            CefrLevel = submission.CefrLevel,
            ProficiencySummary = submission.ProficiencySummary,
            PartPerformance = submission.PartPerformances
        };

    public static ToeicReviewDto ToReviewDto(
        this ToeicExamSubmission submission,
        ToeicExam exam,
        IEnumerable<ToeicQuestionGroup> groups,
        Dictionary<int, ToeicSubmittedAnswerData> answerLookup) => new()
        {
            ExamId = exam.Id,
            Slug = exam.Slug,
            Title = exam.Title,
            AudioUrl = exam.AudioUrl,
            Submission = submission.ToSummaryDto(exam),
            Groups = groups.Select(g => g.ToDto(includeSolutions: true, answerLookup)).ToList()
        };

    private static ToeicSentenceData ToSentenceData(this ToeicTranscriptSentenceDto s) => new()
    {
        Id = s.Id,
        Index = s.OrderIndex,
        Speaker = s.Speaker,
        EnglishText = s.EnglishText,
        VietnameseText = s.VietnameseText,
        AudioStartSeconds = s.StartSeconds,
        AudioEndSeconds = s.EndSeconds
    };

    public static ToeicQuestionGroup ToEntity(this UpsertToeicGroupDto groupDto, Guid examId)
    {
        var group = new ToeicQuestionGroup
        {
            ExamId = examId,
            GroupCode = groupDto.GroupCode,
            PartNumber = groupDto.PartNumber,
            OrderIndex = groupDto.OrderIndex,
            Title = groupDto.Title,
            Instructions = groupDto.Instructions,
            AudioUrl = groupDto.AudioUrl,
            ImageUrl = groupDto.ImageUrl,
            ImageAlt = groupDto.ImageAlt,
            PassageText = groupDto.PassageText,
            Passages = groupDto.Passages,
            TranscriptSentences = groupDto.TranscriptSentences.Select(s => s.ToSentenceData()).ToList(),
            EvidenceRegions = groupDto.EvidenceRegions,
            TargetVocabularies = groupDto.TargetVocabularies
        };

        foreach (var qDto in groupDto.Questions)
        {
            group.Questions.Add(new ToeicQuestion
            {
                ExamId = examId,
                GroupId = group.Id,
                PartNumber = groupDto.PartNumber,
                QuestionNumber = qDto.QuestionNumber,
                PromptEn = qDto.PromptEn,
                PromptVi = qDto.PromptVi,
                CorrectChoice = qDto.CorrectChoice,
                EvidenceSentenceIds = qDto.EvidenceSentenceIds,
                Options = qDto.Options,
                Explanation = qDto.Explanation,
                TargetVocabularies = qDto.TargetVocabularies
            });
        }

        return group;
    }
}
