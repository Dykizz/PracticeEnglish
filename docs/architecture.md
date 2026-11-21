# Kiến trúc Hệ thống PracticeEnglish

> Last verified: 2026-11-21

Tài liệu này mô tả kiến trúc tổng thể, mô hình phân tầng, cơ chế xác thực, luồng xử lý nền và các tích hợp ngoại vi của dự án PracticeEnglish.

---

## 1. Sơ đồ Ngữ cảnh Hệ thống (System Context Diagram)

```mermaid
flowchart TD
    subgraph Client["Frontend Client (Next.js 16)"]
        UI["React 19 App Router (Main & Admin)"]
        State["Zustand Auth Store (RAM Token)"]
        Query["TanStack React Query Cache"]
        UI --> State
        UI --> Query
    end

    subgraph Backend["Backend API (.NET 10 Web API)"]
        AuthMiddleware["JWT Bearer & Cookie Middleware"]
        Controllers["Controllers (BaseController)"]
        Services["Domain Services Layer"]
        EF["Entity Framework Core (Npgsql)"]
        Worker["Audio Generation Background Worker"]

        AuthMiddleware --> Controllers --> Services --> EF
        Services --> Worker
    end

    subgraph Infrastructure["Hạ tầng & Dịch vụ Ngoài"]
        Postgres[("PostgreSQL 16 Database")]
        Redis[("Redis 7 Cache (Docker)")]
        R2[("Cloudflare R2 Storage (S3 API)")]
        Gemini["Google Gemini / OpenAI (Semantic Kernel)"]
        Whisper["Cloudflare Workers AI (Whisper STT)"]
        Kokoro["Kokoro ONNX Model (In-process CPU)"]
    end

    Query -->|"REST API + Bearer JWT + HttpOnly Cookie"| AuthMiddleware
    EF -->|"SQL & JSONB queries"| Postgres
    Services -->|"StackExchange.Redis"| Redis
    Services -->|"Prompt Completion"| Gemini
    Services -->|"WAV Audio Stream"| Whisper
    Worker -->|"TTS Synthesis"| Kokoro
    Worker -->|"Upload OGG/Opus"| R2
    UI -.->|"Tải Audio & Ảnh trực tiếp"| R2
```

---

## 2. Tầng Backend (.NET 10 Web API)

