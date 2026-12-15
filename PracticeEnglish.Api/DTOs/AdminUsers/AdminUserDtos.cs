using System.ComponentModel.DataAnnotations;
using PracticeEnglish.Api.DTOs.Account;
using PracticeEnglish.Api.DTOs.Common;

namespace PracticeEnglish.Api.DTOs.AdminUsers;

public enum AdminUserStatusFilter
{
    All = 0,
    Active = 1,
    Locked = 2,
    PendingLink = 3
}

public class AdminUserQueryDto : PaginationParams
{
    public string? Search { get; set; }
    public string? RoleId { get; set; }
    public AdminUserStatusFilter Status { get; set; } = AdminUserStatusFilter.All;
}

public class AdminUserListItemDto
{
    public string Id { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public bool IsActive { get; set; }
    public bool IsOnline { get; set; }
    public bool IsGoogleLinked { get; set; }
    public string? LockedReason { get; set; }
    public DateTime? LockedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? LastLoginAt { get; set; }
    public int EffectiveLevel { get; set; }
    public bool CanManage { get; set; }
    public bool CanDelete { get; set; }
    public List<AccountRoleSummaryDto> Roles { get; set; } = [];
}

public class AdminUserStudyStatsDto
{
    public int TotalStudyDays { get; set; }
    public int TotalCardsReviewed { get; set; }
    public int CreatedDecksCount { get; set; }
    public int ToeicSessionsCount { get; set; }
}

public class AdminUserDetailDto : AdminUserListItemDto
{
    public int DailyGoal { get; set; }
    public string? LockedById { get; set; }
    public string? LockedByName { get; set; }
    public AdminUserStudyStatsDto StudyStats { get; set; } = new();
}

public class CreateAdminUserDto
{
    [Required(ErrorMessage = "Email là bắt buộc.")]
    [EmailAddress(ErrorMessage = "Định dạng email không hợp lệ.")]
    [MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(150, ErrorMessage = "Họ và tên tối đa 150 ký tự.")]
    public string FullName { get; set; } = string.Empty;

    public List<string> RoleIds { get; set; } = [];
}

public class UpdateAdminUserDto
{
    [Required(ErrorMessage = "Họ và tên không được để trống.")]
    [MaxLength(150, ErrorMessage = "Họ và tên tối đa 150 ký tự.")]
    public string FullName { get; set; } = string.Empty;

    [Range(1, 500, ErrorMessage = "Mục tiêu hàng ngày phải từ 1 đến 500.")]
    public int DailyGoal { get; set; } = 20;
}

public class AssignUserRolesDto
{
    [Required(ErrorMessage = "Danh sách vai trò là bắt buộc.")]
    [MinLength(1, ErrorMessage = "Tài khoản phải có ít nhất 1 vai trò.")]
    public List<string> RoleIds { get; set; } = [];
}

public class LockUserDto
{
    public bool IsActive { get; set; }

    [MaxLength(500, ErrorMessage = "Lý do khóa tối đa 500 ký tự.")]
    public string? Reason { get; set; }
}
