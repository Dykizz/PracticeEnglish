namespace PracticeEnglish.Api.Constants;

public static class RateLimitPolicies
{
    public const string Global = "global";
    public const string AuthStrict = "auth-strict";
    public const string AiHeavy = "ai-heavy";
    public const string TtsSynthesis = "tts-synthesis";
    public const string WriteMutation = "write-mutation";
    public const string FeedbackSubmit = "feedback-submit";

    public const string RateLimitExceededCode = "RATE_LIMIT_EXCEEDED";
    public const string SecuritySnapshotItemKey = "PE_UserSecuritySnapshot";
    public const string TriggeredPolicyItemKey = "PE_RateLimitPolicy";
}

public enum RateLimitRoleTier
{
    Guest = 0,
    Member = 1,
    Staff = 2,
    Admin = 3
}
