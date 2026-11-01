using System.Text.Json.Serialization;

namespace PracticeEnglish.Api.Entities.Enums;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum CefrLevel
{
    A1,
    A2,
    B1,
    B2,
    C1,
    C2
}

