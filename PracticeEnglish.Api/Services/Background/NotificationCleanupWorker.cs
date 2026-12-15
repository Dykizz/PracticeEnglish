using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services.Background;

public class NotificationCleanupWorker(
    IServiceScopeFactory scopeFactory,
    ILogger<NotificationCleanupWorker> logger) : BackgroundService
{
    private static readonly TimeSpan CleanupInterval = TimeSpan.FromHours(6);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        try
        {
            await Task.Delay(TimeSpan.FromSeconds(30), stoppingToken);
            await RunCleanupAsync(stoppingToken);

            using var timer = new PeriodicTimer(CleanupInterval);
            while (await timer.WaitForNextTickAsync(stoppingToken))
            {
                await RunCleanupAsync(stoppingToken);
            }
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
        {
            // Tắt ứng dụng bình thường
        }
    }

    private async Task RunCleanupAsync(CancellationToken cancellationToken)
    {
        try
        {
            using var scope = scopeFactory.CreateScope();
            var notificationService = scope.ServiceProvider.GetRequiredService<INotificationService>();
            var cleanedCount = await notificationService.CleanupExpiredReadNotificationsAsync(cancellationToken);
            if (cleanedCount > 0)
            {
                logger.LogInformation(
                    "NotificationCleanupWorker đã tự động dọn {Count} thông báo đã đọc quá 7 ngày.",
                    cleanedCount);
            }
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            // Bỏ qua khi đang shutdown
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Lỗi khi chạy NotificationCleanupWorker dọn thông báo quá hạn.");
        }
    }
}
