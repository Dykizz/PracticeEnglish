using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Articles;

public class ArticleParams : PaginationParams
{
    public Guid? TopicId { get; set; }
    public ArticleType? Type { get; set; }
    public ArticleLevel? Level { get; set; }
    public bool? IsPublished { get; set; }
    public string? SearchTerm { get; set; }
}

public class ArticleSubmissionParams : PaginationParams
{
    public Guid? ArticleId { get; set; }
    public ArticleType? Type { get; set; }
}
