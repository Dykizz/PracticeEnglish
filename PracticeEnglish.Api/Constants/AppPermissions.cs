namespace PracticeEnglish.Api.Constants;

public static class AppPermissions
{
    public static class AdminPanel
    {
        public const string Access = "AdminPanel.Access";
        public const string DashboardView = "Dashboard.View";
    }

    public static class Users
    {
        public const string View = "Users.View";
        public const string Create = "Users.Create";
        public const string Update = "Users.Update";
        public const string Lock = "Users.Lock";
        public const string AssignRole = "Users.AssignRole";
        public const string Delete = "Users.Delete";
    }

    public static class Roles
    {
        public const string View = "Roles.View";
        public const string Create = "Roles.Create";
        public const string Update = "Roles.Update";
        public const string Delete = "Roles.Delete";
    }

    public static class Topics
    {
        public const string Create = "Topics.Create";
        public const string Update = "Topics.Update";
        public const string Delete = "Topics.Delete";
    }

    public static class Articles
    {
        public const string ViewUnpublished = "Articles.ViewUnpublished";
        public const string Create = "Articles.Create";
        public const string Update = "Articles.Update";
        public const string Delete = "Articles.Delete";
        public const string Publish = "Articles.Publish";
    }

    public static class Decks
    {
        public const string ViewAll = "Decks.ViewAll";
        public const string CreateSystem = "Decks.CreateSystem";
        public const string UpdateSystem = "Decks.UpdateSystem";
        public const string DeleteSystem = "Decks.DeleteSystem";
        public const string Publish = "Decks.Publish";

        public const string VocabulariesCreate = "Vocabularies.Create";
        public const string VocabulariesUpdate = "Vocabularies.Update";
        public const string VocabulariesDelete = "Vocabularies.Delete";
    }

    public static class PicturePractice
    {
        public const string Create = "PicturePractice.Create";
        public const string Update = "PicturePractice.Update";
        public const string Delete = "PicturePractice.Delete";
    }

    public static class SpeakingPractice
    {
        public const string Create = "SpeakingPractice.Create";
        public const string Update = "SpeakingPractice.Update";
        public const string Delete = "SpeakingPractice.Delete";
    }

    public static class ToeicExams
    {
        public const string ViewUnpublished = "ToeicExams.ViewUnpublished";
        public const string ViewAllSessions = "ToeicExams.ViewAllSessions";
        public const string Create = "ToeicExams.Create";
        public const string Update = "ToeicExams.Update";
        public const string Delete = "ToeicExams.Delete";
        public const string Publish = "ToeicExams.Publish";
    }

    public static class Media
    {
        public const string Upload = "Media.Upload";
        public const string Delete = "Media.Delete";
    }

    public static class AiCredits
    {
        public const string View = "AiCredits.View";
        public const string Adjust = "AiCredits.Adjust";
        public const string UpdateSettings = "AiCredits.UpdateSettings";
        public const string Bypass = "AiCredits.Bypass";
    }

    public static class Feedbacks
    {
        public const string View = "Feedbacks.View";
        public const string Manage = "Feedbacks.Manage";
        public const string Delete = "Feedbacks.Delete";
    }

    public static class Notifications
    {
        public const string View = "Notifications.View";
        public const string Send = "Notifications.Send";
        public const string Delete = "Notifications.Delete";
    }

    public sealed record PermissionDefinition(
        string Code,
        string Module,
        string Name,
        string Description,
        int DisplayOrder
    );

