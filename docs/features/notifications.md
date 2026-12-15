# Hệ thống Thông báo Realtime (Notifications & SignalR)

> Last verified: 2026-12-15 (commit `ff7af53`)

## 1. Tổng quan & Phạm vi

Phân hệ cung cấp kênh thông báo hợp nhất theo thời gian thực dựa trên **ASP.NET Core SignalR** cho cả **Người dùng (User)** và **Nhân sự Quản trị (Staff/Admin)**:
- **Thông báo tự động cho User**: khi Quản trị viên phản hồi góp ý (`FeedbackReply`), đổi trạng thái xử lý (`FeedbackStatusChanged`), hoặc điều chỉnh ví AI Credit (`CreditAdjusted`).
- **Thông báo chủ động từ Admin (`/admin/notifications`)**: phát thông báo **Toàn hệ thống (Broadcast)** hoặc chọn lọc **Cá nhân (tối đa 100 người dùng/lần)** kèm đường dẫn điều hướng nội bộ an toàn (`ActionUrl`).
- **Realtime cho Góp ý, Staff Sidebar, Live Presence, AudioJob & ForceLogout**:
  - Đẩy `FeedbackUpdated` tới group `feedback-staff` để cập nhật badge góp ý chưa đọc và khung chat.
  - Đẩy `LiveLearnersUpdated` (từ `PresenceHub` + `StudyPresenceTracker`, debounce 1.5s) tới group `admin-dashboard` để cập nhật trực tiếp **"Đang học lúc này"** và **"Phân bố đang học"** trên Admin Dashboard mà không cần polling 60s.
  - Đẩy `AudioJobUpdated` tới group `audio-jobs-staff` thay thế hoàn toàn polling 1s/2s trong `useAudioJob`.
  - Đẩy `ForceLogout` trực tiếp tới user khi Admin khóa tài khoản hoặc thu hồi phiên.

---

## 2. Quy tắc Nghiệp vụ & Bảo mật Cốt lõi

- **Mô hình 2 bảng cho Broadcast**: Thông báo toàn hệ thống lưu **1 dòng duy nhất** với `UserId = null` trong `Notifications`; người dùng mới tạo tài khoản chỉ nhìn thấy Broadcast có `CreatedAt >= user.CreatedAt` và không do chính mình phát (`CreatedById != userId`, đồng thời SignalR loại trừ các connection của người phát qua `Clients.AllExcept`). Trạng thái đã đọc và ẩn cá nhân (`IsDismissed`) lưu riêng ở `UserBroadcastNotificationReads` qua PostgreSQL `INSERT ... ON CONFLICT DO UPDATE/DO NOTHING`.
- **Tự động dọn sau 7 ngày & Xóa từng thông báo**:
  - `NotificationCleanupWorker` (`BackgroundService`) chạy định kỳ mỗi 6 tiếng: xóa thông báo cá nhân đã đọc quá 7 ngày và đánh dấu `IsDismissed = true` cho biên nhận Broadcast đã đọc quá 7 ngày (đồng thời truy vấn `GetMyNotificationsAsync` lọc bỏ tức thì).
  - Người dùng có thể bấm **Đánh dấu đã đọc** hoặc **Xóa thông báo** trực tiếp ngay trong Popover Chuông trên `Header` (có phân loại *Tất cả / Góp ý / AI Credit / Hệ thống*, lọc *Chưa đọc* và cuộn overflow tải thêm) mà không cần trang riêng.
- **Chống spam bằng Gom nhóm (`GroupKey` Coalescing)**: Khi Admin nhắn liên tiếp nhiều lần trên cùng một góp ý (`feedback:{feedbackId}`) mà User chưa đọc thông báo trước đó, hệ thống cập nhật nội dung & thời gian của thông báo chưa đọc hiện có thay vì sinh nhiều dòng trùng lặp.
- **Chế độ Im lặng Tập trung & Trong Khung chat**: Khi người dùng đang làm bài thi/luyện tập (`/toeic/lr/[id]`, `/toeic/dictation/[id]`, `/toeic/wrong-answers/drill`, `/decks/study`, `/articles/[id]`, `/picture-practice/[id]`, `/speaking-practice/[id]`), hệ thống chỉ cập nhật ngầm badge thông báo mà **không hiện Toast** gây mất tập trung. Khi đang mở trực tiếp đúng đoạn chat góp ý (`activeFeedbackId` & tab đang hiển thị), thông báo mới cho góp ý đó sẽ cập nhật tin nhắn im lặng và tự động đánh dấu đã đọc.
- **Post-Commit & Fault-Tolerant Dispatch**: Chỉ phát SignalR **sau khi commit DB thành công** và bọc `try/catch` để lỗi kết nối WebSocket không làm hỏng nghiệp vụ chính.
- **Kiểm soát `ActionUrl` an toàn**: Chỉ chấp nhận đường dẫn nội bộ hợp lệ bắt đầu bằng `/` (chặn `//evil.com`, `/\evil.com`, `http(s)://`, `javascript:`, ký tự điều khiển) ở cả Backend và Frontend.
- **Tách luồng Auth & Middleware cho SignalR**: `JwtBearerEvents.OnMessageReceived` chỉ đọc query `access_token` cho đường dẫn `/hubs/*`; đường dẫn `/hubs` được miễn trừ khỏi `PayloadEncryptionMiddleware` và `GlobalLimiter`.

