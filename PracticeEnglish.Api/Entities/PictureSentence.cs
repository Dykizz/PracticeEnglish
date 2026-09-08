namespace PracticeEnglish.Api.Entities;

public class PictureSentence
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid PracticeSetId { get; set; }

    public int OrderIndex { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string ContextDescription { get; set; } = string.Empty;
    public string FirstWord { get; set; } = string.Empty;
    public string SecondWord { get; set; } = string.Empty;

    public List<PictureSampleAnswer> SampleAnswers { get; set; } = [];
    public string? Explanation { get; set; }

    public PicturePracticeSet? PracticeSet { get; set; }
}

public class PictureSampleAnswer
{
    public string English { get; set; } = string.Empty;
    public string Vietnamese { get; set; } = string.Empty;
}

