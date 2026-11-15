using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Toeic;

public class ToeicCatalogDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public ToeicExamSource Source { get; set; }
    public int Year { get; set; }
    public int DurationMinutes { get; set; }
    public int TotalQuestions { get; set; }
    public int ParticipantsCount { get; set; }
    public List<int> AvailableParts { get; set; } = [];
    public bool IsPublished { get; set; }
    public int? UserHighestScore { get; set; }
    public bool HasActiveSession { get; set; }
    public int TotalDictationSentences { get; set; }
    public int DictationCompletedCount { get; set; }
    public DateTime? DictationLastPracticedAt { get; set; }
}

public class ToeicExamDetailDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public ToeicExamSource Source { get; set; }
    public int Year { get; set; }
    public int DurationMinutes { get; set; }
    public int TotalQuestions { get; set; }
    public string? AudioUrl { get; set; }
    public bool IsPublished { get; set; }
    public bool IsStructureLocked { get; set; }
    public List<int> AvailableParts { get; set; } = [];
    public List<ToeicExamGroupDto> Groups { get; set; } = [];
}

public class ToeicTranscriptSentenceDto
{
    public string Id { get; set; } = string.Empty;
    public int OrderIndex { get; set; }
    public string? Speaker { get; set; }
    public string EnglishText { get; set; } = string.Empty;
    public string VietnameseText { get; set; } = string.Empty;
    public double? StartSeconds { get; set; }
    public double? EndSeconds { get; set; }
}

public class ToeicExamGroupDto
{
    public Guid Id { get; set; }
    public string GroupCode { get; set; } = string.Empty;
    public int PartNumber { get; set; }
    public int OrderIndex { get; set; }
    public string? AudioUrl { get; set; }
    public string? ImageUrl { get; set; }
    public string? ImageAlt { get; set; }
    public string? PassageText { get; set; }
    public List<ToeicExamDocumentDto> Documents { get; set; } = [];
    public List<ToeicTranscriptSentenceDto> TranscriptSentences { get; set; } = [];
    public List<ToeicEvidenceRegionData> EvidenceRegions { get; set; } = [];
    public List<ToeicVocabularyData> Vocabularies { get; set; } = [];
    public List<ToeicExamQuestionDto> Questions { get; set; } = [];
}

public class ToeicExamDocumentDto
{
    public string Id { get; set; } = string.Empty;
    public int? PassageIndex { get; set; }
    public string? Title { get; set; }
    public string Content { get; set; } = string.Empty;
    public string? ContentHtmlEn { get; set; }
    public string? ContentHtmlVi { get; set; }
    public string? ImageUrl { get; set; }
    public string? ImageAlt { get; set; }
    public List<ToeicEvidenceRegionData> EvidenceRegions { get; set; } = [];
    public List<ToeicTranscriptSentenceDto> Sentences { get; set; } = [];
}

public class ToeicExamOptionDto
{
    public ToeicOptionChoice Key { get; set; }
    public string Text { get; set; } = string.Empty;
    public string? Translation { get; set; }
}

public class ToeicExamQuestionDto
{
    public Guid Id { get; set; }
    public int QuestionNumber { get; set; }
    public int PartNumber { get; set; }
    public string PromptEn { get; set; } = string.Empty;
    public string? PromptVi { get; set; }
    public List<ToeicExamOptionDto> Options { get; set; } = [];

    // Có dữ liệu khi mode != Full (luyện tập/chọn part), khi includeSolutions = true, hoặc ở chế độ Review
    public ToeicOptionChoice? CorrectChoice { get; set; }
    public List<string> EvidenceSentenceIds { get; set; } = [];
    public ToeicExplanationData? Explanation { get; set; }
    public List<ToeicVocabularyData> Vocabularies { get; set; } = [];

    // Có dữ liệu ở chế độ Review
    public ToeicOptionChoice? UserChoice { get; set; }
    public bool? IsCorrect { get; set; }
    public bool IsFlagged { get; set; }
}
