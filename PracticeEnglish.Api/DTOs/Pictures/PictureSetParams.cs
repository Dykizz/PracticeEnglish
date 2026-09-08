using PracticeEnglish.Api.DTOs.Common;

namespace PracticeEnglish.Api.DTOs.Pictures;

public class PictureSetParams : PaginationParams
{
    public string? TopicSlug { get; set; }
    public string? SearchTerm { get; set; }
}
