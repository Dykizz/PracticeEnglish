using PracticeEnglish.Api.Constants;

namespace PracticeEnglish.Api.Helpers;

public sealed class RateLimitSettings
{
    public const string SectionName = "RateLimitSettings";

    public bool Enabled { get; set; } = true;

    public SlidingWindowTierOptions Global { get; set; } = new()
    {
        WindowSeconds = 60,
        SegmentsPerWindow = 6,
        Guest = 30,
        Member = 60,
        Staff = 180,
        Admin = 360
    };

    public FixedIpSlidingWindowOptions AuthStrict { get; set; } = new()
    {
        WindowSeconds = 60,
        SegmentsPerWindow = 3,
        PermitLimit = 5
    };

    public TokenBucketTierOptions AiHeavy { get; set; } = new()
    {
        ReplenishmentPeriodSeconds = 60,
        Member = new TokenBucketQuota { TokenLimit = 4, TokensPerPeriod = 3 },
        Staff = new TokenBucketQuota { TokenLimit = 20, TokensPerPeriod = 15 },
        Admin = new TokenBucketQuota { TokenLimit = 30, TokensPerPeriod = 20 }
    };

    public TokenBucketTierOptions TtsSynthesis { get; set; } = new()
    {
        ReplenishmentPeriodSeconds = 60,
        Member = new TokenBucketQuota { TokenLimit = 10, TokensPerPeriod = 6 },
        Staff = new TokenBucketQuota { TokenLimit = 40, TokensPerPeriod = 30 },
        Admin = new TokenBucketQuota { TokenLimit = 60, TokensPerPeriod = 45 }
    };

    public SlidingWindowTierOptions WriteMutation { get; set; } = new()
    {
        WindowSeconds = 60,
        SegmentsPerWindow = 4,
        Guest = 3,
        Member = 10,
        Staff = 50,
        Admin = 100
    };

    public SlidingWindowTierOptions FeedbackSubmit { get; set; } = new()
    {
        WindowSeconds = 600,
        SegmentsPerWindow = 5,
        Guest = 3,
        Member = 10,
        Staff = 30,
        Admin = 60
    };
}

public sealed class FixedIpSlidingWindowOptions
{
    public int WindowSeconds { get; set; } = 60;
    public int SegmentsPerWindow { get; set; } = 3;
    public int PermitLimit { get; set; } = 5;
}

public sealed class SlidingWindowTierOptions
{
    public int WindowSeconds { get; set; } = 60;
    public int SegmentsPerWindow { get; set; } = 6;
    public int Guest { get; set; } = 30;
    public int Member { get; set; } = 60;
    public int Staff { get; set; } = 120;
    public int Admin { get; set; } = 240;

    public int GetLimit(RateLimitRoleTier tier) => tier switch
    {
        RateLimitRoleTier.Admin => Admin,
        RateLimitRoleTier.Staff => Staff,
        RateLimitRoleTier.Member => Member,
        _ => Guest
    };
}

public sealed class TokenBucketTierOptions
{
    public int ReplenishmentPeriodSeconds { get; set; } = 60;
    public TokenBucketQuota Member { get; set; } = new() { TokenLimit = 4, TokensPerPeriod = 3 };
    public TokenBucketQuota Staff { get; set; } = new() { TokenLimit = 10, TokensPerPeriod = 8 };
    public TokenBucketQuota Admin { get; set; } = new() { TokenLimit = 15, TokensPerPeriod = 12 };

    public TokenBucketQuota GetQuota(RateLimitRoleTier tier) => tier switch
    {
        RateLimitRoleTier.Admin => Admin,
        RateLimitRoleTier.Staff => Staff,
        _ => Member
    };
}

public sealed class TokenBucketQuota
{
    public int TokenLimit { get; set; } = 1;
    public int TokensPerPeriod { get; set; } = 1;
}
