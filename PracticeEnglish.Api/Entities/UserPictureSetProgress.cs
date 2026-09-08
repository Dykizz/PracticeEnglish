namespace PracticeEnglish.Api.Entities;

public class UserPictureSetProgress
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public Guid PracticeSetId { get; set; }

    public bool IsCompleted { get; set; }
    public int LastCompletedIndex { get; set; }
    public DateTime LastPracticedAt { get; set; } = DateTime.UtcNow;

    public AppUser? User { get; set; }
    public PicturePracticeSet? PracticeSet { get; set; }
}
