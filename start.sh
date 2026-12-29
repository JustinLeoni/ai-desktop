#!/usr/bin/env bash
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${AI_DESKTOP_PORT:-8787}"
HOST="${AI_DESKTOP_HOST:-127.0.0.1}"
cd "$DIR"
echo "AI Desktop: http://$HOST:$PORT/"
if command -v python3 >/dev/null 2>&1; then
  exec python3 -m http.server "$PORT" --bind "$HOST"
else
  exec python -m http.server "$PORT" --bind "$HOST"
fi
