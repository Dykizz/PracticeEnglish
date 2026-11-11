using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Decks;

public record QuizDistractorItemDto(
    Guid Id,
    string Word,
    PartOfSpeech PartOfSpeech,
    CefrLevel CefrLevel,
    string VietnameseMeaning
);

