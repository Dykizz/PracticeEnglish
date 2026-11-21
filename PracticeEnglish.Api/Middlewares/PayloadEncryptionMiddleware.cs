using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.Extensions.Options;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Middlewares;

public sealed class PayloadEncryptionMiddleware(
    RequestDelegate next,
    IOptions<PayloadEncryptionSettings> options)
{
    public const string SessionHeaderName = "X-Crypto-Session";
    public const string EncryptedHeaderName = "X-Payload-Encrypted";
    public const string SessionExpiredHeaderName = "X-Crypto-Session-Expired";

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    private readonly PayloadEncryptionSettings _settings = options.Value;

    public async Task InvokeAsync(HttpContext context, ICryptoSessionService cryptoService)
    {
        if (!_settings.Enabled
            || HttpMethods.IsOptions(context.Request.Method)
            || IsExcludedPath(context.Request.Path))
        {
            await next(context);
            return;
        }

        var sessionId = context.Request.Headers[SessionHeaderName].FirstOrDefault()?.Trim();
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            if (_settings.RequireEncryption)
            {
                await WriteSessionRequiredAsync(context, "Yêu cầu thiết lập phiên mã hóa.", "CRYPTO_SESSION_REQUIRED");
                return;
            }

            await next(context);
            return;
        }

        var sessionKey = await cryptoService.GetSessionKeyAsync(sessionId, context.RequestAborted);
        if (sessionKey is null)
        {
            await WriteSessionRequiredAsync(context, "Phiên mã hóa đã hết hạn hoặc không hợp lệ.", "CRYPTO_SESSION_EXPIRED");
            return;
        }

        var originalBody = context.Response.Body;
        await using var buffer = new MemoryStream();
        context.Response.Body = buffer;

        try
        {
            await next(context);

            if (ShouldEncryptResponse(context, buffer.Length))
            {
                var plaintext = buffer.GetBuffer().AsSpan(0, (int)buffer.Length);
                var envelope = cryptoService.EncryptPayload(sessionKey, sessionId, plaintext);
                var encryptedBytes = JsonSerializer.SerializeToUtf8Bytes(envelope, JsonOptions);

                context.Response.Headers[EncryptedHeaderName] = "1";
                context.Response.ContentType = "application/json; charset=utf-8";
                context.Response.ContentLength = encryptedBytes.Length;

                await originalBody.WriteAsync(encryptedBytes, context.RequestAborted);
            }
            else if (buffer.Length > 0)
            {
                buffer.Position = 0;
                await buffer.CopyToAsync(originalBody, context.RequestAborted);
            }
        }
        finally
        {
            CryptographicOperations.ZeroMemory(sessionKey);
            context.Response.Body = originalBody;
        }
    }

    private bool IsExcludedPath(PathString path)
    {
        foreach (var prefix in _settings.ExcludedPathPrefixes)
        {
            if (!string.IsNullOrWhiteSpace(prefix)
                && path.StartsWithSegments(prefix, StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }
        }

        return false;
    }

    private static bool ShouldEncryptResponse(HttpContext context, long bodyLength)
    {
        if (bodyLength <= 0 || context.Response.HasStarted)
        {
            return false;
        }

        var statusCode = context.Response.StatusCode;
        if (statusCode == StatusCodes.Status204NoContent || statusCode == StatusCodes.Status304NotModified)
        {
            return false;
        }

        var contentType = context.Response.ContentType;
        return !string.IsNullOrWhiteSpace(contentType)
            && contentType.Contains("application/json", StringComparison.OrdinalIgnoreCase);
    }

    private static async Task WriteSessionRequiredAsync(HttpContext context, string message, string errorCode)
    {
        context.Response.StatusCode = StatusCodes.Status428PreconditionRequired;
        context.Response.ContentType = "application/json; charset=utf-8";
        context.Response.Headers[SessionExpiredHeaderName] = "1";

        var response = ApiResponse.FailureResult(message, [errorCode]);
        await context.Response.WriteAsync(
            JsonSerializer.Serialize(response, JsonOptions),
            context.RequestAborted);
    }
}
