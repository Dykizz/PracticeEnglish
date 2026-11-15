using PracticeEnglish.Api.DTOs.Vocabularies;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Extensions;

public static class VocabularyMappingExtensions
{
    public static VocabularyDto ToDto(this Vocabulary vocab) => new()
    {
        Id = vocab.Id,
        Word = vocab.Word,
        Phonetic = vocab.Phonetic,
        PartOfSpeech = vocab.PartOfSpeech,
        CefrLevel = vocab.CefrLevel,
        VietnameseMeaning = vocab.VietnameseMeaning,
        EnglishDefinition = vocab.EnglishDefinition,
        Example = vocab.Example,
        ExampleVi = vocab.ExampleVi,
        Collocations = vocab.Collocations,
        Mnemonic = vocab.Mnemonic,
        ExampleAudioUrl = vocab.ExampleAudioUrl,
        CreatedAt = vocab.CreatedAt
    };

    public static VocabularySuggestionDto ToSuggestionDto(this Vocabulary vocab) => new()
    {
        Id = vocab.Id,
        Word = vocab.Word,
        Phonetic = vocab.Phonetic,
        PartOfSpeech = vocab.PartOfSpeech,
        CefrLevel = vocab.CefrLevel,
        VietnameseMeaning = vocab.VietnameseMeaning
    };

    public static Vocabulary ToEntity(this CreateVocabularyDto req) => new()
    {
        Id = Guid.NewGuid(),
        Word = req.Word,
        Phonetic = req.Phonetic,
        PartOfSpeech = req.PartOfSpeech,
        CefrLevel = req.CefrLevel,
        VietnameseMeaning = req.VietnameseMeaning,
        EnglishDefinition = req.EnglishDefinition,
        Example = req.Example,
        ExampleVi = req.ExampleVi,
        Collocations = req.Collocations,
        Mnemonic = req.Mnemonic,
        ExampleAudioUrl = req.ExampleAudioUrl ?? req.AudioUrl,
        CreatedAt = DateTime.UtcNow
    };

    public static Vocabulary CloneForDeck(this Vocabulary source) => new()
    {
        Id = Guid.NewGuid(),
        Word = source.Word,
        Phonetic = source.Phonetic,
        PartOfSpeech = source.PartOfSpeech,
        CefrLevel = source.CefrLevel,
        VietnameseMeaning = source.VietnameseMeaning,
        EnglishDefinition = source.EnglishDefinition,
        Example = source.Example,
        ExampleVi = source.ExampleVi,
        Collocations = [.. source.Collocations],
        Mnemonic = source.Mnemonic,
        ExampleAudioUrl = source.ExampleAudioUrl,
        CreatedAt = DateTime.UtcNow
    };

    public static void ApplyUpdate(this Vocabulary vocab, CreateVocabularyDto req)
    {
        vocab.Word = req.Word;
        vocab.Phonetic = req.Phonetic;
        vocab.PartOfSpeech = req.PartOfSpeech;
        vocab.CefrLevel = req.CefrLevel;
        vocab.VietnameseMeaning = req.VietnameseMeaning;
        vocab.EnglishDefinition = req.EnglishDefinition;
        vocab.Example = req.Example;
        vocab.ExampleVi = req.ExampleVi;
        vocab.Collocations = req.Collocations;
        vocab.Mnemonic = req.Mnemonic;
        vocab.ExampleAudioUrl = req.ExampleAudioUrl ?? req.AudioUrl;
    }
}
