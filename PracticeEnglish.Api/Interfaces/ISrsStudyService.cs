using PracticeEnglish.Api.DTOs.Decks;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Interfaces;

public interface ISrsStudyService
{
    Task<IReadOnlyList<StudyCardDto>> GetDailyDueQueueAsync(string userId, int limit = 50, CancellationToken ct = default);
    Task<IReadOnlyList<StudyCardDto>> GetStudyQueueAsync(Guid deckId, string userId, StudyQueueFilter filter = StudyQueueFilter.Standard, int limit = 20, CancellationToken ct = default);
    Task<UserVocabProgressDto> RecordRatingAsync(string userId, RecordStudyRatingDto request, CancellationToken ct = default);
    Task<UserVocabProgressDto> UpdateWordStateAsync(string userId, Guid vocabId, UpdateWordProgressStateDto request, CancellationToken ct = default);
    Task<StudyStreakDto> GetStreakStatsAsync(string userId, int tzOffsetMinutes, CancellationToken ct = default);
    Task<int> UpdateDailyGoalAsync(string userId, int dailyGoal, CancellationToken ct = default);
    Task<IReadOnlyList<QuizDistractorItemDto>> GetDistractorPoolAsync(int limit = 40, CancellationToken ct = default);
}

