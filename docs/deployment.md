# Hướng dẫn Triển khai, Vận hành & Xử lý Sự cố (PA1.5)

> Last verified: 2026-11-20 (commit cbc370d)

## 1. Kiến trúc tổng thể

* **Cloudflare**: DNS + Proxy (SSL Full Strict) + WAF + R2 (`practice-english-media`, `practice-english-backups`).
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
