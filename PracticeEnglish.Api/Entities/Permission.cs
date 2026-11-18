namespace PracticeEnglish.Api.Entities;

public class Permission
{
    public string Code { get; set; } = string.Empty;
    public string Module { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int DisplayOrder { get; set; }

    public ICollection<RolePermission> RolePermissions { get; set; } = [];
}
