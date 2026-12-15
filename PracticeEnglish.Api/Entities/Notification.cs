using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Entities;

public class Notification
{
    public Guid Id { get; set; } = Guid.NewGuid();

    // Null = Broadcast toàn hệ thống (áp dụng cho user có CreatedAt <= Notification.CreatedAt)
    public string? UserId { get; set; }
    public AppUser? User { get; set; }

    public NotificationType Type { get; set; } = NotificationType.SystemAnnouncement;

    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string? ActionUrl { get; set; }
    public string? GroupKey { get; set; }

    // Dùng cho thông báo cá nhân (UserId != null)
    public bool IsRead { get; set; }
    public DateTime? ReadAt { get; set; }

    public string? CreatedById { get; set; }
    public AppUser? CreatedBy { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<UserBroadcastNotificationRead> BroadcastReads { get; set; } = [];
}
