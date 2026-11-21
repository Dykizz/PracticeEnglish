# Hướng dẫn Triển khai, Vận hành & Xử lý Sự cố (PA1.5)

> Last verified: 2026-11-21 (commit 3b8c45b)

## 1. Kiến trúc tổng thể

* **Cloudflare**: DNS + Proxy (SSL Full Strict) + WAF + Workers & Assets (`practice-english-client`) + R2 (`practice-english` gắn custom domain `media.practice-english.app`, `practice-english-backups`).
* **EC2 (`t4g.medium`, Ubuntu 24.04 ARM64, 30 GB gp3, `ap-southeast-1`)**: Chạy [docker-compose.prod.yml](file:///d:/PracticeEnglish/deploy/docker-compose.prod.yml) gồm `caddy`, `api`, `postgres`, `redis`, `autoheal`.
* **Entry points code liên quan**:
  * [Program.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Program.cs) — CORS theo cấu hình, `Database:AutoMigrate`, Startup hook.
  * [HealthCheckExtensions.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Extensions/HealthCheckExtensions.cs) — `/health/live`, `/health/ready`.
  * [ExceptionMiddleware.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Middlewares/ExceptionMiddleware.cs) & [OpsNotifier.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/OpsNotifier.cs) — cảnh báo lỗi 500 & khởi động qua Telegram Bot.

---

## 2. Runbook dựng EC2 lần đầu

1. **Cài Docker, Swap 2 GB và log rotation**:
   ```bash
   sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
   echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

   # Docker & rclone
   curl -fsSL https://get.docker.com | sudo sh
   sudo usermod -aG docker $USER
   sudo apt-get update && sudo apt-get install -y rclone
   ```
   Cấu hình `/etc/docker/daemon.json` giới hạn log (`max-size: 10m`, `max-file: 3`), sau đó `sudo systemctl restart docker`.
2. **Firewall (AWS Security Group)**:
   * Chỉ mở cổng `80`, `443` từ **dải IP Cloudflare** (`https://www.cloudflare.com/ips/`).
   * Chỉ mở cổng `22` (SSH) từ IP cá nhân của bạn.
3. **Chuẩn bị thư mục `/opt/practice-english/deploy`**:
   * Copy thư mục `deploy/` lên EC2.
   * Tạo `.env` từ [deploy/.env.production.example](file:///d:/PracticeEnglish/deploy/.env.production.example).
   * Đặt Cloudflare Origin Certificate vào `deploy/certs/origin.pem` và `origin.key`.
   * Cấu hình `rclone config` tạo remote `r2backup` trỏ tới Cloudflare R2.
   * Upload `kokoro.onnx` lên R2 (`r2backup:practice-english-backups/models/kokoro.onnx`) rồi chạy `bash scripts/ensure-model.sh`.
4. **Khởi động lần đầu & bật cron backup**:
   ```bash
   docker compose -f docker-compose.prod.yml --env-file .env up -d
   # Crontab (02:00 UTC+7 = 19:00 UTC)
   0 19 * * * bash /opt/practice-english/deploy/scripts/backup-db.sh >> /var/log/pe-backup.log 2>&1
   ```

---

## 3. CI/CD & Giám sát

* **CI** ([ci.yml](file:///d:/PracticeEnglish/.github/workflows/ci.yml)): Chạy integration tests (`PracticeEnglish.Api.Tests`) + `tsc` / `eslint` / `next build` trên mỗi PR và push `main`.
* **CD Backend** ([deploy-api.yml](file:///d:/PracticeEnglish/.github/workflows/deploy-api.yml)): Build ARM64 image → push `ghcr.io` → SSH chạy [deploy.sh](file:///d:/PracticeEnglish/deploy/scripts/deploy.sh) (backup DB → pull & start → kiểm tra `/health/ready`, tự rollback về tag cũ nếu lỗi).
* **Giám sát ngoài**: Tạo monitor trên UptimeRobot gọi `GET https://api.<domain>/health/ready` mỗi 5 phút; bật AWS Budgets cảnh báo ở mức 50% / 80% / \$185; bật CloudWatch `StatusCheckFailed` auto-recover trên EC2.

---

## 4. Xử lý sự cố thường gặp

* **Xem log API**: `docker compose -f docker-compose.prod.yml logs -n 200 -f api` (hoặc mở Dozzle qua SSH tunnel: `ssh -L 8888:127.0.0.1:8888 ubuntu@<ec2-ip>` và chạy `--profile tools up -d dozzle`).
* **Khôi phục DB từ R2**: `bash deploy/scripts/restore-db.sh pe_backup_YYYYMMDD_HHMMSS.dump`.
* **Chuyển sang VPS mới khi hết AWS Credit**: Cài Docker + rclone trên VPS mới → copy `deploy/` + `.env` → `up -d postgres redis` → chạy `restore-db.sh` → đổi DNS Cloudflare sang IP mới.

---

## 5. Cấu hình Cloudflare Free tối ưu (Dashboard Checklist)

Để tận dụng tối đa gói Cloudflare Free và giảm tải cho R2 / EC2 / Workers:

1. **R2 Media (`practice-english` → `media.practice-english.app`)**:
   * Upload từ server qua [R2StorageService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/R2StorageService.cs) tự động gắn `Cache-Control: public, max-age=31536000, immutable`.
   * **CORS Policy** của bucket: cho phép `AllowedOrigins` (`https://practice-english.app`, `https://www.practice-english.app`), `AllowedMethods` (`GET`, `HEAD`, `PUT`), `AllowedHeaders` (`Content-Type`) để hỗ trợ Presigned Upload trực tiếp từ trình duyệt.
   * Tạo **Cache Rule** (`Hostname equals media.practice-english.app`): `Eligible for cache`, **Edge TTL** = `Ignore cache-control header and use this TTL` (`1 year`), **Browser TTL** = `Override origin` (`1 year`) — giảm ~80–95% R2 Class B reads và tăng tốc tải audio/ảnh qua Edge Cache.
   * Bật **Caching → Tiered Cache → Smart Tiered Caching Topology** — gom cache qua PoP trung gian, giảm số lần gọi về R2/EC2.
   * *(Lưu ý)*: Chỉ bấm **Disable** `Public Development URL (*.r2.dev)` sau khi đã đổi toàn bộ URL cũ trong DB và [toeic-part-directions.ts](file:///d:/PracticeEnglish/practice-english-client/src/data/toeic-part-directions.ts) sang `media.practice-english.app` (và chạy `docker exec pe_redis redis-cli FLUSHDB` nếu cần xóa cache Redis cũ ngay).
2. **R2 Backups (`practice-english-backups`)**:
   * Cấu hình **Object lifecycle rule** trên prefix `db/`: tự động xóa bản backup sau **14–30 ngày** để tổng dung lượng các bucket luôn nằm trong ngưỡng **10 GB Free**.
3. **API (`api.practice-english.app`)**:
   * Tạo **Cache Rule**: `Hostname equals api.practice-english.app` → **Bypass cache** (tránh cache nhầm dữ liệu cá nhân, JWT hoặc cookie `refreshToken`).
   * Tạo **WAF Custom Rule**: Chặn các path quét lỗ hổng (`/.env`, `/.git`, `/wp-login`, `/wp-admin`, `/xmlrpc.php`, `/phpmyadmin`) ngay tại Edge, tiết kiệm CPU/RAM cho EC2.
4. **SSL/TLS, Speed & Analytics (Free)**:
   * **SSL/TLS**: `Full (Strict)` (khớp với Origin Certificate trên Caddy) + `Always Use HTTPS` + Minimum TLS `1.2`/`1.3`.
   * **Speed → Settings & Protocol**: Giữ bật **Brotli** (mặc định), **Early Hints**, **HTTP/3 (QUIC)**, **0-RTT** để giảm độ trễ kết nối; **tắt** `Rocket Loader` (tránh lỗi hydration Next.js) và `Cloudflare Fonts` (Next.js đã tự đóng gói font).
   * **Web Analytics (RUM)**: Bật `Enable globally` (không cookie) để theo dõi Core Web Vitals (LCP/INP/CLS) thực tế.
