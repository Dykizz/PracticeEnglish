namespace PracticeEnglish.Api.DTOs.Auth;

public sealed record UserSecuritySnapshot(
    string UserId,
    bool IsActive,
    string? LockedReason,
    int EffectiveLevel,
    IReadOnlyList<string> Roles,
    IReadOnlySet<string> Permissions
)
{
    public bool HasPermission(string permissionCode) => Permissions.Contains(permissionCode);

    public string GetLockedMessage() => string.IsNullOrWhiteSpace(LockedReason)
        ? "Tài khoản của bạn đã bị khóa."
        : $"Tài khoản của bạn đã bị khóa: {LockedReason}";
}
