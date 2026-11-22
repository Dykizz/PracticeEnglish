using PracticeEnglish.Api.DTOs.Analytics;

namespace PracticeEnglish.Api.Interfaces;

public interface IAnalyticsService
{
    Task RecordDailyActiveAsync(string userId, CancellationToken cancellationToken = default);

    Task RecordStudyHeartbeatAsync(
        string userId,
        StudyHeartbeatDto dto,
        CancellationToken cancellationToken = default);

    Task RecordGuestStudyHeartbeatAsync(
        string guestId,
        StudyHeartbeatDto dto,
        CancellationToken cancellationToken = default);

    Task<AdminAnalyticsOverviewDto> GetAdminOverviewAsync(
        int days = 7,
        DateOnly? fromDate = null,
        DateOnly? toDate = null,
        int tzOffsetMinutes = 420,
        CancellationToken cancellationToken = default);
}
