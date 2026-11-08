using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Entities;

public class UserVocabProgress
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public Guid VocabularyId { get; set; }
    public SrsState State { get; set; } = SrsState.New;
    public int Repetition { get; set; } = 0;
    public double IntervalDays { get; set; } = 0;
    public double EaseFactor { get; set; } = 2.5;
    public DateTime? NextReviewAt { get; set; }
    public DateTime? LastReviewedAt { get; set; }
    public int AgainCount { get; set; } = 0;

    public AppUser User { get; set; } = null!;
    public Vocabulary Vocabulary { get; set; } = null!;
}
