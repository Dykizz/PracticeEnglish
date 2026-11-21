using System.Net;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Crypto;
using PracticeEnglish.Api.Middlewares;
using PracticeEnglish.Api.Tests.Infrastructure;
using Xunit;

namespace PracticeEnglish.Api.Tests;

[Collection(IntegrationTestCollection.Name)]
public class PayloadEncryptionTests(ApiIntegrationFixture fixture)
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    [Fact]
    public async Task HandshakeAndEncryptedJsonResponse_RoundTripsSuccessfully()
    {
        using var factory = fixture.WithWebHostBuilder(builder =>
        {
            builder.ConfigureAppConfiguration((_, cfg) =>
            {
                cfg.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["PayloadEncryptionSettings:Enabled"] = "true",
                    ["PayloadEncryptionSettings:RequireEncryption"] = "false",
                    ["PayloadEncryptionSettings:SessionTtlMinutes"] = "120"
                });
            });
        });

        var client = factory.CreateClient();

        using var clientEcdh = ECDiffieHellman.Create(ECCurve.NamedCurves.nistP256);
        var clientPubBase64 = Convert.ToBase64String(clientEcdh.ExportSubjectPublicKeyInfo());

        var handshakeResponse = await client.PostAsJsonAsync(
            "/api/crypto/handshake",
            new CryptoHandshakeRequest { ClientPublicKey = clientPubBase64 });

        handshakeResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var handshakeApi = await handshakeResponse.Content.ReadFromJsonAsync<ApiResponse<CryptoHandshakeResponse>>(JsonOptions);
        handshakeApi.Should().NotBeNull();
        handshakeApi!.Success.Should().BeTrue();
        handshakeApi.Data.Should().NotBeNull();

        var handshake = handshakeApi.Data!;
        handshake.ExpiresInSeconds.Should().Be(7200);

        using var serverEcdh = ECDiffieHellman.Create();
        serverEcdh.ImportSubjectPublicKeyInfo(Convert.FromBase64String(handshake.ServerPublicKey), out _);
        var sharedSecret = clientEcdh.DeriveRawSecretAgreement(serverEcdh.PublicKey);
        var aesKey = HKDF.DeriveKey(
            HashAlgorithmName.SHA256,
            sharedSecret,
            32,
            Convert.FromBase64String(handshake.Salt),
            Encoding.UTF8.GetBytes($"pe-payload-v1:{handshake.SessionId}"));

        using var apiRequest = new HttpRequestMessage(HttpMethod.Get, "/api/topics");
        apiRequest.Headers.Add(PayloadEncryptionMiddleware.SessionHeaderName, handshake.SessionId);

        var apiResponse = await client.SendAsync(apiRequest);
        apiResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        apiResponse.Headers.TryGetValues(PayloadEncryptionMiddleware.EncryptedHeaderName, out var encryptedFlags)
            .Should().BeTrue();
        encryptedFlags.Should().Contain("1");

        var envelope = await apiResponse.Content.ReadFromJsonAsync<EncryptedPayloadEnvelope>(JsonOptions);
        envelope.Should().NotBeNull();
        envelope!.V.Should().Be(1);

        var plaintext = DecryptEnvelope(aesKey, handshake.SessionId, envelope);
        var decryptedApi = JsonSerializer.Deserialize<ApiResponse<object>>(plaintext, JsonOptions);
        decryptedApi.Should().NotBeNull();
        decryptedApi!.Success.Should().BeTrue();
    }

    [Fact]
    public async Task ExpiredOrUnknownSession_Returns428PreconditionRequired()
    {
        using var factory = fixture.WithWebHostBuilder(builder =>
        {
            builder.ConfigureAppConfiguration((_, cfg) =>
            {
                cfg.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["PayloadEncryptionSettings:Enabled"] = "true",
                    ["PayloadEncryptionSettings:RequireEncryption"] = "false"
                });
            });
        });

        var client = factory.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/topics");
        request.Headers.Add(PayloadEncryptionMiddleware.SessionHeaderName, Guid.NewGuid().ToString("N"));

        var response = await client.SendAsync(request);
        response.StatusCode.Should().Be(HttpStatusCode.PreconditionRequired);
        response.Headers.TryGetValues(PayloadEncryptionMiddleware.SessionExpiredHeaderName, out var expiredFlags)
            .Should().BeTrue();
        expiredFlags.Should().Contain("1");
    }

    [Fact]
    public async Task RequireEncryption_WithoutSessionHeader_Returns428_WhileHealthRemainsExcluded()
    {
        using var factory = fixture.WithWebHostBuilder(builder =>
        {
            builder.ConfigureAppConfiguration((_, cfg) =>
            {
                cfg.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["PayloadEncryptionSettings:Enabled"] = "true",
                    ["PayloadEncryptionSettings:RequireEncryption"] = "true"
                });
            });
        });

        var client = factory.CreateClient();

        var topicsResponse = await client.GetAsync("/api/topics");
        topicsResponse.StatusCode.Should().Be(HttpStatusCode.PreconditionRequired);

        var healthResponse = await client.GetAsync("/health/live");
        healthResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        healthResponse.Headers.Contains(PayloadEncryptionMiddleware.EncryptedHeaderName).Should().BeFalse();
    }

    private static byte[] DecryptEnvelope(byte[] aesKey, string sessionId, EncryptedPayloadEnvelope envelope)
    {
        var iv = Convert.FromBase64String(envelope.Iv);
        var combined = Convert.FromBase64String(envelope.D);
        var ciphertext = combined.AsSpan(0, combined.Length - 16);
        var tag = combined.AsSpan(combined.Length - 16, 16);
        var aad = Encoding.UTF8.GetBytes($"{sessionId}:{envelope.Ts}");

        var plaintext = new byte[ciphertext.Length];
        using var aesGcm = new AesGcm(aesKey, 16);
        aesGcm.Decrypt(iv, ciphertext, tag, plaintext, aad);
        return plaintext;
    }
}
