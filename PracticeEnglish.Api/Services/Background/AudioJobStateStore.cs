using System.Collections.Concurrent;
using Microsoft.AspNetCore.SignalR;
using PracticeEnglish.Api.DTOs.AudioJobs;
using PracticeEnglish.Api.Hubs;

namespace PracticeEnglish.Api.Services.Background;

public class AudioJobTracker
{
    public Guid JobId { get; set; }
    public AudioJobTargetType TargetType { get; set; }
    public Guid TargetId { get; set; }
    public AudioJobStatus Status { get; set; } = AudioJobStatus.Pending;
    public int Total { get; set; }
    public int Completed { get; set; }
    public int Failed { get; set; }
    public string? CurrentItemName { get; set; }
    public string? ErrorMessage { get; set; }
    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
    public CancellationTokenSource Cts { get; } = new();

    public AudioJobStatusDto ToDto() => new(
        JobId,
        TargetType,
        TargetId,
        Status,
        Total,
        Completed,
        Failed,
        CurrentItemName,
        ErrorMessage,
        StartedAt,
        CompletedAt
    );
}

public class AudioJobStateStore(
    IHubContext<NotificationHub, INotificationClient>? hubContext = null,
    ILogger<AudioJobStateStore>? logger = null)
{
    private readonly ConcurrentDictionary<Guid, AudioJobTracker> _jobs = new();

    public void PublishUpdate(AudioJobTracker tracker)
    {
        if (hubContext is null)
            return;

        var dto = tracker.ToDto();
        _ = PublishUpdateAsync(dto);
    }

    private async Task PublishUpdateAsync(AudioJobStatusDto dto)
    {
        try
        {
            await hubContext!.Clients
                .Group(NotificationHub.AudioJobsStaffGroup)
                .AudioJobUpdated(dto);
        }
        catch (Exception ex)
        {
            logger?.LogWarning(ex, "Không thể đẩy tiến độ AudioJob {JobId} qua SignalR.", dto.JobId);
        }
    }

    public AudioJobTracker CreateJob(Guid jobId, AudioJobTargetType targetType, Guid targetId, int total)
    {
        // Hủy bỏ bất kỳ tiến trình nào đang chạy cho cùng đối tượng trước khi khởi tạo tiến trình mới
        CancelActiveJobByTarget(targetType, targetId);

        var tracker = new AudioJobTracker
        {
            JobId = jobId,
            TargetType = targetType,
            TargetId = targetId,
            Total = total,
            Status = AudioJobStatus.Pending,
            StartedAt = DateTime.UtcNow,
        };

        _jobs[jobId] = tracker;
        CleanOldJobs();
        PublishUpdate(tracker);
        return tracker;
    }

    public AudioJobStatusDto? GetJob(Guid jobId)
    {
        return _jobs.TryGetValue(jobId, out var tracker) ? tracker.ToDto() : null;
    }

    public IReadOnlyList<AudioJobStatusDto> GetActiveJobs(AudioJobTargetType? targetType = null)
    {
        return _jobs.Values
            .Where(j => (j.Status is AudioJobStatus.Pending or AudioJobStatus.Processing) &&
                        (targetType == null || j.TargetType == targetType))
            .OrderByDescending(j => j.StartedAt)
            .Select(j => j.ToDto())
            .ToList();
    }

    public AudioJobStatusDto? GetLatestJobByTarget(AudioJobTargetType targetType, Guid targetId)
    {
        return _jobs.Values
            .Where(j => j.TargetType == targetType && j.TargetId == targetId)
            .OrderByDescending(j => j.StartedAt)
            .Select(j => j.ToDto())
            .FirstOrDefault();
    }

    public AudioJobTracker? GetTracker(Guid jobId)
    {
        return _jobs.TryGetValue(jobId, out var tracker) ? tracker : null;
    }

    public bool CancelJob(Guid jobId)
    {
        if (_jobs.TryGetValue(jobId, out var tracker))
        {
            if (tracker.Status is AudioJobStatus.Pending or AudioJobStatus.Processing)
            {
                tracker.Cts.Cancel();
                tracker.Status = AudioJobStatus.Cancelled;
                tracker.CompletedAt = DateTime.UtcNow;
                PublishUpdate(tracker);
                return true;
            }
        }
        return false;
    }

    public bool CancelActiveJobByTarget(AudioJobTargetType targetType, Guid targetId)
    {
        var active = _jobs.Values.FirstOrDefault(j =>
            j.TargetType == targetType &&
            j.TargetId == targetId &&
            j.Status is AudioJobStatus.Pending or AudioJobStatus.Processing);

        if (active != null)
        {
            active.Cts.Cancel();
            active.Status = AudioJobStatus.Cancelled;
            active.CompletedAt = DateTime.UtcNow;
            PublishUpdate(active);
            return true;
        }

        return false;
    }

    private void CleanOldJobs()
    {
        if (_jobs.Count <= 200) return;

        var cutoff = DateTime.UtcNow.AddHours(-2);
        var oldJobIds = _jobs.Values
            .Where(j => j.CompletedAt != null && j.CompletedAt < cutoff)
            .Select(j => j.JobId)
            .ToList();

        foreach (var id in oldJobIds)
        {
            if (_jobs.TryRemove(id, out var tracker))
            {
                tracker.Cts.Dispose();
            }
        }
    }
}

