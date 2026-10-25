using PracticeEnglish.Api.DTOs.Speaking;

namespace PracticeEnglish.Api.Interfaces;

public interface ICloudflareWhisperService
{
    Task<SpeechTranscriptionResultDto> TranscribeAudioAsync(Stream audioStream, CancellationToken cancellationToken = default);
}
