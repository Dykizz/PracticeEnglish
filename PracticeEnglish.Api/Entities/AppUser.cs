using Microsoft.AspNetCore.Identity;

namespace PracticeEnglish.Api.Entities;

public class AppUser : IdentityUser
{
    // Thông tin đồng bộ từ payload của Google
    public string FullName { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }

    // Quản lý thời gian
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LastLoginAt { get; set; }

    // Cờ khóa tài khoản thủ công (ngoài Lockout có sẵn của Identity)
    public bool IsActive { get; set; } = true;

    // Quản lý cấp mới JWT mà không cần user đăng nhập lại
    public string? RefreshToken { get; set; }
    public DateTime? RefreshTokenExpiryTime { get; set; }
}