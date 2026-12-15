using System.Net.Http.Headers;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.SemanticKernel;
using System.Text.Json.Serialization;
using Amazon.S3;
using Microsoft.Extensions.Options;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Hubs;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Middlewares;
using PracticeEnglish.Api.Services;
using PracticeEnglish.Api.Services.Background;
using PracticeEnglish.Api.Services.Background.Handlers;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));

builder.Services.AddHttpClient();

builder.Services.AddIdentityCore<AppUser>(opt =>
{
    opt.Password.RequireDigit = false;
    opt.Password.RequireLowercase = false;
    opt.Password.RequireUppercase = false;
    opt.Password.RequireNonAlphanumeric = false;
    opt.Password.RequiredLength = 1;

    opt.User.RequireUniqueEmail = true;
})
.AddRoles<AppRole>()
.AddRoleManager<RoleManager<AppRole>>()
.AddEntityFrameworkStores<AppDbContext>();

builder.Services.AddRedisCaching(builder.Configuration);
builder.Services.AddMemoryCache();
builder.Services.AddAppHealthChecks();

builder.Services.Configure<OpsAlertSettings>(builder.Configuration.GetSection(OpsAlertSettings.SectionName));
var opsBotToken = builder.Configuration[$"{OpsAlertSettings.SectionName}:TelegramBotToken"];
var opsChatId = builder.Configuration[$"{OpsAlertSettings.SectionName}:TelegramChatId"];
if (!string.IsNullOrWhiteSpace(opsBotToken) && !string.IsNullOrWhiteSpace(opsChatId))
{
    builder.Services.AddHttpClient<IOpsNotifier, TelegramOpsNotifier>(client =>
    {
        client.Timeout = TimeSpan.FromSeconds(5);
    });
}
else
{
    builder.Services.AddSingleton<IOpsNotifier, NoopOpsNotifier>();
}

builder.Services.AddAppRateLimiting(builder.Configuration);
builder.Services.Configure<PayloadEncryptionSettings>(
    builder.Configuration.GetSection(PayloadEncryptionSettings.SectionName));
builder.Services.AddScoped<ICryptoSessionService, CryptoSessionService>();
builder.Services.AddScoped<IUserSecurityCacheService, UserSecurityCacheService>();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICreditService, CreditService>();
builder.Services.AddSingleton<IAuthorizationPolicyProvider, PermissionPolicyProvider>();
builder.Services.AddScoped<IAuthorizationHandler, PermissionAuthorizationHandler>();
builder.Services.AddSingleton<IAuthorizationMiddlewareResultHandler, PermissionAuthorizationResultHandler>();

builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IAccountService, AccountService>();
builder.Services.AddScoped<IAdminUserService, AdminUserService>();
builder.Services.AddScoped<IAdminRoleService, AdminRoleService>();
builder.Services.AddScoped<ITopicService, TopicService>();
builder.Services.AddScoped<IVocabularyService, VocabularyService>();
builder.Services.AddScoped<IDeckService, DeckService>();
builder.Services.AddScoped<ISrsStudyService, SrsStudyService>();
builder.Services.AddScoped<IArticleService, ArticleService>();
builder.Services.AddScoped<IArticleEvaluationService, ArticleEvaluationService>();
builder.Services.AddScoped<IArticleGenerationService, ArticleGenerationService>();
builder.Services.AddScoped<IPicturePracticeService, PicturePracticeService>();
builder.Services.AddScoped<IAiExecutionSettingsFactory, AiExecutionSettingsFactory>();
builder.Services.AddScoped<IAiEvaluationEngine, AiEvaluationEngine>();
builder.Services.AddScoped<IPictureEvaluationService, PictureEvaluationService>();
builder.Services.AddScoped<IPictureGenerationService, PictureGenerationService>();
builder.Services.AddScoped<ISpeakingPracticeGenerationService, SpeakingPracticeGenerationService>();
builder.Services.AddScoped<ISpeakingPracticeEvaluationService, SpeakingPracticeEvaluationService>();
builder.Services.AddScoped<ISpeakingPracticeService, SpeakingPracticeService>();
builder.Services.AddScoped<IToeicExamService, ToeicExamService>();
builder.Services.AddScoped<IToeicAnalyticsService, ToeicAnalyticsService>();
builder.Services.AddScoped<IToeicWrongAnswerService, ToeicWrongAnswerService>();
builder.Services.AddSingleton<StudyPresenceTracker>();
builder.Services.AddScoped<IAnalyticsService, AnalyticsService>();
builder.Services.AddScoped<IFeedbackService, FeedbackService>();
builder.Services.AddScoped<INotificationService, NotificationService>();

