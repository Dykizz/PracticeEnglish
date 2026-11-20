#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <backup-filename.dump>"
  exit 1
fi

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
  echo "[restore] NEON_DATABASE_URL is not set in .env"
  exit 1
fi

DUMP_NAME="$1"
TMP_FILE="/tmp/${DUMP_NAME}"
REMOTE_SRC="${BACKUP_RCLONE_REMOTE:-r2backup}:${BACKUP_R2_BUCKET:-practice-english-backups}/db/${DUMP_NAME}"

trap 'rm -f "${TMP_FILE}"' EXIT

echo "[restore] Downloading ${REMOTE_SRC}..."
rclone copyto "${REMOTE_SRC}" "${TMP_FILE}"

echo "[restore] Restoring into Neon PostgreSQL..."
docker run --rm -i postgres:16-alpine pg_restore \
  --dbname="${NEON_DATABASE_URL}" \
  --clean --if-exists --no-owner < "${TMP_FILE}"

echo "[restore] Restore completed."
