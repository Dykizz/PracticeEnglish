namespace PracticeEnglish.Api.Entities;

public class Topic
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }

    public ICollection<Article> Articles { get; set; } = [];
    public ICollection<PicturePracticeSet> PicturePracticeSets { get; set; } = [];
    public ICollection<SpeakingPractice> SpeakingPractices { get; set; } = [];
}
