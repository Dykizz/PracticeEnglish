namespace PracticeEnglish.Api.DTOs.Pictures;

public class PicturePracticeSubmissionDto
{
    public Guid Id { get; set; }
    public Guid PracticeSetId { get; set; }
    public string PracticeSetTitle { get; set; } = string.Empty;
    public int Score { get; set; }
    public int TotalQuestions { get; set; }
    public int CompletedQuestions { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<PictureSentenceSubmissionAnswerDto> Answers { get; set; } = [];
}
