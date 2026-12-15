# Phân hệ Góp ý Người dùng (User & Anonymous Feedback)

> Last verified: 2026-12-15 (working tree)

## 1. Tổng quan & Phạm vi

Cho phép cả **người dùng đã đăng nhập** và **khách ẩn danh** gửi báo lỗi, đề xuất tính năng hoặc góp ý nội dung ngay từ bất kỳ màn hình nào thông qua **Dialog góp ý nhanh** (`Header`, `Sidebar`, `MobileNav`).
- **Người dùng đã đăng nhập**: tự động gắn `UserId` vào góp ý (không có chế độ ẩn danh), có thể xem danh sách đã gửi, lọc theo trạng thái và trao đổi qua lại nhiều lượt với Quản trị viên tại trang riêng `/feedbacks` (*Sidebar / MobileNav / Menu tài khoản → Góp ý của tôi*).
- **Khách ẩn danh**: không yêu cầu đăng nhập (`UserId = null`), tùy chọn để lại `ContactEmail` để nhận liên hệ khi cần (không mở luồng hội thoại 2 chiều trên app).
- **Quản trị viên**: theo dõi thống kê, lọc, xem ảnh chụp màn hình, cập nhật trạng thái/phản hồi và xóa góp ý tại `/admin/feedbacks`.

---

## 2. Quy tắc Nghiệp vụ Cốt lõi

- **Định danh tự động**: Nếu có Access Token hợp lệ (`CurrentUserId != null`), backend tự động gán `UserId = CurrentUserId` và bỏ qua `ContactEmail`. Ngược lại, `UserId = null` (khách ẩn danh).
- **Upload ảnh an toàn không mở presign công khai**: Tối đa **3 ảnh** chụp màn hình (JPEG/PNG/WebP, ≤ 5 MB/ảnh, tổng request ≤ 12 MB) cho cả góp ý ban đầu lẫn từng tin nhắn trao đổi sau. Client nén sang WebP trước khi gửi qua `multipart/form-data`; server chỉ upload lên Cloudflare R2 (`folder: feedback`) sau khi vượt qua kiểm tra Rate Limit, Honeypot, Validation và **Magic Bytes**.
- **Theo dõi trạng thái chưa đọc (`UserLastReadAt` & `AdminLastReadAt`)**: Tự động đánh dấu đã đọc khi từng bên mở xem chi tiết, trả về `IsUnread` trên từng mục và `Summary.UnreadCount` cho cả User (`/feedbacks`) lẫn Admin (`/admin/feedbacks`).
- **Tải phân trang & Cuộn tự động tin nhắn (10 tin/lần)**: Chi tiết góp ý chỉ tải **10 tin nhắn mới nhất** (`TotalMessageCount`, `HasMoreMessages`). Khi người dùng cuộn lên trên đỉnh khung chat (`FeedbackThreadList`), client tải thêm từng đợt 10 tin nhắn cũ hơn qua cursor `beforeId` (`/api/feedbacks/mine/{id}/messages` và `/api/admin/feedbacks/{id}/messages`) đồng thời giữ nguyên vị trí đang đọc, và tự động cuộn xuống tin nhắn mới nhất khi gửi hoặc nhận tin mới realtime.
- **Chống spam đa lớp**:
  - Rate Limiting policy `feedback-submit` (mặc định 10 phút: Guest 3 lượt theo IP, Member 10 lượt theo UserId).
  - Trường honeypot ẩn `website`: nếu có giá trị (bot tự điền), trả về `201` giả lập và bỏ qua ghi DB/R2.
- **Toàn vẹn lưu trữ R2**: Nếu lưu DB thất bại sau khi upload ảnh, backend rollback gọi `DeleteRangeAsync`. Khi Admin xóa góp ý, ảnh của góp ý gốc lẫn toàn bộ ảnh trong các tin nhắn trao đổi được dọn sạch trên R2.

---

## 3. Luồng Xử lý Chính

