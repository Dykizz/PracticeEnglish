using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Vocabularies;

namespace PracticeEnglish.Api.Interfaces;

public interface IVocabularyService
{
    Task<PagedResult<VocabularyDto>> GetVocabulariesAsync(VocabularyParams queryParams, CancellationToken ct = default);
    Task<IReadOnlyList<VocabularySuggestionDto>> GetSuggestionsAsync(string keyword, int limit = 10, CancellationToken ct = default);
    Task<IReadOnlyList<VocabularyDto>> GetByIdsAsync(IEnumerable<Guid> ids, CancellationToken ct = default);
    Task<VocabularyDto> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<VocabularyDto> GetByWordAsync(string word, CancellationToken ct = default);
    Task<VocabularyDto> CreateAsync(CreateVocabularyDto request, CancellationToken ct = default);
    Task<VocabularyDto> UpdateAsync(Guid id, UpdateVocabularyDto request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<IReadOnlyList<VocabularyDto>> BatchUpsertAsync(IEnumerable<CreateVocabularyDto> requests, CancellationToken ct = default);
}

