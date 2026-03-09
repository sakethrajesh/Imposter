#!/usr/bin/env bash
set -euo pipefail

if command -v corepack >/dev/null 2>&1; then
  corepack enable >/dev/null 2>&1 || true
fi

# Lightweight sanity checks so the compose services can boot.
if [ ! -f "/workspace/frontend/package.json" ]; then
  echo "Missing /workspace/frontend/package.json (frontend service will fail to start)."
fi

if [ ! -f "/workspace/backend/requirements.txt" ]; then
  echo "Missing /workspace/backend/requirements.txt (backend service will fail to start)."
fi
