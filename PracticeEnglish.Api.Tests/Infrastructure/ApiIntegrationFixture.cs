using System.Net.Http.Headers;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.SemanticKernel;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Services;
using Testcontainers.PostgreSql;
using Testcontainers.Redis;
using Xunit;

namespace PracticeEnglish.Api.Tests.Infrastructure;

public sealed class ApiIntegrationFixture : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly PostgreSqlContainer _postgres = new PostgreSqlBuilder()
        .WithImage("postgres:16-alpine")
        .WithDatabase("practice_english_test")
        .WithUsername("postgres")
        .WithPassword("postgres")
        .Build();

    private readonly RedisContainer _redis = new RedisBuilder()
        .WithImage("redis:7-alpine")
        .Build();

    public async Task InitializeAsync()
    {
        await Task.WhenAll(_postgres.StartAsync(), _redis.StartAsync());

        Environment.SetEnvironmentVariable("ConnectionStrings__DefaultConnection", _postgres.GetConnectionString());
        Environment.SetEnvironmentVariable("RedisSettings__Enabled", "true");
        Environment.SetEnvironmentVariable("RedisSettings__ConnectionString", _redis.GetConnectionString());
        Environment.SetEnvironmentVariable("RedisSettings__InstancePrefix", "pe_test:");
        Environment.SetEnvironmentVariable("JwtSettings__Key", "IntegrationTestJwtSecretKey_AtLeast32CharactersLong!");
        Environment.SetEnvironmentVariable("JwtSettings__Issuer", "PracticeEnglishTest");
        Environment.SetEnvironmentVariable("JwtSettings__Audience", "PracticeEnglishTestClient");
        Environment.SetEnvironmentVariable("JwtSettings__AccessTokenExpirationMinutes", "15");
        Environment.SetEnvironmentVariable("JwtSettings__RefreshTokenExpirationDays", "7");
        Environment.SetEnvironmentVariable("AiSettings__ActiveProvider", "gemini");
        Environment.SetEnvironmentVariable("AiSettings__Gemini__ApiKey", "test-gemini-key");
        Environment.SetEnvironmentVariable("CloudflareR2__AccountId", "test-account");
        Environment.SetEnvironmentVariable("CloudflareR2__AccessKeyId", "test-access");
        Environment.SetEnvironmentVariable("CloudflareR2__SecretAccessKey", "test-secret");
        Environment.SetEnvironmentVariable("CloudflareR2__BucketName", "test-bucket");
        Environment.SetEnvironmentVariable("CloudflareR2__PublicCustomDomain", "https://cdn.test.local");
        Environment.SetEnvironmentVariable("OpsAlerts__TelegramBotToken", "");
        Environment.SetEnvironmentVariable("OpsAlerts__TelegramChatId", "");
        Environment.SetEnvironmentVariable("Database__AutoMigrate", "true");

        _ = Services;
    }

    public new async Task DisposeAsync()
    {
        await base.DisposeAsync();
        await Task.WhenAll(_postgres.DisposeAsync().AsTask(), _redis.DisposeAsync().AsTask());
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");

        builder.ConfigureAppConfiguration((_, config) =>
        {
            config.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:DefaultConnection"] = _postgres.GetConnectionString(),
                ["RedisSettings:Enabled"] = "true",
                ["RedisSettings:ConnectionString"] = _redis.GetConnectionString(),
                ["RedisSettings:InstancePrefix"] = "pe_test:",
                ["JwtSettings:Key"] = "IntegrationTestJwtSecretKey_AtLeast32CharactersLong!",
                ["JwtSettings:Issuer"] = "PracticeEnglishTest",
                ["JwtSettings:Audience"] = "PracticeEnglishTestClient",
                ["JwtSettings:AccessTokenExpirationMinutes"] = "15",
                ["JwtSettings:RefreshTokenExpirationDays"] = "7",
                ["AiSettings:ActiveProvider"] = "gemini",
                ["AiSettings:Gemini:ApiKey"] = "test-gemini-key",
                ["CloudflareR2:AccountId"] = "test-account",
                ["CloudflareR2:AccessKeyId"] = "test-access",
                ["CloudflareR2:SecretAccessKey"] = "test-secret",
                ["CloudflareR2:BucketName"] = "test-bucket",
                ["CloudflareR2:PublicCustomDomain"] = "https://cdn.test.local",
                ["OpsAlerts:TelegramBotToken"] = "",
                ["OpsAlerts:TelegramChatId"] = "",
                ["Database:AutoMigrate"] = "true"
            });
        });

        builder.ConfigureTestServices(services =>
        {
            services.RemoveAll<IAiEvaluationEngine>();
            services.AddScoped<IAiEvaluationEngine, FakeAiEvaluationEngine>();

            services.RemoveAll<IKokoroTtsService>();
            services.AddSingleton<IKokoroTtsService, FakeKokoroTtsService>();

            services.RemoveAll<IStorageService>();
            services.AddScoped<IStorageService, FakeStorageService>();

            services.RemoveAll<IOpsNotifier>();
            services.AddSingleton<IOpsNotifier, NoopOpsNotifier>();
        });
    }

    public async Task<(AppUser User, string Token)> CreateUserWithTokenAsync(string role = AppRoles.User)
    {
        using var scope = Services.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();
        var tokenService = scope.ServiceProvider.GetRequiredService<ITokenService>();

        var email = $"test_{Guid.NewGuid():N}@example.com";
        var user = new AppUser
        {
            UserName = email,
            Email = email,
            FullName = $"Test {role}",
            IsActive = true
        };

        var createResult = await userManager.CreateAsync(user, "TestPass123!");
        if (!createResult.Succeeded)
        {
            throw new InvalidOperationException(string.Join(", ", createResult.Errors.Select(e => e.Description)));
        }

        await userManager.AddToRoleAsync(user, role);
        var roles = await userManager.GetRolesAsync(user);
        var token = tokenService.CreateToken(user, Guid.NewGuid(), roles);
        return (user, token);
    }

    public async Task<(HttpClient Client, AppUser User)> CreateAuthenticatedClientAsync(string role = AppRoles.User)
    {
        var (user, token) = await CreateUserWithTokenAsync(role);
        var client = CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return (client, user);
    }

    private sealed class FakeAiEvaluationEngine : IAiEvaluationEngine
    {
        public Task<T?> EvaluateAsync<T>(
            string systemMessage,
            string userPrompt,
            float temperature = 0.2f,
            CancellationToken cancellationToken = default,
            AiUsageContext? usageContext = null) where T : class
            => Task.FromResult<T?>(Activator.CreateInstance<T>());

        public Task<T?> EvaluateWithMediaAsync<T>(
            string systemMessage,
            string userPrompt,
            IEnumerable<KernelContent> mediaItems,
            float temperature = 0.2f,
            CancellationToken cancellationToken = default,
            AiUsageContext? usageContext = null) where T : class
            => Task.FromResult<T?>(Activator.CreateInstance<T>());
    }

    private sealed class FakeKokoroTtsService : IKokoroTtsService
    {
        public Task<byte[]> SynthesizeSpeechAsync(
            string text,
            float speed = 1.0f,
            string format = "opus",
            CancellationToken cancellationToken = default)
            => Task.FromResult(new byte[] { 1, 2, 3, 4 });
    }

    private sealed class FakeStorageService : IStorageService
    {
        public Task<string> UploadAsync(IFormFile file, string folder = "general", CancellationToken cancellationToken = default)
            => Task.FromResult($"https://cdn.test.local/{folder}/{file.FileName}");

        public Task<string> UploadAsync(byte[] bytes, string fileName, string contentType, string folder = "general", CancellationToken cancellationToken = default)
            => Task.FromResult($"https://cdn.test.local/{folder}/{fileName}");

        public Task DeleteAsync(string fileUrl, CancellationToken cancellationToken = default)
            => Task.CompletedTask;

        public Task DeleteRangeAsync(IEnumerable<string> fileUrls, CancellationToken cancellationToken = default)
            => Task.CompletedTask;

        public PresignedUrlResult GetPresignedUploadUrl(string fileName, string folder = "general", string? contentType = null, int expiresInMinutes = 15)
            => new($"https://upload.test.local/{folder}/{fileName}", $"https://cdn.test.local/{folder}/{fileName}");
    }
}

[CollectionDefinition(Name)]
public sealed class IntegrationTestCollection : ICollectionFixture<ApiIntegrationFixture>
{
    public const string Name = "IntegrationTests";
}
