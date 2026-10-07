namespace PracticeEnglish.Api.DTOs.Pictures;

public class PictureSentenceDto
{
    public Guid Id { get; set; }
    public int OrderIndex { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string ContextDescription { get; set; } = string.Empty;
    public string FirstWord { get; set; } = string.Empty;
    public string SecondWord { get; set; } = string.Empty;
    public List<PictureSampleAnswerDto> SampleAnswers { get; set; } = [];
    public string? Explanation { get; set; }
}
