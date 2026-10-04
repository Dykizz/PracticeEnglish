namespace PracticeEnglish.Api.Entities;

public class Essay
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TopicId { get; set; }

    public string Title { get; set; } = string.Empty;
    public string EnglishPrompt { get; set; } = string.Empty;
    public string VietnamesePrompt { get; set; } = string.Empty;
    public string FullEnglishEssay { get; set; } = string.Empty;
    public string FullVietnameseEssay { get; set; } = string.Empty;
    public int TotalSentences { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? DeletedAt { get; set; }

    public Topic? Topic { get; set; }
    public ICollection<EssaySentence> Sentences { get; set; } = [];
    public ICollection<UserEssayProgress> UserProgresses { get; set; } = [];
    public ICollection<EssaySubmission> Submissions { get; set; } = [];
}
