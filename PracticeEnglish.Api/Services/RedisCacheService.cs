using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.Extensions.Options;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;
using StackExchange.Redis;

namespace PracticeEnglish.Api.Services;

public sealed class RedisCacheService : IRedisCacheService, IDisposable
{
    private const int LockStripeCount = 64;
    private static readonly JsonSerializerOptions JsonOptions = CreateJsonOptions();

    private static JsonSerializerOptions CreateJsonOptions()
    {
        var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);
        options.Converters.Add(new ReadOnlySetJsonConverterFactory());
        return options;
    }

    private readonly IConnectionMultiplexer _mux;
    private readonly RedisSettings _settings;
    private readonly ILogger<RedisCacheService> _logger;
    private readonly SemaphoreSlim[] _locks;

    public RedisCacheService(
        IConnectionMultiplexer mux,
        IOptions<RedisSettings> settings,
        ILogger<RedisCacheService> logger)
    {
        _mux = mux;
        _settings = settings.Value;
        _logger = logger;
        _locks = new SemaphoreSlim[LockStripeCount];
        for (var i = 0; i < LockStripeCount; i++)
        {
            _locks[i] = new SemaphoreSlim(1, 1);
        }
    }

    public async Task<T?> GetAsync<T>(string key, CancellationToken ct = default)
    {
        if (!_mux.IsConnected)
            return default;

        try
        {
            var db = _mux.GetDatabase();
            var value = await db.StringGetAsync(Prefix(key));
            if (value.IsNullOrEmpty)
                return default;

            return JsonSerializer.Deserialize<T>((string)value!, JsonOptions);
        }
        catch (Exception ex) when (ex is RedisException or TimeoutException)
        {
            _logger.LogWarning(ex, "Redis GET failed for key {CacheKey}. Falling back.", key);
            return default;
        }
        catch (Exception ex) when (ex is JsonException or NotSupportedException)
        {
            _logger.LogError(
                ex,
                "Redis deserialize failed for key {CacheKey} (type {Type}). Evicting stale entry.",
                key,
                typeof(T).Name);
            await RemoveAsync(key, ct);
            return default;
        }
    }

    public async Task SetAsync<T>(
        string key,
        T value,
        TimeSpan? expiration = null,
        IEnumerable<string>? tags = null,
        CancellationToken ct = default)
    {
        if (!_mux.IsConnected || value is null)
            return;

        var ttl = expiration ?? TimeSpan.FromMinutes(_settings.DefaultExpirationMinutes);
        var prefixedKey = Prefix(key);
        var payload = JsonSerializer.Serialize(value, JsonOptions);

        try
        {
            var db = _mux.GetDatabase();
            var tagList = tags?
                .Where(t => !string.IsNullOrWhiteSpace(t))
                .Distinct(StringComparer.Ordinal)
                .ToList();

            if (tagList is { Count: > 0 })
            {
                var batch = db.CreateBatch();
                var tasks = new List<Task>(1 + tagList.Count * 2)
                {
                    batch.StringSetAsync(prefixedKey, payload, ttl)
                };

                var tagTtl = ttl + TimeSpan.FromMinutes(5);
                foreach (var tag in tagList)
                {
                    var prefixedTag = Prefix(tag);
                    tasks.Add(batch.SetAddAsync(prefixedTag, prefixedKey));
                    tasks.Add(batch.KeyExpireAsync(prefixedTag, tagTtl));
                }

                batch.Execute();
                await Task.WhenAll(tasks);
            }
            else
            {
                await db.StringSetAsync(prefixedKey, payload, ttl);
            }
        }
        catch (Exception ex) when (ex is RedisException or TimeoutException)
        {
            _logger.LogWarning(ex, "Redis SET failed for key {CacheKey}. Continuing without cache.", key);
        }
    }

    public async Task<T> GetOrSetAsync<T>(
        string key,
        Func<CancellationToken, Task<T>> factory,
        TimeSpan? expiration = null,
        IEnumerable<string>? tags = null,
        CancellationToken ct = default)
    {
        var cached = await GetAsync<T>(key, ct);
        if (cached is not null)
            return cached;

        var gate = GetLock(key);
        await gate.WaitAsync(ct);
        try
        {
            cached = await GetAsync<T>(key, ct);
            if (cached is not null)
                return cached;

            var computed = await factory(ct);
            if (computed is not null)
            {
                await SetAsync(key, computed, expiration, tags, ct);
            }

            return computed;
        }
        finally
        {
            gate.Release();
        }
    }

    public async Task RemoveAsync(string key, CancellationToken ct = default)
    {
        if (!_mux.IsConnected || string.IsNullOrWhiteSpace(key))
            return;

        try
        {
            var db = _mux.GetDatabase();
            await db.KeyDeleteAsync(Prefix(key));
        }
        catch (Exception ex) when (ex is RedisException or TimeoutException)
        {
            _logger.LogWarning(ex, "Redis DEL failed for key {CacheKey}.", key);
        }
    }

    public async Task RemoveByTagAsync(string tag, CancellationToken ct = default)
    {
        if (!_mux.IsConnected || string.IsNullOrWhiteSpace(tag))
            return;

        var prefixedTag = Prefix(tag);
        try
        {
            var db = _mux.GetDatabase();
            var members = await db.SetMembersAsync(prefixedTag);
            var keysToDelete = new RedisKey[members.Length + 1];
            for (var i = 0; i < members.Length; i++)
            {
                keysToDelete[i] = (string)members[i]!;
            }
            keysToDelete[members.Length] = prefixedTag;

            await db.KeyDeleteAsync(keysToDelete, CommandFlags.FireAndForget);
        }
        catch (Exception ex) when (ex is RedisException or TimeoutException)
        {
            _logger.LogWarning(ex, "Redis tag invalidation failed for tag {CacheTag}.", tag);
        }
    }

    private string Prefix(string key) => $"{_settings.InstancePrefix}{key}";

    private SemaphoreSlim GetLock(string key)
    {
        var hash = StringComparer.Ordinal.GetHashCode(key);
        var idx = (hash & 0x7FFFFFFF) % LockStripeCount;
        return _locks[idx];
    }

    public void Dispose()
    {
        foreach (var gate in _locks)
        {
            gate.Dispose();
        }
    }
}

