namespace PracticeEnglish.Api.Constants;

public static class AppRoles
{
    public const string SuperAdmin = "SuperAdmin";
    public const string Admin = "Admin";
    public const string ContentEditor = "ContentEditor";
    public const string Moderator = "Moderator";
    public const string User = "User";

    public const int SuperAdminLevel = 100;
    public const int AdminLevel = 80;
    public const int ContentEditorLevel = 50;
    public const int ModeratorLevel = 40;
    public const int UserLevel = 10;

    public static readonly string[] All = [SuperAdmin, Admin, ContentEditor, Moderator, User];

    public sealed record RoleSeedDefinition(
        string Name,
        string DisplayName,
        string Description,
        int HierarchyLevel,
        bool IsSystem
    );

    public static readonly IReadOnlyList<RoleSeedDefinition> SystemRoles =
    [
        new(SuperAdmin, "Quản trị tối cao", "Toàn quyền hệ thống, không thể bị chỉnh sửa hoặc xóa.", SuperAdminLevel, true),
        new(Admin, "Quản trị viên", "Quản trị vận hành, nội dung và tài khoản/vai trò cấp dưới.", AdminLevel, true),
        new(ContentEditor, "Biên tập viên nội dung", "Quản lý và xuất bản học liệu, bài viết, từ vựng và đề thi TOEIC.", ContentEditorLevel, true),
        new(Moderator, "Kiểm duyệt viên", "Xem và xử lý tài khoản hoặc bộ thẻ từ vựng vi phạm.", ModeratorLevel, true),
        new(User, "Học viên", "Vai trò mặc định cho người dùng tham gia học tập.", UserLevel, true)
    ];
}
