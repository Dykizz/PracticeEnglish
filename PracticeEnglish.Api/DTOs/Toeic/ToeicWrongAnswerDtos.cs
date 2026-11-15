using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Toeic;

public class ToeicWrongAnswerParams : PaginationParams
{
    public Guid? ExamId { get; set; }
    public int? PartNumber { get; set; }
    public string SortBy { get; set; } = "recent";
}

public class ToeicWrongAnswerDrillParams
{
    public Guid? ExamId { get; set; }
    public int? PartNumber { get; set; }
    public Guid? QuestionId { get; set; }
    public int Limit { get; set; } = 20;
}

public class ToeicWrongPartCountDto
{
    public int PartNumber { get; set; }
    public int Count { get; set; }
}

public class ToeicWrongExamCountDto
{
    public Guid ExamId { get; set; }
    public string ExamTitle { get; set; } = string.Empty;
    public string ExamSlug { get; set; } = string.Empty;
    public int Count { get; set; }
}

public class ToeicWrongAnswerSummaryDto
{
    public int TotalCount { get; set; }
    public List<ToeicWrongPartCountDto> ByPart { get; set; } = [];
    public List<ToeicWrongExamCountDto> ByExam { get; set; } = [];
}

public class ToeicWrongQuestionItemDto
{
    public Guid Id { get; set; }
    public Guid QuestionId { get; set; }
    public Guid ExamId { get; set; }
    public string ExamTitle { get; set; } = string.Empty;
    public string ExamSlug { get; set; } = string.Empty;
    public int PartNumber { get; set; }
    public int QuestionNumber { get; set; }
    public string PromptEn { get; set; } = string.Empty;
    public ToeicOptionChoice CorrectChoice { get; set; }
    public ToeicOptionChoice? LastSelectedChoice { get; set; }
    public int WrongCount { get; set; }
    public DateTime LastWrongAt { get; set; }
}

public class ToeicWrongAnswerDrillGroupDto
{
    public Guid ExamId { get; set; }
    public string ExamTitle { get; set; } = string.Empty;
    public string ExamSlug { get; set; } = string.Empty;
    public string? ExamAudioUrl { get; set; }
    public ToeicExamGroupDto Group { get; set; } = null!;
}

public class ToeicWrongQuestionMetaDto
{
    public int WrongCount { get; set; }
    public ToeicOptionChoice? LastSelectedChoice { get; set; }
    public DateTime LastWrongAt { get; set; }
}

public class ToeicWrongAnswerDrillDto
{
    public int TotalMatching { get; set; }
    public List<ToeicWrongAnswerDrillGroupDto> Groups { get; set; } = [];
    public Dictionary<Guid, ToeicWrongQuestionMetaDto> WrongMeta { get; set; } = [];
}

public class WrongAnswerAttemptItem
{
    public Guid QuestionId { get; set; }
    public ToeicOptionChoice SelectedChoice { get; set; }
}

public class SubmitWrongAnswerAttemptRequest
{
    public List<WrongAnswerAttemptItem> Attempts { get; set; } = [];
}

public class ToeicWrongAnswerAttemptItemResultDto
{
    public Guid QuestionId { get; set; }
    public bool IsCorrect { get; set; }
    public ToeicOptionChoice CorrectChoice { get; set; }
    public ToeicOptionChoice SelectedChoice { get; set; }
    public bool RemovedFromNotebook { get; set; }
    public int WrongCount { get; set; }
    public int RemainingCorrectToRemove { get; set; }
}

public class ToeicWrongAnswerAttemptResultDto
{
    public List<ToeicWrongAnswerAttemptItemResultDto> Results { get; set; } = [];
    public int RemovedCount { get; set; }
    public int StillWrongCount { get; set; }
}