public sealed class NoopRedisCacheService : IRedisCacheService
{
    public Task<T?> GetAsync<T>(string key, CancellationToken ct = default)
        => Task.FromResult<T?>(default);

    public Task SetAsync<T>(
        string key,
        T value,
        TimeSpan? expiration = null,
        IEnumerable<string>? tags = null,
        CancellationToken ct = default)
        => Task.CompletedTask;

    public Task<T> GetOrSetAsync<T>(
        string key,
        Func<CancellationToken, Task<T>> factory,
        TimeSpan? expiration = null,
        IEnumerable<string>? tags = null,
        CancellationToken ct = default)
        => factory(ct);

    public Task RemoveAsync(string key, CancellationToken ct = default)
        => Task.CompletedTask;

    public Task RemoveByTagAsync(string tag, CancellationToken ct = default)
        => Task.CompletedTask;
}

file sealed class ReadOnlySetJsonConverterFactory : JsonConverterFactory
{
    public override bool CanConvert(Type typeToConvert)
        => typeToConvert.IsGenericType
        && typeToConvert.GetGenericTypeDefinition() == typeof(IReadOnlySet<>);

    public override JsonConverter CreateConverter(Type typeToConvert, JsonSerializerOptions options)
    {
        var elementType = typeToConvert.GetGenericArguments()[0];
        var converterType = typeof(ReadOnlySetJsonConverter<>).MakeGenericType(elementType);
        return (JsonConverter)Activator.CreateInstance(converterType)!;
    }

    private sealed class ReadOnlySetJsonConverter<TElement> : JsonConverter<IReadOnlySet<TElement>>
    {
        public override IReadOnlySet<TElement>? Read(
            ref Utf8JsonReader reader,
            Type typeToConvert,
            JsonSerializerOptions options)
        {
            if (reader.TokenType == JsonTokenType.Null)
                return null;

            var items = JsonSerializer.Deserialize<List<TElement>>(ref reader, options);
            if (items is null)
                return null;

            var comparer = typeof(TElement) == typeof(string)
                ? (IEqualityComparer<TElement>)(object)StringComparer.Ordinal
                : EqualityComparer<TElement>.Default;

            return new HashSet<TElement>(items, comparer).AsReadOnly();
        }

        public override void Write(
            Utf8JsonWriter writer,
            IReadOnlySet<TElement> value,
            JsonSerializerOptions options)
        {
            JsonSerializer.Serialize(writer, value, typeof(IEnumerable<TElement>), options);
        }
    }
}
