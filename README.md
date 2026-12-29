# AI Desktop

Interfaz de escritorio (UI) estilo macOS Liquid Glass para computadoras de IA.  
**Objetivo:** reemplazar la interfaz visual de Linux por este escritorio, sin cambiar apps del sistema ni crear apps desde cero.

- Mismo frontend: `index.html`, `styles.css`, `app.js`
- Funciona en Linux y macOS
- Backend local en Python (stdlib) para terminal real y acceso a archivos reales
- Incluye API JS para que una IA pueda crear/editar/modificar cosas del escritorio

## Qué incluye

- Barra superior transparente con difuminado radial (estilo macOS)
- Dock con iconos
- Launchpad
- Ventanas (abrir/cerrar/minimizar/maximizar/arrastrar)
- Ajustes funcionales: Fondo, Apariencia, Temas, Escritorio y Dock, Apps, Almacenamiento, Actualización, Sobre este Mac
- Notas (crear/editar/eliminar múltiples notas)
- Mail (conectores y mensajes locales, útil para IA)
- Monitor de Actividad
- Terminal real (PTY del sistema, comandos e instalaciones reales)
- API `window.AIDesktop` para controlar el escritorio por código

---

## Instalación rápida (para una IA / Linux)

Copia y pega esto en la terminal:

```bash
git clone https://github.com/JustinLeoni/ai-desktop.git ~/ai-desktop
cd ~/ai-desktop
bash install.sh
~/.local/bin/ai-desktop
```

Abre: http://127.0.0.1:8787/

---

## Tutorial paso a paso (Linux) — usar como interfaz del sistema

> Esto instala la interfaz en modo kiosco (pantalla completa) como escritorio visual.
> No reemplaza apps del sistema ni las modifica: solo cambia la interfaz.

### 1) Instalar dependencias mínimas

```bash
sudo apt update
sudo apt install -y git python3 chromium-browser || sudo apt install -y git python3 chromium
```

(En algunas distros el navegador es `google-chrome` o `chromium`.)

### 2) Clonar e instalar

```bash
git clone https://github.com/JustinLeoni/ai-desktop.git ~/ai-desktop
cd ~/ai-desktop
bash install.sh
```

### 3) Probar

```bash
~/.local/bin/ai-desktop
```

Modo kiosco (recomendado para "interfaz de sistema"):

```bash
AI_DESKTOP_KIOSK=1 ~/.local/bin/ai-desktop
```

### 4) Iniciar automáticamente al encender (autostart Linux)

```bash
mkdir -p ~/.config/autostart
cat > ~/.config/autostart/ai-desktop.desktop <<'DESK'
[Desktop Entry]
Type=Application
Name=AI Desktop
Exec=env AI_DESKTOP_KIOSK=1 /bin/bash -lc '~/.local/bin/ai-desktop'
X-GNOME-Autostart-enabled=true
DESK
```

Listo: al iniciar sesión, se abrirá AI Desktop como interfaz.

### 5) (Opcional) Solo servidor local, sin abrir navegador

```bash
cd ~/.ai-desktop
bash start.sh
```

---

## Instalación en macOS

```bash
git clone https://github.com/JustinLeoni/ai-desktop.git ~/ai-desktop
cd ~/ai-desktop
bash install.sh
~/.local/bin/ai-desktop
```

---

## Vista en vivo (la IA pide permiso)

La IA puede pedir permiso para mostrar el escritorio en tiempo real:

```js
const ok = await AIDesktop.requestLiveView("Voy a hacer un cambio");
if (ok) {
  AIDesktop.logAction("Trabajando...");
}
AIDesktop.stopLiveView();
```

## Guía para IA

Ver [GUIA-IA.md](./GUIA-IA.md).

## API para IA (control del escritorio)

Abre la consola del navegador (o automatiza con Playwright) y usa:

```js
AIDesktop.help()

// Apps
AIDesktop.installApp({ name: "ChatGPT", url: "https://chatgpt.com", color: "#10a37f" })
AIDesktop.listApps()
AIDesktop.openApp("settings")
AIDesktop.closeApp("settings")
AIDesktop.uninstallApp("app_id")

// Notas
AIDesktop.createNote("Hola desde la IA")
AIDesktop.listNotes()
AIDesktop.updateNote("note_id", "Nuevo contenido")
AIDesktop.deleteNote("note_id")

// Apariencia
AIDesktop.setWallpaper("https://...jpg")
AIDesktop.setAccent("#4f8cff")
AIDesktop.setTheme("tahoe") // tahoe|sunset|graphite|monterey|sonoma|midnight
AIDesktop.getSettings()
AIDesktop.setSetting("dockSize", "large") // small|normal|large

// Mail / conectores
AIDesktop.addConnector("Gmail", "Correo")
AIDesktop.addMailMessage({ from:"Sistema", subject:"Hola", body:"Mensaje", folder:"inbox" })

// Estado completo
AIDesktop.getState()
```

Esto permite que una IA cree, edite y modifique el escritorio/UI sin tocar apps del sistema.

---

## Estructura

- `index.html` — interfaz
- `styles.css` — estilos (Liquid Glass)
- `app.js` — lógica + API de IA
- `server.py` — servidor local + terminal real (PTY) + API de archivos/sistema
- `install.sh` — instalador (Linux/macOS)
- `start.sh` — inicia el servidor

## Nota importante

Este proyecto reemplaza la **interfaz visual** (desktop UI). No modifica aplicaciones del sistema ni instala apps nativas desde cero.
