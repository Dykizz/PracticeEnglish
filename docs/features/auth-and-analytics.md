# Phân hệ Xác thực, Tài khoản & Phân cấp Quyền (Auth, Account & RBAC)

> Last verified: 2026-12-16 (commit `ff7af53`)

Phân hệ quản lý định danh người dùng qua **Google OAuth 2.0**, cơ chế bảo mật kết hợp **JWT trên RAM**, **HttpOnly Refresh Cookie**, **Hierarchical RBAC (`IMemoryCache`)**, quản lý tài khoản (Admin & Cá nhân) và thống kê học tập hàng ngày (`UserDailyStudyStat`).

---

## 1. Tổng quan & Phạm vi

- **Đăng nhập một chạm (Google Sign-In)**: Xác thực ID Token qua `Google.Apis.Auth`, tự động tạo hoặc liên kết tài khoản `AppUser` (kể cả tài khoản được Admin tạo trước theo Email nếu `EmailVerified == true`).
- **Bảo mật Token kép**: Access Token (60 phút) lưu hoàn toàn trên RAM của trình duyệt; Refresh Token (7 ngày) lưu trong cookie `HttpOnly`, `SameSite=None`, `Secure` (xem [ADR-004](../decisions/004-jwt-ram-and-refresh-cookie.md)).
- **Phân cấp Quyền (Hierarchical RBAC)**: 5 System Roles (`SuperAdmin = 100`, `Admin = 80`, `ContentEditor = 50`, `Moderator = 40`, `User = 10`) cùng khả năng tạo Custom Roles và gán quyền chi tiết `Module.Action`, kiểm tra qua `IMemoryCache` (xem [ADR-006](../decisions/006-hierarchical-rbac-and-security-cache.md)).
- **Quản lý Tài khoản**:
  - **Cá nhân (`/profile`)**: Sửa `FullName`, `DailyGoal`, xem vai trò & lịch sử đăng nhập; `AvatarUrl` đồng bộ tự động từ Google.
  - **Quản trị (`/admin/users`, `/admin/roles`)**: Tạo trước tài khoản, lọc/tìm kiếm, chấm xanh trạng thái trực tuyến realtime trên Avatar (SignalR `UserOnlineChanged`), phân vai trò, khóa/mở khóa kèm lý do & thu hồi phiên tức thì, quản lý ma trận quyền hạn.
- **Thống kê Học tập & Streak**: Theo dõi lượt ôn tập (`ReviewCount`), thời gian học (`StudySeconds`) và lần hoạt động cuối (`LastActiveAt`) theo từng ngày `StudyDate` trên bảng `UserDailyStudyStat`.
- **Admin Analytics Dashboard (`/admin`)**: Đo lường 4 chỉ số hệ thống — Số người đang học & đang online real-time (`PresenceHub` + `NotificationHub` qua `StudyPresenceTracker` đếm tất cả thành viên có/không chức vụ và khách ẩn danh ngoại trừ người đang xem, đẩy `LiveLearnersUpdated` với 0s trễ), Đăng ký mới, Truy cập hàng ngày (DAU), và Tổng/trung bình thời gian học (biểu đồ/tổng kết lịch sử loại trừ tài khoản có `AdminPanel.Access`).

---

## 2. Quy tắc Nghiệp vụ Cốt lõi

1. **Không lưu Access Token vào LocalStorage & Hàng đợi 401**: Access Token chỉ giữ trong closure của [api-client.ts](../../practice-english-client/src/lib/api-client.ts); request 401 đồng thời được xếp vào `failedQueue` chờ refresh token.
2. **Kiểm tra Trạng thái & Quyền tức thì (`IMemoryCache` + SignalR `ForceLogout`)**:
   - [UserStatusMiddleware.cs](../../PracticeEnglish.Api/Middlewares/UserStatusMiddleware.cs) và `[HasPermission]` đọc `UserSecuritySnapshot` từ cache.
   - Khi tài khoản bị khóa hoặc thu hồi phiên, cache & session Redis bị xóa ngay lập tức và `AdminUserService` đẩy sự kiện SignalR `ForceLogout` để đăng xuất client đang mở; mọi request kế tiếp cũng nhận `403 Forbidden` hoặc `401 Unauthorized`.
