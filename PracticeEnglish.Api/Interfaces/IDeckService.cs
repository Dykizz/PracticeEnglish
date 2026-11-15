using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Decks;
using PracticeEnglish.Api.DTOs.Vocabularies;

namespace PracticeEnglish.Api.Interfaces;

public interface IDeckService
{
    Task<PagedResult<DeckSummaryDto>> GetDecksAsync(string? userId, DeckParams queryParams, bool isAdmin = false, CancellationToken ct = default);
    Task<DeckDetailDto> GetDeckDetailAsync(Guid deckId, string? userId, bool isAdmin = false, CancellationToken ct = default);
    Task<DeckSummaryDto> CreateDeckAsync(string? userId, bool isAdmin, CreateDeckDto request, CancellationToken ct = default);
    Task<DeckSummaryDto> UpdateDeckAsync(Guid deckId, string? userId, bool isAdmin, UpdateDeckDto request, CancellationToken ct = default);
    Task DeleteDeckAsync(Guid deckId, string? userId, bool isAdmin, CancellationToken ct = default);
    Task<bool> TogglePublicAsync(Guid deckId, CancellationToken ct = default);
    Task<IReadOnlyList<DeckWordDto>> AddWordsToDeckAsync(Guid deckId, string? userId, bool isAdmin, AddWordsToDeckDto request, CancellationToken ct = default);
    Task<IReadOnlyList<DeckWordDto>> AddWordsByIdsToDeckAsync(Guid deckId, string? userId, bool isAdmin, AddWordsByIdsDto request, CancellationToken ct = default);
    Task<DeckWordDto> AddSingleWordToDeckAsync(Guid deckId, string? userId, bool isAdmin, CreateVocabularyDto request, CancellationToken ct = default);
    Task RemoveWordFromDeckAsync(Guid deckId, Guid vocabId, string? userId, bool isAdmin, CancellationToken ct = default);
    Task ReorderWordsAsync(Guid deckId, string? userId, bool isAdmin, ReorderDeckWordsDto request, CancellationToken ct = default);
}

