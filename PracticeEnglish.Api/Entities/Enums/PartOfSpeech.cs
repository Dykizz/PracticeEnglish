using System.Text.Json.Serialization;

namespace PracticeEnglish.Api.Entities.Enums;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum PartOfSpeech
{
    Noun,
    Verb,
    Adjective,
    Adverb,
    Phrase,
    PhrasalVerb,
    Idiom,
    Preposition,
    Conjunction
}