3. **Chống Leo thang Đặc quyền (Anti-Escalation)**:
   - Actor chỉ được quản lý User/Role có `HierarchyLevel < ActorEffectiveLevel` và chỉ được cấp/gỡ quyền mình sở hữu.
   - Chặn tự khóa/tự hạ quyền chính mình và chặn khóa/gỡ `SuperAdmin` cuối cùng; chỉ cho phép xóa vĩnh viễn tài khoản tạo trước chưa từng đăng nhập.
4. **Nhất quán Múi giờ & Ghi Nhật ký Đồng thời**: `UserDailyStudyStat` dùng `(UserId, StudyDate)` Unique Index kết hợp PostgreSQL `ON CONFLICT DO UPDATE` (Safe UPSERT) khi ghi đồng thời.
5. **Tracking DAU & Heartbeat không làm chậm hệ thống**:
   - `UserStatusMiddleware` dùng cờ Redis `analytics:dau:synced:{date}:{userId}` (TTL 26h) để chỉ UPSERT `LastActiveAt` xuống PostgreSQL **tối đa 1 lần/user/ngày**.
   - [StudyHeartbeatTracker.tsx](../../practice-english-client/src/components/common/StudyHeartbeatTracker.tsx) kết nối tới `/hubs/presence` ([PresenceHub.cs](../../PracticeEnglish.Api/Hubs/PresenceHub.cs)): với khách ẩn danh luôn nối toàn trang (`module = "browse"` hoặc module học) kèm `guestId`; với tài khoản đăng nhập (kể cả có chức/quyền) thì `/hubs/notifications` lo trạng thái online toàn trang, còn `/hubs/presence` nối khi vào 1 trong 7 màn hình học. `StudyPresenceTracker` gộp kết nối nhiều tab theo `actorKey`, trừ ngay khi ngắt kết nối (`OnDisconnectedAsync`), hỗ trợ loại trừ `excludeActorKey` (user hiện tại đang xem `/admin`) và debounce 1.5s đẩy `LiveLearnersUpdated` tới từng viewer. Mỗi 30 giây khi đang học (tab visible và có tương tác gần đây hoặc đang phát audio), client gọi `ReportStudyTime` trên Hub để cộng `StudySeconds` (có anti-spam `delta < 15s` trên Redis, vẫn bỏ qua ghi `StudySeconds` lịch sử với `AdminPanel.Access`). Đường dẫn định danh màn hình học và quiet mode dùng chung `STUDY_ROUTE_MODULE_RULES` trong [analytics-service.ts](../../practice-english-client/src/services/analytics-service.ts).

---

## 3. Luồng Xác thực & Kiểm tra Quyền (Mermaid Sequence)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Web as Next.js Client
    participant Auth as AuthController / AuthService
    participant API as Protected API / Middleware
    participant Cache as IMemoryCache
    participant DB as PostgreSQL

    User->>Web: Đăng nhập Google
    Web->>Auth: POST /api/auth/google { idToken }
    Auth->>DB: Tìm/Tạo hoặc Liên kết AppUser (check IsActive)
    Auth->>Cache: Nạp UserSecuritySnapshot (Roles, Level, Permissions)
    Auth-->>Web: Set-Cookie refreshToken (HttpOnly) + Body UserDto
    Web->>API: Gọi API kèm Bearer JWT
    API->>Cache: Đọc UserSecuritySnapshot(UserId)
    alt Tài khoản bị khóa hoặc thiếu Permission
        API-->>Web: 403 Forbidden (ACCOUNT_LOCKED / PERMISSION_DENIED)
    else Hợp lệ
        API-->>Web: 200 OK
    end
