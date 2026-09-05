using System.Net;
using System.Text.Json;
using Google.Apis.Auth;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Exceptions;

namespace PracticeEnglish.Api.Middlewares;

public class ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger, IHostEnvironment env)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Đã xảy ra lỗi unhandled: {Message}", ex.Message);
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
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
    }
}
