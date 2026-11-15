using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Entities;

public class ToeicQuestionDailyStat
{
    public Guid ExamId { get; set; }
    public DateOnly StatDate { get; set; }
    public ToeicExamMode Mode { get; set; } = ToeicExamMode.Full;
    public int QuestionNumber { get; set; }
    public int PartNumber { get; set; }

    public int AttemptsCount { get; set; }
    public int CorrectCount { get; set; }
    public int WrongCount { get; set; }
    public int SkipCount { get; set; }

    public int ChoiceACount { get; set; }
    public int ChoiceBCount { get; set; }
    public int ChoiceCCount { get; set; }
    public int ChoiceDCount { get; set; }

    public ToeicExam Exam { get; set; } = null!;
}
