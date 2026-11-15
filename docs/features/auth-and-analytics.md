# Phân hệ Xác thực & Thống kê Hoạt động (Auth & Analytics)

> Last verified: 2026-11-15 (commit `4e006c1`)

Phân hệ quản lý định danh người dùng qua **Google OAuth 2.0**, cơ chế bảo mật kết hợp **JWT trên RAM** và **HttpOnly Cookie**, cùng bảng thống kê học tập hàng ngày (`UserDailyStudyStat`).

---

## 1. Tổng quan & Phạm vi

- **Đăng nhập một chạm (Google Sign-In)**: Xác thực ID Token qua thư viện `Google.Apis.Auth`, tự động liên kết hoặc tạo mới `AppUser` qua ASP.NET Core Identity.
- **Bảo mật Token kép**: Access Token (thời hạn 60 phút) được lưu trữ hoàn toàn trên RAM của trình duyệt; Refresh Token (thời hạn 7 ngày) được lưu trong cookie `HttpOnly`, `SameSite=None` (hoặc `Strict`), `Secure`.
- **Thống kê Học tập & Streak**: Theo dõi số thẻ đã ôn tập (`CardsReviewed`), số phút đã học (`MinutesStudied`) theo từng ngày `StudyDate`.

---

## 2. Quy tắc Nghiệp vụ Cốt lõi

1. **Không lưu Access Token vào LocalStorage**:
   - Để ngăn ngừa triệt để các cuộc tấn công XSS trộm token, Access Token chỉ tồn tại trong biến closure `accessToken` của [api-client.ts](file:///d:/PracticeEnglish/practice-english-client/src/lib/api-client.ts) và Zustand store.
2. **Cơ chế Hàng đợi 401 (Refresh Token Queue)**:
   - Khi token hết hạn, request đầu tiên kích hoạt quy trình làm mới `POST /api/auth/refresh-token`.
   - Các request gửi đồng thời khác được đưa vào `failedQueue`, chờ nhận access token mới rồi tự động retry bằng `apiClient(originalRequest)` mà không phát sinh lỗi 401 lan truyền.
3. **Nhất quán Múi giờ Học tập (Timezone Safe)**:
   - Thống kê ngày học `UserDailyStudyStat` dùng cột `DateOnly StudyDate` kết hợp `(UserId, StudyDate)` Unique Index. Khi người dùng học tập tại múi giờ Việt Nam (UTC+7), client truyền hoặc offset ngày để tránh ghi nhầm vào ngày hôm trước.
4. **An toàn Ghi Nhật ký Đồng thời**:
   - Sử dụng bắt ngoại lệ `DbUpdateException` hoặc logic UPSERT khi người dùng ôn tập đồng thời nhiều thẻ trong cùng một ngày.

---

## 3. Luồng Xử lý Chính (Mermaid Sequence)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Web as Next.js Client
    participant Auth as AuthController / AuthService
    participant Google as Google Identity Server
    participant DB as PostgreSQL

    User->>Web: Nhấn Đăng nhập với Google
    Web->>Google: Nhận Google ID Token
    Google-->>Web: id_token
    Web->>Auth: POST /api/auth/google { idToken }
    Auth->>Google: Validate token với GoogleJsonWebSignature
    Google-->>Auth: Payload (Email, Name, Avatar)
    Auth->>DB: Tìm hoặc tạo AppUser & UserLoginInfo
    Auth->>Auth: Sinh Access Token (JWT) & Refresh Token
    Auth->>DB: Cập nhật RefreshToken & Hạn dùng vào AppUser
    Auth-->>Web: Set-Cookie: refreshToken (HttpOnly, Secure) + Body: { user, token }
    Web->>Web: Lưu token vào RAM (apiClient) & Zustand
    Web-->>User: Điều hướng vào Dashboard
```

---

## 4. Bản đồ Dữ liệu & Entry Points

- **Entities**:
  - [AppUser.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/AppUser.cs): Mở rộng từ `IdentityUser`, chứa `FullName`, `AvatarUrl`, `RefreshToken`, `RefreshTokenExpiryTime`.
  - [UserDailyStudyStat.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/UserDailyStudyStat.cs): Thống kê ngày học, thẻ đã ôn, thời gian học.
- **Backend**:
  - [AuthController.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Controllers/AuthController.cs): Các endpoints `/api/auth/google`, `/api/auth/refresh-token`, `/api/auth/logout`.
  - [AuthService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/AuthService.cs): Xác thực token Google và điều phối Identity.
  - [TokenService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/TokenService.cs): Sinh chuỗi JWT và refresh token ngẫu nhiên.
- **Frontend**:
  - Interceptor & Token RAM: [api-client.ts](file:///d:/PracticeEnglish/practice-english-client/src/lib/api-client.ts)
  - Auth Store: [use-auth-store.ts](file:///d:/PracticeEnglish/practice-english-client/src/store/use-auth-store.ts)
  - Auth Service: [auth-service.ts](file:///d:/PracticeEnglish/practice-english-client/src/services/auth-service.ts)

---

## 5. Edge Cases & Lưu ý Vận hành

1. **Khôi phục Phiên khi F5**: Khi người dùng tải lại trang, RAM bị xóa. Ứng dụng tự động gửi `POST /api/auth/refresh-token` dựa trên cookie `HttpOnly` sẵn có để nhận lại Access Token mới và khôi phục trạng thái đăng nhập.
2. **Thu hồi Token khi Đăng xuất**: Gọi `POST /api/auth/logout` xóa RefreshToken trong CSDL và gửi chỉ thị `Delete("refreshToken")` về trình duyệt.
