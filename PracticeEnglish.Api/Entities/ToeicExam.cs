using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Entities;

public class ToeicExam
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Slug { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    public ToeicExamSource Source { get; set; } = ToeicExamSource.ETS;
    public int Year { get; set; } = DateTime.UtcNow.Year;

    public int TotalQuestions { get; set; } = 200;
    public int TotalDictationSentences { get; set; }
    public int DurationMinutes { get; set; } = 120;

    public string? AudioUrl { get; set; }
    public int ParticipantsCount { get; set; }

    public List<int> AvailableParts { get; set; } = [1, 2, 3, 4, 5, 6, 7];

    public bool IsPublished { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    public DateTime? DeletedAt { get; set; }

    public ICollection<ToeicQuestionGroup> Groups { get; set; } = [];
    public ICollection<ToeicQuestion> Questions { get; set; } = [];
    public ICollection<ToeicExamSession> Sessions { get; set; } = [];
    public ICollection<ToeicExamSubmission> Submissions { get; set; } = [];
    public ICollection<UserToeicDictationProgress> DictationProgresses { get; set; } = [];
}

public class ToeicQuestionGroup
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ExamId { get; set; }

    public string GroupCode { get; set; } = string.Empty;
    public int PartNumber { get; set; }
    public int OrderIndex { get; set; }

    public string? Title { get; set; }
    public string? Instructions { get; set; }

    public string? AudioUrl { get; set; }

    public string? ImageUrl { get; set; }
    public string? ImageAlt { get; set; }
    public string? PassageText { get; set; }

    public List<ToeicPassageData> Passages { get; set; } = [];
    public List<ToeicSentenceData> TranscriptSentences { get; set; } = [];
    public List<ToeicEvidenceRegionData> EvidenceRegions { get; set; } = [];
    public List<ToeicVocabularyData> TargetVocabularies { get; set; } = [];

    public ToeicExam Exam { get; set; } = null!;
    public ICollection<ToeicQuestion> Questions { get; set; } = [];
}

public class ToeicQuestion
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ExamId { get; set; }
    public Guid GroupId { get; set; }

    public int PartNumber { get; set; }
    public int QuestionNumber { get; set; }

    public string PromptEn { get; set; } = string.Empty;
    public string? PromptVi { get; set; }

    public ToeicOptionChoice CorrectChoice { get; set; } = ToeicOptionChoice.A;
    public List<string> EvidenceSentenceIds { get; set; } = [];

    public List<ToeicQuestionOptionData> Options { get; set; } = [];
    public ToeicExplanationData Explanation { get; set; } = new();
    public List<ToeicVocabularyData> TargetVocabularies { get; set; } = [];

    public ToeicExam Exam { get; set; } = null!;
    public ToeicQuestionGroup Group { get; set; } = null!;
}

public class ToeicPassageData
{
    public string Id { get; set; } = string.Empty;
    public int? PassageIndex { get; set; }
    public string? Title { get; set; }
    public string Content { get; set; } = string.Empty;
    public string? HtmlContent { get; set; }
    public string? HtmlContentVi { get; set; }
    public string? ImageUrl { get; set; }
    public string? ImageAlt { get; set; }
    public List<ToeicEvidenceRegionData> EvidenceRegions { get; set; } = [];
    public List<ToeicSentenceData> BilingualSentences { get; set; } = [];
}

public class ToeicSentenceData
{
    public string Id { get; set; } = string.Empty;
    public int Index { get; set; }
    public string? Speaker { get; set; }
    public string EnglishText { get; set; } = string.Empty;
    public string VietnameseText { get; set; } = string.Empty;
    public double? AudioStartSeconds { get; set; }
    public double? AudioEndSeconds { get; set; }
}

public class ToeicEvidenceRegionData
{
    public string SentenceId { get; set; } = string.Empty;
    public double X { get; set; }
    public double Y { get; set; }
    public double W { get; set; }
    public double H { get; set; }
    public string? Label { get; set; }
}

public class ToeicVocabularyData
{
    public string Id { get; set; } = string.Empty;
    public string Word { get; set; } = string.Empty;
    public string? Phonetic { get; set; }
    public PartOfSpeech PartOfSpeech { get; set; } = PartOfSpeech.Noun;
    public CefrLevel CefrLevel { get; set; } = CefrLevel.B1;
    public string VietnameseMeaning { get; set; } = string.Empty;
    public string? EnglishDefinition { get; set; }
    public string? ExampleEn { get; set; }
    public string? ExampleVi { get; set; }
    public List<string> Collocations { get; set; } = [];
    public string? Mnemonic { get; set; }
}

public class ToeicQuestionOptionData
{
    public ToeicOptionChoice Choice { get; set; } = ToeicOptionChoice.A;
    public string TextEn { get; set; } = string.Empty;
    public string? TextVi { get; set; }
    public string? DistractorExplanation { get; set; }
}

public class ToeicExplanationData
{
    public string GeneralRationale { get; set; } = string.Empty;
    public string? CorrectChoiceAnalysis { get; set; }
    public string? GrammarRule { get; set; }
    public string? KeyTakeaway { get; set; }
}

