namespace PracticeEnglish.Api.Entities;

public class UserBroadcastNotificationRead
{
    public string UserId { get; set; } = string.Empty;
    public AppUser User { get; set; } = null!;

    public Guid NotificationId { get; set; }
    public Notification Notification { get; set; } = null!;

    public DateTime ReadAt { get; set; } = DateTime.UtcNow;
    public bool IsDismissed { get; set; }
}
