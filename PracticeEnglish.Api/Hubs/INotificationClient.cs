using PracticeEnglish.Api.DTOs.Analytics;
using PracticeEnglish.Api.DTOs.AudioJobs;
using PracticeEnglish.Api.DTOs.Notifications;

namespace PracticeEnglish.Api.Hubs;

public interface INotificationClient
{
    Task NotificationReceived(NotificationItemDto notification);
    Task FeedbackUpdated(Guid feedbackId);
    Task LiveLearnersUpdated(LiveLearnersSnapshotDto snapshot);
    Task UserOnlineChanged(string userId, bool isOnline);
    Task AudioJobUpdated(AudioJobStatusDto job);
    Task ForceLogout(ForceLogoutEventDto payload);
}
