using PracticeEnglish.Api.DTOs.AudioJobs;

namespace PracticeEnglish.Api.Services.Background.Handlers;

public interface IAudioJobHandler
{
    AudioJobTargetType TargetType { get; }
    Task ExecuteAsync(AudioJobRequest request, AudioJobTracker tracker, CancellationToken cancellationToken);
}

