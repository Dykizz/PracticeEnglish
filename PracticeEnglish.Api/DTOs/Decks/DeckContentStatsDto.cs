using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Decks;

public class DeckContentStatsDto
{
    public DeckContentStatsDto() { }

    public DeckContentStatsDto(IEnumerable<DeckWordDto>? words)
    {
        if (words == null) return;

        var withExample = 0;
        foreach (var w in words)
        {
            Total++;

            switch (w.CefrLevel)
            {
                case CefrLevel.A1:
                case CefrLevel.A2:
                    Beginner++;
                    break;
                case CefrLevel.B1:
                case CefrLevel.B2:
                    Intermediate++;
                    break;
                case CefrLevel.C1:
                case CefrLevel.C2:
                    Advanced++;
                    break;
            }

            if (w.PartOfSpeech == PartOfSpeech.Noun)
            {
                Nouns++;
            }
            else if (w.PartOfSpeech == PartOfSpeech.Verb)
            {
                Verbs++;
            }

            if (!string.IsNullOrWhiteSpace(w.Example))
            {
                withExample++;
            }
        }

        Others = Total - Nouns - Verbs;
        ExampleRate = Total > 0 ? (int)Math.Round((double)withExample / Total * 100) : 0;
    }

    public int Total { get; set; }
    public int Beginner { get; set; }
    public int Intermediate { get; set; }
    public int Advanced { get; set; }
    public int Nouns { get; set; }
    public int Verbs { get; set; }
    public int Others { get; set; }
    public int ExampleRate { get; set; }
}

