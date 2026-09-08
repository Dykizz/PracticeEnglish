namespace PracticeEnglish.Api.DTOs.Pictures;

public class UserPictureSetProgressDto
{
    public int LastCompletedIndex { get; set; }
    public bool IsCompleted { get; set; }
    public DateTime? LastPracticedAt { get; set; }
}
