using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.AudioJobs;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services.Background.Handlers;

file record AudioTargetWord(Guid Id, string Word, string Example, string? OldAudioUrl);

public class DeckAudioJobHandler(
    IServiceScopeFactory scopeFactory,
    IKokoroTtsService ttsService,
    IStorageService storageService,
    IConfiguration configuration,
    IRedisCacheService cache,
    AudioJobStateStore stateStore,
    ILogger<DeckAudioJobHandler> logger) : IAudioJobHandler
{
    public AudioJobTargetType TargetType => AudioJobTargetType.Deck;

    public async Task ExecuteAsync(
        AudioJobRequest request,
        AudioJobTracker tracker,
        CancellationToken cancellationToken)
    {
        using var linkedCts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken, tracker.Cts.Token);
        var ct = linkedCts.Token;

        try
        {
            List<AudioTargetWord> targets;
            using (var scope = scopeFactory.CreateScope())
            {
                var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                targets = await dbContext.DeckVocabularies
                    .AsNoTracking()
                    .Where(dv => dv.DeckId == request.TargetId &&
                                 dv.Vocabulary.Example != null &&
                                 dv.Vocabulary.Example != "" &&
                                 (dv.Vocabulary.ExampleAudioUrl == null || dv.Vocabulary.ExampleAudioUrl == ""))
                    .OrderBy(dv => dv.OrderIndex)
                    .Select(dv => new AudioTargetWord(
                        dv.VocabularyId,
                        dv.Vocabulary.Word,
                        dv.Vocabulary.Example!,
                        dv.Vocabulary.ExampleAudioUrl))
                    .ToListAsync(ct);
            }

            tracker.Total = targets.Count;

            if (targets.Count == 0)
            {
                tracker.Status = AudioJobStatus.Completed;
                tracker.CompletedAt = DateTime.UtcNow;
                stateStore.PublishUpdate(tracker);
                return;
            }

            tracker.Status = AudioJobStatus.Processing;
            stateStore.PublishUpdate(tracker);

            var configuredParallelism = configuration.GetValue("AudioJobSettings:MaxDegreeOfParallelism", 2);
            var maxParallelism = Math.Clamp(configuredParallelism, 1, 8);

            var parallelOptions = new ParallelOptions
            {
                MaxDegreeOfParallelism = maxParallelism,
                CancellationToken = ct
            };

            logger.LogInformation(
                "Khởi động xử lý song song ({MaxParallelism} luồng) cho Deck {DeckId} với {Total} câu ví dụ",
                maxParallelism, request.TargetId, targets.Count);

            var completedCount = 0;
            var failedCount = 0;

            await Parallel.ForEachAsync(targets, parallelOptions, async (target, token) =>
            {
                tracker.CurrentItemName = target.Word;

                try
                {
                    var exampleText = target.Example.Trim();
                    if (string.IsNullOrWhiteSpace(exampleText))
                    {
                        return;
                    }

                    // 1. Sinh âm thanh bằng Kokoro ONNX trực tiếp trong bộ nhớ RAM
                    var opusBytes = await ttsService.SynthesizeSpeechAsync(
                        text: exampleText,
                        speed: 1.0f,
                        format: "opus",
                        cancellationToken: token);

                    // 2. Tải trực tiếp file audio lên Cloudflare R2
                    var cleanWord = Regex.Replace(target.Word.Trim(), @"\s+", "-").ToLowerInvariant();
                    var secureUrl = await storageService.UploadAsync(
                        bytes: opusBytes,
                        fileName: $"{cleanWord}-{target.Id}.opus",
                        contentType: "audio/ogg",
                        folder: "vocabularies/audio",
                        cancellationToken: token);

                    // 3. Cập nhật URL âm thanh vào Database bằng Scope riêng biệt để đảm bảo an toàn đa luồng
                    int rowsAffected;
                    using (var updateScope = scopeFactory.CreateScope())
                    {
                        var updateDb = updateScope.ServiceProvider.GetRequiredService<AppDbContext>();
                        rowsAffected = await updateDb.Vocabularies
                            .Where(v => v.Id == target.Id)
                            .ExecuteUpdateAsync(s => s
                                .SetProperty(v => v.ExampleAudioUrl, secureUrl), token);
                    }

                    // Nếu từ vựng đã bị xóa trong lúc sinh audio (ví dụ do xóa bộ thẻ hoặc xóa từ vựng)
                    if (rowsAffected == 0)
                    {
                        // Xóa ngay file vừa upload lên R2 để tránh rác lưu trữ (orphan file)
                        try
                        {
                            await storageService.DeleteAsync(secureUrl, CancellationToken.None);
                        }
                        catch (Exception ex)
                        {
                            logger.LogWarning(ex, "Không thể dọn file audio mồ côi trên R2: {Url}", secureUrl);
                        }
                        return;
                    }

                    // 4. Dọn dẹp file audio cũ trên Cloudflare R2 nếu bị thay thế
                    if (!string.IsNullOrWhiteSpace(target.OldAudioUrl) &&
                        target.OldAudioUrl.StartsWith("http") &&
                        target.OldAudioUrl != secureUrl)
                    {
                        try
                        {
                            await storageService.DeleteAsync(target.OldAudioUrl, token);
                        }
                        catch (Exception ex)
                        {
                            logger.LogWarning(ex, "Không thể xóa file audio cũ trên R2: {Url}", target.OldAudioUrl);
                        }
                    }

                    var currentCompleted = Interlocked.Increment(ref completedCount);
                    tracker.Completed = currentCompleted;
                    stateStore.PublishUpdate(tracker);
                }
                catch (OperationCanceledException) when (token.IsCancellationRequested)
                {
                    throw;
                }
                catch (Exception ex)
                {
                    var currentFailed = Interlocked.Increment(ref failedCount);
                    tracker.Failed = currentFailed;
                    stateStore.PublishUpdate(tracker);
                    logger.LogError(ex, "Lỗi khi sinh audio cho từ '{Word}' (ID: {VocabId}) trong bộ thẻ {DeckId}",
                        target.Word, target.Id, request.TargetId);
                }
            });

            tracker.Status = AudioJobStatus.Completed;
            tracker.CompletedAt = DateTime.UtcNow;
            tracker.CurrentItemName = null;
            stateStore.PublishUpdate(tracker);
            await cache.RemoveByTagAsync(CacheKeys.Decks.DeckTag(request.TargetId), CancellationToken.None);
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
            tracker.Status = AudioJobStatus.Cancelled;
            tracker.CompletedAt = DateTime.UtcNow;
            stateStore.PublishUpdate(tracker);
            logger.LogInformation("Job {JobId} (Deck {DeckId}) đã được dừng thành công theo yêu cầu.",
                request.JobId, request.TargetId);
        }
        catch (Exception ex)
        {
            tracker.Status = AudioJobStatus.Failed;
            tracker.ErrorMessage = ex.Message;
            tracker.CompletedAt = DateTime.UtcNow;
            stateStore.PublishUpdate(tracker);
            logger.LogError(ex, "Sự cố trong quá trình thực thi job sinh audio cho bộ thẻ {DeckId}", request.TargetId);
        }
    }
}

