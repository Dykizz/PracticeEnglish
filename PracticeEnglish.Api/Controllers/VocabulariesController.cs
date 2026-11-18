using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Vocabularies;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/vocabularies")]
public class VocabulariesController(IVocabularyService vocabularyService) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<VocabularyDto>>>> GetVocabularies(
        [FromQuery] VocabularyParams queryParams, CancellationToken ct)
    {
        var result = await vocabularyService.GetVocabulariesAsync(queryParams, ct);
        return Ok(ApiResponse<PagedResult<VocabularyDto>>.SuccessResult(result));
    }

    [HttpGet("suggestions")]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<VocabularySuggestionDto>>>> GetSuggestions(
        [FromQuery] string keyword, [FromQuery] int limit = 10, CancellationToken ct = default)
    {
        var suggestions = await vocabularyService.GetSuggestionsAsync(keyword, limit, ct);
        return Ok(ApiResponse<IReadOnlyList<VocabularySuggestionDto>>.SuccessResult(suggestions));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<VocabularyDto>>> GetById(Guid id, CancellationToken ct)
    {
        var vocab = await vocabularyService.GetByIdAsync(id, ct);
        return Ok(ApiResponse<VocabularyDto>.SuccessResult(vocab));
    }

    [HttpGet("by-word/{word}")]
    public async Task<ActionResult<ApiResponse<VocabularyDto?>>> GetByWord(string word, CancellationToken ct)
    {
        var vocab = await vocabularyService.GetByWordAsync(word, ct);
        return Ok(ApiResponse<VocabularyDto?>.SuccessResult(vocab));
    }

    [HasPermission(AppPermissions.Decks.VocabulariesCreate)]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<VocabularyDto>>> Create(
        [FromBody] CreateVocabularyDto request, CancellationToken ct)
    {
        var vocab = await vocabularyService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = vocab.Id },
            ApiResponse<VocabularyDto>.SuccessResult(vocab, "Tạo từ vựng thành công."));
    }

    [HasPermission(AppPermissions.Decks.VocabulariesUpdate)]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<VocabularyDto>>> Update(
        Guid id, [FromBody] UpdateVocabularyDto request, CancellationToken ct)
    {
        var vocab = await vocabularyService.UpdateAsync(id, request, ct);
        return Ok(ApiResponse<VocabularyDto>.SuccessResult(vocab, "Cập nhật từ vựng thành công."));
    }

    [HasPermission(AppPermissions.Decks.VocabulariesDelete)]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse>> Delete(Guid id, CancellationToken ct)
    {
        await vocabularyService.DeleteAsync(id, ct);
        return Ok(ApiResponse.SuccessResult("Xóa từ vựng thành công."));
    }

    [HasPermission(AppPermissions.Decks.VocabulariesCreate)]
    [HttpPost("batch")]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<VocabularyDto>>>> BatchUpsert(
        [FromBody] IEnumerable<CreateVocabularyDto> requests, CancellationToken ct)
    {
        var vocabs = await vocabularyService.BatchUpsertAsync(requests, ct);
        return Ok(ApiResponse<IReadOnlyList<VocabularyDto>>.SuccessResult(vocabs, $"Đã cập nhật/tạo mới {vocabs.Count} từ vựng."));
    }
}

