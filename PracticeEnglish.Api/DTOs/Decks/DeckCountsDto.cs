using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Decks;

public class DeckCountsDto
{
    public DeckCountsDto() { }

    public DeckCountsDto(IEnumerable<DeckWordDto>? words)
    {
        if (words == null) return;

        foreach (var w in words)
        {
            Total++;
            if (w.IsDue) Due++;

            switch (w.State)
            {
                case SrsState.Learning:
                case SrsState.Review:
                    Learning++;
                    break;
                case SrsState.Mastered:
                    Mastered++;
                    break;
                case SrsState.New:
                    NewWords++;
                    break;
            }
        }
    }

    public int Total { get; set; }
    public int Due { get; set; }
    public int NewWords { get; set; }
    public int Learning { get; set; }
    public int Mastered { get; set; }
}

