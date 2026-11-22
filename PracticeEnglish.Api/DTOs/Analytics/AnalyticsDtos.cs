using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.Analytics;

public class StudyHeartbeatDto
{
    [Required]
    [MaxLength(40)]
    public string Module { get; set; } = string.Empty;

    [Range(1, 120)]
    public int ElapsedSeconds { get; set; } = 30;

    [Range(-720, 840)]
    public int TimezoneOffsetMinutes { get; set; } = 420;

    [MaxLength(64)]
    public string? GuestId { get; set; }
}

public class AdminAnalyticsOverviewDto
{
    public int OnlineLearnersNow { get; set; }
    public int OnlineGuestsNow { get; set; }
    public Dictionary<string, int> OnlineByModule { get; set; } = new(StringComparer.Ordinal);

    public int RegistrationsToday { get; set; }
    public int RegistrationsYesterday { get; set; }

    public int ActiveUsersToday { get; set; }
    public int ActiveUsersYesterday { get; set; }
    public int ActiveUsers7Days { get; set; }

    public int ActiveLearnersToday { get; set; }
    public int TotalStudyMinutesToday { get; set; }
    public int GuestStudyMinutesToday { get; set; }
    public int AvgStudyMinutesPerLearnerToday { get; set; }
    public int TotalReviewsToday { get; set; }

    public List<AdminDailyAnalyticsPointDto> DailySeries { get; set; } = [];
}

public class AdminDailyAnalyticsPointDto
{
    public DateOnly Date { get; set; }
    public int Registrations { get; set; }
    public int ActiveUsers { get; set; }
    public int StudyMinutes { get; set; }
}
