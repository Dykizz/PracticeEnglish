using PracticeEnglish.Api.DTOs.Analytics;

namespace PracticeEnglish.Api.Interfaces;

public interface IAnalyticsService
{
    Task RecordDailyActiveAsync(string userId, CancellationToken cancellationToken = default);

    Task RecordStudyTimeOnlyAsync(
        string actorId,
        bool isGuest,
        string module,
        int elapsedSeconds,
        int timezoneOffsetMinutes,
        CancellationToken cancellationToken = default);

    Task<AdminAnalyticsOverviewDto> GetAdminOverviewAsync(
        int days = 7,
        DateOnly? fromDate = null,
        DateOnly? toDate = null,
        int tzOffsetMinutes = 420,
        string? excludeUserId = null,
        CancellationToken cancellationToken = default);
}
