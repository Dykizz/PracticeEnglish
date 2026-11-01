using PracticeEnglish.Api.DTOs.Vocabularies;

namespace PracticeEnglish.Api.DTOs.ContextArticles;

public class ContextArticleDetailDto : ContextArticleSummaryDto
{
    public List<ContextSentenceDto> Sentences { get; set; } = [];
    public List<VocabularyDto> Vocabularies { get; set; } = [];
    public List<Guid> VocabularyIds { get; set; } = [];
}

