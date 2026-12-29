
/* ==========================================
   AI Desktop - vanilla JS
   Funciona igual en macOS y Linux (web)
   ========================================== */

(() => {
  'use strict';

  // ---------- Utilities ----------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const uid = () => 'w_' + Math.random().toString(36).slice(2, 9);
  const escapeHtml = (s) => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const store = {
    get(k, fallback) {
      try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; }
      catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  // ---------- Version / Updates ----------
  const DESKTOP_VERSION = '1.3.0';
  const UPDATES = [
    {
      version: '1.3.0',
      date: '2026-03-29',
      title: 'Terminal real y datos reales del sistema',
      changes: [
        'Terminal real conectada al sistema (PTY): comandos y instalaciones reales.',
        'Finder muestra archivos reales del equipo (home del usuario).',
        'Actividad y almacenamiento usan datos reales del sistema.',
        'Servidor local actualizado (server.py) para terminal y API del sistema.'
      ]
    },
    {
      version: '1.2.0',
      date: '2026-03-29',
      title: 'Vista en vivo, correcciones e iconos',
      changes: [
        'Corrección: se arreglaron selectores que rompían menús y Ajustes.',
        'Vista en vivo: la IA puede pedir permiso para mostrar su escritorio en tiempo real.',
        'Iconos mejorados y menús contextuales (dock/escritorio) para quitar o crear elementos.',
        'Dock editable: quitar apps del dock y agregar apps instaladas.',
        'Guía integrada para IA (cómo usar el escritorio y la API).',
        'Terminal mejorada con más comandos funcionales.'
      ]
    },
    {
      version: '1.1.0',
      date: '2026-03-28',
      title: 'Notas, Mail, Actividad y Actualizaciones',
      changes: [
        'Iconos de configuración estilo macOS (sin emojis).',
        'Notas: crear, eliminar y cambiar entre múltiples notas.',
        'Mail funcional con conectores y mensajes locales.',
        'Se reemplazó Música por Monitor de actividad.',
        'Nuevo apartado de Actualización con versión e historial.'
      ]
    },
    {
      version: '1.0.0',
      date: '2026-03-28',
      title: 'Versión inicial',
      changes: [
        'Escritorio macOS/Linux con dock, ventanas y fondos.',
        'Launchpad, apps instalables y API para IA.',
        'Ajustes de apariencia, temas y almacenamiento.'
      ]
    }
  ];

  function renderUpdatesList() {
    return UPDATES.map(u =>
      '<div style="padding:14px 16px;border-radius:14px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px;">' +
          '<div style="font-size:13px;font-weight:700;color:#fff;">' + escapeHtml(u.title) + '</div>' +
          '<div style="font-size:11px;color:rgba(255,255,255,0.45);">v' + escapeHtml(u.version) + ' · ' + escapeHtml(u.date) + '</div>' +
        '</div>' +
        '<ul style="margin:0;padding-left:18px;color:rgba(255,255,255,0.72);font-size:12px;line-height:1.75;">' +
          u.changes.map(c => '<li>' + escapeHtml(c) + '</li>').join('') +
        '</ul>' +
      '</div>'
    ).join('');
  }

  function checkForUpdatesNotification() {
    const seen = store.get('aiDesktop.seenVersion', '');
    if (seen === DESKTOP_VERSION) return;
    store.set('aiDesktop.seenVersion', DESKTOP_VERSION);
    showUpdateToast();
  }

  function showUpdateToast() {
    let t = document.getElementById('updateToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'updateToast';
      t.className = 'update-toast';
      document.body.appendChild(t);
    }
    const latest = UPDATES[0];
    t.innerHTML =
      '<div class="update-toast-icon">' +
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 3v10"/><path d="m8 9 4 4 4-4"/><path d="M5 17h14"/></svg>' +
      '</div>' +
      '<div class="update-toast-body">' +
        '<div class="update-toast-title">Actualización instalada (v' + escapeHtml(latest.version) + ')</div>' +
        '<div class="update-toast-text">' + escapeHtml(latest.changes[0]) + '</div>' +
      '</div>' +
      '<button class="update-toast-btn" id="updateToastOpen">Ver</button>' +
      '<button class="update-toast-close" id="updateToastClose" aria-label="Cerrar">×</button>';
    t.classList.add('show');
    t.querySelector('#updateToastClose').onclick = () => t.classList.remove('show');
    t.querySelector('#updateToastOpen').onclick = () => { t.classList.remove('show'); openApp('settings'); setTimeout(()=>switchSettingsTab('updates'), 80); };
    setTimeout(() => { t.classList.remove('show'); }, 9000);
  }

  // ---------- Icons (SVG, estilo apps reales) ----------
  const ICONS = {
    finder: `<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="fbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5fd3ff"/><stop offset="100%" stop-color="#1a7fe8"/></linearGradient>
        <linearGradient id="fface" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#eaf7ff"/><stop offset="100%" stop-color="#cfe9fb"/></linearGradient>
      </defs>
      <rect x="10" y="10" width="108" height="108" rx="26" fill="url(#fbg)"/>
      <rect x="10" y="10" width="108" height="108" rx="26" fill="none" stroke="rgba(255,255,255,0.35)"/>
      <path d="M64 18 L64 110" stroke="#2a8ad8" stroke-width="2" opacity="0.35"/>
      <path d="M32 58c0-18 10-32 28-34 2 10 1 24-4 34 10 0 20 2 30 8-4 16-14 28-30 28-14 0-24-14-24-36z" fill="url(#fface)" opacity="0.95"/>
      <path d="M96 58c0-18-10-32-28-34-2 10-1 24 4 34-10 0-20 2-30 8 4 16 14 28 30 28 14 0 24-14 24-36z" fill="url(#fface)" opacity="0.95"/>
      <ellipse cx="48" cy="54" rx="4.5" ry="6" fill="#1b3a57"/>
      <ellipse cx="80" cy="54" rx="4.5" ry="6" fill="#1b3a57"/>
      <path d="M46 78c10 10 26 10 36 0" fill="none" stroke="#1b3a57" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M58 36c-2 8-2 18 0 28" fill="none" stroke="#2a8ad8" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,

    safari: `<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6ee0ff"/><stop offset="100%" stop-color="#1e63f0"/></linearGradient>
      </defs>
      <rect x="10" y="10" width="108" height="108" rx="26" fill="url(#sbg)"/>
      <circle cx="64" cy="64" r="38" fill="#f6fbff" stroke="rgba(255,255,255,0.7)" stroke-width="2"/>
      <g stroke="#b9d4ea" stroke-width="1.2">
        <line x1="64" y1="30" x2="64" y2="36"/><line x1="64" y1="92" x2="64" y2="98"/>
        <line x1="30" y1="64" x2="36" y2="64"/><line x1="92" y1="64" x2="98" y2="64"/>
        <line x1="40" y1="40" x2="44" y2="44"/><line x1="84" y1="84" x2="88" y2="88"/>
        <line x1="88" y1="40" x2="84" y2="44"/><line x1="44" y1="84" x2="40" y2="88"/>
      </g>
      <g stroke="#d7e7f5" stroke-width="1">
        <line x1="64" y1="28" x2="64" y2="32"/><line x1="64" y1="96" x2="64" y2="100"/>
        <line x1="28" y1="64" x2="32" y2="64"/><line x1="96" y1="64" x2="100" y2="64"/>
      </g>
      <polygon points="64,38 72,64 64,90 56,64" fill="#ff4f5e" transform="rotate(45 64 64)"/>
      <polygon points="64,38 72,64 64,64 56,64" fill="#ffffff" transform="rotate(45 64 64)" opacity="0.95"/>
      <polygon points="64,64 72,64 64,90 56,64" fill="#e23a49" transform="rotate(45 64 64)"/>
      <circle cx="64" cy="64" r="4.5" fill="#e8f2fb" stroke="#bfd3e5"/>
    </svg>`,

    notes: `<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="nbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe07a"/><stop offset="100%" stop-color="#f5b62a"/></linearGradient>
      </defs>
      <rect x="10" y="10" width="108" height="108" rx="26" fill="url(#nbg)"/>
      <path d="M10 42h108" stroke="#e3a62a" stroke-width="2" opacity="0.5"/>
      <rect x="10" y="10" width="108" height="32" rx="26" fill="#fff6cf" opacity="0.55"/>
      <rect x="10" y="36" width="108" height="6" fill="#f0c45a" opacity="0.55"/>
      <g stroke="#d6dbe3" stroke-width="2">
        <line x1="30" y1="62" x2="98" y2="62"/><line x1="30" y1="74" x2="98" y2="74"/>
        <line x1="30" y1="86" x2="98" y2="86"/><line x1="30" y1="98" x2="74" y2="98"/>
      </g>
      <line x1="30" y1="50" x2="98" y2="50" stroke="#d8dde6" stroke-width="2"/>
    </svg>`,

    terminal: `<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="tbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3a3f47"/><stop offset="100%" stop-color="#14171c"/></linearGradient>
      </defs>
      <rect x="10" y="10" width="108" height="108" rx="26" fill="url(#tbg)"/>
      <rect x="10" y="10" width="108" height="108" rx="26" fill="none" stroke="rgba(255,255,255,0.12)"/>
      <path d="M38 44 L54 58 L38 72" fill="none" stroke="#f2f4f7" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="60" y1="74" x2="86" y2="74" stroke="#f2f4f7" stroke-width="5" stroke-linecap="round"/>
    </svg>`,

    settings: `<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="gbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d7dbe2"/><stop offset="100%" stop-color="#8f96a3"/></linearGradient>
      </defs>
      <rect x="10" y="10" width="108" height="108" rx="26" fill="url(#gbg)"/>
      <g fill="#5f6672">
        <circle cx="64" cy="64" r="18"/>
        <g transform="translate(64 64)">
          <rect x="-7" y="-38" width="14" height="16" rx="4" transform="rotate(0)"/><rect x="-7" y="-38" width="14" height="16" rx="4" transform="rotate(45)"/><rect x="-7" y="-38" width="14" height="16" rx="4" transform="rotate(90)"/><rect x="-7" y="-38" width="14" height="16" rx="4" transform="rotate(135)"/><rect x="-7" y="-38" width="14" height="16" rx="4" transform="rotate(180)"/><rect x="-7" y="-38" width="14" height="16" rx="4" transform="rotate(225)"/><rect x="-7" y="-38" width="14" height="16" rx="4" transform="rotate(270)"/><rect x="-7" y="-38" width="14" height="16" rx="4" transform="rotate(315)"/>
        </g>
      </g>
      <circle cx="64" cy="64" r="18" fill="#7a828f" stroke="#aeb6c2" stroke-width="2"/>
      <circle cx="64" cy="64" r="10" fill="#9aa3b0" stroke="#c5ccd6" stroke-width="2"/>
    </svg>`,

    photos: `<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="pbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#eceff4"/></linearGradient>
      </defs>
      <rect x="10" y="10" width="108" height="108" rx="26" fill="url(#pbg)"/>
      <g transform="translate(64 64)">
        <ellipse cx="0" cy="-22" rx="10" ry="18" fill="#ff8a5b" opacity="0.9"/>
        <ellipse cx="0" cy="-22" rx="10" ry="18" fill="#ffd166" opacity="0.9" transform="rotate(45)"/>
        <ellipse cx="0" cy="-22" rx="10" ry="18" fill="#8bd450" opacity="0.9" transform="rotate(90)"/>
        <ellipse cx="0" cy="-22" rx="10" ry="18" fill="#46d6a8" opacity="0.9" transform="rotate(135)"/>
        <ellipse cx="0" cy="-22" rx="10" ry="18" fill="#5cc8ff" opacity="0.9" transform="rotate(180)"/>
        <ellipse cx="0" cy="-22" rx="10" ry="18" fill="#6a8dff" opacity="0.9" transform="rotate(225)"/>
        <ellipse cx="0" cy="-22" rx="10" ry="18" fill="#c07dff" opacity="0.9" transform="rotate(270)"/>
        <ellipse cx="0" cy="-22" rx="10" ry="18" fill="#ff6fae" opacity="0.9" transform="rotate(315)"/>
      </g>
    </svg>`,

    mail: `<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="mbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6fd0ff"/><stop offset="100%" stop-color="#2a6eea"/></linearGradient>
      </defs>
      <rect x="10" y="10" width="108" height="108" rx="26" fill="url(#mbg)"/>
      <rect x="24" y="38" width="80" height="52" rx="8" fill="#f4f9ff"/>
      <path d="M24 44l40 30 40-30" fill="none" stroke="#4a93ea" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M24 86l28-22M104 86L76 64" fill="none" stroke="#7bb4ef" stroke-width="2.5"/>
    </svg>`,

    activity: `<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="acbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4cd964"/><stop offset="100%" stop-color="#1f9d55"/></linearGradient>
      </defs>
      <rect x="10" y="10" width="108" height="108" rx="26" fill="url(#acbg)"/>
      <polyline points="26,78 44,58 58,68 74,42 92,56 102,38" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="26" y1="92" x2="102" y2="92" stroke="rgba(255,255,255,0.45)" stroke-width="3" stroke-linecap="round"/>
    </svg>`,

    trash: `<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="trbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f2f4f7"/><stop offset="100%" stop-color="#d7dce4"/></linearGradient>
      </defs>
      <rect x="26" y="18" width="76" height="96" rx="12" fill="url(#trbg)" stroke="#b8c0cc"/>
      <rect x="30" y="28" width="68" height="10" rx="3" fill="#cfd6df"/>
      <g stroke="#aab4c2" stroke-width="2.2">
        <line x1="44" y1="44" x2="44" y2="98"/><line x1="64" y1="44" x2="64" y2="98"/><line x1="84" y1="44" x2="84" y2="98"/>
      </g>
      <path d="M40 40h48l-4 60a6 6 0 0 1-6 5H50a6 6 0 0 1-6-5l-4-60z" fill="none" stroke="#b4bfcc" stroke-width="2"/>
    </svg>`,

    launchpad: `<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="lpbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5c677a"/><stop offset="100%" stop-color="#2a3140"/></linearGradient>
      </defs>
      <rect x="10" y="10" width="108" height="108" rx="26" fill="url(#lpbg)"/>
      <g fill="#dfe6f2">
        <rect x="34" y="34" width="12" height="12" rx="3" opacity="0.75"/><rect x="54" y="34" width="12" height="12" rx="3" opacity="0.83"/><rect x="74" y="34" width="12" height="12" rx="3" opacity="0.91"/><rect x="34" y="54" width="12" height="12" rx="3" opacity="0.83"/><rect x="54" y="54" width="12" height="12" rx="3" opacity="0.91"/><rect x="74" y="54" width="12" height="12" rx="3" opacity="0.75"/><rect x="34" y="74" width="12" height="12" rx="3" opacity="0.91"/><rect x="54" y="74" width="12" height="12" rx="3" opacity="0.75"/><rect x="74" y="74" width="12" height="12" rx="3" opacity="0.83"/>
      </g>
      <g fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="1">
        <rect x="34" y="34" width="12" height="12" rx="3"/><rect x="54" y="34" width="12" height="12" rx="3"/><rect x="74" y="34" width="12" height="12" rx="3"/><rect x="34" y="54" width="12" height="12" rx="3"/><rect x="54" y="54" width="12" height="12" rx="3"/><rect x="74" y="54" width="12" height="12" rx="3"/><rect x="34" y="74" width="12" height="12" rx="3"/><rect x="54" y="74" width="12" height="12" rx="3"/><rect x="74" y="74" width="12" height="12" rx="3"/>
      </g>
    </svg>`,

    folder: `<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="fobg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7fd0ff"/><stop offset="100%" stop-color="#3a9be8"/></linearGradient>
      </defs>
      <path d="M20 34h30l8 10h50a10 10 0 0 1 10 10v40a12 12 0 0 1-12 12H22a12 12 0 0 1-12-12V44a10 10 0 0 1 10-10z" fill="#58b6f2"/>
      <path d="M10 52h108v42a12 12 0 0 1-12 12H22a12 12 0 0 1-12-12V52z" fill="url(#fobg)"/>
      <path d="M10 52h108v10H10z" fill="rgba(255,255,255,0.25)"/>
    </svg>`,

    hd: `<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="hbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#eef2f7"/><stop offset="100%" stop-color="#b9c3cf"/></linearGradient>
      </defs>
      <rect x="18" y="34" width="92" height="60" rx="10" fill="url(#hbg)" stroke="#aeb8c5"/>
      <rect x="18" y="70" width="92" height="24" rx="0 0 10 10" fill="#d9dfe7"/>
      <circle cx="92" cy="82" r="4" fill="#7ee787"/>
      <rect x="30" y="46" width="68" height="10" rx="3" fill="#cfd7e1"/>
    </svg>`
  };

  // ---------- Wallpapers ----------
  const WALLPAPERS = [
    { id: 'aurora', name: 'Aurora', type: 'gradient',
      value: 'radial-gradient(ellipse 900px 500px at 15% 20%, rgba(120,255,214,0.35), transparent 60%), radial-gradient(ellipse 700px 500px at 80% 20%, rgba(120,140,255,0.35), transparent 60%), radial-gradient(ellipse 900px 600px at 60% 85%, rgba(0,180,255,0.25), transparent 60%), linear-gradient(135deg, #07131f 0%, #102a43 35%, #1a3a5c 60%, #0f3d3e 100%)' },
    { id: 'sunset', name: 'Atardecer', type: 'gradient',
      value: 'radial-gradient(ellipse 800px 500px at 70% 25%, rgba(255,190,120,0.55), transparent 60%), radial-gradient(ellipse 700px 500px at 20% 70%, rgba(255,90,140,0.35), transparent 60%), linear-gradient(160deg, #2a1240 0%, #7a2e5c 30%, #d35f4a 60%, #f2a65a 100%)' },
    { id: 'midnight', name: 'Medianoche', type: 'gradient',
      value: 'radial-gradient(ellipse 700px 500px at 75% 20%, rgba(99,102,241,0.35), transparent 60%), radial-gradient(ellipse 800px 500px at 20% 80%, rgba(14,165,233,0.18), transparent 60%), linear-gradient(160deg, #05070d 0%, #0f172a 45%, #1e1b4b 100%)' },
    { id: 'monterey', name: 'Monterey', type: 'gradient',
      value: 'radial-gradient(ellipse 900px 450px at 50% 10%, rgba(255,180,200,0.45), transparent 60%), radial-gradient(ellipse 900px 500px at 20% 60%, rgba(90,70,200,0.55), transparent 60%), radial-gradient(ellipse 900px 500px at 80% 75%, rgba(30,40,120,0.7), transparent 60%), linear-gradient(180deg, #2b1a5a 0%, #3a2d8a 35%, #4a3a9a 55%, #1a1f5c 100%)' },
    { id: 'graphite', name: 'Grafito', type: 'gradient',
      value: 'radial-gradient(ellipse 800px 500px at 30% 20%, rgba(255,255,255,0.08), transparent 60%), radial-gradient(ellipse 700px 500px at 75% 80%, rgba(255,255,255,0.05), transparent 60%), linear-gradient(160deg, #111317 0%, #2a2f38 45%, #1a1d22 100%)' },
    { id: 'sonoma', name: 'Sonoma', type: 'image',
      value: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1920&auto=format&fit=crop' },
    { id: 'ventura', name: 'Ventura', type: 'image',
      value: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?q=80&w=1920&auto=format&fit=crop' },
    { id: 'desert', name: 'Desierto', type: 'image',
      value: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?q=80&w=1920&auto=format&fit=crop' }
  ];

  function getWallpaperById(id) { return WALLPAPERS.find(w => w.id === id) || null; }

  function cssForWallpaper(wp) {
    if (!wp) return WALLPAPERS[0].value;
    if (wp.type === 'image') return 'url("' + wp.value + '")';
    return wp.value;
  }

  function applyWallpaper(wallpaper, opts) {
    opts = opts || {};
    const layer = $('#wallpaperLayer');
    if (!layer) return;
    const apply = () => {
      layer.style.backgroundImage = cssForWallpaper(wallpaper);
      layer.style.backgroundColor = '#0a0a0f';
      layer.style.backgroundSize = 'cover';
      layer.style.backgroundPosition = 'center';
      layer.classList.remove('fade-out');
    };
    if (opts.animate) {
      layer.classList.add('fade-out');
      setTimeout(apply, 180);
    } else {
      apply();
    }
    store.set('aiDesktop.wallpaper', wallpaper);
    logLiveAction('Cambió el fondo de pantalla');
    $$('.wallpaper-card').forEach(card => {
      card.classList.toggle('active', card.dataset.wallId === wallpaper.id);
    });
    $$('.photo-card').forEach(card => {
      card.classList.toggle('active', card.dataset.wallId === wallpaper.id);
    });
  }

  function loadWallpaper() {
    const saved = store.get('aiDesktop.wallpaper', null);
    if (saved && saved.value && saved.type) {
      applyWallpaper(saved, { animate: false });
    } else {
      applyWallpaper(WALLPAPERS[0], { animate: false });
    }
  }

  function wallpaperThumbStyle(wp) {
    if (wp.type === 'image') return 'background-image:url(\'' + wp.value.replace('w=1920', 'w=600') + '\')';
    return 'background-image:' + wp.value;
  }

  // ---------- App Registry ----------
  const APPS = {
    finder:    { id:'finder',    name:'Finder',          icon: 'finder',    defaultW: 760, defaultH: 460 },
    safari:    { id:'safari',    name:'Safari',          icon: 'safari',    defaultW: 980, defaultH: 620 },
    notes:     { id:'notes',     name:'Notas',           icon: 'notes',     defaultW: 680, defaultH: 480 },
    terminal:  { id:'terminal',  name:'Terminal',        icon: 'terminal',  defaultW: 760, defaultH: 480 },
    settings:  { id:'settings',  name:'Ajustes',         icon: 'settings',  defaultW: 920, defaultH: 620 },
    photos:    { id:'photos',    name:'Fotos',           icon: 'photos',    defaultW: 860, defaultH: 560 },
    mail:      { id:'mail',      name:'Mail',            icon: 'mail',      defaultW: 980, defaultH: 620 },
    activity:  { id:'activity',  name:'Actividad',       icon: 'activity',  defaultW: 760, defaultH: 520 },
    about:     { id:'about',     name:'Sobre este Mac',  icon: 'finder',    defaultW: 420, defaultH: 460 },
    trash:     { id:'trash',     name:'Papelera',        icon: 'trash',     defaultW: 560, defaultH: 360 },
    launchpad: { id:'launchpad', name:'Launchpad',       icon: 'launchpad', defaultW: 900, defaultH: 640 }
  };

  // ---------- Installed Apps (dinámicas) ----------
  function loadInstalledApps() {
    return store.get('aiDesktop.installedApps', []);
  }
  function saveInstalledApps(list) {
    store.set('aiDesktop.installedApps', list);
  }
  function slugifyAppId(name) {
    return 'app_' + String(name || 'app').toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) + '_' + Math.random().toString(36).slice(2,6);
  }
  function makeAppIconSvg(name, color) {
    const letter = (String(name || '?').trim()[0] || '?').toUpperCase();
    const bg = color || '#4f8cff';
    const bg2 = color || '#7c5cff';
    return '<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs><linearGradient id="g' + letter.charCodeAt(0) + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + bg + '"/><stop offset="100%" stop-color="' + bg2 + '" stop-opacity="0.85"/></linearGradient></defs>' +
      '<rect x="10" y="10" width="108" height="108" rx="26" fill="url(#g' + letter.charCodeAt(0) + ')"/>' +
      '<rect x="10" y="10" width="108" height="108" rx="26" fill="none" stroke="rgba(255,255,255,0.28)"/>' +
      '<text x="64" y="74" text-anchor="middle" font-size="54" font-family="Inter,Arial,sans-serif" font-weight="700" fill="#fff">' + escapeHtml(letter) + '</text>' +
    '</svg>';
  }
  function registerInstalledApps() {
    const list = loadInstalledApps();
    for (const app of list) {
      if (!app || !app.id) continue;
      APPS[app.id] = {
        id: app.id,
        name: app.name || 'App',
        icon: app.iconKey || ('custom_' + app.id),
        defaultW: 980,
        defaultH: 640,
        url: app.url || '',
        isCustom: true,
        color: app.color || '#4f8cff'
      };
      if (!ICONS[APPS[app.id].icon]) {
        ICONS[APPS[app.id].icon] = makeAppIconSvg(app.name, app.color);
      }
    }
  }
  function installApp(config) {
    const list = loadInstalledApps();
    const name = String((config && config.name) || 'Nueva App').trim().slice(0, 40);
    const url = String((config && config.url) || '').trim();
    const color = String((config && config.color) || '#4f8cff');
    const id = (config && config.id) ? String(config.id) : slugifyAppId(name);
    if (APPS[id] && !APPS[id].isCustom) {
      return { ok: false, error: 'ID reservado por una app del sistema.' };
    }
    const existing = list.find(a => a.id === id || (a.name.toLowerCase() === name.toLowerCase() && a.url === url));
    if (existing) return { ok: true, app: existing, already: true };
    const app = { id, name, url, color, iconKey: 'custom_' + id, createdAt: new Date().toISOString() };
    list.push(app);
    saveInstalledApps(list);
    registerInstalledApps();
    // add to desktop icons list dynamically
    addDesktopIconForApp(id);
    // add to dock optionally
    if (!DOCK_APPS.find(d => d.id === id)) {
      const trashIdx = DOCK_APPS.findIndex(d => d.id === 'trash');
      const sepIdx = DOCK_APPS.findIndex(d => d.sep);
      DOCK_APPS.splice(sepIdx >= 0 ? sepIdx : (trashIdx >= 0 ? trashIdx : DOCK_APPS.length), 0, { id, name });
    }
    renderDock();
    renderDesktopIcons();
    refreshLaunchpadIfOpen();
    logLiveAction('Instaló la app ' + name);
    return { ok: true, app };
  }
  function uninstallApp(id) {
    const list = loadInstalledApps().filter(a => a.id !== id);
    saveInstalledApps(list);
    // close windows
    for (const [wid, st] of Array.from(windows.entries())) {
      if (st.appId === id) closeWindow(wid);
    }
    delete APPS[id];
    // remove from dock
    const di = DOCK_APPS.findIndex(d => d.id === id);
    if (di >= 0) DOCK_APPS.splice(di, 1);
    // remove desktop icon
    const ddi = DESKTOP_ICONS.findIndex(d => d.id === id);
    if (ddi >= 0) DESKTOP_ICONS.splice(ddi, 1);
    renderDock();
    renderDesktopIcons();
    refreshLaunchpadIfOpen();
    logLiveAction('Desinstaló una app (' + id + ')');
    return { ok: true };
  }
  function getInstalledApps() { return loadInstalledApps(); }
  function addDesktopIconForApp(id) {
    const app = APPS[id];
    if (!app) return;
    if (DESKTOP_ICONS.find(d => d.id === id)) return;
    DESKTOP_ICONS.push({ id, name: app.name, icon: app.icon, action: () => openApp(id), isCustom: true });
  }
  function refreshLaunchpadIfOpen() {
    for (const [wid, st] of windows.entries()) {
      if (st.appId === 'launchpad') {
        const body = getWindowEl(wid)?.querySelector('.window-body');
        if (body) { body.innerHTML = renderLaunchpad(); hydrateLaunchpad(wid); }
      }
    }
  }

  // ---------- Window Manager ----------
  const windows = new Map(); // id -> state
  let zCounter = 100;
  let activeWindowId = null;

  function getWindowEl(id) { return document.querySelector('[data-win-id="' + id + '"]'); }

  function setActiveWindow(id) {
    activeWindowId = id;
    $$('.window').forEach(w => {
      const isActive = w.dataset.winId === id;
      w.classList.toggle('inactive', !isActive);
      if (isActive) w.style.zIndex = ++zCounter;
    });
    const win = id ? windows.get(id) : null;
    const appName = win ? (APPS[win.appId]?.name || 'Finder') : 'Finder';
    const label = $('#menuAppName');
    if (label) label.textContent = appName;
    renderDock();
  }

  function openApp(appId, opts) {
    opts = opts || {};
    // singleton for most apps (except notes can open fresh? keep singleton simple)
    const singleton = ['finder','safari','settings','photos','terminal','mail','activity','about','trash','launchpad'];
    if (singleton.includes(appId)) {
      for (const [id, st] of windows.entries()) {
        if (st.appId === appId) {
          restoreWindow(id);
          return id;
        }
      }
    }
    return createWindow(appId, opts);
  }

  function createWindow(appId, opts) {
    const app = APPS[appId];
    if (!app) return null;
    const id = uid();
    const layer = $('#windowsLayer');
    const area = $('#desktopArea');
    const rect = area.getBoundingClientRect();

    const isMobile = rect.width < 760;
    const w = isMobile ? Math.min(rect.width - 16, app.defaultW) : app.defaultW;
    const h = isMobile ? Math.min(rect.height - 120, app.defaultH) : app.defaultH;
    const offset = (windows.size % 8) * 28;
    const x = isMobile ? 8 : Math.max(20, Math.min(90 + offset, rect.width - w - 20));
    const y = isMobile ? 10 : Math.max(16, Math.min(40 + offset, rect.height - h - 110));

    const el = document.createElement('section');
    el.className = 'window opening';
    el.dataset.winId = id;
    el.dataset.appId = appId;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.zIndex = ++zCounter;
    el.innerHTML =
      '<div class="window-titlebar" data-drag-handle="1">' +
        '<div class="traffic-lights">' +
          '<button class="tl-btn tl-close" data-win-action="close" aria-label="Cerrar" title="Cerrar">' +
            '<svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3 3 9" stroke="#4a0000" stroke-width="1.4" stroke-linecap="round"/></svg>' +
          '</button>' +
          '<button class="tl-btn tl-min" data-win-action="minimize" aria-label="Minimizar" title="Minimizar">' +
            '<svg viewBox="0 0 12 12"><path d="M2.5 6h7" stroke="#5a3a00" stroke-width="1.4" stroke-linecap="round"/></svg>' +
          '</button>' +
          '<button class="tl-btn tl-max" data-win-action="maximize" aria-label="Maximizar" title="Maximizar">' +
            '<svg viewBox="0 0 12 12"><path d="M3 4.5h4.5V9H3zM4.5 3H9v4.5" fill="none" stroke="#0a3a10" stroke-width="1.1"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="window-title">' + escapeHtml(app.name) + '</div>' +
      '</div>' +
      '<div class="window-body">' + renderAppContent(appId, id, opts) + '</div>';

    layer.appendChild(el);
    windows.set(id, { id, appId, minimized: false, maximized: false, prevRect: null });
    bindWindowEvents(el, id);
    hydrateApp(appId, id, opts);
    setActiveWindow(id);
    renderDock();
    logLiveAction('Abrió ' + (APPS[appId]?.name || appId));
    requestAnimationFrame(() => { el.classList.remove('opening'); });
    return id;
  }

  function closeWindow(id) {
    const el = getWindowEl(id);
    if (!el) return;
    const stw = windows.get(id);
    if (stw) logLiveAction('Cerró ' + (APPS[stw.appId]?.name || stw.appId));
    try { el._termCleanup && el._termCleanup(); } catch {}
    el.classList.add('closing');
    setTimeout(() => {
      el.remove();
      windows.delete(id);
      if (activeWindowId === id) {
        // focus topmost remaining
        const remaining = $$('.window').filter(w => !w.classList.contains('minimized'));
        if (remaining.length) {
          const top = remaining.sort((a,b) => (parseInt(b.style.zIndex)||0) - (parseInt(a.style.zIndex)||0))[0];
          setActiveWindow(top.dataset.winId);
        } else {
          activeWindowId = null;
          const label = $('#menuAppName');
          if (label) label.textContent = 'Finder';
          renderDock();
        }
      } else {
        renderDock();
      }
    }, 150);
  }

  function minimizeWindow(id) {
    const el = getWindowEl(id);
    if (!el) return;
    el.classList.add('minimized');
    const st = windows.get(id);
    if (st) st.minimized = true;
    // focus next
    const remaining = $$('.window').filter(w => !w.classList.contains('minimized'));
    if (remaining.length) {
      const top = remaining.sort((a,b) => (parseInt(b.style.zIndex)||0) - (parseInt(a.style.zIndex)||0))[0];
      setActiveWindow(top.dataset.winId);
    } else {
      activeWindowId = null;
      $('#menuAppName').textContent = 'Finder';
      renderDock();
    }
  }

  function restoreWindow(id) {
    const el = getWindowEl(id);
    if (!el) return;
    el.classList.remove('minimized');
    const st = windows.get(id);
    if (st) st.minimized = false;
    setActiveWindow(id);
  }

  function maximizeWindow(id) {
    const el = getWindowEl(id);
    const st = windows.get(id);
    if (!el || !st) return;
    const area = $('#desktopArea');
    const rect = area.getBoundingClientRect();
    if (!st.maximized) {
      st.prevRect = { left: el.style.left, top: el.style.top, width: el.style.width, height: el.style.height };
      el.style.left = '8px';
      el.style.top = '8px';
      el.style.width = Math.max(320, rect.width - 16) + 'px';
      el.style.height = Math.max(220, rect.height - 100) + 'px';
      st.maximized = true;
    } else {
      if (st.prevRect) {
        el.style.left = st.prevRect.left;
        el.style.top = st.prevRect.top;
        el.style.width = st.prevRect.width;
        el.style.height = st.prevRect.height;
      }
      st.maximized = false;
    }
    setActiveWindow(id);
  }

  function bindWindowEvents(el, id) {
    el.addEventListener('mousedown', (e) => {
      if (e.target.closest('[data-win-action]')) return;
      setActiveWindow(id);
    });

    el.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-win-action]');
      if (!btn) return;
      const action = btn.dataset.winAction;
      if (action === 'close') closeWindow(id);
      if (action === 'minimize') minimizeWindow(id);
      if (action === 'maximize') maximizeWindow(id);
    });

    // Drag
    const handle = el.querySelector('[data-drag-handle]');
    let dragging = false;
    let startX=0, startY=0, origX=0, origY=0;
    const onDown = (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('.traffic-lights')) return;
      const st = windows.get(id);
      if (st && st.maximized) return; // don't drag maximized (simple)
      dragging = true;
      setActiveWindow(id);
      startX = e.clientX; startY = e.clientY;
      origX = el.offsetLeft; origY = el.offsetTop;
      document.body.style.userSelect = 'none';
      e.preventDefault();
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const area = $('#desktopArea').getBoundingClientRect();
      let nx = origX + dx;
      let ny = origY + dy;
      // keep titlebar reachable
      ny = Math.max(0, Math.min(ny, area.height - 60));
      nx = Math.max(-el.offsetWidth + 120, Math.min(nx, area.width - 120));
      el.style.left = nx + 'px';
      el.style.top = ny + 'px';
    };
    const onUp = () => {
      dragging = false;
      document.body.style.userSelect = '';
    };
    handle.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);

    // Double click titlebar to maximize
    handle.addEventListener('dblclick', (e) => {
      if (e.target.closest('.traffic-lights')) return;
      maximizeWindow(id);
    });
  }

  // ---------- App Content ----------
  function renderAppContent(appId, winId, opts) {
    switch (appId) {
      case 'settings':  return renderSettings();
      case 'notes':     return renderNotes(winId);
      case 'terminal':  return renderTerminal(winId);
      case 'finder':    return renderFinder();
      case 'safari':    return renderBrowser();
      case 'photos':    return renderPhotos();
      case 'about':     return renderAbout();
      case 'mail':      return renderMail(winId);
      case 'music':     return renderMusic();
      case 'trash':     return renderTrash();
      case 'launchpad': return renderLaunchpad();
      default: {
        const app = APPS[appId];
        if (app && app.isCustom) return renderCustomApp(app, winId);
        return '<div style="padding:24px;color:#aaa">App no disponible.</div>';
      }
    }
  }

  function hydrateApp(appId, winId, opts) {
    if (appId === 'settings') hydrateSettings(winId);
    if (appId === 'notes') hydrateNotes(winId);
    if (appId === 'terminal') hydrateTerminal(winId);
    if (appId === 'safari') hydrateBrowser(winId);
    if (appId === 'photos') hydratePhotos(winId);
    if (appId === 'launchpad') hydrateLaunchpad(winId);
    if (appId === 'mail') hydrateMail(winId);
    if (appId === 'finder') hydrateFinder(winId);
    const app = APPS[appId];
    if (app && app.isCustom) hydrateCustomApp(app, winId);
  }

  // Launchpad
  function renderLaunchpad() {
    const all = Object.values(APPS).filter(a => a.id !== 'launchpad' && a.id !== 'trash' && a.id !== 'about');
    const cards = all.map(app => {
      const icon = ICONS[app.icon] || makeAppIconSvg(app.name, app.color || '#4f8cff');
      return '<button class="lp-item" data-lp-open="' + escapeHtml(app.id) + '">' +
        '<span class="lp-icon">' + icon + '</span>' +
        '<span class="lp-name">' + escapeHtml(app.name) + '</span>' +
      '</button>';
    }).join('');
    return '<div class="launchpad-app">' +
      '<div class="launchpad-top">' +
        '<div class="launchpad-title">Launchpad</div>' +
        '<input class="launchpad-search" id="lpSearch" type="text" placeholder="Buscar app..." />' +
      '</div>' +
      '<div class="launchpad-grid" id="lpGrid">' + cards + '</div>' +
      '<div class="launchpad-hint">Tip: también puedes instalar apps desde Ajustes > Apps.</div>' +
    '</div>';
  }
  function hydrateLaunchpad(winId) {
    const win = getWindowEl(winId);
    if (!win) return;
    win.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lp-open]');
      if (!btn) return;
      openApp(btn.dataset.lpOpen);
    });
    const search = win.querySelector('#lpSearch');
    const grid = win.querySelector('#lpGrid');
    if (search && grid) {
      search.addEventListener('input', () => {
        const q = search.value.trim().toLowerCase();
        grid.querySelectorAll('.lp-item').forEach(item => {
          const name = item.querySelector('.lp-name')?.textContent?.toLowerCase() || '';
          item.style.display = (!q || name.includes(q)) ? '' : 'none';
        });
      });
    }
  }

  // Custom App (web app)
  function renderCustomApp(app, winId) {
    const safeUrl = app.url || '';
    return '<div class="browser-app custom-app">' +
      '<div class="browser-toolbar">' +
        '<div style="display:flex;align-items:center;gap:8px;min-width:0;">' +
          '<span style="width:18px;height:18px;display:inline-flex;">' + (ICONS[app.icon] || '') + '</span>' +
          '<span style="font-size:13px;font-weight:600;color:#374151;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(app.name) + '</span>' +
        '</div>' +
        '<input class="browser-url" id="customUrl_' + winId + '" type="text" value="' + escapeHtml(safeUrl) + '" placeholder="https://..." />' +
        '<button class="browser-go" data-custom-go>Ir</button>' +
        '<button class="btn-secondary" data-custom-open-external style="height:32px;color:#374151;background:#fff;border:1px solid #d5d9e1;">Abrir fuera</button>' +
      '</div>' +
      '<div class="browser-frame-wrap">' +
        (safeUrl
          ? '<iframe class="browser-frame" id="customFrame_' + winId + '" src="' + escapeHtml(safeUrl) + '" title="' + escapeHtml(app.name) + '"></iframe>'
          : '<div class="browser-home" style="position:static;height:100%;"><h2>' + escapeHtml(app.name) + '</h2><p>Esta app no tiene URL configurada. Agrega una URL en Ajustes > Apps.</p></div>') +
      '</div>' +
    '</div>';
  }
  function hydrateCustomApp(app, winId) {
    const win = getWindowEl(winId);
    if (!win) return;
    const input = document.getElementById('customUrl_' + winId);
    const frame = document.getElementById('customFrame_' + winId);
    win.addEventListener('click', (e) => {
      if (e.target.closest('[data-custom-go]')) {
        const url = normalizeUrl(input ? input.value : '');
        if (!url) return;
        if (input) input.value = url;
        if (frame) frame.src = url; else { openApp('safari'); }
      }
      if (e.target.closest('[data-custom-open-external]')) {
        const url = normalizeUrl(input ? input.value : (app.url || ''));
        if (url) window.open(url, '_blank', 'noopener');
      }
    });
    if (input) input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const url = normalizeUrl(input.value); if (url && frame) { input.value = url; frame.src = url; } } });
  }

  // ---------- Control Center ----------
  const uiState = store.get('aiDesktop.ui', {
    accent: '#4f8cff',
    dockSize: 'normal',
    iconSize: 'normal',
    reduceTransparency: false,
    showDesktopIcons: true,
    wifi: true,
    bluetooth: true,
    focus: false,
    brightness: 100,
    volume: 70
  });

  function saveUiState() { store.set('aiDesktop.ui', uiState); }

  function applyUiState() {
    const root = document.documentElement;
    root.style.setProperty('--accent', uiState.accent || '#4f8cff');
    // dock size
    const dock = $('#dock');
    if (dock) {
      dock.style.transform = uiState.dockSize === 'small' ? 'scale(0.86)' : uiState.dockSize === 'large' ? 'scale(1.12)' : 'scale(1)';
      dock.style.transformOrigin = 'bottom center';
    }
    // icon size
    const iconPx = uiState.iconSize === 'small' ? '46px' : uiState.iconSize === 'large' ? '68px' : '58px';
    $$('.desktop-icon .icon-img').forEach(el => { el.style.width = iconPx; el.style.height = iconPx; });
    // transparency
    document.body.classList.toggle('reduce-transparency', !!uiState.reduceTransparency);
    // desktop icons visibility
    const icons = $('#desktopIcons');
    if (icons) icons.style.display = uiState.showDesktopIcons ? '' : 'none';
    // brightness
    const b = (uiState.brightness ?? 100) / 100;
    $('#desktop').style.filter = b < 1 ? 'brightness(' + b + ')' : '';
  }

  function bindControlCenter() {
    const cc = $('#controlCenter');
    const btn = $('#controlBtn');

    function openCC() {
      syncControlCenter();
      cc.classList.remove('hidden');
    }
    function closeCC() { cc.classList.add('hidden'); }
    function toggleCC() { if (cc.classList.contains('hidden')) openCC(); else closeCC(); }

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      $('#appleMenu').classList.add('hidden');
      $('#contextMenu').classList.add('hidden');
      toggleCC();
    });

    document.addEventListener('mousedown', (e) => {
      if (!e.target.closest('#controlCenter') && !e.target.closest('#controlBtn')) closeCC();
    });

    // toggles
    cc.addEventListener('click', (e) => {
      const t = e.target.closest('[data-cc-toggle]');
      if (t) {
        const key = t.dataset.ccToggle;
        uiState[key] = !uiState[key];
        saveUiState();
        syncControlCenter();
        return;
      }
      if (e.target.closest('#ccOpenWallpaper')) { closeCC(); handleAction('change-wallpaper'); return; }
      if (e.target.closest('#ccOpenAppearance')) { closeCC(); openApp('settings'); setTimeout(() => switchSettingsTab('appearance'), 60); return; }
    });

    // sliders
    const brightness = $('#ccBrightness');
    const volume = $('#ccVolume');
    brightness.addEventListener('input', () => { uiState.brightness = Number(brightness.value); saveUiState(); applyUiState(); });
    volume.addEventListener('input', () => { uiState.volume = Number(volume.value); saveUiState(); syncControlCenter(); });

    // wifi icon also opens CC on mac-like behavior? keep simple: open CC
    $('#wifiBtn').addEventListener('click', (e) => { e.stopPropagation(); toggleCC(); });
    $('#batteryBtn').addEventListener('click', (e) => { e.stopPropagation(); toggleCC(); });
  }

  function syncControlCenter() {
    const cc = $('#controlCenter');
    if (!cc) return;
    const setTile = (id, on, subOn, subOff) => {
      const el = $(id);
      if (!el) return;
      el.classList.toggle('active', !!on);
      const sub = el.querySelector('.cc-tile-sub');
      if (sub) sub.textContent = on ? subOn : subOff;
    };
    setTile('#ccWifi', uiState.wifi, (uiState.wifi ? 'Casa' : 'Desactivado'), 'Desactivado');
    setTile('#ccBluetooth', uiState.bluetooth, (uiState.bluetooth ? 'Activo' : 'Desactivado'), 'Desactivado');
    setTile('#ccFocus', uiState.focus, (uiState.focus ? 'Activo' : 'Desactivado'), 'Desactivado');
    const br = $('#ccBrightness'); if (br) br.value = uiState.brightness ?? 100;
    const vol = $('#ccVolume'); if (vol) vol.value = uiState.volume ?? 70;
  }

  function bindTopControls() {
    // handled by bindControlCenter
  }

  function switchSettingsTab(name) {
    $$('.settings-nav-item').forEach(t => t.classList.toggle('active', t.dataset.settingsTab === name));
    $$('[data-settings-panel]').forEach(p => p.style.display = (p.dataset.settingsPanel === name) ? '' : 'none');
  }

  // Settings
  function getStorageInfo() {
    let total = 0;
    const breakdown = { wallpaper: 0, notes: 0, apps: 0, ui: 0, other: 0 };
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || '';
      const v = localStorage.getItem(k) || '';
      const bytes = (k.length + v.length) * 2;
      total += bytes;
      if (k.includes('wallpaper')) breakdown.wallpaper += bytes;
      else if (k.includes('notes')) breakdown.notes += bytes;
      else if (k.includes('installedApps')) breakdown.apps += bytes;
      else if (k.includes('ui')) breakdown.ui += bytes;
      else breakdown.other += bytes;
    }
    const installed = loadInstalledApps();
    return { total, breakdown, installedCount: installed.length, keys: localStorage.length };
  }
  function fmtBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function renderSettings() {
    const cards = WALLPAPERS.map(wp => {
      const active = (store.get('aiDesktop.wallpaper', WALLPAPERS[0]).id === wp.id) ? ' active' : '';
      return '<button class="wallpaper-card' + active + '" data-wall-id="' + wp.id + '">' +
        '<div class="wallpaper-thumb" style="' + wallpaperThumbStyle(wp) + '"></div>' +
        '<div class="wallpaper-name">' + escapeHtml(wp.name) + '</div>' +
      '</button>';
    }).join('');

    const accent = uiState.accent || '#4f8cff';
    const accents = ['#4f8cff','#007aff','#34c759','#ff9f0a','#ff5f57','#af52de','#ff2d55','#64d2ff'];
    const accentSwatches = accents.map(c =>
      '<button class="swatch' + (accent === c ? ' active' : '') + '" data-accent="' + c + '" style="background:' + c + '" aria-label="Color ' + c + '"></button>'
    ).join('');
    const seg = (key, val, label) => '<button class="seg' + (uiState[key] === val ? ' active' : '') + '" data-ui="' + key + '" data-val="' + val + '">' + label + '</button>';

    // Themes
    const themes = [
      { id:'tahoe', name:'Tahoe', desc:'Azul líquido', accent:'#4f8cff', wallpaper:'aurora' },
      { id:'sunset', name:'Atardecer', desc:'Cálido', accent:'#ff9f0a', wallpaper:'sunset' },
      { id:'graphite', name:'Grafito', desc:'Neutro pro', accent:'#64d2ff', wallpaper:'graphite' },
      { id:'monterey', name:'Monterey', desc:'Violeta', accent:'#af52de', wallpaper:'monterey' },
      { id:'sonoma', name:'Sonoma', desc:'Natural', accent:'#34c759', wallpaper:'sonoma' },
      { id:'midnight', name:'Medianoche', desc:'Oscuro', accent:'#7c8cff', wallpaper:'midnight' }
    ];
    const themeCards = themes.map(t => {
      const wp = getWallpaperById(t.wallpaper);
      return '<button class="wallpaper-card" data-theme="' + t.id + '">' +
        '<div class="wallpaper-thumb" style="' + wallpaperThumbStyle(wp) + ';display:flex;align-items:flex-end;justify-content:flex-start;padding:8px;">' +
          '<span style="width:14px;height:14px;border-radius:50%;background:' + t.accent + ';border:2px solid rgba(255,255,255,0.8);box-shadow:0 2px 6px rgba(0,0,0,0.4);"></span>' +
        '</div>' +
        '<div class="wallpaper-name">' + escapeHtml(t.name) + ' <span style="color:rgba(255,255,255,0.4)">· ' + escapeHtml(t.desc) + '</span></div>' +
      '</button>';
    }).join('');

    // Apps
    const installed = loadInstalledApps();
    const installedRows = installed.length ? installed.map(app => {
      const icon = ICONS[app.iconKey] || makeAppIconSvg(app.name, app.color);
      return '<div class="app-row">' +
        '<div class="app-row-icon">' + icon + '</div>' +
        '<div class="app-row-meta">' +
          '<div class="app-row-name">' + escapeHtml(app.name) + '</div>' +
          '<div class="app-row-url">' + escapeHtml(app.url || 'Sin URL') + '</div>' +
        '</div>' +
        '<div class="app-row-actions">' +
          '<button class="btn-secondary" data-open-appid="' + escapeHtml(app.id) + '">Abrir</button>' +
          '<button class="btn-danger" data-uninstall-appid="' + escapeHtml(app.id) + '">Desinstalar</button>' +
        '</div>' +
      '</div>';
    }).join('') : '<div style="padding:18px;border-radius:14px;background:rgba(255,255,255,0.04);border:1px dashed rgba(255,255,255,0.14);color:rgba(255,255,255,0.6);font-size:13px;">No hay apps instaladas todavía. Instala una abajo o pídele a una IA que ejecute <code style="color:#fff;">AIDesktop.installApp({name,url})</code>.</div>';

    // Storage
    const st = getStorageInfo();
    const quotaApprox = 5 * 1024 * 1024; // 5MB typical localStorage
    const pct = Math.min(100, (st.total / quotaApprox) * 100);
    const b = st.breakdown;
    const segW = (v) => Math.max(0, (v / quotaApprox) * 100);
    const storageBar = '<div class="storage-bar">' +
      '<div class="storage-seg" style="width:' + segW(b.wallpaper) + '%;background:#4f8cff;"></div>' +
      '<div class="storage-seg" style="width:' + segW(b.notes) + '%;background:#ffcc00;"></div>' +
      '<div class="storage-seg" style="width:' + segW(b.apps) + '%;background:#34c759;"></div>' +
      '<div class="storage-seg" style="width:' + segW(b.ui) + '%;background:#af52de;"></div>' +
      '<div class="storage-seg" style="width:' + segW(b.other) + '%;background:#8e8e93;"></div>' +
    '</div>';

    return '<div class="settings-layout">' +
      '<aside class="settings-sidebar">' +
        '<div class="settings-side-title">Ajustes</div>' +
        '<button class="settings-nav-item active" data-settings-tab="wallpaper"><span class="settings-nav-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><path d="m21 15-4.8-4.8a1 1 0 0 0-1.4 0L5 20"/></svg></span><span>Fondo de pantalla</span></button>' +
        '<button class="settings-nav-item" data-settings-tab="appearance"><span class="settings-nav-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1l2.1-1.6-1.5-2.6-2.4 1a7 7 0 0 0-1.7-1l-.3-2.6h-3l-.3 2.6a7 7 0 0 0-1.7 1l-2.4-1-1.5 2.6L5.1 11a7 7 0 0 0 0 2l-2.1 1.6 1.5 2.6 2.4-1c.5.4 1.1.8 1.7 1l.3 2.6h3l.3-2.6c.6-.2 1.2-.6 1.7-1l2.4 1 1.5-2.6L18.9 13c.1-.3.1-.7.1-1Z"/></svg></span><span>Apariencia</span></button>' +
        '<button class="settings-nav-item" data-settings-tab="themes"><span class="settings-nav-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18h1.2a2.3 2.3 0 0 0 0-4.6H12a2 2 0 1 1 0-4h1.5A3.5 3.5 0 0 0 17 8.9 5.9 5.9 0 0 0 12 3Z"/><circle cx="7.5" cy="11.5" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="7.5" r="1" fill="currentColor" stroke="none"/><circle cx="14" cy="7" r="1" fill="currentColor" stroke="none"/></svg></span><span>Temas</span></button>' +
        '<button class="settings-nav-item" data-settings-tab="desktop"><span class="settings-nav-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg></span><span>Escritorio y Dock</span></button>' +
        '<button class="settings-nav-item" data-settings-tab="apps"><span class="settings-nav-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/></svg></span><span>Apps</span></button>' +
        '<button class="settings-nav-item" data-settings-tab="storage"><span class="settings-nav-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7.5C4 5.6 7.6 4 12 4s8 1.6 8 3.5S16.4 11 12 11 4 9.4 4 7.5Z"/><path d="M4 7.5V12c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5V7.5"/><path d="M4 12v4.5c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5V12"/></svg></span><span>Almacenamiento</span></button>' +
        '<button class="settings-nav-item" data-settings-tab="updates"><span class="settings-nav-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v10"/><path d="m8 9 4 4 4-4"/><path d="M5 17h14"/></svg></span><span>Actualización</span></button>' +
        '<button class="settings-nav-item" data-settings-tab="guide"><span class="settings-nav-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg></span><span>Guía para IA</span></button>' +
        '<button class="settings-nav-item" data-settings-tab="about"><span class="settings-nav-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/></svg></span><span>Sobre este Mac</span></button>' +
      '</aside>' +
      '<div class="settings-main">' +

        '<div data-settings-panel="wallpaper">' +
          '<h1 class="settings-heading">Fondo de pantalla</h1>' +
          '<p class="settings-sub">Elige un fondo para tu escritorio. El cambio se aplica al instante y se guarda automáticamente.</p>' +
          '<div class="settings-section-label">Fondos incluidos</div>' +
          '<div class="wallpaper-grid">' + cards + '</div>' +
          '<div class="settings-section-label" style="margin-top:22px;">Fondo personalizado (URL de imagen)</div>' +
          '<div class="wallpaper-custom">' +
            '<input class="wallpaper-input" id="customWallpaperInput" type="text" placeholder="https://ejemplo.com/mi-fondo.jpg" />' +
            '<button class="btn-primary" id="applyCustomWallpaper">Aplicar</button>' +
          '</div>' +
          '<p style="margin-top:10px;font-size:12px;color:rgba(255,255,255,0.42);">Tip: también puedes hacer clic derecho en el escritorio para cambiar el fondo.</p>' +
        '</div>' +

        '<div data-settings-panel="appearance" style="display:none;">' +
          '<h1 class="settings-heading">Apariencia</h1>' +
          '<p class="settings-sub">Estilo macOS (Liquid Glass): translucidez, desenfoque y controles claros.</p>' +
          '<div class="settings-group">' +
            '<div class="settings-row">' +
              '<div><div class="settings-row-label">Color de acento</div><div class="settings-row-desc">Se usa en selecciones y controles.</div></div>' +
              '<div class="accent-swatches" id="accentSwatches">' + accentSwatches + '</div>' +
            '</div>' +
            '<div class="settings-row">' +
              '<div><div class="settings-row-label">Transparencia reducida</div><div class="settings-row-desc">Hace los paneles más sólidos (sin blur).</div></div>' +
              '<button class="toggle' + (uiState.reduceTransparency ? ' on' : '') + '" data-toggle="reduceTransparency" aria-label="Transparencia reducida"></button>' +
            '</div>' +
            '<div class="settings-row">' +
              '<div><div class="settings-row-label">Brillo de pantalla</div><div class="settings-row-desc">Ajusta el brillo del escritorio.</div></div>' +
              '<input type="range" min="40" max="100" value="' + (uiState.brightness ?? 100) + '" class="cc-slider" style="width:180px;" data-ui-range="brightness" />' +
            '</div>' +
          '</div>' +
          '<div style="margin-top:18px;padding:16px;border-radius:14px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);">' +
            '<div style="font-size:13px;font-weight:600;color:#fff;margin-bottom:6px;">Liquid Glass</div>' +
            '<div style="font-size:13px;color:rgba(255,255,255,0.62);line-height:1.65;">La barra superior es transparente con difuminado radial. Dock y ventanas usan vidrio líquido con brillo suave y desenfoque.</div>' +
          '</div>' +
        '</div>' +

        '<div data-settings-panel="themes" style="display:none;">' +
          '<h1 class="settings-heading">Temas</h1>' +
          '<p class="settings-sub">Aplica un tema completo (fondo + color de acento) con un clic.</p>' +
          '<div class="wallpaper-grid">' + themeCards + '</div>' +
        '</div>' +

        '<div data-settings-panel="desktop" style="display:none;">' +
          '<h1 class="settings-heading">Escritorio y Dock</h1>' +
          '<p class="settings-sub">Configura el tamaño del dock y los iconos del escritorio.</p>' +
          '<div class="settings-group">' +
            '<div class="settings-row">' +
              '<div><div class="settings-row-label">Tamaño del Dock</div><div class="settings-row-desc">Ajusta el tamaño de la barra inferior.</div></div>' +
              '<div class="segmented">' + seg('dockSize','small','Pequeño') + seg('dockSize','normal','Normal') + seg('dockSize','large','Grande') + '</div>' +
            '</div>' +
            '<div class="settings-row">' +
              '<div><div class="settings-row-label">Tamaño de iconos</div><div class="settings-row-desc">Iconos del escritorio.</div></div>' +
              '<div class="segmented">' + seg('iconSize','small','Pequeño') + seg('iconSize','normal','Normal') + seg('iconSize','large','Grande') + '</div>' +
            '</div>' +
            '<div class="settings-row">' +
              '<div><div class="settings-row-label">Mostrar iconos del escritorio</div><div class="settings-row-desc">Oculta o muestra los iconos.</div></div>' +
              '<button class="toggle' + (uiState.showDesktopIcons ? ' on' : '') + '" data-toggle="showDesktopIcons" aria-label="Mostrar iconos"></button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div data-settings-panel="apps" style="display:none;">' +
          '<h1 class="settings-heading">Apps</h1>' +
          '<p class="settings-sub">Instala apps web en el escritorio. También puedes pedirle a una IA: <code style="color:#fff;">AIDesktop.installApp({name, url})</code>.</p>' +
          '<div class="app-list" id="installedAppsList">' + installedRows + '</div>' +
          '<div class="install-form">' +
            '<div style="font-size:14px;font-weight:700;color:#fff;">Instalar nueva app</div>' +
            '<div style="font-size:12px;color:rgba(255,255,255,0.55);margin-top:4px;">La app aparecerá en el escritorio, Launchpad y Dock.</div>' +
            '<div class="install-form-grid">' +
              '<div class="install-field"><label>Nombre</label><input id="installAppName" type="text" placeholder="Ej: ChatGPT" /></div>' +
              '<div class="install-field"><label>URL</label><input id="installAppUrl" type="text" placeholder="https://..." /></div>' +
            '</div>' +
            '<div class="install-form-actions">' +
              '<button class="btn-primary" id="installAppBtn">Instalar app</button>' +
              '<span style="font-size:12px;color:rgba(255,255,255,0.45);">Se guarda en este escritorio.</span>' +
            '</div>' +
            '<div class="install-msg" id="installAppMsg"></div>' +
          '</div>' +
        '</div>' +

        '<div data-settings-panel="storage" style="display:none;">' +
          '<h1 class="settings-heading">Almacenamiento</h1>' +
          '<p class="settings-sub">Uso local del escritorio (datos guardados en este navegador).</p>' +
          '<div style="padding:20px;border-radius:16px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);">' +
            '<div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;">' +
              '<div style="font-size:28px;font-weight:700;color:#fff;">' + fmtBytes(st.total) + '</div>' +
              '<div style="font-size:13px;color:rgba(255,255,255,0.55);">de ~5 MB usados (' + pct.toFixed(1) + '%)</div>' +
            '</div>' +
            storageBar +
            '<div class="storage-legend">' +
              '<div class="storage-legend-item"><span class="storage-dot" style="background:#4f8cff;"></span>Fondo (' + fmtBytes(b.wallpaper) + ')</div>' +
              '<div class="storage-legend-item"><span class="storage-dot" style="background:#ffcc00;"></span>Notas (' + fmtBytes(b.notes) + ')</div>' +
              '<div class="storage-legend-item"><span class="storage-dot" style="background:#34c759;"></span>Apps (' + fmtBytes(b.apps) + ')</div>' +
              '<div class="storage-legend-item"><span class="storage-dot" style="background:#af52de;"></span>Ajustes UI (' + fmtBytes(b.ui) + ')</div>' +
              '<div class="storage-legend-item"><span class="storage-dot" style="background:#8e8e93;"></span>Otros (' + fmtBytes(b.other) + ')</div>' +
            '</div>' +
            '<div class="storage-kv">' +
              '<div class="storage-k">Apps instaladas</div><div class="storage-v">' + st.installedCount + '</div>' +
              '<div class="storage-k">Claves guardadas</div><div class="storage-v">' + st.keys + '</div>' +
              '<div class="storage-k">Fondo actual</div><div class="storage-v">' + escapeHtml((store.get("aiDesktop.wallpaper", WALLPAPERS[0]).name) || 'Personalizado') + '</div>' +
            '</div>' +
            '<div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap;">' +
              '<button class="btn-secondary" id="refreshStorageBtn">Actualizar</button>' +
              '<button class="btn-danger" id="clearDesktopDataBtn">Borrar datos del escritorio</button>' +
            '</div>' +
            '<div class="install-msg" id="storageMsg" style="margin-top:10px;"></div>' +
          '</div>' +
        '</div>' +

        '<div data-settings-panel="updates" style="display:none;">' +
          '<h1 class="settings-heading">Actualización de software</h1>' +
          '<p class="settings-sub">Versión actual, novedades y registro de cambios del escritorio.</p>' +
          '<div style="padding:20px;border-radius:16px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);margin-bottom:16px;">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">' +
              '<div style="display:flex;align-items:center;gap:14px;">' +
                '<div style="width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,#5b8cff,#8b5cf6 55%,#22c1a1);display:flex;align-items:center;justify-content:center;">' +
                  '<svg viewBox="0 0 24 24" width="28" height="28" fill="#fff" aria-hidden="true"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C3.31 15.8 3.95 8.79 8.86 8.53c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.98-2.34 4.86zM12.03 8.3c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>' +
                '</div>' +
                '<div>' +
                  '<div style="font-size:18px;font-weight:700;color:#fff;">AI Desktop ' + DESKTOP_VERSION + '</div>' +
                  '<div style="font-size:13px;color:rgba(255,255,255,0.58);margin-top:3px;">Tu escritorio está actualizado.</div>' +
                '</div>' +
              '</div>' +
              '<div style="padding:7px 12px;border-radius:999px;background:rgba(52,199,89,0.16);color:#7ee787;font-size:12px;font-weight:600;border:1px solid rgba(52,199,89,0.2);">Al día</div>' +
            '</div>' +
          '</div>' +
          '<div class="settings-section-label">Novedades de esta versión</div>' +
          '<div style="padding:16px 18px;border-radius:14px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);margin-bottom:16px;">' +
            '<div style="font-size:14px;font-weight:700;color:#fff;margin-bottom:8px;">Versión ' + DESKTOP_VERSION + '</div>' +
            '<ul style="margin:0;padding-left:18px;color:rgba(255,255,255,0.78);font-size:13px;line-height:1.8;">' +
              '<li>Iconos de configuración estilo macOS (sin emojis).</li>' +
              '<li>Notas: crear, editar, eliminar y cambiar entre múltiples notas.</li>' +
              '<li>Mail funcional con conectores y mensajes locales.</li>' +
              '<li>Música reemplazada por Monitor de actividad (más útil para IA).</li>' +
              '<li>Nuevo apartado de Actualización con versión y novedades.</li>' +
            '</ul>' +
          '</div>' +
          '<div class="settings-section-label">Historial de actualizaciones</div>' +
          '<div id="updatesList" style="display:flex;flex-direction:column;gap:10px;">' + renderUpdatesList() + '</div>' +
        '</div>' +

        '<div data-settings-panel="guide" style="display:none;">' +
          '<h1 class="settings-heading">Guía para IA</h1>' +
          '<p class="settings-sub">Cómo usar el escritorio y qué hace cada cosa. Esta interfaz es solo visual (no cambia apps del sistema).</p>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;">' +
            '<div class="settings-group" style="padding:16px;"><div style="font-weight:700;color:#fff;margin-bottom:6px;">Dock</div><div style="font-size:12px;color:rgba(255,255,255,0.68);line-height:1.7;">Abre apps. Clic derecho: quitar del dock, desinstalar (apps instaladas), restaurar dock.</div></div>' +
            '<div class="settings-group" style="padding:16px;"><div style="font-weight:700;color:#fff;margin-bottom:6px;">Escritorio</div><div style="font-size:12px;color:rgba(255,255,255,0.68);line-height:1.7;">Clic derecho en vacío: cambiar fondo, nueva nota, instalar app, terminal. Clic derecho en icono: abrir/quitar.</div></div>' +
            '<div class="settings-group" style="padding:16px;"><div style="font-weight:700;color:#fff;margin-bottom:6px;">Notas</div><div style="font-size:12px;color:rgba(255,255,255,0.68);line-height:1.7;">Crear, editar y eliminar notas múltiples. Se guardan automáticamente.</div></div>' +
            '<div class="settings-group" style="padding:16px;"><div style="font-weight:700;color:#fff;margin-bottom:6px;">Mail</div><div style="font-size:12px;color:rgba(255,255,255,0.68);line-height:1.7;">Bandeja local para conectores y mensajes de la IA. Puedes agregar conectores y mensajes.</div></div>' +
            '<div class="settings-group" style="padding:16px;"><div style="font-weight:700;color:#fff;margin-bottom:6px;">Actividad</div><div style="font-size:12px;color:rgba(255,255,255,0.68);line-height:1.7;">Muestra ventanas abiertas, apps instaladas, notas y almacenamiento.</div></div>' +
            '<div class="settings-group" style="padding:16px;"><div style="font-weight:700;color:#fff;margin-bottom:6px;">Vista en vivo</div><div style="font-size:12px;color:rgba(255,255,255,0.68);line-height:1.7;">La IA puede pedir permiso para mostrar el proceso en tiempo real. Usa <code style="color:#fff;">AIDesktop.requestLiveView("motivo")</code>.</div></div>' +
          '</div>' +
          '<div style="margin-top:16px;padding:18px;border-radius:14px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);">' +
            '<div style="font-size:14px;font-weight:700;color:#fff;margin-bottom:10px;">Comandos rápidos (API)</div>' +
            '<pre style="margin:0;white-space:pre-wrap;font-size:12px;line-height:1.8;color:rgba(255,255,255,0.82);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">AIDesktop.requestLiveView("Voy a hacer X")\nAIDesktop.logAction("Paso actual...")\nAIDesktop.installApp({ name:"ChatGPT", url:"https://chatgpt.com" })\nAIDesktop.createNote("Texto")\nAIDesktop.setTheme("tahoe")\nAIDesktop.setWallpaper("https://...")\nAIDesktop.getState()</pre>' +
          '</div>' +
          '<div style="margin-top:14px;padding:16px;border-radius:14px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);">' +
            '<div style="font-size:14px;font-weight:700;color:#fff;margin-bottom:10px;">Terminal</div>' +
            '<div style="font-size:12px;color:rgba(255,255,255,0.72);line-height:1.8;">Comandos: <code style="color:#fff;">help</code>, <code style="color:#fff;">open &lt;app&gt;</code>, <code style="color:#fff;">apps</code>, <code style="color:#fff;">install &lt;nombre&gt; &lt;url&gt;</code>, <code style="color:#fff;">uninstall &lt;id&gt;</code>, <code style="color:#fff;">notes</code>, <code style="color:#fff;">note &lt;texto&gt;</code>, <code style="color:#fff;">theme &lt;nombre&gt;</code>, <code style="color:#fff;">wallpaper &lt;url&gt;</code>, <code style="color:#fff;">ls</code>, <code style="color:#fff;">pwd</code>, <code style="color:#fff;">date</code>, <code style="color:#fff;">clear</code>.</div>' +
          '</div>' +
        '</div>' +

        '<div data-settings-panel="about" style="display:none;">' +
          '<h1 class="settings-heading">Sobre este Mac</h1>' +
          '<p class="settings-sub">AI Desktop: un escritorio web ligero para asistentes con computadora propia.</p>' +
          '<div style="padding:20px;border-radius:16px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);max-width:560px;">' +
            '<div style="display:flex;align-items:center;gap:16px;margin-bottom:18px;">' +
              '<div style="width:64px;height:64px;border-radius:16px;background:linear-gradient(135deg,#5b8cff,#8b5cf6 55%,#22c1a1);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px rgba(0,0,0,0.25);">' +
                '<svg viewBox="0 0 24 24" width="34" height="34" fill="#fff" aria-hidden="true"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C3.31 15.8 3.95 8.79 8.86 8.53c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.98-2.34 4.86zM12.03 8.3c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>' +
              '</div>' +
              '<div><div style="font-size:20px;font-weight:700;color:#fff;">AI Desktop</div><div style="font-size:13px;color:rgba(255,255,255,0.58);">macOS Liquid Glass Edition</div></div>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:160px 1fr;gap:10px;font-size:13px;">' +
              '<div style="color:rgba(255,255,255,0.55);">Nombre</div><div style="color:#fff;">AI Desktop</div>' +
              '<div style="color:rgba(255,255,255,0.55);">Versión</div><div style="color:#fff;">' + DESKTOP_VERSION + '</div>' +
              '<div style="color:rgba(255,255,255,0.55);">Estilo</div><div style="color:#fff;">macOS 26/27 Liquid Glass</div>' +
              '<div style="color:rgba(255,255,255,0.55);">Plataforma</div><div style="color:#fff;">macOS / Linux (web)</div>' +
              '<div style="color:rgba(255,255,255,0.55);">Motor</div><div style="color:#fff;">HTML + CSS + JS (sin dependencias)</div>' +
              '<div style="color:rgba(255,255,255,0.55);">Apps instaladas</div><div style="color:#fff;">' + st.installedCount + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

      '</div>' +
    '</div>';
  }

  function hydrateSettings(winId) {
    const win = getWindowEl(winId);
    if (!win) return;
    win.addEventListener('click', (e) => {
      const card = e.target.closest('.wallpaper-card[data-wall-id]');
      if (card) {
        const wp = getWallpaperById(card.dataset.wallId);
        if (wp) applyWallpaper(wp, { animate: true });
        return;
      }
      const themeCard = e.target.closest('[data-theme]');
      if (themeCard) {
        const themes = {
          tahoe:    { accent:'#4f8cff', wallpaper:'aurora' },
          sunset:   { accent:'#ff9f0a', wallpaper:'sunset' },
          graphite: { accent:'#64d2ff', wallpaper:'graphite' },
          monterey: { accent:'#af52de', wallpaper:'monterey' },
          sonoma:   { accent:'#34c759', wallpaper:'sonoma' },
          midnight: { accent:'#7c8cff', wallpaper:'midnight' }
        };
        const t = themes[themeCard.dataset.theme];
        if (t) {
          uiState.accent = t.accent;
          saveUiState(); applyUiState();
          const wp = getWallpaperById(t.wallpaper);
          if (wp) applyWallpaper(wp, { animate: true });
          // refresh swatches visual if visible
          $$('.swatch', win).forEach(s => s.classList.toggle('active', s.dataset.accent === uiState.accent));
        }
        return;
      }
      const tab = e.target.closest('[data-settings-tab]');
      if (tab) { switchSettingsTab(tab.dataset.settingsTab); return; }
      const swatch = e.target.closest('[data-accent]');
      if (swatch) {
        uiState.accent = swatch.dataset.accent;
        saveUiState(); applyUiState();
        $$('.swatch', win).forEach(s => s.classList.toggle('active', s.dataset.accent === uiState.accent));
        return;
      }
      const segBtn = e.target.closest('[data-ui]');
      if (segBtn) {
        const key = segBtn.dataset.ui;
        uiState[key] = segBtn.dataset.val;
        saveUiState(); applyUiState();
        $$('[data-ui="' + key + '"]', win).forEach(s => s.classList.toggle('active', s.dataset.val === uiState[key]));
        return;
      }
      const toggle = e.target.closest('[data-toggle]');
      if (toggle) {
        const key = toggle.dataset.toggle;
        uiState[key] = !uiState[key];
        saveUiState(); applyUiState();
        toggle.classList.toggle('on', !!uiState[key]);
        return;
      }
      const uninstallBtn = e.target.closest('[data-uninstall-appid]');
      if (uninstallBtn) {
        const id = uninstallBtn.dataset.uninstallAppid;
        if (confirm('¿Desinstalar esta app del escritorio?')) {
          uninstallApp(id);
          refreshSettingsWindow(winId);
        }
        return;
      }
      const openBtn = e.target.closest('[data-open-appid]');
      if (openBtn) { openApp(openBtn.dataset.openAppid); return; }

      if (e.target.closest('#installAppBtn')) {
        const name = ($('#installAppName', win)?.value || '').trim();
        const url = ($('#installAppUrl', win)?.value || '').trim();
        const msg = $('#installAppMsg', win);
        if (!name) { if (msg) { msg.textContent = 'Escribe un nombre para la app.'; msg.className = 'install-msg error'; } return; }
        const res = installApp({ name, url });
        if (res.ok) {
          if (msg) { msg.textContent = res.already ? 'Esa app ya estaba instalada.' : 'App instalada correctamente.'; msg.className = 'install-msg'; }
          refreshSettingsWindow(winId);
          openApp(res.app.id);
        } else {
          if (msg) { msg.textContent = res.error || 'No se pudo instalar.'; msg.className = 'install-msg error'; }
        }
        return;
      }
      if (e.target.closest('#refreshStorageBtn')) { refreshSettingsWindow(winId); return; }
      if (e.target.closest('#clearDesktopDataBtn')) {
        if (confirm('Esto borrará notas, apps instaladas, fondo y ajustes guardados en este escritorio. ¿Continuar?')) {
          localStorage.removeItem('aiDesktop.wallpaper');
          localStorage.removeItem('aiDesktop.notes');
          localStorage.removeItem('aiDesktop.installedApps');
          localStorage.removeItem('aiDesktop.ui');
          // reset in-memory state
          uiState.accent = '#4f8cff'; uiState.dockSize = 'normal'; uiState.iconSize = 'normal';
          uiState.reduceTransparency = false; uiState.showDesktopIcons = true;
          uiState.wifi = true; uiState.bluetooth = true; uiState.focus = false; uiState.brightness = 100; uiState.volume = 70;
          // remove custom apps from registry
          for (const a of loadInstalledApps()) { delete APPS[a.id]; }
          // reset dock/apps lists (simple reload is cleanest)
          location.reload();
        }
        return;
      }
    });

    const applyBtn = $('#applyCustomWallpaper', win);
    const input = $('#customWallpaperInput', win);
    const applyCustom = () => {
      const url = (input.value || '').trim();
      if (!url) return;
      const wp = { id: 'custom_' + Date.now(), name: 'Personalizado', type: 'image', value: url };
      applyWallpaper(wp, { animate: true });
    };
    if (applyBtn) applyBtn.addEventListener('click', applyCustom);
    if (input) input.addEventListener('keydown', (e) => { if (e.key === 'Enter') applyCustom(); });

    const range = win.querySelector('[data-ui-range="brightness"]');
    if (range) range.addEventListener('input', () => {
      uiState.brightness = Number(range.value);
      saveUiState(); applyUiState(); syncControlCenter();
    });
  }

  function refreshSettingsWindow(winId) {
    const win = getWindowEl(winId);
    if (!win) return;
    // remember active tab
    const activeTab = win.querySelector('.settings-nav-item.active')?.dataset.settingsTab || 'wallpaper';
    const body = win.querySelector('.window-body');
    if (!body) return;
    body.innerHTML = renderSettings();
    hydrateSettings(winId);
    // restore tab
    switchSettingsTab(activeTab);
  }

  // Notes (multi-nota)
  function loadNotes() {
    let notes = store.get('aiDesktop.notesList', null);
    if (!Array.isArray(notes)) {
      const old = store.get('aiDesktop.notes', null);
      const initial = typeof old === 'string' && old.trim()
        ? old
        : 'Bienvenido a AI Desktop\n\nEste escritorio está hecho para que una IA tenga su propio espacio de trabajo.\n\n- Puedes cambiar el fondo de pantalla en Ajustes.\n- Los iconos del dock abren apps.\n- Tus notas se guardan automáticamente.';
      notes = [{ id: 'n_' + Date.now(), title: 'Bienvenido', content: initial, updatedAt: new Date().toISOString() }];
      store.set('aiDesktop.notesList', notes);
    }
    return notes;
  }
  function saveNotes(notes) { store.set('aiDesktop.notesList', notes); }
  function notesTitleFromContent(content) {
    const first = String(content || '').split('\n').find(l => l.trim()) || 'Nueva nota';
    return first.trim().slice(0, 40) || 'Nueva nota';
  }
  function createNewNote() {
    const notes = loadNotes();
    const note = { id: 'n_' + Date.now() + '_' + Math.random().toString(36).slice(2,6), title: 'Nueva nota', content: '', updatedAt: new Date().toISOString() };
    notes.unshift(note);
    saveNotes(notes);
    // refresh any open notes window
    let found = false;
    for (const [wid, st] of windows.entries()) {
      if (st.appId === 'notes') {
        const body = getWindowEl(wid)?.querySelector('.window-body');
        if (body) { body.innerHTML = renderNotes(wid); hydrateNotes(wid, note.id); found = true; }
      }
    }
    if (!found) { openApp('notes'); /* renderNotes reads from storage so new note will appear */ }
    return note;
  }
  function renderNotes(winId) {
    const notes = loadNotes();
    const active = notes[0] || null;
    const list = notes.map(n => {
      const isActive = active && n.id === active.id;
      const date = new Date(n.updatedAt || Date.now());
      const when = (date.getHours() % 12 || 12) + ':' + String(date.getMinutes()).padStart(2,'0');
      const preview = (n.content || '').replace(/\n/g,' ').trim().slice(0, 36) || 'Sin contenido adicional';
      return '<button class="note-list-item' + (isActive ? ' active' : '') + '" data-note-id="' + n.id + '">' +
        '<div class="note-list-title">' + escapeHtml(n.title || 'Nueva nota') + '</div>' +
        '<div class="note-list-preview"><span class="note-list-time">' + when + '</span> ' + escapeHtml(preview) + '</div>' +
      '</button>';
    }).join('');

    return '<div class="notes-app notes-app-v2">' +
      '<div class="notes-sidebar">' +
        '<div class="notes-sidebar-top">' +
          '<span class="notes-sidebar-title">Notas</span>' +
          '<button class="notes-new-btn" id="notesNew_' + winId + '" title="Nueva nota" aria-label="Nueva nota">' +
            '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="notes-list" id="notesList_' + winId + '">' + list + '</div>' +
      '</div>' +
      '<div class="notes-main">' +
        '<div class="notes-toolbar">' +
          '<div class="notes-toolbar-left"><span id="notesCurrentTitle_' + winId + '" style="font-size:12px;color:rgba(255,255,255,0.65);font-weight:600;">' + escapeHtml(active ? active.title : 'Nota') + '</span></div>' +
          '<div style="display:flex;align-items:center;gap:10px;">' +
            '<span style="font-size:11px;color:rgba(255,255,255,0.4);" id="notesStatus_' + winId + '">Guardado</span>' +
            '<button class="notes-delete-btn" id="notesDelete_' + winId + '" title="Eliminar nota" aria-label="Eliminar nota">' +
              '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M9 7V5h6v2M7 7l1 12h8l1-12"/></svg>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<textarea class="notes-area" id="notesArea_' + winId + '" placeholder="Escribe una nota...">' + escapeHtml(active ? active.content : '') + '</textarea>' +
      '</div>' +
    '</div>';
  }
  function hydrateNotes(winId, selectedId) {
    const win = getWindowEl(winId);
    const area = document.getElementById('notesArea_' + winId);
    const status = document.getElementById('notesStatus_' + winId);
    const listEl = document.getElementById('notesList_' + winId);
    const titleEl = document.getElementById('notesCurrentTitle_' + winId);
    if (!area || !win) return;
    let notes = loadNotes();
    let currentId = selectedId || (notes[0] && notes[0].id);
    if (!currentId && notes.length === 0) { createNewNote(); return; }

    function selectNote(id) {
      notes = loadNotes();
      const n = notes.find(x => x.id === id) || notes[0];
      if (!n) return;
      currentId = n.id;
      area.value = n.content || '';
      if (titleEl) titleEl.textContent = n.title || 'Nueva nota';
      $$('.note-list-item', win).forEach(el => el.classList.toggle('active', el.dataset.noteId === currentId));
    }

    function renderList() {
      notes = loadNotes();
      if (!listEl) return;
      listEl.innerHTML = notes.map(n => {
        const isActive = n.id === currentId;
        const date = new Date(n.updatedAt || Date.now());
        const when = (date.getHours() % 12 || 12) + ':' + String(date.getMinutes()).padStart(2,'0');
        const preview = (n.content || '').replace(/\n/g,' ').trim().slice(0, 36) || 'Sin contenido adicional';
        return '<button class="note-list-item' + (isActive ? ' active' : '') + '" data-note-id="' + n.id + '">' +
          '<div class="note-list-title">' + escapeHtml(n.title || 'Nueva nota') + '</div>' +
          '<div class="note-list-preview"><span class="note-list-time">' + when + '</span> ' + escapeHtml(preview) + '</div>' +
        '</button>';
      }).join('');
    }

    selectNote(currentId);

    let t = null;
    area.addEventListener('input', () => {
      if (status) status.textContent = 'Guardando...';
      clearTimeout(t);
      t = setTimeout(() => {
        notes = loadNotes();
        const n = notes.find(x => x.id === currentId);
        if (n) {
          n.content = area.value;
          n.title = notesTitleFromContent(n.content);
          n.updatedAt = new Date().toISOString();
          // move to top
          notes = [n, ...notes.filter(x => x.id !== n.id)];
          saveNotes(notes);
          if (titleEl) titleEl.textContent = n.title;
          renderList();
          // keep selection
          $$('.note-list-item', win).forEach(el => el.classList.toggle('active', el.dataset.noteId === currentId));
        }
        if (status) status.textContent = 'Guardado';
      }, 300);
    });

    win.addEventListener('click', (e) => {
      const item = e.target.closest('.note-list-item');
      if (item) { selectNote(item.dataset.noteId); return; }
      if (e.target.closest('#notesNew_' + winId)) {
        const note = { id: 'n_' + Date.now() + '_' + Math.random().toString(36).slice(2,6), title: 'Nueva nota', content: '', updatedAt: new Date().toISOString() };
        notes = loadNotes();
        notes.unshift(note);
        saveNotes(notes);
        currentId = note.id;
        renderList();
        selectNote(currentId);
        area.focus();
        return;
      }
      if (e.target.closest('#notesDelete_' + winId)) {
        notes = loadNotes();
        if (notes.length <= 1) {
          // clear content but keep one note
          const n = notes[0];
          n.content = ''; n.title = 'Nueva nota'; n.updatedAt = new Date().toISOString();
          saveNotes(notes);
          selectNote(n.id);
          renderList();
          return;
        }
        notes = notes.filter(n => n.id !== currentId);
        saveNotes(notes);
        currentId = notes[0].id;
        renderList();
        selectNote(currentId);
        return;
      }
    });
  }

  // Terminal (REAL - conectada al sistema via WebSocket/PTY)
  function renderTerminal(winId) {
    return '<div class="terminal-app terminal-real" id="termWrap_' + winId + '">' +
      '<div class="term-topbar">' +
        '<div class="term-topbar-left">' +
          '<span class="term-dot"></span>' +
          '<span style="font-size:12px;color:rgba(255,255,255,0.62);font-weight:600;">Terminal real</span>' +
        '</div>' +
        '<div style="display:flex;gap:8px;align-items:center;">' +
          '<span id="termStatus_' + winId + '" style="font-size:11px;color:rgba(255,255,255,0.45);">Conectando...</span>' +
          '<button class="btn-secondary" id="termReconnect_' + winId + '" style="height:26px;padding:0 10px;font-size:11px;">Reconectar</button>' +
        '</div>' +
      '</div>' +
      '<div class="term-xterm" id="term_' + winId + '"></div>' +
    '</div>';
  }

  function hydrateTerminal(winId) {
    const container = document.getElementById('term_' + winId);
    const status = document.getElementById('termStatus_' + winId);
    const reconnectBtn = document.getElementById('termReconnect_' + winId);
    const wrap = document.getElementById('termWrap_' + winId);
    if (!container) return;

    // Fallback if xterm not loaded
    if (typeof Terminal === 'undefined') {
      container.innerHTML = '<div style="padding:16px;color:#fff;font-family:ui-monospace,monospace;font-size:13px;">No se pudo cargar xterm.js. La terminal real requiere conexión al servidor local (server.py).</div>';
      if (status) status.textContent = 'Sin xterm';
      return;
    }

    const term = new Terminal({
      cursorBlink: true,
      fontSize: 13,
      lineHeight: 1.35,
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      theme: {
        background: '#111318',
        foreground: '#e6edf3',
        cursor: '#7ee787',
        selectionBackground: 'rgba(79,140,255,0.35)',
        black: '#484f58', red: '#ff7b72', green: '#7ee787', yellow: '#f2cc60', blue: '#79c0ff', magenta: '#d2a8ff', cyan: '#a5d6ff', white: '#e6edf3'
      }
    });
    const fitAddon = (typeof FitAddon !== 'undefined' && FitAddon.FitAddon) ? new FitAddon.FitAddon() : null;
    if (fitAddon) term.loadAddon(fitAddon);
    term.open(container);
    try { fitAddon && fitAddon.fit(); } catch {}

    let ws = null;
    let closedManually = false;

    function connect() {
      closedManually = false;
      if (status) status.textContent = 'Conectando...';
      const proto = location.protocol === 'https:' ? 'wss' : 'ws';
      const url = proto + '://' + location.host + '/ws/terminal';
      try {
        ws = new WebSocket(url);
      } catch (e) {
        if (status) status.textContent = 'Error';
        term.write('\r\n[Error conectando a terminal real]\r\n');
        return;
      }
      ws.onopen = () => {
        if (status) status.textContent = 'Conectada (real)';
        try { fitAddon && fitAddon.fit(); } catch {}
        sendResize();
        term.focus();
      };
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'output') term.write(msg.data || '');
        } catch {
          term.write(String(ev.data || ''));
        }
      };
      ws.onclose = () => {
        if (status) status.textContent = closedManually ? 'Desconectada' : 'Desconectada (reconecta)';
        if (!closedManually) term.write('\r\n[Terminal desconectada]\r\n');
      };
      ws.onerror = () => { if (status) status.textContent = 'Error de conexión'; };
    }

    function sendResize() {
      if (ws && ws.readyState === 1) {
        ws.send(JSON.stringify({ type: 'resize', cols: term.cols, rows: term.rows }));
      }
    }

    term.onData((data) => {
      if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'input', data }));
    });

    if (reconnectBtn) reconnectBtn.addEventListener('click', () => {
      try { closedManually = true; ws && ws.close(); } catch {}
      term.write('\r\n[Reconectando...]\r\n');
      connect();
    });

    // fit on resize
    const ro = new ResizeObserver(() => { try { fitAddon && fitAddon.fit(); sendResize(); } catch {} });
    ro.observe(container);
    window.addEventListener('resize', () => { try { fitAddon && fitAddon.fit(); sendResize(); } catch {} });

    // focus on click
    wrap && wrap.addEventListener('click', () => term.focus());

    connect();

    // cleanup hook
    const winEl = getWindowEl(winId);
    if (winEl) winEl._termCleanup = () => { try { closedManually = true; ws && ws.close(); } catch {} try { term.dispose(); } catch {} try { ro.disconnect(); } catch {} };
  }

  // Finder (REAL filesystem)
  let systemInfoCache = null;
  async function fetchSystemInfo() {
    try {
      const r = await fetch('/api/system');
      systemInfoCache = await r.json();
      return systemInfoCache;
    } catch {
      return systemInfoCache || { ok:false, user:'ai', home:'/home/ai', platform:'Linux', hostname:'ai-desktop' };
    }
  }
  async function fetchFiles(path) {
    try {
      const r = await fetch('/api/files?path=' + encodeURIComponent(path || ''));
      return await r.json();
    } catch (e) {
      return { ok:false, error:String(e), items:[], path: path || '' };
    }
  }

  function fileIcon(name, isDir) {
    if (isDir) return ICONS.folder;
    const ext = (name.split('.').pop() || '').toLowerCase();
    if (['png','jpg','jpeg','gif','webp','svg'].includes(ext)) return ICONS.photos;
    if (['txt','md','js','ts','py','json','html','css','sh'].includes(ext)) return ICONS.notes;
    return ICONS.hd;
  }

  function renderFinder() {
    return '<div class="finder-app" data-finder-path="">' +
      '<aside class="finder-sidebar">' +
        '<div class="finder-side-label">Favoritos</div>' +
        '<button class="finder-side-item active" data-finder-nav="~"><span class="finder-side-ico"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg></span><span>Inicio</span></button>' +
        '<button class="finder-side-item" data-finder-nav="~/Desktop"><span class="finder-side-ico"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg></span><span>Escritorio</span></button>' +
        '<button class="finder-side-item" data-finder-nav="~/Documents"><span class="finder-side-ico"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg></span><span>Documentos</span></button>' +
        '<button class="finder-side-item" data-finder-nav="~/Downloads"><span class="finder-side-ico"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M5 19h14"/></svg></span><span>Descargas</span></button>' +
        '<div class="finder-side-label">Ubicaciones</div>' +
        '<button class="finder-side-item" data-finder-nav="/"><span class="finder-side-ico"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7.5C4 5.6 7.6 4 12 4s8 1.6 8 3.5S16.4 11 12 11 4 9.4 4 7.5Z"/><path d="M4 7.5V12c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5V7.5"/></svg></span><span>Disco</span></button>' +
      '</aside>' +
      '<div class="finder-main">' +
        '<div class="finder-toolbar"><span id="finderTitle">Inicio</span><span class="finder-toolbar-path" id="finderPath">~</span></div>' +
        '<div class="finder-grid" id="finderGrid"><div style="padding:18px;color:rgba(255,255,255,0.6);font-size:13px;">Cargando archivos reales...</div></div>' +
      '</div>' +
    '</div>';
  }

  async function hydrateFinder(winId) {
    const win = getWindowEl(winId);
    if (!win) return;
    const grid = win.querySelector('#finderGrid');
    const pathEl = win.querySelector('#finderPath');
    const titleEl = win.querySelector('#finderTitle');
    let currentPath = systemInfoCache?.home || '';

    async function load(path, label) {
      if (grid) grid.innerHTML = '<div style="padding:18px;color:rgba(255,255,255,0.6);font-size:13px;">Cargando...</div>';
      const res = await fetchFiles(path);
      currentPath = res.path || path;
      if (pathEl) pathEl.textContent = res.path || path;
      if (titleEl) titleEl.textContent = label || (res.path ? res.path.split('/').filter(Boolean).pop() || 'Disco' : 'Inicio');
      if (!res.ok) {
        if (grid) grid.innerHTML = '<div style="padding:18px;color:#ff8a84;font-size:13px;">No se pudo leer: ' + escapeHtml(res.error || 'error') + '</div>';
        return;
      }
      const items = (res.items || []).filter(i => !i.hidden);
      if (!items.length) {
        if (grid) grid.innerHTML = '<div style="padding:18px;color:rgba(255,255,255,0.55);font-size:13px;">Carpeta vacía.</div>';
        return;
      }
      grid.innerHTML = items.map(item =>
        '<button class="finder-file" data-finder-open="' + escapeHtml(item.path) + '" data-finder-isdir="' + (item.isDir ? '1' : '0') + '">' +
          '<div class="finder-file-icon">' + fileIcon(item.name, item.isDir) + '</div>' +
          '<div class="finder-file-name">' + escapeHtml(item.name) + '</div>' +
        '</button>'
      ).join('');
    }

    win.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-finder-nav]');
      if (nav) {
        $$('.finder-side-item', win).forEach(x => x.classList.toggle('active', x === nav));
        const target = nav.dataset.finderNav;
        load(target === '~' ? (systemInfoCache?.home || '~') : target, nav.textContent.trim());
        return;
      }
      const file = e.target.closest('[data-finder-open]');
      if (file) {
        const p = file.dataset.finderOpen;
        const isDir = file.dataset.finderIsdir === '1';
        if (isDir) load(p);
        else openFileInWindow(p);
      }
    });

    if (!systemInfoCache) await fetchSystemInfo();
    await load(systemInfoCache?.home || '~', 'Inicio');
  }

  async function openFileInWindow(path) {
    const name = path.split('/').filter(Boolean).pop() || 'Archivo';
    const id = uid();
    const layer = $('#windowsLayer');
    const el = document.createElement('section');
    el.className = 'window opening';
    el.dataset.winId = id;
    el.dataset.appId = 'fileviewer';
    const x = 120 + (windows.size%6)*26, y = 50 + (windows.size%6)*26;
    el.style.left = x+'px'; el.style.top = y+'px'; el.style.width='760px'; el.style.height='520px'; el.style.zIndex = ++zCounter;
    el.innerHTML = '<div class="window-titlebar" data-drag-handle="1"><div class="traffic-lights"><button class="tl-btn tl-close" data-win-action="close" aria-label="Cerrar"><svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3 3 9" stroke="#4a0000" stroke-width="1.4" stroke-linecap="round"/></svg></button><button class="tl-btn tl-min" data-win-action="minimize" aria-label="Minimizar"><svg viewBox="0 0 12 12"><path d="M2.5 6h7" stroke="#5a3a00" stroke-width="1.4" stroke-linecap="round"/></svg></button><button class="tl-btn tl-max" data-win-action="maximize" aria-label="Maximizar"><svg viewBox="0 0 12 12"><path d="M3 4.5h4.5V9H3zM4.5 3H9v4.5" fill="none" stroke="#0a3a10" stroke-width="1.1"/></svg></button></div><div class="window-title">' + escapeHtml(name) + '</div></div>' +
      '<div class="window-body" style="padding:0;background:#111318;"><pre id="fileview_' + id + '" style="margin:0;padding:18px;color:#e6edf3;font-size:13px;line-height:1.7;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">Cargando...</pre></div>';
    layer.appendChild(el);
    windows.set(id, { id, appId:'fileviewer', minimized:false, maximized:false, prevRect:null });
    bindWindowEvents(el, id);
    setActiveWindow(id);
    renderDock();
    requestAnimationFrame(() => el.classList.remove('opening'));
    try {
      const r = await fetch('/api/read?path=' + encodeURIComponent(path));
      const data = await r.json();
      const pre = document.getElementById('fileview_' + id);
      if (pre) pre.textContent = data.ok ? data.content : ('Error: ' + (data.error || 'No se pudo leer'));
    } catch (e) {
      const pre = document.getElementById('fileview_' + id);
      if (pre) pre.textContent = 'Error: ' + e;
    }
  }

  // Browser
  function renderBrowser() {
    return '<div class="browser-app">' +
      '<div class="browser-toolbar">' +
        '<div class="browser-nav-btns">' +
          '<button class="browser-nav-btn" data-browser-back title="Atrás">‹</button>' +
          '<button class="browser-nav-btn" data-browser-forward title="Adelante">›</button>' +
          '<button class="browser-nav-btn" data-browser-home title="Inicio">⌂</button>' +
        '</div>' +
        '<input class="browser-url" id="browserUrl" type="text" placeholder="Busca o escribe una URL" />' +
        '<button class="browser-go" data-browser-go>Ir</button>' +
      '</div>' +
      '<div class="browser-frame-wrap">' +
        '<div class="browser-home" id="browserHome">' +
          '<h2>Safari</h2>' +
          '<p>Un navegador simple para tu escritorio. Escribe una URL arriba para navegar.</p>' +
          '<input class="browser-home-search" id="browserHomeSearch" type="text" placeholder="Buscar o escribir URL..." />' +
          '<div class="browser-suggestions">' +
            '<button class="browser-suggest" data-browser-link="https://es.wikipedia.org">Wikipedia</button>' +
            '<button class="browser-suggest" data-browser-link="https://www.google.com/webhp?igu=1">Google</button>' +
            '<button class="browser-suggest" data-browser-link="https://example.com">Example.com</button>' +
            '<button class="browser-suggest" data-browser-link="https://info.cern.ch">info.cern.ch</button>' +
          '</div>' +
          '<p style="font-size:11px;color:#9aa1ad;margin-top:8px;">Algunos sitios bloquean ser mostrados dentro de un iframe; en ese caso ábrelos en una pestaña nueva.</p>' +
        '</div>' +
        '<iframe class="browser-frame" id="browserFrame" src="about:blank" title="Navegador" style="display:none;"></iframe>' +
      '</div>' +
    '</div>';
  }
  function normalizeUrl(input) {
    let u = (input || '').trim();
    if (!u) return '';
    if (!/^https?:\/\//i.test(u)) {
      if (u.includes('.') && !u.includes(' ')) u = 'https://' + u;
      else u = 'https://www.google.com/search?q=' + encodeURIComponent(u);
    }
    return u;
  }

  function hydrateBrowser(winId) {
    const win = getWindowEl(winId);
    if (!win) return;
    const urlInput = $('#browserUrl', win);
    const homeSearch = $('#browserHomeSearch', win);
    const frame = $('#browserFrame', win);
    const home = $('#browserHome', win);
    function navigate(input) {
      const u = normalizeUrl(input);
      if (!u) return;
      urlInput.value = u;
      home.style.display = 'none';
      frame.style.display = 'block';
      frame.src = u;
    }

    win.addEventListener('click', (e) => {
      const link = e.target.closest('[data-browser-link]');
      if (link) { navigate(link.dataset.browserLink); return; }
      if (e.target.closest('[data-browser-go]')) { navigate(urlInput.value); return; }
      if (e.target.closest('[data-browser-home]')) {
        frame.src = 'about:blank';
        frame.style.display = 'none';
        home.style.display = 'flex';
        urlInput.value = '';
        return;
      }
    });
    urlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') navigate(urlInput.value); });
    homeSearch.addEventListener('keydown', (e) => { if (e.key === 'Enter') navigate(homeSearch.value); });
  }

  // Photos
  function renderPhotos() {
    const cards = WALLPAPERS.map(wp => {
      const active = (store.get('aiDesktop.wallpaper', WALLPAPERS[0]).id === wp.id) ? ' active' : '';
      return '<button class="photo-card' + active + '" data-wall-id="' + wp.id + '" style="' + wallpaperThumbStyle(wp) + '">' +
        '<span class="photo-card-label">' + escapeHtml(wp.name) + '</span>' +
      '</button>';
    }).join('');
    return '<div class="photos-app">' +
      '<div class="photos-header">' +
        '<h2>Fondos</h2>' +
        '<p>Haz clic en una imagen para usarla como fondo de pantalla.</p>' +
      '</div>' +
      '<div class="photos-grid">' + cards + '</div>' +
    '</div>';
  }
  function hydratePhotos(winId) {
    const win = getWindowEl(winId);
    if (!win) return;
    win.addEventListener('click', (e) => {
      const card = e.target.closest('.photo-card');
      if (!card) return;
      const wp = getWallpaperById(card.dataset.wallId);
      if (wp) applyWallpaper(wp, { animate: true });
    });
  }

  // About
  function renderAbout() {
    const sys = systemInfoCache || {};
    return '<div class="about-app">' +
      '<div class="about-logo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C3.31 15.8 3.95 8.79 8.86 8.53c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.98-2.34 4.86zM12.03 8.3c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg></div>' +
      '<h2>AI Desktop</h2>' +
      '<p class="about-ver">Versión ' + DESKTOP_VERSION + '</p>' +
      '<p class="about-desc">Interfaz de escritorio para IA. Conectada al sistema real de esta computadora.</p>' +
      '<div class="about-specs">' +
        '<div class="about-spec-k">Usuario</div><div class="about-spec-v">' + escapeHtml(sys.user || '—') + '</div>' +
        '<div class="about-spec-k">Host</div><div class="about-spec-v">' + escapeHtml(sys.hostname || '—') + '</div>' +
        '<div class="about-spec-k">Sistema</div><div class="about-spec-v">' + escapeHtml(sys.platform || '—') + '</div>' +
        '<div class="about-spec-k">Home</div><div class="about-spec-v">' + escapeHtml(sys.home || '—') + '</div>' +
        '<div class="about-spec-k">Shell</div><div class="about-spec-v">' + escapeHtml(sys.shell || '—') + '</div>' +
      '</div>' +
      '<div class="about-foot">AI Desktop UI</div>' +
    '</div>';
  }

  // Mail (funcional para IA / conectores)
  function loadMailState() {
    const def = {
      connectors: [
        { id: 'c_gmail', name: 'Gmail', type: 'Correo', status: 'disponible' },
        { id: 'c_calendar', name: 'Calendar', type: 'Calendario', status: 'disponible' }
      ],
      messages: [
        { id: 'm1', from: 'Sistema AI Desktop', subject: 'Bienvenido a Mail', body: 'Este buzón está listo para conectar conectores de tu IA.\n\nPuedes agregar conectores (Gmail, Slack, Calendar, etc.) y registrar mensajes o avisos aquí.', time: new Date().toISOString(), unread: true, starred: false, folder: 'inbox' }
      ],
      selectedFolder: 'inbox'
    };
    return store.get('aiDesktop.mail', def);
  }
  function saveMailState(s) { store.set('aiDesktop.mail', s); }

  function renderMail(winId) {
    const s = loadMailState();
    const folder = s.selectedFolder || 'inbox';
    const msgs = (s.messages || []).filter(m => (m.folder || 'inbox') === folder);
    const unread = (s.messages || []).filter(m => m.unread && (m.folder||'inbox')==='inbox').length;
    const folders = [
      { id:'inbox', name:'Bandeja de entrada', count: unread },
      { id:'starred', name:'Destacados', count: (s.messages||[]).filter(m=>m.starred).length },
      { id:'sent', name:'Enviados', count: (s.messages||[]).filter(m=>m.folder==='sent').length },
      { id:'drafts', name:'Borradores', count: (s.messages||[]).filter(m=>m.folder==='drafts').length },
    ];
    const folderHtml = folders.map(f =>
      '<button class="mail-nav-item' + (folder===f.id?' active':'') + '" data-mail-folder="' + f.id + '">' +
        '<span>' + escapeHtml(f.name) + '</span>' +
        (f.count ? '<span class="mail-count">' + f.count + '</span>' : '') +
      '</button>'
    ).join('');

    const connectors = (s.connectors||[]).map(c =>
      '<div class="mail-connector">' +
        '<span class="mail-connector-dot"></span>' +
        '<span class="mail-connector-name">' + escapeHtml(c.name) + '</span>' +
        '<span class="mail-connector-type">' + escapeHtml(c.type) + '</span>' +
      '</div>'
    ).join('');

    const list = msgs.length ? msgs.map(m =>
      '<button class="mail-item' + (m.unread?' unread':'') + '" data-mail-id="' + m.id + '">' +
        '<div class="mail-item-top"><span class="mail-from">' + escapeHtml(m.from) + '</span><span class="mail-time">' + fmtMailTime(m.time) + '</span></div>' +
        '<div class="mail-subject">' + escapeHtml(m.subject) + '</div>' +
        '<div class="mail-preview">' + escapeHtml((m.body||'').replace(/\n/g,' ').slice(0,80)) + '</div>' +
      '</button>'
    ).join('') : '<div class="mail-empty">No hay mensajes en esta bandeja.</div>';

    const active = msgs[0] || null;
    const detail = active ? (
      '<div class="mail-detail-head">' +
        '<div class="mail-detail-subject">' + escapeHtml(active.subject) + '</div>' +
        '<div class="mail-detail-meta">De: ' + escapeHtml(active.from) + ' · ' + fmtMailTime(active.time) + '</div>' +
      '</div>' +
      '<div class="mail-detail-body">' + escapeHtml(active.body || '').replace(/\n/g,'<br>') + '</div>' +
      '<div class="mail-detail-actions">' +
        '<button class="btn-secondary" id="mailMarkRead_' + winId + '" data-mail-read="' + active.id + '">Marcar leído</button>' +
        '<button class="btn-secondary" id="mailStar_' + winId + '" data-mail-star="' + active.id + '">' + (active.starred?'Quitar destacado':'Destacar') + '</button>' +
        '<button class="btn-danger" id="mailDelete_' + winId + '" data-mail-delete="' + active.id + '">Eliminar</button>' +
      '</div>'
    ) : '<div class="mail-empty" style="padding:30px;">Selecciona un mensaje.</div>';

    return '<div class="mail-app">' +
      '<div class="mail-sidebar">' +
        '<div class="mail-sidebar-top">' +
          '<div style="font-size:13px;font-weight:700;color:#fff;">Mail</div>' +
          '<button class="notes-new-btn" id="mailComposeBtn_' + winId + '" title="Nuevo mensaje" aria-label="Nuevo mensaje">' +
            '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="mail-nav">' + folderHtml + '</div>' +
        '<div class="mail-section-label">Conectores</div>' +
        '<div class="mail-connectors">' + connectors + '</div>' +
        '<div style="padding:10px;">' +
          '<button class="btn-secondary" id="mailAddConnector_' + winId + '" style="width:100%;">Agregar conector</button>' +
        '</div>' +
      '</div>' +
      '<div class="mail-list">' + list + '</div>' +
      '<div class="mail-detail" id="mailDetail_' + winId + '">' + detail + '</div>' +
    '</div>';
  }

  function fmtMailTime(iso) {
    try {
      const d = new Date(iso);
      const now = new Date();
      if (d.toDateString() === now.toDateString()) {
        return (d.getHours()%12||12) + ':' + String(d.getMinutes()).padStart(2,'0') + (d.getHours()>=12?' PM':' AM');
      }
      return d.getDate() + '/' + (d.getMonth()+1);
    } catch { return ''; }
  }

  function hydrateMail(winId) {
    const win = getWindowEl(winId);
    if (!win) return;
    function rerender(keepFolder) {
      const body = win.querySelector('.window-body');
      if (body) { body.innerHTML = renderMail(winId); hydrateMail(winId); }
    }
    win.addEventListener('click', (e) => {
      const folderBtn = e.target.closest('[data-mail-folder]');
      if (folderBtn) {
        const s = loadMailState(); s.selectedFolder = folderBtn.dataset.mailFolder; saveMailState(s); rerender(); return;
      }
      const msgBtn = e.target.closest('[data-mail-id]');
      if (msgBtn) {
        const s = loadMailState();
        const m = (s.messages||[]).find(x=>x.id===msgBtn.dataset.mailId);
        if (m) { m.unread = false; saveMailState(s); rerender(); // show selected
          const detail = win.querySelector('#mailDetail_' + winId);
          if (detail) {
            detail.innerHTML = '<div class="mail-detail-head">' +
              '<div class="mail-detail-subject">' + escapeHtml(m.subject) + '</div>' +
              '<div class="mail-detail-meta">De: ' + escapeHtml(m.from) + ' · ' + fmtMailTime(m.time) + '</div>' +
            '</div>' +
            '<div class="mail-detail-body">' + escapeHtml(m.body || '').replace(/\n/g,'<br>') + '</div>' +
            '<div class="mail-detail-actions">' +
              '<button class="btn-secondary" data-mail-read="' + m.id + '">Marcar leído</button>' +
              '<button class="btn-secondary" data-mail-star="' + m.id + '">' + (m.starred?'Quitar destacado':'Destacar') + '</button>' +
              '<button class="btn-danger" data-mail-delete="' + m.id + '">Eliminar</button>' +
            '</div>';
          }
        }
        return;
      }
      const readBtn = e.target.closest('[data-mail-read]');
      if (readBtn) { const s=loadMailState(); const m=s.messages.find(x=>x.id===readBtn.dataset.mailRead); if(m){m.unread=false; saveMailState(s); rerender();} return; }
      const starBtn = e.target.closest('[data-mail-star]');
      if (starBtn) { const s=loadMailState(); const m=s.messages.find(x=>x.id===starBtn.dataset.mailStar); if(m){m.starred=!m.starred; saveMailState(s); rerender();} return; }
      const delBtn = e.target.closest('[data-mail-delete]');
      if (delBtn) { const s=loadMailState(); s.messages=s.messages.filter(x=>x.id!==delBtn.dataset.mailDelete); saveMailState(s); rerender(); return; }

      if (e.target.closest('#mailComposeBtn_' + winId)) {
        const to = prompt('Para (nombre o correo):', 'equipo@aid.desktop');
        if (to === null) return;
        const subject = prompt('Asunto:', 'Nuevo mensaje');
        if (subject === null) return;
        const body = prompt('Mensaje:', '');
        if (body === null) return;
        const s = loadMailState();
        s.messages.unshift({ id:'m_'+Date.now(), from: to || 'Borrador', subject: subject || '(Sin asunto)', body: body || '', time: new Date().toISOString(), unread:false, starred:false, folder:'sent' });
        s.selectedFolder = 'sent';
        saveMailState(s); rerender(); return;
      }
      if (e.target.closest('#mailAddConnector_' + winId)) {
        const name = prompt('Nombre del conector (ej: Gmail, Slack, Notion):', 'Gmail');
        if (!name) return;
        const type = prompt('Tipo (Correo, Chat, Calendario, etc.):', 'Correo');
        const s = loadMailState();
        s.connectors = s.connectors || [];
        s.connectors.push({ id:'c_'+Date.now(), name: name.trim(), type: (type||'Conector').trim(), status:'conectado' });
        // add a system message
        s.messages.unshift({ id:'m_'+Date.now(), from:'Sistema', subject:'Conector agregado: ' + name.trim(), body:'El conector "' + name.trim() + '" fue agregado al escritorio. Ya puedes usarlo como fuente de mensajes y avisos.', time:new Date().toISOString(), unread:true, starred:false, folder:'inbox' });
        s.selectedFolder = 'inbox';
        saveMailState(s); rerender(); return;
      }
    });
  }

  // Actividad (monitor real del sistema)
  function renderActivity() {
    const notes = loadNotes().length;
    const apps = loadInstalledApps().length;
    const wins = windows.size;
    const st = getStorageInfo();
    const mem = (performance && performance.memory) ? Math.round(performance.memory.usedJSHeapSize / 1024 / 1024) + ' MB' : 'N/D';
    const sys = systemInfoCache;
    const diskUsed = sys?.disk ? fmtBytes(sys.disk.used) : '—';
    const diskTotal = sys?.disk ? fmtBytes(sys.disk.total) : '—';
    const diskFree = sys?.disk ? fmtBytes(sys.disk.free) : '—';
    return '<div style="height:100%;min-height:320px;padding:20px 22px;background:linear-gradient(180deg,rgba(76,217,100,0.08),transparent 40%);">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px;">' +
        '<div><h2 style="margin:0;font-size:22px;color:#fff;">Monitor de actividad</h2><p style="margin:0;margin-top:4px;font-size:13px;color:rgba(255,255,255,0.58);">Datos reales del sistema.</p></div>' +
        '<div style="width:46px;height:46px;">' + ICONS.activity + '</div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;">' +
        statCard('Usuario', sys?.user || '—', '#4f8cff') +
        statCard('Host', sys?.hostname || '—', '#64d2ff') +
        statCard('Sistema', sys?.platform || '—', '#34c759') +
        statCard('Disco usado', diskUsed + ' / ' + diskTotal, '#af52de') +
        statCard('Disco libre', diskFree, '#ff9f0a') +
        statCard('Ventanas abiertas', String(wins), '#7c8cff') +
        statCard('Apps instaladas', String(apps), '#34c759') +
        statCard('Notas', String(notes), '#ffcc00') +
        statCard('Versión escritorio', DESKTOP_VERSION, '#ff9f0a') +
      '</div>' +
      '<div style="margin-top:18px;padding:16px;border-radius:14px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);">' +
        '<div style="font-size:13px;font-weight:600;color:#fff;margin-bottom:10px;">Aplicaciones en ejecución</div>' +
        (wins ? Array.from(windows.values()).map(w => '<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:13px;"><span style="color:#fff;">' + escapeHtml(APPS[w.appId]?.name || w.appId) + '</span><span style="color:rgba(255,255,255,0.5);">Activa</span></div>').join('') : '<div style="font-size:13px;color:rgba(255,255,255,0.55);">No hay ventanas abiertas.</div>') +
      '</div>' +
    '</div>';
  }

  function statCard(label, value, color) {
    return '<div style="padding:16px;border-radius:14px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);">' +
      '<div style="font-size:12px;color:rgba(255,255,255,0.56);margin-bottom:8px;">' + escapeHtml(label) + '</div>' +
      '<div style="font-size:24px;font-weight:700;color:' + color + ';">' + escapeHtml(value) + '</div>' +
    '</div>';
  }

  // Trash
  function renderTrash() {
    return '<div style="height:100%;min-height:260px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;padding:30px;text-align:center;">' +
      '<div style="width:72px;height:72px;opacity:0.9;">' + ICONS.trash + '</div>' +
      '<h2 style="margin:6px 0 0;font-size:20px;color:#fff;">Papelera</h2>' +
      '<p style="margin:0;font-size:13px;color:rgba(255,255,255,0.6);">La papelera está vacía.</p>' +
    '</div>';
  }

  // ---------- Dock ----------
  const DEFAULT_DOCK_APPS = [
    { id: 'finder',    name: 'Finder' },
    { id: 'launchpad', name: 'Launchpad' },
    { id: 'safari',    name: 'Safari' },
    { id: 'notes',     name: 'Notas' },
    { id: 'photos',    name: 'Fotos' },
    { id: 'activity',  name: 'Actividad' },
    { id: 'mail',      name: 'Mail' },
    { id: 'terminal',  name: 'Terminal' },
    { id: 'settings',  name: 'Ajustes' },
    { sep: true },
    { id: 'trash',     name: 'Papelera' }
  ];
  let DOCK_APPS = loadDockApps();
  function loadDockApps() {
    const saved = store.get('aiDesktop.dock', null);
    if (Array.isArray(saved) && saved.length) return saved;
    return JSON.parse(JSON.stringify(DEFAULT_DOCK_APPS));
  }
  function saveDockApps() { store.set('aiDesktop.dock', DOCK_APPS); }
  function resetDockApps() { DOCK_APPS = JSON.parse(JSON.stringify(DEFAULT_DOCK_APPS)); saveDockApps(); renderDock(); }
  function removeFromDock(appId) {
    DOCK_APPS = DOCK_APPS.filter(d => d.id !== appId);
    saveDockApps(); renderDock();
  }
  function addToDock(appId) {
    const app = APPS[appId]; if (!app) return;
    if (DOCK_APPS.find(d => d.id === appId)) return;
    const sepIdx = DOCK_APPS.findIndex(d => d.sep);
    DOCK_APPS.splice(sepIdx >= 0 ? sepIdx : DOCK_APPS.length, 0, { id: appId, name: app.name });
    saveDockApps(); renderDock();
  }

  function isAppRunning(appId) {
    for (const st of windows.values()) {
      if (st.appId === appId) return true;
    }
    return false;
  }

  function renderDock() {
    const dock = $('#dock');
    if (!dock) return;
    dock.innerHTML = DOCK_APPS.map(item => {
      if (item.sep) return '<div class="dock-separator" aria-hidden="true"></div>';
      const running = isAppRunning(item.id);
      const icon = ICONS[item.id] || ICONS.finder;
      return '<button class="dock-item' + (running ? ' running' : '') + '" data-dock-app="' + item.id + '" aria-label="' + escapeHtml(item.name) + '">' +
        '<span class="dock-tooltip">' + escapeHtml(item.name) + '</span>' +
        '<span class="dock-icon">' + icon + '</span>' +
        '<span class="dock-indicator"></span>' +
      '</button>';
    }).join('');
  }

  function showDockContextMenu(x, y, appId) {
    closeDockContextMenu();
    const app = APPS[appId];
    if (!app) return;
    const menu = document.createElement('div');
    menu.className = 'dock-context-menu';
    menu.id = 'dockContextMenu';
    const inDock = !!DOCK_APPS.find(d => d.id === appId);
    const isSystem = ['finder','launchpad','safari','notes','photos','activity','mail','terminal','settings','trash'].includes(appId);
    menu.innerHTML =
      '<button class="ctx-item" data-dock-action="open">Abrir</button>' +
      (inDock ? '<button class="ctx-item" data-dock-action="remove">' + (isSystem ? 'Quitar del Dock' : 'Quitar del Dock') + '</button>' : '<button class="ctx-item" data-dock-action="add">Agregar al Dock</button>') +
      (APPS[appId]?.isCustom ? '<div class="ctx-sep"></div><button class="ctx-item" data-dock-action="uninstall">Desinstalar app</button>' : '') +
      '<div class="ctx-sep"></div><button class="ctx-item" data-dock-action="reset-dock">Restaurar Dock</button>';
    menu.style.left = Math.min(x, window.innerWidth - 240) + 'px';
    menu.style.bottom = '96px';
    menu.style.top = 'auto';
    document.getElementById('desktop').appendChild(menu);
    menu.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-dock-action]');
      if (!btn) return;
      const action = btn.dataset.dockAction;
      if (action === 'open') openApp(appId);
      if (action === 'remove') removeFromDock(appId);
      if (action === 'add') addToDock(appId);
      if (action === 'uninstall') { if (confirm('¿Desinstalar esta app?')) uninstallApp(appId); }
      if (action === 'reset-dock') resetDockApps();
      closeDockContextMenu();
    });
  }
  function closeDockContextMenu() {
    document.getElementById('dockContextMenu')?.remove();
  }

  function bindDock() {
    const dock = $('#dock');
    dock.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-dock-app]');
      if (!btn) return;
      const appId = btn.dataset.dockApp;
      const running = Array.from(windows.values()).find(w => w.appId === appId);
      if (running) {
        const el = getWindowEl(running.id);
        if (running.minimized) { restoreWindow(running.id); }
        else if (activeWindowId === running.id) { minimizeWindow(running.id); }
        else { setActiveWindow(running.id); }
      } else {
        openApp(appId);
      }
    });
    dock.addEventListener('contextmenu', (e) => {
      const btn = e.target.closest('[data-dock-app]');
      if (!btn) return;
      e.preventDefault();
      closeDockContextMenu();
      showDockContextMenu(e.clientX, e.clientY, btn.dataset.dockApp);
    });
    document.addEventListener('mousedown', (e) => {
      if (!e.target.closest('#dockContextMenu')) closeDockContextMenu();
    });
  }

  // ---------- Desktop Icons ----------
  const DESKTOP_ICONS = [
    { id: 'hd',       name: 'AI Disk',   icon: 'hd',     action: () => openApp('finder') },
    { id: 'safari',   name: 'Safari',    icon: 'safari', action: () => openApp('safari') },
    { id: 'notes',    name: 'Notas',     icon: 'notes',  action: () => openApp('notes') },
    { id: 'terminal', name: 'Terminal',  icon: 'terminal', action: () => openApp('terminal') },
    { id: 'settings', name: 'Ajustes',   icon: 'settings', action: () => openApp('settings') }
  ];

  function renderDesktopIcons() {
    const container = $('#desktopIcons');
    container.innerHTML = DESKTOP_ICONS.map(item =>
      '<button class="desktop-icon" data-desktop-icon="' + item.id + '" title="' + escapeHtml(item.name) + '">' +
        '<span class="icon-img">' + (ICONS[item.icon] || ICONS.folder) + '</span>' +
        '<span class="icon-label">' + escapeHtml(item.name) + '</span>' +
      '</button>'
    ).join('');
  }

  function removeDesktopIcon(id) {
    const idx = DESKTOP_ICONS.findIndex(d => d.id === id);
    if (idx >= 0) { DESKTOP_ICONS.splice(idx, 1); renderDesktopIcons(); }
  }

  function bindDesktopIcons() {
    const container = $('#desktopIcons');
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('.desktop-icon');
      if (!btn) return;
      $$('.desktop-icon', container).forEach(i => i.classList.toggle('selected', i === btn));
    });
    container.addEventListener('dblclick', (e) => {
      const btn = e.target.closest('.desktop-icon');
      if (!btn) return;
      const item = DESKTOP_ICONS.find(d => d.id === btn.dataset.desktopIcon);
      if (item && item.action) item.action();
    });
    container.addEventListener('contextmenu', (e) => {
      const btn = e.target.closest('.desktop-icon');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      closeDockContextMenu();
      const appId = btn.dataset.desktopIcon;
      showDesktopIconMenu(e.clientX, e.clientY, appId);
    });
    // On touch devices, single tap opens
    let lastTap = 0;
    container.addEventListener('touchend', (e) => {
      const btn = e.target.closest('.desktop-icon');
      if (!btn) return;
      const now = Date.now();
      if (now - lastTap < 350) {
        const item = DESKTOP_ICONS.find(d => d.id === btn.dataset.desktopIcon);
        if (item && item.action) item.action();
      }
      lastTap = now;
    });

    // click on empty desktop clears selection
    $('#desktopArea').addEventListener('mousedown', (e) => {
      if (e.target.closest('.desktop-icon') || e.target.closest('.window') || e.target.closest('.dock') || e.target.closest('.context-menu') || e.target.closest('.dock-context-menu')) return;
      $$('.desktop-icon').forEach(i => i.classList.remove('selected'));
      closeDesktopIconMenu();
    });
  }

  function showDesktopIconMenu(x, y, appId) {
    closeDesktopIconMenu();
    const app = APPS[appId];
    const menu = document.createElement('div');
    menu.className = 'dock-context-menu';
    menu.id = 'desktopIconMenu';
    const inDock = !!DOCK_APPS.find(d => d.id === appId);
    menu.innerHTML =
      '<button class="ctx-item" data-di-action="open">Abrir</button>' +
      (inDock ? '<button class="ctx-item" data-di-action="dock-remove">Quitar del Dock</button>' : '<button class="ctx-item" data-di-action="dock-add">Agregar al Dock</button>') +
      '<div class="ctx-sep"></div>' +
      '<button class="ctx-item" data-di-action="remove">Quitar del escritorio</button>';
    menu.style.left = Math.min(x, window.innerWidth - 240) + 'px';
    menu.style.top = Math.min(y, window.innerHeight - 200) + 'px';
    menu.style.bottom = 'auto';
    document.getElementById('desktop').appendChild(menu);
    menu.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-di-action]');
      if (!btn) return;
      const a = btn.dataset.diAction;
      if (a === 'open') openApp(appId);
      if (a === 'dock-remove') removeFromDock(appId);
      if (a === 'dock-add') addToDock(appId);
      if (a === 'remove') removeDesktopIcon(appId);
      closeDesktopIconMenu();
    });
  }
  function closeDesktopIconMenu() { document.getElementById('desktopIconMenu')?.remove(); }
  document.addEventListener('mousedown', (e) => { if (!e.target.closest('#desktopIconMenu')) closeDesktopIconMenu(); });

  // ---------- Clock ----------
  function updateClock() {
    const el = $('#menuClock');
    if (!el) return;
    const now = new Date();
    const days = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
    const months = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
    const day = days[now.getDay()];
    const d = now.getDate();
    const mon = months[now.getMonth()];
    let h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12; if (h === 0) h = 12;
    el.textContent = day + ' ' + d + ' ' + mon + '  ' + h + ':' + m + ' ' + ampm;
  }

  // ---------- Context Menu ----------
  function bindContextMenu() {
    const menu = $('#contextMenu');
    const desktop = $('#desktopArea');
    const appleMenu = $('#appleMenu');
    const appleBtn = $('#appleBtn');

    function hideMenu() { menu.classList.add('hidden'); }
    function hideApple() { appleMenu.classList.add('hidden'); }
    function hideCC() { const cc = $('#controlCenter'); if (cc) cc.classList.add('hidden'); }

    desktop.addEventListener('contextmenu', (e) => {
      if (e.target.closest('.window') || e.target.closest('.dock') || e.target.closest('.menubar')) return;
      e.preventDefault();
      hideApple();
      hideCC();
      menu.style.left = Math.min(e.clientX, window.innerWidth - 260) + 'px';
      menu.style.top = Math.min(e.clientY - 34, window.innerHeight - 260) + 'px';
      menu.classList.remove('hidden');
    });

    menu.addEventListener('click', (e) => {
      const item = e.target.closest('[data-action]');
      if (!item) return;
      handleAction(item.dataset.action);
      hideMenu();
    });

    appleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.add('hidden');
      appleMenu.classList.toggle('hidden');
    });
    appleMenu.addEventListener('click', (e) => {
      const item = e.target.closest('[data-action]');
      if (!item) return;
      handleAction(item.dataset.action);
      hideApple();
    });

    document.addEventListener('mousedown', (e) => {
      if (!e.target.closest('#contextMenu')) hideMenu();
      if (!e.target.closest('#appleMenu') && !e.target.closest('#appleBtn')) hideApple();
    });
    window.addEventListener('blur', () => { hideMenu(); hideApple(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { hideMenu(); hideApple(); hideCC(); closeSpotlight(); }
    });
  }

  function handleAction(action) {
    switch (action) {
      case 'change-wallpaper':
        openApp('settings');
        setTimeout(() => switchSettingsTab('wallpaper'), 60);
        break;
      case 'open-settings': openApp('settings'); break;
      case 'open-notes': openApp('notes'); break;
      case 'new-note': openApp('notes'); setTimeout(() => createNewNote(), 80); break;
      case 'open-terminal': openApp('terminal'); break;
      case 'about': openApp('about'); break;
      case 'open-updates': openApp('settings'); setTimeout(() => switchSettingsTab('updates'), 60); break;
      case 'open-launchpad': openApp('launchpad'); break;
      case 'sleep-screen': sleepScreen(); break;
      case 'install-app': openApp('settings'); setTimeout(() => switchSettingsTab('apps'), 60); break;
    }
  }

  function sleepScreen() {
    let s = document.getElementById('sleepOverlay');
    if (!s) {
      s = document.createElement('div');
      s.id = 'sleepOverlay';
      s.style.cssText = 'position:fixed;inset:0;background:#000;z-index:99999;opacity:0;transition:opacity 300ms ease;cursor:pointer;';
      s.addEventListener('click', () => { s.style.opacity = '0'; setTimeout(()=>s.style.display='none',300); });
      document.body.appendChild(s);
    }
    s.style.display = 'block';
    requestAnimationFrame(() => { s.style.opacity = '1'; });
  }

  // ---------- Spotlight ----------
  function openSpotlight() {
    const sp = $('#spotlight');
    const input = $('#spotlightInput');
    sp.classList.remove('hidden');
    input.value = '';
    renderSpotlightResults('');
    setTimeout(() => input.focus(), 30);
  }
  function closeSpotlight() {
    $('#spotlight').classList.add('hidden');
  }
  function renderSpotlightResults(query) {
    const q = (query || '').trim().toLowerCase();
    const items = [
      { name: 'Finder', desc: 'App', icon: ICONS.finder, action: () => openApp('finder') },
      { name: 'Safari', desc: 'App', icon: ICONS.safari, action: () => openApp('safari') },
      { name: 'Notas', desc: 'App', icon: ICONS.notes, action: () => openApp('notes') },
      { name: 'Terminal', desc: 'App', icon: ICONS.terminal, action: () => openApp('terminal') },
      { name: 'Ajustes', desc: 'App', icon: ICONS.settings, action: () => openApp('settings') },
      { name: 'Fotos', desc: 'App', icon: ICONS.photos, action: () => openApp('photos') },
      { name: 'Mail', desc: 'App', icon: ICONS.mail, action: () => openApp('mail') },
      { name: 'Actividad', desc: 'App', icon: ICONS.activity, action: () => openApp('activity') },
      { name: 'Cambiar fondo de pantalla', desc: 'Acción', icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="14" rx="2"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><path d="m21 15-4.8-4.8a1 1 0 0 0-1.4 0L5 20"/></svg>', action: () => handleAction('change-wallpaper') },
      { name: 'Sobre AI Desktop', desc: 'Acción', icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/></svg>', action: () => openApp('about') }
    ].filter(it => !q || it.name.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q));

    const container = $('#spotlightResults');
    if (!items.length) {
      container.innerHTML = '<div class="spotlight-empty">No se encontró nada para "' + escapeHtml(query) + '"</div>';
      return;
    }
    container.innerHTML = '<div class="spotlight-group-label">Mejores resultados</div>' +
      items.map((it, idx) =>
        '<button class="spotlight-item' + (idx === 0 ? ' active' : '') + '" data-spot-idx="' + idx + '">' +
          '<span class="spotlight-item-icon">' + (it.icon.startsWith('<svg') ? it.icon : '<span style="font-size:20px">' + it.icon + '</span>') + '</span>' +
          '<span class="spotlight-item-name">' + escapeHtml(it.name) + '</span>' +
          '<span class="spotlight-item-desc">' + escapeHtml(it.desc) + '</span>' +
        '</button>'
      ).join('');

    // bind clicks
    $$('.spotlight-item', container).forEach((btn, idx) => {
      btn.addEventListener('click', () => { items[idx].action(); closeSpotlight(); });
    });
  }

  function bindSpotlight() {
    const sp = $('#spotlight');
    const input = $('#spotlightInput');
    const btn = $('#spotlightBtn');
    btn.addEventListener('click', (e) => { e.stopPropagation(); openSpotlight(); });
    sp.addEventListener('mousedown', (e) => { if (e.target === sp) closeSpotlight(); });
    input.addEventListener('input', () => renderSpotlightResults(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeSpotlight(); return; }
      if (e.key === 'Enter') {
        const active = $('.spotlight-item.active', $('#spotlightResults'));
        if (active) active.click();
      }
    });
    // Cmd/Ctrl+K or Cmd/Ctrl+Space
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if ($('#spotlight').classList.contains('hidden')) openSpotlight(); else closeSpotlight();
      }
    });
  }



  // ---------- Boot ----------
  // ---------- Live View (vista en vivo para IA) ----------
  const liveState = { active: false, allowed: false, reason: '', log: [], channel: null, timer: null };

  function initLiveChannel() {
    try { liveState.channel = new BroadcastChannel('ai-desktop-live'); } catch { liveState.channel = null; }
  }
  function broadcastLiveState() {
    if (!liveState.channel) return;
    const payload = {
      type: 'state',
      version: DESKTOP_VERSION,
      time: new Date().toISOString(),
      reason: liveState.reason,
      active: liveState.active,
      windows: Array.from(windows.values()).map(w => ({ appId: w.appId, title: APPS[w.appId]?.name || w.appId, minimized: !!w.minimized })),
      activeApp: activeWindowId ? (APPS[windows.get(activeWindowId)?.appId]?.name || null) : null,
      log: liveState.log.slice(-20)
    };
    try { liveState.channel.postMessage(payload); } catch {}
  }

  function requestLiveView(reason) {
    liveState.reason = String(reason || 'La IA va a realizar una acción en el escritorio.');
    const modal = $('#livePermissionModal');
    const text = $('#livePermissionText');
    if (text) text.textContent = liveState.reason;
    if (modal) modal.classList.remove('hidden');
    return new Promise((resolve) => {
      const yes = $('#liveAllowBtn');
      const no = $('#liveDenyBtn');
      const cleanup = () => {
        yes.removeEventListener('click', onYes);
        no.removeEventListener('click', onNo);
        modal.classList.add('hidden');
      };
      const onYes = () => { cleanup(); startLiveView(liveState.reason); resolve(true); };
      const onNo = () => { cleanup(); logLiveAction('Usuario rechazó ver el proceso en vivo.'); resolve(false); };
      yes.addEventListener('click', onYes);
      no.addEventListener('click', onNo);
    });
  }

  function startLiveView(reason) {
    liveState.active = true;
    liveState.allowed = true;
    if (reason) liveState.reason = reason;
    $('#liveIndicator')?.classList.remove('hidden');
    $('#livePanel')?.classList.remove('hidden');
    logLiveAction('Vista en vivo iniciada. ' + (liveState.reason || ''));
    startLivePreview();
    broadcastLiveState();
  }
  function stopLiveView() {
    liveState.active = false;
    $('#liveIndicator')?.classList.add('hidden');
    $('#livePanel')?.classList.add('hidden');
    stopLivePreview();
    broadcastLiveState();
  }
  function logLiveAction(text) {
    const item = { time: new Date().toISOString(), text: String(text || '') };
    liveState.log.push(item);
    if (liveState.log.length > 100) liveState.log = liveState.log.slice(-100);
    renderLiveLog();
    broadcastLiveState();
  }
  function renderLiveLog() {
    const el = $('#liveLog');
    if (!el) return;
    el.innerHTML = liveState.log.slice().reverse().slice(0, 20).map(i => {
      const d = new Date(i.time);
      const t = (d.getHours()%12||12) + ':' + String(d.getMinutes()).padStart(2,'0') + ':' + String(d.getSeconds()).padStart(2,'0');
      return '<div class="live-log-item"><span class="time">' + t + '</span>' + escapeHtml(i.text) + '</div>';
    }).join('') || '<div class="live-log-item">Sin actividad todavía.</div>';
  }

  function startLivePreview() {
    stopLivePreview();
    updateLivePreview();
    liveState.timer = setInterval(updateLivePreview, 1500);
  }
  function stopLivePreview() { if (liveState.timer) { clearInterval(liveState.timer); liveState.timer = null; } }

  async function updateLivePreview() {
    if (!liveState.active) return;
    const screen = $('#livePreviewScreen');
    if (!screen) return;
    // Simple real-time state preview (lightweight, no external libs)
    const wins = Array.from(windows.values());
    const active = activeWindowId ? windows.get(activeWindowId) : null;
    const activeName = active ? (APPS[active.appId]?.name || active.appId) : 'Escritorio';
    const winList = wins.map(w => {
      const name = APPS[w.appId]?.name || w.appId;
      const isA = activeWindowId === w.id;
      return '<div style="padding:6px 8px;border-radius:8px;margin-bottom:6px;background:' + (isA?'rgba(79,140,255,0.28)':'rgba(255,255,255,0.06)') + ';border:1px solid ' + (isA?'rgba(79,140,255,0.35)':'rgba(255,255,255,0.06)') + ';font-size:10px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (w.minimized?'(min) ':'') + escapeHtml(name) + '</div>';
    }).join('');
    screen.innerHTML = '<div style="width:100%;height:100%;padding:10px;background:linear-gradient(135deg,#1a2540,#2a1f4a);display:flex;flex-direction:column;">' +
      '<div style="height:16px;border-radius:6px;background:rgba(255,255,255,0.14);margin-bottom:10px;display:flex;align-items:center;padding:0 6px;font-size:7px;color:rgba(255,255,255,0.8);justify-content:space-between;"><span>AI Desktop</span><span>' + escapeHtml(activeName) + '</span></div>' +
      '<div style="flex:1;display:flex;gap:8px;min-height:0;">' +
        '<div style="flex:1;border-radius:8px;background:rgba(0,0,0,0.18);border:1px solid rgba(255,255,255,0.08);padding:8px;overflow:hidden;">' +
          '<div style="font-size:8px;color:rgba(255,255,255,0.45);margin-bottom:6px;">VENTANAS</div>' +
          (winList || '<div style="font-size:10px;color:rgba(255,255,255,0.4);">Sin ventanas</div>') +
        '</div>' +
        '<div style="width:42%;border-radius:8px;background:rgba(0,0,0,0.18);border:1px solid rgba(255,255,255,0.08);padding:8px;">' +
          '<div style="font-size:8px;color:rgba(255,255,255,0.45);margin-bottom:6px;">ESTADO</div>' +
          '<div style="font-size:9px;color:rgba(255,255,255,0.8);line-height:1.7;">App: ' + escapeHtml(activeName) + '<br>Ventanas: ' + wins.length + '<br>En vivo: sí</div>' +
        '</div>' +
      '</div>' +
      '<div style="height:18px;margin-top:8px;border-radius:8px;background:rgba(255,255,255,0.12);display:flex;align-items:center;justify-content:center;gap:6px;">' +
        '<span style="width:10px;height:10px;border-radius:3px;background:#4f8cff;display:inline-block;"></span>' +
        '<span style="width:10px;height:10px;border-radius:3px;background:#7c8cff;display:inline-block;"></span>' +
        '<span style="width:10px;height:10px;border-radius:3px;background:#34c759;display:inline-block;"></span>' +
      '</div>' +
    '</div>';
    broadcastLiveState();
  }

  function bindLiveViewUI() {
    $('#liveIndicator')?.addEventListener('click', () => {
      const panel = $('#livePanel');
      if (panel) panel.classList.toggle('hidden');
    });
    $('#livePanelCloseBtn')?.addEventListener('click', () => stopLiveView());
    $('#livePanelCopyBtn')?.addEventListener('click', async () => {
      const url = location.origin + location.pathname + '#live';
      try { await navigator.clipboard.writeText(url); logLiveAction('Enlace de vista en vivo copiado.'); }
      catch { prompt('Copia este enlace:', url); }
    });
  }

  function handleLiveHash() {
    if (location.hash === '#live') {
      // Live viewer mode: show a simple read-only status page overlay
      document.body.insertAdjacentHTML('beforeend',
        '<div id="liveViewer" style="position:fixed;inset:0;z-index:999999;background:#0a0a10;color:#fff;font-family:Inter,system-ui,sans-serif;padding:24px;overflow:auto;">' +
          '<div style="max-width:900px;margin:0 auto;">' +
            '<div style="display:flex;align-items:center;gap:10px;margin-bottom:18px;"><span style="width:10px;height:10px;border-radius:50%;background:#ff453a;box-shadow:0 0 0 4px rgba(255,69,58,0.16);"></span><h1 style="margin:0;font-size:22px;">Vista en vivo del escritorio</h1></div>' +
            '<p style="color:rgba(255,255,255,0.65);margin-top:0;">Conectado al escritorio de la IA. Los cambios aparecen en tiempo real.</p>' +
            '<div id="liveViewerStatus" style="padding:18px;border-radius:14px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);">Esperando señal del escritorio...</div>' +
            '<div style="margin-top:16px;font-size:12px;color:rgba(255,255,255,0.45);">Abre el escritorio principal en otra pestaña para ver la actividad.</div>' +
          '</div>' +
        '</div>'
      );
      try {
        const ch = new BroadcastChannel('ai-desktop-live');
        ch.onmessage = (ev) => {
          const d = ev.data || {};
          if (d.type !== 'state') return;
          const el = document.getElementById('liveViewerStatus');
          if (!el) return;
          const wins = (d.windows||[]).map(w => '<li>' + escapeHtml(w.title) + (w.minimized?' (minimizada)':'') + '</li>').join('');
          const logs = (d.log||[]).slice().reverse().slice(0,10).map(i => '<div style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:13px;color:rgba(255,255,255,0.8);">' + escapeHtml(i.text) + '</div>').join('');
          el.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">' +
            '<div><div style="font-size:12px;color:rgba(255,255,255,0.5);margin-bottom:8px;">APP ACTIVA</div><div style="font-size:18px;font-weight:700;">' + escapeHtml(d.activeApp || 'Escritorio') + '</div>' +
            '<div style="font-size:12px;color:rgba(255,255,255,0.5);margin:14px 0 8px;">VENTANAS</div><ul style="margin:0;padding-left:18px;color:rgba(255,255,255,0.85);line-height:1.8;">' + (wins||'<li>Ninguna</li>') + '</ul></div>' +
            '<div><div style="font-size:12px;color:rgba(255,255,255,0.5);margin-bottom:8px;">ACTIVIDAD</div>' + (logs||'<div style="color:rgba(255,255,255,0.5);">Sin actividad</div>') + '</div>' +
          '</div>';
        };
      } catch {}
      return true;
    }
    return false;
  }

  // ---------- Menu bar dropdowns ----------
  function bindMenuBarMenus() {
    const menus = {
      archivo: [
        { label: 'Nueva nota', action: () => { openApp('notes'); setTimeout(()=>createNewNote(), 60); } },
        { label: 'Nueva ventana Terminal', action: () => openApp('terminal') },
        { label: 'Abrir Finder', action: () => openApp('finder') },
        { sep: true },
        { label: 'Cerrar ventana', kbd: '⌘W', action: () => { if (activeWindowId) closeWindow(activeWindowId); } }
      ],
      editar: [
        { label: 'Copiar', kbd: '⌘C', action: () => document.execCommand('copy') },
        { label: 'Pegar', kbd: '⌘V', action: () => document.execCommand('paste') },
        { label: 'Seleccionar todo', kbd: '⌘A', action: () => document.execCommand('selectAll') }
      ],
      ver: [
        { label: 'Launchpad', action: () => openApp('launchpad') },
        { label: 'Pantalla completa', action: () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); } },
        { sep: true },
        { label: 'Ajustes de apariencia', action: () => { openApp('settings'); setTimeout(()=>switchSettingsTab('appearance'),60); } }
      ],
      ir: [
        { label: 'Escritorio', action: () => { $$('.window').forEach(w=> { if(!w.classList.contains('minimized')) minimizeWindow(w.dataset.winId); }); } },
        { label: 'Finder', action: () => openApp('finder') },
        { label: 'Safari', action: () => openApp('safari') },
        { label: 'Notas', action: () => openApp('notes') },
        { label: 'Terminal', action: () => openApp('terminal') },
        { label: 'Ajustes', action: () => openApp('settings') }
      ],
      ventana: [
        { label: 'Minimizar', kbd: '⌘M', action: () => { if (activeWindowId) minimizeWindow(activeWindowId); } },
        { label: 'Zoom', action: () => { if (activeWindowId) maximizeWindow(activeWindowId); } },
        { sep: true },
        { label: 'Traer todo al frente', action: () => { $$('.window').forEach(w => w.classList.remove('minimized')); if (activeWindowId) setActiveWindow(activeWindowId); renderDock(); } }
      ],
      ayuda: [
        { label: 'Sobre AI Desktop', action: () => openApp('about') },
        { label: 'Abrir Ajustes', action: () => openApp('settings') },
        { sep: true },
        { label: 'Ayuda de Terminal', action: () => { openApp('terminal'); } }
      ]
    };

    let openMenu = null;
    let dd = null;
    function closeMenu() {
      if (dd) { dd.remove(); dd = null; }
      $$('.menu-item[data-menu]').forEach(b => b.classList.remove('active'));
      openMenu = null;
    }
    function openMenuFor(name, anchor) {
      closeMenu();
      const items = menus[name];
      if (!items) return;
      dd = document.createElement('div');
      dd.className = 'menu-dropdown';
      dd.innerHTML = items.map(it => it.sep
        ? '<div class="menu-dd-sep"></div>'
        : '<button class="menu-dd-item" data-menu-action="1"><span>' + escapeHtml(it.label) + '</span>' + (it.kbd ? '<span class="kbd">' + escapeHtml(it.kbd) + '</span>' : '') + '</button>'
      ).join('');
      const rect = anchor.getBoundingClientRect();
      dd.style.left = Math.max(8, rect.left) + 'px';
      document.getElementById('desktop').appendChild(dd);
      openMenu = name;
      anchor.classList.add('active');
      // wire actions
      const actionItems = items.filter(i => !i.sep);
      dd.querySelectorAll('[data-menu-action]').forEach((btn, idx) => {
        btn.addEventListener('click', () => { const it = actionItems[idx]; if (it && it.action) it.action(); closeMenu(); });
      });
    }

    $$('.menu-item[data-menu]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const name = btn.dataset.menu;
        if (openMenu === name) { closeMenu(); return; }
        openMenuFor(name, btn);
      });
    });
    document.addEventListener('mousedown', (e) => {
      if (!e.target.closest('.menu-dropdown') && !e.target.closest('.menu-item[data-menu]')) closeMenu();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  }

  function boot() {
    if (handleLiveHash()) return;
    loadWallpaper();
    registerInstalledApps();
    initLiveChannel();
    fetchSystemInfo().then(() => { /* refresh activity/finder if open */ });
    // restore installed apps desktop icons
    for (const app of loadInstalledApps()) { addDesktopIconForApp(app.id); }
    // clean stale dock entries
    DOCK_APPS = DOCK_APPS.filter(d => d.sep || APPS[d.id]);
    // add installed apps to dock only if dock not customized
    const dockCustomized = !!store.get('aiDesktop.dock', null);
    if (!dockCustomized) {
      for (const app of loadInstalledApps()) {
        if (app && app.id && !DOCK_APPS.find(d => d.id === app.id) && APPS[app.id]) {
          const sepIdx = DOCK_APPS.findIndex(d => d.sep);
          DOCK_APPS.splice(sepIdx >= 0 ? sepIdx : DOCK_APPS.length, 0, { id: app.id, name: app.name });
        }
      }
      saveDockApps();
    }
    renderDesktopIcons();
    renderDock();
    bindDock();
    bindDesktopIcons();
    bindContextMenu();
    bindSpotlight();
    bindControlCenter();
    bindMenuBarMenus();
    bindLiveViewUI();
    applyUiState();
    updateClock();
    setInterval(updateClock, 15000);

    // Open a welcoming Finder window on first load (nice first impression)
    setTimeout(() => { openApp('finder'); }, 250);
    setTimeout(() => { checkForUpdatesNotification(); }, 900);

    // API pública para que una IA controle el escritorio (crear, editar, modificar)
    window.AIDesktop = {
      version: DESKTOP_VERSION,
      // Apps
      installApp: (config) => installApp(config || {}),
      uninstallApp: (id) => uninstallApp(id),
      listApps: () => Object.values(APPS).map(a => ({ id: a.id, name: a.name, url: a.url || null, isCustom: !!a.isCustom })),
      openApp: (id) => openApp(id),
      closeApp: (id) => { for (const [wid, st] of Array.from(windows.entries())) { if (st.appId === id) closeWindow(wid); } return { ok: true }; },
      // Notas
      listNotes: () => loadNotes(),
      createNote: (content='') => {
        const note = { id: 'n_' + Date.now() + '_' + Math.random().toString(36).slice(2,6), title: notesTitleFromContent(content) || 'Nueva nota', content: String(content||''), updatedAt: new Date().toISOString() };
        const notes = loadNotes(); notes.unshift(note); saveNotes(notes);
        for (const [wid, st] of windows.entries()) { if (st.appId === 'notes') { const body = getWindowEl(wid)?.querySelector('.window-body'); if (body) { body.innerHTML = renderNotes(wid); hydrateNotes(wid, note.id); } } }
        return note;
      },
      updateNote: (id, content) => {
        const notes = loadNotes(); const n = notes.find(x=>x.id===id); if(!n) return {ok:false,error:'No encontrada'};
        n.content = String(content ?? ''); n.title = notesTitleFromContent(n.content); n.updatedAt = new Date().toISOString();
        saveNotes([n, ...notes.filter(x=>x.id!==id)]);
        for (const [wid, st] of windows.entries()) { if (st.appId === 'notes') { const body = getWindowEl(wid)?.querySelector('.window-body'); if (body) { body.innerHTML = renderNotes(wid); hydrateNotes(wid, n.id); } } }
        return { ok:true, note:n };
      },
      deleteNote: (id) => { const notes = loadNotes().filter(n=>n.id!==id); saveNotes(notes.length?notes:[{id:'n_'+Date.now(),title:'Nueva nota',content:'',updatedAt:new Date().toISOString()}]); return {ok:true}; },
      // Apariencia / sistema
      setWallpaper: (url) => { applyWallpaper({ id: 'custom_' + Date.now(), name: 'Personalizado', type: 'image', value: url }, { animate: true }); return {ok:true}; },
      setAccent: (color) => { uiState.accent = color; saveUiState(); applyUiState(); return {ok:true}; },
      setTheme: (name) => {
        const themes = { tahoe:{accent:'#4f8cff',wallpaper:'aurora'}, sunset:{accent:'#ff9f0a',wallpaper:'sunset'}, graphite:{accent:'#64d2ff',wallpaper:'graphite'}, monterey:{accent:'#af52de',wallpaper:'monterey'}, sonoma:{accent:'#34c759',wallpaper:'sonoma'}, midnight:{accent:'#7c8cff',wallpaper:'midnight'} };
        const t = themes[name]; if(!t) return {ok:false,error:'Tema no encontrado'};
        uiState.accent=t.accent; saveUiState(); applyUiState(); const wp=getWallpaperById(t.wallpaper); if(wp) applyWallpaper(wp,{animate:true}); return {ok:true};
      },
      getSettings: () => JSON.parse(JSON.stringify(uiState)),
      setSetting: (key, value) => { uiState[key] = value; saveUiState(); applyUiState(); return {ok:true}; },
      // Mail / conectores
      addConnector: (name, type='Conector') => {
        const s = loadMailState(); s.connectors=s.connectors||[]; const c={id:'c_'+Date.now(),name:String(name),type:String(type),status:'conectado'}; s.connectors.push(c);
        s.messages=s.messages||[]; s.messages.unshift({id:'m_'+Date.now(),from:'Sistema',subject:'Conector agregado: '+name,body:'El conector "'+name+'" fue agregado.',time:new Date().toISOString(),unread:true,starred:false,folder:'inbox'});
        saveMailState(s); return {ok:true, connector:c};
      },
      addMailMessage: ({from='Sistema',subject='(Sin asunto)',body='',folder='inbox'}={}) => {
        const s=loadMailState(); const m={id:'m_'+Date.now(),from,subject,body,time:new Date().toISOString(),unread:true,starred:false,folder}; s.messages.unshift(m); saveMailState(s); return {ok:true,message:m};
      },
      // Vista en vivo
      requestLiveView: (reason) => requestLiveView(reason),
      startLiveView: (reason) => { startLiveView(reason); return {ok:true}; },
      stopLiveView: () => { stopLiveView(); return {ok:true}; },
      logAction: (text) => { logLiveAction(text); return {ok:true}; },
      // Estado
      getState: () => ({
        version: DESKTOP_VERSION,
        windows: Array.from(windows.values()).map(w=>({id:w.id,appId:w.appId,minimized:w.minimized,maximized:w.maximized})),
        installedApps: getInstalledApps(),
        notesCount: loadNotes().length,
        settings: {...uiState}
      }),
      help() {
        return [
          'AIDesktop.requestLiveView("Voy a hacer X")  // pide permiso y muestra escritorio en vivo',
          'AIDesktop.logAction("texto") / startLiveView() / stopLiveView()',
          'AIDesktop.installApp({ name, url, color })',
          'AIDesktop.uninstallApp(id)',
          'AIDesktop.listApps() / openApp(id) / closeApp(id)',
          'AIDesktop.createNote("texto") / listNotes() / updateNote(id,"texto") / deleteNote(id)',
          'AIDesktop.setWallpaper(url) / setAccent("#hex") / setTheme("tahoe|sunset|graphite|monterey|sonoma|midnight")',
          'AIDesktop.getSettings() / setSetting(key,value)',
          'AIDesktop.addConnector(name,type) / addMailMessage({from,subject,body,folder})',
          'AIDesktop.getState()'
        ].join('\n');
      }
    };

    console.log('AI Desktop listo', window.AIDesktop.help());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
