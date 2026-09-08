namespace PracticeEnglish.Api.Entities;

public class PicturePracticeSet
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid? TopicId { get; set; }

    public string Title { get; set; } = string.Empty;
    public int TotalQuestions { get; set; } = 5;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Topic? Topic { get; set; }
    public ICollection<PictureSentence> Sentences { get; set; } = [];
    public ICollection<UserPictureSetProgress> UserProgresses { get; set; } = [];
}
