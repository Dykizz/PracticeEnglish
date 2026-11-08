using System.Text.Json.Serialization;

namespace PracticeEnglish.Api.DTOs.AudioJobs;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum AudioJobTargetType
{
    Deck,
    ContextArticle,
    SpeakingPractice,
    Vocabulary
}

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum AudioJobStatus
{
    Idle,
    Pending,
    Processing,
    Completed,
    Cancelled,
    Failed
}

public record AudioJobRequest(
    Guid JobId,
    AudioJobTargetType TargetType,
    Guid TargetId,
    string? Title = null
);

public record AudioJobStatusDto(
    Guid JobId,
    AudioJobTargetType TargetType,
    Guid TargetId,
    AudioJobStatus Status,
    int Total,
    int Completed,
    int Failed,
    string? CurrentItemName,
    string? ErrorMessage,
    DateTime StartedAt,
    DateTime? CompletedAt = null
);

