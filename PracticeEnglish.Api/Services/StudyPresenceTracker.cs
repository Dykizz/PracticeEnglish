using System.Collections.Concurrent;
using Microsoft.AspNetCore.SignalR;
using PracticeEnglish.Api.DTOs.Analytics;
using PracticeEnglish.Api.Hubs;

namespace PracticeEnglish.Api.Services;

public sealed class StudyPresenceTracker(
    IHubContext<NotificationHub, INotificationClient>? hubContext = null,
    ILogger<StudyPresenceTracker>? logger = null) : IDisposable
{
    private static readonly TimeSpan BroadcastDebounce = TimeSpan.FromMilliseconds(1500);

    private sealed record PresenceEntry(
        string ActorKey,
        bool IsGuest,
        string Module,
        long UpdatedAtTicks);

    private sealed record VisitorEntry(
        string ActorKey,
        bool IsGuest);

    private readonly ConcurrentDictionary<string, PresenceEntry> _studyConnections = new(StringComparer.Ordinal);
    private readonly ConcurrentDictionary<string, VisitorEntry> _onlineVisitors = new(StringComparer.Ordinal);
    private readonly ConcurrentDictionary<string, string> _adminDashboardViewers = new(StringComparer.Ordinal);
    private readonly Lock _broadcastLock = new();
    private CancellationTokenSource? _pendingBroadcastCts;
    private bool _disposed;

    public void RegisterAdminDashboardViewer(string connectionId, string userId)
    {
        if (string.IsNullOrWhiteSpace(connectionId) || string.IsNullOrWhiteSpace(userId))
            return;

        _adminDashboardViewers[connectionId] = userId;
    }

    public void RemoveAdminDashboardViewer(string connectionId)
    {
        if (string.IsNullOrWhiteSpace(connectionId))
            return;

        _adminDashboardViewers.TryRemove(connectionId, out _);
    }

    public bool IsUserOnline(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId))
            return false;

        return _onlineVisitors.Values.Any(v =>
            !v.IsGuest && string.Equals(v.ActorKey, userId, StringComparison.Ordinal));
    }

    public IReadOnlySet<string> GetOnlineUserIds()
    {
        if (_onlineVisitors.IsEmpty)
            return new HashSet<string>(StringComparer.Ordinal);

        return _onlineVisitors.Values
            .Where(v => !v.IsGuest)
            .Select(v => v.ActorKey)
            .ToHashSet(StringComparer.Ordinal);
    }

    public IReadOnlyList<string> GetUserConnectionIds(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId) || _onlineVisitors.IsEmpty)
            return [];

        return _onlineVisitors
            .Where(kvp => !kvp.Value.IsGuest && string.Equals(kvp.Value.ActorKey, userId, StringComparison.Ordinal))
            .Select(kvp => kvp.Key)
            .ToList();
    }

    public void RegisterOnlineVisitor(string connectionId, string actorKey, bool isGuest)
    {
        if (SetOnlineVisitor(connectionId, actorKey, isGuest))
        {
            ScheduleBroadcast();
        }
    }

    public void RemoveOnlineVisitor(string connectionId)
    {
        if (TryRemoveOnlineVisitor(connectionId))
        {
            ScheduleBroadcast();
        }
    }

    public void RegisterStudyConnection(string connectionId, string actorKey, bool isGuest, string? module)
    {
        if (!SetOnlineVisitor(connectionId, actorKey, isGuest))
            return;

        if (AnalyticsService.TryNormalizeStudyModule(module, out var studyModule))
        {
            _studyConnections[connectionId] = new PresenceEntry(
                actorKey,
                isGuest,
                studyModule,
                DateTime.UtcNow.Ticks);
        }
        else
        {
            _studyConnections.TryRemove(connectionId, out _);
        }

        ScheduleBroadcast();
    }

    public void UpdateStudyModule(string connectionId, string? module)
    {
        if (string.IsNullOrWhiteSpace(connectionId))
            return;

        if (!AnalyticsService.TryNormalizeStudyModule(module, out var studyModule))
        {
            if (_studyConnections.TryRemove(connectionId, out _))
            {
                ScheduleBroadcast();
            }
            return;
        }

        if (_studyConnections.TryGetValue(connectionId, out var existing))
        {
            var moduleChanged = !string.Equals(existing.Module, studyModule, StringComparison.Ordinal);
            _studyConnections[connectionId] = existing with
            {
                Module = studyModule,
                UpdatedAtTicks = DateTime.UtcNow.Ticks
            };
            if (moduleChanged)
            {
                ScheduleBroadcast();
            }
            return;
        }

        if (_onlineVisitors.TryGetValue(connectionId, out var visitor))
        {
            _studyConnections[connectionId] = new PresenceEntry(
                visitor.ActorKey,
                visitor.IsGuest,
                studyModule,
                DateTime.UtcNow.Ticks);
            ScheduleBroadcast();
        }
    }

    public void RemovePresenceConnection(string connectionId)
    {
        if (string.IsNullOrWhiteSpace(connectionId))
            return;

        var removedStudy = _studyConnections.TryRemove(connectionId, out _);
        var removedVisitor = TryRemoveOnlineVisitor(connectionId);
        if (removedStudy || removedVisitor)
        {
            ScheduleBroadcast();
        }
    }

    private bool SetOnlineVisitor(string connectionId, string actorKey, bool isGuest)
    {
        if (string.IsNullOrWhiteSpace(connectionId) || string.IsNullOrWhiteSpace(actorKey))
            return false;

        var wasOnline = !isGuest && IsUserOnline(actorKey);
        _onlineVisitors[connectionId] = new VisitorEntry(actorKey, isGuest);

        if (!isGuest && !wasOnline)
        {
            NotifyUserOnlineChanged(actorKey, isOnline: true);
        }

        return true;
    }

    private bool TryRemoveOnlineVisitor(string connectionId)
    {
        if (string.IsNullOrWhiteSpace(connectionId))
            return false;

        if (!_onlineVisitors.TryRemove(connectionId, out var removed))
            return false;

        if (!removed.IsGuest && !IsUserOnline(removed.ActorKey))
        {
            NotifyUserOnlineChanged(removed.ActorKey, isOnline: false);
        }

        return true;
    }

    public LiveLearnersSnapshotDto GetSnapshot(string? excludeActorKey = null)
    {
        var onlineUsersNow = CountDistinctActors(_onlineVisitors.Values, excludeActorKey);

        if (_studyConnections.IsEmpty)
        {
            return new LiveLearnersSnapshotDto
            {
                OnlineUsersNow = onlineUsersNow
            };
        }

        // Gộp theo ActorKey để 1 người mở nhiều tab chỉ tính 1 người (ưu tiên tab cập nhật gần nhất)
        var latestByActor = new Dictionary<string, PresenceEntry>(StringComparer.Ordinal);
        foreach (var entry in _studyConnections.Values)
        {
            if (!string.IsNullOrEmpty(excludeActorKey) &&
                string.Equals(entry.ActorKey, excludeActorKey, StringComparison.Ordinal))
            {
                continue;
            }

            if (!latestByActor.TryGetValue(entry.ActorKey, out var current) ||
                entry.UpdatedAtTicks >= current.UpdatedAtTicks)
            {
                latestByActor[entry.ActorKey] = entry;
            }
        }

        var guestCount = 0;
        var byModule = new Dictionary<string, int>(StringComparer.Ordinal);
        foreach (var entry in latestByActor.Values)
        {
            if (entry.IsGuest)
            {
                guestCount++;
            }

            byModule[entry.Module] = byModule.GetValueOrDefault(entry.Module) + 1;
        }

        return new LiveLearnersSnapshotDto
        {
            OnlineUsersNow = onlineUsersNow,
            OnlineLearnersNow = latestByActor.Count,
            OnlineGuestsNow = guestCount,
            OnlineByModule = byModule
        };
    }

    private static int CountDistinctActors(
        IEnumerable<VisitorEntry> entries,
        string? excludeActorKey)
    {
        var set = new HashSet<string>(StringComparer.Ordinal);
        foreach (var entry in entries)
        {
            if (!string.IsNullOrEmpty(excludeActorKey) &&
                string.Equals(entry.ActorKey, excludeActorKey, StringComparison.Ordinal))
            {
                continue;
            }

            set.Add(entry.ActorKey);
        }
        return set.Count;
    }

    private void NotifyUserOnlineChanged(string userId, bool isOnline)
    {
        if (hubContext is null || _disposed)
            return;

        _ = NotifyUserOnlineChangedAsync(userId, isOnline);
    }

    private async Task NotifyUserOnlineChangedAsync(string userId, bool isOnline)
    {
        try
        {
            await hubContext!.Clients
                .Group(NotificationHub.UsersStaffGroup)
                .UserOnlineChanged(userId, isOnline);
        }
        catch (Exception ex)
        {
            logger?.LogWarning(ex, "Không thể đẩy cập nhật UserOnlineChanged cho user {UserId}.", userId);
        }
    }

    private void ScheduleBroadcast()
    {
        if (hubContext is null || _disposed || _adminDashboardViewers.IsEmpty)
            return;

        CancellationToken token;
        lock (_broadcastLock)
        {
            if (_disposed) return;

            _pendingBroadcastCts?.Cancel();
            _pendingBroadcastCts?.Dispose();
            _pendingBroadcastCts = new CancellationTokenSource();
            token = _pendingBroadcastCts.Token;
        }

        _ = BroadcastAfterDebounceAsync(token);
    }

    private async Task BroadcastAfterDebounceAsync(CancellationToken cancellationToken)
    {
        try
        {
            await Task.Delay(BroadcastDebounce, cancellationToken);
            if (_disposed || hubContext is null || _adminDashboardViewers.IsEmpty)
                return;

            var connectionsByViewer = _adminDashboardViewers
                .GroupBy(kv => kv.Value, StringComparer.Ordinal)
                .ToList();

            foreach (var group in connectionsByViewer)
            {
                var snapshot = GetSnapshot(excludeActorKey: group.Key);
                var connIds = group.Select(kv => kv.Key).ToList();
                await hubContext.Clients
                    .Clients(connIds)
                    .LiveLearnersUpdated(snapshot);
            }
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            // Có cập nhật mới hơn đang chờ debounce
        }
        catch (Exception ex)
        {
            logger?.LogWarning(ex, "Không thể đẩy cập nhật LiveLearnersUpdated tới Admin Dashboard.");
        }
    }

    public void Dispose()
    {
        lock (_broadcastLock)
        {
            if (_disposed) return;
            _disposed = true;
            _pendingBroadcastCts?.Cancel();
            _pendingBroadcastCts?.Dispose();
            _pendingBroadcastCts = null;
        }
    }
}
