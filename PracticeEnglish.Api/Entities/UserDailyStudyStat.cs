namespace PracticeEnglish.Api.Entities;

public class UserDailyStudyStat
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public DateOnly StudyDate { get; set; }
    public int ReviewCount { get; set; } = 0;

    public AppUser User { get; set; } = null!;
}

