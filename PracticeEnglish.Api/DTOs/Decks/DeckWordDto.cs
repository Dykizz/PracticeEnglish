using PracticeEnglish.Api.DTOs.Vocabularies;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Decks;

public class DeckWordDto : VocabularyDto
{
    public int OrderIndex { get; set; }

    public SrsState State { get; set; } = SrsState.New;
    public int Repetition { get; set; }
    public double IntervalDays { get; set; }
    public double EaseFactor { get; set; } = 2.5;
    public DateTime? NextReviewAt { get; set; }
    public DateTime? LastReviewedAt { get; set; }
    public bool IsDue { get; set; }
}
