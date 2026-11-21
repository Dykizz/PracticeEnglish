using System.Net;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Crypto;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public sealed class CryptoSessionService(
    IRedisCacheService cache,
    IOptions<PayloadEncryptionSettings> options) : ICryptoSessionService
{
    private const int AesKeyByteLength = 32;
    private const int SaltByteLength = 32;
    private const int GcmNonceByteLength = 12;
    private const int GcmTagByteLength = 16;

    private readonly PayloadEncryptionSettings _settings = options.Value;

    public async Task<CryptoHandshakeResponse> CreateSessionAsync(
        string clientPublicKeyBase64,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(clientPublicKeyBase64))
        {
            throw new AppException("Khóa công khai không hợp lệ.", HttpStatusCode.BadRequest);
        }

        byte[] clientPublicKeyBytes;
        try
        {
            clientPublicKeyBytes = Convert.FromBase64String(clientPublicKeyBase64.Trim());
        }
        catch (FormatException)
        {
            throw new AppException("Khóa công khai không đúng định dạng Base64.", HttpStatusCode.BadRequest);
        }

        using var clientEcdh = ECDiffieHellman.Create();
        try
        {
            clientEcdh.ImportSubjectPublicKeyInfo(clientPublicKeyBytes, out var bytesRead);
            if (bytesRead != clientPublicKeyBytes.Length || clientEcdh.KeySize != 256)
            {
                throw new AppException("Chỉ hỗ trợ khóa ECDH P-256.", HttpStatusCode.BadRequest);
            }
        }
        catch (CryptographicException)
        {
            throw new AppException("Khóa công khai ECDH không hợp lệ.", HttpStatusCode.BadRequest);
        }

        using var serverEcdh = ECDiffieHellman.Create(ECCurve.NamedCurves.nistP256);
        var sharedSecret = serverEcdh.DeriveRawSecretAgreement(clientEcdh.PublicKey);

        var sessionId = Guid.NewGuid().ToString("N");
        var salt = RandomNumberGenerator.GetBytes(SaltByteLength);
        var info = Encoding.UTF8.GetBytes($"pe-payload-v1:{sessionId}");

        byte[] aesKey;
        try
        {
            aesKey = HKDF.DeriveKey(
                HashAlgorithmName.SHA256,
                sharedSecret,
                AesKeyByteLength,
                salt,
                info);
        }
        finally
        {
            CryptographicOperations.ZeroMemory(sharedSecret);
        }

        var ttlMinutes = Math.Max(1, _settings.SessionTtlMinutes);
        var ttl = TimeSpan.FromMinutes(ttlMinutes);
        var cacheKey = CacheKeys.Crypto.Session(sessionId);

        try
        {
            var encodedKey = Convert.ToBase64String(aesKey);
            await cache.SetAsync(cacheKey, encodedKey, ttl, ct: ct);

            // Xác nhận Redis đã lưu thành công (tránh trả 200 OK giả khi Redis mất kết nối)
            var persisted = await cache.GetAsync<string>(cacheKey, ct);
            if (!string.Equals(persisted, encodedKey, StringComparison.Ordinal))
            {
                throw new AppException(
                    "Dịch vụ lưu phiên mã hóa tạm thời không khả dụng.",
                    HttpStatusCode.ServiceUnavailable);
            }
        }
        finally
        {
            CryptographicOperations.ZeroMemory(aesKey);
        }

        var serverPublicKey = Convert.ToBase64String(serverEcdh.ExportSubjectPublicKeyInfo());
        return new CryptoHandshakeResponse(
            sessionId,
            serverPublicKey,
            Convert.ToBase64String(salt),
            (int)ttl.TotalSeconds);
    }

    public async Task<byte[]?> GetSessionKeyAsync(string sessionId, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(sessionId) || sessionId.Length != 32)
        {
            return null;
        }

        var keyBase64 = await cache.GetAsync<string>(CacheKeys.Crypto.Session(sessionId), ct);
        if (string.IsNullOrWhiteSpace(keyBase64))
        {
            return null;
        }

        try
        {
            var key = Convert.FromBase64String(keyBase64);
            return key.Length == AesKeyByteLength ? key : null;
        }
        catch (FormatException)
        {
            return null;
        }
    }

    public EncryptedPayloadEnvelope EncryptPayload(
        byte[] key,
        string sessionId,
        ReadOnlySpan<byte> plaintext)
    {
        var iv = RandomNumberGenerator.GetBytes(GcmNonceByteLength);
        var ts = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        var aad = Encoding.UTF8.GetBytes($"{sessionId}:{ts}");

        var combined = new byte[plaintext.Length + GcmTagByteLength];
        var ciphertextSpan = combined.AsSpan(0, plaintext.Length);
        var tagSpan = combined.AsSpan(plaintext.Length, GcmTagByteLength);

        using var aesGcm = new AesGcm(key, GcmTagByteLength);
        aesGcm.Encrypt(iv, plaintext, ciphertextSpan, tagSpan, aad);

        return new EncryptedPayloadEnvelope(
            1,
            ts,
            Convert.ToBase64String(iv),
            Convert.ToBase64String(combined));
    }
}