```mermaid
flowchart TD
    UI["FeedbackDialog (Header / Sidebar / MobileNav)"] -->|"Nén ảnh WebP + FormData (kèm PageUrl)"| API["POST /api/feedbacks"]
    API --> RL["RateLimiter: feedback-submit"]
    RL -->|"Vượt ngưỡng"| R429["429 Too Many Requests"]
    RL -->|"Hợp lệ"| HP{"Honeypot 'website' có dữ liệu?"}
    HP -->|"Có"| Fake201["Trả 201 giả lập (Không ghi DB/R2)"]
    HP -->|"Không"| Val["Validate nội dung + Magic Bytes (JPEG/PNG/WebP)"]
    Val --> R2["Upload R2 (folder: feedback)"]
    R2 --> DB["Lưu bảng Feedbacks"]
    DB -->|"Lỗi DB"| Rollback["DeleteRangeAsync trên R2"]
    DB -->|"Thành công"| OK201["201 Created"]
```

---

## 4. Bản đồ Dữ liệu & Entry Points

- **Entities & Enums**: [Feedback.cs](../../PracticeEnglish.Api/Entities/Feedback.cs), [FeedbackMessage.cs](../../PracticeEnglish.Api/Entities/FeedbackMessage.cs), [FeedbackEnums.cs](../../PracticeEnglish.Api/Entities/Enums/FeedbackEnums.cs)
- **Backend**: [FeedbacksController.cs](../../PracticeEnglish.Api/Controllers/FeedbacksController.cs), [AdminFeedbacksController.cs](../../PracticeEnglish.Api/Controllers/AdminFeedbacksController.cs), [FeedbackService.cs](../../PracticeEnglish.Api/Services/FeedbackService.cs), [FeedbackDtos.cs](../../PracticeEnglish.Api/DTOs/Feedbacks/FeedbackDtos.cs)
- **Permissions & Rate Limit**: [AppPermissions.cs](../../PracticeEnglish.Api/Constants/AppPermissions.cs), [RateLimitPolicies.cs](../../PracticeEnglish.Api/Constants/RateLimitPolicies.cs)
- **Frontend User**: [FeedbackDialog.tsx](../../practice-english-client/src/components/common/FeedbackDialog.tsx), [page.tsx](../../practice-english-client/src/app/(main)/feedbacks/page.tsx), [UserFeedbackThreadDialog.tsx](../../practice-english-client/src/app/(main)/feedbacks/components/UserFeedbackThreadDialog.tsx), [FeedbackThreadList.tsx](../../practice-english-client/src/components/common/FeedbackThreadList.tsx), [FeedbackMessageComposer.tsx](../../practice-english-client/src/components/common/FeedbackMessageComposer.tsx), [useFeedbackImageAttachments.ts](../../practice-english-client/src/components/common/useFeedbackImageAttachments.ts), [ReportContentButton.tsx](../../practice-english-client/src/components/common/ReportContentButton.tsx), [feedback-service.ts](../../practice-english-client/src/services/feedback-service.ts), [use-feedback-modal-store.ts](../../practice-english-client/src/store/use-feedback-modal-store.ts), [feedback.ts](../../practice-english-client/src/types/feedback.ts)
- **Frontend Admin**: [page.tsx](../../practice-english-client/src/app/(admin)/admin/feedbacks/page.tsx) (bố cục Master–Detail 2 cột), [FeedbackDetailPanel.tsx](../../practice-english-client/src/app/(admin)/admin/feedbacks/components/FeedbackDetailPanel.tsx), [useAdminFeedbacks.ts](../../practice-english-client/src/app/(admin)/admin/feedbacks/hooks/useAdminFeedbacks.ts)

---

## 5. Edge Cases & Lưu ý Vận hành

- **Vòng đời trạng thái trong trao đổi 2 chiều**: Khi góp ý đang ở trạng thái `New` và Admin gửi tin nhắn đầu tiên (không chọn trạng thái mới), hệ thống tự chuyển sang `InProgress`. Nếu góp ý đang `Resolved` mà User nhắn phản hồi thêm, hệ thống tự mở lại `InProgress`. Khi trạng thái là `Closed`, User bị chặn gửi tin nhắn mới (`400 Bad Request`).
- **Khách ẩn danh**: Do không có `UserId`, Admin không gửi tin nhắn qua luồng `FeedbackMessages` mà cập nhật trạng thái xử lý và liên hệ thủ công qua `ContactEmail` (nếu khách có để lại).
- **Bảo vệ Magic Bytes**: Chỉ đọc 12 bytes đầu để xác thực định dạng JPEG (`FF D8 FF`), PNG (`89 50 4E 47 0D 0A 1A 0A`) hoặc WebP (`RIFF....WEBP`), ngăn tệp giả mạo phần mở rộng.
