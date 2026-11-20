#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <api-image-tag>"
  exit 1
fi

NEW_TAG="$1"
DEPLOY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
COMPOSE_FILE="${DEPLOY_DIR}/docker-compose.prod.yml"
TAG_FILE="${DEPLOY_DIR}/.current_tag"
PREV_TAG="latest"

if [[ -f "${TAG_FILE}" ]]; then
  PREV_TAG="$(cat "${TAG_FILE}")"
fi

source_env_safe() {
  while IFS='=' read -r key value; do
    [[ -z "$key" || "$key" =~ ^[[:space:]]*# ]] && continue
    key="${key//[[:space:]]/}"
    value="${value%$'\r'}"
    value="${value#\"}"
    value="${value%\"}"
    export "$key=$value"
  done < "${DEPLOY_DIR}/.env"
}

source_env_safe

notify_telegram() {
  local msg="$1"
  if [[ -n "${OpsAlerts__TelegramBotToken:-}" && -n "${OpsAlerts__TelegramChatId:-}" ]]; then
    curl -fsS -X POST "https://api.telegram.org/bot${OpsAlerts__TelegramBotToken}/sendMessage" \
      --data-urlencode "chat_id=${OpsAlerts__TelegramChatId}" \
      --data-urlencode "text=${msg}" >/dev/null || true
  fi
}

echo "[deploy] Checking Kokoro model..."
bash "${DEPLOY_DIR}/scripts/ensure-model.sh"

if [[ -n "${NEON_DATABASE_URL:-}" ]] && rclone listremotes 2>/dev/null | grep -q "^${BACKUP_RCLONE_REMOTE:-r2backup}:"; then
  echo "[deploy] Running pre-deploy DB backup..."
  bash "${DEPLOY_DIR}/scripts/backup-db.sh"
else
  echo "[deploy] Skipping pre-deploy DB backup (NEON_DATABASE_URL or rclone remote not configured yet)."
fi

echo "[deploy] Pulling image tag ${NEW_TAG}..."
API_TAG="${NEW_TAG}" docker compose -f "${COMPOSE_FILE}" pull api

echo "[deploy] Starting api container (${NEW_TAG})..."
API_TAG="${NEW_TAG}" docker compose -f "${COMPOSE_FILE}" up -d api

echo "[deploy] Waiting for /health/ready (max 120s)..."
HEALTHY=false
for _ in $(seq 1 40); do
  if docker exec pe_api curl -fsS http://localhost:8080/health/ready >/dev/null 2>&1; then
    HEALTHY=true
    break
  fi
  sleep 3
done

if [[ "${HEALTHY}" == "true" ]]; then
  echo "${NEW_TAG}" > "${TAG_FILE}"
  docker image prune -f >/dev/null || true
  echo "[deploy] Succeeded with tag ${NEW_TAG}."
  exit 0
fi

echo "[deploy] Health check FAILED for ${NEW_TAG}. Rolling back to ${PREV_TAG}..."
API_TAG="${PREV_TAG}" docker compose -f "${COMPOSE_FILE}" up -d api
notify_telegram "⚠️ Deploy FAILED & Rolled back: ${NEW_TAG} unhealthy, reverted to ${PREV_TAG}."
exit 1
