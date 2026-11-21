#!/usr/bin/env bash
set -euo pipefail

DEPLOY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
while IFS='=' read -r key value; do
  [[ -z "$key" || "$key" =~ ^[[:space:]]*# ]] && continue
  key="${key//[[:space:]]/}"
  value="${value%$'\r'}"
  value="${value#\"}"
  value="${value%\"}"
  export "$key=$value"
done < "${DEPLOY_DIR}/.env"

if [[ -z "${NEON_DATABASE_URL:-}" ]]; then
  echo "[backup] NEON_DATABASE_URL is not set, skipping DB backup."
  exit 0
fi

TIMESTAMP="$(date -u +%Y%m%d_%H%M%S)"
TMP_FILE="/tmp/pe_backup_${TIMESTAMP}.dump"
# Lưu ý: Retention (xóa bản backup cũ sau 14–30 ngày) được quản lý bởi R2 Object Lifecycle Rule trên prefix db/
REMOTE_TARGET="${BACKUP_RCLONE_REMOTE:-r2backup}:${BACKUP_R2_BUCKET:-practice-english-backups}/db"

notify_telegram() {
  local msg="$1"
  if [[ -n "${OpsAlerts__TelegramBotToken:-}" && -n "${OpsAlerts__TelegramChatId:-}" ]]; then
    curl -fsS -X POST "https://api.telegram.org/bot${OpsAlerts__TelegramBotToken}/sendMessage" \
      --data-urlencode "chat_id=${OpsAlerts__TelegramChatId}" \
      --data-urlencode "text=${msg}" >/dev/null || true
  fi
}

trap 'rm -f "${TMP_FILE}"' EXIT

echo "[backup] Dumping Neon PostgreSQL to ${TMP_FILE}..."
docker run --rm postgres:16-alpine pg_dump "${NEON_DATABASE_URL}" -Fc > "${TMP_FILE}"

if [[ ! -s "${TMP_FILE}" ]]; then
  notify_telegram "❌ DB Backup FAILED: Dump file is empty."
  exit 1
fi

echo "[backup] Uploading ${TMP_FILE} to ${REMOTE_TARGET}..."
if ! rclone copy "${TMP_FILE}" "${REMOTE_TARGET}/"; then
  notify_telegram "❌ DB Backup FAILED: Upload to R2 failed."
  exit 1
fi

echo "[backup] Backup succeeded: pe_backup_${TIMESTAMP}.dump"
