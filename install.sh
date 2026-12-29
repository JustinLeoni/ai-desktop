#!/usr/bin/env bash
set -euo pipefail

# AI Desktop - instalador (macOS / Linux)
# Uso:
#   bash install.sh
# o desde la carpeta:
#   ./install.sh

APP_NAME="ai-desktop"
SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEST="$HOME/.ai-desktop"
BIN_DIR="$HOME/.local/bin"
PORT="${AI_DESKTOP_PORT:-8787}"

echo "==> Instalando AI Desktop en $DEST"
mkdir -p "$DEST" "$BIN_DIR"

# Copiar archivos (mismo frontend para macOS y Linux)
cp -f "$SRC_DIR/index.html" "$DEST/"
cp -f "$SRC_DIR/styles.css" "$DEST/"
cp -f "$SRC_DIR/app.js" "$DEST/"
cp -f "$SRC_DIR/server.py" "$DEST/"
cp -f "$SRC_DIR/start.sh" "$DEST/" 2>/dev/null || true
cp -f "$SRC_DIR/README.md" "$DEST/" 2>/dev/null || true
cp -f "$SRC_DIR/GUIA-IA.md" "$DEST/" 2>/dev/null || true
if [ -d "$SRC_DIR/vendor" ]; then
  mkdir -p "$DEST/vendor"
  cp -R "$SRC_DIR/vendor/." "$DEST/vendor/"
fi
if [ -d "$SRC_DIR/assets" ]; then
  mkdir -p "$DEST/assets"
  cp -R "$SRC_DIR/assets/." "$DEST/assets/" 2>/dev/null || true
fi

# Launcher
cat > "$BIN_DIR/ai-desktop" <<'LAUNCH'
#!/usr/bin/env bash
set -euo pipefail
DEST="$HOME/.ai-desktop"
PORT="${AI_DESKTOP_PORT:-8787}"
HOST="${AI_DESKTOP_HOST:-127.0.0.1}"
URL="http://$HOST:$PORT/"

# Si ya está corriendo, solo abrir
if curl -fsS -o /dev/null "$URL" 2>/dev/null; then
  :
else
  cd "$DEST"
  if command -v python3 >/dev/null 2>&1; then
    nohup python3 server.py > /tmp/ai-desktop-server.log 2>&1 &
  elif command -v python >/dev/null 2>&1; then
    nohup python server.py > /tmp/ai-desktop-server.log 2>&1 &
  else
    echo "Error: necesitas python3 instalado para iniciar el servidor." >&2
    exit 1
  fi
  # esperar a que levante
  for i in 1 2 3 4 5 6 7 8 9 10; do
    if curl -fsS -o /dev/null "$URL" 2>/dev/null; then break; fi
    sleep 0.3
  done
fi

echo "AI Desktop corriendo en $URL"

# Abrir en navegador (macOS / Linux)
open_browser() {
  local url="$1"
  if command -v open >/dev/null 2>&1; then
    open "$url" >/dev/null 2>&1 || true
    return
  fi
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$url" >/dev/null 2>&1 || true
    return
  fi
  if command -v sensible-browser >/dev/null 2>&1; then
    sensible-browser "$url" >/dev/null 2>&1 || true
    return
  fi
  echo "Abre manualmente: $url"
}

# Modo kiosco opcional: AI_DESKTOP_KIOSK=1 ai-desktop
if [ "${AI_DESKTOP_KIOSK:-0}" = "1" ]; then
  if command -v google-chrome >/dev/null 2>&1; then
    google-chrome --app="$URL" --user-data-dir="$HOME/.ai-desktop-chrome" >/dev/null 2>&1 &
    exit 0
  elif command -v chromium-browser >/dev/null 2>&1; then
    chromium-browser --app="$URL" --user-data-dir="$HOME/.ai-desktop-chrome" >/dev/null 2>&1 &
    exit 0
  elif command -v chromium >/dev/null 2>&1; then
    chromium --app="$URL" --user-data-dir="$HOME/.ai-desktop-chrome" >/dev/null 2>&1 &
    exit 0
  elif [ -d "/Applications/Google Chrome.app" ]; then
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --app="$URL" --user-data-dir="$HOME/.ai-desktop-chrome" >/dev/null 2>&1 &
    exit 0
  fi
fi

open_browser "$URL"
LAUNCH
chmod +x "$BIN_DIR/ai-desktop"

# Lanzador .desktop para Linux
if [ "$(uname -s)" = "Linux" ]; then
  APPS_DIR="$HOME/.local/share/applications"
  mkdir -p "$APPS_DIR"
  cat > "$APPS_DIR/ai-desktop.desktop" <<DESK
[Desktop Entry]
Name=AI Desktop
Comment=Escritorio web para asistentes de IA
Exec=$HOME/.local/bin/ai-desktop
Terminal=false
Type=Application
Categories=Utility;
DESK
  echo "==> Lanzador Linux creado en $APPS_DIR/ai-desktop.desktop"
fi

# start.sh local
cat > "$DEST/start.sh" <<'START'
#!/usr/bin/env bash
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${AI_DESKTOP_PORT:-8787}"
HOST="${AI_DESKTOP_HOST:-127.0.0.1}"
cd "$DIR"
echo "AI Desktop: http://$HOST:$PORT/"
if command -v python3 >/dev/null 2>&1; then
  exec python3 server.py
else
  exec python server.py
fi
START
chmod +x "$DEST/start.sh"

echo ""
echo "✅ AI Desktop instalado."
echo ""
echo "Comando para iniciarlo (macOS o Linux):"
echo "  ~/.local/bin/ai-desktop"
echo ""
echo "Modo app/kiosco (si tienes Chrome/Chromium):"
echo "  AI_DESKTOP_KIOSK=1 ~/.local/bin/ai-desktop"
echo ""
echo "Si ~/.local/bin no está en tu PATH, agrégalo con:"
echo "  export PATH=\"\$HOME/.local/bin:\$PATH\""
echo ""
echo "URL local: http://127.0.0.1:$PORT/"
