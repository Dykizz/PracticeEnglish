using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.Crypto;

public sealed class CryptoHandshakeRequest
{
    [Required(ErrorMessage = "Khóa công khai phía client không được để trống.")]
    [MaxLength(512, ErrorMessage = "Khóa công khai vượt quá kích thước cho phép.")]
    public string ClientPublicKey { get; set; } = string.Empty;
}

public sealed record CryptoHandshakeResponse(
    string SessionId,
    string ServerPublicKey,
    string Salt,
    int ExpiresInSeconds);

public sealed record EncryptedPayloadEnvelope(
    int V,
    long Ts,
    string Iv,
    string D);
