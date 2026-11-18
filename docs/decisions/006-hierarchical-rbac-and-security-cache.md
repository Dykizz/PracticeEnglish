# ADR-006: Phân cấp Quyền (Hierarchical RBAC) kết hợp `IMemoryCache`

- **Trạng thái**: Accepted
- **Ngày**: 2026-11-18

---

## 1. Bối cảnh (Context)

Hệ thống ban đầu chỉ có 2 vai trò phẳng (`Admin`, `User`) kiểm tra qua `[Authorize(Roles = AppRoles.Admin)]` và JWT Claims (hạn 60 phút theo [ADR-004](004-jwt-ram-and-refresh-cookie.md)). Khi mở rộng sang nhiều nhóm vận hành (Biên tập viên nội dung, Kiểm duyệt viên, Quản trị viên, Quản trị tối cao) và quản lý tài khoản chi tiết, mô hình cũ bộc lộ 3 giới hạn:

1. **Không tách biệt được quyền theo từng module**: Không thể cấp quyền biên tập TOEIC/Articles mà không trao luôn quyền quản trị tài khoản.
2. **Nguy cơ leo thang đặc quyền (Privilege Escalation)**: Thiếu cơ chế giới hạn cấp bậc để ngăn người quản lý cấp trung tự tạo hoặc chỉnh sửa vai trò ngang/cao hơn mình.
3. **Độ trễ thu hồi quyền & khóa tài khoản**: Nếu nhúng toàn bộ quyền vào JWT Claims, việc khóa tài khoản hoặc thu hồi quyền chỉ có hiệu lực sau khi Access Token hết hạn (tối đa 60 phút).

---

## 2. Quyết định (Decision)

Áp dụng kiến trúc **Hierarchical RBAC + Granular Permissions** kết hợp **Hybrid JWT & `IMemoryCache`**:

1. **Phân cấp theo `HierarchyLevel` (1–100) + Quyền chi tiết (`Resource.Action`)**:
   - `AppRole` mở rộng `IdentityRole` với `HierarchyLevel`, `DisplayName`, `IsSystem`.
   - 5 System Roles mặc định: `SuperAdmin` (100), `Admin` (80), `ContentEditor` (50), `Moderator` (40), `User` (10); cho phép tạo Custom Roles với cấp bậc `< EffectiveLevel` của người tạo.
   - Quyền chi tiết khai báo code-first trong [AppPermissions.cs](../../PracticeEnglish.Api/Constants/AppPermissions.cs) và tự động đồng bộ vào bảng `Permissions` khi khởi động.
2. **Luật Chống Leo thang (Anti-Escalation)**:
   - Người thực hiện (`Actor`) chỉ được thao tác trên Role hoặc User có cấp bậc **thấp hơn hẳn** (`TargetLevel < ActorEffectiveLevel`).
   - Khi tạo/sửa Role, chỉ được cấp hoặc gỡ các quyền mà chính `Actor` đang sở hữu (trừ `SuperAdmin`).
   - Chặn tự khóa/tự hạ quyền chính mình và chặn khóa/gỡ `SuperAdmin` cuối cùng.
3. **Thực thi quyền & Thu hồi tức thì qua `IMemoryCache`**:
   - JWT giữ gọn nhẹ với thông tin định danh.
   - [UserSecurityCacheService.cs](../../PracticeEnglish.Api/Services/UserSecurityCacheService.cs) lưu `UserSecuritySnapshot` (`IsActive`, `EffectiveLevel`, `Roles`, `Permissions`) trong `IMemoryCache` (TTL 15 phút).
   - [UserStatusMiddleware.cs](../../PracticeEnglish.Api/Middlewares/UserStatusMiddleware.cs) và [PermissionAuthorizationHandler.cs](../../PracticeEnglish.Api/Authorization/PermissionAuthorizationHandler.cs) kiểm tra snapshot ở mọi request có `[Authorize]` / `[HasPermission]`, trả `403 Forbidden` kèm mã `ACCOUNT_LOCKED` hoặc `PERMISSION_DENIED`.
   - Mọi thao tác khóa tài khoản, đổi Role hoặc sửa quyền Role lập tức gọi `InvalidateUser` / `InvalidateRoleAsync` để xóa cache.

---

## 3. Phương án Thay thế & Lý do Loại bỏ

- **Nhúng toàn bộ Permissions vào JWT Claims (thuần Stateless)**: Làm phình kích thước header JWT và không thu hồi quyền/khóa tài khoản tức thì trong vòng 60 phút.
- **Truy vấn PostgreSQL ở mỗi HTTP Request**: Đảm bảo real-time nhưng tạo thêm chi phí I/O DB trên mọi endpoint có `[Authorize]`.
- **Cây kế thừa Role tự động (`ParentRoleId`)**: Dễ gây nhầm lẫn hướng kế thừa khi có nhiều nhánh ngang hàng (Editor vs Moderator); chọn `HierarchyLevel` số nguyên kết hợp nhân bản quyền mẫu giúp minh bạch và dễ kiểm soát hơn.

---

## 4. Hệ quả & Đánh đổi (Consequences)

- **Tích cực**:
  - Khóa tài khoản và thay đổi phân quyền có hiệu lực **ngay lập tức** trên toàn bộ API mà vẫn giữ chi phí kiểm tra trong RAM gần như bằng 0.
  - Đáp ứng nguyên tắc đặc quyền tối thiểu (Least Privilege) ở cả Backend (`[HasPermission]`) lẫn Frontend (`usePermissions`, `AdminSidebar`).
- **Đánh đổi**:
  - `IMemoryCache` là cache cục bộ theo từng instance; nếu tương lai mở rộng hệ thống chạy nhiều instance API song song (horizontal scaling), cần thay `IMemoryCache` bằng Redis / Distributed Cache + Pub/Sub invalidation.
