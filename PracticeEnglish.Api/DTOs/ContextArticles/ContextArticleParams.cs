using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.ContextArticles;

public class ContextArticleParams : PaginationParams
{
    public string? TopicSlug { get; set; }
    public Guid? TopicId { get; set; }
    public ArticleLevel? Level { get; set; }
    public string? SearchTerm { get; set; }
    public bool? IsPublished { get; set; }
    public string? SortBy { get; set; }
    public bool? IsDescending { get; set; }
}