---

## 3. Luồng Xử lý Chính

```mermaid
sequenceDiagram
    participant A as Admin (/admin/feedbacks hoặc /admin/notifications)
    participant API as PracticeEnglish.Api + NotificationHub
    participant DB as PostgreSQL
    participant U as User (Header Bell / /notifications / /feedbacks)

    Note over U,API: Kết nối /hubs/notifications (JWT accessTokenFactory + onreconnected resync)
    A->>API: Gửi phản hồi góp ý / Phát thông báo
    API->>DB: Lưu hoặc Coalesce Notification (SaveChangesAsync)
    API-->>U: SignalR NotificationReceived (+ FeedbackUpdated nếu là góp ý)
    U->>U: Cập nhật badge Chuông, invalidate React Query & hiện Toast gọn

    Note over U,A: Khi User gửi góp ý mới hoặc nhắn tiếp
    U->>API: POST /api/feedbacks hoặc /messages
    API-->>A: SignalR FeedbackUpdated tới group "feedback-staff"
    A->>API: GET /api/admin/feedbacks/unread-count -> cập nhật AdminSidebar badge
```

---

## 4. Bản đồ Dữ liệu & Entry Points

- **Entities & Enum**:
  - [Notification.cs](../../PracticeEnglish.Api/Entities/Notification.cs), [UserBroadcastNotificationRead.cs](../../PracticeEnglish.Api/Entities/UserBroadcastNotificationRead.cs), [NotificationEnums.cs](../../PracticeEnglish.Api/Entities/Enums/NotificationEnums.cs)
- **Backend**:
  - Hubs: [INotificationClient.cs](../../PracticeEnglish.Api/Hubs/INotificationClient.cs), [NotificationHub.cs](../../PracticeEnglish.Api/Hubs/NotificationHub.cs), [PresenceHub.cs](../../PracticeEnglish.Api/Hubs/PresenceHub.cs)
  - Service, Tracker & Worker: [INotificationService.cs](../../PracticeEnglish.Api/Interfaces/INotificationService.cs), [NotificationService.cs](../../PracticeEnglish.Api/Services/NotificationService.cs), [StudyPresenceTracker.cs](../../PracticeEnglish.Api/Services/StudyPresenceTracker.cs), [NotificationCleanupWorker.cs](../../PracticeEnglish.Api/Services/Background/NotificationCleanupWorker.cs), [NotificationsController.cs](../../PracticeEnglish.Api/Controllers/NotificationsController.cs), [AdminNotificationsController.cs](../../PracticeEnglish.Api/Controllers/AdminNotificationsController.cs), [AdminFeedbacksController.cs](../../PracticeEnglish.Api/Controllers/AdminFeedbacksController.cs)
- **Frontend**:
  - Realtime & Service: [NotificationRealtimeProvider.tsx](../../practice-english-client/src/components/common/NotificationRealtimeProvider.tsx), [use-notification-ui-store.ts](../../practice-english-client/src/store/use-notification-ui-store.ts), [notification-service.ts](../../practice-english-client/src/services/notification-service.ts), [notification.ts](../../practice-english-client/src/types/notification.ts)
  - User UI: [Header.tsx](../../practice-english-client/src/components/common/Header.tsx), [NotificationBellPopover.tsx](../../practice-english-client/src/components/common/NotificationBellPopover.tsx), [feedbacks/page.tsx](../../practice-english-client/src/app/(main)/feedbacks/page.tsx)
  - Admin UI: [AdminSidebar.tsx](../../practice-english-client/src/components/admin/AdminSidebar.tsx), [admin/notifications/page.tsx](../../practice-english-client/src/app/(admin)/admin/notifications/page.tsx), [useAdminNotifications.ts](../../practice-english-client/src/app/(admin)/admin/notifications/hooks/useAdminNotifications.ts)

---

## 5. Edge Cases & Lưu ý Vận hành

- **Rớt mạng tạm thời**: Client đăng ký `onreconnected` trên SignalR để tự động `invalidateQueries` toàn bộ `notifications`, `feedbacks/mine`, và `admin/feedbacks`.
- **Enum serialization qua SignalR**: `Program.cs` cấu hình riêng `AddSignalR().AddJsonProtocol(...)` với `JsonStringEnumConverter` để đồng bộ với MVC REST controllers.
- **Tránh vòng lặp invalidate chi tiết góp ý**: Endpoint `GetDetail` tự đánh dấu đã đọc nhưng không phát sự kiện `FeedbackUpdated` lên SignalR; frontend cập nhật trực tiếp cache danh sách và `unread-count` để tránh gọi lại chính nó.
