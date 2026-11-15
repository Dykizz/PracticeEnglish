# ADR-001: Cơ chế Lưu Phiên Làm bài TOEIC Hybrid (localStorage 5s + DB 1m + keepalive + TTL 6h)

- **Trạng thái**: Accepted
- **Ngày**: 2026-11-15 (áp dụng tại commit `4e006c1`)

---

## 1. Bối cảnh (Context)
Trước khi tối ưu, phân hệ thi TOEIC L&R sử dụng cơ chế tự động lưu bằng cách gọi `PUT /api/toeic/lr/{id}/session` mỗi **5 giây** trực tiếp xuống PostgreSQL.
- **Vấn đề hiệu năng**: Với 100 người làm bài đồng thời, hệ thống phải xử lý 20–40 requests/giây chỉ để lưu nháp tiến độ (trong đó mỗi request chạm DB 3 lần: resolve exam, query session, update JSONB answers). Kể cả khi người học chỉ đọc đề không bấm đáp án hoặc đang tạm dừng xem hướng dẫn Part, API vẫn bị spam.
- **Rủi ro mất dữ liệu**: Khi người dùng tắt tab đột ngột (`beforeunload`), request Axios thông thường bị trình duyệt hủy, dẫn đến mất câu trả lời vừa chọn.
- **Tồn đọng rác**: Các phiên làm bài bỏ dở hàng tháng không được dọn dẹp, gây tốn dung lượng bảng `ToeicExamSessions`.

---

## 2. Quyết định (Decision)
Chuyển đổi sang kiến trúc **Lưu trữ 2 tầng (Hybrid Multi-Tier Auto-Save)**:
1. **Tầng 1 (Bộ đệm Trình duyệt - `localStorage`)**:
   - Debounce **5 giây** sau thao tác của người dùng (`answers`, `flags`, `currentQuestionNumber`), lưu nháp ngay vào `localStorage` theo key `toeic_exam_draft_${userId}_${examId}_${mode}`.
   - Khi tải lại trang hoặc rớt mạng tạm thời, hệ thống so sánh timestamp `updatedAt` của local và `lastActiveAt` từ DB, ưu tiên khôi phục bản mới hơn.
2. **Tầng 2 (Đồng bộ Cơ sở dữ liệu - PostgreSQL)**:
   - Giãn chu kỳ định kỳ từ 5 giây lên **60 giây** (giảm 12 lần tải server).
   - Áp dụng **Dirty Check** (`lastDbSavedSignatureRef`): Chỉ gọi API nếu snapshot hiện tại khác với lần lưu DB thành công gần nhất.
   - Tự động bỏ qua chu kỳ lưu định kỳ nếu `isTimerPaused` đang bật hoặc tab đang bị ẩn (`document.visibilityState === "hidden"`).
3. **Bảo vệ Khi Đóng Tab (`fetch keepalive`)**:
   - Viết hàm `saveSessionKeepalive` sử dụng API `fetch` chuẩn của trình duyệt với cờ `keepalive: true` và `Authorization: Bearer <token>`.
4. **Tự động Hết hạn sau 6 Giờ (TTL 6h)**:
   - Backend tự động xóa bản ghi trong DB nếu `LastActiveAt < UtcNow - 6h` khi được truy vấn.
   - Frontend tự động kiểm tra `updatedAt` và xóa key trong `localStorage` nếu quá 6 giờ.

---

## 3. Phương án Thay thế & Lý do Loại bỏ
- **Chỉ dùng `navigator.sendBeacon`**: Không thể sử dụng vì `sendBeacon` chỉ hỗ trợ method `POST` và không cho phép đính kèm header `Authorization: Bearer <token>`, trong khi API session cần bảo mật JWT và dùng method `PUT`.
- **Chỉ lưu `localStorage` không lưu DB**: Nếu học viên đổi thiết bị (từ máy tính sang điện thoại) hoặc bị xóa cache trình duyệt, toàn bộ bài làm dở sẽ mất sạch.
- **Dùng WebSocket**: Quá phức tạp và tốn tài nguyên duy trì kết nối cho một tác vụ lưu nháp định kỳ.

---

## 4. Hệ quả & Đánh đổi (Consequences)
- **Tích cực**:
  - Giảm hơn **90%** số lượng request ghi xuống cơ sở dữ liệu.
  - Loại bỏ hoàn toàn request thừa khi vừa mở đề hoặc đang tạm dừng.
  - Chống mất dữ liệu tối đa khi tắt tab đột ngột hoặc mất điện nhờ lớp đệm `localStorage` tức thời.
- **Đánh đổi**:
  - Chuẩn `keepalive` giới hạn payload tối đa 64 KB (đã an toàn vì payload TOEIC chỉ ~5–10 KB).
  - Cần gắn `userId` vào key `localStorage` để chống rò rỉ phiên làm bài giữa các tài khoản dùng chung máy.
