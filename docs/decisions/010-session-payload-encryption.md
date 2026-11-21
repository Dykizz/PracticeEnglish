# ADR-010: Mã hóa Payload Phản hồi API theo Phiên (ECDH P-256 + AES-256-GCM)

> Last verified: 2026-11-21

## Bối cảnh (Context)

Các phản hồi JSON từ API (đặc biệt nội dung đề thi TOEIC, bài đọc, từ vựng) hiển thị trực tiếp dưới dạng plaintext trên tab Network của Chrome DevTools, tạo điều kiện cho người dùng phổ thông xem lén cấu trúc dữ liệu hoặc các script cào dữ liệu đơn giản đọc trực tiếp response.

## Quyết định (Decision)

Áp dụng cơ chế **Hybrid Encryption theo phiên (BE → FE)** bằng thuật toán chuẩn công nghiệp, chạy hoàn toàn bằng API native của `.NET 10` và trình duyệt (`Web Crypto API`) không cần thư viện bên thứ ba:

1. **Trao đổi khóa (Key Exchange):** Ephemeral **ECDH P-256** qua `POST /api/crypto/handshake`, dẫn xuất khóa phiên **AES-256** bằng **HKDF-SHA256** (`info = "pe-payload-v1:{sessionId}"`).
2. **Mã hóa phản hồi:** **AES-256-GCM** với nonce 12 bytes ngẫu nhiên mỗi response và AAD `{sessionId}:{ts}` để chống ghép/tráo gói tin.
3. **Lưu trữ khóa phiên:**
   - **Backend:** Lưu thuần trong Redis (`IRedisCacheService` qua `CacheKeys.Crypto.Session`), TTL mặc định **120 phút** (nhất quán với ADR-007, không dùng `IMemoryCache`).
   - **Frontend:** Lưu `CryptoKey` ở trạng thái `non-extractable` trong RAM (module closure), tự động làm mới ngầm khi sắp hết hạn hoặc nhận `428 Precondition Required`.
4. **Phạm vi:** Middleware toàn cục cho mọi response `application/json`, tự động bỏ qua binary/blob (`/api/tts`, `/api/media`, `/health`, `/api/crypto/handshake`).

## Phương án Thay thế & Lý do Loại bỏ

- **Key AES tĩnh (Hardcoded trong JS):** Dễ bị trích xuất vĩnh viễn từ JS bundle, không thể xoay vòng khóa mà không deploy lại.
- **RSA-OAEP:** Chậm hơn ECDH khi tạo cặp khóa và kích thước key trao đổi lớn hơn.
- **Giải mã trong WebAssembly (WASM):** Tăng phức tạp pipeline build (Rust/C++) trong khi Web Crypto API đã chạy native C++ trên trình duyệt với khóa `non-extractable`.

## Hệ quả & Đánh đổi (Consequences)

- **Tích cực:** Tab Network chỉ hiển thị envelope `{ v, ts, iv, d }`; không có secret tĩnh trong bundle FE; bật/tắt linh hoạt qua `PayloadEncryptionSettings:Enabled` và `NEXT_PUBLIC_PAYLOAD_ENCRYPTION`.
- **Hạn chế chấp nhận:** Mã hóa chỉ ẩn dữ liệu trên đường truyền/Network tab, không thay thế phân quyền Backend và không lưu đáp án đề thi ở FE trước khi nộp bài; yêu cầu HTTPS (Secure Context) trên Production để `window.crypto.subtle` hoạt động.

## Entry Points

- Backend: [CryptoController.cs](../../PracticeEnglish.Api/Controllers/CryptoController.cs), [CryptoSessionService.cs](../../PracticeEnglish.Api/Services/CryptoSessionService.cs), [PayloadEncryptionMiddleware.cs](../../PracticeEnglish.Api/Middlewares/PayloadEncryptionMiddleware.cs)
- Frontend: [payload-crypto.ts](../../practice-english-client/src/lib/payload-crypto.ts), [api-client.ts](../../practice-english-client/src/lib/api-client.ts)
