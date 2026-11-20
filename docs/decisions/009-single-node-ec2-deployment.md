# ADR 009 — Triển khai Single-Node EC2 + Backup R2 (PA1.5)

> Last verified: 2026-11-20 (commit cbc370d)

## Bối cảnh

Dự án `PracticeEnglish` cần đưa lên Internet với ngân sách AWS Free Plan (\$200 Credit), sử dụng .NET 10 Web API (kèm model Kokoro TTS ONNX ~310 MB), PostgreSQL 16, Redis 7, và Next.js Frontend.

## Quyết định

Áp dụng mô hình **PA1.5**:
1. **Backend + PostgreSQL + Redis + Caddy** chạy cùng mạng Docker nội bộ trên 1 EC2 (`t4g.medium`, 2 vCPU ARM64, 4 GB RAM, 30 GB EBS `gp3`, region Singapore `ap-southeast-1`).
2. **Cloudflare** đảm nhận DNS, Proxy/SSL/WAF, Frontend hosting và R2 Storage (media + bucket backup DB).
3. **Model `kokoro.onnx`** không nhúng trong Docker image; lưu ở volume `/models` trên EC2 và tải từ R2 qua `deploy/scripts/ensure-model.sh`.
4. **Backup tự động** bằng `pg_dump -Fc` đẩy lên Cloudflare R2 rồi xóa file tạm trên EC2.

## Hệ quả & Đánh đổi

* **Ưu điểm**: Độ trễ API ↔ DB/Redis < 1 ms, không cold-start như Neon Free, kéo dài \$200 Credit lên ~5.5–6 tháng thay vì ~3.5–4 tháng nếu dùng thêm AWS RDS, và dễ di chuyển sang VPS khác khi hết Credit.
* **Đánh đổi**: DB và API dùng chung tài nguyên trên 1 EC2; chỉ chạy 1 instance API nên giữ được cơ chế `Database.MigrateAsync()` lúc khởi động.
* **Điều kiện mở rộng sau này**: Khi traffic tăng cần chạy nhiều instance API hoặc tách hẳn dữ liệu, chỉ cần dump DB từ R2 sang Managed PostgreSQL (RDS / Neon Pro), đặt `Database__AutoMigrate=false` và trỏ `ConnectionStrings__DefaultConnection` sang DB mới.
