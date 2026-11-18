using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Authorization.Policy;
using PracticeEnglish.Api.DTOs.Common;

namespace PracticeEnglish.Api.Authorization;

public sealed class PermissionAuthorizationResultHandler : IAuthorizationMiddlewareResultHandler
{
    private readonly AuthorizationMiddlewareResultHandler _defaultHandler = new();

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public async Task HandleAsync(
        RequestDelegate next,
        HttpContext context,
        AuthorizationPolicy policy,
        PolicyAuthorizationResult authorizeResult)
    {
        if (authorizeResult.Forbidden)
        {
            var reasonText = authorizeResult.AuthorizationFailure?.FailureReasons
                .Select(r => r.Message)
                .FirstOrDefault(m => !string.IsNullOrWhiteSpace(m));

            var errorCode = PermissionAuthorizationHandler.PermissionDeniedCode;
            var message = "Bạn không có quyền thực hiện thao tác này.";

            if (!string.IsNullOrWhiteSpace(reasonText))
            {
                var separatorIdx = reasonText.IndexOf(':');
                if (separatorIdx > 0)
                {
                    errorCode = reasonText[..separatorIdx];
                    message = reasonText[(separatorIdx + 1)..];
                }
                else
                {
                    message = reasonText;
                }
            }

            context.Response.StatusCode = (int)HttpStatusCode.Forbidden;
            context.Response.ContentType = "application/json";

            var response = ApiResponse.FailureResult(message, [errorCode]);
            await context.Response.WriteAsync(JsonSerializer.Serialize(response, JsonOptions));
            return;
        }

        await _defaultHandler.HandleAsync(next, context, policy, authorizeResult);
    }
}
