using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Decks;

public class UserVocabProgressDto
{
    public Guid Id { get; set; }
    public Guid VocabularyId { get; set; }
    public SrsState State { get; set; }
    public int Repetition { get; set; }
    public double IntervalDays { get; set; }
    public double EaseFactor { get; set; }
    public DateTime? NextReviewAt { get; set; }
    public DateTime? LastReviewedAt { get; set; }
    public int AgainCount { get; set; }
}

