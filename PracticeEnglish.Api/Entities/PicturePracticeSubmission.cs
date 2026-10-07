namespace PracticeEnglish.Api.Entities;

public class PicturePracticeSubmission
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public Guid PracticeSetId { get; set; }

    public int Score { get; set; }
    public int TotalQuestions { get; set; }
    public int CompletedQuestions { get; set; }
    public List<PictureSentenceSubmissionAnswer> Answers { get; set; } = [];

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public AppUser? User { get; set; }
    public PicturePracticeSet? PracticeSet { get; set; }
}

public class PictureSentenceSubmissionAnswer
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
