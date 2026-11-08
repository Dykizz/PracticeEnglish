namespace PracticeEnglish.Api.DTOs.Decks;

public class DeckDetailDto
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

    public List<DeckWordDto> Words { get; set; } = [];

    // Tự động suy ra từ Words thông qua constructor của DeckCountsDto
    public DeckCountsDto Counts => new(Words);

    // Tự động suy ra từ Words thông qua constructor của DeckContentStatsDto
    public DeckContentStatsDto Stats => new(Words);
}
