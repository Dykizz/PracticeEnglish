namespace PracticeEnglish.Api.DTOs.Account;

public class AccountRoleSummaryDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public int HierarchyLevel { get; set; }
}

public class AccountProfileDto
{
    public string Id { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public int DailyGoal { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? LastLoginAt { get; set; }
    public int HierarchyLevel { get; set; }
    public List<AccountRoleSummaryDto> Roles { get; set; } = [];
    public List<string> Permissions { get; set; } = [];
}
