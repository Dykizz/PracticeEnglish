using Microsoft.AspNetCore.Identity;

namespace PracticeEnglish.Api.Entities;

public class AppRole : IdentityRole
{
    public string DisplayName { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int HierarchyLevel { get; set; } = 10;
    public bool IsSystem { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<RolePermission> RolePermissions { get; set; } = [];
}
