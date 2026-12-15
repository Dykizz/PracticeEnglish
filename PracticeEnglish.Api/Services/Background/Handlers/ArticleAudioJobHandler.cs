using System.Collections.Concurrent;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.AudioJobs;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services.Background.Handlers;

file record VocabExampleGroup(
    string NormalizedExample,
    string RawExample,
    string RepresentativeWord,
    Guid RepresentativeId,
    List<Guid> VocabIds);

file record SentenceTargetItem(
    Guid Id,
    int OrderIndex,
    string EnglishText);

public partial class ArticleAudioJobHandler(
    IServiceScopeFactory scopeFactory,
    IKokoroTtsService ttsService,
    IStorageService storageService,
    IRedisCacheService cache,
    IConfiguration configuration,
    AudioJobStateStore stateStore,
    ILogger<ArticleAudioJobHandler> logger) : IAudioJobHandler
{
    public AudioJobTargetType TargetType => AudioJobTargetType.Article;

    [GeneratedRegex(@"\s+")]
    private static partial Regex WhitespaceRegex();

    public async Task ExecuteAsync(
        AudioJobRequest request,
        AudioJobTracker tracker,
        CancellationToken cancellationToken)
    {
        using var linkedCts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken, tracker.Cts.Token);
        var ct = linkedCts.Token;

        try
        {
            List<SentenceTargetItem> sentenceTargets;
            List<(Guid Id, string Word, string Example)> rawVocabTargets;
            var sentenceAudioByText = new ConcurrentDictionary<string, string>(StringComparer.OrdinalIgnoreCase);

            using (var scope = scopeFactory.CreateScope())
            {
                var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                var orderedSentences = await dbContext.ArticleSentences
                    .AsNoTracking()
                    .Where(s => s.ArticleId == request.TargetId)
                    .OrderBy(s => s.ParagraphIndex)
                    .ThenBy(s => s.OrderIndex)
                    .ToListAsync(ct);

                foreach (var s in orderedSentences)
                {
                    if (!string.IsNullOrWhiteSpace(s.AudioUrl) && !string.IsNullOrWhiteSpace(s.EnglishText))
                    {
                        sentenceAudioByText.TryAdd(NormalizeText(s.EnglishText), s.AudioUrl);
                    }
                }

                sentenceTargets = orderedSentences
                    .Where(s => string.IsNullOrWhiteSpace(s.AudioUrl) && !string.IsNullOrWhiteSpace(s.EnglishText))
                    .Select(s => new SentenceTargetItem(s.Id, s.OrderIndex, s.EnglishText))
                    .ToList();

                // Nguồn sự thật duy nhất tại ArticleSentences.Vocabularies
                rawVocabTargets = orderedSentences
                    .SelectMany(s => s.Vocabularies)
                    .Where(v => string.IsNullOrWhiteSpace(v.AudioUrl) && !string.IsNullOrWhiteSpace(v.Example))
                    .DistinctBy(v => v.Id)
                    .Select(v => (v.Id, v.Word, v.Example!))
                    .ToList();
            }

            var totalAudioTasks = sentenceTargets.Count + rawVocabTargets.Count;
            tracker.Total = totalAudioTasks;

            if (totalAudioTasks == 0)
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
                "Khởi động xử lý song song ({MaxParallelism} luồng) cho Article {ArticleId} với {Total} audio mục tiêu ({SentenceCount} câu, {VocabCount} từ vựng)",
                maxParallelism, request.TargetId, totalAudioTasks, sentenceTargets.Count, rawVocabTargets.Count);

            var completedCount = 0;
            var failedCount = 0;
            var allGeneratedVocabUrls = new ConcurrentDictionary<Guid, string>();

            // 1. Sinh audio song song cho từng câu
            if (sentenceTargets.Count > 0)
            {
                await Parallel.ForEachAsync(sentenceTargets, parallelOptions, async (targetSentence, token) =>
                {
                    await RunAudioTaskAsync(
                        text: targetSentence.EnglishText.Trim(),
                        fileName: $"s_{targetSentence.OrderIndex}_{targetSentence.Id.ToString()[..8]}.opus",
                        folder: $"articles/{request.TargetId}/sentences",
                        itemLabel: $"Câu {targetSentence.OrderIndex}",
                        tracker: tracker,
                        onUploaded: async (secureUrl, t) =>
                        {
                            using var updateScope = scopeFactory.CreateScope();
                            var updateDb = updateScope.ServiceProvider.GetRequiredService<AppDbContext>();
                            await updateDb.ArticleSentences
                                .Where(s => s.Id == targetSentence.Id)
                                .ExecuteUpdateAsync(s => s.SetProperty(x => x.AudioUrl, secureUrl), t);

                            sentenceAudioByText.TryAdd(NormalizeText(targetSentence.EnglishText), secureUrl);
                        },
                        onSuccess: () =>
                        {
                            tracker.Completed = Interlocked.Increment(ref completedCount);
                            stateStore.PublishUpdate(tracker);
                        },
                        onFailure: ex =>
                        {
                            tracker.Failed = Interlocked.Increment(ref failedCount);
                            stateStore.PublishUpdate(tracker);
                            logger.LogError(ex, "Lỗi khi sinh audio cho câu {OrderIndex} (ID: {SentenceId}) của bài học {ArticleId}",
                                targetSentence.OrderIndex, targetSentence.Id, request.TargetId);
                        },
                        token: token);
                });
            }

            // 2. Xử lý audio từ vựng: tái sử dụng audio câu nếu Example trùng câu trong bài, chỉ sinh TTS cho ví dụ khác biệt
            if (rawVocabTargets.Count > 0)
            {
                var groupsToSynthesize = new List<VocabExampleGroup>();

                foreach (var grp in rawVocabTargets.GroupBy(v => NormalizeText(v.Example), StringComparer.OrdinalIgnoreCase))
                {
                    var ids = grp.Select(x => x.Id).ToList();
                    if (sentenceAudioByText.TryGetValue(grp.Key, out var reusedSentenceAudioUrl))
                    {
                        foreach (var id in ids)
                        {
                            allGeneratedVocabUrls[id] = reusedSentenceAudioUrl;
                            tracker.Completed = Interlocked.Increment(ref completedCount);
                        }
                        stateStore.PublishUpdate(tracker);
                        continue;
                    }

                    var first = grp.First();
                    groupsToSynthesize.Add(new VocabExampleGroup(
                        NormalizedExample: grp.Key,
                        RawExample: first.Example.Trim(),
                        RepresentativeWord: first.Word,
                        RepresentativeId: first.Id,
                        VocabIds: ids));
                }

                try
                {
                    if (groupsToSynthesize.Count > 0)
                    {
                        await Parallel.ForEachAsync(groupsToSynthesize, parallelOptions, async (group, token) =>
                        {
                            var cleanWord = WhitespaceRegex().Replace(group.RepresentativeWord.Trim(), "-").ToLowerInvariant();
                            await RunAudioTaskAsync(
                                text: group.RawExample,
                                fileName: $"v_{cleanWord}-{group.RepresentativeId.ToString()[..8]}.opus",
                                folder: $"articles/{request.TargetId}/vocabularies",
                                itemLabel: $"Ví dụ từ '{group.RepresentativeWord}'",
                                tracker: tracker,
                                onUploaded: (secureUrl, _) =>
                                {
                                    foreach (var id in group.VocabIds)
                                    {
                                        allGeneratedVocabUrls[id] = secureUrl;
                                    }
                                    return Task.CompletedTask;
                                },
                                onSuccess: () =>
                                {
                                    var updated = Interlocked.Add(ref completedCount, group.VocabIds.Count);
                                    tracker.Completed = updated;
                                    stateStore.PublishUpdate(tracker);
                                },
                                onFailure: ex =>
                                {
                                    tracker.Failed = Interlocked.Add(ref failedCount, group.VocabIds.Count);
                                    stateStore.PublishUpdate(tracker);
                                    logger.LogError(ex, "Lỗi khi sinh audio cho từ vựng '{Word}' (ID: {VocabId}) của bài học {ArticleId}",
                                        group.RepresentativeWord, group.RepresentativeId, request.TargetId);
                                },
                                token: token);
                        });
                    }
                }
                finally
                {
                    // Cập nhật URL audio từ vựng (bao gồm cả URL tái sử dụng và URL vừa sinh) vào ArticleSentences.Vocabularies
                    if (!allGeneratedVocabUrls.IsEmpty)
                    {
                        using var finalScope = scopeFactory.CreateScope();
                        var finalDb = finalScope.ServiceProvider.GetRequiredService<AppDbContext>();
                        var dbSentences = await finalDb.ArticleSentences
                            .Where(s => s.ArticleId == request.TargetId)
                            .ToListAsync(CancellationToken.None);

                        var hasUpdates = false;
                        foreach (var dbSentence in dbSentences)
                        {
                            foreach (var vItem in dbSentence.Vocabularies)
                            {
                                if (allGeneratedVocabUrls.TryGetValue(vItem.Id, out var vAudioUrl))
                                {
                                    vItem.AudioUrl = vAudioUrl;
                                    hasUpdates = true;
                                }
                            }
                        }

                        if (hasUpdates)
                        {
                            await finalDb.SaveChangesAsync(CancellationToken.None);
                        }
                    }
                }
            }

            tracker.Status = AudioJobStatus.Completed;
            tracker.CompletedAt = DateTime.UtcNow;
            tracker.CurrentItemName = null;
            stateStore.PublishUpdate(tracker);
            await cache.RemoveByTagAsync(CacheKeys.Articles.AllArticlesTag, CancellationToken.None);
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
            tracker.Status = AudioJobStatus.Cancelled;
            tracker.CompletedAt = DateTime.UtcNow;
            stateStore.PublishUpdate(tracker);
            logger.LogInformation("Job {JobId} (Article {ArticleId}) đã được dừng thành công theo yêu cầu.",
                request.JobId, request.TargetId);
        }
        catch (Exception ex)
        {
            tracker.Status = AudioJobStatus.Failed;
            tracker.ErrorMessage = ex.Message;
            tracker.CompletedAt = DateTime.UtcNow;
            stateStore.PublishUpdate(tracker);
            logger.LogError(ex, "Sự cố trong quá trình thực thi job sinh audio cho bài học {ArticleId}", request.TargetId);
        }
    }

    private async Task RunAudioTaskAsync(
        string text,
        string fileName,
        string folder,
        string itemLabel,
        AudioJobTracker tracker,
        Func<string, CancellationToken, Task> onUploaded,
        Action onSuccess,
        Action<Exception> onFailure,
        CancellationToken token)
    {
        string? uploadedUrl = null;
        try
        {
            tracker.CurrentItemName = itemLabel;
            var opusBytes = await ttsService.SynthesizeSpeechAsync(
                text: text,
                speed: 1.0f,
                format: "opus",
                cancellationToken: token);

            var secureUrl = await storageService.UploadAsync(
                bytes: opusBytes,
                fileName: fileName,
                contentType: "audio/ogg",
                folder: folder,
                cancellationToken: token);

            uploadedUrl = secureUrl;
            await onUploaded(secureUrl, token);
            onSuccess();
        }
        catch (OperationCanceledException) when (token.IsCancellationRequested)
        {
            if (uploadedUrl != null)
            {
                try { await storageService.DeleteAsync(uploadedUrl, CancellationToken.None); } catch { }
            }
            throw;
        }
        catch (Exception ex)
        {
            onFailure(ex);
            if (uploadedUrl != null)
            {
                try { await storageService.DeleteAsync(uploadedUrl, CancellationToken.None); } catch { }
            }
        }
    }

    private static string NormalizeText(string text)
        => WhitespaceRegex().Replace(text.Trim(), " ");
}
