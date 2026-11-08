namespace PracticeEnglish.Api.DTOs.Decks;

public class DeckSummaryDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public bool IsSystem { get; set; }
    public bool IsPublic { get; set; }
    public int LearnerCount { get; set; }
    public string? CreatedByUserId { get; set; }
    public DateTime CreatedAt { get; set; }

    public DeckCountsDto Counts { get; set; } = new();
}

