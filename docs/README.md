# Thư viện Tài liệu Kỹ thuật Hệ thống PracticeEnglish

> Nơi lưu trữ tài liệu kiến trúc, mô hình dữ liệu, phân hệ chức năng và các quyết định kỹ thuật theo triết lý **Docs-as-Code**.

---

## 1. Bản đồ Tài liệu (Sitemap)

```text
docs/
├── README.md                              # (File này) Mục lục & Quy chuẩn tài liệu
├── architecture.md                        # Kiến trúc hệ thống tổng thể, Auth, AI, TTS & Storage
├── database-schema.md                     # Sơ đồ CSDL PostgreSQL, ERD, JSONB & Query Filters
├── deployment.md                          # Hướng dẫn triển khai PA1.5, CI/CD, Backup R2 & Runbook sự cố
├── features/                              # Tài liệu phân hệ chức năng (1 file / 1 phân hệ)
│   ├── toeic-lr-exam.md                   # TOEIC L&R Exam (Full/Practice, Auto-save 2 tầng, Lock đề)
│   ├── toeic-dictation-and-wrong-answers.md # Chép chính tả TOEIC & Sổ tay câu sai (Hệ số nợ x2)
│   ├── auth-and-analytics.md              # Xác thực người dùng, Google OAuth & Thống kê học tập
│   ├── vocabulary-srs.md                  # Quản lý bộ thẻ, Từ vựng & Thuật toán SM-2 Spaced Repetition
│   ├── context-articles.md                # Đọc hiểu theo ngữ cảnh, AI sinh bài & chấm bài
│   ├── picture-practice.md                # Luyện mô tả tranh & AI đánh giá câu
│   ├── speaking-practice.md               # Luyện nói phản xạ, STT Whisper & AI chấm phát âm
│   ├── audio-tts-and-storage.md           # Kokoro TTS in-process, Audio Queue Worker & Cloudflare R2
│   ├── feedback.md                        # Góp ý người dùng & khách ẩn danh (Ảnh R2, Rate Limit, Admin)
│   ├── notifications.md                   # Hệ thống Thông báo Realtime (SignalR, Broadcast, Staff Badge)
│   └── mobile-pwa-and-capacitor.md        # Ứng dụng di động: PWA Standalone & Vỏ Native Capacitor 7
└── decisions/                             # Architecture Decision Records (ADR)
    ├── 001-hybrid-toeic-session-save.md   # Lưu phiên làm bài 2 tầng (localStorage 5s + DB 1m + keepalive + 6h)
    ├── 002-toeic-wrong-answer-debt.md     # Cơ chế xóa câu sai TOEIC theo hệ số nợ x2 (trần 6)
    ├── 003-kokoro-tts-and-audio-queue.md  # Kokoro ONNX in-process + Audio Background Worker + Concentus OGG
    ├── 004-jwt-ram-and-refresh-cookie.md  # Access Token lưu RAM kết hợp HttpOnly Refresh Cookie
    ├── 005-multi-provider-semantic-kernel-ai.md # Trừu tượng hóa AI đa nhà cung cấp qua Microsoft Semantic Kernel
    ├── 006-hierarchical-rbac-and-security-cache.md # Phân cấp quyền (Hierarchical RBAC) kết hợp Security Cache
    ├── 007-redis-cache-architecture.md        # Kiến trúc thuần Redis Cache & Tag Invalidation
    ├── 008-role-based-rate-limiting.md        # Rate Limiting phân tầng theo Role (.NET 10)
    ├── 009-single-node-ec2-deployment.md      # Triển khai Single-Node EC2 + Backup R2 (PA1.5)
    ├── 010-session-payload-encryption.md      # Mã hóa Payload theo phiên (ECDH P-256 + AES-256-GCM)
    ├── 011-pwa-and-capacitor-remote-url.md    # Kiến trúc di động 2 tầng: PWA Standalone + Capacitor Remote URL
    └── 012-realtime-notifications-signalr.md  # Hệ thống Thông báo Realtime (SignalR, Broadcast, Coalescing)
```

---

## 2. Hướng dẫn Đọc theo Vai trò (Reading Guide)

- **Lập trình viên mới vào dự án (Onboarding)**:
  1. Đọc [README.md](../README.md) ở thư mục gốc để dựng môi trường chạy thử.
  2. Đọc [architecture.md](architecture.md) để hiểu bức tranh phân tầng và các dịch vụ ngoại vi.
  3. Đọc [GEMINI.md](../GEMINI.md) để nắm quy chuẩn code React/Next.js và .NET 10 của dự án.
