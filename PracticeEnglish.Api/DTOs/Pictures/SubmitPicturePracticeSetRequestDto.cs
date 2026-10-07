namespace PracticeEnglish.Api.DTOs.Pictures;

public class SubmitPicturePracticeSetRequestDto
{
    public List<PictureSentenceSubmissionAnswerDto> Answers { get; set; } = [];
}

public class PictureSentenceSubmissionAnswerDto
{
    public Guid SentenceId { get; set; }
    public int OrderIndex { get; set; }
    public string UserAnswer { get; set; } = string.Empty;
    public int Score { get; set; }
    public bool BothWordsUsed { get; set; }
    public string Overview { get; set; } = string.Empty;
    public string ScoreExplanation { get; set; } = string.Empty;
    public string NaturalRephrase { get; set; } = string.Empty;
    public string NaturalRephraseVietnamese { get; set; } = string.Empty;
}
