namespace PracticeEnglish.Api.Interfaces;

public interface IOpsNotifier
{
    Task NotifyStartupAsync(string environmentName, CancellationToken ct = default);
    Task NotifyErrorAsync(string method, string path, Exception exception, CancellationToken ct = default);
}
