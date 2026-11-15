using System.Text.Json.Serialization;

namespace PracticeEnglish.Api.Entities.Enums;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum ToeicExamSource
{
    ETS,
    Hacker,
    Economy,
    Custom
}

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum ToeicExamMode
{
    Full,
    Practice
}

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum ToeicOptionChoice
{
    A,
    B,
    C,
    D
}

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum ToeicSectionType
{
    Listening,
    Reading
}

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum ToeicScoreBand
{
    Under350,
    Band350To495,
    Band500To645,
    Band650To795,
    Band800To900,
    Above900
}

