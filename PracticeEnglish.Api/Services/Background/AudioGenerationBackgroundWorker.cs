using PracticeEnglish.Api.DTOs.AudioJobs;
using PracticeEnglish.Api.Services.Background.Handlers;

namespace PracticeEnglish.Api.Services.Background;

public class AudioGenerationBackgroundWorker(
    AudioGenerationQueue queue,
    AudioJobStateStore stateStore,
    IServiceScopeFactory scopeFactory,
    ILogger<AudioGenerationBackgroundWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        logger.LogInformation("AudioGenerationBackgroundWorker đã khởi động thành công.");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                var request = await queue.DequeueAsync(stoppingToken);

                var tracker = stateStore.GetTracker(request.JobId);
                if (tracker == null)
                {
                    logger.LogWarning("Không tìm thấy AudioJobTracker cho JobId: {JobId}. Bỏ qua tác vụ.", request.JobId);
                    continue;
                }

                if (tracker.Status == AudioJobStatus.Cancelled)
                {
                    logger.LogInformation("Job {JobId} đã bị hủy trước khi bắt đầu thực thi.", request.JobId);
                    continue;
                }

                using var scope = scopeFactory.CreateScope();
                var handlers = scope.ServiceProvider.GetServices<IAudioJobHandler>();
                var handler = handlers.FirstOrDefault(h => h.TargetType == request.TargetType);

                if (handler == null)
                {
                    tracker.Status = AudioJobStatus.Failed;
                    tracker.ErrorMessage = $"Không tìm thấy handler xử lý cho loại tác vụ: {request.TargetType}";
                    tracker.CompletedAt = DateTime.UtcNow;
                    stateStore.PublishUpdate(tracker);
                    logger.LogError("Không tìm thấy handler xử lý cho loại tác vụ: {TargetType}", request.TargetType);
                    continue;
                }

                logger.LogInformation("Bắt đầu thực thi Job {JobId} (Target: {TargetType}, ID: {TargetId})",
                    request.JobId, request.TargetType, request.TargetId);

                await handler.ExecuteAsync(request, tracker, stoppingToken);

                logger.LogInformation("Hoàn thành xử lý Job {JobId} với trạng thái: {Status} (Xong: {Completed}/{Total})",
                    request.JobId, tracker.Status, tracker.Completed, tracker.Total);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Lỗi ngoài ý muốn trong vòng lặp AudioGenerationBackgroundWorker.");
            }
        }

        logger.LogInformation("AudioGenerationBackgroundWorker đang dừng lại.");
    }
}

