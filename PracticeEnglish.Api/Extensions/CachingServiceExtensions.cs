using Microsoft.Extensions.Options;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Services;
using StackExchange.Redis;

namespace PracticeEnglish.Api.Extensions;

public static class CachingServiceExtensions
{
    public static IServiceCollection AddRedisCaching(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var section = configuration.GetSection(RedisSettings.SectionName);
        services.Configure<RedisSettings>(section);

        var settings = section.Get<RedisSettings>() ?? new RedisSettings();

        if (!settings.Enabled || string.IsNullOrWhiteSpace(settings.ConnectionString))
        {
            services.AddSingleton<IRedisCacheService, NoopRedisCacheService>();
            return services;
        }

        services.AddSingleton<IConnectionMultiplexer>(sp =>
        {
            var opts = sp.GetRequiredService<IOptions<RedisSettings>>().Value;
            var configOptions = ConfigurationOptions.Parse(opts.ConnectionString);
            configOptions.AbortOnConnectFail = false;
            return ConnectionMultiplexer.Connect(configOptions);
        });

        services.AddSingleton<IRedisCacheService, RedisCacheService>();
        return services;
    }
}
