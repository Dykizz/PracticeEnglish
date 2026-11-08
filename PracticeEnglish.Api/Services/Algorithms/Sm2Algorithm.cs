using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Services.Algorithms;

public record Sm2Result(
    int Repetition,
    double IntervalDays,
    double EaseFactor,
    DateTime NextReviewAt,
    SrsState State
);

public static class Sm2Algorithm
{
    private const double MinEaseFactor = 1.3;
    private const double DefaultEaseFactor = 2.5;

    public static Sm2Result Calculate(
        int repetition,
        double intervalDays,
        double easeFactor,
        SrsState currentState,
        int rating)
    {
        if (easeFactor < MinEaseFactor) easeFactor = DefaultEaseFactor;

        // 1. Tính toán Repetition, Interval, EaseFactor bằng switch expression & tuple
        var (newRepetition, newIntervalDays, newEaseFactor) = rating switch
        {
            1 => (0, 0.0, Math.Max(MinEaseFactor, easeFactor - 0.2)),

            2 => (
                Math.Max(1, repetition),
                intervalDays == 0 ? 1.0 : Math.Max(1.0, Math.Round(intervalDays * 1.2)),
                Math.Max(MinEaseFactor, easeFactor - 0.15)
            ),

            3 => (
                repetition + 1,
                repetition switch
                {
                    0 => 1.0,
                    1 => 4.0,
                    _ => Math.Round(intervalDays * easeFactor)
                },
                easeFactor
            ),

            4 => (
                repetition + 1,
                repetition switch
                {
                    0 => 3.0,
                    1 => 7.0,
                    _ => Math.Round(intervalDays * easeFactor * 1.3)
                },
                easeFactor + 0.15
            ),

            _ => throw new ArgumentOutOfRangeException(nameof(rating), "Đánh giá SM-2 phải nằm trong khoảng 1 đến 4.")
        };

        // 2. Xác định trạng thái SRS tiếp theo
        var nextState = (rating, newIntervalDays) switch
        {
            (1, _) => SrsState.Learning,
            (4, < 21) => SrsState.Review,
            (_, >= 21) => SrsState.Mastered,
            (_, >= 6) => SrsState.Review,
            _ => SrsState.Learning
        };

        // 3. Tính thời điểm ôn tập tiếp theo
        var now = DateTime.UtcNow;
        var nextReviewAt = newIntervalDays <= 0
            ? now.AddMinutes(10)
            : now.Date.AddDays(newIntervalDays).AddHours(4);

        return new Sm2Result(
            Repetition: newRepetition,
            IntervalDays: newIntervalDays,
            EaseFactor: Math.Round(newEaseFactor, 2),
            NextReviewAt: nextReviewAt,
            State: nextState
        );
    }
}
