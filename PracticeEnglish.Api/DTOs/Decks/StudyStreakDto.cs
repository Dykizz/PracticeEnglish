namespace PracticeEnglish.Api.DTOs.Decks;

public class StudyStreakDto
{
    public int CurrentStreak { get; set; }
    public int LongestStreak { get; set; }
    public int TotalReviews { get; set; }
    public int WordsLearnedCount { get; set; }
    public int ActiveDaysCount { get; set; }
    public int RetentionRate { get; set; }
    public int DailyGoal { get; set; } = 20;
    public int TodayReviews { get; set; }
    public Dictionary<string, int> ActivityMap { get; set; } = [];
}

