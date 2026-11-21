using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Crypto;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Middlewares;
using PracticeEnglish.Api.Services;
using Xunit;

namespace PracticeEnglish.Api.Tests;

public class PayloadEncryptionUnitTests
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    [Fact]
    public async Task CreateSessionAndEncryptPayload_DecryptsMatchingPlaintext()
    {
        var cache = new InMemoryFakeRedisCache();
        var settings = Options.Create(new PayloadEncryptionSettings
        {
            Enabled = true,
            SessionTtlMinutes = 120
        });

        var service = new CryptoSessionService(cache, settings);

        using var clientEcdh = ECDiffieHellman.Create(ECCurve.NamedCurves.nistP256);
        var clientPub = Convert.ToBase64String(clientEcdh.ExportSubjectPublicKeyInfo());

        var handshake = await service.CreateSessionAsync(clientPub);
        handshake.ExpiresInSeconds.Should().Be(7200);
        handshake.SessionId.Should().HaveLength(32);

        using var serverEcdh = ECDiffieHellman.Create();
        serverEcdh.ImportSubjectPublicKeyInfo(Convert.FromBase64String(handshake.ServerPublicKey), out _);
        var sharedSecret = clientEcdh.DeriveRawSecretAgreement(serverEcdh.PublicKey);
        var clientAesKey = HKDF.DeriveKey(
            HashAlgorithmName.SHA256,
            sharedSecret,
            32,
            Convert.FromBase64String(handshake.Salt),
            Encoding.UTF8.GetBytes($"pe-payload-v1:{handshake.SessionId}"));

        var serverKey = await service.GetSessionKeyAsync(handshake.SessionId);
        serverKey.Should().NotBeNull();
        serverKey.Should().Equal(clientAesKey);

        var sampleJson = """{"success":true,"message":"OK","data":{"score":990}}"""u8;
        var envelope = service.EncryptPayload(serverKey!, handshake.SessionId, sampleJson);

        var iv = Convert.FromBase64String(envelope.Iv);
        var combined = Convert.FromBase64String(envelope.D);
        var ciphertext = combined.AsSpan(0, combined.Length - 16);
        var tag = combined.AsSpan(combined.Length - 16, 16);
        var aad = Encoding.UTF8.GetBytes($"{handshake.SessionId}:{envelope.Ts}");

        var decrypted = new byte[ciphertext.Length];
        using var aesGcm = new AesGcm(clientAesKey, 16);
        aesGcm.Decrypt(iv, ciphertext, tag, decrypted, aad);

        decrypted.Should().Equal(sampleJson.ToArray());
    }

    [Fact]
    public async Task Middleware_EncryptsJson_SkipsBinaryAndExcludedPaths_Returns428OnExpiredSession()
    {
        var cache = new InMemoryFakeRedisCache();
        var settings = Options.Create(new PayloadEncryptionSettings
        {
            Enabled = true,
            RequireEncryption = false,
            SessionTtlMinutes = 120,
            ExcludedPathPrefixes = ["/health", "/api/crypto/handshake", "/api/tts"]
        });

        var service = new CryptoSessionService(cache, settings);
        using var clientEcdh = ECDiffieHellman.Create(ECCurve.NamedCurves.nistP256);
        var handshake = await service.CreateSessionAsync(Convert.ToBase64String(clientEcdh.ExportSubjectPublicKeyInfo()));

        // 1. JSON response with valid session -> encrypted
        var jsonMiddleware = new PayloadEncryptionMiddleware(async ctx =>
        {
            ctx.Response.ContentType = "application/json";
            await ctx.Response.WriteAsync("""{"hello":"world"}""");
        }, settings);

        var ctx1 = new DefaultHttpContext();
        ctx1.Request.Path = "/api/topics";
        ctx1.Request.Headers[PayloadEncryptionMiddleware.SessionHeaderName] = handshake.SessionId;
        ctx1.Response.Body = new MemoryStream();

        await jsonMiddleware.InvokeAsync(ctx1, service);

        ctx1.Response.Headers[PayloadEncryptionMiddleware.EncryptedHeaderName].ToString().Should().Be("1");
        ctx1.Response.Body.Position = 0;
        var envelope = await JsonSerializer.DeserializeAsync<EncryptedPayloadEnvelope>(ctx1.Response.Body, JsonOptions);
        envelope.Should().NotBeNull();
        envelope!.V.Should().Be(1);

        // 2. Binary response -> untouched
        var binaryMiddleware = new PayloadEncryptionMiddleware(async ctx =>
        {
            ctx.Response.ContentType = "audio/ogg";
            await ctx.Response.Body.WriteAsync(new byte[] { 1, 2, 3, 4 });
        }, settings);

        var ctx2 = new DefaultHttpContext();
        ctx2.Request.Path = "/api/decks/audio";
        ctx2.Request.Headers[PayloadEncryptionMiddleware.SessionHeaderName] = handshake.SessionId;
        ctx2.Response.Body = new MemoryStream();

        await binaryMiddleware.InvokeAsync(ctx2, service);

        ctx2.Response.Headers.ContainsKey(PayloadEncryptionMiddleware.EncryptedHeaderName).Should().BeFalse();
        ((MemoryStream)ctx2.Response.Body).ToArray().Should().Equal(new byte[] { 1, 2, 3, 4 });

        // 3. Unknown session -> 428
        var ctx3 = new DefaultHttpContext();
        ctx3.Request.Path = "/api/topics";
        ctx3.Request.Headers[PayloadEncryptionMiddleware.SessionHeaderName] = Guid.NewGuid().ToString("N");
        ctx3.Response.Body = new MemoryStream();

        await jsonMiddleware.InvokeAsync(ctx3, service);

        ctx3.Response.StatusCode.Should().Be(StatusCodes.Status428PreconditionRequired);
        ctx3.Response.Headers[PayloadEncryptionMiddleware.SessionExpiredHeaderName].ToString().Should().Be("1");
        ctx3.Response.Body.Position = 0;
        var err = await JsonSerializer.DeserializeAsync<ApiResponse>(ctx3.Response.Body, JsonOptions);
        err!.Errors.Should().Contain("CRYPTO_SESSION_EXPIRED");
    }

    [Fact]
    public async Task CreateSessionAsync_Throws503_WhenRedisUnavailable()
    {
        var noopCache = new NoopRedisCacheService();
        var settings = Options.Create(new PayloadEncryptionSettings { Enabled = true, SessionTtlMinutes = 120 });
        var service = new CryptoSessionService(noopCache, settings);

        using var clientEcdh = ECDiffieHellman.Create(ECCurve.NamedCurves.nistP256);
        var clientPub = Convert.ToBase64String(clientEcdh.ExportSubjectPublicKeyInfo());

        var act = () => service.CreateSessionAsync(clientPub);
        var ex = await act.Should().ThrowAsync<PracticeEnglish.Api.Exceptions.AppException>();
        ex.Which.StatusCode.Should().Be(System.Net.HttpStatusCode.ServiceUnavailable);
    }

    private sealed class InMemoryFakeRedisCache : IRedisCacheService
    {
        private readonly ConcurrentDictionary<string, string> _store = new();

        public Task<T?> GetAsync<T>(string key, CancellationToken ct = default)
        {
            if (_store.TryGetValue(key, out var json))
            {
                return Task.FromResult(JsonSerializer.Deserialize<T>(json, JsonOptions));
            }
            return Task.FromResult<T?>(default);
        }

        public Task SetAsync<T>(string key, T value, TimeSpan? expiration = null, IEnumerable<string>? tags = null, CancellationToken ct = default)
        {
            _store[key] = JsonSerializer.Serialize(value, JsonOptions);
            return Task.CompletedTask;
        }

        public async Task<T> GetOrSetAsync<T>(string key, Func<CancellationToken, Task<T>> factory, TimeSpan? expiration = null, IEnumerable<string>? tags = null, CancellationToken ct = default)
        {
            var existing = await GetAsync<T>(key, ct);
            if (existing is not null) return existing;
            var created = await factory(ct);
            await SetAsync(key, created, expiration, tags, ct);
            return created;
        }

        public Task RemoveAsync(string key, CancellationToken ct = default)
        {
            _store.TryRemove(key, out _);
            return Task.CompletedTask;
        }

        public Task RemoveByTagAsync(string tag, CancellationToken ct = default) => Task.CompletedTask;
    }
}
