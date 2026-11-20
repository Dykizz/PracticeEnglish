namespace PracticeEnglish.Api.Helpers;

public sealed class OpsAlertSettings
{
    public const string SectionName = "OpsAlerts";

    public string TelegramBotToken { get; set; } = string.Empty;
    public string TelegramChatId { get; set; } = string.Empty;
    public int ErrorThrottleMinutes { get; set; } = 10;
}