    public static readonly IReadOnlyList<PermissionDefinition> All =
    [
        // Cổng quản trị & Bảng điều khiển
        new(AdminPanel.Access, "AdminPanel", "Truy cập trang Quản trị", "Cho phép truy cập vào cổng quản trị /admin.", 1),
        new(AdminPanel.DashboardView, "AdminPanel", "Xem Bảng điều khiển", "Xem số liệu tổng quan trên Dashboard quản trị.", 2),

        // Tài khoản người dùng
        new(Users.View, "Users", "Xem danh sách tài khoản", "Xem danh sách và chi tiết thông tin tài khoản người dùng.", 10),
        new(Users.Create, "Users", "Tạo trước tài khoản", "Tạo mới hoặc mời trước tài khoản bằng Email.", 11),
        new(Users.Update, "Users", "Cập nhật tài khoản", "Chỉnh sửa thông tin cơ bản của tài khoản cấp dưới.", 12),
        new(Users.Lock, "Users", "Khóa / Mở khóa & Thu hồi phiên", "Khóa, mở khóa tài khoản và đăng xuất cưỡng bức người dùng cấp dưới.", 13),
        new(Users.AssignRole, "Users", "Phân vai trò tài khoản", "Gán hoặc gỡ vai trò cho tài khoản có cấp bậc thấp hơn.", 14),
        new(Users.Delete, "Users", "Xóa tài khoản chưa kích hoạt", "Xóa vĩnh viễn tài khoản tạo trước chưa từng đăng nhập.", 15),

        // Vai trò & Phân quyền
        new(Roles.View, "Roles", "Xem vai trò & phân quyền", "Xem danh sách vai trò và ma trận quyền hạn.", 20),
        new(Roles.Create, "Roles", "Tạo vai trò mới", "Tạo vai trò tùy chỉnh mới có cấp bậc thấp hơn mình.", 21),
        new(Roles.Update, "Roles", "Chỉnh sửa vai trò", "Cập nhật thông tin, cấp bậc và quyền hạn của vai trò cấp dưới.", 22),
        new(Roles.Delete, "Roles", "Xóa vai trò tùy chỉnh", "Xóa vai trò tùy chỉnh không còn người dùng sử dụng.", 23),

        // Chủ đề học tập
        new(Topics.Create, "Topics", "Tạo chủ đề", "Tạo chủ đề học tập mới.", 30),
        new(Topics.Update, "Topics", "Cập nhật chủ đề", "Chỉnh sửa thông tin chủ đề học tập.", 31),
        new(Topics.Delete, "Topics", "Xóa chủ đề", "Xóa chủ đề học tập.", 32),

        // Bài học & Bài đọc
        new(Articles.ViewUnpublished, "Articles", "Xem bài viết nháp", "Xem các bài học và bài đọc chưa xuất bản.", 40),
        new(Articles.Create, "Articles", "Tạo bài viết", "Tạo mới hoặc sinh bài học & bài đọc bằng AI.", 41),
        new(Articles.Update, "Articles", "Cập nhật bài viết", "Chỉnh sửa nội dung và câu trong bài học.", 42),
        new(Articles.Delete, "Articles", "Xóa bài viết", "Xóa bài học & bài đọc.", 43),
        new(Articles.Publish, "Articles", "Xuất bản bài viết", "Bật/tắt trạng thái công khai bài học.", 44),

        // Bộ thẻ & Kho từ vựng
        new(Decks.ViewAll, "Decks", "Xem tất cả bộ từ vựng", "Xem bộ từ vựng hệ thống và bộ riêng tư phục vụ kiểm duyệt.", 50),
        new(Decks.CreateSystem, "Decks", "Tạo bộ từ vựng hệ thống", "Tạo bộ từ vựng mẫu của hệ thống.", 51),
        new(Decks.UpdateSystem, "Decks", "Cập nhật bộ từ vựng hệ thống", "Chỉnh sửa thông tin và từ vựng trong bộ thẻ hệ thống.", 52),
        new(Decks.DeleteSystem, "Decks", "Xóa bộ từ vựng hệ thống", "Xóa bộ từ vựng hệ thống hoặc bộ thẻ vi phạm.", 53),
        new(Decks.Publish, "Decks", "Xuất bản bộ từ vựng", "Bật/tắt trạng thái công khai bộ từ vựng.", 54),
        new(Decks.VocabulariesCreate, "Decks", "Thêm từ vựng vào kho", "Tạo mới hoặc import hàng loạt từ vựng dùng chung.", 55),
        new(Decks.VocabulariesUpdate, "Decks", "Cập nhật từ vựng trong kho", "Chỉnh sửa thông tin từ vựng dùng chung.", 56),
        new(Decks.VocabulariesDelete, "Decks", "Xóa từ vựng khỏi kho", "Xóa từ vựng dùng chung trong hệ thống.", 57),

        // Luyện mô tả tranh
        new(PicturePractice.Create, "PicturePractice", "Tạo đề luyện tranh", "Tạo mới và dùng AI sinh câu hỏi mô tả tranh.", 60),
        new(PicturePractice.Update, "PicturePractice", "Cập nhật đề luyện tranh", "Chỉnh sửa bộ đề luyện mô tả tranh.", 61),
        new(PicturePractice.Delete, "PicturePractice", "Xóa đề luyện tranh", "Xóa bộ đề luyện mô tả tranh.", 62),

        // Luyện nói
        new(SpeakingPractice.Create, "SpeakingPractice", "Tạo bài luyện nói", "Tạo mới và dùng AI gợi ý bài luyện nói.", 70),
        new(SpeakingPractice.Update, "SpeakingPractice", "Cập nhật bài luyện nói", "Chỉnh sửa nội dung bài luyện nói.", 71),
        new(SpeakingPractice.Delete, "SpeakingPractice", "Xóa bài luyện nói", "Xóa bài luyện nói.", 72),

        // Đề thi TOEIC
        new(ToeicExams.ViewUnpublished, "ToeicExams", "Xem đề TOEIC nháp", "Xem các đề thi TOEIC chưa xuất bản.", 80),
        new(ToeicExams.ViewAllSessions, "ToeicExams", "Xem bài làm TOEIC mọi học viên", "Xem kết quả và lịch sử làm bài thi TOEIC của người dùng.", 81),
        new(ToeicExams.Create, "ToeicExams", "Import / Tạo đề TOEIC", "Tạo mới hoặc import bộ đề thi TOEIC.", 82),
        new(ToeicExams.Update, "ToeicExams", "Cập nhật đề TOEIC", "Chỉnh sửa thông tin và câu hỏi đề thi TOEIC.", 83),
        new(ToeicExams.Delete, "ToeicExams", "Xóa đề TOEIC", "Xóa đề thi TOEIC.", 84),
        new(ToeicExams.Publish, "ToeicExams", "Xuất bản đề TOEIC", "Bật/tắt trạng thái xuất bản đề thi TOEIC.", 85),

        // Quản lý Media & Audio
        new(Media.Upload, "Media", "Tải lên Media & Audio", "Khởi tạo presigned URL và tải tệp media lên Cloudflare R2.", 90),
        new(Media.Delete, "Media", "Xóa Media & Audio", "Xóa tệp media khỏi Cloudflare R2.", 91),

        // Quản lý AI Credit
        new(AiCredits.View, "AiCredits", "Xem ví & lịch sử AI Credit", "Xem danh sách ví người dùng, cấu hình tỷ giá và lịch sử giao dịch AI Credit.", 100),
        new(AiCredits.Adjust, "AiCredits", "Điều chỉnh AI Credit", "Cộng hoặc trừ AI Credit thủ công cho tài khoản người dùng.", 101),
        new(AiCredits.UpdateSettings, "AiCredits", "Cấu hình tỷ giá AI Credit", "Chỉnh sửa tỷ giá quy đổi token, ngưỡng tối thiểu và mức tặng đăng ký.", 102),
        new(AiCredits.Bypass, "AiCredits", "Miễn trừ AI Credit", "Bỏ qua kiểm tra và không bị trừ AI Credit khi sử dụng các tính năng AI.", 103),

        // Góp ý người dùng
        new(Feedbacks.View, "Feedbacks", "Xem góp ý người dùng", "Xem danh sách và chi tiết góp ý từ người dùng và khách ẩn danh.", 110),
        new(Feedbacks.Manage, "Feedbacks", "Xử lý & phản hồi góp ý", "Cập nhật trạng thái xử lý và gửi phản hồi cho góp ý.", 111),
        new(Feedbacks.Delete, "Feedbacks", "Xóa góp ý", "Xóa góp ý và dọn tệp ảnh đính kèm tương ứng.", 112),

        // Thông báo hệ thống
        new(Notifications.View, "Notifications", "Xem thông báo hệ thống", "Xem lịch sử các thông báo hệ thống đã phát hành.", 120),
        new(Notifications.Send, "Notifications", "Phát thông báo hệ thống", "Gửi thông báo tới toàn bộ người dùng hoặc tài khoản cụ thể.", 121),
        new(Notifications.Delete, "Notifications", "Xóa thông báo hệ thống", "Thu hồi và xóa thông báo đã gửi khỏi hệ thống.", 122)
    ];

