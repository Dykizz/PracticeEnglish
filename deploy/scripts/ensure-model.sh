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

MODEL_DIR="${DEPLOY_DIR}/models"
MODEL_FILE="${MODEL_DIR}/kokoro.onnx"

mkdir -p "${MODEL_DIR}"

if [[ -s "${MODEL_FILE}" ]]; then
  echo "[model] kokoro.onnx already exists ($(du -h "${MODEL_FILE}" | cut -f1))."
  exit 0
fi

if [[ -z "${KOKORO_MODEL_R2_PATH:-}" ]]; then
  echo "[model] KOKORO_MODEL_R2_PATH is not set in .env"
  exit 1
fi

echo "[model] Downloading kokoro.onnx from ${KOKORO_MODEL_R2_PATH}..."
rclone copyto "${KOKORO_MODEL_R2_PATH}" "${MODEL_FILE}"
chmod 644 "${MODEL_FILE}"
echo "[model] Downloaded kokoro.onnx successfully."
