using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Notifications;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Interfaces;

public interface INotificationService
{
    Task<NotificationListResponseDto> GetMyNotificationsAsync(
        string userId,
        NotificationQueryDto query,
        CancellationToken cancellationToken = default);

    Task<int> GetUnreadCountAsync(
        string userId,
        CancellationToken cancellationToken = default);

    Task MarkAsReadAsync(
        string userId,
        Guid notificationId,
        CancellationToken cancellationToken = default);

    Task MarkAllAsReadAsync(
        string userId,
        CancellationToken cancellationToken = default);

    Task DeleteMyNotificationAsync(
        string userId,
        Guid notificationId,
        CancellationToken cancellationToken = default);

    Task<int> CleanupExpiredReadNotificationsAsync(
        CancellationToken cancellationToken = default);

    Task SendPersonalNotificationAsync(
        string userId,
        NotificationType type,
        string title,
        string content,
        string? actionUrl = null,
        string? groupKey = null,
        string? createdById = null,
        CancellationToken cancellationToken = default);

    Task NotifyFeedbackUpdatedAsync(
        string? targetUserId,
        Guid feedbackId,
        bool notifyStaff,
        CancellationToken cancellationToken = default);

    Task<AdminNotificationBatchResultDto> CreateAdminNotificationAsync(
        string adminUserId,
        CreateAdminNotificationDto dto,
        CancellationToken cancellationToken = default);

    Task<PagedResult<AdminNotificationItemDto>> GetAdminNotificationsAsync(
        AdminNotificationQueryDto query,
        CancellationToken cancellationToken = default);

    Task DeleteAdminNotificationAsync(
        Guid id,
        CancellationToken cancellationToken = default);
}
