namespace PracticeEnglish.Api.Constants;

public static class CacheKeys
{
    public static class Security
    {
        public static string User(string userId) => $"sec:user:{userId}";
        public static string RevokedSession(Guid sessionId) => $"sec:revoked-sid:{sessionId:N}";
        public static readonly TimeSpan Ttl = TimeSpan.FromMinutes(15);
    }

    public static class ToeicExam
    {
        public static string Detail(string idOrSlug, string mode, string partsKey, bool revealSolutions)
            => $"toeic:exam:{idOrSlug.Trim().ToLowerInvariant()}:m:{mode}:p:{partsKey}:sol:{(revealSolutions ? 1 : 0)}";

        public static string SlugTag(string slug) => $"tag:toeic:slug:{slug.Trim().ToLowerInvariant()}";
        public const string AllExamsTag = "tag:toeic:exams";
        public static readonly TimeSpan Ttl = TimeSpan.FromHours(6);
    }

    public static class ToeicAnalytics
    {
        public static string Overview(Guid examId, long fromTicks, long toTicks, int tzOffset)
            => $"toeic:analytics:overview:{examId}:{fromTicks}:{toTicks}:{tzOffset}";

        public static string Questions(Guid examId, int fromDay, int toDay, string modeKey)
            => $"toeic:analytics:questions:{examId}:{fromDay}:{toDay}:{modeKey}";

        public static string ExamAnalyticsTag(Guid examId) => $"tag:toeic:analytics:{examId}";
        public static readonly TimeSpan Ttl = TimeSpan.FromMinutes(10);
    }

    public static class Topics
    {
        public const string AllWithStats = "topics:all-with-stats";
        public static string BySlug(string slug) => $"topics:slug:{slug.Trim().ToLowerInvariant()}";
        public const string AllTopicsTag = "tag:topics:all";
        public static readonly TimeSpan Ttl = TimeSpan.FromHours(2);
    }

    public static class Articles
    {
        public static string Detail(string idOrSlug) => $"articles:detail:{idOrSlug.Trim().ToLowerInvariant()}";
        public const string Stats = "articles:stats";
        public const string AllArticlesTag = "tag:articles:all";
        public static readonly TimeSpan Ttl = TimeSpan.FromHours(2);
    }

    public static class Decks
    {
        public static string PublicDetail(Guid deckId) => $"decks:detail:{deckId}";
        public static string DeckTag(Guid deckId) => $"tag:decks:{deckId}";
        public const string DistractorPool = "decks:distractors:pool";
        public static readonly TimeSpan DetailTtl = TimeSpan.FromHours(2);
        public static readonly TimeSpan DistractorTtl = TimeSpan.FromMinutes(15);
    }

    public static class PicturePractice
    {
        public static string Detail(Guid setId) => $"picture:detail:{setId}";
        public static string SetTag(Guid setId) => $"tag:picture:{setId}";
        public static readonly TimeSpan Ttl = TimeSpan.FromHours(2);
    }

    public static class SpeakingPractice
    {
        public static string Detail(Guid id) => $"speaking:detail:{id}";
        public static string ItemTag(Guid id) => $"tag:speaking:{id}";
        public static readonly TimeSpan Ttl = TimeSpan.FromHours(2);
    }

    public static class AiCredits
    {
        public const string Settings = "ai-credits:settings";
        public static readonly TimeSpan SettingsTtl = TimeSpan.FromMinutes(30);
    }

    public static class Analytics
    {
        public static string DauSynced(DateOnly date, string userId) => $"analytics:dau:synced:{date:yyyy-MM-dd}:{userId}";
        public static string HeartbeatLastPing(string actorKey) => $"analytics:hb:last:{actorKey}";
        public static string GuestStudySeconds(DateOnly date) => $"analytics:guest:study-seconds:{date:yyyy-MM-dd}";
        public const string OnlineLearnersZSet = "analytics:online:learners";
        public const string OnlineLearnerModulesHash = "analytics:online:modules";
        public static string AdminOverview(DateOnly fromDate, DateOnly toDate, int tzOffset)
            => $"analytics:admin:overview:{fromDate:yyyyMMdd}:{toDate:yyyyMMdd}:{tzOffset}";

        public static readonly TimeSpan DauSyncedTtl = TimeSpan.FromHours(26);
        public static readonly TimeSpan HeartbeatLastPingTtl = TimeSpan.FromMinutes(5);
        public static readonly TimeSpan GuestStudySecondsTtl = TimeSpan.FromHours(48);
        public static readonly TimeSpan OnlineLearnerWindow = TimeSpan.FromSeconds(90);
        public static readonly TimeSpan AdminOverviewTtl = TimeSpan.FromSeconds(60);
    }

    public static class Crypto
    {
        public static string Session(string sessionId) => $"crypto:sess:{sessionId}";
    }
}
