using System.Text.Json;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using PracticeEnglish.Api.Data;
using StackExchange.Redis;

namespace PracticeEnglish.Api.Extensions;

public static class HealthCheckExtensions
{
    public static IServiceCollection AddAppHealthChecks(this IServiceCollection services)
    {
        services.AddHealthChecks()
            .AddCheck<PostgresHealthCheck>("postgres", tags: ["ready"])
            .AddCheck<RedisHealthCheck>("redis", tags: ["ready"]);

        return services;
    }

    public static void MapAppHealthChecks(this WebApplication app)
    {
        app.MapHealthChecks("/health/live", new HealthCheckOptions
        {
            Predicate = _ => false
        }).AllowAnonymous().DisableRateLimiting();

        app.MapHealthChecks("/health/ready", new HealthCheckOptions
        {
            Predicate = check => check.Tags.Contains("ready"),
            ResponseWriter = WriteJsonResponseAsync
        }).AllowAnonymous().DisableRateLimiting();
    }

    private static Task WriteJsonResponseAsync(HttpContext context, HealthReport report)
    {
        context.Response.ContentType = "application/json; charset=utf-8";
        var payload = new
        {
            status = report.Status.ToString(),
            totalDurationMs = Math.Round(report.TotalDuration.TotalMilliseconds, 1),
            checks = report.Entries.ToDictionary(
                e => e.Key,
                e => new
                {
                    status = e.Value.Status.ToString(),
                    description = e.Value.Description
                })
        };
        return context.Response.WriteAsync(JsonSerializer.Serialize(payload));
    }

    private sealed class PostgresHealthCheck(AppDbContext dbContext) : IHealthCheck
    {
        public async Task<HealthCheckResult> CheckHealthAsync(
            HealthCheckContext context,
            CancellationToken cancellationToken = default)
        {
            try
            {
                var canConnect = await dbContext.Database.CanConnectAsync(cancellationToken);
                return canConnect
                    ? HealthCheckResult.Healthy("PostgreSQL reachable")
                    : HealthCheckResult.Unhealthy("PostgreSQL unreachable");
            }
            catch (Exception ex)
            {
                return HealthCheckResult.Unhealthy("PostgreSQL check failed", ex);
            }
        }
    }

    private sealed class RedisHealthCheck(IServiceProvider serviceProvider) : IHealthCheck
    {
        public Task<HealthCheckResult> CheckHealthAsync(
            HealthCheckContext context,
            CancellationToken cancellationToken = default)
        {
            var mux = serviceProvider.GetService<IConnectionMultiplexer>();
            if (mux is null)
            {
                return Task.FromResult(HealthCheckResult.Healthy("Redis disabled (Noop)"));
            }

            return Task.FromResult(mux.IsConnected
                ? HealthCheckResult.Healthy("Redis connected")
                : HealthCheckResult.Unhealthy("Redis disconnected"));
        }
    }
}