builder.Services.AddSignalR()
    .AddJsonProtocol(options =>
    {
        options.PayloadSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

// Cấu hình Cloudflare R2 Storage (Options Pattern & IAmazonS3 Singleton)
builder.Services.Configure<R2Settings>(builder.Configuration.GetSection(R2Settings.SectionName));

// Cấu hình Cloudflare Whisper Service (Typed HttpClient chuẩn .NET)
builder.Services.AddHttpClient<ICloudflareWhisperService, CloudflareWhisperService>((sp, client) =>
{
    var r2 = sp.GetRequiredService<IOptions<R2Settings>>().Value;
    var accountId = r2.AccountId?.Trim();
    var apiToken = r2.TokenValue?.Trim();

    if (!string.IsNullOrWhiteSpace(accountId))
    {
        client.BaseAddress = new Uri($"https://api.cloudflare.com/client/v4/accounts/{accountId}/ai/run/");
    }

    if (!string.IsNullOrWhiteSpace(apiToken))
    {
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiToken);
    }

    client.Timeout = TimeSpan.FromSeconds(60);
});
builder.Services.AddSingleton<IAmazonS3>(sp =>
{
    var r2 = sp.GetRequiredService<IOptions<R2Settings>>().Value;
    var config = new AmazonS3Config
    {
        ServiceURL = r2.ServiceUrl,
        AuthenticationRegion = "auto",
        ForcePathStyle = true
    };
    return new AmazonS3Client(r2.AccessKeyId, r2.SecretAccessKey, config);
});
builder.Services.AddScoped<IStorageService, R2StorageService>();

builder.Services.AddSingleton<IKokoroTtsService, KokoroTtsService>();

// Cấu hình Generic Audio Generation Background Engine
builder.Services.AddSingleton<AudioJobStateStore>();
builder.Services.AddSingleton<AudioGenerationQueue>();
builder.Services.AddScoped<IAudioJobHandler, DeckAudioJobHandler>();
builder.Services.AddScoped<IAudioJobHandler, ArticleAudioJobHandler>();
builder.Services.AddHostedService<AudioGenerationBackgroundWorker>();
builder.Services.AddHostedService<NotificationCleanupWorker>();

// Cấu hình Microsoft Semantic Kernel đa nhà cung cấp (Multi-provider)
var activeProvider = builder.Configuration["AiSettings:ActiveProvider"]?.ToLowerInvariant() ?? "gemini";
var kernelBuilder = builder.Services.AddKernel();

switch (activeProvider)
{
    case "openai":
        var openAiKey = builder.Configuration["AiSettings:OpenAI:ApiKey"];
        var openAiModel = builder.Configuration["AiSettings:OpenAI:Model"] ?? "gpt-6-luna";
        if (!string.IsNullOrWhiteSpace(openAiKey))
        {
            kernelBuilder.AddOpenAIChatCompletion(modelId: openAiModel, apiKey: openAiKey);
        }
        break;

    case "gemini":
    default:
        var geminiKey = builder.Configuration["AiSettings:Gemini:ApiKey"];
        var geminiModel = builder.Configuration["AiSettings:Gemini:Model"] ?? "gemini-3.1-flash-lite";
        if (!string.IsNullOrWhiteSpace(geminiKey))
        {
            kernelBuilder.AddGoogleAIGeminiChatCompletion(modelId: geminiModel, apiKey: geminiKey);
        }
        break;
}

var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = Encoding.UTF8.GetBytes(
    jwtSettings["Key"] ?? throw new InvalidOperationException("JwtSettings:Key is missing in appsettings.json"));

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(secretKey),
        ValidateIssuer = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidateAudience = true,
        ValidAudience = jwtSettings["Audience"],
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };

    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];
            if (!string.IsNullOrEmpty(accessToken) &&
                context.HttpContext.Request.Path.StartsWithSegments("/hubs", StringComparison.OrdinalIgnoreCase))
            {
                context.Token = accessToken;
            }

            return Task.CompletedTask;
        }
    };
});

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>();
if (allowedOrigins is null || allowedOrigins.Length == 0)
{
    allowedOrigins = ["http://localhost:4200", "http://localhost:3000", "http://localhost:5173"];
}

builder.Services.AddCors(options =>
{
    options.AddPolicy("CorsPolicy", policy =>
    {
        policy
            .WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials()
            .WithExposedHeaders(
                PayloadEncryptionMiddleware.EncryptedHeaderName,
                PayloadEncryptionMiddleware.SessionExpiredHeaderName);
    });
});

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    })
    .ConfigureApiBehaviorOptions(options =>
    {
        options.InvalidModelStateResponseFactory = context =>
        {
            var errors = context.ModelState
                .Where(e => e.Value?.Errors.Count > 0)
                .SelectMany(x => x.Value!.Errors)
                .Select(x => x.ErrorMessage)
                .ToList();

            var response = ApiResponse.FailureResult("Dữ liệu gửi lên không hợp lệ.", errors);
            return new BadRequestObjectResult(response);
        };
    });

var app = builder.Build();

app.UseForwardedHeaders();
app.UseMiddleware<ExceptionMiddleware>();
app.UseCors("CorsPolicy");
app.UseMiddleware<PayloadEncryptionMiddleware>();
app.UseAuthentication();
app.UseMiddleware<UserStatusMiddleware>();
app.UseRateLimiter();
app.UseAuthorization();
app.MapControllers();
app.MapHub<NotificationHub>("/hubs/notifications");
app.MapHub<PresenceHub>("/hubs/presence");
app.MapAppHealthChecks();

if (builder.Configuration.GetValue("Database:AutoMigrate", true))
{
    using var scope = app.Services.CreateScope();
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await context.Database.MigrateAsync();
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<AppRole>>();
    await DbInitializer.SeedAsync(context, roleManager);
}

app.Lifetime.ApplicationStarted.Register(() =>
{
    var notifier = app.Services.GetRequiredService<IOpsNotifier>();
    _ = notifier.NotifyStartupAsync(app.Environment.EnvironmentName, CancellationToken.None);
});

app.Run();

public partial class Program;
