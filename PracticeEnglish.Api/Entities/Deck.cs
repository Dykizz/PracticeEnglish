namespace PracticeEnglish.Api.Entities;

public class Deck
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string? CreatedByUserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = "Cá nhân";
    public string Color { get; set; } = "from-teal-500 to-emerald-600";
    public bool IsSystem { get; set; } = false;
    public bool IsPublic { get; set; } = true;
    public int LearnerCount { get; set; } = 0;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public AppUser? CreatedByUser { get; set; }
    public ICollection<DeckVocabulary> DeckVocabularies { get; set; } = [];
}

