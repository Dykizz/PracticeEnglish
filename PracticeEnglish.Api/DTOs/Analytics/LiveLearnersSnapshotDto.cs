namespace PracticeEnglish.Api.DTOs.Analytics;

public sealed class LiveLearnersSnapshotDto
{
    public int OnlineUsersNow { get; set; }
    public int OnlineLearnersNow { get; set; }
    public int OnlineGuestsNow { get; set; }
    public Dictionary<string, int> OnlineByModule { get; set; } = new(StringComparer.Ordinal);
}
