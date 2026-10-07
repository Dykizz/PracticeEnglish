namespace PracticeEnglish.Api.DTOs.Pictures;

public class PicturePracticeSetSummaryDto
{
    public Guid Id { get; set; }
    public Guid? TopicId { get; set; }
    public string? TopicName { get; set; }
    public string Title { get; set; } = string.Empty;
    public int TotalQuestions { get; set; }
    public int TotalSubmissions { get; set; }
    public DateTime CreatedAt { get; set; }
    public UserPictureSetProgressDto? UserProgress { get; set; }
}
