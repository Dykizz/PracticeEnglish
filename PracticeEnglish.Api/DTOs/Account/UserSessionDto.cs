namespace PracticeEnglish.Api.DTOs.Account;

public record UserSessionDto(
    Guid Id,
    string DeviceName,
    string? Browser,
    string? OperatingSystem,
    string? IpAddress,
    DateTime CreatedAt,
    DateTime LastUsedAt,
    DateTime ExpiresAt,
    bool IsCurrent
);
