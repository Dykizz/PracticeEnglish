# ADR-012: Hệ thống Thông báo Realtime bằng ASP.NET Core SignalR & Mô hình 2 Bảng Broadcast

- **Trạng thái**: Accepted
- **Ngày**: 2026-12-15

## Bối cảnh (Context)

Sau khi triển khai luồng trao đổi 2 chiều cho Góp ý (`FeedbackMessages`), người dùng và quản trị viên vẫn phải bấm "Làm mới" hoặc chuyển trang để biết có phản hồi mới. Đồng thời hệ thống cần phát thông báo chung (bảo trì, cập nhật nội dung, biến động AI Credit) mà không làm phình bảng CSDL khi có thông báo toàn hệ thống và không gây spam chuông thông báo cho Admin.

## Quyết định (Decision)

1. **Sử dụng ASP.NET Core SignalR tích hợp sẵn trong `.NET 10`** (`/hubs/notifications`) thay vì dựng một dịch vụ WebSocket/Socket.IO tách rời, kết hợp `Hub<INotificationClient>` strongly-typed và React Query invalidation (`NotificationRealtimeProvider`).
2. **Mô hình 2 bảng cho Broadcast (`Notifications` + `UserBroadcastNotificationReads`)**: Broadcast lưu 1 bản ghi với `UserId = null`; hành động đánh dấu đã đọc ghi vào bảng biên nhận bằng SQL `INSERT ... ON CONFLICT DO NOTHING`.
3. **Coalescing theo `GroupKey`** cho các thông báo phản hồi góp ý lặp lại khi chưa đọc.
4. **Tách kênh Staff & Tích hợp Presence / AudioJob / ForceLogout**:
   - Group `feedback-staff`: nhận `FeedbackUpdated` để cập nhật badge góp ý chưa đọc trên `AdminSidebar`.
   - Group `admin-dashboard` & `PresenceHub` (`/hubs/presence`, `[AllowAnonymous]`): theo dõi học viên (Member & Guest) đang ở màn hình học theo thời gian thực qua `StudyPresenceTracker` (dedup nhiều tab, trừ ngay khi `OnDisconnectedAsync`, debounce 1.5s), thay thế polling 60s và cửa sổ trễ 90s trên Admin Dashboard.
   - Group `audio-jobs-staff`: nhận `AudioJobUpdated` thay cho polling 1s/2s của tiến trình sinh audio nền.
   - `ForceLogout`: đẩy thẳng tới user bị khóa hoặc thu hồi phiên để đăng xuất tức thì.

## Phương án Thay thế & Lý do Loại bỏ

- **Short/Long Polling định kỳ**: Tốn tài nguyên kết nối và độ trễ cao cho trải nghiệm chat góp ý và cập nhật ví AI Credit.
- **Nhân bản N dòng `Notification` khi Broadcast**: Chi phí ghi DB cao khi số lượng người dùng tăng và gây khó khăn cho thao tác thu hồi/xóa hàng loạt.
- **Server-Sent Events (SSE) thuần**: SignalR tự động thương lượng WebSocket → SSE → Long Polling và tích hợp sẵn `Clients.User(...)`, `Groups`, và `withAutomaticReconnect`.

## Hệ quả & Đánh đổi (Consequences)

- **Tích cực**: Độ trễ gần như bằng 0 cho cả chat góp ý, chuông thông báo và badge Admin; bảng `Notifications` gọn nhẹ, an toàn concurrency với `ON CONFLICT DO NOTHING`.
- **Lưu ý vận hành**: Nếu sau này mở rộng từ single-node sang nhiều instance API, cần cấu hình thêm **SignalR Redis Backplane** (`AddStackExchangeRedis`) để đồng bộ các kết nối WebSocket giữa các node. Ngoài ra, phải luôn loại trừ đường dẫn `/hubs` khỏi `PayloadEncryptionMiddleware` và `GlobalLimiter`.
