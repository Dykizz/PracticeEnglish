using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Vocabularies;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class VocabularyService(
    AppDbContext context,
    IStorageService storageService,
    ILogger<VocabularyService> logger) : IVocabularyService
{
    public async Task<PagedResult<VocabularyDto>> GetVocabulariesAsync(VocabularyParams queryParams, CancellationToken ct = default)
    {
        var query = context.Vocabularies.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(queryParams.SearchTerm))
        {
            var term = queryParams.SearchTerm.Trim().ToLower();
            query = query.Where(v => v.Word.ToLower().Contains(term) || v.VietnameseMeaning.ToLower().Contains(term));
        }

        if (queryParams.CefrLevel.HasValue)
        {
            query = query.Where(v => v.CefrLevel == queryParams.CefrLevel.Value);
        }

        if (queryParams.PartOfSpeech.HasValue)
        {
            query = query.Where(v => v.PartOfSpeech == queryParams.PartOfSpeech.Value);
        }

        query = queryParams.SortBy?.ToLower() switch
        {
            "createdat" => queryParams.IsDescending == true ? query.OrderByDescending(v => v.CreatedAt) : query.OrderBy(v => v.CreatedAt),
            "cefrlevel" => queryParams.IsDescending == true ? query.OrderByDescending(v => v.CefrLevel) : query.OrderBy(v => v.CefrLevel),
            _ => queryParams.IsDescending == true ? query.OrderByDescending(v => v.Word) : query.OrderBy(v => v.Word)
        };

        return await query.ToPagedResultAsync(queryParams, v => v.ToDto());
    }

    public async Task<IReadOnlyList<VocabularySuggestionDto>> GetSuggestionsAsync(string keyword, int limit = 10, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(keyword))
            return [];

        var term = keyword.Trim().ToLower();
        var safeLimit = Math.Clamp(limit, 1, 30);

        return await context.Vocabularies
            .AsNoTracking()
            .Where(v => v.Word.ToLower().StartsWith(term) || v.Word.ToLower().Contains(term))
            .OrderBy(v => v.Word.ToLower().StartsWith(term) ? 0 : 1)
            .ThenBy(v => v.Word)
            .Take(safeLimit)
            .Select(v => v.ToSuggestionDto())
            .ToListAsync(ct);
    }

    public async Task<VocabularyDto> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var vocab = await context.Vocabularies
            .AsNoTracking()
            .FirstOrDefaultAsync(v => v.Id == id, ct)
            ?? throw new NotFoundException($"Không tìm thấy từ vựng với ID '{id}'.");

        return vocab.ToDto();
    }

    public async Task<VocabularyDto?> GetByWordAsync(string word, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(word))
            return null;

        var normalized = word.Trim().ToLower();

        // 1. Thử tìm chính xác từ vựng
        var vocab = await context.Vocabularies
            .AsNoTracking()
            .FirstOrDefaultAsync(v => v.Word.ToLower() == normalized, ct);

        if (vocab != null)
            return vocab.ToDto();

        // 2. Thử tìm theo các biến thể hình thái từ phổ biến (số nhiều: cups -> cup, thì quá khứ: -ed, tiếp diễn: -ing)
        var candidates = GetWordFormCandidates(normalized);
        foreach (var candidate in candidates)
        {
            vocab = await context.Vocabularies
                .AsNoTracking()
                .FirstOrDefaultAsync(v => v.Word.ToLower() == candidate, ct);

            if (vocab != null)
                return vocab.ToDto();
        }

        return null;
    }

    private static List<string> GetWordFormCandidates(string word)
    {
        var candidates = new List<string>();

        // Plural: cups -> cup, boxes -> box, ladies -> lady
        if (word.EndsWith("ies") && word.Length > 4)
            candidates.Add(word[..^3] + "y");
        else if (word.EndsWith("es") && word.Length > 3)
            candidates.Add(word[..^2]);
        else if (word.EndsWith("s") && word.Length > 2)
            candidates.Add(word[..^1]);

        // Past tense: played -> play, stopped -> stop, studied -> study
        if (word.EndsWith("ied") && word.Length > 4)
            candidates.Add(word[..^3] + "y");
        else if (word.EndsWith("ed") && word.Length > 3)
        {
            candidates.Add(word[..^2]);
            candidates.Add(word[..^1]); // e.g. liked -> like
        }

        // Continuous: playing -> play, making -> make
        if (word.EndsWith("ing") && word.Length > 4)
        {
            candidates.Add(word[..^3]);
            candidates.Add(word[..^3] + "e");
        }

        return candidates;
    }

    public async Task<VocabularyDto> CreateAsync(CreateVocabularyDto request, CancellationToken ct = default)
    {
        var vocab = request.ToEntity();
        context.Vocabularies.Add(vocab);
        await context.SaveChangesAsync(ct);

        return vocab.ToDto();
    }

    public async Task<VocabularyDto> UpdateAsync(Guid id, UpdateVocabularyDto request, CancellationToken ct = default)
    {
        var vocab = await context.Vocabularies.FindAsync([id], cancellationToken: ct)
            ?? throw new NotFoundException($"Không tìm thấy từ vựng với ID '{id}'.");

        vocab.ApplyUpdate(request);
        await context.SaveChangesAsync(ct);
        return vocab.ToDto();
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var vocab = await context.Vocabularies.FindAsync([id], cancellationToken: ct)
            ?? throw new NotFoundException($"Không tìm thấy từ vựng với ID '{id}'.");

        var audioUrl = vocab.ExampleAudioUrl;
        context.Vocabularies.Remove(vocab);
        await context.SaveChangesAsync(ct);

        if (!string.IsNullOrEmpty(audioUrl))
        {
            try
            {
                await storageService.DeleteAsync(audioUrl, ct);
            }
            catch (Exception ex)
            {
                logger.LogWarning(ex, "Lỗi khi xóa file audio trên Cloudflare R2: {Url}", audioUrl);
            }
        }
    }

    public async Task<IReadOnlyList<VocabularyDto>> BatchUpsertAsync(IEnumerable<CreateVocabularyDto> requests, CancellationToken ct = default)
    {
        var distinctRequests = requests
            .Where(r => !string.IsNullOrWhiteSpace(r.Word))
            .GroupBy(r => (
                Word: r.Word.Trim().ToLower(),
                PartOfSpeech: r.PartOfSpeech,
                CefrLevel: r.CefrLevel
            ))
            .Select(g => g.Last())
            .ToList();

        if (distinctRequests.Count == 0) return [];

        var words = distinctRequests.Select(r => r.Word.Trim().ToLower()).Distinct().ToList();
        var existingVocabs = await context.Vocabularies
            .Where(v => words.Contains(v.Word.ToLower()))
            .ToListAsync(ct);

        var existingDict = existingVocabs
            .GroupBy(v => (
                Word: v.Word.Trim().ToLower(),
                PartOfSpeech: v.PartOfSpeech,
                CefrLevel: v.CefrLevel
            ))
            .ToDictionary(g => g.Key, g => g.First());

        var resultList = new List<VocabularyDto>();

        foreach (var req in distinctRequests)
        {
            var key = (
                Word: req.Word.Trim().ToLower(),
                PartOfSpeech: req.PartOfSpeech,
                CefrLevel: req.CefrLevel
            );
            if (existingDict.TryGetValue(key, out var existing))
            {
                existing.ApplyUpdate(req);
                resultList.Add(existing.ToDto());
            }
            else
            {
                var newVocab = req.ToEntity();
                context.Vocabularies.Add(newVocab);
                resultList.Add(newVocab.ToDto());
            }
        }

        await context.SaveChangesAsync(ct);
        return resultList;
    }
}