    public static readonly IReadOnlySet<string> AllCodes =
        All.Select(p => p.Code).ToHashSet(StringComparer.Ordinal);

    public static IReadOnlyCollection<string> GetDefaultPermissionsForSystemRole(string roleName)
    {
        return roleName switch
        {
            AppRoles.SuperAdmin => All.Select(p => p.Code).ToArray(),
            AppRoles.Admin => All.Select(p => p.Code).ToArray(),
            AppRoles.ContentEditor =>
            [
                AdminPanel.Access,
                AdminPanel.DashboardView,
                Topics.Create,
                Topics.Update,
                Topics.Delete,
                Articles.ViewUnpublished,
                Articles.Create,
                Articles.Update,
                Articles.Delete,
                Articles.Publish,
                Decks.CreateSystem,
                Decks.UpdateSystem,
                Decks.DeleteSystem,
                Decks.Publish,
                Decks.VocabulariesCreate,
                Decks.VocabulariesUpdate,
                Decks.VocabulariesDelete,
                PicturePractice.Create,
                PicturePractice.Update,
                PicturePractice.Delete,
                SpeakingPractice.Create,
                SpeakingPractice.Update,
                SpeakingPractice.Delete,
                ToeicExams.ViewUnpublished,
                ToeicExams.Create,
                ToeicExams.Update,
                ToeicExams.Delete,
                ToeicExams.Publish,
                Media.Upload,
                Media.Delete,
                AiCredits.Bypass
            ],
            AppRoles.Moderator =>
            [
                AdminPanel.Access,
                AdminPanel.DashboardView,
                Users.View,
                Users.Lock,
                Decks.ViewAll,
                Decks.UpdateSystem,
                Decks.DeleteSystem,
                Decks.Publish,
                Feedbacks.View,
                Feedbacks.Manage,
                Notifications.View
            ],
            _ => []
        };
    }
}
