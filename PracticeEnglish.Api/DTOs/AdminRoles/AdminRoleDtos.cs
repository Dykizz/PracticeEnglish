using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.AdminRoles;

public class PermissionDto
{
    public string Code { get; set; } = string.Empty;
    public string Module { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int DisplayOrder { get; set; }
}

public class PermissionGroupDto
{
    public string Module { get; set; } = string.Empty;
    public List<PermissionDto> Permissions { get; set; } = [];
}

public class AdminRoleListItemDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int HierarchyLevel { get; set; }
    public bool IsSystem { get; set; }
    public int UserCount { get; set; }
    public int PermissionCount { get; set; }
    public bool CanEdit { get; set; }
    public bool CanDelete { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class AdminRoleDetailDto : AdminRoleListItemDto
{
    public List<string> PermissionCodes { get; set; } = [];
}

public class CreateRoleDto
{
    [Required(ErrorMessage = "Mã vai trò là bắt buộc.")]
    [MaxLength(64, ErrorMessage = "Mã vai trò tối đa 64 ký tự.")]
    [RegularExpression(@"^[a-zA-Z0-9_.-]+$", ErrorMessage = "Mã vai trò chỉ được chứa chữ cái, số, dấu gạch dưới, dấu chấm hoặc gạch ngang.")]
    public string Name { get; set; } = string.Empty;

    [Required(ErrorMessage = "Tên hiển thị là bắt buộc.")]
    [MaxLength(100, ErrorMessage = "Tên hiển thị tối đa 100 ký tự.")]
    public string DisplayName { get; set; } = string.Empty;

    [MaxLength(500, ErrorMessage = "Mô tả tối đa 500 ký tự.")]
    public string? Description { get; set; }

    [Range(1, 99, ErrorMessage = "Cấp bậc vai trò mới phải nằm trong khoảng 1 đến 99.")]
    public int HierarchyLevel { get; set; } = 20;

    public List<string> PermissionCodes { get; set; } = [];
    public string? CloneFromRoleId { get; set; }
}

public class UpdateRoleDto
{
    [Required(ErrorMessage = "Tên hiển thị là bắt buộc.")]
    [MaxLength(100, ErrorMessage = "Tên hiển thị tối đa 100 ký tự.")]
    public string DisplayName { get; set; } = string.Empty;

    [MaxLength(500, ErrorMessage = "Mô tả tối đa 500 ký tự.")]
    public string? Description { get; set; }

    [Range(1, 99, ErrorMessage = "Cấp bậc vai trò phải nằm trong khoảng 1 đến 99.")]
    public int HierarchyLevel { get; set; } = 20;

    public List<string> PermissionCodes { get; set; } = [];
}