```

---

## 4. Bản đồ Dữ liệu & Entry Points

- **Entities & Constants**:
  - [AppUser.cs](../../PracticeEnglish.Api/Entities/AppUser.cs), [AppRole.cs](../../PracticeEnglish.Api/Entities/AppRole.cs), [Permission.cs](../../PracticeEnglish.Api/Entities/Permission.cs), [RolePermission.cs](../../PracticeEnglish.Api/Entities/RolePermission.cs), [UserDailyStudyStat.cs](../../PracticeEnglish.Api/Entities/UserDailyStudyStat.cs)
  - [AppRoles.cs](../../PracticeEnglish.Api/Constants/AppRoles.cs), [AppPermissions.cs](../../PracticeEnglish.Api/Constants/AppPermissions.cs), [DbInitializer.cs](../../PracticeEnglish.Api/Data/DbInitializer.cs)
- **Backend Authorization & Services**:
  - [HasPermissionAttribute.cs](../../PracticeEnglish.Api/Authorization/HasPermissionAttribute.cs), [PermissionAuthorizationHandler.cs](../../PracticeEnglish.Api/Authorization/PermissionAuthorizationHandler.cs), [UserStatusMiddleware.cs](../../PracticeEnglish.Api/Middlewares/UserStatusMiddleware.cs)
  - [AuthController.cs](../../PracticeEnglish.Api/Controllers/AuthController.cs), [AccountController.cs](../../PracticeEnglish.Api/Controllers/AccountController.cs), [AdminUsersController.cs](../../PracticeEnglish.Api/Controllers/AdminUsersController.cs), [AdminRolesController.cs](../../PracticeEnglish.Api/Controllers/AdminRolesController.cs), [AdminAnalyticsController.cs](../../PracticeEnglish.Api/Controllers/AdminAnalyticsController.cs)
  - [AuthService.cs](../../PracticeEnglish.Api/Services/AuthService.cs), [UserSecurityCacheService.cs](../../PracticeEnglish.Api/Services/UserSecurityCacheService.cs), [AccountService.cs](../../PracticeEnglish.Api/Services/AccountService.cs), [AdminUserService.cs](../../PracticeEnglish.Api/Services/AdminUserService.cs), [AdminRoleService.cs](../../PracticeEnglish.Api/Services/AdminRoleService.cs), [AnalyticsService.cs](../../PracticeEnglish.Api/Services/AnalyticsService.cs), [StudyPresenceTracker.cs](../../PracticeEnglish.Api/Services/StudyPresenceTracker.cs), [PresenceHub.cs](../../PracticeEnglish.Api/Hubs/PresenceHub.cs)
- **Frontend**:
  - Guard, Auth & Permissions: [api-client.ts](../../practice-english-client/src/lib/api-client.ts), [use-auth-store.ts](../../practice-english-client/src/store/use-auth-store.ts), [use-permissions.ts](../../practice-english-client/src/hooks/use-permissions.ts), [AdminGuard.tsx](../../practice-english-client/src/components/admin/AdminGuard.tsx), [AdminSidebar.tsx](../../practice-english-client/src/components/admin/AdminSidebar.tsx), [StudyHeartbeatTracker.tsx](../../practice-english-client/src/components/common/StudyHeartbeatTracker.tsx)
  - Pages & Services: [profile/page.tsx](../../practice-english-client/src/app/(main)/profile/page.tsx), [admin/page.tsx](../../practice-english-client/src/app/(admin)/admin/page.tsx), [AdminAnalyticsSection.tsx](../../practice-english-client/src/app/(admin)/admin/components/AdminAnalyticsSection.tsx), [analytics-service.ts](../../practice-english-client/src/services/analytics-service.ts), [admin/users/page.tsx](../../practice-english-client/src/app/(admin)/admin/users/page.tsx), [admin/roles/page.tsx](../../practice-english-client/src/app/(admin)/admin/roles/page.tsx)
