using System.Text.Json.Serialization;

namespace PracticeEnglish.Api.Entities.Enums;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum ArticleType
{
    Reading = 1,
    Essay = 2,
    Email = 3
}

