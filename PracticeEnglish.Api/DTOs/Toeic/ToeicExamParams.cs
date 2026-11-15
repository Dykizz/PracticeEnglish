using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Toeic;

public class ToeicExamParams : PaginationParams
{
    public ToeicExamSource? Source { get; set; }
    public int? Year { get; set; }
    public string? SearchTerm { get; set; }
    public bool? IsPublished { get; set; }
}

public class ToeicSubmissionHistoryParams : PaginationParams
{
    public Guid? ExamId { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
}