### 2.1 Cấu trúc Phân tầng
1. **Controllers** ([PracticeEnglish.Api/Controllers/](file:///d:/PracticeEnglish/PracticeEnglish.Api/Controllers/)): Tiếp nhận request HTTP, kiểm tra `ModelState`, trích xuất `userId` từ `ClaimsPrincipal` và chuyển giao cho Service.
2. **Services & Interfaces** ([PracticeEnglish.Api/Services/](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/)): Nơi tập trung 100% nghiệp vụ (Business Rules), tính toán thuật toán (SM-2, SRS, chấm điểm TOEIC, tạo prompt AI).
3. **Data Access Layer** ([PracticeEnglish.Api/Data/AppDbContext.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Data/AppDbContext.cs)): Quản lý 23 DbSet, quan hệ thực thể, query filters và cấu hình JSONB.
4. **Middlewares, Rate Limiting & Exceptions**:
   - `ExceptionMiddleware`: Bắt toàn bộ lỗi chưa xử lý và trả về `ApiResponse<T>` thống nhất.
   - `PayloadEncryptionMiddleware`: Mã hóa JSON response theo phiên (ECDH P-256 + HKDF-SHA256 → AES-256-GCM, lưu khóa trên Redis 120 phút), tự động bỏ qua binary/health/handshake (chi tiết tại [ADR-010](decisions/010-session-payload-encryption.md)).
   - `UserStatusMiddleware`: Nạp `UserSecuritySnapshot` (từ Redis cache) để kiểm tra khóa tài khoản (`403 ACCOUNT_LOCKED`) và gắn vào `HttpContext.Items` cho tầng Rate Limiting tái sử dụng.
   - **Role-Based Rate Limiting** ([RateLimitingServiceExtensions.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Extensions/RateLimitingServiceExtensions.cs)): Sử dụng `Microsoft.AspNetCore.RateLimiting` phân tầng theo `RateLimitRoleTier` (`Guest`, `Member`, `Staff`, `Admin`) và 5 nhóm policy (`Global`, `AuthStrict`, `AiHeavy`, `TtsSynthesis`, `WriteMutation`), trả về `429 Too Many Requests` kèm `Retry-After` và mã `RATE_LIMIT_EXCEEDED`.
   - Các Exception chuẩn: `NotFoundException` (404), `AppException` (400), `UnauthorizedException` (401), `ForbiddenException` (403).

### 2.2 Vòng đời Dịch vụ (Dependency Injection Lifetimes)
- **Scoped**: Toàn bộ nghiệp vụ chính (`AppDbContext`, `IToeicExamService`, `ISrsStudyService`, `IArticleService`, `IStorageService`...).
- **Singleton**:
  - `IConnectionMultiplexer` & `IRedisCacheService`: Kết nối Redis (`StackExchange.Redis`) và cơ chế Tag Invalidation / 64 striped locks.
  - `IKokoroTtsService`: Giữ ONNX runtime session và model weights trong RAM để sinh audio tức thì.
  - `AudioGenerationQueue`: Hàng đợi Channel in-memory trung chuyển job tạo giọng đọc nền.
  - `AudioJobStateStore`: Bộ nhớ theo dõi tiến độ từng job audio cho Client poll trạng thái.

---

## 3. Tầng Frontend (Next.js 16 App Router)

### 3.1 Cấu trúc Thư mục & Định tuyến
- `src/app/(main)/`: Giao diện người học (Luyện thi TOEIC, Bộ thẻ từ vựng, Đọc bài viết, Luyện nói, Luyện tranh, Dashboard & Lịch sử).
- `src/app/(admin)/admin/`: Giao diện quản trị viên (Quản lý đề thi TOEIC, Quản lý Bộ thẻ, Bài viết, Đề tranh, Đề nói, Topics).
- **Route Colocation**: Toàn bộ Custom Hooks, Components chỉ phục vụ riêng 1 màn hình được đặt ngay trong thư mục con `hooks/` và `components/` của route đó (theo [GEMINI.md](file:///d:/PracticeEnglish/GEMINI.md)).

### 3.2 Chiến lược Xác thực & Refresh Token
- **Access Token**: Được lưu thuần túy trên **RAM** thông qua biến nội bộ trong [api-client.ts](file:///d:/PracticeEnglish/practice-english-client/src/lib/api-client.ts) (`setAccessToken()`), tự xóa khi đóng tab hoặc tải lại trang.
- **Refresh Token**: Được lưu trong cookie bảo mật `HttpOnly`, `SameSite=Strict`.
- **401 Interceptor Queue**: Khi Access Token hết hạn, request đầu tiên gặp lỗi 401 sẽ bật cờ `isRefreshing = true` và gọi `POST /api/auth/refresh-token`. Các request đồng thời khác được đẩy vào hàng đợi `failedQueue` và tự động gửi lại ngay khi có token mới mà không làm gián đoạn trải nghiệm người dùng.

### 3.3 Chiến lược Server State với React Query
- Cấu hình tại `QueryProvider.tsx`:
  - `staleTime: 60 * 1000` (dữ liệu được coi là mới trong 60 giây).
  - `refetchOnWindowFocus: false` (không tự refetch ngầm khi chuyển qua lại giữa các tab).
- Đồng bộ dữ liệu sau Mutation: Luôn gọi `queryClient.invalidateQueries({ queryKey: [...] })` khi thêm/sửa/xóa để tự động làm mới giao diện.

---

## 4. Tích hợp Ngoại vi & Hạ tầng Xử lý Nền

### 4.1 Trí tuệ Nhân tạo Đa Nhà cung cấp (Microsoft Semantic Kernel)
- Đăng ký qua `builder.Services.AddKernel()` trong [Program.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Program.cs#L111-L135).
- Chuyển đổi linh hoạt qua cấu hình `AiSettings:ActiveProvider`:
  - `gemini`: Sử dụng model `gemini-3.1-flash-lite` qua Google Gemini API.
  - `openai`: Sử dụng OpenAI API (`gpt-4o-mini` hoặc `gpt-4o`).
- Service `AiEvaluationEngine` và `AiExecutionSettingsFactory` đóng gói logic gửi prompt và parse JSON có cấu trúc.

### 4.2 Nhận dạng Giọng nói (STT - Speech to Text)
- `CloudflareWhisperService` sử dụng `HttpClient` được cấu hình Typed Client kết nối đến Cloudflare Workers AI (`@cf/openai/whisper-large-v3-turbo`).
- Phục vụ tính năng Luyện nói phản xạ: Học viên ghi âm trực tiếp trên trình duyệt, gửi file âm thanh lên backend để nhận bản gỡ băng (transcript).

### 4.3 Công cụ Tạo Giọng đọc Nền (Audio Generation Background Engine)
- **Engine TTS**: Model `Kokoro ONNX` chạy in-process qua `KokoroSharp`, chuyển văn bản thành mẫu âm thanh PCM 24kHz.
- **Nén Audio**: Sử dụng thư viện `Concentus` nén stream PCM thành định dạng **OGG/Opus** (dung lượng siêu nhẹ, chất lượng cao).
- **Lưu trữ Cloud**: Tải trực tiếp lên Cloudflare R2 qua AWS S3 SDK (`AmazonS3Client`).
- **Hàng đợi tác vụ**: `AudioGenerationBackgroundWorker` chạy nền (`BackgroundService`), lấy request từ `AudioGenerationQueue` và ủy quyền cho `IAudioJobHandler` (Deck hoặc Article) xử lý từng từ/câu kèm cập nhật tiến độ real-time.
