# ADR-008: Kiến trúc Rate Limiting Phân tầng theo Role (.NET 10)

> Last verified: 2026-11-18 (commit `12f66a7`)
- **Trạng thái**: Accepted
- **Ngày**: 2026-11-18

## Bối cảnh (Context)

Hệ thống chạy trên **1 server đơn (Single Server)** phục vụ đồng thời cả Web API, PostgreSQL, Redis và mô hình TTS cục bộ `KokoroSharp` (ONNX CPU). Nếu không có Rate Limiting phân tầng:
- Bot hoặc khách vãng lai (`Guest`) có thể spam liên tục các endpoint tốn CPU/chi phí (AI chấm bài, Whisper STT, Kokoro TTS) hoặc brute-force cụm `/api/auth/*`.
- Một giới hạn phẳng duy nhất theo IP sẽ gây lỗi "hàng xóm ồn ào" (shared IP) hoặc cản trở `Admin` / `ContentEditor` thao tác biên tập hàng loạt.

## Quyết định (Decision)

1. **Dùng `Microsoft.AspNetCore.RateLimiting` tích hợp sẵn (.NET 10) kết hợp `UserSecuritySnapshot`**:
   - Không lưu bộ đếm Rate Limit sang Redis ở giai đoạn Server đơn để tránh phát sinh thêm network round-trip trên mỗi request; tái sử dụng trực tiếp `UserSecuritySnapshot` từ `HttpContext.Items` do [`UserStatusMiddleware`](../../PracticeEnglish.Api/Middlewares/UserStatusMiddleware.cs) nạp sẵn.
   - Phân tầng thành 4 `RateLimitRoleTier`: `Guest` (theo IP chuẩn hóa từ `ForwardedHeaders` / `CF-Connecting-IP`), `Member` (`UserId`), `Staff` (`EffectiveLevel >= 40`), `Admin` (`EffectiveLevel >= 80`).
2. **Kiến trúc 2 lớp & 5 Policy tách biệt**:
   - **GlobalLimiter (`SlidingWindow`)**: Bảo vệ toàn bộ API khỏi cào dữ liệu/spam F5, nhưng miễn trừ (`[DisableRateLimiting]`) cho các endpoint `GET` poll tiến độ ở [`AudioJobsController`](../../PracticeEnglish.Api/Controllers/AudioJobsController.cs) và CORS preflight `OPTIONS`.
   - **`AuthStrict` (`SlidingWindow` theo IP)**: Bảo vệ `/api/auth/*` không phân tầng role vì request chưa có Access Token hợp lệ.
   - **`AiHeavy` & `TtsSynthesis` (`TokenBucket`)**: Cho phép burst ngắn tự nhiên và hồi token theo phút; với `Guest` trả về `NoLimiter` để tầng `UseAuthorization` trả `401 Unauthorized` thay vì `429`. Bổ sung `[Authorize]` cho [`TtsController`](../../PracticeEnglish.Api/Controllers/TtsController.cs) để chặn khách gọi trực tiếp Kokoro ONNX TTS.
   - **`WriteMutation` (`SlidingWindow`)**: Bảo vệ các thao tác ghi DB, xóa/upload media R2 và đẩy `generate-audio-job`.

```mermaid
flowchart TD
    Req["HTTP Request"] --> Fwd["UseForwardedHeaders + UseCors"]
    Fwd --> Auth["UseAuthentication"]
    Auth --> StatusMw["UserStatusMiddleware (Gắn UserSecuritySnapshot vào HttpContext.Items)"]
    StatusMw --> RateLimit["UseRateLimiter (GlobalLimiter + Endpoint Policy)"]
    RateLimit -->|Vượt ngưỡng| Reject429["429 Too Many Requests + Retry-After + LogWarning"]
    RateLimit -->|Hợp lệ| Authz["UseAuthorization (401/403)"]
    Authz --> Ctrl["Controllers"]
```

## Hệ quả (Consequences)
- **Tích cực**: Chống spam CPU/AI/DB hiệu quả với độ trễ bằng 0, cấu hình linh hoạt trong `appsettings.json` (`RateLimitSettings`), Frontend ([`api-client.ts`](../../practice-english-client/src/lib/api-client.ts)) hiển thị đúng thông báo tiếng Việt từ mã `RATE_LIMIT_EXCEEDED`.
- **Đánh đổi**: Bộ đếm lưu trong RAM của tiến trình API nên sẽ reset khi restart server và không dùng chung nếu sau này scale ngang nhiều instance (khi đó chỉ cần thay partition factory sang `RedisRateLimiting`).
