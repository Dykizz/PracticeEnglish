using System.Net;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Notifications;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Hubs;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class NotificationService(
    AppDbContext context,
    IHubContext<NotificationHub, INotificationClient> hubContext,
    ILogger<NotificationService> logger,
    StudyPresenceTracker? presenceTracker = null) : INotificationService
{
    private const int MaxTargetUsersPerBatch = 100;
    private const int ReadRetentionDays = 7;

    public static string? NormalizeAndValidateActionUrl(string? rawUrl)
    {
        if (string.IsNullOrWhiteSpace(rawUrl))
        {
            return null;
        }

        var trimmed = rawUrl.Trim();
        if (trimmed.Length > 500)
        {
            throw new AppException("Đường dẫn đích tối đa 500 ký tự.", HttpStatusCode.BadRequest);
        }

        // Chặn tuyệt đối external URL, protocol-relative URL (//evil.com), backslash (/\evil.com) và ký tự điều khiển
        if (!trimmed.StartsWith('/') ||
            trimmed.StartsWith("//", StringComparison.Ordinal) ||
            trimmed.StartsWith("/\\", StringComparison.Ordinal) ||
            trimmed.Contains('\r') ||
            trimmed.Contains('\n') ||
            trimmed.Contains('\0'))
        {
            throw new AppException(
                "Đường dẫn đích phải là đường dẫn nội bộ hợp lệ bắt đầu bằng '/'.",
                HttpStatusCode.BadRequest);
        }

        if (!Uri.TryCreate($"https://local.invalid{trimmed}", UriKind.Absolute, out var parsed) ||
            !string.Equals(parsed.Host, "local.invalid", StringComparison.OrdinalIgnoreCase))
        {
            throw new AppException("Đường dẫn đích không hợp lệ.", HttpStatusCode.BadRequest);
        }

        return trimmed;
    }

    public async Task<NotificationListResponseDto> GetMyNotificationsAsync(
        string userId,
        NotificationQueryDto query,
        CancellationToken cancellationToken = default)
    {
        var userCreatedAt = await GetUserCreatedAtAsync(userId, cancellationToken);
        var readExpiryCutoff = DateTime.UtcNow.AddDays(-ReadRetentionDays);
        var visibleQuery = BuildVisibleNotificationsQuery(userId, userCreatedAt, readExpiryCutoff);

        var unreadPredicate = IsUnreadForUserPredicate(userId);
        var unreadCount = await visibleQuery.CountAsync(unreadPredicate, cancellationToken);

        var filtered = ApplyCategoryFilter(visibleQuery, query.Category);
        if (query.OnlyUnread == true)
        {
            filtered = filtered.Where(unreadPredicate);
        }

        var pageNumber = Math.Max(1, query.PageNumber);
        var pageSize = query.PageSize;

        var totalItems = await filtered.CountAsync(cancellationToken);
        var items = await filtered
            .OrderByDescending(n => n.CreatedAt)
            .ThenByDescending(n => n.Id)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .Select(n => new NotificationItemDto
            {
                Id = n.Id,
                Type = n.Type,
                Title = n.Title,
                Content = n.Content,
                ActionUrl = n.ActionUrl,
                IsBroadcast = n.UserId == null,
                IsRead = n.UserId != null
                    ? n.IsRead
                    : n.BroadcastReads.Any(r => r.UserId == userId),
                ReadAt = n.UserId != null
                    ? n.ReadAt
                    : n.BroadcastReads
                        .Where(r => r.UserId == userId)
                        .Select(r => (DateTime?)r.ReadAt)
                        .FirstOrDefault(),
                CreatedAt = n.CreatedAt
            })
            .ToListAsync(cancellationToken);

        return new NotificationListResponseDto
        {
            Page = new PagedResult<NotificationItemDto>(items, pageNumber, pageSize, totalItems),
            UnreadCount = unreadCount
        };
    }

    public async Task<int> GetUnreadCountAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        var userCreatedAt = await GetUserCreatedAtAsync(userId, cancellationToken);
        var readExpiryCutoff = DateTime.UtcNow.AddDays(-ReadRetentionDays);
        return await BuildVisibleNotificationsQuery(userId, userCreatedAt, readExpiryCutoff)
            .CountAsync(IsUnreadForUserPredicate(userId), cancellationToken);
    }

    public async Task MarkAsReadAsync(
        string userId,
        Guid notificationId,
        CancellationToken cancellationToken = default)
    {
        var userCreatedAt = await GetUserCreatedAtAsync(userId, cancellationToken);
        var readExpiryCutoff = DateTime.UtcNow.AddDays(-ReadRetentionDays);
        var target = await BuildVisibleNotificationsQuery(userId, userCreatedAt, readExpiryCutoff)
            .Where(n => n.Id == notificationId)
            .Select(n => new { n.Id, n.UserId, n.IsRead })
            .FirstOrDefaultAsync(cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy thông báo.");

        var now = DateTime.UtcNow;
        if (target.UserId is not null)
        {
            if (!target.IsRead)
            {
                await context.Notifications
                    .Where(n => n.Id == notificationId && n.UserId == userId && !n.IsRead)
                    .ExecuteUpdateAsync(s => s
                        .SetProperty(n => n.IsRead, true)
                        .SetProperty(n => n.ReadAt, now),
                        cancellationToken);
            }
            return;
        }

        // UPSERT nguyên tử tránh DbUpdateException khi người dùng click đúp hoặc mở nhiều tab
        await context.Database.ExecuteSqlInterpolatedAsync(
            $"""
            INSERT INTO "UserBroadcastNotificationReads" ("UserId", "NotificationId", "ReadAt", "IsDismissed")
            VALUES ({userId}, {notificationId}, {now}, FALSE)
            ON CONFLICT ("UserId", "NotificationId") DO NOTHING
            """,
            cancellationToken);
    }

    public async Task MarkAllAsReadAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        var userCreatedAt = await GetUserCreatedAtAsync(userId, cancellationToken);
        var now = DateTime.UtcNow;

        await context.Notifications
            .Where(n => n.UserId == userId && !n.IsRead)
            .ExecuteUpdateAsync(s => s
                .SetProperty(n => n.IsRead, true)
                .SetProperty(n => n.ReadAt, now),
                cancellationToken);

        await context.Database.ExecuteSqlInterpolatedAsync(
            $"""
            INSERT INTO "UserBroadcastNotificationReads" ("UserId", "NotificationId", "ReadAt", "IsDismissed")
            SELECT {userId}, n."Id", {now}, FALSE
            FROM "Notifications" AS n
            WHERE n."UserId" IS NULL
              AND (n."CreatedById" IS NULL OR n."CreatedById" <> {userId})
              AND n."CreatedAt" >= {userCreatedAt}
              AND NOT EXISTS (
                  SELECT 1
                  FROM "UserBroadcastNotificationReads" AS r
                  WHERE r."UserId" = {userId} AND r."NotificationId" = n."Id"
              )
            ON CONFLICT ("UserId", "NotificationId") DO NOTHING
            """,
            cancellationToken);
    }

    public async Task DeleteMyNotificationAsync(
        string userId,
        Guid notificationId,
        CancellationToken cancellationToken = default)
    {
        var userCreatedAt = await GetUserCreatedAtAsync(userId, cancellationToken);
        var target = await context.Notifications
            .AsNoTracking()
            .Where(n => n.Id == notificationId &&
                (n.UserId == userId ||
                 (n.UserId == null &&
                  n.CreatedById != userId &&
                  n.CreatedAt >= userCreatedAt &&
                  !n.BroadcastReads.Any(r => r.UserId == userId && r.IsDismissed))))
            .Select(n => new { n.Id, n.UserId })
            .FirstOrDefaultAsync(cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy thông báo.");

        if (target.UserId is not null)
        {
            await context.Notifications
                .Where(n => n.Id == notificationId && n.UserId == userId)
                .ExecuteDeleteAsync(cancellationToken);
            return;
        }

        // Đối với Broadcast dùng chung: chỉ ẩn riêng cho user hiện tại qua IsDismissed = true
        var now = DateTime.UtcNow;
        await context.Database.ExecuteSqlInterpolatedAsync(
            $"""
            INSERT INTO "UserBroadcastNotificationReads" ("UserId", "NotificationId", "ReadAt", "IsDismissed")
            VALUES ({userId}, {notificationId}, {now}, TRUE)
            ON CONFLICT ("UserId", "NotificationId")
            DO UPDATE SET "IsDismissed" = TRUE
            """,
            cancellationToken);
    }

    public async Task<int> CleanupExpiredReadNotificationsAsync(
        CancellationToken cancellationToken = default)
    {
        var cutoff = DateTime.UtcNow.AddDays(-ReadRetentionDays);

        var deletedPersonalCount = await context.Notifications
            .Where(n => n.UserId != null && n.IsRead && (n.ReadAt ?? n.CreatedAt) <= cutoff)
            .ExecuteDeleteAsync(cancellationToken);

        var dismissedBroadcastCount = await context.UserBroadcastNotificationReads
            .Where(r => !r.IsDismissed && r.ReadAt <= cutoff)
            .ExecuteUpdateAsync(s => s.SetProperty(r => r.IsDismissed, true), cancellationToken);

        return deletedPersonalCount + dismissedBroadcastCount;
    }

    public async Task SendPersonalNotificationAsync(
        string userId,
        NotificationType type,
        string title,
        string content,
        string? actionUrl = null,
        string? groupKey = null,
        string? createdById = null,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            return;
        }

        var trimmedTitle = DeviceInfoParser.Truncate(title.Trim(), 150) ?? string.Empty;
        var trimmedContent = DeviceInfoParser.Truncate(content.Trim(), 1000) ?? string.Empty;
        if (trimmedTitle.Length == 0 || trimmedContent.Length == 0)
        {
            return;
        }

        var normalizedActionUrl = NormalizeAndValidateActionUrl(actionUrl);
        var normalizedGroupKey = string.IsNullOrWhiteSpace(groupKey)
            ? null
            : DeviceInfoParser.Truncate(groupKey.Trim(), 100);
        var now = DateTime.UtcNow;

        Notification? entity = null;
        if (!string.IsNullOrEmpty(normalizedGroupKey))
        {
            entity = await context.Notifications
                .FirstOrDefaultAsync(
                    n => n.UserId == userId && n.GroupKey == normalizedGroupKey && !n.IsRead,
                    cancellationToken);
        }

        if (entity is not null)
        {
            entity.Type = type;
            entity.Title = trimmedTitle;
            entity.Content = trimmedContent;
            entity.ActionUrl = normalizedActionUrl;
            entity.CreatedById = createdById;
            entity.CreatedAt = now;
        }
        else
        {
            entity = new Notification
            {
                UserId = userId,
                Type = type,
                Title = trimmedTitle,
                Content = trimmedContent,
                ActionUrl = normalizedActionUrl,
                GroupKey = normalizedGroupKey,
                IsRead = false,
                CreatedById = createdById,
                CreatedAt = now
            };
            context.Notifications.Add(entity);
        }

        await context.SaveChangesAsync(cancellationToken);

        var dto = MapToDto(entity);
        await TryDispatchNotificationAsync(() => hubContext.Clients.User(userId).NotificationReceived(dto));
    }

    public async Task NotifyFeedbackUpdatedAsync(
        string? targetUserId,
        Guid feedbackId,
        bool notifyStaff,
        CancellationToken cancellationToken = default)
    {
        if (!string.IsNullOrWhiteSpace(targetUserId))
        {
            await TryDispatchNotificationAsync(
                () => hubContext.Clients.User(targetUserId).FeedbackUpdated(feedbackId));
        }

        if (notifyStaff)
        {
            await TryDispatchNotificationAsync(
                () => hubContext.Clients.Group(NotificationHub.FeedbackStaffGroup).FeedbackUpdated(feedbackId));
        }
    }

    public async Task<AdminNotificationBatchResultDto> CreateAdminNotificationAsync(
        string adminUserId,
        CreateAdminNotificationDto dto,
        CancellationToken cancellationToken = default)
    {
        if (!Enum.IsDefined(dto.Type))
        {
            throw new AppException("Loại thông báo không hợp lệ.", HttpStatusCode.BadRequest);
        }

        var title = dto.Title?.Trim() ?? string.Empty;
        if (title.Length is < 2 or > 150)
        {
            throw new AppException("Tiêu đề thông báo phải từ 2 đến 150 ký tự.", HttpStatusCode.BadRequest);
        }

        var content = dto.Content?.Trim() ?? string.Empty;
        if (content.Length is < 5 or > 1000)
        {
            throw new AppException("Nội dung thông báo phải từ 5 đến 1000 ký tự.", HttpStatusCode.BadRequest);
        }

        var actionUrl = NormalizeAndValidateActionUrl(dto.ActionUrl);
        var now = DateTime.UtcNow;

        if (dto.IsBroadcast)
        {
            var broadcast = new Notification
            {
                UserId = null,
                Type = dto.Type,
                Title = title,
                Content = content,
                ActionUrl = actionUrl,
                IsRead = false,
                CreatedById = adminUserId,
                CreatedAt = now
            };

            context.Notifications.Add(broadcast);
            await context.SaveChangesAsync(cancellationToken);

            var payload = MapToDto(broadcast);
            var excludedConnectionIds = presenceTracker?.GetUserConnectionIds(adminUserId) ?? [];
            await TryDispatchNotificationAsync(() => excludedConnectionIds.Count > 0
                ? hubContext.Clients.AllExcept(excludedConnectionIds).NotificationReceived(payload)
                : hubContext.Clients.All.NotificationReceived(payload));

            return new AdminNotificationBatchResultDto
            {
                IsBroadcast = true,
                RecipientCount = 0,
                FirstNotificationId = broadcast.Id,
                CreatedAt = now
            };
        }

        var distinctTargets = (dto.TargetUserIds ?? [])
            .Where(id => !string.IsNullOrWhiteSpace(id))
            .Select(id => id.Trim())
            .Distinct(StringComparer.Ordinal)
            .ToList();

        if (distinctTargets.Count == 0)
        {
            throw new AppException("Vui lòng chọn ít nhất 1 người nhận hoặc bật chế độ gửi toàn hệ thống.", HttpStatusCode.BadRequest);
        }

        if (distinctTargets.Count > MaxTargetUsersPerBatch)
        {
            throw new AppException($"Chỉ được chọn tối đa {MaxTargetUsersPerBatch} người nhận mỗi lần gửi.", HttpStatusCode.BadRequest);
        }

        var validUserIds = await context.Users
            .AsNoTracking()
            .Where(u => distinctTargets.Contains(u.Id))
            .Select(u => u.Id)
            .ToListAsync(cancellationToken);

        if (validUserIds.Count == 0)
        {
            throw new AppException("Không tìm thấy người dùng hợp lệ để gửi thông báo.", HttpStatusCode.BadRequest);
        }

        var entities = validUserIds.Select(targetUserId => new Notification
        {
            UserId = targetUserId,
            Type = dto.Type,
            Title = title,
            Content = content,
            ActionUrl = actionUrl,
            IsRead = false,
            CreatedById = adminUserId,
            CreatedAt = now
        }).ToList();

        context.Notifications.AddRange(entities);
        await context.SaveChangesAsync(cancellationToken);

        await Task.WhenAll(entities.Select(entity =>
        {
            var payload = MapToDto(entity);
            return TryDispatchNotificationAsync(
                () => hubContext.Clients.User(entity.UserId!).NotificationReceived(payload));
        }));

        return new AdminNotificationBatchResultDto
        {
            IsBroadcast = false,
            RecipientCount = entities.Count,
            FirstNotificationId = entities[0].Id,
            CreatedAt = now
        };
    }

    public async Task<PagedResult<AdminNotificationItemDto>> GetAdminNotificationsAsync(
        AdminNotificationQueryDto query,
        CancellationToken cancellationToken = default)
    {
        var notifications = context.Notifications.AsNoTracking();

        if (query.Type.HasValue)
        {
            notifications = notifications.Where(n => n.Type == query.Type.Value);
        }

        var scope = query.Scope?.Trim().ToLowerInvariant();
        if (scope == "broadcast")
        {
            notifications = notifications.Where(n => n.UserId == null);
        }
        else if (scope == "personal")
        {
            notifications = notifications.Where(n => n.UserId != null);
        }

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLowerInvariant();
            notifications = notifications.Where(n =>
                n.Title.ToLower().Contains(term) ||
                n.Content.ToLower().Contains(term) ||
                (n.User != null && (
                    n.User.FullName.ToLower().Contains(term) ||
                    (n.User.Email != null && n.User.Email.ToLower().Contains(term))
                )));
        }

        var pageNumber = Math.Max(1, query.PageNumber);
        var pageSize = query.PageSize;

        var totalItems = await notifications.CountAsync(cancellationToken);
        var items = await notifications
            .OrderByDescending(n => n.CreatedAt)
            .ThenByDescending(n => n.Id)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .Select(n => new AdminNotificationItemDto
            {
                Id = n.Id,
                IsBroadcast = n.UserId == null,
                TargetUserId = n.UserId,
                TargetUserName = n.User != null ? n.User.FullName : null,
                TargetUserEmail = n.User != null ? n.User.Email : null,
                Type = n.Type,
                Title = n.Title,
                Content = n.Content,
                ActionUrl = n.ActionUrl,
                IsRead = n.UserId != null && n.IsRead,
                CreatedByName = n.CreatedBy != null ? n.CreatedBy.FullName : "Hệ thống",
                CreatedAt = n.CreatedAt
            })
            .ToListAsync(cancellationToken);

        return new PagedResult<AdminNotificationItemDto>(items, pageNumber, pageSize, totalItems);
    }

    public async Task DeleteAdminNotificationAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var notification = await context.Notifications
            .FirstOrDefaultAsync(n => n.Id == id, cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy thông báo.");

        context.Notifications.Remove(notification);
        await context.SaveChangesAsync(cancellationToken);
    }

    private IQueryable<Notification> BuildVisibleNotificationsQuery(
        string userId,
        DateTime userCreatedAt,
        DateTime readExpiryCutoff)
    {
        return context.Notifications
            .AsNoTracking()
            .Where(n =>
                (n.UserId == userId && !(n.IsRead && (n.ReadAt ?? n.CreatedAt) <= readExpiryCutoff)) ||
                (n.UserId == null &&
                 n.CreatedById != userId &&
                 n.CreatedAt >= userCreatedAt &&
                 !n.BroadcastReads.Any(r =>
                     r.UserId == userId && (r.IsDismissed || r.ReadAt <= readExpiryCutoff))));
    }

    private static IQueryable<Notification> ApplyCategoryFilter(
        IQueryable<Notification> query,
        string? rawCategory)
    {
        return rawCategory?.Trim().ToLowerInvariant() switch
        {
            "feedback" => query.Where(n =>
                n.Type == NotificationType.FeedbackReply ||
                n.Type == NotificationType.FeedbackStatusChanged),
            "credit" => query.Where(n => n.Type == NotificationType.CreditAdjusted),
            "system" => query.Where(n => n.Type == NotificationType.SystemAnnouncement),
            _ => query
        };
    }

    private async Task<DateTime> GetUserCreatedAtAsync(string userId, CancellationToken cancellationToken)
    {
        return await context.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => (DateTime?)u.CreatedAt)
            .FirstOrDefaultAsync(cancellationToken)
            ?? DateTime.UtcNow;
    }

    private async Task TryDispatchNotificationAsync(Func<Task> action)
    {
        try
        {
            await action();
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Không thể đẩy sự kiện SignalR tới client.");
        }
    }

    private static System.Linq.Expressions.Expression<Func<Notification, bool>> IsUnreadForUserPredicate(string userId)
        => n => n.UserId != null
            ? !n.IsRead
            : !n.BroadcastReads.Any(r => r.UserId == userId);

    private static NotificationItemDto MapToDto(Notification entity) => new()
    {
        Id = entity.Id,
        Type = entity.Type,
        Title = entity.Title,
        Content = entity.Content,
        ActionUrl = entity.ActionUrl,
        IsBroadcast = entity.UserId is null,
        IsRead = entity.IsRead,
        ReadAt = entity.ReadAt,
        CreatedAt = entity.CreatedAt
    };
}
