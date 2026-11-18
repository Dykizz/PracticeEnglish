namespace PracticeEnglish.Api.Helpers;

public sealed class RedisSettings
{
    public const string SectionName = "RedisSettings";

    public bool Enabled { get; set; } = true;
    public string ConnectionString { get; set; } = "localhost:6379,abortConnect=false,connectTimeout=2000,syncTimeout=2000";
    public string InstancePrefix { get; set; } = "pe:";
    public int DefaultExpirationMinutes { get; set; } = 30;
}
