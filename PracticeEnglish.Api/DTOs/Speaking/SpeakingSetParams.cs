using PracticeEnglish.Api.DTOs.Common;

namespace PracticeEnglish.Api.DTOs.Speaking;

public class SpeakingSetParams : PaginationParams
{
    public string? TopicSlug { get; set; }
    public string? SearchTerm { get; set; }
    public string? SortBy { get; set; }
    public bool? IsDescending { get; set; }
}
