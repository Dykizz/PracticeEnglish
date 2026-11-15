# ADR-004: Lưu Trữ Access Token Trên RAM và Refresh Token Qua HttpOnly Cookie

- **Trạng thái**: Accepted
- **Ngày**: 2026-11-15

---

## 1. Bối cảnh (Context)
Các ứng dụng web đơn trang (Single Page Application - SPA) thường lưu JWT Access Token trong `localStorage` để tiện khôi phục phiên. Tuy nhiên, `localStorage` dễ bị tấn công khai thác qua lỗ hổng XSS (Cross-Site Scripting) — bất kỳ mã JavaScript độc hại nào được tiêm vào ứng dụng đều có thể đọc toàn bộ token và giả mạo danh tính người dùng. Mặt khác, nếu lưu cả Access Token vào Cookie, việc quản lý CSRF và gửi header `Authorization: Bearer` tới các microservice hoặc API con sẽ bị hạn chế.

---

## 2. Quyết định (Decision)
Áp dụng mô hình **Bảo mật Kép (In-Memory Access Token + HttpOnly Refresh Cookie)**:
1. **Access Token trên RAM**:
   - Access Token chỉ được giữ trong biến bộ nhớ JS (in-memory closure) của module [api-client.ts](file:///d:/PracticeEnglish/practice-english-client/src/lib/api-client.ts) và Zustand store. Không bao giờ ghi vào `localStorage`, `sessionStorage` hay cookie không an toàn.
   - Hạn dùng ngắn: 60 phút.
2. **Refresh Token trong Cookie Bảo Mật**:
   - Refresh Token được backend đặt vào cookie với các cờ `HttpOnly` (chặn JavaScript đọc), `Secure` (chỉ gửi qua HTTPS), và `SameSite=None` (hoặc `Strict` tùy môi trường).
   - Hạn dùng dài: 7 ngày.
3. **Cơ chế Hàng đợi 401 Interceptor**:
   - Khi Access Token hết hạn, request đầu tiên gặp lỗi 401 kích hoạt làm mới token qua `POST /api/auth/refresh-token`.
   - Các request gửi cùng thời điểm được giữ lại trong mảng `failedQueue` và tự động gửi lại ngay sau khi có token mới.
4. **Khôi phục Tự động khi F5**:
   - Khi người dùng F5 hoặc mở tab mới (khiến RAM bị xóa), ứng dụng gửi ngầm 1 request `refresh-token` để lấy access token mới và dựng lại phiên đăng nhập mượt mà.

---

## 3. Phương án Thay thế & Lý do Loại bỏ
- **Lưu Access Token vào `localStorage`**: Dễ triển khai nhưng tiềm ẩn rủi ro bảo mật nghiêm trọng do XSS.
- **Dùng Session State lưu trên Redis/Database cho mỗi request**: Gây nghẽn I/O và làm mất đi ưu thế phi trạng thái (stateless) của kiến trúc REST API.

---

## 4. Hệ quả & Đánh đổi (Consequences)
- **Tích cực**:
  - Triệt tiêu nguy cơ rò rỉ token qua các kịch bản tấn công XSS.
  - Trải nghiệm người dùng liền mạch nhờ hàng đợi 401 tự động retry trong suốt.
- **Đánh đổi**:
  - Khi người dùng F5, luôn có 1 round-trip HTTP gọi `refresh-token` để cấp lại Access Token trước khi tải dữ liệu người dùng.
