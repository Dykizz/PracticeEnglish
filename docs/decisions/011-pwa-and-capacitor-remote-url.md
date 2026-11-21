# ADR-011: Kiến Trúc Di Động 2 Tầng (PWA Standalone + Capacitor 7 Remote URL)

- **Trạng thái**: Accepted
- **Ngày**: 2026-11-22

---

## Bối cảnh (Context)

`PracticeEnglish` là ứng dụng Next.js 16 (App Router) triển khai trên Cloudflare Workers (`https://practice-english.app`), sử dụng cơ chế bảo mật **Access Token trên RAM + HttpOnly Refresh Cookie** (ADR-004), **mã hóa Payload theo phiên ECDH P-256 + AES-256-GCM** (ADR-010), đăng nhập Google OAuth và thu âm luyện nói qua `MediaRecorder`.

Khi mở rộng sang thiết bị di động (Android & iOS), hệ thống cần:
1. Tái sử dụng 100% mã nguồn giao diện web hiện tại để không phải duy trì hai codebase song song.
2. Tự cập nhật tức thì mỗi khi deploy web mà không bắt người dùng cài lại app.
3. Không phá vỡ HttpOnly Refresh Cookie, Web Crypto (`crypto.subtle`), Google OAuth và quyền thu âm Microphone.

---

## Quyết định (Decision)

Áp dụng mô hình **2 tầng kế thừa nhau**:
1. **Tầng 1 — PWA Standalone**: Cấu hình `manifest.ts`, `viewportFit: "cover"`, Safe Area CSS, bộ icon chim bồ câu và Service Worker **Network-First** tối giản (chỉ xử lý `offline.html` khi mất mạng, không cache API).
2. **Tầng 2 — Capacitor 7 ở chế độ Remote URL (`mobile/`)**:
   - Tách thành thư mục độc lập `mobile/` ở root repo, trỏ `server.url` thẳng về `https://practice-english.app` (Secure Context HTTPS).
   - Giao tiếp giữa web và vỏ native thông qua lớp cầu nối zero-dependency (`native-bridge.ts` đọc `window.Capacitor.Plugins`).
   - Dùng `@capgo/capacitor-social-login` (chỉ bật provider `google`) cho Native Google Sign-In và mở rộng `AuthService.cs` hỗ trợ `Authentication:Google:AdditionalClientIds`.
   - Build APK tự động qua GitHub Actions (`.github/workflows/build-android.yml`) kèm xuất SHA-1 phục vụ khai báo Google Cloud Console.

---

## Phương án Thay thế & Lý do Loại bỏ

- **Capacitor Static Export (`output: "export"`)**:
  - Loại bỏ vì Next.js App Router đang dùng route động SSR trên Cloudflare Workers; đóng gói tĩnh dưới scheme `capacitor://localhost` dễ phát sinh lỗi cross-origin với HttpOnly Refresh Cookie trên iOS WKWebView và mất khả năng tự cập nhật tức thì khi deploy web (phải phụ thuộc dịch vụ OTA trả phí hoặc build lại APK/IPA mỗi lần sửa giao diện).
- **Viết lại bằng React Native / Flutter**:
  - Chi phí phát triển và bảo trì gấp đôi cho đội ngũ nhỏ; không tận dụng được hệ thống component luyện thi TOEIC, SRS, Dictation và AI đã hoàn thiện trên web.

---

## Hệ quả & Đánh đổi (Consequences)

- **Tích cực**:
  - 100% thay đổi UI/logic web tự cập nhật ngay lập tức trên cả PWA lẫn Capacitor App sau mỗi lần `pnpm cf:deploy`.
  - Giữ nguyên vẹn kiến trúc bảo mật ADR-004 (HttpOnly Refresh Cookie) và ADR-010 (`window.crypto.subtle` trên HTTPS).
  - Không làm tăng kích thước bundle web trên Cloudflare Workers.
- **Đánh đổi**:
  - Ứng dụng yêu cầu có kết nối Internet để tải giao diện mới nhất (hiển thị `offline.html` khi mất mạng).
  - Khi đưa bản iOS lên Apple App Store chính thức, cần lưu ý Apple Guideline 4.2 (ưu tiên bổ sung giá trị native như Push Notification nhắc học SRS hoặc dùng PWA/TestFlight trong giai đoạn đầu).
  - Bắt buộc khai báo thêm Android/iOS OAuth Client ID trên Google Cloud Console để Native Google Sign-In hoạt động trong file APK/IPA.
