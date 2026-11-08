using PracticeEnglish.Api.DTOs.Vocabularies;

namespace PracticeEnglish.Api.DTOs.Decks;

public class StudyCardDto
{
    public VocabularyDto Vocabulary { get; set; } = null!;
    public UserVocabProgressDto Progress { get; set; } = null!;
    public bool IsDue { get; set; }
}

