using PracticeEnglish.Api.DTOs.Common;

namespace PracticeEnglish.Api.DTOs.Emails;

public class EmailPracticeParams : PaginationParams
{
    public string? SearchTerm { get; set; }
}
