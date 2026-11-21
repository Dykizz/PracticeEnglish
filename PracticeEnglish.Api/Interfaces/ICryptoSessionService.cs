using PracticeEnglish.Api.DTOs.Crypto;

namespace PracticeEnglish.Api.Interfaces;

public interface ICryptoSessionService
{
    Task<CryptoHandshakeResponse> CreateSessionAsync(string clientPublicKeyBase64, CancellationToken ct = default);
    Task<byte[]?> GetSessionKeyAsync(string sessionId, CancellationToken ct = default);
    EncryptedPayloadEnvelope EncryptPayload(byte[] key, string sessionId, ReadOnlySpan<byte> plaintext);
}
