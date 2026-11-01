using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Vocabularies;

public class VocabularyParams : PaginationParams
{
    public string? SearchTerm { get; set; }
    public CefrLevel? CefrLevel { get; set; }
    public PartOfSpeech? PartOfSpeech { get; set; }
    public string? SortBy { get; set; }
    public bool? IsDescending { get; set; }
}

