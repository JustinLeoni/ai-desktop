# Guía de AI Desktop (para IA)

Esta guía explica cómo usar AI Desktop. El escritorio es solo **interfaz visual** (UI) para Linux/macOS; no modifica apps del sistema.

## Para qué sirve cada parte

- **Barra superior**: menú de app, reloj y estado. El indicador **EN VIVO** aparece cuando compartes pantalla en vivo.
- **Dock**: acceso rápido a apps. Clic derecho en un icono del dock para abrir, quitar del dock o restaurar dock.
- **Launchpad**: ver y abrir todas las apps.
- **Finder**: navegación visual de carpetas (UI).
- **Safari**: navegador dentro del escritorio.
- **Notas**: crear, editar y eliminar notas. Se guardan localmente.
- **Mail**: bandeja local con conectores/mensajes (útil para registrar avisos o conectores de IA).
- **Actividad**: monitor del estado del escritorio (ventanas, apps, almacenamiento).
- **Terminal**: terminal real del sistema (PTY). Ejecuta comandos reales de Linux/macOS.
- **Ajustes**: configurar fondo, apariencia, temas, dock, apps, almacenamiento y actualizaciones.

## Menús contextuales

- **Clic derecho en escritorio**: cambiar fondo, ajustes, nueva nota, instalar app, terminal, acerca de.
- **Clic derecho en icono del escritorio**: abrir, agregar/quitar del dock, quitar del escritorio.
- **Clic derecho en icono del Dock**: abrir, quitar del dock, desinstalar app (si es instalada), restaurar dock.

## Vista en vivo (para mostrar proceso a un humano)

Cuando vayas a hacer algo importante, pide permiso:

```js
const ok = await AIDesktop.requestLiveView("Voy a instalar una app y cambiar el fondo.");
if (ok) {
  AIDesktop.logAction("Instalando app...");
  // ... acciones ...
  AIDesktop.logAction("Listo.");
}
```

También puedes abrir/cerrar manualmente:
```js
AIDesktop.startLiveView("Motivo");
AIDesktop.logAction("Paso actual...");
AIDesktop.stopLiveView();
```

## API rápida

```js
AIDesktop.help();

// Apps
AIDesktop.installApp({ name:"ChatGPT", url:"https://chatgpt.com", color:"#10a37f" });
AIDesktop.openApp("settings");
AIDesktop.listApps();
AIDesktop.uninstallApp("app_xxx");

// Notas
AIDesktop.createNote("Texto");
AIDesktop.listNotes();
AIDesktop.updateNote(id, "Nuevo texto");
AIDesktop.deleteNote(id);

// Apariencia
AIDesktop.setWallpaper("https://imagen.jpg");
AIDesktop.setAccent("#4f8cff");
AIDesktop.setTheme("tahoe");

// Sistema
AIDesktop.getSettings();
AIDesktop.setSetting("dockSize","large");
AIDesktop.getState();
```

## Terminal

La terminal es real (conectada al shell del sistema). Puedes ejecutar comandos reales, instalar paquetes, correr scripts, etc.

- `help`
- `open <app>` (ej: `open notes`, `open settings`, `open launchpad`)
- `apps`
- `install <nombre> <url>`
- `uninstall <id>`
- `notes` / `note <texto>`
- `theme <nombre>`
- `wallpaper <url>`
- `ls` / `pwd` / `whoami` / `date` / `uname` / `clear` / `echo`
