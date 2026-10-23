namespace PracticeEnglish.Api.Interfaces;

public interface IKokoroTtsService
{
    Task<byte[]> SynthesizeSpeechAsync(
        string text,
        float speed = 1.0f,
        string format = "opus",
        CancellationToken cancellationToken = default);
}

