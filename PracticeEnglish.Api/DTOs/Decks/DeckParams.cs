using PracticeEnglish.Api.DTOs.Common;

namespace PracticeEnglish.Api.DTOs.Decks;

public class DeckParams : PaginationParams
{
    private string? _searchTerm;
    private string? _category;
    private string? _sortBy = "createdat";

    public int Page
    {
        get => PageNumber;
        set => PageNumber = value;
    }

    public string? SearchTerm
    {
        get => _searchTerm;
        set => _searchTerm = string.IsNullOrWhiteSpace(value) ? null : value.Trim().ToLower();
    }

    public string? Category
    {
        get => _category;
        set => _category = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    public bool? IsSystem { get; set; }
    public bool? IsPublic { get; set; }

    public string? SortBy
    {
        get => _sortBy;
        set => _sortBy = string.IsNullOrWhiteSpace(value) ? "createdat" : value.Trim().ToLower();
    }

    public bool IsDescending { get; set; } = true;
}
