using System.ComponentModel.DataAnnotations;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Notifications;

public class NotificationItemDto
{
    public Guid Id { get; set; }
    public NotificationType Type { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string? ActionUrl { get; set; }
    public bool IsBroadcast { get; set; }
    public bool IsRead { get; set; }
    public DateTime? ReadAt { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class NotificationQueryDto : PaginationParams
{
    public bool? OnlyUnread { get; set; }
    public string? Category { get; set; }
}

public class NotificationListResponseDto
{
    public PagedResult<NotificationItemDto> Page { get; set; } = new();
    public int UnreadCount { get; set; }
}

public class UnreadCountDto
{
    public int UnreadCount { get; set; }
}

public sealed class ForceLogoutEventDto
{
    public string Reason { get; set; } = string.Empty;
    public bool IsAccountLocked { get; set; }
}

public class CreateAdminNotificationDto
{
    public NotificationType Type { get; set; } = NotificationType.SystemAnnouncement;

    public bool IsBroadcast { get; set; } = true;

    public List<string>? TargetUserIds { get; set; }

    [Required(ErrorMessage = "Tiêu đề thông báo không được để trống.")]
    [StringLength(150, MinimumLength = 2, ErrorMessage = "Tiêu đề thông báo phải từ 2 đến 150 ký tự.")]
    public string Title { get; set; } = string.Empty;

    [Required(ErrorMessage = "Nội dung thông báo không được để trống.")]
    [StringLength(1000, MinimumLength = 5, ErrorMessage = "Nội dung thông báo phải từ 5 đến 1000 ký tự.")]
    public string Content { get; set; } = string.Empty;

    [MaxLength(500, ErrorMessage = "Đường dẫn đích tối đa 500 ký tự.")]
    public string? ActionUrl { get; set; }
}

public class AdminNotificationBatchResultDto
{
    public bool IsBroadcast { get; set; }
    public int RecipientCount { get; set; }
    public Guid FirstNotificationId { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class AdminNotificationQueryDto : PaginationParams
{
    public NotificationType? Type { get; set; }
    public string? Scope { get; set; }
    public string? Search { get; set; }
}

public class AdminNotificationItemDto
{
    public Guid Id { get; set; }
    public bool IsBroadcast { get; set; }
    public string? TargetUserId { get; set; }
    public string? TargetUserName { get; set; }
    public string? TargetUserEmail { get; set; }
    public NotificationType Type { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string? ActionUrl { get; set; }
    public bool IsRead { get; set; }
    public string? CreatedByName { get; set; }
    public DateTime CreatedAt { get; set; }
}
