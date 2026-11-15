# PracticeEnglish

Hệ thống hỗ trợ học tiếng Anh toàn diện (TOEIC L&R, Từ vựng Spaced Repetition (SRS), Luyện phát âm / Phản xạ nói (STT), Mô tả tranh, Đọc hiểu theo ngữ cảnh và Tổng hợp giọng đọc cục bộ AI).

---

## 1. Tech Stack Cốt Lõi

- **Backend**: [.NET 10 Web API](PracticeEnglish.Api/PracticeEnglish.Api.csproj) (C# 13 / .NET 10, Entity Framework Core 10, ASP.NET Core Identity, JWT Bearer Authentication).
- **Frontend**: [Next.js 16](practice-english-client/package.json) (App Router, React 19, TypeScript 5, Tailwind CSS v4, Base UI / shadcn, TanStack Query v5, Zustand).
- **Cơ sở dữ liệu**: PostgreSQL 16 (chạy container Docker qua `docker-compose.yml`), pgAdmin 4 quản trị giao diện.
- **Trí tuệ nhân tạo (AI)**: [Microsoft Semantic Kernel](PracticeEnglish.Api/Program.cs) tích hợp đa nhà cung cấp (Google Gemini 3.1 Flash Lite / OpenAI) phục vụ sinh bài đọc, tạo đề mô tả tranh và chấm điểm phản xạ.
- **Nhận dạng giọng nói (STT)**: Cloudflare Workers AI (Whisper Large v3 Turbo).
- **Tổng hợp giọng đọc (TTS)**: Kokoro ONNX in-process (`KokoroSharp` + `Microsoft.ML.OnnxRuntime`) kết hợp nén OGG/Opus (`Concentus`) và lưu trữ đám mây [Cloudflare R2](PracticeEnglish.Api/Services/R2StorageService.cs).

---

## 2. Yêu cầu Cài đặt Môi trường (Prerequisites)

- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) (x64)
- [Node.js](https://nodejs.org/) (khuyến nghị v20+) & [pnpm](https://pnpm.io/) (`pnpm@10.23.0` trở lên)
- [Docker Desktop](https://www.docker.com/) (để chạy PostgreSQL và pgAdmin)

---

## 3. Hướng dẫn Khởi chạy Local (Quickstart in 5 Minutes)

### Bước 1: Khởi động Cơ sở dữ liệu Docker
```bash
# Tại thư mục gốc d:\PracticeEnglish
cp .env.example .env
docker compose up -d
```
- **PostgreSQL**: Cổng máy chủ `5433` (Database: `practice_english_db`, User: cấu hình trong `.env`).
- **pgAdmin**: Cổng `http://localhost:5050` (Tài khoản login mặc định trong `.env`).

---

### Bước 2: Khởi động Backend API (.NET 10)
Tạo file `PracticeEnglish.Api/appsettings.Development.json` hoặc sử dụng .NET User Secrets với các khóa sau:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5433;Database=practice_english_db;Username=postgres;Password=YOUR_PASSWORD"
  },
  "JwtSettings": {
    "Key": "YOUR_SECRET_KEY_AT_LEAST_32_CHARACTERS_LONG",
    "Issuer": "PracticeEnglishApi",
    "Audience": "PracticeEnglishClient",
    "AccessTokenExpirationMinutes": 60,
    "RefreshTokenExpirationDays": 7
  },
  "AiSettings": {
    "ActiveProvider": "gemini",
    "Gemini": {
      "ApiKey": "YOUR_GEMINI_API_KEY",
      "Model": "gemini-3.1-flash-lite"
    }
  },
  "R2Settings": {
    "AccountId": "YOUR_CLOUDFLARE_ACCOUNT_ID",
    "AccessKeyId": "YOUR_R2_ACCESS_KEY",
    "SecretAccessKey": "YOUR_R2_SECRET_KEY",
    "BucketName": "YOUR_R2_BUCKET",
    "PublicDomain": "https://pub-xxxx.r2.dev",
    "TokenValue": "YOUR_CLOUDFLARE_API_TOKEN"
  }
}
```

Cập nhật database và chạy API:
```bash
cd PracticeEnglish.Api
dotnet ef database update
dotnet run
```
Backend API sẽ lắng nghe tại `http://localhost:5176` (Swagger / OpenAPI tự động kích hoạt ở môi trường Development).

---

### Bước 3: Khởi động Frontend Client (Next.js 16)
```bash
cd practice-english-client
cp .env.example .env.local  # hoặc đảm bảo NEXT_PUBLIC_API_URL=http://localhost:5176/api
pnpm install
pnpm dev
```
Mở trình duyệt truy cập: `http://localhost:3000`.

---

## 4. Tài liệu Kỹ thuật Chi tiết (Documentation Index)

Toàn bộ tài liệu kiến trúc, mô hình CSDL và phân hệ chức năng được tổ chức trong thư mục [docs/](docs/README.md):

- [Tổng quan & Sổ tay Docs](docs/README.md): Bản đồ tài liệu & Quy chuẩn viết Docs-as-Code.
- [Kiến trúc Hệ thống (Architecture)](docs/architecture.md): Sơ đồ kiến trúc tầng, Auth JWT/Cookie, Background Job, tích hợp AI & Storage.
- [Sơ đồ CSDL (Database Schema)](docs/database-schema.md): ER Diagram chi tiết, JSONB columns, Soft Delete & UPSERT patterns.
- **Phân hệ chức năng (Features)**:
  - [TOEIC L&R Exam](docs/features/toeic-lr-exam.md): Chế độ thi, auto-save 2 tầng, kiểm soát đề thi, thống kê kết quả.
  - [TOEIC Dictation & Wrong-Answers](docs/features/toeic-dictation-and-wrong-answers.md): Chép chính tả audio & Sổ tay câu sai với cơ chế trả nợ x2.
- **Nhật ký Quyết định Kiến trúc (ADRs)**:
  - [ADR-001: Lưu phiên làm bài Hybrid](docs/decisions/001-hybrid-toeic-session-save.md)
  - [ADR-002: Cơ chế xóa câu sai x2](docs/decisions/002-toeic-wrong-answer-debt.md)
  - [ADR-003: Kokoro TTS & Audio Worker](docs/decisions/003-kokoro-tts-and-audio-queue.md)
- [Quy chuẩn Lập trình Dự án](GEMINI.md): Pragmatic Clean Code, React Compiler, Entity Framework Core và UI Guidelines.
