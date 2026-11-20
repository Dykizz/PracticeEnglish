using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.AudioJobs;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Decks;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Extensions;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Services.Background;

namespace PracticeEnglish.Api.Services;

public class DeckService(
    AppDbContext context,
    IStorageService storageService,
    AudioJobStateStore audioJobStateStore,
    IRedisCacheService cache,
    ILogger<DeckService> logger) : IDeckService
{
    public async Task<PagedResult<DeckSummaryDto>> GetDecksAsync(string? userId, DeckParams queryParams, bool isAdmin = false, CancellationToken ct = default)
    {
        var query = context.Decks.AsNoTracking();

        // 1. Phân quyền lọc dữ liệu theo loại bộ thẻ & người dùng
        if (queryParams.IsSystem == true)
        {
            query = query.Where(d => d.IsSystem);
            if (!isAdmin || queryParams.IsPublic == true)
            {
                query = query.Where(d => d.IsPublic);
            }
            else if (queryParams.IsPublic.HasValue)
            {
                query = query.Where(d => d.IsPublic == queryParams.IsPublic.Value);
            }
        }
        else if (queryParams.IsSystem == false)
        {
            if (string.IsNullOrEmpty(userId))
            {
                return new PagedResult<DeckSummaryDto>([], queryParams.PageNumber, queryParams.PageSize, 0);
            }
            query = query.Where(d => !d.IsSystem && d.CreatedByUserId == userId);
        }
        else
        {
            // Mặc định (IsSystem == null): Hiển thị bộ thẻ hệ thống (nếu !isAdmin hoặc queryParams.IsPublic == true thì chỉ lấy IsPublic) + bộ thẻ riêng của user hiện tại
            var allowDraftSystem = isAdmin && queryParams.IsPublic != true;
            query = query.Where(d => (d.IsSystem && (allowDraftSystem || d.IsPublic)) || (userId != null && !d.IsSystem && d.CreatedByUserId == userId));
        }

        // 2. Lọc theo danh mục
        if (!string.IsNullOrEmpty(queryParams.Category))
        {
            query = query.Where(d => d.Category == queryParams.Category);
        }

        // 3. Tìm kiếm từ khóa (SearchTerm đã được DTO tự động Trim và ToLower)
        if (!string.IsNullOrEmpty(queryParams.SearchTerm))
        {
            query = query.Where(d => d.Title.ToLower().Contains(queryParams.SearchTerm) 
                                  || d.Description.ToLower().Contains(queryParams.SearchTerm));
        }

        // 4. Sắp xếp (SortBy đã được DTO chuẩn hóa)
        var isDesc = queryParams.IsDescending;
        query = queryParams.SortBy switch
        {
            "title" => isDesc ? query.OrderByDescending(d => d.Title) : query.OrderBy(d => d.Title),
            "learnercount" => isDesc ? query.OrderByDescending(d => d.LearnerCount) : query.OrderBy(d => d.LearnerCount),
            _ => isDesc ? query.OrderByDescending(d => d.CreatedAt) : query.OrderBy(d => d.CreatedAt),
        };

        var totalItems = await query.CountAsync(ct);
        var decks = await query
            .Skip((queryParams.PageNumber - 1) * queryParams.PageSize)
            .Take(queryParams.PageSize)
            .ToListAsync(ct);

        if (decks.Count == 0)
        {
            return new PagedResult<DeckSummaryDto>([], queryParams.PageNumber, queryParams.PageSize, totalItems);
        }

        // 5. Tính toán DeckCounts cho từng bộ thẻ theo batch
        var deckIds = decks.Select(d => d.Id).ToList();
        var countsMap = await CalculateDeckCountsBatchAsync(deckIds, userId, ct);

        // 6. Đếm số lượng học viên thực tế riêng biệt cho các bộ thẻ hệ thống qua navigation properties
        var systemDeckIds = decks.Where(d => d.IsSystem).Select(d => d.Id).ToList();
        var learnerCounts = systemDeckIds.Count > 0
            ? await context.DeckVocabularies.AsNoTracking()
                .Where(dv => systemDeckIds.Contains(dv.DeckId))
                .SelectMany(dv => dv.Vocabulary.UserProgresses
                    .Where(p => p.State != SrsState.New || p.Repetition > 0)
                    .Select(p => new { dv.DeckId, p.UserId }))
                .GroupBy(x => x.DeckId)
                .Select(g => new
                {
                    DeckId = g.Key,
                    Count = g.Select(x => x.UserId).Distinct().Count()
                })
                .ToDictionaryAsync(x => x.DeckId, x => x.Count, ct)
            : new Dictionary<Guid, int>();

        var dtos = decks.Select(d =>
        {
            var liveLearners = d.IsSystem ? learnerCounts.GetValueOrDefault(d.Id, 0) : 0;
            var effectiveLearners = d.IsSystem ? Math.Max(d.LearnerCount, liveLearners) : 0;
            return d.ToSummaryDto(countsMap.GetValueOrDefault(d.Id), effectiveLearners);
        }).ToList();
        return new PagedResult<DeckSummaryDto>(dtos, queryParams.PageNumber, queryParams.PageSize, totalItems);
    }

    public async Task<DeckDetailDto> GetDeckDetailAsync(Guid deckId, string? userId, bool isAdmin = false, CancellationToken ct = default)
    {
        if (!isAdmin)
        {
            var cachedDetail = await cache.GetAsync<DeckDetailDto>(CacheKeys.Decks.PublicDetail(deckId), ct);
            if (cachedDetail is not null)
            {
                await OverlayUserProgressAsync(cachedDetail, userId, ct);
                return cachedDetail;
            }
        }

        var deck = await context.Decks
            .AsNoTracking()
            .FirstOrDefaultAsync(d => d.Id == deckId, ct)
            ?? throw new NotFoundException($"Không tìm thấy bộ từ vựng với mã: {deckId}");

        if (!deck.IsSystem && !string.IsNullOrEmpty(deck.CreatedByUserId))
        {
            if (string.IsNullOrEmpty(userId))
            {
                throw new UnauthorizedException("Vui lòng đăng nhập để truy cập bộ từ vựng riêng tư này.");
            }

            if (deck.CreatedByUserId != userId && !isAdmin)
            {
                throw new ForbiddenException("Bạn không có quyền truy cập bộ từ vựng riêng tư này.");
            }
        }

        if (deck.IsSystem && !deck.IsPublic && !isAdmin)
        {
            throw new ForbiddenException("Bộ từ vựng này hiện đang ở chế độ bản nháp.");
        }

        var deckVocabs = await context.DeckVocabularies
            .AsNoTracking()
            .Where(dv => dv.DeckId == deckId)
            .OrderBy(dv => dv.OrderIndex)
            .Include(dv => dv.Vocabulary)
            .ToListAsync(ct);

        var now = DateTime.UtcNow;
        var baseWords = deckVocabs.Select(dv => dv.ToWordDto(null, now)).ToList();

        var effectiveLearners = 0;
        if (deck.IsSystem)
        {
            var liveLearners = await context.DeckVocabularies.AsNoTracking()
                .Where(dv => dv.DeckId == deckId)
                .SelectMany(dv => dv.Vocabulary.UserProgresses
                    .Where(p => p.State != SrsState.New || p.Repetition > 0)
                    .Select(p => p.UserId))
                .Distinct()
                .CountAsync(ct);

            effectiveLearners = Math.Max(deck.LearnerCount, liveLearners);
        }

        var detail = deck.ToDetailDto(baseWords, effectiveLearners);

        if (!isAdmin && deck.IsSystem && deck.IsPublic)
        {
            await cache.SetAsync(
                CacheKeys.Decks.PublicDetail(deckId),
                detail,
                CacheKeys.Decks.DetailTtl,
                [CacheKeys.Decks.DeckTag(deckId)],
                ct);
        }

        await OverlayUserProgressAsync(detail, userId, ct);
        return detail;
    }

    private async Task OverlayUserProgressAsync(DeckDetailDto detail, string? userId, CancellationToken ct)
    {
        if (string.IsNullOrEmpty(userId) || detail.Words.Count == 0)
            return;

        var vocabIds = detail.Words.Select(w => w.Id).ToList();
        var progresses = await context.UserVocabProgresses
            .AsNoTracking()
            .Where(p => p.UserId == userId && vocabIds.Contains(p.VocabularyId))
            .ToListAsync(ct);

        if (progresses.Count == 0)
            return;

        var progressMap = progresses.ToDictionary(p => p.VocabularyId);
        var now = DateTime.UtcNow;

        foreach (var word in detail.Words)
        {
            if (progressMap.TryGetValue(word.Id, out var p))
            {
                word.State = p.State;
                word.Repetition = p.Repetition;
                word.IntervalDays = p.IntervalDays;
                word.EaseFactor = p.EaseFactor;
                word.NextReviewAt = p.NextReviewAt;
                word.LastReviewedAt = p.LastReviewedAt;
                word.IsDue = p.State != SrsState.New && p.NextReviewAt.HasValue && p.NextReviewAt.Value <= now;
            }
        }
    }

    public async Task<DeckSummaryDto> CreateDeckAsync(string? userId, bool isAdmin, CreateDeckDto request, CancellationToken ct = default)
    {
        var isSystem = isAdmin && request.IsSystem;
        await EnsureUniqueTitleAsync(request.Title, userId, isSystem, null, ct);

        var entity = request.ToEntity(userId, isSystem);

        context.Decks.Add(entity);
        await context.SaveChangesAsync(ct);

        return entity.ToSummaryDto();
    }

    public async Task<DeckSummaryDto> UpdateDeckAsync(Guid deckId, string? userId, bool isAdmin, UpdateDeckDto request, CancellationToken ct = default)
    {
        var deck = await context.Decks.FirstOrDefaultAsync(d => d.Id == deckId, ct)
            ?? throw new NotFoundException($"Không tìm thấy bộ từ vựng với mã: {deckId}");

        EnsureOwnership(deck, userId, isAdmin, "sửa");

        if (!string.IsNullOrWhiteSpace(request.Title) && !string.Equals(deck.Title.Trim(), request.Title.Trim(), StringComparison.OrdinalIgnoreCase))
        {
            await EnsureUniqueTitleAsync(request.Title, deck.CreatedByUserId, deck.IsSystem, deck.Id, ct);
        }

        deck.ApplyUpdate(request, isAdmin);
        await context.SaveChangesAsync(ct);
        await cache.RemoveByTagAsync(CacheKeys.Decks.DeckTag(deckId), ct);

        var countsMap = await CalculateDeckCountsBatchAsync([deck.Id], userId, ct);
        return deck.ToSummaryDto(countsMap.GetValueOrDefault(deck.Id));
    }

    public async Task<bool> TogglePublicAsync(Guid deckId, CancellationToken ct = default)
    {
        var deck = await context.Decks.FirstOrDefaultAsync(d => d.Id == deckId, ct)
            ?? throw new NotFoundException($"Không tìm thấy bộ từ vựng với mã: {deckId}");

        if (!deck.IsSystem)
        {
            throw new AppException("Tính năng công khai chỉ áp dụng cho bộ từ vựng hệ thống.");
        }

        deck.IsPublic = !deck.IsPublic;
        await context.SaveChangesAsync(ct);
        await cache.RemoveByTagAsync(CacheKeys.Decks.DeckTag(deckId), ct);
        return deck.IsPublic;
    }

    public async Task DeleteDeckAsync(Guid deckId, string? userId, bool isAdmin, CancellationToken ct = default)
    {
        var deck = await context.Decks.FirstOrDefaultAsync(d => d.Id == deckId, ct)
            ?? throw new NotFoundException($"Không tìm thấy bộ từ vựng với mã: {deckId}");

        EnsureOwnership(deck, userId, isAdmin, "xóa");

        // 1. Dừng ngay lập tức bất kỳ tiến trình sinh audio ngầm nào đang chạy cho bộ thẻ này
        audioJobStateStore.CancelActiveJobByTarget(AudioJobTargetType.Deck, deckId);

        // 2. Lấy danh sách các liên kết DeckVocabularies thuộc bộ thẻ
        var deckVocabs = await context.DeckVocabularies
            .Where(dv => dv.DeckId == deckId)
            .ToListAsync(ct);

        var vocabIds = deckVocabs.Select(dv => dv.VocabularyId).ToList();
        context.DeckVocabularies.RemoveRange(deckVocabs);

        context.Decks.Remove(deck);

        if (vocabIds.Count > 0)
        {
            var progresses = await context.UserVocabProgresses
                .Where(p => vocabIds.Contains(p.VocabularyId))
                .ToListAsync(ct);
            context.UserVocabProgresses.RemoveRange(progresses);

            var vocabs = await context.Vocabularies
                .Where(v => vocabIds.Contains(v.Id))
                .ToListAsync(ct);

            var audioUrls = vocabs
                .Select(v => v.ExampleAudioUrl)
                .Where(u => !string.IsNullOrEmpty(u) && !u.Contains("/articles/", StringComparison.OrdinalIgnoreCase))
                .ToList();

            context.Vocabularies.RemoveRange(vocabs);
            await context.SaveChangesAsync(ct);

            if (audioUrls.Count > 0)
            {
                try
                {
                    await storageService.DeleteRangeAsync(audioUrls!, ct);
                }
                catch (Exception ex)
                {
                    logger.LogWarning(ex, "Lỗi khi xóa hàng loạt file audio trên Cloudflare R2 cho bộ thẻ: {DeckId}", deckId);
                }
            }
        }
        else
        {
            await context.SaveChangesAsync(ct);
        }

        await cache.RemoveByTagAsync(CacheKeys.Decks.DeckTag(deckId), ct);
    }

    public async Task<IReadOnlyList<DeckWordDto>> AddWordsToDeckAsync(
        Guid deckId, string? userId, bool isAdmin, AddWordsToDeckDto request, CancellationToken ct = default)
    {
        var deck = await context.Decks.FirstOrDefaultAsync(d => d.Id == deckId, ct)
            ?? throw new NotFoundException($"Không tìm thấy bộ từ vựng với mã: {deckId}");

        EnsureOwnership(deck, userId, isAdmin, "thêm từ vào");

        if (request.Words == null || request.Words.Count == 0) return [];

        var cleanWords = request.Words
            .Where(w => !string.IsNullOrWhiteSpace(w.Word))
            .DistinctBy(w => (
                Word: w.Word.Trim().ToLower(),
                PartOfSpeech: w.PartOfSpeech,
                CefrLevel: w.CefrLevel
            ))
            .Select(w => w.ToEntity())
            .ToList();

        return await FilterAndInsertVocabulariesAsync(deckId, cleanWords, throwIfSingleDuplicate: false, ct);
    }

    public async Task<IReadOnlyList<DeckWordDto>> AddWordsByIdsToDeckAsync(
        Guid deckId, string? userId, bool isAdmin, AddWordsByIdsDto request, CancellationToken ct = default)
    {
        var deck = await context.Decks.FirstOrDefaultAsync(d => d.Id == deckId, ct)
            ?? throw new NotFoundException($"Không tìm thấy bộ từ vựng với mã: {deckId}");

        EnsureOwnership(deck, userId, isAdmin, "thêm từ vào");

        var distinctIds = request.VocabularyIds?.Distinct().ToList() ?? [];
        if (distinctIds.Count == 0) return [];

        var sourceVocabs = await context.Vocabularies
            .AsNoTracking()
            .Where(v => distinctIds.Contains(v.Id))
            .ToListAsync(ct);

        if (sourceVocabs.Count == 0)
        {
            throw new NotFoundException("Không tìm thấy từ vựng nguồn để thêm vào bộ thẻ.");
        }

        // Giữ nguyên thứ tự ID từ client gửi lên khi clone sang bản sao độc lập cho bộ thẻ
        var vocabMap = sourceVocabs.ToDictionary(v => v.Id);
        var clonedVocabs = distinctIds
            .Where(vocabMap.ContainsKey)
            .Select(id => vocabMap[id].CloneForDeck())
            .DistinctBy(v => (
                Word: v.Word.Trim().ToLower(),
                v.PartOfSpeech,
                v.CefrLevel
            ))
            .ToList();

        return await FilterAndInsertVocabulariesAsync(
            deckId,
            clonedVocabs,
            throwIfSingleDuplicate: distinctIds.Count == 1,
            ct);
    }

    private async Task<IReadOnlyList<DeckWordDto>> FilterAndInsertVocabulariesAsync(
        Guid deckId,
        IReadOnlyList<Vocabulary> candidates,
        bool throwIfSingleDuplicate,
        CancellationToken ct)
    {
        if (candidates.Count == 0) return [];

        // Lọc các từ đã có trong bộ thẻ này (chỉ loại khi trùng cả Word, PartOfSpeech và CefrLevel)
        var existingWordsInDeck = await context.DeckVocabularies
            .Where(dv => dv.DeckId == deckId)
            .Select(dv => new
            {
                Word = dv.Vocabulary.Word.Trim().ToLower(),
                dv.Vocabulary.PartOfSpeech,
                dv.Vocabulary.CefrLevel
            })
            .ToListAsync(ct);

        var existingWordSet = existingWordsInDeck
            .Select(dv => (dv.Word, dv.PartOfSpeech, dv.CefrLevel))
            .ToHashSet();

        var wordsToAdd = candidates
            .Where(v => !existingWordSet.Contains((
                v.Word.Trim().ToLower(),
                v.PartOfSpeech,
                v.CefrLevel
            )))
            .ToList();

        if (wordsToAdd.Count == 0)
        {
            if (throwIfSingleDuplicate)
            {
                var first = candidates[0];
                throw new AppException($"Từ '{first.Word.Trim()}' ({first.PartOfSpeech} - {first.CefrLevel}) đã có trong bộ thẻ này.");
            }
            return [];
        }

        var currentMaxOrder = await context.DeckVocabularies
            .Where(dv => dv.DeckId == deckId)
            .Select(dv => (int?)dv.OrderIndex)
            .MaxAsync(ct) ?? -1;

        var entries = wordsToAdd.Select((vocab, idx) => new DeckVocabulary
        {
            DeckId = deckId,
            Vocabulary = vocab,
            OrderIndex = currentMaxOrder + 1 + idx
        }).ToList();

        context.DeckVocabularies.AddRange(entries);
        await context.SaveChangesAsync(ct);
        await cache.RemoveByTagAsync(CacheKeys.Decks.DeckTag(deckId), ct);

        return entries.Select(e => e.ToWordDto()).ToList();
    }

    public async Task<DeckWordDto> AddSingleWordToDeckAsync(
        Guid deckId, string? userId, bool isAdmin, DTOs.Vocabularies.CreateVocabularyDto request, CancellationToken ct = default)
    {
        var normalized = request.Word.Trim().ToLower();
        var existsInDeck = await context.DeckVocabularies
            .AnyAsync(dv => dv.DeckId == deckId
                && dv.Vocabulary.Word.ToLower() == normalized
                && dv.Vocabulary.PartOfSpeech == request.PartOfSpeech
                && dv.Vocabulary.CefrLevel == request.CefrLevel, ct);

        if (existsInDeck)
        {
            throw new AppException($"Từ '{request.Word.Trim()}' ({request.PartOfSpeech} - {request.CefrLevel}) đã có trong bộ thẻ này.");
        }

        var result = await AddWordsToDeckAsync(
            deckId, userId, isAdmin, new AddWordsToDeckDto { Words = [request] }, ct);

        return result.FirstOrDefault() ?? throw new AppException("Không thể thêm từ vựng vào bộ thẻ.");
    }

    public async Task RemoveWordFromDeckAsync(Guid deckId, Guid vocabId, string? userId, bool isAdmin, CancellationToken ct = default)
    {
        var deck = await context.Decks.FirstOrDefaultAsync(d => d.Id == deckId, ct)
            ?? throw new NotFoundException($"Không tìm thấy bộ từ vựng với mã: {deckId}");

        EnsureOwnership(deck, userId, isAdmin, "xóa từ khỏi");

        var dv = await context.DeckVocabularies
            .Include(x => x.Vocabulary)
            .FirstOrDefaultAsync(x => x.DeckId == deckId && x.VocabularyId == vocabId, ct)
            ?? throw new NotFoundException($"Không tìm thấy từ vựng với mã: {vocabId} trong bộ thẻ.");

        // Xóa liên kết khỏi bộ thẻ
        context.DeckVocabularies.Remove(dv);

        // Xóa tiến trình học SRS của từ này
        var progresses = await context.UserVocabProgresses
            .Where(p => p.VocabularyId == vocabId)
            .ToListAsync(ct);
        context.UserVocabProgresses.RemoveRange(progresses);

        // Vì từ vựng này là bản sao chép nông độc lập của bộ thẻ, xóa hẳn entity Vocabulary
        var audioUrl = dv.Vocabulary.ExampleAudioUrl;
        context.Vocabularies.Remove(dv.Vocabulary);

        await context.SaveChangesAsync(ct);
        await cache.RemoveByTagAsync(CacheKeys.Decks.DeckTag(deckId), ct);

        if (!string.IsNullOrEmpty(audioUrl) && !audioUrl.Contains("/articles/", StringComparison.OrdinalIgnoreCase))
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

    public async Task ReorderWordsAsync(Guid deckId, string? userId, bool isAdmin, ReorderDeckWordsDto request, CancellationToken ct = default)
    {
        var deck = await context.Decks.FirstOrDefaultAsync(d => d.Id == deckId, ct)
            ?? throw new NotFoundException($"Không tìm thấy bộ từ vựng với mã: {deckId}");

        EnsureOwnership(deck, userId, isAdmin, "sắp xếp từ trong");

        var existingItems = await context.DeckVocabularies
            .Where(dv => dv.DeckId == deckId)
            .ToListAsync(ct);

        var orderDict = request.Items.ToDictionary(i => i.VocabularyId, i => i.OrderIndex);

        foreach (var item in existingItems)
        {
            if (orderDict.TryGetValue(item.VocabularyId, out var newIndex))
            {
                item.OrderIndex = newIndex;
            }
        }

        await context.SaveChangesAsync(ct);
        await cache.RemoveByTagAsync(CacheKeys.Decks.DeckTag(deckId), ct);
    }

    // --- Các hàm phụ trợ ---

    private async Task EnsureUniqueTitleAsync(string title, string? userId, bool isSystem, Guid? excludeDeckId, CancellationToken ct)
    {
        var normalized = title.Trim().ToLower();

        bool isDuplicate;
        if (isSystem)
        {
            isDuplicate = await context.Decks.AnyAsync(d =>
                d.IsSystem
                && d.Title.ToLower() == normalized
                && (excludeDeckId == null || d.Id != excludeDeckId.Value), ct);
        }
        else
        {
            isDuplicate = await context.Decks.AnyAsync(d =>
                !d.IsSystem
                && d.CreatedByUserId == userId
                && d.Title.ToLower() == normalized
                && (excludeDeckId == null || d.Id != excludeDeckId.Value), ct);
        }

        if (isDuplicate)
        {
            throw new AppException(isSystem
                ? $"Bộ thẻ hệ thống mang tên '{title.Trim()}' đã tồn tại."
                : $"Bạn đã có một bộ thẻ mang tên '{title.Trim()}', vui lòng chọn tên khác.");
        }
    }

    private static void EnsureOwnership(Deck deck, string? userId, bool isAdmin, string action)
    {
        if (deck.IsSystem && !isAdmin)
        {
            throw new ForbiddenException($"Bạn không có quyền {action} bộ từ hệ thống.");
        }

        if (!deck.IsSystem && deck.CreatedByUserId != userId)
        {
            throw new ForbiddenException($"Bạn không có quyền {action} bộ từ vựng cá nhân của người khác.");
        }
    }

    private async Task<Dictionary<Guid, DeckCountsDto>> CalculateDeckCountsBatchAsync(List<Guid> deckIds, string? userId, CancellationToken ct)
    {
        if (string.IsNullOrEmpty(userId))
        {
            var totals = await context.DeckVocabularies.AsNoTracking()
                .Where(dv => deckIds.Contains(dv.DeckId))
                .GroupBy(dv => dv.DeckId)
                .Select(g => new { DeckId = g.Key, Total = g.Count() })
                .ToListAsync(ct);

            return totals.ToDictionary(
                x => x.DeckId,
                x => new DeckCountsDto { Total = x.Total, NewWords = x.Total }
            );
        }

        var now = DateTime.UtcNow;

        var rawList = await context.DeckVocabularies.AsNoTracking()
            .Where(dv => deckIds.Contains(dv.DeckId))
            .Select(dv => new
            {
                dv.DeckId,
                Prog = dv.Vocabulary.UserProgresses
                    .Where(p => p.UserId == userId)
                    .OrderBy(p => p.Id)
                    .Select(p => new { p.State, p.NextReviewAt })
                    .FirstOrDefault()
            })
            .Select(x => new
            {
                x.DeckId,
                HasProgress = x.Prog != null,
                State = x.Prog != null ? x.Prog.State : SrsState.New,
                IsDue = x.Prog != null && x.Prog.NextReviewAt <= now && x.Prog.State != SrsState.New
            })
            .ToListAsync(ct);

        var result = new Dictionary<Guid, DeckCountsDto>();
        var grouped = rawList.GroupBy(x => x.DeckId);

        foreach (var g in grouped)
        {
            var total = g.Count();
            var due = g.Count(x => x.IsDue);
            var learning = g.Count(x => x.State is SrsState.Learning or SrsState.Review);
            var mastered = g.Count(x => x.State == SrsState.Mastered);
            var newWords = g.Count(x => !x.HasProgress || x.State == SrsState.New);

            result[g.Key] = new DeckCountsDto
            {
                Total = total,
                Due = due,
                Learning = learning,
                Mastered = mastered,
                NewWords = newWords
            };
        }

        return result;
    }
}