- **Lập trình viên Backend (.NET 10 / EF Core)**:
  1. Xem [database-schema.md](database-schema.md) để nắm mối quan hệ giữa các bảng và quy ước JSONB / Soft Delete.
  2. Đọc các tài liệu tính năng trong [features/](features/) liên quan trực tiếp đến Controller/Service đang làm.
- **Lập trình viên Frontend (Next.js / React Query)**:
  1. Đọc [architecture.md](architecture.md#2-frontend-layer-nextjs-16) (cơ chế xác thực, queue refresh token, React Query cache).
  2. Đọc các tài liệu tính năng trong [features/](features/) để hiểu rõ nghiệp vụ hiển thị và quy chuẩn state.
- **Kiến trúc sư & Lead (Design / ADR)**:
  1. Đọc danh mục [decisions/](decisions/) để hiểu lý do kỹ thuật đằng sau các giải pháp hiện tại.

---

## 3. Bộ 6 Quy tắc Viết Docs Chuẩn (Docs-as-Code Standards)

1. **Docs sống chung với Git**: Mọi thay đổi về nghiệp vụ, logic API hoặc CSDL phải được cập nhật vào file markdown tương ứng trong cùng commit.
2. **Single Source of Truth**: Không chép lại danh sách field của DTO hay trích dẫn đoạn code dài. Dùng TypeScript interfaces, EF Entities và Swagger làm nguồn gốc; tài liệu chỉ liên kết relative link tới entry point file.
3. **Flow & Why First**: Ưu tiên giải thích **Luồng chạy** và **Lý do lựa chọn**. Các quy trình phức tạp (≥ 3 bước) phải minh họa bằng Mermaid diagram.
4. **Giới hạn dung lượng**: Mỗi file tính năng trong `features/` giữ trong khoảng **80–200 dòng**. Nếu dài hơn, chủ động tách thành các file con chuyên biệt.
5. **Đánh dấu Metadata `Last verified`**: Đầu mỗi tài liệu bắt buộc có dòng `> Last verified: YYYY-MM-DD (commit <short-hash>)` để người đọc biết tài liệu có bám sát code hay không.
6. **Không đưa Secret/Thông tin nhạy cảm**: Tuyệt đối không lưu mật khẩu, API key thật, token hay connection string vào tài liệu.

---

## 4. Mẫu Template Chuẩn Bị sẵn (Copy & Paste)

### Template A: Phân hệ Tính năng (`docs/features/<name>.md`)
````markdown
# <Tên Phân hệ / Tính năng>
> Last verified: YYYY-MM-DD (commit `<short-hash>`)

## 1. Tổng quan & Phạm vi
(Mô tả ngắn gọn mục tiêu, đối tượng sử dụng và phạm vi bài toán giải quyết.)

## 2. Quy tắc Nghiệp vụ Cốt lõi
- **Rule 1**: ...
- **Rule 2**: ...

## 3. Luồng Xử lý Chính
```mermaid
flowchart TD
  A[Bước 1] --> B[Bước 2]
```

## 4. Bản đồ Dữ liệu & Entry Points
- **Entities**: [TenEntity.cs](../path/to/Entity.cs)
- **Backend**: [TenController.cs](../path/to/Controller.cs), [TenService.cs](../path/to/Service.cs)
- **Frontend**: [page.tsx](../path/to/page.tsx), [useTenHook.ts](../path/to/hook.ts)

## 5. Edge Cases & Lưu ý Vận hành
(Race condition, Invalidation cache, Timeout, Giới hạn dữ liệu...)
````

### Template B: Nhật ký Quyết định Kiến trúc (`docs/decisions/NNN-<slug>.md`)
```markdown
# ADR-NNN: <Tiêu đề Quyết định>
- **Trạng thái**: Accepted | Superseded
- **Ngày**: YYYY-MM-DD

## Bối cảnh (Context)
(Vấn đề gặp phải hoặc nút thắt hiệu năng / nghiệp vụ cần giải quyết.)

## Quyết định (Decision)
(Giải pháp kỹ thuật được chọn.)

## Phương án Thay thế & Lý do Loại bỏ
(Tại sao không áp dụng các giải pháp phổ biến khác.)

## Hệ quả & Đánh đổi (Consequences)
(Mặt tích cực, mặt hạn chế được chấp nhận, giới hạn cần lưu tâm.)
```
