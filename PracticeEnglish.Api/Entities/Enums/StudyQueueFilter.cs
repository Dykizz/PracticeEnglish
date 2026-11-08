using System.Text.Json.Serialization;

namespace PracticeEnglish.Api.Entities.Enums;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum StudyQueueFilter
{
    Standard,
    Learned,
    Due,
    New,
    All
}

