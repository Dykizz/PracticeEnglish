using System.Text.Json.Serialization;

namespace PracticeEnglish.Api.Entities.Enums;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum ArticleLevel
{
    Beginner,
    Intermediate,
    Advanced
}

