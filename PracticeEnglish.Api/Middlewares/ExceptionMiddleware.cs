using System.Net;
using System.Text.Json;
using Google.Apis.Auth;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Middlewares;

public class ExceptionMiddleware(
    RequestDelegate next,
    ILogger<ExceptionMiddleware> logger,
    IHostEnvironment env,
    IOpsNotifier opsNotifier)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested)
        {
            logger.LogInformation("Client đã hủy yêu cầu {Method} {Path}.", context.Request.Method, context.Request.Path);
        }
        catch (AppException ex)
        {
            logger.LogWarning("Lỗi nghiệp vụ ({StatusCode}) {Method} {Path}: {Message}",
                (int)ex.StatusCode, context.Request.Method, context.Request.Path, ex.Message);
            await HandleExceptionAsync(context, ex);
        }
        catch (Exception ex) when (ex is UnauthorizedAccessException or InvalidJwtException or KeyNotFoundException)
        {
            logger.LogWarning("Yêu cầu không hợp lệ {Method} {Path}: {Message}",
                context.Request.Method, context.Request.Path, ex.Message);
            await HandleExceptionAsync(context, ex);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Đã xảy ra lỗi unhandled: {Message}", ex.Message);
            var statusCode = await HandleExceptionAsync(context, ex);
            if (statusCode == HttpStatusCode.InternalServerError)
            {
                _ = opsNotifier.NotifyErrorAsync(context.Request.Method, context.Request.Path, ex, CancellationToken.None);
            }
        }
    }

    private async Task<HttpStatusCode> HandleExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/json";

        var statusCode = HttpStatusCode.InternalServerError;
        var message = "Đã xảy ra lỗi từ hệ thống. Vui lòng thử lại sau.";
        List<string>? errors = null;

        switch (exception)
        {
            case AppException appEx:
                statusCode = appEx.StatusCode;
                message = appEx.Message;
                errors = appEx.Errors;
                break;

            case InvalidJwtException:
                statusCode = HttpStatusCode.Unauthorized;
                message = "Token Google không hợp lệ hoặc đã hết hạn.";
                break;

            case UnauthorizedAccessException:
                statusCode = HttpStatusCode.Unauthorized;
                message = string.IsNullOrWhiteSpace(exception.Message) ? "Phiên đăng nhập không hợp lệ." : exception.Message;
                break;

            case KeyNotFoundException:
                statusCode = HttpStatusCode.NotFound;
                message = exception.Message;
                break;

            case Microsoft.SemanticKernel.HttpOperationException httpEx when httpEx.StatusCode == HttpStatusCode.ServiceUnavailable || (int?)httpEx.StatusCode == 503:
            case Exception ex when ex.Message.Contains("503") || ex.InnerException?.Message.Contains("503") == true:
                statusCode = HttpStatusCode.BadRequest;
                message = "Máy chủ Google AI hiện đang quá tải (503 Service Unavailable). Vui lòng thử lại sau giây lát.";
                break;

            case Microsoft.SemanticKernel.HttpOperationException httpEx when httpEx.StatusCode == HttpStatusCode.TooManyRequests || (int?)httpEx.StatusCode == 429:
                statusCode = HttpStatusCode.BadRequest;
                message = "Hệ thống AI đạt giới hạn lượt yêu cầu trong thời gian ngắn (429). Vui lòng đợi vài giây và thử lại.";
                break;

            default:
                if (env.IsDevelopment())
                {
                    message = exception.Message;
                    errors = [exception.StackTrace ?? string.Empty];
                }
                break;
        }

        context.Response.StatusCode = (int)statusCode;

        var response = ApiResponse.FailureResult(message, errors);
        var jsonOptions = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        };

        await context.Response.WriteAsync(JsonSerializer.Serialize(response, jsonOptions));
        return statusCode;
    }
}
