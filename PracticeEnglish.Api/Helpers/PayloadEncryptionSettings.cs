namespace PracticeEnglish.Api.Helpers;

public sealed class PayloadEncryptionSettings
{
    public const string SectionName = "PayloadEncryptionSettings";

    public bool Enabled { get; set; } = false;
    public bool RequireEncryption { get; set; } = false;
    public int SessionTtlMinutes { get; set; } = 120;
    public string[] ExcludedPathPrefixes { get; set; } =
    [
        "/health",
        "/api/crypto/handshake",
        "/api/tts",
        "/api/media",
        "/hubs"
    ];
}
