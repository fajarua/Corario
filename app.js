"use strict";
/*
 * Corario para iPhone (y cualquier navegador). App web instalable que funciona sin internet.
 * Usa los mismos formatos que la app Android: código CORARIO1 para compartir y archivo .json de respaldo/base.
 * Creado por Fausto Rueda, Miembro IPUC (@fajarua).
 */
const VERSION_APP = "1.11.2";
/** Sube este número cuando cambie catalogo.json: los teléfonos actualizan las canciones del catálogo. */
const VERSION_CATALOGO = 1;
const AUTOR = { nombre: "Fausto Rueda", detalle: "Miembro IPUC Cabecera", contacto: "@fajarua", correo: "corarioabel@gmail.com", ciudad: "Bucaramanga-Colombia" };

// ---------- Constantes musicales ----------
const NOTAS = ["Do", "Do#", "Re", "Mib", "Mi", "Fa", "Fa#", "Sol", "Lab", "La", "Sib", "Si"];
const TONOS = [...NOTAS, ...NOTAS.map(n => n + " menor")];
const RITMOS = ["Rápido", "Moderado", "Lento"];
const EQUIVALENTES = { Reb: "Do#", "Re#": "Mib", Solb: "Fa#", "Sol#": "Lab", "La#": "Sib" };
const COLECCIONES = ["Todas", "Manantial", "Cristianas"];

function moverTono(tono, paso) {
  const menor = tono.endsWith(" menor");
  let base = tono.replace(/ menor$/, "").trim();
  base = EQUIVALENTES[base] || base;
  const i = NOTAS.indexOf(base);
  if (i < 0) return null;
  const nueva = NOTAS[((i + paso) % 12 + 12) % 12];
  return menor ? nueva + " menor" : nueva;
}
const ordenTono = t => { const i = TONOS.indexOf(t); return i < 0 ? 999 : i; };

// ---------- Apariencia (igual que en Android) ----------
const PALETAS = [
  { n: "Índigo", p: "#3D4A9C", c: "#DEE0FF", po: "#BAC3FF", co: "#24317F" },
  { n: "Vino", p: "#8C1D40", c: "#FFD9E0", po: "#FFB1C3", co: "#6E0F30" },
  { n: "Olivo", p: "#3B6A2E", c: "#BCF2A6", po: "#A1D58C", co: "#245118" },
  { n: "Cielo", p: "#006492", c: "#C9E6FF", po: "#8CCDFF", co: "#004B6F" },
  { n: "Dorado", p: "#7A5900", c: "#FFDF9E", po: "#F5BF48", co: "#5C4200" },
  { n: "Morado", p: "#6B4FA0", c: "#EBDDFF", po: "#D3BBFF", co: "#523787" },
  { n: "Carbón", p: "#4A5A66", c: "#D0E4F2", po: "#B4C9D6", co: "#34434E" },
];
const FONDOS = [
  { n: "Automático" }, { n: "Blanco", oscuro: false }, { n: "Sepia", color: "#F6ECD9", oscuro: false, texto: "#3B2F20" },
  { n: "Oscuro", oscuro: true }, { n: "Negro", color: "#000000", oscuro: true },
  { n: "Celeste", color: "#E3F1FB", oscuro: false, texto: "#14232E" }, { n: "Menta", color: "#E2F4EA", oscuro: false, texto: "#15281D" },
  { n: "Rosa", color: "#FBE8EE", oscuro: false, texto: "#2E1720" }, { n: "Lavanda", color: "#EDE7F8", oscuro: false, texto: "#221A30" },
  { n: "Durazno", color: "#FDEBDD", oscuro: false, texto: "#2E1E12" }, { n: "Gris perla", color: "#ECEEF0", oscuro: false, texto: "#1C1F22" },
  { n: "Azul noche", color: "#0E1A2E", oscuro: true, texto: "#E2E8F2" }, { n: "Verde bosque", color: "#0F2119", oscuro: true, texto: "#E0EDE5" },
  { n: "Vino", color: "#2A1118", oscuro: true, texto: "#F2E1E6" }, { n: "Café", color: "#241A13", oscuro: true, texto: "#F0E5DB" },
  { n: "Personalizado" },
];
const FONDO_PERSONALIZADO = 15;
const ESTILOS = [
  { n: "Clásico", f: "#000000", t: "#FFFFFF" }, { n: "Noche", f: "#0B1A3A", t: "#FFFFFF" }, { n: "Papel", f: "#FFFFFF", t: "#111111" },
  { n: "Bosque", f: "#0E3B2E", t: "#FFF5D6" }, { n: "Púrpura", f: "#2A1240", t: "#FFFFFF" }, { n: "Contraste", f: "#000000", t: "#FFE066" },
];
const FUENTES = [
  { n: "Normal", familia: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", peso: 500 },
  { n: "Clásica", familia: "Georgia, 'Times New Roman', serif", peso: 500 },
  { n: "Negrita", familia: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", peso: 700 },
];
const PREF_INICIAL = { fondo: 0, paleta: 0, proyeccion: 0, fuente: 0, cursiva: false, tamLetra: 18, tamProyeccion: 34, fondoMatiz: 210, fondoPersOscuro: false, bienvenida: false, metronomo: false };

// ---------- Íconos ----------
const P = {
  atras: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
  cerrar: "M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
  buscar: "M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
  mas: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
  arriba: "M7.41 15.41 12 10.83l4.59 4.58L18 14l-6-6-6 6z",
  mic: "M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z",
  palomita: "M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
  libro: "M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm0 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5z",
  izq: "M15.41 16.59 10.83 12l4.58-4.59L14 6l-6 6 6 6z",
  der: "M8.59 16.59 13.17 12 8.59 7.41 10 6l6 6-6 6z",
  bajar: "M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z",
  estrella: "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
  estrellaVacia: "M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z",
  persona: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
  editar: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
  compartir: "M16 5l-1.42 1.42-1.59-1.59V16h-1.98V4.83L9.42 6.42 8 5l4-4 4 4zm4 5v11c0 1.1-.9 2-2 2H6a2 2 0 0 1-2-2V10c0-1.11.89-2 2-2h3v2H6v11h12V10h-3V8h3a2 2 0 0 1 2 2z",
  menu: "M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z",
  descargar: "M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z",
  subirArchivo: "M5 20h14v-2H5v2zm0-10h4v6h6v-6h4l-7-7-7 7z",
  ayuda: "M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z",
  ajustes: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
  proyectar: "M10 8v8l5-4-5-4zm9-5H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z",
  play: "M8 5v14l11-7z",
  parar: "M6 6h12v12H6z",
  borrar: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
  agregarLista: "M14 10H3v2h11v-2zm0-4H3v2h11V6zm4 8v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zM3 16h7v-2H3v2z",
  check: "M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
  info: "M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z",
  nota: "M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z",
  chat: "M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z",
  copiar: "M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z",
  texto: "M14 17H4v2h10v-2zm6-8H4v2h16V9zM4 15h16v-2H4v2zM4 5v2h16V5H4z",
  lista: "M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18A3 3 0 0 0 16 14a3 3 0 1 0 3 3V8h3V6h-5z",
  qr: "M3 11h8V3H3v8zm2-6h4v4H5V5zM3 21h8v-8H3v8zm2-6h4v4H5v-4zM13 3v8h8V3h-8zm6 6h-4V5h4v4zM19 19h2v2h-2zM13 13h2v2h-2zM15 15h2v2h-2zM13 17h2v2h-2zM15 19h2v2h-2zM17 17h2v2h-2zM17 13h2v2h-2zM19 15h2v2h-2z",
  reloj: "M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z",
  cantada: "M16.53 11.06 15.47 10l-4.88 4.88-2.12-2.12-1.06 1.06L10.59 17l5.94-5.94zM19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z",
  ojoTachado: "M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.804 11.804 0 0 0 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78 3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z",
  ia: "M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z",
  agenda: "M17 10H7v2h10v-2zm2-7h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zm-5-5H7v2h7v-2z",
  pantalla: "M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 1.99-.9 1.99-2L23 5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z",
};
const ico = (n, cls = "") => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path d="${P[n]}"/></svg>`;

// ---------- Utilidades ----------
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const app = document.getElementById("app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const paraBuscar = s => (s || "").normalize("NFD").replace(/\p{Mn}/gu, "").toLowerCase().replace(/[^a-z0-9ñ]+/g, " ").replace(/\s+/g, " ").trim();
const listaTemas = c => (c.temas || "").split(",").map(t => t.trim()).filter(Boolean);
const estrofas = letra => (letra || "").split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
const esManantial = c => c.tipo === "Manantial" || c.numero != null;
const esMia = c => c.origen !== "catalogo";
const nuevoUuid = () => (crypto.randomUUID ? crypto.randomUUID() : "u-" + Date.now().toString(36) + Math.random().toString(36).slice(2));
const hoy = () => new Date().toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" });
const youtube = c => "https://www.youtube.com/results?search_query=" + encodeURIComponent([c.titulo, c.autor].filter(Boolean).join(" "));
const esIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const instalada = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

let tAviso;
function aviso(t) {
  const a = $("#aviso"); a.textContent = t; a.classList.remove("con-accion"); a.classList.add("ver");
  clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove("ver"), 2800);
}
/** Aviso con un botón (por ejemplo «Deshacer») que dura un poco más. */
function avisoConAccion(t, boton, accion) {
  const a = $("#aviso");
  a.innerHTML = `<span>${esc(t)}</span><button>${esc(boton)}</button>`;
  a.classList.add("ver", "con-accion");
  a.querySelector("button").onclick = () => { a.classList.remove("ver", "con-accion"); clearTimeout(tAviso); accion(); };
  clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove("ver", "con-accion"), 6000);
}

function hexARgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mezclar(a, b, t) {
  const x = hexARgb(a), y = hexARgb(b);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
function hsl(h, s, l) {
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return "#" + [f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join("");
}

// ---------- Almacenamiento ----------
const K = {
  canc: "corario-canciones", listas: "corario-listas", pref: "corario-pref", cat: "corario-catalogo", resp: "corario-ultimo-respaldo",
  hist: "corario-historial", primerUso: "corario-primer-uso", recordar: "corario-recordar-respaldo", nube: "corario-ultima-nube",
};
let canciones = [];
let listas = [];
let pref = { ...PREF_INICIAL };
const indice = new Map();

function leerJSON(k, def) { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } }
function guardarJSON(k, v) {
  try { localStorage.setItem(k, JSON.stringify(v)); }
  catch { aviso("⚠ No hay espacio para guardar. Haz un respaldo."); }
}
const guardarCanciones = () => guardarJSON(K.canc, canciones);
const guardarListas = () => {
  // El tono propio se olvida cuando la canción sale de la lista.
  // Lo mismo las partes que se cantan.
  for (const l of listas) for (const m of [l.tonos, l.partes]) for (const u of Object.keys(m || {})) if (!l.canciones.includes(u)) delete m[u];
  guardarJSON(K.listas, listas);
};
const guardarPref = () => guardarJSON(K.pref, pref);

// ---------- Historial de canciones cantadas (igual que en Android) ----------
// Para cada canción (uuid), las fechas "aaaa-mm-dd" en que se cantó. Se llena solo al proyectar,
// o al marcar una lista o una canción como cantada.
const MAX_FECHAS = 60, DIAS_OLVIDADA = 180;
let historial = {};
const guardarHistorial = () => guardarJSON(K.hist, historial);
const fechaIso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const hoyIso = () => fechaIso();
function diasDesde(iso) {
  const [a, m, d] = iso.split("-").map(Number), h = new Date();
  return Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - new Date(a, m - 1, d)) / 864e5);
}
function haceCuanto(iso) {
  const d = diasDesde(iso);
  return d <= 0 ? "hoy" : d === 1 ? "ayer" : d < 14 ? `hace ${d} días` : d < 60 ? `hace ${Math.floor(d / 7)} semanas`
    : d < 365 ? `hace ${Math.floor(d / 30)} meses` : "hace más de un año";
}
function fechaLarga(iso) {
  const [a, m, d] = iso.split("-").map(Number);
  const t = new Date(a, m - 1, d).toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const ultimaVez = u => (historial[u] || []).reduce((a, b) => (b > a ? b : a), "");
function resumenHistorial(u) {
  const f = historial[u] || []; if (!f.length) return null;
  return `Cantada ${f.length === 1 ? "1 vez" : f.length + " veces"} · la última ${haceCuanto(ultimaVez(u))}`;
}
function marcarCantadas(uuids) {
  const hoy = hoyIso(); let cambio = false;
  for (const u of uuids) {
    if (esNota(u)) continue;
    const f = historial[u] || [];
    if (!f.includes(hoy)) { historial[u] = [...f, hoy].sort().slice(-MAX_FECHAS); cambio = true; }
  }
  if (cambio) guardarHistorial();
}
function desmarcarHoy(u) {
  const f = (historial[u] || []).filter(x => x !== hoyIso());
  if (f.length) historial[u] = f; else delete historial[u];
  guardarHistorial();
}
function mezclarHistorial(otro) {
  if (!otro || typeof otro !== "object") return;
  for (const [u, f] of Object.entries(otro)) {
    if (Array.isArray(f)) historial[u] = [...new Set([...(historial[u] || []), ...f])].sort().slice(-MAX_FECHAS);
  }
  guardarHistorial();
}

// Se busca en título, número, autor y letra (igual que en Android). Los temas tienen su propio filtro.
function indexar(c) { indice.set(c.uuid, paraBuscar([c.titulo, c.numero, c.autor, c.etiqueta, c.letra].filter(v => v != null).join(" "))); }
const porUuid = u => canciones.find(c => c.uuid === u);

function desdeCatalogo(it) {
  return {
    uuid: "cat-" + it.id_original, titulo: it.titulo, numero: it.numero_himnario ?? null, autor: it.autor_o_referencia ?? null,
    etiqueta: it.etiqueta ?? null, tipo: it.tipo ?? null, tono: it.tono || "", ritmo: it.ritmo ?? null,
    temas: (it.temas || []).join(", "), letra: it.letra, link: it.link ?? null, acordes: it.acordes ?? null,
    origen: "catalogo", favorita: false, actualizado: 0,
  };
}
/** Acordes: un link a una página (se abre) o los acordes escritos (se muestran). Igual que en Android. */
const esLinkAcordes = s => /^(https?:\/\/|www\.)\S+$/i.test((s || "").trim());

async function actualizarCatalogo() {
  const cat = await (await fetch("catalogo.json")).json();
  const mapa = new Map(canciones.map(c => [c.uuid, c]));
  for (const it of cat) {
    const nueva = desdeCatalogo(it), existe = mapa.get(nueva.uuid);
    if (!existe) canciones.push(nueva);
    // Se reemplazan las del catálogo, también las que el usuario editó, excepto las «Inmodificables».
    // Las que trajo una base del grupo (más nuevas) no se devuelven a la versión del catálogo.
    else if (!existe.inmodificable && (existe.origen === "editada" || (existe.origen === "catalogo" && !(existe.actualizado > 0))))
      Object.assign(existe, nueva, { favorita: existe.favorita });
  }
  guardarCanciones();
  localStorage.setItem(K.cat, String(VERSION_CATALOGO));
}

// ---------- Tema visual ----------
function fondoElegido() {
  if (pref.fondo === 0) return null;
  if (pref.fondo === FONDO_PERSONALIZADO) {
    return pref.fondoPersOscuro
      ? { color: hsl(pref.fondoMatiz, .35, .12), oscuro: true, texto: hsl(pref.fondoMatiz, .25, .92) }
      : { color: hsl(pref.fondoMatiz, .55, .93), oscuro: false, texto: hsl(pref.fondoMatiz, .40, .12) };
  }
  return FONDOS[pref.fondo] || null;
}

function aplicarTema() {
  const p = PALETAS[pref.paleta] || PALETAS[0];
  const f = fondoElegido();
  const oscuro = f && f.oscuro !== undefined ? f.oscuro : matchMedia("(prefers-color-scheme: dark)").matches;
  const fondo = (f && f.color) || (oscuro ? mezclar("#121316", p.po, .04) : mezclar("#FFFFFF", p.p, .03));
  const texto = (f && f.texto) || (oscuro ? "#E4E1E9" : "#1B1B1F");
  const prim = oscuro ? p.po : p.p;
  const v = {
    "--primario": prim,
    "--sobre-primario": oscuro ? mezclar(p.po, "#000000", .75) : "#FFFFFF",
    "--contenedor": oscuro ? p.co : p.c,
    "--sobre-contenedor": oscuro ? mezclar(p.po, "#FFFFFF", .6) : mezclar(p.p, "#000000", .55),
    "--fondo": fondo, "--texto": texto,
    "--tenue": mezclar(texto, fondo, oscuro ? .25 : .3),
    "--sup1": mezclar(fondo, prim, oscuro ? .05 : .04),
    "--sup2": mezclar(fondo, prim, oscuro ? .09 : .08),
    "--sup3": mezclar(fondo, prim, oscuro ? .14 : .13),
    "--borde": mezclar(texto, fondo, .65),
    "--dorado": oscuro ? "#E6C15A" : "#9A6F00",
    "--peligro": oscuro ? "#FFB4AB" : "#B3261E",
    "--tam-letra": pref.tamLetra + "px",
  };
  for (const [k, val] of Object.entries(v)) document.documentElement.style.setProperty(k, val);
  document.documentElement.style.colorScheme = oscuro ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]').setAttribute("content", fondo);
}
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", aplicarTema);

// ---------- Filtros y búsqueda ----------
const FILTROS_INICIALES = { texto: "", coleccion: 0, favoritas: false, mias: false, tono: null, ritmo: null, tema: null, referencia: null, referenciaUuid: null, voz: false };
let F = { ...FILTROS_INICIALES };
const hayFiltro = () => JSON.stringify({ ...F, voz: false }) !== JSON.stringify(FILTROS_INICIALES);

// ---------- Canciones marcadas con el check (para el culto) ----------
// Suben al principio del listado en el orden en que se marcaron, y se ven seguidas en «Letras seguidas».
let marcas = (() => { try { return JSON.parse(localStorage.getItem("corario-marcadas") || "[]"); } catch { return []; } })();
const guardarMarcas = () => localStorage.setItem("corario-marcadas", JSON.stringify(marcas));
const cancionesMarcadas = () => marcas.map(porUuid).filter(Boolean);
function alternarMarca(u) { marcas = marcas.includes(u) ? marcas.filter(x => x !== u) : [...marcas, u]; guardarMarcas(); }
function moverMarca(u, dir) {
  const l = cancionesMarcadas().map(c => c.uuid), i = l.indexOf(u), j = i + dir;
  if (i < 0 || j < 0 || j >= l.length) return;
  [l[i], l[j]] = [l[j], l[i]]; marcas = l; guardarMarcas();
}

/** Semitonos de [de] a [a] (entre -5 y +6), o null si no se reconocen o uno es mayor y el otro menor. */
function distanciaTonos(de, a) {
  if (/ menor$/.test(de) !== / menor$/.test(a)) return null;
  const pos = t => { const b = t.replace(/ menor$/, "").trim(); return NOTAS.indexOf(EQUIVALENTES[b] || b); };
  const i = pos(de), j = pos(a); if (i < 0 || j < 0) return null;
  const d = ((j - i) % 12 + 12) % 12; return d > 6 ? d - 12 : d;
}
const pasaColeccion = (c, col) => col === 1 ? esManantial(c) : col === 2 ? !esManantial(c) : true;

/**
 * Achica la letra de la caja de acordes para que el renglón más largo quepa completo (igual que en Android).
 * Si aun con 10 px no cabe, los renglones siguen abajo en vez de quedar cortados.
 */
function ajustarAcordes(caja) {
  const estilo = getComputedStyle(caja);
  const ancho = caja.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
  // El tamaño lo deciden los renglones de acordes (hasta 60 caracteres); las frases largas siguen abajo.
  const largos = caja.textContent.replace(/\t/g, "    ").split("\n").map(l => l.trimEnd().length);
  const largo = Math.max(1, ...largos.filter(n => n <= 60), Math.min(60, Math.max(0, ...largos)));
  const prueba = document.createElement("span");   // mide cuánto ocupa un carácter con esta letra
  prueba.style.cssText = `font:100px ${estilo.fontFamily};position:absolute;visibility:hidden;white-space:pre`;
  prueba.textContent = "M".repeat(10); document.body.append(prueba);
  const porCaracter = prueba.getBoundingClientRect().width / 1000; prueba.remove();
  const ideal = ancho / (largo * porCaracter);
  const maximo = Math.max(12, pref.tamLetra * 0.8);
  caja.style.fontSize = Math.min(maximo, Math.max(12, ideal)) + "px";
  caja.classList.add("envolver");
}

/** ¿[texto] contiene [frase] empezando al inicio de una palabra? (Ambos ya normalizados.) */
const contieneFrase = (texto, frase) => texto.startsWith(frase) || texto.includes(" " + frase);

/** El verso de la letra donde empieza la frase buscada (aunque siga en el renglón siguiente). */
function verso(c, frase) {
  const lineas = c.letra.split("\n").map(s => s.trim()).filter(Boolean);
  const norm = lineas.map(paraBuscar);
  const i = norm.findIndex(l => contieneFrase(l, frase));
  if (i >= 0) return lineas[i];
  for (let j = 0; j < norm.length - 1; j++) if (contieneFrase(norm[j] + " " + norm[j + 1], frase)) return lineas[j];
  return null;
}

/** Listado principal: las marcadas arriba (si no se está escribiendo una búsqueda), sin importar tono ni filtros. */
function filtrar() {
  const r = filtrarCon(F);
  if (!marcas.length || F.texto.trim()) return r;
  const s = new Set(marcas);
  return [...cancionesMarcadas().map(c => ({ c, base: c.uuid === F.referenciaUuid })), ...r.filter(h => !s.has(h.c.uuid))];
}

/** Busca con unos filtros cualquiera (el listado principal o el armador de listas). */
/**
 * Búsqueda exacta (igual que en Android): lo escrito tiene que aparecer tal cual, en ese orden y empezando donde
 * empieza una palabra, en el título o en la letra (sin importar tildes, mayúsculas ni comas). La última palabra puede
 * ir a medias mientras se escribe. Un número solo busca ese número de himnario.
 */
function filtrarCon(F) {
  const frase = paraBuscar(F.texto);
  const num = /^\d+$/.test(F.texto.trim()) ? +F.texto.trim() : null;
  const conFiltros = canciones.filter(c =>
    pasaColeccion(c, F.coleccion) && (!F.favoritas || c.favorita) && (!F.mias || esMia(c)) &&
    (!F.tono || c.tono === F.tono) && (!F.ritmo || c.ritmo === F.ritmo) && (!F.tema || listaTemas(c).includes(F.tema)));
  let r = conFiltros.filter(c => !frase || (num !== null ? c.numero === num : contieneFrase(indice.get(c.uuid), frase)));
  if (!r.length && F.voz && frase && num === null) return aproximada(conFiltros, frase);
  r.sort(F.coleccion === 1 ? (a, b) => (a.numero ?? 1e9) - (b.numero ?? 1e9) : (a, b) => a.titulo.localeCompare(b.titulo, "es"));
  let res = r.map(c => ({ c }));
  if (frase && num === null) {
    // Orden: título que empieza así, título que lo contiene, y después la letra.
    res = r.map(c => {
      const t = paraBuscar(c.titulo);
      const p = t.startsWith(frase) ? 0 : contieneFrase(t, frase) ? 1 : 2;
      return { c, p, v: p < 2 ? null : verso(c, frase) };
    }).sort((a, b) => a.p - b.p);
  }
  // La canción base (mantenida oprimida) siempre de primera.
  if (F.referenciaUuid) {
    const base = porUuid(F.referenciaUuid);
    if (base) res = [{ c: base, base: true }, ...res.filter(h => h.c.uuid !== base.uuid)];
  }
  return res;
}

/**
 * Búsqueda por voz cuando no hubo coincidencia exacta (el teléfono pudo oír una palabra distinta):
 * las canciones que tienen la mayoría de las palabras dichas, las que más tienen primero.
 */
function aproximada(lista, frase) {
  const palabras = [...new Set(frase.split(" ").filter(p => p.length > 2))];
  if (!palabras.length) return [];
  const minimo = Math.max(1, Math.ceil(palabras.length * 0.6));
  return lista.map(c => ({ c, n: palabras.filter(p => contieneFrase(indice.get(c.uuid), p)).length }))
    .filter(x => x.n >= minimo).sort((a, b) => b.n - a.n).slice(0, 40)
    .map(({ c }) => ({ c, v: palabras.map(p => verso(c, p)).find(Boolean) || null }));
}

const filtrosMismoTono = (c, actual) =>
  ({ ...FILTROS_INICIALES, coleccion: actual.coleccion, tono: c.tono || null, ritmo: c.ritmo, referencia: c.titulo, referenciaUuid: c.uuid });

function mismoTonoRitmo(c) {
  F = filtrosMismoTono(c, F);
  try { navigator.vibrate?.(30); } catch { /* sin vibración */ }
  scrollCanciones = 0;
  pantallaCanciones();
}

/** Devuelve el siguiente tono (arriba o abajo) que tenga canciones con el mismo ritmo, o null. */
function siguienteTono(Fx, dir) {
  let tono = Fx.tono; if (!tono) return null;
  for (let i = 0; i < 11; i++) {
    tono = moverTono(tono, dir); if (!tono) return null;
    const t = tono;
    if (canciones.some(c => c.tono === t && (!Fx.ritmo || c.ritmo === Fx.ritmo) && pasaColeccion(c, Fx.coleccion))) return t;
  }
  return null;
}

function transponer(dir) {
  const t = siguienteTono(F, dir);
  if (!t) { aviso("No hay otro tono con canciones de este ritmo"); return; }
  F.tono = t; scrollCanciones = 0; pantallaCanciones();
}

// Qué pasa al tocar o mantener oprimida una canción del listado; cada pantalla lo define.
let alTocarCancion = u => ir("#/c/" + encodeURIComponent(u));
let alMantenerCancion = c => mismoTonoRitmo(c);

// ---------- Navegación ----------
let scrollCanciones = 0;
let rutaActual = "";
function ir(h) { location.hash = h; }
function atras(def = "#/") { if (history.length > 1 && rutaActual !== "") history.back(); else location.replace(def); }

function render() {
  const h = location.hash.slice(1) || "/";
  const [camino, consulta] = h.split("?");
  const partes = camino.split("/").filter(Boolean);
  if (rutaActual === "/" && camino !== "/") scrollCanciones = window.scrollY;
  const venia = rutaActual;
  rutaActual = camino;
  cerrarDialogo();
  terminarProyeccion();
  pararAcordes(); cuerdasListas.clear();
  const q = new URLSearchParams(consulta || "");
  const [a, b, c] = partes;
  const pestanas = $("#pestanas");
  pestanas.hidden = ["proyectar", "editar", "pantalla"].includes(a);
  const activa = !a || a === "c" ? "canciones" : a === "lista" || a === "historial" || a === "popurri" ? "listas" : a === "agenda" ? "canciones" : a;
  $$("#pestanas a").forEach(x => x.classList.toggle("activa", x.dataset.p === activa));
  switch (a) {
    case undefined: pantallaCanciones(venia !== "" && venia !== "/"); break;
    case "c": pantallaDetalle(decodeURIComponent(b), c || null); break;
    case "editar": pantallaEditar(decodeURIComponent(b)); break;
    case "listas": pantallaListas(); break;
    case "lista": if (c === "armar") pantallaArmador(b); else if (c === "letras") pantallaSeguidas(b); else pantallaLista(b); break;
    case "proyectar": pantallaProyectar(b, decodeURIComponent(c)); break;
    case "seguidas": pantallaSeguidas(); break;
    case "importar": pantallaImportar(q.get("d")); break;
    case "historial": pantallaHistorial(); break;
    case "popurri": pantallaPopurri(); break;
    case "agenda": pantallaAgenda(); break;
    case "pantalla": pantallaPublico(); break;
    case "respaldo": pantallaRespaldo(); break;
    case "ajustes": pantallaAjustes(); break;
    case "ayuda": pantallaAyuda(); break;
    case "acerca": pantallaAcerca(); break;
    default: location.replace("#/");
  }
  if (a !== undefined) window.scrollTo(0, 0);
}

// Delegación de clics: data-ir="#/ruta" navega; data-atras vuelve.
document.addEventListener("click", e => {
  const irA = e.target.closest("[data-ir]");
  if (irA) { e.preventDefault(); ir(irA.dataset.ir); return; }
  if (e.target.closest("[data-atras]")) { e.preventDefault(); atras(e.target.closest("[data-atras]").dataset.atras || "#/"); }
});

const barra = (titulo, izquierda = "", derecha = "") =>
  `<header class="barra">${izquierda}<h1>${titulo}</h1>${derecha}</header>`;
const botonAtras = (def = "#/") => `<button class="icono" data-atras="${def}" aria-label="Atrás">${ico("atras")}</button>`;

// ---------- Diálogos (hoja inferior) ----------
let alCerrarDialogo = null;
function abrirDialogo(html, alCerrar) {
  $("#hoja").innerHTML = html;
  $("#dialogo").hidden = false;
  alCerrarDialogo = alCerrar || null;
}
function cerrarDialogo() {
  if ($("#dialogo").hidden) return;
  $("#dialogo").hidden = true; $("#hoja").innerHTML = "";
  const f = alCerrarDialogo; alCerrarDialogo = null; if (f) f();
}
$("#dialogo").addEventListener("click", e => { if (e.target.id === "dialogo") cerrarDialogo(); });

function confirmar(titulo, texto, si = "Aceptar", peligro = false) {
  return new Promise(res => {
    let resuelto = false;
    abrirDialogo(`<h3>${esc(titulo)}</h3><p>${esc(texto)}</p>
      <div class="pie"><button class="boton borde" id="dNo">Cancelar</button>
      <button class="boton ${peligro ? "peligro" : ""}" id="dSi">${esc(si)}</button></div>`, () => { if (!resuelto) res(false); });
    $("#dNo").onclick = () => cerrarDialogo();
    $("#dSi").onclick = () => { resuelto = true; res(true); cerrarDialogo(); };
  });
}

function menu(titulo, opciones) {
  abrirDialogo(`${titulo ? `<h3>${esc(titulo)}</h3>` : ""}<div class="menu">${opciones.map((o, i) =>
    `<button data-i="${i}">${ico(o.icono)}<span>${esc(o.texto)}${o.nota ? `<small>${esc(o.nota)}</small>` : ""}</span></button>`).join("")}</div>`);
  $$("#hoja .menu button").forEach(b => b.onclick = () => { const o = opciones[+b.dataset.i]; cerrarDialogo(); o.accion(); });
}

// ---------- Compartir (mismo formato que Android) ----------
function b64url(bytes) {
  let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function codificar(paquete) {
  const flujo = new Blob([new TextEncoder().encode(JSON.stringify(paquete))]).stream().pipeThrough(new CompressionStream("deflate"));
  return "CORARIO1:" + b64url(new Uint8Array(await new Response(flujo).arrayBuffer()));
}
async function decodificar(texto) {
  const m = /(?:CORARIO1:|importar\?d=|[?&]d=)([A-Za-z0-9_-]+)/.exec(texto || "");
  if (!m) return null;
  try {
    let b = m[1].replace(/-/g, "+").replace(/_/g, "/"); b += "=".repeat((4 - b.length % 4) % 4);
    const bytes = Uint8Array.from(atob(b), ch => ch.charCodeAt(0));
    const flujo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"));
    const p = JSON.parse(await new Response(flujo).text());
    return Array.isArray(p.c) ? p : null;
  } catch { return null; }
}
const aCompartida = c => ({ t: c.titulo, n: c.numero, a: c.autor, e: c.etiqueta, y: c.tipo, o: c.tono || "", r: c.ritmo, m: c.temas || "", l: c.letra, k: c.link, u: c.uuid, h: c.acordes || undefined });

async function textoCancion(c, conCodigo = true) {
  const datos = [c.tono && "Tono: " + c.tono, c.ritmo && "Ritmo: " + c.ritmo, c.autor].filter(Boolean).join(" · ");
  // Con código no va el link visible: Facebook y WhatsApp mostrarían primero el video y esconderían la letra y el código.
  // El link viaja igual dentro del código.
  let t = ["🎵 " + c.titulo, datos, c.link && !conCodigo ? "▶ " + c.link : null].filter(Boolean).join("\n") + "\n\n" + c.letra.trim();
  if (conCodigo) t += "\n\n— Para agregarla a Corario, copia este mensaje y abre Importar en la app:\n" + await codificar({ v: 1, c: [aCompartida(c)] });
  return t;
}
// Indicaciones dentro de una lista: se guardan junto a las canciones como "nota:texto" (igual que en Android).
const PREFIJO_NOTA = "nota:";
const esNota = e => typeof e === "string" && e.startsWith(PREFIJO_NOTA);
const textoNota = e => { try { return decodeURIComponent(e.slice(PREFIJO_NOTA.length)); } catch { return e.slice(PREFIJO_NOTA.length); } };
const crearNota = t => PREFIJO_NOTA + encodeURIComponent(t.trim());
const cancionesDe = l => l.canciones.filter(e => !esNota(e)).map(porUuid).filter(Boolean);
const numCanciones = l => l.canciones.filter(e => !esNota(e)).length;

async function textoLista(l, cs, conCodigo = true) {
  let n = 0;
  const lineas = l.canciones.map(e => {
    if (esNota(e)) return "   📝 " + textoNota(e);
    const c = porUuid(e); if (!c) return null;
    const tono = tonoEn(l, c);
    const partes = nombrePartes(c, l.partes?.[c.uuid]);
    return `${++n}. ${c.titulo}${tono ? ` (${tono})` : ""}${partes ? " · " + partes.toLowerCase() : ""}`;
  }).filter(Boolean);
  let t = "📋 " + l.nombre + (l.fecha ? " — " + l.fecha : "") + "\n" + lineas.join("\n");
  if (conCodigo) t += "\n\n— Para importar la lista en Corario, copia este mensaje y abre Importar en la app:\n" + await codificar(paqueteLista(l, cs, false));
  else t += "\n" + cs.map((c, i) => `\n${i + 1}. ${c.titulo.toUpperCase()}\n${letraPartes(c.letra, l.partes?.[c.uuid]).trim()}`).join("\n");
  return t;
}
// ---------- Código QR (generado aquí mismo, sin internet; el mismo formato que lee Android) ----------
const URL_WEB = "https://fajarua.github.io/Corario/";
const enlaceWeb = codigo => URL_WEB + "#/importar?d=" + codigo.replace(/^CORARIO1:/, "");

/**
 * Lista con sus indicaciones en orden (campo i). compacto (para el QR): las canciones del catálogo, que todos tienen,
 * viajan solo con su nombre e identificador; las propias o editadas van completas. Igual que en Android.
 */
function paqueteLista(l, cs, compacto) {
  const presentes = new Set(cs.map(c => c.uuid));
  return {
    v: 1, lista: l.nombre, fecha: l.fecha,
    c: cs.map(c => compacto && c.origen === "catalogo" ? { t: c.titulo, o: c.tono || "", r: c.ritmo, l: "", u: c.uuid } : aCompartida(c)),
    i: l.canciones.filter(e => esNota(e) || presentes.has(e)),
    // Tono propio en esta lista. Las versiones anteriores no conocen este campo y lo ignoran.
    x: l.tonos && Object.keys(l.tonos).length ? l.tonos : undefined,
    // Partes que se cantan de algunas canciones (solo el coro, una estrofa…). También lo ignoran las versiones anteriores.
    p: l.partes && Object.keys(l.partes).length ? l.partes : undefined,
  };
}

const QR = (() => {
  // Tablas de la norma QR (versiones 1 a 40) para corrección L y M.
  const ECC = {
    L: [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    M: [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  };
  const BLOQUES = {
    L: [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
    M: [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  };
  const FORMATO = { L: 1, M: 0 };
  const MASCARAS = [
    (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0,
    (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0,
  ];
  const bit = (v, i) => ((v >>> i) & 1) !== 0;
  function modulosDatos(ver) {
    let r = (16 * ver + 128) * ver + 64;
    if (ver >= 2) { const n = Math.floor(ver / 7) + 2; r -= (25 * n - 10) * n - 55; if (ver >= 7) r -= 36; }
    return r;
  }
  const palabrasDatos = (ver, ecl) => Math.floor(modulosDatos(ver) / 8) - ECC[ecl][ver] * BLOQUES[ecl][ver];
  function mult(x, y) { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 0xFF; }
  function divisor(grado) {
    const r = new Array(grado).fill(0); r[grado - 1] = 1; let raiz = 1;
    for (let i = 0; i < grado; i++) {
      for (let j = 0; j < r.length; j++) { r[j] = mult(r[j], raiz); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
      raiz = mult(raiz, 0x02);
    }
    return r;
  }
  function residuo(datos, div) {
    const r = div.map(() => 0);
    for (const b of datos) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mult(c, f); }); }
    return r;
  }
  function alineacion(ver) {
    if (ver === 1) return [];
    const n = Math.floor(ver / 7) + 2, paso = Math.floor((ver * 8 + n * 3 + 5) / (n * 4 - 4)) * 2, r = [6];
    for (let p = ver * 4 + 10; r.length < n; p -= paso) r.splice(1, 0, p);
    return r;
  }

  /** Devuelve la matriz (filas de true/false) o null si el texto no cabe. */
  function crear(texto, ecl = "M") {
    const bytes = new TextEncoder().encode(texto);
    let ver = 1;
    for (; ver <= 40; ver++) if (4 + (ver < 10 ? 8 : 16) + bytes.length * 8 <= palabrasDatos(ver, ecl) * 8) break;
    if (ver > 40) return ecl === "M" ? crear(texto, "L") : null;
    const cap = palabrasDatos(ver, ecl) * 8, bits = [];
    const poner = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
    poner(4, 4); poner(bytes.length, ver < 10 ? 8 : 16); bytes.forEach(b => poner(b, 8));
    poner(0, Math.min(4, cap - bits.length)); poner(0, (8 - bits.length % 8) % 8);
    for (let p = 0xEC; bits.length < cap; p ^= 0xEC ^ 0x11) poner(p, 8);
    const datos = [];
    for (let i = 0; i < bits.length; i += 8) datos.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
    // Corrección de errores e intercalado de bloques.
    const nb = BLOQUES[ecl][ver], ne = ECC[ecl][ver], total = Math.floor(modulosDatos(ver) / 8);
    const cortos = nb - total % nb, largoCorto = Math.floor(total / nb), div = divisor(ne), bloques = [];
    for (let i = 0, k = 0; i < nb; i++) {
      const dat = datos.slice(k, k + largoCorto - ne + (i < cortos ? 0 : 1)); k += dat.length;
      const ecc = residuo(dat, div); if (i < cortos) dat.push(0);
      bloques.push(dat.concat(ecc));
    }
    const final = [];
    for (let i = 0; i < bloques[0].length; i++) bloques.forEach((b, j) => { if (i !== largoCorto - ne || j >= cortos) final.push(b[i]); });
    // Matriz con patrones fijos.
    const t = ver * 4 + 17;
    const m = Array.from({ length: t }, () => new Array(t).fill(false));
    const fija = Array.from({ length: t }, () => new Array(t).fill(false));
    const fijar = (x, y, v) => { m[y][x] = v; fija[y][x] = true; };
    for (let i = 0; i < t; i++) { fijar(6, i, i % 2 === 0); fijar(i, 6, i % 2 === 0); }
    const buscador = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < t && y >= 0 && y < t) fijar(x, y, d !== 2 && d !== 4);
      }
    };
    buscador(3, 3); buscador(t - 4, 3); buscador(3, t - 4);
    const al = alineacion(ver), na = al.length;
    for (let i = 0; i < na; i++) for (let j = 0; j < na; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) fijar(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    const formato = mascara => {
      const d = FORMATO[ecl] << 3 | mascara; let r = d;
      for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const b = (d << 10 | r) ^ 0x5412;
      for (let i = 0; i <= 5; i++) fijar(8, i, bit(b, i));
      fijar(8, 7, bit(b, 6)); fijar(8, 8, bit(b, 7)); fijar(7, 8, bit(b, 8));
      for (let i = 9; i < 15; i++) fijar(14 - i, 8, bit(b, i));
      for (let i = 0; i < 8; i++) fijar(t - 1 - i, 8, bit(b, i));
      for (let i = 8; i < 15; i++) fijar(8, t - 15 + i, bit(b, i));
      fijar(8, t - 8, true);
    };
    formato(0);
    if (ver >= 7) {
      let r = ver; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
      const b = ver << 12 | r;
      for (let i = 0; i < 18; i++) { const a = t - 11 + i % 3, c = Math.floor(i / 3); fijar(a, c, bit(b, i)); fijar(c, a, bit(b, i)); }
    }
    // Datos en zigzag.
    let k = 0;
    for (let der = t - 1; der >= 1; der -= 2) {
      if (der === 6) der = 5;
      for (let v = 0; v < t; v++) for (let j = 0; j < 2; j++) {
        const x = der - j, y = ((der + 1) & 2) === 0 ? t - 1 - v : v;
        if (!fija[y][x] && k < final.length * 8) { m[y][x] = bit(final[k >>> 3], 7 - (k & 7)); k++; }
      }
    }
    // Se elige la máscara que deja el código más fácil de leer.
    const aplicar = n => { for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) if (!fija[y][x] && MASCARAS[n](x, y)) m[y][x] = !m[y][x]; };
    const castigo = () => {
      let p = 0, oscuros = 0;
      for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) {
        if (m[y][x]) oscuros++;
        if (x < t - 1 && y < t - 1 && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
      }
      for (let a = 0; a < t; a++) {
        let fx = 1, fy = 1;
        for (let b = 1; b < t; b++) {
          if (m[a][b] === m[a][b - 1]) { fx++; if (fx === 5) p += 3; else if (fx > 5) p++; } else fx = 1;
          if (m[b][a] === m[b - 1][a]) { fy++; if (fy === 5) p += 3; else if (fy > 5) p++; } else fy = 1;
        }
      }
      return p + Math.floor(Math.abs(oscuros * 20 - t * t * 10) / (t * t)) * 10;
    };
    let mejor = 0, menor = Infinity;
    for (let n = 0; n < 8; n++) { aplicar(n); formato(n); const c = castigo(); if (c < menor) { menor = c; mejor = n; } aplicar(n); }
    aplicar(mejor); formato(mejor);
    return m;
  }

  /** SVG en blanco y negro con margen, listo para mostrar. */
  function svg(texto) {
    const m = crear(texto); if (!m) return null;
    const t = m.length, b = 4; let d = "";
    m.forEach((fila, y) => fila.forEach((v, x) => { if (v) d += `M${x + b} ${y + b}h1v1h-1z`; }));
    return `<svg class="qr" viewBox="0 0 ${t + 2 * b} ${t + 2 * b}" shape-rendering="crispEdges" role="img" aria-label="Código QR">
      <rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }
  return { crear, svg };
})();

// ---------- Compartir la app ----------
const URL_DESCARGA = "https://fajarua.github.io/Corario/descargar.html";
const MENSAJE_INVITACION = "Te comparto Corario Abel 🎵, la app de canciones para alabar: buscar, organizar, proyectar y compartir. " +
  "Gratis y sin anuncios, para Android y iPhone.\n\nDescárgala aquí: " + URL_DESCARGA;

/** Código QR para que la otra persona lo escanee con la cámara, o el enlace por WhatsApp, otra app o copiado. */
function dialogoCompartirApp() {
  abrirDialogo(`<h3>Compartir Corario Abel</h3>
    <p>¿La tiene a tu lado? Que apunte la cámara de su teléfono a este código:</p>
    <div class="caja-qr">${QR.svg(URL_DESCARGA)}</div>
    <p class="enlace-descarga">fajarua.github.io/Corario/descargar.html</p>
    <p>O envíale el enlace:</p>
    <div class="botones-compartir">
      <button class="boton" id="caWhats">${ico("chat")}Enviar por WhatsApp</button>
      <button class="boton tonal" id="caOtra">${ico("compartir")}Otra app</button>
      <button class="boton borde" id="caCopiar">${ico("copiar")}Copiar el enlace</button>
    </div>
    <div class="pie"><button class="boton borde" id="caCerrar">Cerrar</button></div>`);
  $("#caWhats").onclick = () => whatsapp(MENSAJE_INVITACION);
  $("#caOtra").onclick = () => compartirSistema(MENSAJE_INVITACION);
  $("#caCopiar").onclick = () => copiar(MENSAJE_INVITACION);
  $("#caCerrar").onclick = cerrarDialogo;
}

function dialogoQR(titulo, enlace) {
  const s = QR.svg(enlace);
  abrirDialogo(`<h3>${esc(titulo)}</h3>
    ${s ? `<div class="caja-qr">${s}</div>
      <p><b>iPhone:</b> ábrelo con la cámara del teléfono.<br><b>Android:</b> en Corario › Listas toca el ícono de QR (o Importar › Escanear QR).</p>`
      : `<p>Es demasiado contenido para un código QR. Usa Compartir › WhatsApp en su lugar.</p>`}
    <div class="pie"><button class="boton" id="qrOk">Cerrar</button></div>`);
  $("#qrOk").onclick = cerrarDialogo;
}

async function copiar(t, callado = false) {
  try { await navigator.clipboard.writeText(t); }
  catch {
    const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select();
    document.execCommand("copy"); a.remove();
  }
  if (!callado) aviso("Mensaje copiado");
}
async function compartirSistema(t) {
  if (navigator.share) { try { await navigator.share({ text: t }); } catch { /* cancelado */ } }
  else copiar(t);
}
const whatsapp = t => window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank");

/**
 * El mensaje (con su código) se prepara apenas se abre el menú. Así, al tocar una opción, se comparte en el mismo
 * toque: Safari del iPhone no deja abrir WhatsApp ni el menú de compartir si antes hubo que esperar a armar el código
 * (pasaba con las listas, que tienen varias canciones).
 */
function menuCompartir(titulo, obtener) {
  const listo = {};
  obtener(true).then(t => { listo.con = t; }).catch(() => {});
  obtener(false).then(t => { listo.sin = t; }).catch(() => {});
  const con = fn => async () => fn(listo.con ?? await obtener(true));
  const sin = fn => async () => fn(listo.sin ?? await obtener(false));
  menu(titulo, [
    { icono: "chat", texto: "Enviar por WhatsApp", nota: "Con el código para importarla en Corario", accion: con(whatsapp) },
    { icono: "compartir", texto: "Otra app", nota: "Mensajes, Telegram, correo, Facebook…", accion: con(compartirSistema) },
    { icono: "texto", texto: "Solo la letra, sin código", nota: "Ideal para grupos y redes sociales", accion: sin(compartirSistema) },
    { icono: "copiar", texto: "Copiar el mensaje", accion: con(copiar) },
  ]);
}

// ---------- Pantalla: Canciones ----------
function opcionesSelect(etiqueta, valor, opciones) {
  return `<option value="">${etiqueta}: todos</option>` + opciones.map(o => `<option ${o === valor ? "selected" : ""}>${esc(o)}</option>`).join("");
}

function bannerInstalar() {
  if (instalada() || !esIOS || localStorage.getItem("corario-sin-banner")) return "";
  return `<div class="instalar">${ico("compartir")}<div class="info"><b>Instala Corario:</b> toca el botón Compartir de Safari y elige «Agregar a pantalla de inicio».</div>
    <button class="icono" id="cerrarBanner" aria-label="Cerrar">${ico("cerrar")}</button></div>`;
}

function pantallaCanciones(restaurar = false) {
  alTocarCancion = u => ir("#/c/" + encodeURIComponent(u));
  alMantenerCancion = c => mismoTonoRitmo(c);
  const activo = F.referencia && F.tono;
  const tonos = [...new Set(canciones.map(c => c.tono).filter(Boolean))].sort((a, b) => ordenTono(a) - ordenTono(b));
  const temas = [...new Set(canciones.flatMap(listaTemas))].sort((a, b) => a.localeCompare(b, "es"));
  const chipSel = (id, etiqueta, valor, ops) =>
    `<label class="chip sel ${valor ? "on" : ""}"><span>${esc(valor || etiqueta)}</span>${ico("bajar")}<select id="${id}" aria-label="${etiqueta}">${opcionesSelect(etiqueta, valor, ops)}</select></label>`;
  app.innerHTML = barra("Corario Abel", "",
    `<button class="icono" data-ir="#/agenda" aria-label="Agenda">${ico("agenda")}</button>
     <button class="icono" data-ir="#/importar" aria-label="Importar canciones">${ico("descargar")}</button>
     <button class="icono" data-ir="#/ayuda" aria-label="Ayuda">${ico("ayuda")}</button>
     <button class="icono" data-ir="#/ajustes" aria-label="Ajustes">${ico("ajustes")}</button>`) +
    `<main class="pagina">
      ${bannerInstalar()}
      <div class="tonos ${activo ? "activo" : ""}">
        <button class="flecha" id="tonoMenos" ${activo ? "" : "disabled"} aria-label="Bajar un tono">${ico("izq")}</button>
        <div class="centro">${activo
          ? `<b>${esc([F.tono, F.ritmo].filter(Boolean).join(" · "))}</b><small>a partir de «${esc(F.referencia)}»</small>`
          : `<span class="ayudita">Mantén oprimida una canción para ver las de su mismo tono y ritmo</span>`}</div>
        ${activo ? `<button class="mini" id="quitarTono" aria-label="Quitar tono y ritmo">${ico("cerrar")}</button>` : ""}
        <button class="flecha" id="tonoMas" ${activo ? "" : "disabled"} aria-label="Subir un tono">${ico("der")}</button>
      </div>
      <div class="caja buscador">${ico("buscar")}
        <input id="q" type="search" placeholder="Título, número o una frase de la letra" value="${esc(F.texto)}" autocomplete="off" enterkeyhint="search">
        <button class="mini" id="borrarQ" ${F.texto ? "" : "hidden"} aria-label="Borrar búsqueda">${ico("cerrar")}</button>
        ${VOZ ? `<button class="mini microfono" id="voz" aria-label="Buscar por voz">${ico("mic")}</button>` : ""}
      </div>
      <div class="caja segmentos">${COLECCIONES.map((n, i) => `<button data-col="${i}" class="${F.coleccion === i ? "on" : ""}">${n}</button>`).join("")}</div>
      <div class="caja fila">
        <button class="chip ${F.favoritas ? "on" : ""}" id="fFav">${ico("estrella")}<span>Favoritas</span></button>
        <button class="chip ${F.mias ? "on" : ""}" id="fMias">${ico("persona")}<span>Mis canciones</span></button>
      </div>
      <div class="caja fila">
        ${chipSel("fTono", "Tono", F.tono, tonos)}
        ${chipSel("fRitmo", "Ritmo", F.ritmo, RITMOS)}
        ${chipTema("fTema", F.tema)}
        <button class="btn-x" id="reiniciar" ${hayFiltro() ? "" : "disabled"} aria-label="Reiniciar búsqueda y filtros">${ico("cerrar")}</button>
      </div>
      <div id="barraMarcas"></div>
      <div class="conteo" id="conteo"></div>
      <ul class="lista" id="lista"></ul>
    </main>
    <div class="flotantes">
      <button class="fab-chico oculto" id="subir" aria-label="Ir al principio">${ico("arriba")}</button>
      <button class="fab" data-ir="#/editar/nueva" aria-label="Nueva canción">${ico("mas")}</button>
    </div>`;

  pintarListado();
  const q = $("#q");
  // Al buscar, volver arriba para que se vea la primera canción encontrada.
  q.addEventListener("input", () => { F.texto = q.value; F.voz = false; $("#borrarQ").hidden = !q.value; $("#reiniciar").disabled = !hayFiltro(); pintarListado(); window.scrollTo(0, 0); });
  if ($("#voz")) $("#voz").onclick = () => escucharVoz(q);
  $("#borrarQ").onclick = () => { F.texto = ""; F.voz = false; q.value = ""; $("#borrarQ").hidden = true; $("#reiniciar").disabled = !hayFiltro(); pintarListado(); };
  $$("[data-col]").forEach(b => b.onclick = () => { F.coleccion = +b.dataset.col; scrollCanciones = 0; pantallaCanciones(); });
  $("#fFav").onclick = () => { F.favoritas = !F.favoritas; pantallaCanciones(); };
  $("#fMias").onclick = () => { F.mias = !F.mias; pantallaCanciones(); };
  $("#fTono").onchange = e => { F.tono = e.target.value || null; F.referencia = F.referenciaUuid = null; pantallaCanciones(); };
  $("#fRitmo").onchange = e => { F.ritmo = e.target.value || null; F.referencia = F.referenciaUuid = null; pantallaCanciones(); };
  $("#fTema").onclick = () => dialogoTema(temas, F.tema, v => { F.tema = v; pantallaCanciones(); });
  $("#reiniciar").onclick = () => { F = { ...FILTROS_INICIALES }; scrollCanciones = 0; pantallaCanciones(); window.scrollTo(0, 0); };
  $("#tonoMenos").onclick = () => transponer(-1);
  $("#tonoMas").onclick = () => transponer(1);
  if ($("#quitarTono")) $("#quitarTono").onclick = () => { F = { ...FILTROS_INICIALES, coleccion: F.coleccion }; pantallaCanciones(); };
  if ($("#cerrarBanner")) $("#cerrarBanner").onclick = () => { localStorage.setItem("corario-sin-banner", "1"); $(".instalar").remove(); };
  $("#subir").onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  window.scrollTo(0, restaurar ? scrollCanciones : 0);
  revisarSubir();
}

function pintarListado() {
  const r = filtrar();
  $("#conteo").textContent = r.length === 1 ? "1 canción" : r.length + " canciones";
  pintarBarraMarcas();
  const ul = $("#lista");
  if (!r.length) {
    ul.innerHTML = `<li class="vacio">${ico("buscar")}<p>No se encontraron canciones.<br>Prueba con otras palabras o toca la X para ver todas.</p></li>`;
    return;
  }
  ul.innerHTML = filasHTML(r, c => c.favorita ? ico("estrella", "estrella") : "", false, true);
}

/** Barra de las marcadas: abrir las letras seguidas o desmarcarlas todas de un toque (con Deshacer). */
function pintarBarraMarcas() {
  const b = $("#barraMarcas"); if (!b) return;
  const n = cancionesMarcadas().length;
  b.innerHTML = !n ? "" : `<div class="barra-marcas">${ico("palomita")}<b>${n === 1 ? "1 marcada" : n + " marcadas"}</b>
    <button class="enlace" id="desmarcar">Desmarcar</button>
    <button class="boton" data-ir="#/seguidas">${ico("libro")}Letras</button></div>`;
  if (!n) return;
  $("#desmarcar").onclick = () => {
    const antes = marcas; marcas = []; guardarMarcas();
    try { navigator.vibrate?.(30); } catch { /* sin vibración */ }
    pintarListado();
    avisoConAccion(`Se desmarcaron ${antes.length}`, "Deshacer", () => { marcas = antes; guardarMarcas(); pintarListado(); });
  };
}

// ---------- Búsqueda por voz ----------
const VOZ = window.SpeechRecognition || window.webkitSpeechRecognition;
let escuchando = null, finEscucha = null;

/** Cuando el navegador no deja usar la voz: cómo darle permiso, y el micrófono del teclado, que siempre funciona. */
function ayudaMicrofono(q, servicio, codigo = "", sitio = "") {
  const pasos = esIOS
    ? `<p><b>En el iPhone:</b></p><ol class="pasos">
        <li>Ajustes › <b>Safari</b> › <b>Micrófono</b> › elige <b>Permitir</b> (o Preguntar).</li>
        <li>Ajustes › General › <b>Teclado</b> › activa <b>Dictado</b> (la voz de Safari usa el dictado de Apple).</li>
        <li>Si abriste Corario desde el ícono de la pantalla de inicio y aún no funciona, ábrela en <b>Safari</b>: ahí la voz sí trabaja.</li></ol>`
    : `<p><b>En Android (Chrome):</b> además del permiso del teléfono, Chrome guarda un permiso <b>para cada página</b>${sitio === "denied" ? ", y el de Corario está <b>bloqueado</b>" : ""}. Para activarlo:</p><ol class="pasos">
        <li>Abre <b>Chrome</b> › menú <b>⋮</b> › <b>Configuración</b> › <b>Configuración de sitios</b> › <b>Micrófono</b>.</li>
        <li>Arriba, el micrófono debe estar activado. Abajo, en <b>Bloqueados</b>, busca <b>fajarua.github.io</b>, tócalo y elige <b>Permitir</b>.</li>
        <li>Si la abres desde el ícono de la pantalla de inicio: mantén oprimido el ícono › <b>Información de la app</b> › busca <b>Configuración del sitio</b> o <b>Permisos</b> › Micrófono › Permitir.</li>
        <li>Cierra Corario y ábrelo otra vez.</li></ol>
      <p>O usa la app de Android (APK): su voz funciona sin estos permisos.</p>`;
  abrirDialogo(`<h3>${servicio && esIOS ? "La voz está desactivada" : "Falta el permiso del micrófono"}</h3>
    <p><b>Lo más rápido:</b> toca «Usar el teclado» y luego el <b>micrófono 🎤 del teclado</b>. Lo que digas se escribe en el buscador y la canción aparece al instante.</p>
    ${pasos}
    ${codigo ? `<p class="codigo-error">Código para Claude: ${esc(codigo)}${sitio ? " · permiso del sitio: " + esc(sitio) : ""}</p>` : ""}
    <div class="pie"><button class="boton borde" id="micCerrar">Cerrar</button><button class="boton" id="micTeclado">Usar el teclado</button></div>`);
  $("#micCerrar").onclick = cerrarDialogo;
  $("#micTeclado").onclick = () => { cerrarDialogo(); q.focus(); q.select(); };
}

/** Estado del permiso del micrófono para esta página: "granted", "denied", "prompt" o "" si no se sabe. */
async function permisoMicrofono() {
  try { return (await navigator.permissions.query({ name: "microphone" })).state; } catch { return ""; }
}

async function escucharVoz(q) {
  // Un segundo toque detiene la escucha (y nunca deja el micrófono trabado).
  if (escuchando) { try { escuchando.abort(); } catch { /* ya terminó */ } finEscucha?.(); return; }
  // En Android, antes de escuchar se pide el permiso de la página (así Chrome muestra «Permitir»).
  let sitio = "";
  if (!esIOS) {
    sitio = await permisoMicrofono();
    if (sitio === "denied") { ayudaMicrofono(q, false, "permiso bloqueado", sitio); return; }
    if (sitio === "prompt" && navigator.mediaDevices?.getUserMedia) {
      try { (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach(p => p.stop()); }
      catch (e) { ayudaMicrofono(q, false, e.name || "sin permiso", await permisoMicrofono()); return; }
    }
  }
  const r = new VOZ();
  r.lang = "es-CO"; r.interimResults = false; r.maxAlternatives = 5;
  const boton = $("#voz"), antes = q.placeholder;
  let reloj = null;
  const fin = () => {
    clearTimeout(reloj); escuchando = null; finEscucha = null;
    boton?.classList.remove("oyendo"); q.placeholder = antes;
  };
  finEscucha = fin;
  r.onresult = e => {
    const oidos = [...e.results[0]].map(a => a.transcript.trim()).filter(Boolean);
    if (!oidos.length) return;
    // De las opciones que entendió, se queda con la primera que encuentra alguna canción.
    const elegido = oidos.find(t => filtrarCon({ ...F, texto: t, voz: false }).length) || oidos[0];
    F.texto = elegido; F.voz = true; q.value = elegido;
    $("#borrarQ").hidden = false; $("#reiniciar").disabled = false;
    pintarListado(); window.scrollTo(0, 0);
  };
  r.onerror = e => {
    // Algunos navegadores (sobre todo el iPhone) no avisan que terminó después de un error: se libera aquí mismo.
    fin();
    if (e.error === "no-speech") aviso("No te escuché. Toca el micrófono y habla cerca del teléfono");
    else if (e.error === "network") aviso("La voz necesita internet. Revisa la conexión o usa el micrófono del teclado");
    else if (e.error !== "aborted") permisoMicrofono().then(s => ayudaMicrofono(q, e.error !== "not-allowed", e.error, s));
  };
  r.onend = fin;
  try {
    r.start(); escuchando = r; boton?.classList.add("oyendo"); q.placeholder = "Escuchando… di el título o una frase";
    // Seguro: si en 12 segundos no pasó nada, se suelta el micrófono.
    reloj = setTimeout(() => { try { r.abort(); } catch { /* nada */ } fin(); }, 12000);
  } catch (e) { fin(); ayudaMicrofono(q, true, e?.name || "no arrancó", sitio); }
}

/**
 * Filas del listado de canciones; [final] dibuja lo que va a la derecha de cada fila; [conHistorial] dice cuándo se cantó;
 * [conMarca] pone al frente el cuadrito para marcarla.
 */
function filasHTML(r, final, conHistorial = false, conMarca = false) {
  return r.map(({ c, v, base }) => {
    const sub = [c.numero != null ? "Nº " + c.numero : c.tipo, c.ritmo, c.autor].filter(Boolean).join(" · ");
    const ult = conHistorial ? ultimaVez(c.uuid) : "";
    const m = conMarca && marcas.includes(c.uuid);
    return `<li class="cancion ${base ? "base" : ""} ${m ? "marcada" : ""}" data-u="${esc(c.uuid)}">
      ${conMarca ? `<span class="marca ${m ? "on" : ""}" role="checkbox" aria-checked="${m}" aria-label="Marcar">${m ? ico("palomita") : ""}</span>` : ""}
      <div class="insignia">${esc((c.tono || "?").replace(" menor", "m"))}</div>
      <div class="info">${base ? `<div class="etiqueta-base">CANCIÓN BASE</div>` : ""}
        <div class="titulo">${esc(c.titulo)}</div>
        <div class="sub">${esc(sub)}</div>
        ${ult ? `<div class="cantada">Cantada ${esc(haceCuanto(ult))}</div>` : ""}
        ${v ? `<div class="verso">«${esc(v)}»</div>` : ""}</div>
      ${final(c)}</li>`;
  }).join("");
}

// Toque y toque largo en el listado (toque largo = mismo tono y ritmo).
(() => {
  let timer = null, x0 = 0, y0 = 0, largo = false, fila = null;
  const limpiar = () => { clearTimeout(timer); timer = null; fila?.classList.remove("presion"); };
  app.addEventListener("pointerdown", e => {
    if (e.target.closest(".marca")) return;
    const li = e.target.closest(".cancion"); if (!li) return;
    fila = li; largo = false; x0 = e.clientX; y0 = e.clientY;
    li.classList.add("presion");
    timer = setTimeout(() => {
      largo = true; limpiar();
      const c = porUuid(li.dataset.u); if (c) alMantenerCancion(c);
    }, 550);
  });
  app.addEventListener("pointermove", e => { if (timer && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) limpiar(); });
  app.addEventListener("pointerup", limpiar);
  app.addEventListener("pointercancel", limpiar);
  app.addEventListener("contextmenu", e => { if (e.target.closest(".cancion")) e.preventDefault(); });
  app.addEventListener("click", e => {
    const li = e.target.closest(".cancion"); if (!li) return;
    if (e.target.closest(".marca")) {   // el cuadrito marca o desmarca, sin abrir la canción
      alternarMarca(li.dataset.u);
      try { navigator.vibrate?.(15); } catch { /* sin vibración */ }
      pintarListado(); return;
    }
    if (largo) { largo = false; return; }
    alTocarCancion(li.dataset.u);
  });
})();

function revisarSubir() { const b = $("#subir"); if (b) b.classList.toggle("oculto", window.scrollY < 700); }
window.addEventListener("scroll", revisarSubir, { passive: true });

// ---------- Pantalla: Letras seguidas (las marcadas con el check) ----------
/** "medio tono", "1 tono", "1 tono y medio"… a partir de semitonos. */
function enTonos(s) {
  const e = Math.floor(s / 2), medio = s % 2 === 1, pl = e > 1 ? "s" : "";
  return e === 0 ? "medio tono" : medio ? `${e} tono${pl} y medio` : `${e} tono${pl}`;
}
/** Aviso entre dos canciones: si se queda en el mismo tono o cuánto sube o baja. */
function transicionHTML(a, b) {
  if (!a.tono || !b.tono) return "";
  const d = distanciaTonos(a.tono, b.tono);
  const [cls, txt] = d === 0 ? ["igual", `→ Sigue en el mismo tono (${b.tono})`]
    : d === null ? ["", `→ Cambia de ${a.tono} a ${b.tono}`]
    : d > 0 ? ["", `↗ Sube ${enTonos(d)}: de ${a.tono} a ${b.tono}`]
    : ["", `↘ Baja ${enTonos(-d)}: de ${a.tono} a ${b.tono}`];
  return `<div class="transicion ${cls}">${esc(txt)}</div>`;
}

/**
 * Todas las canciones marcadas, una tras otra, para que quien dirige la alabanza las cante sin buscar.
 * Arriba, un acceso rápido a cada una; entre canciones, el aviso de cambio de tono. La pantalla no se apaga.
 */
/** En una lista: mueve la canción [u] antes o después de la canción vecina (las indicaciones se quedan en su sitio). */
function moverEnLista(l, u, dir) {
  const pos = l.canciones.map((e, i) => (esNota(e) || !porUuid(e) ? -1 : i)).filter(i => i >= 0);
  const k = pos.findIndex(i => l.canciones[i] === u), j = k + dir;
  if (k < 0 || j < 0 || j >= pos.length) return;
  [l.canciones[pos[k]], l.canciones[pos[j]]] = [l.canciones[pos[j]], l.canciones[pos[k]]];
  guardarListas();
}

/**
 * Letras seguidas: las canciones marcadas con el check o, con [idLista], las de una lista (con sus indicaciones).
 * Una tras otra, para cantar sin buscar; arriba un acceso rápido y entre canciones el aviso de cambio de tono.
 */
function pantallaSeguidas(idLista = null) {
  const l = idLista != null ? listas.find(x => String(x.id) === String(idLista)) : null;
  if (idLista != null && !l) { location.replace("#/listas"); return; }
  const cs = l ? cancionesDe(l).map(c => enLista(l, c)) : cancionesMarcadas();
  // Indicaciones de la lista que van antes de cada canción (y las del final).
  const notasAntes = cs.map(() => []), notasFinal = [];
  if (l) {
    let k = 0;
    for (const e of l.canciones) {
      if (esNota(e)) (k < cs.length ? notasAntes[k] : notasFinal).push(textoNota(e));
      else if (porUuid(e)) k++;
    }
  }
  const notasHTML = ns => ns.map(t => `<div class="nota-seguida">${ico("editar")}<span>${esc(t)}</span></div>`).join("");
  const mover = l ? (u, d) => moverEnLista(l, u, d) : moverMarca;
  const quitar = l ? u => { const i = l.canciones.indexOf(u); if (i >= 0) l.canciones.splice(i, 1); guardarListas(); aviso("Quitada de la lista"); } : alternarMarca;
  app.innerHTML = barra(l ? `Letras · ${esc(l.nombre)}` : `Letras seguidas (${cs.length})`, botonAtras(l ? "#/lista/" + l.id : "#/"),
    `<button class="icono" id="menosS" aria-label="Reducir letra"><b style="font-size:15px">A−</b></button>
     <button class="icono" id="masS" aria-label="Aumentar letra"><b style="font-size:15px">A+</b></button>
     <button class="icono" id="masOp" aria-label="Más opciones" ${cs.length ? "" : "disabled"}>${ico("menu")}</button>`) +
    (!cs.length
      ? `<main class="pagina"><div class="vacio">${ico(l ? "lista" : "palomita")}<p>${l ? "Esta lista no tiene canciones.<br><br>Vuelve a la lista y toca + para agregarlas."
          : "No hay canciones marcadas.<br><br>En el listado de Canciones toca el cuadrito al frente de cada canción para marcarla, y vuelve aquí."}</p></div></main>`
      : `<div class="atajos">${cs.map((c, i) => `<button data-ir-a="${i}">${i + 1}. ${esc(c.titulo)}${c.tono ? " · " + esc(c.tono.replace(" menor", "m")) : ""}</button>`).join("")}</div>
      <main class="pagina detalle seguidas">${cs.map((c, i) => `
        ${i ? transicionHTML(cs[i - 1], c) : ""}${notasHTML(notasAntes[i])}
        <section class="seguida" id="s${i}" data-u="${esc(c.uuid)}">
          <div class="cabeza-seguida"><span class="num">${i + 1}</span>
            <div class="info"><h2>${esc(c.titulo)}</h2>
              <div class="tono-seguida">${l ? `<button class="tono-lista" data-tono>${esc(c.tono || "Tono")}${ico("editar")}</button>${chipPartes(porUuid(c.uuid), l.partes?.[c.uuid])}` : ""}${esc([!l && c.tono && "Tono: " + c.tono, c.ritmo, c.numero != null && "Nº " + c.numero].filter(Boolean).join(" · "))}</div></div>
            <button class="mini" data-mover="-1" ${i ? "" : "disabled"} aria-label="Subir en el orden">${ico("arriba")}</button>
            <button class="mini" data-mover="1" ${i < cs.length - 1 ? "" : "disabled"} aria-label="Bajar en el orden">${ico("bajar")}</button>
            <button class="mini" data-quitar aria-label="${l ? "Quitar de la lista" : "Desmarcar"}">${ico("cerrar")}</button>
          </div>
          ${c.acordes && !esLinkAcordes(c.acordes) ? `<button class="enlace ver-acordes">${ico("nota")}Ver acordes</button><div class="acordes-seguida" hidden></div>` : ""}
          <div class="letra">${esc(c.letra)}</div>
        </section>`).join("")}${notasHTML(notasFinal)}
      </main>`);
  mantenerPantalla();
  const tam = d => { pref.tamLetra = Math.min(36, Math.max(13, pref.tamLetra + d)); guardarPref(); aplicarTema(); };
  $("#menosS").onclick = () => tam(-2);
  $("#masS").onclick = () => tam(2);
  if (!cs.length) return;
  $(".atajos").style.top = $(".barra").offsetHeight + "px";   // queda pegado debajo de la barra
  const repintar = () => { const y = scrollY; pantallaSeguidas(idLista); scrollTo(0, y); };
  $$("[data-ir-a]").forEach(b => b.onclick = () => {
    const s = $("#s" + b.dataset.irA);
    const alto = $(".barra").offsetHeight + $(".atajos").offsetHeight + 8;
    window.scrollTo({ top: s.getBoundingClientRect().top + scrollY - alto, behavior: "smooth" });
  });
  $$(".seguida").forEach(s => {
    const u = s.dataset.u;
    s.querySelectorAll("[data-mover]").forEach(b => b.onclick = () => { mover(u, +b.dataset.mover); repintar(); });
    s.querySelector("[data-quitar]").onclick = () => { quitar(u); repintar(); };
    const va = s.querySelector(".ver-acordes");
    if (va) va.onclick = () => {
      const caja = s.querySelector(".acordes-seguida"); caja.hidden = !caja.hidden;
      va.innerHTML = ico("nota") + (caja.hidden ? "Ver acordes" : "Ocultar acordes");
      if (!caja.hidden && !caja.innerHTML) montarAcordes(caja, porUuid(u), l?.tonos?.[u] || null);
    };
    const bt = s.querySelector("[data-tono]");
    if (bt) bt.onclick = () => dialogoTono(l, porUuid(u), repintar);
    const bp = s.querySelector("[data-partes]");
    if (bp) bp.onclick = () => dialogoPartes(porUuid(u), l.partes?.[u], `la lista «${l.nombre}»`, k => { ponerPartes(l, porUuid(u), k); repintar(); });
  });
  if (l) {
    $("#masOp").onclick = () => menu(null, [
      { icono: "proyectar", texto: "Proyectar la lista", accion: () => ir("#/proyectar/l/" + l.id) },
      { icono: "reloj", texto: "Marcarlas como cantadas hoy", accion: () => { marcarCantadas(cs.map(c => c.uuid)); aviso("Anotadas en el historial de hoy"); } },
    ]);
    return;
  }
  $("#masOp").onclick = () => menu(null, [
    { icono: "proyectar", texto: "Proyectar estas canciones", accion: () => ir("#/proyectar/m/0") },
    { icono: "agregarLista", texto: "Guardar como lista", nota: "Por ejemplo «Culto " + hoy() + "»", accion: () => {
      abrirDialogo(`<h3>Guardar como lista</h3><div class="form" style="padding:0">
        <div class="campo"><label>Nombre de la lista</label><input id="sgNombre" value="${esc("Culto " + hoy())}"></div></div>
        <div class="pie"><button class="boton borde" id="sgNo">Cancelar</button><button class="boton" id="sgSi">Guardar</button></div>`);
      $("#sgNo").onclick = cerrarDialogo;
      $("#sgSi").onclick = () => {
        const nombre = $("#sgNombre").value.trim(); if (!nombre) { aviso("Escribe un nombre"); return; }
        listas.unshift({ id: Date.now(), nombre, fecha: hoy(), canciones: cancionesMarcadas().map(c => c.uuid), creada: Date.now() });
        guardarListas(); cerrarDialogo(); aviso(`Lista «${nombre}» guardada`);
      };
    } },
    { icono: "reloj", texto: "Marcarlas como cantadas hoy", accion: () => { marcarCantadas(cancionesMarcadas().map(c => c.uuid)); aviso("Anotadas en el historial de hoy"); } },
  ]);
}

// ---------- Transportar acordes (igual que en Android: data/Acordes.kt) ----------
// Los acordes guardados nunca se modifican: el cambio de tono es solo para verlos.
const PC_NOTA = { do: 0, re: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11, c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const RAIZ_AC = "(Do|Re|Mi|Fa|Sol|La|Si|DO|RE|MI|FA|SOL|LA|SI|[A-G])([#♯b♭]?)";
const RE_ACORDE = new RegExp("^" + RAIZ_AC + "((?:maj|min|dim|aug|sus|add|M|m|\\+|-|°|º|ø|\\d|[#b♯♭](?=\\d))*)(?:/" + RAIZ_AC + ")?$");
const AC_SOSTENIDOS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const AC_BEMOLES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const A_ESPANOL = { C: "Do", D: "Re", E: "Mi", F: "Fa", G: "Sol", A: "La", B: "Si" };
const mod12 = n => ((n % 12) + 12) % 12;
const alteracion = s => s === "#" || s === "♯" ? 1 : s === "b" || s === "♭" ? -1 : 0;

/** Acorde → { pc, menor, m } o null si el texto no es un acorde. */
function leerAcorde(s) {
  const m = RE_ACORDE.exec(s);
  return m && { pc: mod12(PC_NOTA[m[1].toLowerCase()] + alteracion(m[2])), menor: /^(m(?!aj)|-)/.test(m[3]), m };
}
/** "La menor" → { t: 9, menor: true }. */
function claveDe(tono) {
  if (!tono) return null;
  const menor = tono.endsWith(" menor"), b = tono.replace(/ menor$/, "").trim(), t = NOTAS.indexOf(EQUIVALENTES[b] || b);
  return t < 0 ? null : { t, menor };
}
const nombreClave = k => NOTAS[k.t] + (k.menor ? " menor" : "");
/** Semitonos para llevar la clave [de] a la clave [a]; si una es mayor y la otra menor, se comparan por su relativa. */
function pasoEntre(de, a) {
  const comoMayor = k => (k.menor ? k.t + 3 : k.t);
  return de.menor === a.menor ? mod12(a.t - de.t) : mod12(comoMayor(a) - comoMayor(de));
}
/** Nombre de la nota según el tono: F# en Re, Bb en Fa, C# en Re menor… */
function nombreNota(pc, k) {
  const g = mod12(pc - k.t);
  const bemoles = k.menor ? [2, 7, 0, 5, 10, 3].includes(k.t) : [5, 10, 3, 8].includes(k.t);
  const usaBemol = k.menor
    ? (g === 1 ? true : [4, 6, 9, 11].includes(g) ? false : bemoles)
    : ([3, 10].includes(g) ? true : [1, 6, 8].includes(g) ? false : bemoles);
  return (usaBemol ? AC_BEMOLES : AC_SOSTENIDOS)[pc];
}
function moverAcorde(s, paso, k) {
  const a = leerAcorde(s); if (!a) return s;
  const nota = (raiz, alt) => {
    const n = nombreNota(mod12(PC_NOTA[raiz.toLowerCase()] + alteracion(alt) + paso), k);
    if (raiz.length === 1) return n;
    const e = A_ESPANOL[n[0]];
    return (raiz === raiz.toUpperCase() ? e.toUpperCase() : e) + n.slice(1);
  };
  const m = a.m;
  return nota(m[1], m[2]) + m[3] + (m[4] ? "/" + nota(m[4], m[5]) : "");
}

/** Los acordes de un renglón con su posición, o null si es letra o explicación. */
function leerRenglon(l) {
  // Se tapan (sin mover posiciones) el rótulo «Coro (…):» y los paréntesis que no son acordes.
  const soloAcordes = s => { const p = s.trim().split(/\s+/); return p.every(x => leerAcorde(x)); };
  let m = l.replace(/\([^()]*\)/g, p => soloAcordes(p.slice(1, -1)) ? p : " ".repeat(p.length));
  const dos = m.lastIndexOf(":");
  if (dos >= 0 && m.slice(dos + 1).trim()) m = " ".repeat(dos + 1) + m.slice(dos + 1);
  const barras = m.includes("|"), piezas = [];
  let otros = 0;
  for (const x of m.matchAll(/[^\s|,;]+/g)) {
    const antes = /^[(\[•*]*/.exec(x[0])[0].length, s = x[0].slice(antes).replace(/[)\].:*]+$/, ""), ini = x.index + antes;
    if (!s || /^([-–—/%?.]+|[xX]\d+|\d+[xX]|N\.?C)$/.test(s)) continue;
    if (leerAcorde(s)) { piezas.push({ ini, s }); continue; }
    const partes = s.split(/[-–]/);
    if (partes.length > 1 && partes.every(leerAcorde)) {
      let p = ini; for (const q of partes) { piezas.push({ ini: p, s: q }); p += q.length + 1; }
    } else otros++;
  }
  if (piezas.length && (barras ? piezas.length >= otros * 1.5 : !otros)) return { piezas, alinear: !barras };
  const entre = [...l.matchAll(/\[([^\]]+)\]/g)].filter(x => leerAcorde(x[1]));   // acordes dentro de la letra: [Sol]Hoy vengo
  if (entre.length) return { piezas: entre.map(x => ({ ini: x.index + 1, s: x[1] })), alinear: false };
  // Una explicación con tres o más acordes seguidos: «No tiene (cierre: C A7/C# | Dsus4 D | G)».
  const sueltas = []; let grupo = [];
  const cerrar = () => { if (grupo.length >= 3) sueltas.push(...grupo); grupo = []; };
  for (const x of l.matchAll(/[^\s|,;]+/g)) {
    const antes = /^[(\[•*]*/.exec(x[0])[0].length, s = x[0].slice(antes).replace(/[)\].:*]+$/, "");
    if (/^[-–—%]$/.test(s)) continue;
    if (antes) cerrar();
    if (leerAcorde(s)) grupo.push({ ini: x.index + antes, s }); else cerrar();
    if (/[)\].:]$/.test(x[0])) cerrar();
  }
  cerrar();
  return sueltas.length ? { piezas: sueltas, alinear: false } : null;
}
/** Cambia los acordes del renglón. Si van encima de la letra, cada uno queda en su misma columna. */
function moverRenglon(l, r, paso, k) {
  let sal = "", pos = 0;
  for (const p of r.piezas) {
    let hueco = l.slice(pos, p.ini);
    if (r.alinear && sal && !hueco.trim()) hueco = " ".repeat(Math.max(hueco.length ? 1 : 0, p.ini - sal.length));
    sal += hueco + moverAcorde(p.s, paso, k); pos = p.ini + p.s.length;
  }
  return sal + l.slice(pos);
}

/** ¿El acorde es de la escala de ese tono? */
const cabeEn = (a, k) => (k.menor ? ["0m", "3", "5m", "7", "7m", "8", "10"] : ["0", "2m", "4m", "5", "7", "9m"]).includes(mod12(a.pc - k.t) + (a.menor ? "m" : ""));
/** Tono en que está escrita una serie de acordes: el que mejor los explica (cuentan más el primero y el último). */
function estimarClave(acs) {
  let mejor = null, puntos = -99;
  for (let t = 0; t < 12; t++) for (const menor of [false, true]) {
    let s = 0;
    for (const a of acs) s += cabeEn(a, { t, menor }) ? 1 : -1;
    s /= acs.length;
    for (const a of [acs[0], acs[acs.length - 1]]) if (a.pc === t && a.menor === menor) s += 0.35;
    if (s > puntos + 1e-9) { puntos = s; mejor = { t, menor }; }
  }
  return mejor;
}

/**
 * Prepara unos acordes escritos para transportarlos. Muchos traen dos versiones («1. TONO ORIGINAL», «2. PROPUESTA…»),
 * cada una en su tono: se separan y se averigua el tono de cada una. null si no se reconocen acordes.
 */
function prepararAcordes(texto, tono) {
  if (!texto || esLinkAcordes(texto)) return null;
  const secciones = [{ lineas: [], acs: [] }];
  for (const l of texto.replace(/\r/g, "").replace(/\t/g, "    ").split("\n")) {
    const r = leerRenglon(l);
    let sec = secciones[secciones.length - 1];
    if (!r && /(TONO|PROPUESTA|VERSIÓN)(?![A-ZÁÉÍÓÚÑ])/.test(l) && sec.acs.length) secciones.push(sec = { lineas: [], acs: [] });
    sec.lineas.push({ l, r });
    if (r) sec.acs.push(...r.piezas.map(p => leerAcorde(p.s)));
  }
  const ss = secciones.filter(s => s.acs.length);
  if (!ss.length) return null;
  const suya = claveDe(tono);
  // Con pocos acordes el tono es ambiguo: si caben en el de la canción, es ese.
  ss.forEach(s => { s.clave = suya && s.acs.length < 8 && s.acs.every(a => cabeEn(a, suya)) ? { ...suya } : estimarClave(s.acs); });
  const igual = k => suya && k.t === suya.t && k.menor === suya.menor;
  let base = ss.find(s => igual(s.clave));
  if (!base && suya) {   // la relativa (Sol y Mi menor) o la misma nota en mayor y menor cuentan como el tono de la canción
    base = ss.find(s => s.clave.menor !== suya.menor && (s.clave.t === suya.t || pasoEntre(s.clave, suya) === 0));
    if (base) base.clave = suya;
  }
  base = base || ss[0];
  return { secciones: ss, base, tono: nombreClave(base.clave) };
}

/** Los acordes en el [tono] pedido, para tocar con [cejilla] (0 = sin cejilla). */
function acordesEn(prep, tono, cejilla = 0) {
  const k = claveDe(tono); if (!k) return "";
  const sec = prep.secciones.find(s => s.clave.t === k.t && s.clave.menor === k.menor) || prep.base;
  const destino = { t: mod12(k.t - cejilla), menor: k.menor }, paso = mod12(pasoEntre(sec.clave, k) - cejilla);
  const sal = []; let empezo = false, quitando = false;
  for (const { l, r } of sec.lineas) {
    if (r) { empezo = true; sal.push(paso ? moverRenglon(l, r, paso, destino) : l); continue; }
    if (!l.trim()) { quitando = false; if (sal.length && sal[sal.length - 1] !== "") sal.push(""); continue; }
    // Las explicaciones hablan del tono en que estaba escrita: aquí confundirían.
    if (quitando || l.length > 60 && !empezo || /\b(tono|mayor|menor|cejillas?|recomienda)\b/i.test(l)) { quitando = true; continue; }
    sal.push(l);
  }
  return sal.join("\n").trim();
}
/** Formas fáciles en la guitarra: C, G, D, A, E y Am, Em, Dm. */
const formaFacil = k => (k.menor ? [9, 4, 2] : [0, 7, 2, 9, 4]).includes(k.t);

// ---------- Escuchar los acordes (igual que en Android: data/Guitarra.kt) ----------
/*
 * No hay grabaciones: cada cuerda se calcula en el momento en que se toca (cuerda pulsada de Karplus-Strong) y no se crea
 * nada mientras nadie toque un acorde. Las notas son las de una guitarra en las primeras posiciones; la cejilla las sube.
 */
const CUERDAS = [40, 45, 50, 55, 59, 64], TASA_AUDIO = 22050;   // Mi La Re Sol Si Mi

/** "m7" → { claves: notas que no pueden faltar, todas }, en semitonos desde la raíz. */
function notasDe(sufijo) {
  const f = sufijo.replace(/♯/g, "#").replace(/♭/g, "b").match(/maj|min|dim|aug|sus|add|[#b]\d+|13|11|\d|[Mm+\-°ºø]/g) || [];
  let tercera = 4, quinta = 7, septima = null, dim = false; const extras = [];
  const con7 = n => { if (septima == null) septima = 10; extras.push(n); };
  for (let i = 0; i < f.length; i++) {
    const x = f[i], sig = f[i + 1], ant = f[i - 1];
    if (x === "m" || x === "min") tercera = 3;
    else if (x === "-") { if (sig === "5") { quinta = 6; i++; } else if (sig === "9") { con7(1); i++; } else if (!i) tercera = 3; }
    else if (x === "+") { if (sig === "5") { quinta = 8; i++; } else if (sig === "9") { con7(3); i++; } else if (ant === "7") septima = 11; else quinta = 8; }
    else if (x === "maj" || x === "M") { if (ant === "7" || ["7", "9", "11", "13"].includes(sig)) septima = 11; }
    else if (x === "dim" || x === "°" || x === "º") { tercera = 3; quinta = 6; dim = true; }
    else if (x === "ø") { tercera = 3; quinta = 6; septima = 10; if (sig === "7") i++; }
    else if (x === "aug") quinta = 8;
    else if (x === "sus") { tercera = sig === "2" ? 2 : 5; if (sig === "2" || sig === "4") i++; }
    else if (x === "add") { extras.push({ 2: 2, 4: 5, 6: 9, 9: 2, 11: 5, 13: 9 }[sig] ?? 2); i++; }
    else if (x === "2") extras.push(2);
    else if (x === "4") { if (tercera === 4) tercera = 5; else extras.push(5); }
    else if (x === "5") { if (f.length === 1) tercera = null; }
    else if (x === "6") extras.push(9);
    else if (x === "7") { if (septima == null) septima = dim ? 9 : 10; }
    else if (x === "9") { if (ant === "6") extras.push(2); else con7(2); }
    else if (x === "11") con7(5);
    else if (x === "13") con7(9);
    else if (x === "b5" || x === "#5") quinta = x === "b5" ? 6 : 8;
    else if (x === "b9") con7(1);
    else if (x === "#9") con7(3);
    else if (x === "#11" || x === "#4") extras.push(6);
    else if (x === "b13" || x === "b6") extras.push(8);
  }
  const claves = [tercera, septima, ...extras, quinta !== 7 ? quinta : null].filter(n => n != null);
  return { claves, todas: [0, ...claves, quinta] };
}

/** Las seis cuerdas (nota MIDI, o null si no suena) para tocar el acorde escrito [s]. */
function cuerdasDe(s) {
  const a = leerAcorde(s); if (!a) return [];
  const { claves, todas } = notasDe(a.m[3]), pcs = todas.map(i => mod12(a.pc + i));
  const bajo = a.m[4] ? mod12(PC_NOTA[a.m[4].toLowerCase()] + alteracion(a.m[5])) : a.pc;
  const b = CUERDAS.findIndex(n => mod12(bajo - n) <= 4);
  const r = CUERDAS.map((n, i) => {
    if (i < b) return null;
    if (i === b) return n + mod12(bajo - n);
    for (let t = 0; t <= 4; t++) if (pcs.includes(mod12(n + t))) return n + t;
    return null;
  });
  // Si a esa posición le falta una nota que define el acorde (la tercera, la séptima…), se cambia una cuerda repetida.
  const necesarias = [...claves.map(i => mod12(a.pc + i)), a.pc], justa = mod12(a.pc + 7);
  for (const [j, pc] of necesarias.entries()) {
    if (r.some(n => n != null && n % 12 === pc)) continue;
    // Primero una nota repetida, después la quinta y, si no hay más, una nota menos importante que esta.
    const libre = nivel => CUERDAS.findIndex((n, i) => {
      if (i <= b || mod12(pc - n) > 5) return false;
      const actual = r[i] == null ? null : r[i] % 12;
      return actual == null || r.filter(x => x != null && x % 12 === actual).length > 1
        || nivel > 0 && actual === justa && !necesarias.includes(justa)
        || nivel > 1 && necesarias.indexOf(actual) > j;
    });
    const i = [0, 1, 2].map(libre).find(x => x >= 0) ?? -1;
    if (i >= 0) r[i] = CUERDAS[i] + mod12(pc - CUERDAS[i]);
  }
  return r;
}

/** El sonido de una cuerda pulsada en la nota [midi]. */
function cuerdaPulsada(midi) {
  const f = 440 * 2 ** ((midi - 69) / 12), periodo = TASA_AUDIO / f;
  const n = Math.floor(periodo - 0.6), d = periodo - 0.5 - n, c = (1 - d) / (1 + d);   // d afina lo que no cabe en muestras enteras
  const ruido = new Float32Array(n), linea = new Float32Array(n), sal = new Float32Array(Math.floor(TASA_AUDIO * 2.8));
  let semilla = 12345 + midi, y1 = 0, y2 = 0, media = 0;
  for (let i = 0; i < n; i++) {
    semilla = (Math.imul(semilla, 1103515245) + 12345) & 0x7fffffff;
    y1 += 0.55 * (semilla / 0x3fffffff - 1 - y1); y2 += 0.55 * (y1 - y2); ruido[i] = y2;
  }
  const pua = Math.max(1, Math.round(n * 0.18));   // dónde pega la uña
  for (let i = 0; i < n; i++) { linea[i] = ruido[i] - 0.8 * ruido[(i + n - pua) % n]; media += linea[i] / n; }
  for (let i = 0; i < n; i++) linea[i] -= media;
  const rho = 10 ** (-3 / (f * 4.5));
  let p = 0, antes = 0, ax = 0, ay = 0, pico = 1e-6;
  for (let i = 0; i < sal.length; i++) {
    const y = linea[p], x = 0.5 * (y + antes) * rho; antes = y;
    ay = c * (x - ay) + ax; ax = x; linea[p] = ay; if (++p === n) p = 0;
    sal[i] = y; if (Math.abs(y) > pico) pico = Math.abs(y);
  }
  const fin = TASA_AUDIO * 0.3;
  for (let i = 0; i < sal.length; i++) sal[i] *= Math.min(1, (sal.length - i) / fin) / pico;
  return sal;
}

const cuerdasListas = new Map();
let audioAc = null, salidaAc = null, vocesAc = [], sonandoAc = null, dormirAc = 0;
/** Prepara el audio. Hay que llamarla dentro de un toque: el navegador no deja sonar nada antes. */
function abrirAudio() {
  clearTimeout(dormirAc);
  if (!audioAc) {
    const Audio = window.AudioContext || window.webkitAudioContext; if (!Audio) return null;
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* solo en iPhone */ }
    audioAc = new Audio();
    salidaAc = audioAc.createGain(); salidaAc.gain.value = 0.42;
    const parejo = audioAc.createDynamicsCompressor();
    salidaAc.connect(parejo); parejo.connect(audioAc.destination);
  }
  if (audioAc.state !== "running") audioAc.resume().catch(() => {});
  return audioAc;
}
const vivasAc = new Set();   // todo lo que suena o está por sonar, para poder callarlo de una vez
function soltarSonido(b, fuerza, cuando) {
  const f = audioAc.createBufferSource(), g = audioAc.createGain(), v = { f, g };
  f.buffer = b; g.gain.value = fuerza; f.connect(g); g.connect(salidaAc);
  vivasAc.add(v); f.onended = () => vivasAc.delete(v); f.start(cuando);
  return v;
}
function callar(v, cuando) {
  v.g.gain.setTargetAtTime(0, cuando, 0.03);
  try { v.f.stop(cuando + 0.25); } catch { /* ya terminó */ }
}
const aBuffer = datos => { const b = audioAc.createBuffer(1, datos.length, TASA_AUDIO); b.getChannelData(0).set(datos); return b; };
/** Un rasgueo hacia abajo de las [cuerdas]; el [suave] es el de los otros golpes del compás, solo en las agudas. */
function rasguear(cuerdas, cejilla, cuando, suave = false) {
  let k = 0;
  cuerdas.forEach((n, i) => {
    if (suave && i < 2) return;
    if (vocesAc[i]) { callar(vocesAc[i], cuando); vocesAc[i] = null; }
    if (n == null) return;
    const midi = n + cejilla;
    if (!cuerdasListas.has(midi)) cuerdasListas.set(midi, aBuffer(cuerdaPulsada(midi)));
    vocesAc[i] = soltarSonido(cuerdasListas.get(midi), suave ? 0.4 : 0.8, cuando + k++ * (suave ? 0.012 : 0.022));
  });
}
/** El clic del metrónomo; el [fuerte] es el primer golpe del compás. */
function clicMetronomo(cuando, fuerte) {
  const id = fuerte ? "clic1" : "clic2", f = fuerte ? 1800 : 1200;
  if (!cuerdasListas.has(id)) cuerdasListas.set(id, aBuffer(Float32Array.from({ length: 900 }, (_, i) => Math.sin(2 * Math.PI * f * i / TASA_AUDIO) * Math.exp(-i / 130))));
  soltarSonido(cuerdasListas.get(id), fuerte ? 0.9 : 0.5, cuando);
}
function pararAcordes() {
  if (!sonandoAc) return;
  const s = sonandoAc; sonandoAc = null;
  clearTimeout(s.reloj); s.pintar(false);
  s.luz?.then(l => l?.release()).catch(() => {});
  for (const v of vivasAc) { v.g.gain.cancelScheduledValues(0); callar(v, audioAc.currentTime); }
  vocesAc = [];
  // El audio se duerme para no gastar batería.
  clearTimeout(dormirAc); dormirAc = setTimeout(() => audioAc.suspend().catch(() => {}), 1500);
}
document.addEventListener("visibilitychange", () => { if (document.hidden) pararAcordes(); });

/** Los renglones de una caja de acordes, con cada acorde listo para tocarse. [suena]: ¿ese renglón va en «Escuchar»? */
function acordesTocables(texto, suena) {
  const piezas = [];
  const html = texto.replace(/\r/g, "").split("\n").map((l, n) => {
    const r = leerRenglon(l); if (!r) return esc(l);
    let sal = "", pos = 0; const compases = compasesDe(l, r.piezas);
    for (const [j, p] of r.piezas.entries()) {
      sal += esc(l.slice(pos, p.ini)) + `<span class="ac" data-ac="${piezas.length}">${esc(p.s)}</span>`;
      pos = p.ini + p.s.length; piezas.push({ s: p.s, suena: suena(n), ...compases[j] });
    }
    return sal + esc(l.slice(pos));
  }).join("\n");
  return { html, piezas };
}
/** Tocar un acorde lo hace sonar; «Escuchar» los toca todos en orden y resalta el que va sonando. */
function ponerSonido(caja, c, piezas, cejilla) {
  const marcas = [...caja.querySelectorAll("[data-ac]")], boton = caja.querySelector("[data-oir]");
  const seVe = m => { const r = m.getBoundingClientRect(); return r.top > 120 && r.bottom < innerHeight - 90; };
  let actual = null;
  const resaltar = i => {
    const nueva = marcas[i] || null;
    if (nueva && actual && seVe(actual) && !seVe(nueva)) nueva.scrollIntoView({ block: "center", behavior: "smooth" });
    actual?.classList.remove("sonando"); nueva?.classList.add("sonando"); actual = nueva;
  };
  const pintar = va => { boton.innerHTML = ico(va ? "parar" : "play") + (va ? "Parar" : "Escuchar"); if (!va) resaltar(-1); };
  const sonar = (i, todos) => {
    const s = sonandoAc; if (!s) return;
    if (!caja.isConnected || caja.offsetParent === null) { pararAcordes(); return; }
    const p = piezas[i], cuerdas = cuerdasDe(p.s), cuando = Math.max(audioAc.currentTime + 0.03, s.cuando);
    rasguear(cuerdas, cejilla, cuando);
    if (todos) {
      const t = tempoDe(c), pulso = 60 / t.bpm, { dura, fase } = golpesDe(p.n, p.k, t.golpes), total = dura + p.mas * t.golpes;
      for (let g = Math.ceil(fase - 1e-6); g < fase + total - 1e-6; g++) {
        const en = cuando + (g - fase) * pulso, enCompas = g % t.golpes;
        if (pref.metronomo) clicMetronomo(en, enCompas === 0);
        if (g - fase < 0.01) continue;
        if (enCompas === 0) rasguear(cuerdas, cejilla, en);
        else if (t.golpes < 4 || enCompas === 2) rasguear(cuerdas, cejilla, en, true);
      }
      s.cuando = cuando + total * pulso;
    } else s.cuando = cuando + 2.6;
    const falta = x => Math.max(0, (x - audioAc.currentTime) * 1000);
    setTimeout(() => { if (sonandoAc === s) resaltar(i); }, falta(cuando));
    const sig = todos ? piezas.findIndex((x, j) => j > i && x.suena === p.suena) : -1;
    // El siguiente se prepara un poco antes, para que caiga justo a tiempo.
    s.reloj = setTimeout(() => sig < 0 ? pararAcordes() : sonar(sig, true), sig < 0 ? falta(s.cuando) : falta(s.cuando - 0.2));
  };
  const empezar = (i, todos) => {
    pararAcordes();
    if (!abrirAudio()) { aviso("Este navegador no puede tocar los acordes"); return; }
    sonandoAc = { pintar, cuando: 0, todos, luz: todos ? navigator.wakeLock?.request("screen").catch(() => null) : null };
    if (todos) pintar(true);
    resaltar(i); sonar(i, todos);
  };
  boton.onclick = () => { if (sonandoAc?.todos && sonandoAc.pintar === pintar) pararAcordes(); else empezar(Math.max(0, piezas.findIndex(p => p.suena)), true); };
  // Si ya van sonando todos, tocar un acorde sigue desde ahí.
  // Los acordes son pequeños para el dedo: también vale tocar muy cerca.
  const lejos = (m, e) => { const r = m.getBoundingClientRect(); return Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); };
  caja.querySelector("pre").onclick = e => {
    const m = e.target.closest("[data-ac]") || marcas.reduce((a, b) => (a && lejos(a, e) <= lejos(b, e) ? a : b), null);
    if (m && lejos(m, e) <= 14) empezar(+m.dataset.ac, !!sonandoAc?.todos && sonandoAc.pintar === pintar);
  };
  const bt = caja.querySelector("[data-tempo]"), ponerNumero = () => { bt.textContent = "♩ = " + tempoDe(c).bpm; };
  ponerNumero(); bt.onclick = () => dialogoTempo(c, piezas.some(p => p.barras), ponerNumero);
}

// ---------- Tempo de cada canción (tempos: { uuid: "golpes por minuto/golpes por acorde" }; igual que en Android: data/Tempo.kt) ----------
const K_TEMPOS = "corario-tempos", TEMPO_RITMO = { Lento: 72, Moderado: 96, "Rápido": 126 };
let tempos = leerJSON(K_TEMPOS, {});
function leerTempo(s) {
  const m = /^(\d{2,3})\/([234])$/.exec(s || ""); if (!m || +m[1] < 40 || +m[1] > 220) return null;
  return { bpm: +m[1], golpes: +m[2] };
}
const tempoInicial = c => ({ bpm: TEMPO_RITMO[c.ritmo] || 96, golpes: 4 });
const tempoDe = c => leerTempo(tempos[c.uuid]) || tempoInicial(c);
function ponerTempo(c, t) {
  const i = tempoInicial(c);
  if (!t || t.bpm === i.bpm && t.golpes === i.golpes) delete tempos[c.uuid]; else tempos[c.uuid] = t.bpm + "/" + t.golpes;
  guardarJSON(K_TEMPOS, tempos);
}
/** Cuántos golpes dura el acorde [k] de los [n] que comparten un compás de [g], y en qué golpe empieza. */
function golpesDe(n, k, g) {
  if (n > g) return { dura: g / n, fase: k * g / n };
  const base = Math.floor(g / n), resto = g % n;
  return { dura: base + (k < resto ? 1 : 0), fase: k * base + Math.min(k, resto) };
}
/** Los acordes de un renglón con barras: cuántos comparten su compás, cuál es y cuántos compases más lo alarga el signo %. */
function compasesDe(l, piezas) {
  if (!l.includes("|")) return piezas.map(() => ({ n: 1, k: 0, mas: 0 }));
  const compas = piezas.map(p => l.slice(0, p.ini).split("|").length - 1);
  const r = compas.map((m, i) => ({ n: compas.filter(x => x === m).length, k: i - compas.indexOf(m), mas: 0, barras: true }));
  l.split("|").forEach((t, m) => {
    if (!/^\s*(%|\(\?\))\s*$/.test(t)) return;   // (?): un compás dudoso, sigue el acorde anterior
    const i = compas.findLastIndex ? compas.findLastIndex(x => x < m) : compas.filter(x => x < m).length - 1;
    if (i >= 0) r[i].mas++;
  });
  return r;
}
/** Golpes por minuto según los [toques] del dedo (en milisegundos), o null si todavía son pocos. */
function tempoDeToques(toques) {
  if (toques.length < 3) return null;
  return Math.min(220, Math.max(40, Math.round(60000 * (toques.length - 1) / (toques[toques.length - 1] - toques[0]))));
}
function dialogoTempo(c, conBarras, alCambiar) {
  let t = tempoDe(c), toques = [];
  abrirDialogo(`<h3>Tempo</h3><p>«${esc(c.titulo)}»</p>
    <div class="tempo-num"><button class="mini-tono" data-mas="-1" aria-label="Más lento">−</button>
      <div><b id="tpNum"></b><small>golpes por minuto</small></div>
      <button class="mini-tono" data-mas="1" aria-label="Más rápido">+</button></div>
    <input type="range" id="tpBarra" min="40" max="220" aria-label="Golpes por minuto">
    <button class="boton tonal ancho tempo-dedo" id="tpDedo">Marcar con el dedo</button>
    <p id="tpNota">Toca el botón varias veces, al ritmo de la canción.</p>
    <p><b>Golpes por ${conBarras ? "compás" : "acorde"}</b></p>
    <div class="tempo-golpes">${[2, 3, 4].map(n => `<button data-golpes="${n}">${n}</button>`).join("")}</div>
    ${conBarras ? `<p>Los acordes que están entre dos barras | se reparten el compás.</p>` : ""}
    <label class="fila-check"><input type="checkbox" class="check" id="tpClic" ${pref.metronomo ? "checked" : ""}> Metrónomo (un clic en cada golpe)</label>
    <div class="pie"><button class="boton borde" id="tpInicial">Volver al inicial</button><button class="boton" id="tpListo">Listo</button></div>`);
  const poner = n => {
    t = n; ponerTempo(c, t);
    $("#tpNum").textContent = t.bpm; $("#tpBarra").value = t.bpm;
    $$("[data-golpes]").forEach(b => { b.classList.toggle("activo", +b.dataset.golpes === t.golpes); b.setAttribute("aria-pressed", +b.dataset.golpes === t.golpes); });
    $("#tpInicial").hidden = !tempos[c.uuid];
    alCambiar();
  };
  poner(t);
  $$("[data-mas]").forEach(b => b.onclick = () => poner({ ...t, bpm: Math.min(220, Math.max(40, t.bpm + +b.dataset.mas)) }));
  $("#tpBarra").oninput = e => poner({ ...t, bpm: +e.target.value });
  $$("[data-golpes]").forEach(b => b.onclick = () => poner({ ...t, golpes: +b.dataset.golpes }));
  const marcar = ahora => {
    if (toques.length && ahora - toques[toques.length - 1] > 2000) toques = [];
    toques = [...toques, ahora].slice(-8);
    const bpm = tempoDeToques(toques);
    $("#tpNota").textContent = bpm ? "Sigue tocando para ajustarlo mejor." : "Sigue tocando…";
    if (bpm) poner({ ...t, bpm });
  };
  $("#tpDedo").onpointerdown = e => marcar(e.timeStamp);
  $("#tpDedo").onclick = e => { if (e.detail === 0) marcar(e.timeStamp); };   // con el teclado
  $("#tpClic").onchange = e => { pref.metronomo = e.target.checked; guardarPref(); };
  $("#tpInicial").onclick = () => { toques = []; ponerTempo(c, null); poner(tempoInicial(c)); };
  $("#tpListo").onclick = cerrarDialogo;
}

/** Pinta en [caja] los acordes con sus controles: ♭ ♯, cejilla y volver a como están escritos. */
function montarAcordes(caja, c, tonoInicial = null) {
  const prep = prepararAcordes(c.acordes, c.tono);
  let tono = prep && tonoInicial && claveDe(tonoInicial) ? tonoInicial : null, cejilla = 0;
  // Tono en que se canta (el de la lista o el de la canción), por si los acordes están escritos en otro.
  const suyo = [tonoInicial, c.tono].find(claveDe) || null;
  // Como están escritos pueden venir dos versiones: «Escuchar» toca solo la del tono que muestra la app.
  const desde = prep ? prep.secciones.slice(0, prep.secciones.indexOf(prep.base)).reduce((n, s) => n + s.lineas.length, 0) : 0;
  const hasta = prep ? desde + prep.base.lineas.length : 0;
  const pintar = () => {
    pararAcordes();
    const actual = tono || prep?.tono, k = prep && claveDe(actual);
    const cambiado = tono || cejilla, vista = prep && acordesTocables(cambiado ? acordesEn(prep, actual, cejilla) : c.acordes, n => !!cambiado || n >= desde && n < hasta);
    const forma = n => ({ t: mod12(k.t - n), menor: k.menor });
    caja.innerHTML = (prep ? `<div class="tono-acordes">
        <button class="mini-tono" data-paso="-1" aria-label="Bajar medio tono">♭</button>
        <div><b>${esc(actual)}</b><small>${tono || cejilla ? "transportado" : "como está escrito"}</small></div>
        <button class="mini-tono" data-paso="1" aria-label="Subir medio tono">♯</button>
        <select aria-label="Cejilla"><option value="0">Sin cejilla</option>${[1, 2, 3, 4, 5, 6, 7].map(n =>
          `<option value="${n}" ${n === cejilla ? "selected" : ""}>Cejilla ${n}: formas de ${esc(nombreClave(forma(n)))}${formaFacil(forma(n)) ? " ★" : ""}</option>`).join("")}</select>
        ${tono || cejilla ? `<button class="enlace" data-original>Original</button>` : ""}
        ${suyo && actual !== suyo ? `<button class="enlace" data-suyo>Pasar a ${esc(suyo)}</button>` : ""}
      </div>${cejilla ? `<div class="nota-cejilla">Con la cejilla en el traste ${cejilla} suena en ${esc(actual)}.</div>` : ""}
      <div class="oir-acordes"><button class="boton tonal" data-oir>${ico("play")}Escuchar</button>
        <button class="boton borde" data-tempo aria-label="Cambiar el tempo"></button>
        <small>o toca un acorde</small></div>` : "")
      + `<pre class="caja-acordes">${vista ? vista.html : esc(c.acordes)}</pre>`;
    caja.querySelectorAll("[data-paso]").forEach(b => b.onclick = () => { tono = moverTono(actual, +b.dataset.paso); pintar(); });
    if (prep) ponerSonido(caja, c, vista.piezas, cejilla);
    if (prep) caja.querySelector(".tono-acordes select").onchange = e => { cejilla = +e.target.value; pintar(); };
    const ps = caja.querySelector("[data-suyo]"); if (ps) ps.onclick = () => { tono = suyo; pintar(); };
    const o = caja.querySelector("[data-original]"); if (o) o.onclick = () => { tono = null; cejilla = 0; pintar(); };
    ajustarAcordes(caja.querySelector("pre"));
  };
  pintar();
}

// ---------- Tono propio de cada canción dentro de una lista (l.tonos: { uuid: tono }) ----------
const tonoEn = (l, c) => l?.tonos?.[c.uuid] || c.tono;
/** La canción tal como se canta en la lista: igual, pero con el tono de la lista y solo las partes elegidas. */
const enLista = (l, c) => ({ ...c, tono: tonoEn(l, c), letra: letraPartes(c.letra, l?.partes?.[c.uuid]) });

// ---------- Partes de una canción (l.partes: { uuid: clave }; igual que en Android: data/Partes.kt) ----------
/*
 * En un popurrí muchas veces se canta solo una fracción: el coro, o una estrofa. La clave guarda cada estrofa elegida
 * como «posición.huella», unidas con «+». La huella sale de cómo empieza la estrofa: si después alguien corrige la letra
 * o agrega una estrofa, se encuentra igual; y si ya no existe, la canción sale completa. Clave vacía = canción completa.
 */
const RE_CORO = /^[\s\/\[(*¡!.–-]*coros?(?:\s*(?:[ivx]+|\d+|final))?[\s\/\])*!.–-]*(?:\(?\s*(?:bis|x\s*\d|\d\s*x|\d+\s*veces)\s*\)?)?[\s.]*(?::(.*))?$/i;
function huellaEstrofa(e) {
  let h = 0x811c9dc5;
  for (const ch of paraBuscar(e).slice(0, 60)) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193);
  return (h >>> 0).toString(36);
}
/** Posiciones de las estrofas que son el coro: las que dicen «Coro» o, si ninguna lo dice, la única que se repite. */
function coroDe(letra) {
  const es = estrofas(letra), r = [], vistos = new Set();
  const cuerpos = es.map(e => {
    const [primera, ...resto] = e.split("\n"), m = RE_CORO.exec(primera.trim());
    return { coro: !!m, texto: paraBuscar(m ? (m[1] || "") + " " + resto.join(" ") : e) };
  });
  cuerpos.forEach((x, i) => {
    if (!x.coro) return;
    if (x.texto) { if (!vistos.has(x.texto)) { vistos.add(x.texto); r.push(i); } }
    // «Coro» solo en su renglón: el coro es la estrofa que sigue. Si el coro ya salió, solo indica repetirlo.
    else if (!r.length && cuerpos[i + 1] && !cuerpos[i + 1].coro) { vistos.add(cuerpos[i + 1].texto); r.push(i, i + 1); }
  });
  if (!r.length) {
    const textos = cuerpos.map(x => x.texto), distintos = [...new Set(textos)];
    const repetidas = distintos.filter(t => textos.indexOf(t) !== textos.lastIndexOf(t));
    if (repetidas.length === 1 && distintos.length > 1) r.push(textos.indexOf(repetidas[0]));
  }
  return r.length < es.length ? r : [];
}
/** Estrofas elegidas → clave. Ninguna o todas = canción completa (""). */
function clavePartes(letra, idx) {
  const es = estrofas(letra), l = [...new Set(idx)].filter(i => i >= 0 && i < es.length).sort((a, b) => a - b);
  return !l.length || l.length === es.length ? "" : l.map(i => i + "." + huellaEstrofa(es[i])).join("+");
}
/** Clave → posiciones en la letra de este teléfono ([] = canción completa). */
function leerPartes(letra, clave) {
  if (!clave || typeof clave !== "string") return [];
  const hs = estrofas(letra).map(huellaEstrofa);
  const l = new Set(clave.split("+").map(p => { const [i, h] = p.split("."); return hs[+i] === h ? +i : hs.indexOf(h); }).filter(i => i >= 0));
  return l.size < hs.length ? [...l].sort((a, b) => a - b) : [];
}
function letraPartes(letra, clave) {
  const idx = leerPartes(letra, clave);
  return idx.length ? idx.map(i => estrofas(letra)[i]).join("\n\n") : letra;
}
const claveCoro = c => clavePartes(c.letra, coroDe(c.letra));
/** «Solo el coro», «2 de 5 estrofas» o "" si va completa. */
function nombrePartes(c, clave) {
  const idx = leerPartes(c.letra, clave);
  if (!idx.length) return "";
  return idx.join() === coroDe(c.letra).join() ? "Solo el coro" : `${idx.length} de ${estrofas(c.letra).length} estrofas`;
}
const chipPartes = (c, clave, falta = false) => estrofas(c.letra).length < 2 ? "" :
  `<button class="tono-lista ${falta ? "falta" : ""}" data-partes="${esc(c.uuid)}" aria-label="Elegir qué partes se cantan">${falta ? "Elegir parte" : esc(nombrePartes(c, clave) || "Completa")}${ico("editar")}</button>`;
function ponerPartes(l, c, clave) {
  l.partes = { ...(l.partes || {}) };
  if (clave) l.partes[c.uuid] = clave; else delete l.partes[c.uuid];
  guardarListas();
}
/** Casillas para elegir qué estrofas de [c] se cantan. */
function dialogoPartes(c, clave, donde, alElegir, vacio = false) {
  const es = estrofas(c.letra), coro = coroDe(c.letra), elegidas = leerPartes(c.letra, clave);
  const on = i => elegidas.length ? elegidas.includes(i) : !vacio;
  abrirDialogo(`<h3>¿Qué parte cantan?</h3>
    <p>«${esc(c.titulo)}», solo en ${esc(donde)}. La canción original no cambia.</p>
    <div class="acciones-partes">${coro.length ? `<button class="boton tonal" id="ptCoro">Solo el coro</button>` : ""}<button class="boton tonal" id="ptTodas">Completa</button><button class="boton tonal" id="ptNinguna">Quitar marcas</button></div>
    <div class="lista-partes">${es.map((e, i) => { const ls = e.split("\n").filter(x => x.trim()); return `<label><input type="checkbox" class="check" data-pt-i="${i}" ${on(i) ? "checked" : ""}>
      <span><b>${i + 1}${coro.includes(i) ? " · Coro" : ""}</b><small>${ls.slice(0, 3).map(esc).join("<br>")}${ls.length > 3 ? " …" : ""}</small></span></label>`; }).join("")}</div>
    <div class="pie"><button class="boton borde" id="ptNo">Cancelar</button><button class="boton" id="ptSi">Guardar</button></div>`);
  const marcar = f => $$("[data-pt-i]").forEach(x => { x.checked = f(+x.dataset.ptI); });
  if ($("#ptCoro")) $("#ptCoro").onclick = () => marcar(i => coro.includes(i));
  $("#ptTodas").onclick = () => marcar(() => true);
  $("#ptNinguna").onclick = () => marcar(() => false);
  $("#ptNo").onclick = cerrarDialogo;
  $("#ptSi").onclick = () => {
    const idx = $$("[data-pt-i]").filter(x => x.checked).map(x => +x.dataset.ptI);
    if (!idx.length) { aviso("Marca por lo menos una parte"); return; }
    const k = clavePartes(c.letra, idx);
    cerrarDialogo(); aviso(nombrePartes(c, k) || "Canción completa"); alElegir(k);
  };
}
function ponerTono(l, c, tono) {
  l.tonos = { ...(l.tonos || {}) };
  if (!tono || tono === c.tono) delete l.tonos[c.uuid]; else l.tonos[c.uuid] = tono;
  guardarListas();
}
function dialogoTono(l, c, alCambiar) {
  const menor = (c.tono || "").endsWith(" menor"), actual = tonoEn(l, c);
  abrirDialogo(`<h3>¿En qué tono la cantan?</h3>
    <p>«${esc(c.titulo)}», solo en la lista «${esc(l.nombre)}». La canción original no cambia${c.tono ? ` (${esc(c.tono)})` : ""}.</p>
    <div class="rejilla-tonos">${NOTAS.map(n => { const t = n + (menor ? " menor" : ""); return `<button data-t="${t}" class="${t === actual ? "activo" : ""}">${esc(t.replace(" menor", "m"))}${t === c.tono ? "<small>original</small>" : ""}</button>`; }).join("")}</div>
    <div class="pie">${actual !== c.tono ? `<button class="boton borde" id="tOriginal">Volver al original</button>` : ""}<button class="boton" id="tNo">Cerrar</button></div>`);
  const poner = t => { ponerTono(l, c, t); cerrarDialogo(); aviso(t && t !== c.tono ? `En esta lista: ${t}` : "Tono original"); alCambiar(); };
  $$(".rejilla-tonos [data-t]").forEach(b => b.onclick = () => poner(b.dataset.t));
  $("#tNo").onclick = cerrarDialogo;
  if ($("#tOriginal")) $("#tOriginal").onclick = () => poner(null);
}

// ---------- Página de Facebook ----------
const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61597178616953";
let ofrecerFacebook = null;

/** Copia la canción (con su código) y abre la página de Facebook para pegarla en una publicación. */
/** [texto] ya preparado: el iPhone solo deja copiar justo en el momento del toque. */
function compartirEnFacebook(texto) {
  navigator.clipboard.writeText(texto)
    .then(() => aviso("Canción copiada. En la página crea una publicación y pega el texto."))
    .catch(() => aviso("Abre la canción › Compartir › Copiar el mensaje, y pégalo en la página."));
  if (!window.open(FACEBOOK_URL, "_blank")) location.href = FACEBOOK_URL;
}

async function dialogoFacebook(c) {
  const texto = await textoCancion(c);
  abrirDialogo(`<h3>¿La compartes en Facebook?</h3>
    <p>«${esc(c.titulo)}» quedó guardada. Compártela en la página de Corario Abel para que los demás la agreguen a su app.</p>
    <p>Corario copia la canción con su código y abre la página: allí crea una publicación y pega el texto.</p>
    <div class="pie"><button class="boton borde" id="fbNo">Ahora no</button><button class="boton" id="fbSi">Compartir en Facebook</button></div>`);
  $("#fbNo").onclick = cerrarDialogo;
  $("#fbSi").onclick = () => { cerrarDialogo(); compartirEnFacebook(texto); };
}

// ---------- Pantalla: Detalle ----------
function pantallaDetalle(uuid, idLista = null) {
  const c = porUuid(uuid);
  const deLista = idLista != null ? listas.find(x => String(x.id) === String(idLista)) : null;
  const tonoLista = c && deLista && tonoEn(deLista, c) !== c.tono ? tonoEn(deLista, c) : null;
  if (!c) { location.replace("#/"); return; }
  const temas = listaTemas(c);
  app.innerHTML = barra("", botonAtras(),
    `<button class="icono ${c.favorita ? "on" : ""}" id="fav" aria-label="Favorita">${ico(c.favorita ? "estrella" : "estrellaVacia")}</button>
     <button class="icono" data-ir="#/editar/${encodeURIComponent(c.uuid)}" aria-label="Editar">${ico("editar")}</button>
     <button class="icono" id="compartir" aria-label="Compartir">${ico("compartir")}</button>
     <button class="icono" id="mas" aria-label="Más opciones">${ico("menu")}</button>`) +
    `<main class="pagina detalle">
      <h2>${esc(c.titulo)}</h2>
      <div class="datos">
        ${c.tono ? `<span class="dato fuerte">${esc(c.tono)}</span>` : ""}
        ${tonoLista ? `<span class="dato fuerte">En la lista: ${esc(tonoLista)}</span>` : ""}
        ${deLista && nombrePartes(c, deLista.partes?.[c.uuid]) ? `<span class="dato fuerte">En la lista: ${esc(nombrePartes(c, deLista.partes[c.uuid]).toLowerCase())}</span>` : ""}
        ${c.ritmo ? `<span class="dato">${esc(c.ritmo)}</span>` : ""}
        ${c.numero != null ? `<span class="dato">Nº ${c.numero}</span>` : ""}
        ${c.tipo ? `<span class="dato">${esc(c.tipo)}</span>` : ""}
        ${c.autor ? `<span class="dato">${esc(c.autor)}</span>` : ""}
        ${c.inmodificable ? `<span class="dato">🔒 Inmodificable</span>` : ""}
      </div>
      ${temas.length ? `<div class="datos">${temas.map(t => `<span class="dato" style="background:none;border:1px solid var(--borde)">${esc(t)}</span>`).join("")}</div>` : ""}
      <div class="historial-cancion">${ico("reloj")}<span>${esc(resumenHistorial(c.uuid) || "Aún no está en tu historial")}</span>
        <button class="enlace" id="cantada">${(historial[c.uuid] || []).includes(hoyIso()) ? "Quitar la de hoy" : "Cantada hoy"}</button></div>
      <div class="acciones">
        <button class="boton" data-ir="#/proyectar/c/${encodeURIComponent(c.uuid)}">${ico("proyectar")}Proyectar</button>
        ${c.link
          ? `<a class="boton tonal" href="${esc(/^https?:\/\//.test(c.link) ? c.link : "https://" + c.link)}" target="_blank" rel="noopener">${ico("play")}Escuchar / ver</a>`
          : `<a class="boton tonal" href="${esc(youtube(c))}" target="_blank" rel="noopener">${ico("buscar")}Buscar en YouTube</a>`}
        ${!c.acordes ? "" : esLinkAcordes(c.acordes)
          ? `<a class="boton borde" href="${esc(/^https?:\/\//i.test(c.acordes.trim()) ? c.acordes.trim() : "https://" + c.acordes.trim())}" target="_blank" rel="noopener">${ico("nota")}Ver acordes</a>`
          : `<button class="boton borde" id="verAcordes">${ico("nota")}Ver acordes</button>`}
        ${(c.acordes || "").trim() ? "" : `<button class="boton borde" id="pedirIA">${ico("ia")}Pedir acordes a la IA</button>`}
      </div>
      ${c.acordes && !esLinkAcordes(c.acordes) ? `<div id="cajaAcordes" hidden></div>` : ""}
      <div class="tam"><button id="menos">A−</button><button id="masA">A+</button></div>
      <div class="letra">${esc(c.letra)}</div>
    </main>`;
  $("#fav").onclick = () => { c.favorita = !c.favorita; guardarCanciones(); pantallaDetalle(uuid, idLista); aviso(c.favorita ? "Agregada a favoritas" : "Quitada de favoritas"); };
  $("#compartir").onclick = () => menuCompartir("Compartir «" + c.titulo + "»", con => textoCancion(c, con));
  if (ofrecerFacebook === c.uuid) { ofrecerFacebook = null; setTimeout(() => dialogoFacebook(c), 300); }
  if ($("#verAcordes")) $("#verAcordes").onclick = () => {
    const caja = $("#cajaAcordes"); caja.hidden = !caja.hidden;
    $("#verAcordes").innerHTML = ico("nota") + (caja.hidden ? "Ver acordes" : "Ocultar acordes");
    if (!caja.hidden && !caja.innerHTML) montarAcordes(caja, c, tonoLista);
  };
  if ($("#pedirIA")) $("#pedirIA").onclick = () => pedirAcordesIA(c, () => ir("#/editar/" + encodeURIComponent(c.uuid)));
  $("#cantada").onclick = () => {
    if ((historial[c.uuid] || []).includes(hoyIso())) desmarcarHoy(c.uuid); else marcarCantadas([c.uuid]);
    const y = scrollY; pantallaDetalle(uuid, idLista); scrollTo(0, y);
  };
  const tam = d => { pref.tamLetra = Math.min(36, Math.max(13, pref.tamLetra + d)); guardarPref(); aplicarTema(); };
  $("#menos").onclick = () => tam(-2);
  $("#masA").onclick = () => tam(2);
  $("#mas").onclick = () => menu(null, [
    { icono: "agregarLista", texto: "Agregar a una lista", accion: () => dialogoAgregarALista([c.uuid]) },
    { icono: "qr", texto: "Código QR", nota: "Para pasarla a otro teléfono", accion: async () => dialogoQR("QR de «" + c.titulo + "»", enlaceWeb(await codificar({ v: 1, c: [aCompartida(c)] }))) },
    { icono: "copiar", texto: "Copiar la letra", accion: () => copiar(c.titulo + "\n\n" + c.letra) },
    { icono: "borrar", texto: "Borrar canción", accion: async () => {
      if (!(await confirmar("¿Borrar «" + c.titulo + "»?", "Se quita de este teléfono y de tus listas. Esto no se puede deshacer.", "Borrar", true))) return;
      canciones = canciones.filter(x => x.uuid !== c.uuid); indice.delete(c.uuid);
      listas.forEach(l => { l.canciones = l.canciones.filter(u => u !== c.uuid); });
      guardarCanciones(); guardarListas(); aviso("Canción borrada"); location.replace("#/");
    } },
  ]);
}

function dialogoAgregarALista(uuids) {
  if (!listas.length) {
    nuevaLista(l => { agregarA(l, uuids); });
    return;
  }
  menu("Agregar a una lista", [
    ...listas.map(l => ({ icono: "lista", texto: l.nombre, nota: [l.fecha, numCanciones(l) + " canciones"].filter(Boolean).join(" · "), accion: () => agregarA(l, uuids) })),
    { icono: "mas", texto: "Nueva lista…", accion: () => nuevaLista(l => agregarA(l, uuids)) },
  ]);
}
function agregarA(l, uuids) {
  const nuevos = uuids.filter(u => !l.canciones.includes(u));
  l.canciones.push(...nuevos); guardarListas();
  aviso(nuevos.length ? `Agregada a «${l.nombre}»` : "Ya estaba en la lista");
}

// ---------- Pantalla: Editar / Nueva ----------
/** Canciones cuyo título coincide o se parece al que se escribe (sin tildes ni mayúsculas). Igual que en Android. */
function cancionesParecidas(titulo) {
  const q = paraBuscar(titulo);
  if (q.length < 4) return [];
  return canciones.map(c => {
    const t = paraBuscar(c.titulo);
    const p = t === q ? 0 : t.startsWith(q) ? 1 : t.includes(q) ? 2 : t.length >= 4 && q.includes(t) ? 3 : -1;
    return [p, c];
  }).filter(([p]) => p >= 0).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([, c]) => c);
}

function pantallaEditar(uuid) {
  const esNueva = uuid === "nueva";
  const c = esNueva ? { titulo: "", numero: null, autor: "", tipo: null, tono: "", ritmo: null, temas: "", letra: "", link: "", acordes: "" } : porUuid(uuid);
  if (!c) { location.replace("#/"); return; }
  const todosTemas = [...new Set(canciones.flatMap(listaTemas))].sort((a, b) => a.localeCompare(b, "es"));
  const opts = (ops, val, vacio) => `<option value="">${vacio}</option>` + ops.map(o => `<option ${o === val ? "selected" : ""}>${esc(o)}</option>`).join("");
  app.innerHTML = barra(esNueva ? "Nueva canción" : "Editar canción", `<button class="icono" data-atras="#/" aria-label="Cancelar">${ico("cerrar")}</button>`,
    `${esNueva ? `<button class="boton borde" id="verificar" style="margin-right:6px">Verificar</button>` : ""}<button class="boton" id="guardar" style="margin-right:6px">Guardar</button>`) +
    `<main class="pagina form" style="padding-bottom:40px">
      <div class="campo" id="wTitulo"><label>Título <b>*</b></label><input id="eTitulo" value="${esc(c.titulo)}" autocapitalize="words" autocomplete="off"></div>
      <div id="parecidas"></div>
      <div class="dos">
        <div class="campo" id="wTono"><label>Tono ${esNueva ? "<b>*</b>" : ""}</label><select id="eTono">${opts(TONOS.includes(c.tono) || !c.tono ? TONOS : [c.tono, ...TONOS], c.tono, "Elegir")}</select></div>
        <div class="campo" id="wRitmo"><label>Ritmo ${esNueva ? "<b>*</b>" : ""}</label><select id="eRitmo">${opts(RITMOS, c.ritmo, "Elegir")}</select></div>
      </div>
      <div class="dos">
        <div class="campo"><label>Nº himnario</label><input id="eNumero" type="number" inputmode="numeric" value="${c.numero ?? ""}"></div>
        <div class="campo"><label>Tipo</label><select id="eTipo">${opts(["Manantial", "Coro"], c.tipo, "Sin definir")}</select></div>
      </div>
      <div class="campo"><label>Autor o referencia</label><input id="eAutor" value="${esc(c.autor || "")}" placeholder="Ej. Salmo 117"></div>
      <div class="campo"><label>Link de la canción</label>
        <div class="con-boton"><input id="eLink" type="url" inputmode="url" value="${esc(c.link || "")}" placeholder="https://www.youtube.com/…" autocapitalize="off">
        <button class="icono" id="buscarYT" aria-label="Buscar en YouTube">${ico("buscar")}</button></div>
        <span class="nota">Donde se puede escuchar o ver la canción. La lupa la busca en YouTube.</span></div>
      <div class="campo"><label>Acordes (link o escritos)</label>
        <div class="con-boton"><textarea id="eAcordes" class="acordes" rows="3" placeholder="https://… o escribe los acordes" autocapitalize="off" spellcheck="false">${esc(c.acordes || "")}</textarea>
        <button class="icono" id="buscarAcordes" aria-label="Buscar acordes en internet">${ico("buscar")}</button></div>
        <span class="nota">Pega el link de una página con los acordes, o escríbelos aquí (por ejemplo, la propuesta en otro tono para voces de mujeres).</span>
        <button type="button" class="boton tonal" id="pedirIA" style="margin-top:8px">${ico("ia")}Pedir acordes a la IA</button></div>
      <div class="campo"><label>Temas</label><input id="eTemas" value="${esc(c.temas || "")}" placeholder="Separados por coma">
        <div class="chips" id="chipsTemas" style="margin-top:6px"></div></div>
      <div class="campo" id="wLetra"><label>Letra <b>*</b></label>
        <textarea id="eLetra" placeholder="Deja una línea en blanco entre estrofas">${esc(c.letra)}</textarea>
        <span class="nota" id="nEstrofas"></span></div>
      <label class="fila-check inmodificable"><input type="checkbox" id="eFija" ${c.inmodificable ? "checked" : ""}>
        <span><b>🔒 Inmodificable</b><small>Al actualizar la base de canciones se reemplazan todas, excepto las que tienen esta marca. Si no quieres perder tus cambios en esta canción, márcala.</small></span></label>
    </main>`;
  const eTemas = $("#eTemas");
  const pintarChips = () => {
    const sel = new Set(eTemas.value.split(",").map(t => t.trim()).filter(Boolean));
    $("#chipsTemas").innerHTML = todosTemas.map(t => `<button type="button" class="chip ${sel.has(t) ? "on" : ""}" data-t="${esc(t)}">${esc(t)}</button>`).join("");
    $$("#chipsTemas .chip").forEach(b => b.onclick = () => {
      const s = eTemas.value.split(",").map(t => t.trim()).filter(Boolean);
      const t = b.dataset.t, i = s.indexOf(t);
      if (i >= 0) s.splice(i, 1); else s.push(t);
      eTemas.value = s.join(", "); pintarChips();
    });
  };
  pintarChips(); eTemas.oninput = pintarChips;
  const contar = () => { const n = estrofas($("#eLetra").value).length; $("#nEstrofas").textContent = n ? `Al proyectar se verá en ${n} pantalla${n > 1 ? "s" : ""}.` : ""; };
  contar(); $("#eLetra").oninput = contar;
  // Aviso inmediato si la canción ya existe, para no llenar todo el formulario en vano.
  if (esNueva) {
    const avisar = () => {
      const p = cancionesParecidas($("#eTitulo").value);
      $("#parecidas").innerHTML = p.length ? `<div class="parecidas"><b>⚠ ${p.length === 1 ? "Parece que esta canción ya existe:" : "Ya existen canciones con un título parecido:"}</b>
        ${p.map(x => `<div class="item-lista" data-ir="#/c/${encodeURIComponent(x.uuid)}"><div class="insignia">${esc((x.tono || "?").replace(" menor", "m"))}</div>
          <div class="info"><div class="titulo">${esc(x.titulo)}</div><div class="sub">${esc([x.numero != null ? "Nº " + x.numero : null, x.ritmo, (x.letra.split("\n").find(s => s.trim()) || "").trim()].filter(Boolean).join(" · "))}</div></div>
          <span class="ver">Ver</span></div>`).join("")}
        <small>Si es otra canción con nombre parecido, sigue llenando el formulario.</small></div>` : "";
    };
    $("#eTitulo").addEventListener("input", avisar);
    // Botón Verificar: ¿ya hay una canción con este título exacto? (sin importar mayúsculas, tildes ni signos)
    $("#verificar").onclick = () => {
      const t = $("#eTitulo").value.trim();
      if (!t) { aviso("Primero escribe el título"); $("#eTitulo").focus(); return; }
      const iguales = canciones.filter(x => paraBuscar(x.titulo) === paraBuscar(t));
      abrirDialogo(iguales.length
        ? `<h3>Ya existe esta canción</h3><p>Ya tienes una canción con ese título. Tócala para verla; no hace falta crearla de nuevo.</p>
          ${iguales.map(x => `<div class="item-lista" data-uuid="${esc(x.uuid)}"><div class="insignia">${esc((x.tono || "?").replace(" menor", "m"))}</div>
            <div class="info"><div class="titulo">${esc(x.titulo)}</div><div class="sub">${esc([x.numero != null ? "Nº " + x.numero : null, x.ritmo].filter(Boolean).join(" · "))}</div></div>
            <span class="ver">Ver</span></div>`).join("")}
          <div class="pie"><button class="boton" id="vOk">Cerrar</button></div>`
        : `<h3>✓ No existe</h3><p>No hay ninguna canción con el título «${esc(t)}». Puedes seguir llenando el formulario y guardarla.</p>
          <div class="pie"><button class="boton" id="vOk">Seguir</button></div>`);
      $("#vOk").onclick = cerrarDialogo;
      document.querySelectorAll(".item-lista[data-uuid]").forEach(el => el.onclick = () => { cerrarDialogo(); ir("#/c/" + encodeURIComponent(el.dataset.uuid)); });
    };
  }
  $("#eNumero").oninput = e => { if (e.target.value && !$("#eTipo").value) $("#eTipo").value = "Manantial"; };
  $("#buscarYT").onclick = () => window.open(youtube({ titulo: $("#eTitulo").value, autor: $("#eAutor").value }), "_blank");
  $("#buscarAcordes").onclick = () => {
    const t = $("#eTitulo").value.trim(); if (!t) { aviso("Primero escribe el título"); return; }
    window.open("https://www.google.com/search?q=" + encodeURIComponent("acordes " + t), "_blank");
  };
  $("#pedirIA").onclick = () => {
    if (!$("#eTitulo").value.trim()) { aviso("Primero escribe el título"); return; }
    pedirAcordesIA({ titulo: $("#eTitulo").value, autor: $("#eAutor").value, link: $("#eLink").value });
  };
  $("#guardar").onclick = () => {
    const v = id => $(id).value.trim();
    const d = {
      titulo: v("#eTitulo"), tono: v("#eTono"), ritmo: v("#eRitmo") || null, numero: v("#eNumero") ? parseInt(v("#eNumero"), 10) : null,
      tipo: v("#eTipo") || null, autor: v("#eAutor") || null, link: v("#eLink") || null,
      acordes: $("#eAcordes").value.replace(/\s+$/, "") || null,
      temas: v("#eTemas").split(",").map(t => t.trim()).filter(Boolean).join(", "), letra: $("#eLetra").value.replace(/\s+$/, ""),
      inmodificable: $("#eFija").checked,
    };
    const faltan = [];
    const marca = (id, mal, nombre) => { $(id).classList.toggle("error", mal); if (mal) faltan.push(nombre); };
    marca("#wTitulo", !d.titulo, "título");
    marca("#wTono", esNueva && !d.tono, "tono");
    marca("#wRitmo", esNueva && !d.ritmo, "ritmo");
    marca("#wLetra", !d.letra, "letra");
    if (faltan.length) { aviso("Falta: " + faltan.join(", ")); return; }
    if (esNueva) {
      const n = { uuid: nuevoUuid(), etiqueta: null, ...d, origen: "propia", favorita: false, actualizado: Date.now() };
      canciones.push(n); indexar(n); guardarCanciones();
      ofrecerFacebook = n.uuid;   // su pantalla pregunta si la quiere compartir en la página de Facebook
      aviso("Canción creada"); location.replace("#/c/" + encodeURIComponent(n.uuid));
    } else {
      Object.assign(c, d, { actualizado: Date.now(), origen: c.origen === "catalogo" ? "editada" : c.origen });
      indexar(c); guardarCanciones(); aviso("Cambios guardados"); atras("#/c/" + encodeURIComponent(c.uuid));
    }
  };
}

// ---------- Pantallas: Listas ----------
function nuevaLista(despues) {
  abrirDialogo(`<h3>Nueva lista</h3><div class="form" style="padding:0">
    <div class="campo"><label>Nombre</label><input id="lNombre" placeholder="Ej. Culto dominical"></div>
    <div class="campo"><label>Fecha</label><input id="lFecha" value="${esc(hoy())}"></div></div>
    <div class="pie"><button class="boton borde" id="lNo">Cancelar</button><button class="boton" id="lSi">Crear</button></div>`);
  setTimeout(() => $("#lNombre")?.focus(), 50);
  $("#lNo").onclick = cerrarDialogo;
  $("#lSi").onclick = () => {
    const nombre = $("#lNombre").value.trim(); if (!nombre) { aviso("Escribe un nombre"); return; }
    const l = { id: Date.now(), nombre, fecha: $("#lFecha").value.trim(), canciones: [], creada: Date.now() };
    listas.unshift(l); guardarListas(); cerrarDialogo();
    if (despues) despues(l); else ir("#/lista/" + l.id);
  };
}

function pantallaListas() {
  app.innerHTML = barra("Listas", "",
    `<button class="icono" id="recibirQR" aria-label="Recibir una lista">${ico("descargar")}</button>
     <button class="icono" data-ir="#/historial" aria-label="Historial de canciones cantadas">${ico("reloj")}</button>`) + `<main class="pagina">
    <button class="tarjeta-ia" data-ir="#/popurri">${ico("ia")}<span><b>Crear popurrí con IA</b><small>Con canciones completas o con partes de ellas; yo propongo las que empalman</small></span>${ico("der")}</button>
    ${listas.length ? listas.map(l => `<div class="item-lista" data-ir="#/lista/${l.id}">
        <div class="insignia">${ico("lista")}</div>
        <div class="info"><div class="titulo">${esc(l.nombre)}</div><div class="sub">${esc([l.fecha, numCanciones(l) === 1 ? "1 canción" : numCanciones(l) + " canciones"].filter(Boolean).join(" · "))}</div></div>
      </div>`).join("")
      : `<div class="vacio">${ico("lista")}<p>Aún no tienes listas.<br>Crea una para el próximo servicio con el botón +.</p></div>`}
    </main><div class="flotantes"><button class="fab" id="nueva" aria-label="Nueva lista">${ico("mas")}</button></div>`;
  $("#nueva").onclick = () => nuevaLista();
  $("#recibirQR").onclick = () => {
    abrirDialogo(`<h3>Recibir una lista</h3>
      <p><b>Por WhatsApp:</b> copia el mensaje completo que te enviaron (el que trae el código CORARIO1) y tócalo aquí:</p>
      <div class="acciones" style="margin:6px 0 12px"><button class="boton" id="qrPegar">${ico("copiar")}Pegar el mensaje</button></div>
      <p><b>Con código QR:</b></p>
      <ol><li>Abre la <b>cámara</b> del ${esIOS ? "iPhone" : "teléfono"} y apunta al código QR que te muestran.</li>
      <li>Toca el aviso amarillo que aparece: se abre Corario con las canciones de la lista.</li>
      <li>Toca <b>Agregar a mi biblioteca</b>.</li></ol>
      <p>Si tienes Corario instalado en la pantalla de inicio y el código se abrió en Safari, toca allí <b>Copiar código</b> y pégalo en Corario › Importar (la flecha hacia abajo en Canciones).</p>
      <div class="pie"><button class="boton" id="qrOk">Entendido</button></div>`);
    $("#qrOk").onclick = cerrarDialogo;
    $("#qrPegar").onclick = () => ir("#/importar");
  };
}

function pantallaLista(id) {
  const l = listas.find(x => String(x.id) === String(id));
  if (!l) { location.replace("#/listas"); return; }
  // Entradas válidas en orden: indicaciones y canciones que existen.
  const orden = l.canciones.filter(e => esNota(e) || porUuid(e));
  const cs = cancionesDe(l);
  let n = 0;
  const filas = orden.map((e, i) => {
    const ctrl = `<button class="mini" data-sube="${i}" ${i === 0 ? "disabled" : ""} aria-label="Subir">${ico("arriba")}</button>
      <button class="mini" data-baja="${i}" ${i === orden.length - 1 ? "disabled" : ""} aria-label="Bajar">${ico("bajar")}</button>
      <button class="mini" data-quita="${i}" aria-label="Quitar">${ico("cerrar")}</button>`;
    if (esNota(e)) {
      return `<div class="item-lista nota-lista"><span class="num">${ico("editar")}</span>
        <div class="info" data-nota="${i}"><div class="texto-nota">${esc(textoNota(e))}</div></div>${ctrl}</div>`;
    }
    const c = porUuid(e);
    return `<div class="item-lista"><span class="num">${++n}</span>
      <div class="info" data-ir="#/c/${encodeURIComponent(c.uuid)}/${l.id}"><div class="titulo">${esc(c.titulo)}</div>
        <div class="sub"><button class="tono-lista" data-tono-lista="${esc(c.uuid)}" aria-label="Cambiar el tono en esta lista">${esc(tonoEn(l, c) || "Tono")}${ico("editar")}</button>${chipPartes(c, l.partes?.[c.uuid])}${esc([tonoEn(l, c) !== c.tono && c.tono && "original " + c.tono, c.ritmo].filter(Boolean).join(" · "))}</div></div>${ctrl}</div>`;
  }).join("");
  app.innerHTML = barra(esc(l.nombre), botonAtras("#/listas"),
    `<button class="icono" id="nota" aria-label="Agregar indicación">${ico("editar")}</button>
     <button class="icono" id="proy" ${cs.length ? "" : "disabled"} aria-label="Proyectar la lista">${ico("proyectar")}</button>
     <button class="icono" id="comp" ${cs.length ? "" : "disabled"} aria-label="Compartir">${ico("compartir")}</button>
     <button class="icono" id="mas" aria-label="Más">${ico("menu")}</button>`) +
    `<main class="pagina">
      ${cs.length ? `<div class="barra-marcas">${ico("lista")}<b>${cs.length === 1 ? "1 canción" : cs.length + " canciones"}${l.fecha ? " · " + esc(l.fecha) : ""}</b>
        <button class="boton" data-ir="#/lista/${l.id}/letras">${ico("libro")}Letras</button></div>`
        : l.fecha ? `<div class="conteo">${esc(l.fecha)}</div>` : ""}
      ${orden.length ? filas
        : `<div class="vacio">${ico("nota")}<p>La lista está vacía.<br>Toca + para agregar canciones, o el lápiz para escribir una indicación.</p></div>`}
    </main><div class="flotantes"><button class="fab" data-ir="#/lista/${l.id}/armar" aria-label="Agregar canciones">${ico("mas")}</button></div>`;
  const guardarOrden = () => { l.canciones = orden; guardarListas(); pantallaLista(id); };
  $$("[data-sube]").forEach(b => b.onclick = () => { const i = +b.dataset.sube; [orden[i - 1], orden[i]] = [orden[i], orden[i - 1]]; guardarOrden(); });
  $$("[data-baja]").forEach(b => b.onclick = () => { const i = +b.dataset.baja; [orden[i + 1], orden[i]] = [orden[i], orden[i + 1]]; guardarOrden(); });
  $$("[data-quita]").forEach(b => b.onclick = () => { orden.splice(+b.dataset.quita, 1); guardarOrden(); });
  const editarNota = i => {
    const previa = i >= 0 ? textoNota(orden[i]) : "";
    abrirDialogo(`<h3>${i >= 0 ? "Editar indicación" : "Nueva indicación"}</h3>
      <p>Una nota para el grupo dentro de la lista, por ejemplo: «Ofrenda», «Pasa el pastor», «Repetir el coro».</p>
      <textarea id="nTexto" style="min-height:90px">${esc(previa)}</textarea>
      <div class="pie"><button class="boton borde" id="nNo">Cancelar</button><button class="boton" id="nSi">Guardar</button></div>`);
    setTimeout(() => $("#nTexto")?.focus(), 50);
    $("#nNo").onclick = cerrarDialogo;
    $("#nSi").onclick = () => {
      const t = $("#nTexto").value.trim(); if (!t) { aviso("Escribe la indicación"); return; }
      if (i >= 0) orden[i] = crearNota(t); else orden.push(crearNota(t));
      cerrarDialogo(); guardarOrden();
    };
  };
  $$("[data-tono-lista]").forEach(b => b.onclick = e => {
    e.stopPropagation(); e.preventDefault();
    dialogoTono(l, porUuid(b.dataset.tonoLista), () => { const y = scrollY; pantallaLista(id); scrollTo(0, y); });
  });
  $$("[data-partes]").forEach(b => b.onclick = e => {
    e.stopPropagation(); e.preventDefault();
    const c = porUuid(b.dataset.partes);
    dialogoPartes(c, l.partes?.[c.uuid], `la lista «${l.nombre}»`, k => { ponerPartes(l, c, k); const y = scrollY; pantallaLista(id); scrollTo(0, y); });
  });
  $("#nota").onclick = () => editarNota(-1);
  $$("[data-nota]").forEach(d => d.onclick = () => editarNota(+d.dataset.nota));
  $("#proy").onclick = () => ir("#/proyectar/l/" + l.id);
  $("#comp").onclick = () => menuCompartir("Compartir «" + l.nombre + "»", con => textoLista(l, cs, con));
  $("#mas").onclick = () => menu(null, [
    ...(cs.length ? [
      { icono: "qr", texto: "Mostrar código QR", nota: "Los músicos lo escanean y reciben la lista al instante", accion: async () => dialogoQR("QR de «" + l.nombre + "»", enlaceWeb(await codificar(paqueteLista(l, cs, true)))) },
      { icono: "cantada", texto: "Marcar como cantada hoy", nota: "Anota sus canciones en el historial", accion: () => { marcarCantadas(cs.map(c => c.uuid)); aviso(`Anotadas en el historial: ${cs.length} canciones`); } },
    ] : []),
    { icono: "editar", texto: "Cambiar nombre o fecha", accion: () => {
      abrirDialogo(`<h3>Editar lista</h3><div class="form" style="padding:0">
        <div class="campo"><label>Nombre</label><input id="lNombre" value="${esc(l.nombre)}"></div>
        <div class="campo"><label>Fecha</label><input id="lFecha" value="${esc(l.fecha)}"></div></div>
        <div class="pie"><button class="boton borde" id="lNo">Cancelar</button><button class="boton" id="lSi">Guardar</button></div>`);
      $("#lNo").onclick = cerrarDialogo;
      $("#lSi").onclick = () => { l.nombre = $("#lNombre").value.trim() || l.nombre; l.fecha = $("#lFecha").value.trim(); guardarListas(); cerrarDialogo(); pantallaLista(id); };
    } },
    { icono: "borrar", texto: "Borrar la lista", nota: "Las canciones no se borran", accion: async () => {
      if (!(await confirmar("¿Borrar la lista «" + l.nombre + "»?", "Las canciones siguen en tu biblioteca.", "Borrar", true))) return;
      listas = listas.filter(x => x !== l); guardarListas(); location.replace("#/listas");
    } },
  ]);
}

/**
 * Armador de listas: igual que el listado principal (búsqueda, colecciones, tono, ritmo, tema, mantener oprimida
 * para ver el mismo tono y ritmo, flechas de tono y X), pero tocar una canción la agrega a la lista o la quita.
 */
let FA = { ...FILTROS_INICIALES };
let armadorDe = null;
function pantallaArmador(id) {
  const l = listas.find(x => String(x.id) === String(id));
  if (!l) { location.replace("#/listas"); return; }
  if (armadorDe !== l.id) { FA = { ...FILTROS_INICIALES }; armadorDe = l.id; }
  alTocarCancion = u => {
    const i = l.canciones.indexOf(u);
    if (i >= 0) l.canciones.splice(i, 1); else l.canciones.push(u);
    guardarListas();
    aviso((i >= 0 ? "Quitada: " : "Agregada: ") + porUuid(u).titulo);
    pintarArmador(l);
  };
  alMantenerCancion = c => { FA = filtrosMismoTono(c, FA); try { navigator.vibrate?.(30); } catch { /* nada */ } pantallaArmador(id); window.scrollTo(0, 0); };
  const activo = FA.referencia && FA.tono;
  const tonos = [...new Set(canciones.map(c => c.tono).filter(Boolean))].sort((a, b) => ordenTono(a) - ordenTono(b));
  const temas = [...new Set(canciones.flatMap(listaTemas))].sort((a, b) => a.localeCompare(b, "es"));
  const chipSel = (idSel, etiqueta, valor, ops) =>
    `<label class="chip sel ${valor ? "on" : ""}"><span>${esc(valor || etiqueta)}</span>${ico("bajar")}<select id="${idSel}" aria-label="${etiqueta}">${opcionesSelect(etiqueta, valor, ops)}</select></label>`;
  const hayFA = JSON.stringify(FA) !== JSON.stringify(FILTROS_INICIALES);
  app.innerHTML = barra("Agregar a «" + esc(l.nombre) + "»", `<button class="icono" data-atras="#/lista/${l.id}" aria-label="Cerrar">${ico("cerrar")}</button>`,
    `<button class="boton" data-atras="#/lista/${l.id}" style="margin-right:6px">Listo</button>`) +
    `<main class="pagina">
      <div class="tonos ${activo ? "activo" : ""}">
        <button class="flecha" id="aMenos" ${activo ? "" : "disabled"} aria-label="Bajar un tono">${ico("izq")}</button>
        <div class="centro">${activo
          ? `<b>${esc([FA.tono, FA.ritmo].filter(Boolean).join(" · "))}</b><small>a partir de «${esc(FA.referencia)}»</small>`
          : `<span class="ayudita">Mantén oprimida una canción para ver las de su mismo tono y ritmo</span>`}</div>
        <button class="flecha" id="aMas" ${activo ? "" : "disabled"} aria-label="Subir un tono">${ico("der")}</button>
      </div>
      <div class="caja buscador">${ico("buscar")}
        <input id="aq" type="search" placeholder="Título, número o una frase de la letra" value="${esc(FA.texto)}" autocomplete="off" enterkeyhint="search">
      </div>
      <div class="caja segmentos">${COLECCIONES.map((nombre, i) => `<button data-acol="${i}" class="${FA.coleccion === i ? "on" : ""}">${nombre}</button>`).join("")}</div>
      <div class="caja fila">
        ${chipSel("aTono", "Tono", FA.tono, tonos)}
        ${chipSel("aRitmo", "Ritmo", FA.ritmo, RITMOS)}
        ${chipTema("aTema", FA.tema)}
        <button class="btn-x" id="aReiniciar" ${hayFA ? "" : "disabled"} aria-label="Borrar clasificación">${ico("cerrar")}</button>
      </div>
      <div class="conteo" id="aConteo"></div>
      <ul class="lista" id="aLista"></ul>
    </main>`;
  pintarArmador(l);
  const repintar = () => { pantallaArmador(id); };
  $("#aq").addEventListener("input", e => { FA.texto = e.target.value; $("#aReiniciar").disabled = false; pintarArmador(l); });
  $$("[data-acol]").forEach(b => b.onclick = () => { FA.coleccion = +b.dataset.acol; repintar(); });
  $("#aTono").onchange = e => { FA.tono = e.target.value || null; FA.referencia = FA.referenciaUuid = null; repintar(); };
  $("#aRitmo").onchange = e => { FA.ritmo = e.target.value || null; FA.referencia = FA.referenciaUuid = null; repintar(); };
  $("#aTema").onclick = () => dialogoTema(temas, FA.tema, v => { FA.tema = v; repintar(); });
  $("#aReiniciar").onclick = () => { FA = { ...FILTROS_INICIALES }; repintar(); window.scrollTo(0, 0); };
  const mover = dir => { const t = siguienteTono(FA, dir); if (!t) { aviso("No hay otro tono con canciones de este ritmo"); return; } FA.tono = t; repintar(); };
  $("#aMenos").onclick = () => mover(-1);
  $("#aMas").onclick = () => mover(1);
}

function pintarArmador(l) {
  const r = filtrarCon(FA);
  $("#aConteo").textContent = `${r.length} canciones · ${numCanciones(l)} en la lista · toca para agregar o quitar`;
  const ul = $("#aLista");
  ul.innerHTML = r.length
    ? filasHTML(r, c => l.canciones.includes(c.uuid) ? ico("check", "en-lista") : ico("mas", "agregar"), true)
    : `<li class="vacio">${ico("buscar")}<p>No se encontraron canciones.<br>Toca la X para borrar la clasificación.</p></li>`;
}

// ---------- Popurrí con IA (igual que en Android) ----------
/*
 * La IA de Corario arma un popurrí con reglas de director de alabanza: todas del mismo ritmo (rápidas con rápidas,
 * lentas con lentas), del tipo pedido (coritos, canciones o mixto) y en tonos que empalman: el mismo, o medio tono
 * o un tono arriba o abajo. Prefiere las que el grupo ya ha cantado (historial), evita las que se cantaron hace
 * menos de dos semanas, premia las favoritas y las que comparten temas con la canción base, y nunca vuelve a
 * proponer una que el usuario descartó. Un poco de azar hace que cada propuesta sea distinta.
 * Funciona sin internet y sin costo: todo se calcula en el teléfono.
 */
const K_POP = "corario-popurri";
let pop = leerJSON(K_POP, null);
const guardarPop = () => guardarJSON(K_POP, pop);
const TIPOS_POP = [["coros", "Coritos"], ["canciones", "Canciones"], ["mixto", "Mixto"]];
const MIN_POP = 3, MAX_POP = 12;
/** Corito: tipo «Coro»; si la canción no dice su tipo, se mira si la letra es corta. */
const esCorito = c => c.tipo === "Coro" || (!c.tipo && c.numero == null && (c.letra || "").length < 500);
const pasaTipoPop = (c, tipo) => tipo === "coros" ? esCorito(c) : tipo === "canciones" ? !esCorito(c) : true;
const ritmosPop = () => RITMOS.filter(r => canciones.some(c => c.ritmo === r && c.tono));
/** Las de tema Infantil no entran en lo que propone la IA (con «Elegir una yo» se puede agregar cualquiera). */
const esInfantil = c => listaTemas(c).some(t => paraBuscar(t).startsWith("infantil"));
/** Para cantar solo los coros sirven las que tienen el coro identificado y los coritos de una sola estrofa. */
const sirveSoloCoro = c => coroDe(c.letra).length > 0 || estrofas(c.letra).length === 1;
const sirvePop = (c, p) => !!c.tono && c.ritmo === p.ritmo && pasaTipoPop(c, p.tipo) && !esInfantil(c) && (!p.soloCoros || sirveSoloCoro(c))
  && (!p.porPartes || estrofas(c.letra).length > 1);
const candidatosPop = (p, excluir) => canciones.filter(c => !excluir.has(c.uuid) && sirvePop(c, p));
/** Pidió «Una parte» y todavía no ha elegido cuál se canta de [c]. */
const faltaParte = (p, c) => !!p.porPartes && p.partes?.[c.uuid] === undefined && estrofas(c.letra).length > 1;
/** Qué partes se cantan de [c] en el popurrí: las que eligió el usuario o, si pidió solo coros, el coro. */
const partesPop = (p, c) => p.partes?.[c.uuid] ?? (p.soloCoros ? claveCoro(c) : "");
const excluidasPop = p => new Set([...p.canciones, ...p.descartadas]);

/** Qué tan bien empalma el tono [de] con el tono [a]: lo mejor es el mismo tono; después, subir; después, bajar. */
function puntosTono(de, a) {
  const d = distanciaTonos(de, a);
  if (d === null) return 0.2;
  return d === 0 ? 3 : d === 1 || d === 2 ? 2.6 : d === -1 || d === -2 ? 1.9 : Math.abs(d) <= 4 ? 0.6 : 0.1;
}
function puntosCancion(c, base) {
  let s = Math.random() * 1.2;
  const ult = ultimaVez(c.uuid);
  if (ult) s += 0.8;                              // el grupo ya la conoce
  if (ult && diasDesde(ult) < 14) s -= 1.3;       // se cantó hace poco
  if (c.favorita) s += 0.6;
  if (base && base !== c) {
    const t = new Set(listaTemas(base));
    s += Math.min(1.2, listaTemas(c).filter(x => t.has(x)).length * 0.4);
  }
  return s;
}
/** La mejor canción para ir después de [previa] y antes de [siguiente]. */
function mejorPop(p, previa, siguiente, excluir) {
  const base = porUuid(p.canciones[0]);
  let mejor = null, max = -Infinity;
  for (const c of candidatosPop(p, excluir)) {
    let s = puntosCancion(c, base);
    if (previa) s += puntosTono(previa.tono, c.tono);
    if (siguiente) s += puntosTono(c.tono, siguiente.tono);
    if (s > max) { max = s; mejor = c; }
  }
  return mejor;
}
/** Sin canción base, la IA escoge una conocida que tenga varias vecinas de tono para que el popurrí empalme bien. */
function elegirBasePop(p, evitar = new Set()) {
  const cs = candidatosPop(p, new Set([...p.descartadas, ...evitar]));
  let mejor = null, max = -Infinity;
  for (const c of cs) {
    const vecinas = cs.filter(o => o !== c && Math.abs(distanciaTonos(c.tono, o.tono) ?? 9) <= 2).length;
    const s = puntosCancion(c, null) + Math.min(1.5, vecinas * 0.1);
    if (s > max) { max = s; mejor = c; }
  }
  return mejor;
}
/** Arma la propuesta completa. [evitar]: las de la propuesta anterior, para que «Otra propuesta» traiga otras. */
function proponerPop(p, evitar = new Set()) {
  const base = p.base && porUuid(p.base) ? porUuid(p.base) : elegirBasePop(p, evitar) || elegirBasePop(p);
  p.canciones = base ? [base.uuid] : [];
  if (!base) return false;
  while (p.canciones.length < p.cantidad) {
    const previa = porUuid(p.canciones[p.canciones.length - 1]);
    const excl = excluidasPop(p);
    const c = mejorPop(p, previa, null, new Set([...excl, ...evitar])) || mejorPop(p, previa, null, excl);
    if (!c) break;
    p.canciones.push(c.uuid);
  }
  return true;
}

function pantallaPopurri() {
  const ritmos = ritmosPop();
  if (!pop) pop = { ritmo: ritmos[0] || "Rápido", tipo: "coros", cantidad: 4, base: null, soloCoros: false, porPartes: false, partes: {}, canciones: [], descartadas: [] };
  pop.canciones = pop.canciones.filter(porUuid);
  if (pop.canciones.length) { pantallaPropuestaPop(); return; }
  const base = pop.base ? porUuid(pop.base) : null;
  const seg = (atr, valor, ops) => `<div class="caja segmentos">${ops.map(([v, n]) => `<button ${atr}="${esc(v)}" class="${valor === v ? "on" : ""}">${esc(n)}</button>`).join("")}</div>`;
  app.innerHTML = barra("Crear popurrí con IA", botonAtras("#/listas")) + `<main class="pagina">
    <div class="tarjeta ia-intro">${ico("ia")}<p>Dime cómo lo quieres y armo el popurrí: canciones del <b>mismo ritmo</b>, en tonos que <b>empalman</b> (el mismo, o medio tono o un tono arriba o abajo), prefiriendo las que el grupo ya ha cantado.</p></div>
    <div class="campo-pop"><b>Ritmo</b>${seg("data-pr", pop.ritmo, ritmos.map(r => [r, r]))}</div>
    <div class="campo-pop"><b>¿Qué cantamos?</b>${seg("data-pt", pop.tipo, TIPOS_POP)}
      <small>Los coritos tienen la letra corta; las canciones (himnario), más larga.</small></div>
    <div class="campo-pop"><b>¿Qué parte de cada una?</b>${seg("data-pc", pop.soloCoros ? "coros" : pop.porPartes ? "parte" : "", [["", "Completas"], ["parte", "Una parte"], ["coros", "Solo los coros"]])}
      <small>Una parte: tú marcas qué estrofas se cantan de cada canción. En la propuesta puedes cambiarlo canción por canción.</small></div>
    <div class="campo-pop"><b>¿Cuántas canciones?</b>
      <div class="contador"><button class="boton tonal" id="popMenos" ${pop.cantidad <= MIN_POP ? "disabled" : ""}>−</button>
        <span id="popN">${pop.cantidad}</span>
        <button class="boton tonal" id="popMas" ${pop.cantidad >= MAX_POP ? "disabled" : ""}>+</button></div>
      <small>Mínimo ${MIN_POP}. Después puedes agregar más.</small></div>
    <div class="campo-pop"><b>Canción base (opcional)</b>
      ${base ? `<div class="item-lista"><div class="insignia">${esc((base.tono || "?").replace(" menor", "m"))}</div>
          <div class="info"><div class="titulo">${esc(base.titulo)}</div><div class="sub">${esc([base.ritmo, esCorito(base) ? "Corito" : "Canción"].join(" · "))}</div></div>
          <button class="mini" id="popSinBase" aria-label="Quitar la canción base">${ico("cerrar")}</button></div>`
        : `<button class="boton borde ancho" id="popBase">${ico("buscar")}Elegir la canción con que empieza</button>
          <small>Si no eliges, yo escojo una.</small>`}</div>
    <div class="caja"><button class="boton ancho grande" id="popProponer">${ico("ia")}Proponer popurrí</button></div>
  </main>`;
  const repintar = () => { guardarPop(); pantallaPopurri(); };
  const baseValida = () => { const b = pop.base && porUuid(pop.base); if (b && !sirvePop(b, pop)) pop.base = null; };
  $$("[data-pr]").forEach(b => b.onclick = () => { pop.ritmo = b.dataset.pr; baseValida(); repintar(); });
  $$("[data-pt]").forEach(b => b.onclick = () => { pop.tipo = b.dataset.pt; baseValida(); repintar(); });
  $$("[data-pc]").forEach(b => b.onclick = () => { pop.soloCoros = b.dataset.pc === "coros"; pop.porPartes = b.dataset.pc === "parte"; baseValida(); repintar(); });
  $("#popMenos").onclick = () => { pop.cantidad = Math.max(MIN_POP, pop.cantidad - 1); repintar(); };
  $("#popMas").onclick = () => { pop.cantidad = Math.min(MAX_POP, pop.cantidad + 1); repintar(); };
  if ($("#popSinBase")) $("#popSinBase").onclick = () => { pop.base = null; repintar(); };
  if ($("#popBase")) $("#popBase").onclick = () => dialogoElegirCancion("Canción base",
    `${pop.ritmo} · ${TIPOS_POP.find(t => t[0] === pop.tipo)[1].toLowerCase()}`, candidatosPop(pop, new Set()),
    c => { pop.base = c.uuid; repintar(); });
  $("#popProponer").onclick = () => {
    pop.descartadas = []; pop.partes = {}; baseValida();
    if (!proponerPop(pop)) { aviso(pop.soloCoros ? "No hay canciones con ese ritmo y tipo que tengan el coro marcado. Prueba con Mixto." : "No hay canciones con ese ritmo y tipo. Prueba otra combinación."); return; }
    if (pop.canciones.length < pop.cantidad) aviso(`Solo encontré ${pop.canciones.length} que empalman`);
    try { navigator.vibrate?.(30); } catch { /* sin vibración */ }
    guardarPop(); pantallaPropuestaPop(); window.scrollTo(0, 0);
  };
}

/** Los temas que empiezan por lo escrito (sin importar tildes ni mayúsculas). Si ninguno empieza así, los que lo contienen. */
function filtrarTemas(temas, texto) {
  const q = paraBuscar(texto);
  if (!q) return temas;
  const empieza = [], contiene = [];
  temas.forEach(t => { const n = paraBuscar(t); if (n.startsWith(q)) empieza.push(t); else if (n.includes(q)) contiene.push(t); });
  return empieza.length ? empieza : contiene;
}

/** Lista de temas con buscador. Va arriba en el teléfono para que el teclado no la tape. */
function dialogoTema(temas, actual, alElegir) {
  abrirDialogo(`<h3>Tema</h3>
    <div class="buscador">${ico("buscar")}<input id="tmQ" type="search" placeholder="Empieza por…" aria-label="Buscar tema" autocomplete="off" enterkeyhint="search"></div>
    <div class="menu lista-temas" id="tmLista"></div>
    <div class="pie"><button class="boton borde" id="tmNo">Cancelar</button></div>`, () => $("#dialogo").classList.remove("arriba"));
  $("#dialogo").classList.add("arriba");
  const elegir = v => { cerrarDialogo(); alElegir(v); };
  const pintar = () => {
    const r = filtrarTemas(temas, $("#tmQ").value), todos = !$("#tmQ").value.trim();
    const fila = (v, texto, on) => `<button data-tm="${esc(v)}" class="${on ? "on" : ""}" ${on ? 'aria-current="true"' : ""}><span>${esc(texto)}</span>${on ? ico("check") : ""}</button>`;
    $("#tmLista").innerHTML = (todos ? fila("", "Todos", !actual) : "") + r.map(x => fila(x, x, x === actual)).join("")
      || `<p class="vacio">Ningún tema contiene «${esc($("#tmQ").value.trim())}».</p>`;
    $("#tmLista").scrollTop = 0;
    $$("[data-tm]").forEach(b => b.onclick = () => elegir(b.dataset.tm || null));
  };
  $("#tmQ").addEventListener("input", pintar);
  $("#tmQ").addEventListener("keydown", e => {
    if (e.key !== "Enter") return;
    const r = filtrarTemas(temas, e.target.value);
    if (e.target.value.trim() && r.length === 1) elegir(r[0]); else e.target.blur();
  });
  $("#tmNo").onclick = cerrarDialogo;
  pintar();
}
const chipTema = (id, valor) =>
  `<button type="button" class="chip sel ${valor ? "on" : ""}" id="${id}" aria-haspopup="dialog" aria-label="Tema${valor ? ": " + esc(valor) : ""}"><span>${esc(valor || "Tema")}</span>${ico("bajar")}</button>`;

/** Busca y elige una canción de [opciones] (por título o una frase de la letra). */
function dialogoElegirCancion(titulo, nota, opciones, alElegir) {
  abrirDialogo(`<h3>${esc(titulo)}</h3><p>${esc(nota)} · ${opciones.length} canciones</p>
    <div class="caja buscador" style="margin:0 0 8px">${ico("buscar")}<input id="ecQ" type="search" placeholder="Título o una frase de la letra" autocomplete="off"></div>
    <ul class="lista elegir-cancion" id="ecLista"></ul>
    <div class="pie"><button class="boton borde" id="ecNo">Cancelar</button></div>`);
  const pintar = () => {
    const frase = paraBuscar($("#ecQ").value);
    const r = opciones.filter(c => !frase || contieneFrase(indice.get(c.uuid) || paraBuscar(c.titulo), frase))
      .sort((a, b) => a.titulo.localeCompare(b.titulo, "es")).slice(0, 60);
    $("#ecLista").innerHTML = r.length ? r.map(c => `<li class="item-lista" data-ec="${esc(c.uuid)}">
        <div class="insignia">${esc((c.tono || "?").replace(" menor", "m"))}</div>
        <div class="info"><div class="titulo">${esc(c.titulo)}</div><div class="sub">${esc([c.ritmo, esCorito(c) ? "Corito" : "Canción", ultimaVez(c.uuid) && "Cantada " + haceCuanto(ultimaVez(c.uuid))].filter(Boolean).join(" · "))}</div></div></li>`).join("")
      : `<li class="vacio"><p>No se encontraron canciones.</p></li>`;
    $$("[data-ec]").forEach(li => li.onclick = () => { const c = porUuid(li.dataset.ec); cerrarDialogo(); alElegir(c); });
  };
  $("#ecQ").addEventListener("input", pintar);
  $("#ecNo").onclick = cerrarDialogo;
  pintar();
}

function pantallaPropuestaPop() {
  const cs = pop.canciones.map(porUuid);
  const tipo = TIPOS_POP.find(t => t[0] === pop.tipo)[1].toLowerCase();
  app.innerHTML = barra("Tu popurrí", botonAtras("#/listas")) + `<main class="pagina">
    <div class="conteo">Popurrí ${esc(pop.ritmo.toLowerCase())} · ${esc(tipo)} · ${cs.length} ${pop.soloCoros ? "coros" : "canciones"}</div>
    <div class="tarjeta ia-intro">${ico("ia")}<p>¿No te sabes o no dominas alguna? Toca la <b>X</b> y pongo otra que empalme. Las que quites no las vuelvo a proponer. ${pop.porPartes ? "En cada canción toca <b>Elegir parte</b> y marca lo que cantan." : "Con el lápiz eliges qué parte se canta."}</p></div>
    ${cs.map((c, i) => `${i ? transicionHTML(cs[i - 1], c) : ""}
      <div class="item-lista"><span class="num">${i + 1}</span>
        <div class="info" data-ir="#/c/${encodeURIComponent(c.uuid)}"><div class="titulo">${esc(c.titulo)}</div>
          <div class="sub">${chipPartes(c, partesPop(pop, c), faltaParte(pop, c))}${esc([c.tono, c.ritmo, esCorito(c) ? "Corito" : "Canción", ultimaVez(c.uuid) ? "Cantada " + haceCuanto(ultimaVez(c.uuid)) : "Nueva en tu historial"].filter(Boolean).join(" · "))}</div></div>
        <button class="mini" data-psube="${i}" ${i ? "" : "disabled"} aria-label="Subir">${ico("arriba")}</button>
        <button class="mini" data-pcambia="${i}" aria-label="No la sé: cambiarla">${ico("cerrar")}</button></div>`).join("")}
    <div class="acciones-pop">
      <button class="boton tonal" id="popAgregar">${ico("ia")}Agregar otra</button>
      <button class="boton tonal" id="popManual">${ico("mas")}Elegir una yo</button>
    </div>
    <div class="acciones-pop">
      <button class="boton borde" id="popOtra">${ico("reloj")}Otra propuesta</button>
      <button class="boton borde" id="popNuevo">${ico("ajustes")}Empezar de nuevo</button>
    </div>
    <div class="caja"><button class="boton ancho grande" id="popGuardar">${ico("libro")}Guardar y ver las letras</button></div>
  </main>`;
  const repintar = () => { const y = scrollY; guardarPop(); pantallaPropuestaPop(); scrollTo(0, y); };
  $$("[data-partes]").forEach(b => b.onclick = e => {
    e.stopPropagation(); e.preventDefault();
    const c = porUuid(b.dataset.partes);
    dialogoPartes(c, partesPop(pop, c), "este popurrí", k => { pop.partes = { ...(pop.partes || {}), [c.uuid]: k }; repintar(); }, faltaParte(pop, c));
  });
  const cambiar = i => {
    const vieja = pop.canciones[i];
    pop.descartadas.push(vieja);
    const c = mejorPop(pop, i ? porUuid(pop.canciones[i - 1]) : null, porUuid(pop.canciones[i + 1]), excluidasPop(pop));
    if (!c) { aviso("Ya no hay otra que empalme aquí"); pop.descartadas.pop(); return; }
    pop.canciones[i] = c.uuid;
    if (pop.base === vieja) pop.base = null;
    aviso("En su lugar: " + c.titulo);
    repintar();
  };
  const quitar = i => { const u = pop.canciones.splice(i, 1)[0]; pop.descartadas.push(u); if (pop.base === u) pop.base = null; repintar(); };
  $$("[data-pcambia]").forEach(b => b.onclick = () => {
    const i = +b.dataset.pcambia;
    if (pop.canciones.length <= MIN_POP) { cambiar(i); return; }
    menu(porUuid(pop.canciones[i]).titulo, [
      { icono: "ia", texto: "Cambiarla por otra", nota: "No la sé o no la domino", accion: () => cambiar(i) },
      { icono: "borrar", texto: "Quitarla sin reemplazo", nota: `El popurrí queda de ${pop.canciones.length - 1}`, accion: () => quitar(i) },
    ]);
  });
  $$("[data-psube]").forEach(b => b.onclick = () => { const i = +b.dataset.psube; [pop.canciones[i - 1], pop.canciones[i]] = [pop.canciones[i], pop.canciones[i - 1]]; repintar(); });
  $("#popAgregar").onclick = () => {
    const c = mejorPop(pop, porUuid(pop.canciones[pop.canciones.length - 1]), null, excluidasPop(pop));
    if (!c) { aviso("No hay más canciones que empalmen"); return; }
    pop.canciones.push(c.uuid); aviso("Agregada: " + c.titulo); repintar();
  };
  $("#popManual").onclick = () => dialogoElegirCancion("Agregar una canción", "Cualquier canción de tu biblioteca",
    canciones.filter(c => !pop.canciones.includes(c.uuid)), c => { pop.canciones.push(c.uuid); guardarPop(); pantallaPropuestaPop(); });
  $("#popOtra").onclick = () => {
    const antes = new Set(pop.canciones.filter(u => u !== pop.base));
    proponerPop(pop, antes);
    try { navigator.vibrate?.(30); } catch { /* sin vibración */ }
    guardarPop(); pantallaPropuestaPop(); window.scrollTo(0, 0);
  };
  $("#popNuevo").onclick = () => { pop.canciones = []; pop.descartadas = []; pop.partes = {}; guardarPop(); pantallaPopurri(); };
  $("#popGuardar").onclick = () => {
    const sugerido = `${pop.soloCoros ? "Popurrí de coros" : "Popurrí"} ${pop.ritmo.toLowerCase()} ${hoy()}`;
    abrirDialogo(`<h3>Guardar el popurrí</h3><div class="form" style="padding:0">
      <div class="campo"><label>Nombre de la lista</label><input id="pgNombre" value="${esc(sugerido)}"></div></div>
      <div class="pie"><button class="boton borde" id="pgNo">Cancelar</button><button class="boton" id="pgSi">Guardar</button></div>`);
    $("#pgNo").onclick = cerrarDialogo;
    $("#pgSi").onclick = () => {
      const nombre = $("#pgNombre").value.trim(); if (!nombre) { aviso("Escribe un nombre"); return; }
      const id = Date.now();
      const partes = Object.fromEntries(pop.canciones.map(u => [u, partesPop(pop, porUuid(u))]).filter(([, k]) => k));
      listas.unshift({ id, nombre, fecha: hoy(), canciones: [...pop.canciones], creada: id, partes });
      guardarListas();
      pop = null; localStorage.removeItem(K_POP);
      cerrarDialogo(); aviso(`Lista «${nombre}» guardada`);
      location.replace("#/lista/" + id); setTimeout(() => ir("#/lista/" + id + "/letras"), 0);
    };
  };
}

// ---------- Agenda: anotaciones rápidas (igual que en Android) ----------
const K_AGENDA = "corario-agenda";
let agenda = leerJSON(K_AGENDA, []);   // [{ id, fecha: "aaaa-mm-dd", texto, creada }]
const guardarAgenda = () => guardarJSON(K_AGENDA, agenda);
const fechaCorta = iso => { const [a, m, d] = iso.split("-"); return `${d}-${m}-${a.slice(2)}`; };
let buscaAgenda = "";

/** Busca en el cancionero lo que dice una anotación (las primeras palabras; si no aparece igual, las parecidas). */
function buscarEnCorario(t) {
  // La anotación suele traer más palabras que la canción («… va en el tono de …»): se prueba con las primeras
  // 6 palabras, luego 5, 4… hasta encontrarla tal cual; si no aparece, se buscan las parecidas.
  const palabras = t.replace(/^[\s\-–•*·\d.)]+/, "").split(/\s+/).filter(Boolean);
  let texto = palabras.slice(0, 6).join(" "), voz = true;
  for (let n = Math.min(6, palabras.length); n >= Math.min(3, palabras.length); n--) {
    const prueba = palabras.slice(0, n).join(" ");
    if (filtrarCon({ ...FILTROS_INICIALES, texto: prueba }).length) { texto = prueba; voz = false; break; }
  }
  F = { ...FILTROS_INICIALES, texto, voz };
  scrollCanciones = 0; ir("#/");
}

function pantallaAgenda() {
  const frase = paraBuscar(buscaAgenda);
  const vis = agenda.filter(n => !frase || paraBuscar(n.texto).includes(frase))
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.creada - a.creada);
  const dias = [...new Set(vis.map(n => n.fecha))];
  app.innerHTML = barra("Agenda", botonAtras("#/")) + `<main class="pagina">
    <div class="tarjeta"><h3>Anotación rápida · ${esc(fechaCorta(hoyIso()))}</h3>
      <textarea id="agTexto" class="caja-agenda" placeholder="Por ejemplo: cantaron «…» en Mi. Popurrí: …"></textarea>
      <div class="acciones"><button class="boton" id="agGuardar">${ico("check")}Guardar</button></div></div>
    ${agenda.length > 4 ? `<div class="caja buscador">${ico("buscar")}<input id="agBuscar" type="search" placeholder="Buscar en la agenda" value="${esc(buscaAgenda)}" autocomplete="off"></div>` : ""}
    ${dias.length ? dias.map(d => `<div class="dia-historial">${esc(fechaCorta(d))} · ${esc(fechaLarga(d))}</div>`
      + vis.filter(n => n.fecha === d).map(n => `<div class="nota-agenda" data-ag="${n.id}">${esc(n.texto)}</div>`).join("")).join("")
      : `<div class="vacio">${ico("agenda")}<p>${agenda.length ? "No hay anotaciones con esas palabras."
        : "Anota aquí lo que escuchas en el servicio: las canciones que canta el comité, los popurrís, un tono…<br><br>Toca una anotación para editarla o buscarla en Corario."}</p></div>`}
  </main>`;
  $("#agGuardar").onclick = () => {
    const texto = $("#agTexto").value.trim(); if (!texto) { aviso("Escribe la anotación"); return; }
    const id = Date.now();
    agenda.unshift({ id, fecha: hoyIso(), texto, creada: id }); guardarAgenda();
    aviso("Anotado"); pantallaAgenda();
  };
  if ($("#agBuscar")) $("#agBuscar").addEventListener("input", e => {
    buscaAgenda = e.target.value; const p = e.target.selectionStart;
    pantallaAgenda(); const q = $("#agBuscar"); q.focus(); q.setSelectionRange(p, p);
  });
  $$("[data-ag]").forEach(d => d.onclick = () => {
    const n = agenda.find(x => String(x.id) === d.dataset.ag); if (!n) return;
    const lineas = n.texto.split("\n").map(s => s.trim()).filter(s => paraBuscar(s).length > 2);
    menu(fechaCorta(n.fecha), [
      { icono: "buscar", texto: "Buscar en Corario", nota: lineas.length > 1 ? "Eliges cuál renglón buscar" : "¿Ya está en el cancionero?", accion: () => {
        if (lineas.length <= 1) { buscarEnCorario(lineas[0] || n.texto); return; }
        abrirDialogo(`<h3>¿Qué busco?</h3><div class="menu">${lineas.map((s, i) => `<button data-bl="${i}">${ico("buscar")}<span>${esc(s)}</span></button>`).join("")}</div>
          <div class="pie"><button class="boton borde" id="blNo">Cancelar</button></div>`);
        $$("[data-bl]").forEach(b => b.onclick = () => { cerrarDialogo(); buscarEnCorario(lineas[+b.dataset.bl]); });
        $("#blNo").onclick = cerrarDialogo;
      } },
      { icono: "editar", texto: "Editar", accion: () => {
        abrirDialogo(`<h3>Editar anotación</h3><div class="form" style="padding:0">
          <div class="campo"><label>Fecha</label><input id="aeFecha" type="date" value="${esc(n.fecha)}"></div>
          <div class="campo"><label>Anotación</label><textarea id="aeTexto" class="caja-agenda">${esc(n.texto)}</textarea></div></div>
          <div class="pie"><button class="boton borde" id="aeNo">Cancelar</button><button class="boton" id="aeSi">Guardar</button></div>`);
        $("#aeNo").onclick = cerrarDialogo;
        $("#aeSi").onclick = () => {
          const t = $("#aeTexto").value.trim(); if (!t) { aviso("Escribe la anotación"); return; }
          n.texto = t; if (/^\d{4}-\d{2}-\d{2}$/.test($("#aeFecha").value)) n.fecha = $("#aeFecha").value;
          guardarAgenda(); cerrarDialogo(); pantallaAgenda();
        };
      } },
      { icono: "copiar", texto: "Copiar", accion: () => copiar(n.texto) },
      { icono: "borrar", texto: "Borrar", accion: () => {
        const antes = [...agenda]; agenda = agenda.filter(x => x !== n); guardarAgenda(); pantallaAgenda();
        avisoConAccion("Anotación borrada", "Deshacer", () => { agenda = antes; guardarAgenda(); pantallaAgenda(); });
      } },
    ]);
  });
}

// ---------- Pantalla: Historial ----------
let pestanaHistorial = 0;
/** Recientes (por día, últimos 3 meses), más cantadas y olvidadas (no cantadas en 6 meses). Igual que en Android. */
function pantallaHistorial() {
  const con = Object.entries(historial).map(([u, f]) => [porUuid(u), f]).filter(([c, f]) => c && f.length);
  const fila = (c, texto) => `<div class="item-lista" data-ir="#/c/${encodeURIComponent(c.uuid)}">
    <div class="insignia">${esc((c.tono || "?").replace(" menor", "m"))}</div>
    <div class="info"><div class="titulo">${esc(c.titulo)}</div><div class="sub">${esc(texto)}</div></div></div>`;
  let cuerpo = "";
  if (pestanaHistorial === 0) {
    const porDia = new Map();
    for (const [c, f] of con) for (const d of f) if (diasDesde(d) <= 90) { if (!porDia.has(d)) porDia.set(d, []); porDia.get(d).push(c); }
    cuerpo = [...porDia.keys()].sort().reverse().map(d => `<div class="dia-historial">${esc(fechaLarga(d))} · ${esc(haceCuanto(d))}</div>`
      + porDia.get(d).sort((a, b) => a.titulo.localeCompare(b.titulo, "es")).map(c => fila(c, [c.tono, c.ritmo].filter(Boolean).join(" · "))).join("")).join("");
  } else if (pestanaHistorial === 1) {
    cuerpo = con.sort((a, b) => b[1].length - a[1].length || ultimaVez(b[0].uuid).localeCompare(ultimaVez(a[0].uuid)))
      .slice(0, 50).map(([c]) => fila(c, resumenHistorial(c.uuid))).join("");
  } else {
    cuerpo = con.filter(([c]) => diasDesde(ultimaVez(c.uuid)) >= DIAS_OLVIDADA)
      .sort((a, b) => ultimaVez(a[0].uuid).localeCompare(ultimaVez(b[0].uuid)))
      .map(([c]) => fila(c, "La última vez: " + haceCuanto(ultimaVez(c.uuid)))).join("");
  }
  const nota = ["Lo que se cantó en los últimos 3 meses.", "Las canciones que más se han cantado.",
    "Se cantaron alguna vez, pero no en los últimos 6 meses. Buenas para rescatar."][pestanaHistorial];
  app.innerHTML = barra("Historial", botonAtras("#/listas")) + `<main class="pagina">
    <div class="caja segmentos">${["Recientes", "Más cantadas", "Olvidadas"].map((n, i) => `<button data-ph="${i}" class="${pestanaHistorial === i ? "on" : ""}">${n}</button>`).join("")}</div>
    <div class="conteo">${nota}</div>
    ${cuerpo || `<div class="vacio">${ico("reloj")}<p>${Object.keys(historial).length
      ? "No hay canciones en esta sección."
      : "Aún no hay historial. Se llena solo cuando proyectas canciones, o cuando marcas una lista o una canción como cantada hoy."}</p></div>`}
  </main>`;
  $$("[data-ph]").forEach(b => b.onclick = () => { pestanaHistorial = +b.dataset.ph; pantallaHistorial(); });
}

// ---------- Pantalla: Proyectar ----------
let wakeLock = null, teclasProyeccion = null;
async function mantenerPantalla() { try { wakeLock = await navigator.wakeLock?.request("screen"); } catch { /* no disponible */ } }
function terminarProyeccion() {
  wakeLock?.release?.().catch(() => {}); wakeLock = null;
  if (teclasProyeccion) { document.removeEventListener("keydown", teclasProyeccion); teclasProyeccion = null; }
  if (finProyeccion) { const f = finProyeccion; finProyeccion = null; f(); }
}

/*
 * Ventana del público (computador con proyector): una segunda ventana muestra solo la letra y la ventana principal
 * queda como control, con la estrofa actual y la siguiente, solo para quien maneja. Se comunican con BroadcastChannel.
 */
const canalProy = "BroadcastChannel" in window ? new BroadcastChannel("corario-proyeccion") : null;
let finProyeccion = null, alResponderPublico = null, mensajePublico = null, alPerderPublico = null, alTeclaPublico = null, ultimoLatido = 0;
canalProy?.addEventListener("message", e => {
  const m = e.data || {};
  if (rutaActual === "/pantalla") { if (mensajePublico) mensajePublico(m); return; }
  if (m.tipo === "aqui" || m.tipo === "latido") ultimoLatido = Date.now();
  if (m.tipo === "aqui" && alResponderPublico) alResponderPublico();
  else if (m.tipo === "adios" && alPerderPublico) alPerderPublico();
  else if (m.tipo === "tecla" && alTeclaPublico) alTeclaPublico(m.key);
});
const puedeVentanaPublico = () => !!canalProy && !esIOS;

function pantallaProyectar(tipo, id) {
  let cs = [];
  if (tipo === "c") cs = [porUuid(id)].filter(Boolean);
  else if (tipo === "m") cs = cancionesMarcadas();   // las marcadas con el check, en su orden
  else { const l = listas.find(x => String(x.id) === String(id)); if (l) cs = cancionesDe(l).map(c => enLista(l, c)); }
  const diapos = cs.flatMap(c => { const e = estrofas(c.letra); return e.map((t, i) => ({ uuid: c.uuid, titulo: c.titulo, parte: i + 1, total: e.length, texto: t })); });
  if (!diapos.length) { atras(); return; }
  const est = ESTILOS[pref.proyeccion] || ESTILOS[0], fu = FUENTES[pref.fuente] || FUENTES[0];
  let i = 0, negro = false, control = false;

  const dibujar = () => {
    if (control) {
      app.innerHTML = `<div class="control-director">
        <div class="cd-barra"><b>Proyectando en la ventana del público</b>
          <button class="mini" id="pMenos" aria-label="Reducir letra">A−</button><button class="mini" id="pMas" aria-label="Aumentar letra">A+</button>
          <button class="icono" id="pSalir" aria-label="Salir">${ico("cerrar")}</button></div>
        <small id="cdPos"></small>
        <div class="cd-actual" id="cdActual"></div>
        <small>SIGUIENTE</small>
        <div class="cd-siguiente" id="cdSig"></div>
        <div class="cd-botones"><button class="boton tonal" id="cdAnt">${ico("izq")}Anterior</button>
          <button class="boton negro" id="cdNegro"></button>
          <button class="boton" id="cdSigBtn">Siguiente${ico("der")}</button></div>
        <p class="cd-ayuda">Teclas: ▶ / Av Pág / espacio avanzan · ◀ / Re Pág vuelven · B pone la pantalla negra.</p>
      </div>`;
      $("#cdAnt").onclick = () => mover(-1);
      $("#cdSigBtn").onclick = () => mover(1);
      $("#cdNegro").onclick = alternarNegro;
    } else {
      app.innerHTML = `<div class="proyeccion" style="background:${est.f};color:${est.t}">
        <div class="cabeza" id="pCab"></div>
        <div class="texto" id="pTxt" style="font-family:${fu.familia};font-weight:${fu.peso};font-style:${pref.cursiva ? "italic" : "normal"}"></div>
        <div class="zona" style="left:0" id="pIzq"></div><div class="zona" style="right:0" id="pDer"></div>
        <div class="controles"><button id="pNegro" aria-label="Pantalla negra">${ico("ojoTachado")}</button>
          ${puedeVentanaPublico() ? `<button id="pVentana" aria-label="Abrir la ventana del público para el proyector">${ico("pantalla")}</button>` : ""}
          <button id="pMenos">A−</button><button id="pMas">A+</button><button id="pSalir" aria-label="Salir">${ico("cerrar")}</button></div>
      </div>`;
      $("#pIzq").onclick = () => mover(-1);
      $("#pDer").onclick = () => mover(1);
      $("#pTxt").onclick = () => mover(1);
      $("#pNegro").onclick = e => { e.stopPropagation(); alternarNegro(); };
      const caja = $(".proyeccion");
      // Con la pantalla negra, cualquier toque vuelve a mostrar la letra.
      caja.addEventListener("click", () => { if (negro) { negro = false; pintar(); } });
      if ($("#pVentana")) $("#pVentana").onclick = () => {
        const w = window.open(location.pathname + "#/pantalla", "corario-publico", "popup,width=960,height=540");
        if (!w) aviso("El navegador bloqueó la ventana. Permite las ventanas emergentes para Corario.");
      };
      // Deslizar con el dedo
      let x0 = null;
      caja.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
      caja.addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 60) mover(dx < 0 ? 1 : -1); x0 = null; });
    }
    $("#pMenos").onclick = e => { e.stopPropagation(); tam(-3); };
    $("#pMas").onclick = e => { e.stopPropagation(); tam(3); };
    $("#pSalir").onclick = e => { e.stopPropagation(); atras(); };
    pintar();
  };

  const pintar = () => {
    const d = diapos[i], sig = diapos[i + 1];
    marcarCantadas([d.uuid]);   // historial: cada canción que se muestra queda anotada como cantada hoy
    const cabeza = `${d.titulo}  ·  ${d.parte}/${d.total}`;
    if (control) {
      canalProy.postMessage({ tipo: "diapo", cabeza, texto: d.texto, negro, f: est.f, t: est.t, familia: fu.familia, peso: fu.peso, cursiva: pref.cursiva, tam: pref.tamProyeccion });
      $("#cdPos").textContent = `EN PANTALLA · ${i + 1} de ${diapos.length}`;
      $("#cdActual").innerHTML = negro ? `<b>Pantalla negra: el público no ve la letra.</b>` : `<span class="cd-titulo">${esc(cabeza)}</span>${esc(d.texto)}`;
      $("#cdSig").innerHTML = !sig ? `<span class="cd-titulo">Fin. No hay más estrofas.</span>`
        : `<span class="cd-titulo ${sig.uuid !== d.uuid ? "nueva" : ""}">${sig.uuid !== d.uuid ? "Nueva canción: " : ""}${esc(sig.titulo)} · ${sig.parte}/${sig.total}</span>${esc(sig.texto)}`;
      $("#cdNegro").innerHTML = negro ? "Mostrar" : ico("ojoTachado") + "Negro";
      $("#cdAnt").disabled = i === 0 && !negro;
      $("#cdSigBtn").disabled = i === diapos.length - 1 && !negro;
    } else {
      $(".proyeccion").classList.toggle("negro", negro);
      $("#pCab").textContent = cabeza;
      const t = $("#pTxt"); t.textContent = d.texto; t.style.fontSize = pref.tamProyeccion + "px";
    }
  };
  // Con la pantalla negra, el primer avance solo vuelve a mostrar la letra.
  const mover = n => { if (negro) { negro = false; pintar(); return; } i = Math.min(diapos.length - 1, Math.max(0, i + n)); pintar(); };
  const alternarNegro = () => { negro = !negro; pintar(); };
  const tam = d => { pref.tamProyeccion = Math.min(90, Math.max(18, pref.tamProyeccion + d)); guardarPref(); pintar(); };

  // Control remoto, teclado o control de presentación (clicker).
  teclasProyeccion = e => {
    if (["ArrowRight", "ArrowDown", " ", "PageDown", "Enter"].includes(e.key)) { e.preventDefault(); mover(1); }
    else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); mover(-1); }
    else if (["b", "B", "."].includes(e.key)) { e.preventDefault(); alternarNegro(); }
    else if (e.key === "Escape") atras();
  };
  document.addEventListener("keydown", teclasProyeccion);
  // Si hay una ventana del público abierta (o se abre ahora), esta ventana pasa a ser el control.
  alResponderPublico = () => { if (!control) { control = true; dibujar(); } else pintar(); };
  alPerderPublico = () => { if (control) { control = false; dibujar(); } };
  // Las teclas oprimidas en la ventana del público (por ejemplo, con el control remoto) también funcionan.
  alTeclaPublico = key => teclasProyeccion?.({ key, preventDefault() {} });
  // Si la ventana del público se cierra (deja de dar señales), esta ventana vuelve a proyectar sola.
  const vigilante = setInterval(() => { if (control && Date.now() - ultimoLatido > 6000) alPerderPublico?.(); }, 2000);
  finProyeccion = () => {
    clearInterval(vigilante);
    alResponderPublico = alPerderPublico = alTeclaPublico = null;
    if (control) canalProy.postMessage({ tipo: "fin" });
  };
  canalProy?.postMessage({ tipo: "hola" });
  mantenerPantalla();
  dibujar();
}

/** Ventana del público: solo la letra, en pantalla completa en el proyector. La maneja la ventana principal. */
function pantallaPublico() {
  if (!canalProy) { location.replace("#/"); return; }
  document.title = "Corario Abel · Pantalla del público";
  app.innerHTML = `<div class="proyeccion publico" id="pub">
    <div class="cabeza" id="pCab"></div><div class="texto" id="pTxt"></div>
    <div class="espera" id="pEspera"><b>Corario Abel</b>
      <span>Esta es la pantalla del público. Arrástrala al proyector y haz clic aquí para verla en pantalla completa.</span>
      <span>Luego, en la ventana principal, proyecta una canción o una lista: esa ventana queda como control.</span></div>
  </div>`;
  const pub = $("#pub");
  pub.onclick = () => { document.documentElement.requestFullscreen?.().catch(() => {}); };
  const esperar = () => { pub.classList.remove("negro"); pub.style.background = "#000"; $("#pEspera").hidden = false; $("#pCab").textContent = ""; $("#pTxt").textContent = ""; };
  mensajePublico = m => {
    if (m.tipo === "hola") canalProy.postMessage({ tipo: "aqui" });
    else if (m.tipo === "fin") esperar();
    else if (m.tipo === "diapo") {
      $("#pEspera").hidden = true;
      pub.classList.toggle("negro", !!m.negro);
      pub.style.background = m.f; pub.style.color = m.t;
      $("#pCab").textContent = m.cabeza;
      const t = $("#pTxt");
      t.textContent = m.texto;
      Object.assign(t.style, { fontFamily: m.familia, fontWeight: m.peso, fontStyle: m.cursiva ? "italic" : "normal" });
      // La letra crece con el tamaño de la ventana (el tamaño elegido está pensado para un teléfono).
      t.style.fontSize = Math.round(m.tam * Math.max(1, innerWidth / 700)) + "px";
    }
  };
  esperar();
  canalProy.postMessage({ tipo: "aqui" });
  addEventListener("pagehide", () => canalProy.postMessage({ tipo: "adios" }));
  setInterval(() => { if (rutaActual === "/pantalla") canalProy.postMessage({ tipo: "latido" }); }, 2000);
  document.addEventListener("keydown", e => {
    if (rutaActual !== "/pantalla" || e.key === "Escape") return;
    if (["ArrowRight", "ArrowDown", " ", "PageDown", "Enter", "ArrowLeft", "ArrowUp", "PageUp", "b", "B", "."].includes(e.key)) {
      e.preventDefault(); canalProy.postMessage({ tipo: "tecla", key: e.key });
    }
  });
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && rutaActual.startsWith("/proyectar")) mantenerPantalla(); });

// ---------- Pantalla: Importar ----------
async function pantallaImportar(d) {
  app.innerHTML = barra("Importar canciones", botonAtras()) + `<main class="pagina">
    <div class="tarjeta"><h3>Pega aquí el mensaje que recibiste</h3>
      <p>Copia el mensaje completo de WhatsApp (el que trae el código CORARIO1) y pégalo aquí. Corario encuentra el código solo.</p>
      <p>¿Te muestran un código QR? Ábrelo con la cámara del ${esIOS ? "iPhone" : "teléfono"}.</p>
      <textarea id="iTexto" style="width:100%;min-height:130px;border:1px solid var(--borde);border-radius:12px;padding:12px;background:var(--fondo);font-size:16px" placeholder="CORARIO1:…">${d ? "CORARIO1:" + esc(d) : ""}</textarea>
      <div class="acciones"><button class="boton tonal" id="iPegar">${ico("copiar")}Pegar</button><button class="boton" id="iLeer">Leer canciones</button></div>
    </div><div id="iPrevia"></div></main>`;
  $("#iPegar").onclick = async () => {
    try { $("#iTexto").value = await navigator.clipboard.readText(); leer(); }
    catch { aviso("Mantén oprimido el cuadro y elige Pegar"); }
  };
  $("#iLeer").onclick = () => leer();
  const leer = async () => {
    const p = await decodificar($("#iTexto").value);
    if (!p) { aviso("No se encontró un código de Corario en el texto"); return; }
    const titulos = new Map(canciones.map(c => [paraBuscar(c.titulo), c]));
    // faltante: vino sin letra (QR de una lista: solo el nombre) y no está en este teléfono.
    const filas = p.c.map(x => {
      const dup = (x.u && porUuid(x.u)) || titulos.get(paraBuscar(x.t)) || null;
      return { x, dup, faltante: !dup && !(x.l || "").trim() };
    });
    const faltantes = filas.filter(f => f.faltante).length;
    // Abierto desde la cámara del iPhone en Safari, pero Corario está instalado aparte en la pantalla de inicio.
    const enSafari = esIOS && !instalada();
    $("#iPrevia").innerHTML = `${enSafari ? `<div class="tarjeta aviso-safari"><b>¿Tienes Corario en la pantalla de inicio?</b>
        <p>Safari y la app instalada guardan las canciones por separado. Toca <b>Copiar código</b>, abre Corario desde su ícono y pégalo en Importar.</p>
        <button class="boton tonal" id="iCopiarCodigo">${ico("copiar")}Copiar código</button></div>` : ""}
      <div class="conteo">${p.lista ? `Lista «${esc(p.lista)}» · ` : ""}${filas.length} canción${filas.length > 1 ? "es" : ""}</div>
      ${filas.map((f, i) => `<label class="item-lista ${f.faltante ? "faltante" : ""}"><input type="checkbox" class="check" data-i="${i}" ${f.dup || f.faltante ? "" : "checked"} ${f.faltante ? "disabled" : ""}>
        <div class="info"><div class="titulo">${esc(f.x.t)}</div><div class="sub">${f.faltante ? "No la tienes: pide que te la compartan por WhatsApp"
          : esc([f.x.o, f.x.r].filter(Boolean).join(" · ")) + (f.dup ? " · ya la tienes" : "")}</div></div></label>`).join("")}
      ${p.lista ? `<label class="item-lista"><input type="checkbox" class="check" id="iLista" checked><div class="info">Crear la lista «${esc(p.lista)}»</div></label>` : ""}
      <div class="caja"><button class="boton ancho" id="iImportar">Agregar a mi biblioteca</button></div>`;
    if ($("#iCopiarCodigo")) $("#iCopiarCodigo").onclick = async () => {
      const m = /(?:CORARIO1:|importar\?d=|[?&]d=)([A-Za-z0-9_-]+)/.exec($("#iTexto").value);
      if (m) { await copiar("CORARIO1:" + m[1]); aviso("Código copiado. Ábrelo en Corario › Importar"); }
    };
    $("#iImportar").onclick = () => {
      const uuidsLista = [], enEsteTelefono = new Map();
      let n = 0;
      filas.forEach((f, i) => {
        const marcada = $(`[data-i="${i}"]`).checked;
        let local = null;
        if (marcada && !f.faltante) {
          const x = f.x;
          const c = {
            uuid: x.u && !porUuid(x.u) ? x.u : nuevoUuid(), titulo: x.t, numero: x.n ?? null, autor: x.a ?? null, etiqueta: x.e ?? null,
            tipo: x.y ?? null, tono: x.o || "", ritmo: x.r ?? null, temas: x.m || "", letra: x.l, link: x.k ?? null, acordes: x.h ?? null,
            origen: "importada", favorita: false, actualizado: Date.now(),
          };
          canciones.push(c); indexar(c); n++; local = c.uuid;
        } else if (f.dup) local = f.dup.uuid;
        if (local) { uuidsLista.push(local); if (f.x.u) enEsteTelefono.set(f.x.u, local); }
      });
      guardarCanciones();
      // Con el orden que trae el código se conservan también las indicaciones (igual que en Android).
      const entradas = Array.isArray(p.i) ? p.i.map(e => esNota(e) ? e : enEsteTelefono.get(e)).filter(Boolean) : uuidsLista;
      const crearLista = p.lista && $("#iLista")?.checked && entradas.some(e => !esNota(e));
      if (crearLista) {
        const tonos = {};
        for (const [u, t] of Object.entries(p.x || {})) { const local = enEsteTelefono.get(u); if (local && claveDe(t) && porUuid(local).tono !== t) tonos[local] = t; }
        const partes = {};
        for (const [u, k] of Object.entries(p.p || {})) { const local = enEsteTelefono.get(u); if (local && leerPartes(porUuid(local).letra, k).length) partes[local] = k; }
        listas.unshift({ id: Date.now(), nombre: p.lista, fecha: p.fecha || "", canciones: entradas, creada: Date.now(), tonos, partes });
        guardarListas();
      }
      aviso((crearLista ? `Lista «${p.lista}» creada. ` : "") + (n ? `${n} canción${n > 1 ? "es" : ""} nueva${n > 1 ? "s" : ""}` : "Ninguna canción nueva")
        + (faltantes ? `. ${faltantes} no las tienes: pídelas por WhatsApp` : ""));
      location.replace(crearLista ? "#/listas" : "#/");
    };
  };
  if (d) leer();
}

// ---------- Pantalla: Respaldo ----------
function pantallaRespaldo() {
  const ult = +localStorage.getItem(K.resp) || 0;
  const mias = canciones.filter(esMia).length;
  app.innerHTML = barra("Respaldo") + `<main class="pagina">
    <div class="tarjeta"><h3>Respaldo en archivo</h3>
      <p>Guarda tus canciones propias (${mias}), favoritas, listas y la agenda en un archivo. Guárdalo en Archivos, iCloud o envíatelo por WhatsApp para no perderlo.</p>
      <p>Último respaldo: <b>${ult ? new Date(ult).toLocaleString("es-CO") : "nunca"}</b></p>
      <div class="acciones"><button class="boton" id="rExportar">${ico("subirArchivo")}Exportar</button>
      <button class="boton tonal" id="rRestaurar">${ico("descargar")}Restaurar o cargar base</button></div>
      <input type="file" id="rArchivo" accept=".json,application/json" hidden>
    </div>
    <div class="tarjeta"><h3>Base del grupo</h3>
      <p>Cuando el administrador envíe al grupo de WhatsApp el archivo <b>corario-base.json</b>:</p>
      <ol style="color:var(--tenue);font-size:14px;padding-left:20px;margin:6px 0">
        <li>En WhatsApp, abre el archivo, toca Compartir y elige <b>Guardar en Archivos</b>.</li>
        <li>Aquí toca <b>Restaurar o cargar base</b> y escoge ese archivo.</li>
      </ol>
      <p>Se agregan las canciones nuevas y se reemplazan las que cambiaron, excepto las «🔒 Inmodificables». Tus canciones que no vienen en la base no se borran.</p>
    </div>
    <div class="tarjeta"><h3>Nube: base de canciones</h3>
      <p>Descarga la base de canciones más reciente que publica el administrador de Corario Abel. Se agregan las canciones nuevas y se reemplazan las que cambiaron, excepto las «🔒 Inmodificables».</p>
      <p>Última actualización: <b>${+localStorage.getItem(K.nube) ? new Date(+localStorage.getItem(K.nube)).toLocaleString("es-CO") : "nunca"}</b></p>
      <div class="acciones"><button class="boton" id="rNube">${ico("descargar")}Actualizar desde la nube</button></div>
    </div>
    <div class="tarjeta"><h3>Cancionero en PDF</h3>
      <p>Todas las canciones que tienes, ordenadas alfabéticamente. El índice trae número, tono y ritmo; el cancionero completo trae además las letras, con el número de página de cada una.</p>
      <div class="acciones"><button class="boton tonal" id="rPdfIndice">${ico("lista")}Índice</button>
      <button class="boton" id="rPdfLetras">${ico("texto")}Con letras</button></div>
    </div></main>`;
  $("#rExportar").onclick = exportarRespaldo;
  $("#rRestaurar").onclick = () => $("#rArchivo").click();
  $("#rArchivo").onchange = async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    const ok = await confirmar("¿Cargar este archivo?", "Puede ser tu respaldo personal o la base del administrador. Se agregan las canciones nuevas y se actualizan las más recientes. No se borra nada.", "Cargar");
    if (!ok) return;
    dialogoResultadoCarga(restaurar(await f.text()), pantallaRespaldo);
  };
  $("#rNube").onclick = async () => {
    const b = $("#rNube"); b.disabled = true; b.innerHTML = ico("descargar") + "Descargando…";
    const r = await cargarDeNube();
    dialogoResultadoCarga(r, pantallaRespaldo);
  };
  $("#rPdfIndice").onclick = () => crearPdf(false);
  $("#rPdfLetras").onclick = () => crearPdf(true);
}

async function exportarRespaldo() {
  const mias = canciones.filter(esMia);
  const r = {
    app: "Corario", version: 1, fecha: Date.now(),
    canciones: mias.map(c => ({
      uuid: c.uuid, titulo: c.titulo, numeroHimnario: c.numero, autor: c.autor, etiqueta: c.etiqueta, tipo: c.tipo, tono: c.tono || "",
      ritmo: c.ritmo, temas: c.temas || "", letra: c.letra, link: c.link, acordes: c.acordes || null, origen: c.origen, publica: false, actualizado: c.actualizado || 0,
      inmodificable: !!c.inmodificable,
    })),
    favoritas: canciones.filter(c => c.favorita).map(c => c.uuid),
    listas: listas.map(l => ({ nombre: l.nombre, fecha: l.fecha, canciones: l.canciones.join(","), creada: l.creada, tonos: l.tonos || {}, partes: l.partes || {} })),
    historial,
    agenda,
    tempos,
  };
  const nombre = "corario-respaldo-" + new Date().toISOString().slice(0, 10) + ".json";
  const archivo = new File([JSON.stringify(r)], nombre, { type: "application/json" });
  let hecho = false;
  if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo], title: "Respaldo de Corario" }); hecho = true; }
    catch (e) { if (e.name === "AbortError") return; }
  }
  if (!hecho) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(archivo); a.download = nombre;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  localStorage.setItem(K.resp, String(r.fecha));
  aviso(`Respaldo: ${mias.length} canciones, ${r.favoritas.length} favoritas y ${listas.length} listas`);
  if (rutaActual === "/respaldo") pantallaRespaldo();
}

/** Mezcla un respaldo o la base del grupo con lo que hay en el teléfono, sin borrar nada (igual que Android). */
function restaurar(texto, opciones = {}) {
  let r;
  try { r = JSON.parse(texto); } catch { return { ok: false, msg: "Ese archivo no es un respaldo de Corario" }; }
  if (!r || r.app !== "Corario" || !Array.isArray(r.canciones)) return { ok: false, msg: "Ese archivo no es un respaldo de Corario" };
  // Nunca se borra nada: las canciones que el usuario creó y no vienen en el archivo se quedan intactas.
  // Se compara por título para no duplicar una canción que el usuario ya había agregado por su cuenta.
  const propias = canciones.filter(esMia).length;
  // No cuenta el título viejo de una canción que el mismo archivo trae con otro nombre: ese título ahora puede ser
  // de otra canción (el himno 261 y el coro «Grande Es Tu Fidelidad»), y son dos canciones distintas.
  const nuevosTitulos = new Map(r.canciones.filter(x => x.uuid && x.titulo).map(x => [x.uuid, paraBuscar(x.titulo)]));
  const titulos = new Map(canciones.map(c => [paraBuscar(c.titulo), c]).filter(([t, c]) => (nuevosTitulos.get(c.uuid) ?? t) === t));
  const delArchivo = new Set();   // títulos que ya vinieron en este mismo archivo
  const favs = new Set(r.favoritas || []);
  let nuevas = 0, actualizadas = 0;
  // Canciones marcadas «Inmodificable»: ninguna base ni respaldo las cambia. La marca solo viaja en un respaldo
  // personal; en una base del grupo o de la nube se ignora, para que a nadie le lleguen canciones bloqueadas.
  const esBase = !!opciones.base || !!r.publicadoPor;
  const protegidas = new Set();
  const noCargadas = [];   // [título, motivo]
  const repetidas = [];    // { nueva, local, motivo }: ya las tiene con otra versión; el usuario elige cuáles actualizar
  const difiere = (c, l) => ["titulo", "tono", "ritmo", "numero", "autor", "tipo", "temas", "link", "acordes"]
    .some(k => (c[k] ?? "") !== (l[k] ?? "")) || c.letra.trimEnd() !== (l.letra || "").trimEnd();
  for (const x of r.canciones) {
    if (!x.uuid || !x.titulo || typeof x.letra !== "string" || !x.letra.trim()) {
      noCargadas.push([x.titulo || "(sin título)", "Le falta el título o la letra"]); continue;
    }
    const c = {
      uuid: x.uuid, titulo: x.titulo, numero: x.numeroHimnario ?? null, autor: x.autor ?? null, etiqueta: x.etiqueta ?? null, tipo: x.tipo ?? null,
      tono: x.tono || "", ritmo: x.ritmo ?? null, temas: x.temas || "", letra: x.letra, link: x.link ?? null, acordes: x.acordes ?? null,
      origen: x.origen || "propia", favorita: favs.has(x.uuid), actualizado: x.actualizado || 0,
      inmodificable: !esBase && !!x.inmodificable,
    };
    const local = porUuid(c.uuid);
    if (local && local.inmodificable) { if (difiere(c, local)) protegidas.add(local.uuid); continue; }
    // Base del grupo o de la nube: reemplaza todas las que cambiaron, sin preguntar, excepto las «Inmodificables».
    // Quien no quiera perder sus cambios en una canción debe marcarla «Inmodificable».
    if (esBase && local) {
      if (difiere(c, local)) { Object.assign(local, c, { uuid: local.uuid, favorita: local.favorita || c.favorita, inmodificable: false }); indexar(local); actualizadas++; }
      continue;
    }
    if (!local) {
      const clave = paraBuscar(c.titulo);
      if (delArchivo.has(clave)) { noCargadas.push([c.titulo, "Viene repetida en el mismo archivo"]); continue; }
      const otra = titulos.get(clave);
      if (otra && otra.inmodificable) { if (difiere(c, otra)) protegidas.add(otra.uuid); continue; }
      if (otra && esBase) {
        if (difiere(c, otra)) {
          Object.assign(otra, c, { uuid: otra.uuid, origen: otra.origen === "editada" ? "catalogo" : otra.origen, favorita: otra.favorita || c.favorita, inmodificable: false });
          indexar(otra); actualizadas++;
        }
        delArchivo.add(clave); continue;
      }
      if (otra) { if (difiere(c, otra)) repetidas.push({ nueva: c, local: otra, motivo: `Ya tienes «${otra.titulo}» con otra letra o datos` }); continue; }
      canciones.push(c); indexar(c); titulos.set(clave, c); delArchivo.add(clave); nuevas++;
    }
    else if (c.actualizado > (local.actualizado || 0)) { Object.assign(local, c, { favorita: local.favorita || c.favorita }); indexar(local); actualizadas++; }
    else if (c.actualizado < (local.actualizado || 0) && difiere(c, local)) repetidas.push({ nueva: c, local, motivo: "La editaste en este teléfono después" });
  }
  canciones.forEach(c => { if (favs.has(c.uuid)) c.favorita = true; });
  mezclarHistorial(r.historial);
  // El tempo de los acordes también es personal: se agrega el de las canciones que aquí no lo tengan.
  if (!esBase && r.tempos && typeof r.tempos === "object") {
    for (const [u, t] of Object.entries(r.tempos)) if (!leerTempo(tempos[u]) && leerTempo(t)) tempos[u] = t;
    guardarJSON(K_TEMPOS, tempos);
  }
  // La agenda solo viaja en un respaldo personal; se agregan las anotaciones que no estén.
  let notasNuevas = 0;
  if (!esBase && Array.isArray(r.agenda)) {
    const ids = new Set(agenda.map(n => String(n.id)));
    for (const n of r.agenda) if (n && n.texto && !ids.has(String(n.id))) { agenda.push({ id: n.id, fecha: n.fecha || hoyIso(), texto: n.texto, creada: n.creada || n.id }); notasNuevas++; }
    if (notasNuevas) guardarAgenda();
  }
  const existentes = new Set(listas.map(l => l.nombre + "|" + l.creada));
  let listasNuevas = 0;
  for (const l of r.listas || []) {
    if (existentes.has(l.nombre + "|" + l.creada)) continue;
    listas.push({ id: Date.now() + listasNuevas, nombre: l.nombre, fecha: l.fecha || "", canciones: (l.canciones || "").split(",").filter(Boolean), creada: l.creada || Date.now(), tonos: l.tonos || {}, partes: l.partes || {} });
    listasNuevas++;
  }
  guardarCanciones(); guardarListas();
  const firma = r.publicadoPor ? `Base enviada por ${r.publicadoPor}. ` : "";
  const extra = (repetidas.length ? ` ${repetidas.length} ya las tienes con otra versión: marca abajo las que quieres actualizar.` : "")
    + (noCargadas.length ? ` ${noCargadas.length} no se pudieron cargar (mira el listado).` : "")
    + (notasNuevas ? ` ${notasNuevas === 1 ? "1 anotación" : notasNuevas + " anotaciones"} de la agenda.` : "")
    + (propias && !esBase ? ` Tus ${propias} canciones propias se conservaron.` : "")
    + (protegidas.size ? ` ${protegidas.size === 1 ? "1 canción inmodificable 🔒 no se tocó" : `${protegidas.size} canciones inmodificables 🔒 no se tocaron`}.` : "");
  return { ok: true, msg: `${firma}Cargado: ${nuevas} canciones nuevas, ${actualizadas} actualizadas y ${listasNuevas} listas.${extra}`, noCargadas, repetidas };
}

/** Reemplaza las canciones elegidas por la versión del archivo; se conservan su identificador, favorita, listas e historial. */
function actualizarRepetidas(elegidas) {
  for (const { nueva, local } of elegidas) {
    Object.assign(local, nueva, { uuid: local.uuid, origen: local.origen, favorita: local.favorita || nueva.favorita });
    indexar(local);
  }
  guardarCanciones();
  return elegidas.length;
}

/** Aviso al terminar de cargar una base: resumen, las que ya tenía con otra versión (con casillas) y las que no se pudieron cargar. */
function dialogoResultadoCarga(r, despues) {
  const nc = r.noCargadas || [], rep = r.repetidas || [];
  abrirDialogo(`<h3>${r.ok ? "Actualización terminada" : "No se pudo cargar"}</h3><p>${esc(r.msg)}</p>
    ${rep.length ? `<div class="titulo-repetidas">Ya las tienes (${rep.length}). ¿Cuáles actualizo con la versión nueva?</div>
      <label class="fila-check todas"><input type="checkbox" id="rTodas"> Marcar todas</label>
      <ul class="lista-repetidas">${rep.map((x, i) => `<li><label class="fila-check"><input type="checkbox" data-i="${i}"><span>${esc(x.nueva.titulo)}<small>${esc(x.motivo)}</small></span></label></li>`).join("")}</ul>
      <p class="nota-repetidas">Las que no marques quedan como las tienes. Tus favoritas, listas e historial no cambian.</p>` : ""}
    ${nc.length ? `<div class="titulo-no-cargadas">No se cargaron (${nc.length}):</div>
      <ul class="lista-no-cargadas">${nc.map(([t, m]) => `<li>${esc(t)}<small>${esc(m)}</small></li>`).join("")}</ul>` : ""}
    <div class="pie">${nc.length ? `<button class="boton borde" id="rCopiar">Copiar listado</button>` : ""}${rep.length
      ? `<button class="boton borde" id="rMias">Dejar las mías</button><button class="boton" id="rActualizar" disabled>Actualizar</button>`
      : `<button class="boton" id="rOk">Aceptar</button>`}</div>`, despues);
  if ($("#rCopiar")) $("#rCopiar").onclick = () => copiar("Canciones que no se cargaron:\n" + nc.map(([t, m]) => `• ${t} — ${m}`).join("\n"));
  if ($("#rOk")) $("#rOk").onclick = cerrarDialogo;
  if (rep.length) {
    const casillas = [...document.querySelectorAll(".lista-repetidas input")];
    const contar = () => {
      const n = casillas.filter(x => x.checked).length;
      $("#rTodas").checked = n === casillas.length;
      $("#rActualizar").disabled = !n; $("#rActualizar").textContent = n ? `Actualizar (${n})` : "Actualizar";
    };
    casillas.forEach(x => x.onchange = contar);
    $("#rTodas").onchange = e => { casillas.forEach(x => x.checked = e.target.checked); contar(); };
    $("#rMias").onclick = cerrarDialogo;
    $("#rActualizar").onclick = () => {
      const n = actualizarRepetidas(casillas.filter(x => x.checked).map(x => rep[+x.dataset.i]));
      aviso(n === 1 ? "1 canción actualizada" : `${n} canciones actualizadas`);
      cerrarDialogo();
    };
  }
}

/** Base de canciones publicada en GitHub, junto a esta app: se descarga y se carga sin borrar nada. */
const ARCHIVO_BASE_NUBE = "corario-base.json";
async function cargarDeNube() {
  let res;
  try { res = await fetch(ARCHIVO_BASE_NUBE + "?t=" + Date.now(), { cache: "no-store" }); }
  catch { return { ok: false, msg: "No hay conexión a internet. Revisa los datos o el wifi e intenta de nuevo." }; }
  if (res.status === 404) return { ok: false, msg: "Todavía no hay una base publicada en la nube." };
  if (!res.ok) return { ok: false, msg: `La nube respondió con un error (${res.status}). Intenta más tarde.` };
  const r = restaurar(await res.text(), { base: true });
  if (r.ok) localStorage.setItem(K.nube, String(Date.now()));
  return r;
}

// ---------- Cancionero en PDF (igual que en Android) ----------
// PDF hecho aquí mismo, sin internet: hoja carta, letra Times (viene en todo lector de PDF), orden alfabético.
// Todas las páginas llevan encabezado; el índice va en tabla y los links de acordes se pueden tocar.
const Pdf = (() => {
  const ANCHO = 612, ALTO = 792, MARGEN = 42, ARRIBA = 62, ABAJO = ALTO - 48, SEP = 22, FILA = 15, RELLENO = 4;
  const FUENTES = { n: "Times-Roman", b: "Times-Bold", i: "Times-Italic", m: "Courier" };
  const CSS = { n: "", b: "bold ", i: "italic " };
  const AZUL = [0.165, 0.2, 0.43], GRIS = [0.37, 0.37, 0.41], NEGRO = [0, 0, 0], CLARO = [0.54, 0.54, 0.58], BLANCO = [1, 1, 1];
  const CEBRA = [0.94, 0.945, 0.97], RAYA = [0.79, 0.8, 0.84];
  const E = {   // estilos: fuente, tamaño, color
    enc: ["b", 11, AZUL], encDer: ["i", 8.5, GRIS], sec: ["b", 13, AZUL],
    tCab: ["b", 9, BLANCO], tab: ["n", 9.5, NEGRO], tabG: ["n", 9.5, GRIS], tabLink: ["i", 9, AZUL],
    tit: ["b", 12.5, AZUL], meta: ["i", 8.5, GRIS], link: ["i", 8.5, AZUL], letra: ["n", 10, NEGRO],
    acTit: ["b", 9, AZUL], ac: ["m", 8, NEGRO], pie: ["n", 8, CLARO],
  };
  // Caracteres de Windows-1252 fuera de Latin-1 (comillas tipográficas, guiones, puntos suspensivos…).
  const W = { "€": 128, "‚": 130, "„": 132, "…": 133, "‘": 145, "’": 146, "“": 147, "”": 148, "•": 149, "–": 150, "—": 151, "™": 153 };
  const byte = ch => { const c = ch.charCodeAt(0); return c >= 32 && c < 127 ? c : c >= 160 && c <= 255 ? c : W[ch] || 63; };
  const lienzo = document.createElement("canvas").getContext("2d");
  const anchos = {};
  function ancho(texto, [f, tam]) {
    if (f === "m") return [...texto].length * 0.6 * tam;   // Courier: todas las letras miden lo mismo
    const tabla = anchos[f] || (anchos[f] = {});
    lienzo.font = CSS[f] + '100px "Times New Roman", Times, serif';
    let w = 0;
    for (const ch of texto) w += tabla[ch] ?? (tabla[ch] = lienzo.measureText(ch).width / 100);
    return w * tam;
  }
  const alto = e => e[1] * 1.32;
  function envolver(texto, e, max) {
    if (!texto.trim()) return [""];
    const r = []; let actual = "";
    for (const p of texto.trim().split(/\s+/)) {
      const prueba = actual ? actual + " " + p : p;
      if (ancho(prueba, e) <= max) { actual = prueba; continue; }
      if (actual) r.push(actual);
      let resto = p;
      while (ancho(resto, e) > max) { let n = resto.length; while (n > 1 && ancho(resto.slice(0, n), e) > max) n--; r.push(resto.slice(0, n)); resto = resto.slice(n); }
      actual = resto;
    }
    if (actual) r.push(actual);
    return r;
  }
  /** Corta un renglón de acordes sin mover los espacios (para que cada acorde quede sobre su sílaba). */
  function cortar(linea, e, max) {
    let resto = linea.replace(/\s+$/, "");
    if (!resto) return [""];
    const n = Math.max(1, Math.floor(max / ancho("M", e))), r = [];
    while (resto) { r.push(resto.slice(0, n)); resto = resto.slice(n); }
    return r;
  }
  function recortar(s, e, max) {
    if (ancho(s, e) <= max) return s;
    while (s && ancho(s + "…", e) > max) s = s.slice(0, -1);
    return s + "…";
  }
  const meta = c => [c.numero != null ? "Nº " + c.numero : null, c.tipo, c.tono ? "Tono: " + c.tono : null, c.ritmo, c.autor].filter(Boolean).join(" · ");
  const clave = c => c.titulo.trim().replace(/^[¡¿"«'(“\-\s]+/, "");
  const ordenar = cs => [...cs].sort((a, b) => clave(a).localeCompare(clave(b), "es", { sensitivity: "base" }));
  const acordes = c => (c.acordes || "").trim();
  const urlDe = a => /^https?:\/\//i.test(a) ? a : "https://" + a;
  const nueva = () => ({ t: [], r: [], l: [], a: [] });   // textos, cajas, líneas y links de una página

  function celdaAcordes(c, conLetras) {
    const a = acordes(c);
    if (!a) return "";
    if (esLinkAcordes(a)) return a.replace(/^(https?:\/\/)?(www\.)?/i, "").replace(/\/+$/, "");
    return conLetras ? "Escritos (en la letra)" : "Escritos";
  }

  function letras(cs) {
    const paginas = [nueva()], inicio = {};
    const anchoCol = (ANCHO - 2 * MARGEN - SEP) / 2;
    let col = 0, y = ARRIBA;
    const x = () => MARGEN + col * (anchoCol + SEP);
    const pg = () => paginas[paginas.length - 1];
    const saltar = () => { if (col === 0) col = 1; else { col = 0; paginas.push(nueva()); } y = ARRIBA; };
    const fijo = (t, e, ajuste) => { y += alto(e); if (t) pg().t.push([t, x(), y - ajuste, e]); };
    const poner = (t, e, ajuste) => { if (y + alto(e) > ABAJO) saltar(); fijo(t, e, ajuste); };
    for (const c of cs) {
      const a = acordes(c), esLink = !!a && esLinkAcordes(a);
      const tit = envolver(c.titulo.toUpperCase(), E.tit, anchoCol);
      const m = meta(c) ? envolver(meta(c), E.meta, anchoCol) : [];
      const link = esLink ? envolver("Acordes: " + a, E.link, anchoCol) : [];
      const l = c.letra.trim().split("\n").flatMap(r => envolver(r, E.letra, anchoCol));
      const escritos = a && !esLink ? a.split("\n").flatMap(r => cortar(r, E.ac, anchoCol)) : [];
      const cabeza = tit.length * alto(E.tit) + m.length * alto(E.meta) + link.length * alto(E.link) + 4 + Math.min(4, l.length) * alto(E.letra);
      if (y > ARRIBA && y + cabeza > ABAJO) saltar();
      inicio[c.uuid] = paginas.length - 1;
      tit.forEach(t => fijo(t, E.tit, 3));
      m.forEach(t => fijo(t, E.meta, 2));
      if (link.length) {
        const y0 = y;
        link.forEach(t => fijo(t, E.link, 2));
        pg().a.push([x(), y0, anchoCol, y - y0, urlDe(a)]);   // el link se puede tocar en el PDF
      }
      y += 4;
      for (const r of l) poner(r, E.letra, 3);
      if (escritos.length) {
        y += 6;
        if (y + alto(E.acTit) + 2 * alto(E.ac) > ABAJO) saltar();
        poner("Acordes", E.acTit, 3);
        for (const r of escritos) poner(r, E.ac, 2);
      }
      y += 16;
    }
    return { paginas, inicio };
  }

  /** Índice en tabla. [pagina] da el número de página de cada canción (con letras) o null (solo índice). */
  function indice(cs, pagina) {
    const paginas = [nueva()]; let y = ARRIBA;
    const pg = () => paginas[paginas.length - 1];
    y += alto(E.sec); pg().t.push(["Índice alfabético", MARGEN, y, E.sec]);
    y += 8;
    const cols = [["#", 26, true], ["Título", 0], ["Nº", 34], ["Tono", 50], ["Ritmo", 56], ["Acordes", 120], ...(pagina ? [["Pág.", 32, true]] : [])];
    const anchoTabla = ANCHO - 2 * MARGEN, fijo = cols.reduce((s, c) => s + c[1], 0);
    const ws = cols.map(c => c[1] || anchoTabla - fijo);
    const xs = [MARGEN]; ws.forEach(w => xs.push(xs[xs.length - 1] + w));
    const celda = (texto, i, base, e) => {
      const t = recortar(String(texto), e, ws[i] - 2 * RELLENO);
      pg().t.push([t, cols[i][2] ? xs[i + 1] - RELLENO - ancho(t, e) : xs[i] + RELLENO, base, e]);
    };
    const cabecera = () => {
      pg().r.push([MARGEN, y, anchoTabla, FILA + 1, AZUL]);
      cols.forEach((c, i) => celda(c[0], i, y + FILA - 3.5, E.tCab));
      y += FILA + 1;
    };
    cabecera();
    cs.forEach((c, n) => {
      if (y + FILA > ABAJO) { paginas.push(nueva()); y = ARRIBA; cabecera(); }
      if (n % 2 === 1) pg().r.push([MARGEN, y, anchoTabla, FILA, CEBRA]);
      const base = y + FILA - 4, a = acordes(c), esLink = !!a && esLinkAcordes(a);
      const valores = [[n + 1, E.tabG], [c.titulo, E.tab], [c.numero ?? "", E.tabG], [c.tono || "", E.tabG], [c.ritmo || "", E.tabG],
        [celdaAcordes(c, !!pagina), esLink ? E.tabLink : E.tabG], ...(pagina ? [[pagina(c), E.tab]] : [])];
      valores.forEach(([v, e], i) => { if (String(v).trim()) celda(v, i, base, e); });
      if (esLink) pg().a.push([xs[5], y, ws[5], FILA, urlDe(a)]);
      y += FILA;
      pg().l.push([MARGEN, y, ANCHO - MARGEN, y, RAYA, 0.5]);
    });
    return paginas;
  }

  /** Arma el archivo PDF: objetos, contenido de cada página, links y la tabla xref. */
  function archivo(paginas, encabezado, encabezadoDer) {
    const cadena = t => "(" + [...t].map(ch => { const b = byte(ch); return b === 40 || b === 41 || b === 92 ? "\\" + String.fromCharCode(b) : String.fromCharCode(b); }).join("") + ")";
    const num = v => (Math.round(v * 100) / 100).toString();
    const col = c => c.map(num).join(" ");
    const objs = [null, "<< /Type /Catalog /Pages 2 0 R >>", null];
    const nFuente = {};
    for (const [k, nombre] of Object.entries(FUENTES)) {
      nFuente[k] = objs.length;
      objs.push(`<< /Type /Font /Subtype /Type1 /BaseFont /${nombre} /Encoding /WinAnsiEncoding >>`);
    }
    const fuentes = Object.entries(nFuente).map(([k, id]) => `/F${k} ${id} 0 R`).join(" ");
    const kids = [];
    paginas.forEach((pg, i) => {
      const pie = `Corario Abel · ${i + 1} de ${paginas.length}`;
      const textos = [
        [encabezado, MARGEN, 34, E.enc], [encabezadoDer, ANCHO - MARGEN - ancho(encabezadoDer, E.encDer), 34, E.encDer],
        ...pg.t, [pie, (ANCHO - ancho(pie, E.pie)) / 2, ALTO - 26, E.pie],
      ];
      const lineas = [[MARGEN, 41, ANCHO - MARGEN, 41, AZUL, 0.8], ...pg.l];
      const cont = [
        ...pg.r.map(([x, y, w, h, c]) => `${col(c)} rg ${num(x)} ${num(ALTO - y - h)} ${num(w)} ${num(h)} re f`),
        ...lineas.map(([x1, y1, x2, y2, c, g]) => `${col(c)} RG ${num(g)} w ${num(x1)} ${num(ALTO - y1)} m ${num(x2)} ${num(ALTO - y2)} l S`),
        ...textos.map(([t, x, y, [f, tam, c]]) => `${col(c)} rg BT /F${f} ${tam} Tf ${num(x)} ${num(ALTO - y)} Td ${cadena(t)} Tj ET`),
      ].join("\n");
      const idCont = objs.length; objs.push(`<< /Length ${cont.length} >>\nstream\n${cont}\nendstream`);
      const anotaciones = pg.a.map(([x, y, w, h, url]) => {
        objs.push(`<< /Type /Annot /Subtype /Link /Rect [${num(x)} ${num(ALTO - y - h)} ${num(x + w)} ${num(ALTO - y)}] /Border [0 0 0] /A << /S /URI /URI ${cadena(url)} >> >>`);
        return (objs.length - 1) + " 0 R";
      });
      const idPag = objs.length;
      objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ANCHO} ${ALTO}] /Contents ${idCont} 0 R /Resources << /Font << ${fuentes} >> >>${anotaciones.length ? ` /Annots [${anotaciones.join(" ")}]` : ""} >>`);
      kids.push(idPag + " 0 R");
    });
    objs[2] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${kids.length} >>`;
    let s = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
    const pos = [];
    for (let i = 1; i < objs.length; i++) { pos[i] = s.length; s += `${i} 0 obj\n${objs[i]}\nendobj\n`; }
    const xref = s.length;
    s += `xref\n0 ${objs.length}\n0000000000 65535 f \n` + pos.slice(1).map(p => String(p).padStart(10, "0") + " 00000 n \n").join("");
    s += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    const bytes = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i) & 255;
    return bytes;
  }

  function crear(cs, conLetras) {
    const orden = ordenar(cs);
    const total = orden.length === 1 ? "1 canción" : orden.length + " canciones";
    const fecha = new Date().toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });
    let paginas;
    if (!conLetras) paginas = indice(orden, null);
    else {
      const { paginas: hojas, inicio } = letras(orden);
      const nIndice = indice(orden, () => 0).length;
      paginas = [...indice(orden, c => nIndice + (inicio[c.uuid] ?? 0) + 1), ...hojas];
    }
    const encabezado = conLetras ? "Corario Abel — Cancionero" : "Corario Abel — Índice de canciones";
    return { bytes: archivo(paginas, encabezado, `${total} · ${fecha}`), paginas: paginas.length };
  }
  return { crear };
})();

async function crearPdf(conLetras) {
  aviso("Preparando el PDF…");
  await new Promise(r => setTimeout(r, 30));   // deja ver el aviso antes del trabajo
  const { bytes, paginas } = Pdf.crear(canciones, conLetras);
  const nombre = conLetras ? "Corario-Abel-cancionero.pdf" : "Corario-Abel-indice.pdf";
  const archivo = new File([bytes], nombre, { type: "application/pdf" });
  const url = URL.createObjectURL(archivo);
  const puedeCompartir = navigator.canShare && navigator.canShare({ files: [archivo] });
  abrirDialogo(`<h3>PDF listo</h3><p>${esc(nombre)} · ${paginas} ${paginas === 1 ? "página" : "páginas"}.</p>
    <p>Ábrelo para verlo o imprimirlo${puedeCompartir ? ", o compártelo para enviarlo por WhatsApp o guardarlo en Archivos" : ", o descárgalo"}.</p>
    <div class="pie"><button class="boton borde" id="pdfAbrir">Abrir</button>
    <button class="boton" id="pdfCompartir">${puedeCompartir ? "Compartir o guardar" : "Descargar"}</button></div>`, () => setTimeout(() => URL.revokeObjectURL(url), 60000));
  $("#pdfAbrir").onclick = () => { if (!window.open(url, "_blank")) location.href = url; };
  $("#pdfCompartir").onclick = async () => {
    if (puedeCompartir) {
      try { await navigator.share({ files: [archivo], title: "Cancionero Corario Abel" }); } catch (e) { if (e.name !== "AbortError") aviso("No se pudo compartir"); }
    } else {
      const a = document.createElement("a"); a.href = url; a.download = nombre; document.body.append(a); a.click(); a.remove();
    }
  };
}

// ---------- Pantalla: Ajustes ----------
function pantallaAjustes() {
  const est = ESTILOS[pref.proyeccion] || ESTILOS[0], fu = FUENTES[pref.fuente] || FUENTES[0];
  const colorMuestra = (f, i) => {
    if (i === 0) return "background:linear-gradient(135deg,#fff 50%,#1b1b1f 50%)";
    if (i === FONDO_PERSONALIZADO) return `background:${hsl(pref.fondoMatiz, pref.fondoPersOscuro ? .35 : .55, pref.fondoPersOscuro ? .12 : .93)}`;
    return `background:${f.color || (f.oscuro ? "#1b1c22" : "#ffffff")}`;
  };
  app.innerHTML = barra("Ajustes", botonAtras()) + `<main class="pagina">
    <div class="seccion"><h3>Fondo de la app</h3>
      <div class="muestras">${FONDOS.map((f, i) => `<button class="muestra ${pref.fondo === i ? "on" : ""}" data-fondo="${i}"><i style="${colorMuestra(f, i)}">${pref.fondo === i ? ico("check") : ""}</i>${esc(f.n)}</button>`).join("")}</div>
      ${pref.fondo === FONDO_PERSONALIZADO ? `<div style="margin-top:12px"><input type="range" class="deslizador matiz" id="matiz" min="0" max="360" value="${pref.fondoMatiz}">
        <label class="fila" style="margin-top:10px"><input type="checkbox" class="check" id="persOscuro" ${pref.fondoPersOscuro ? "checked" : ""}> Versión oscura</label></div>` : ""}
      <h3>Color principal</h3>
      <div class="muestras">${PALETAS.map((p, i) => `<button class="muestra ${pref.paleta === i ? "on" : ""}" data-paleta="${i}"><i style="background:${p.p};color:#fff">${pref.paleta === i ? ico("check") : ""}</i>${p.n}</button>`).join("")}</div>
      <h3>Tamaño de la letra: ${pref.tamLetra}</h3>
      <input type="range" class="deslizador" id="tamLetra" min="13" max="36" step="1" value="${pref.tamLetra}">
    </div>
    <div class="separador"></div>
    <div class="seccion"><h3>Presentación al proyectar</h3>
      <div class="muestras">${ESTILOS.map((e, i) => `<button class="muestra ${pref.proyeccion === i ? "on" : ""}" data-estilo="${i}"><i style="background:${e.f};color:${e.t}">Aa</i>${e.n}</button>`).join("")}</div>
      <h3>Tipo de letra</h3>
      <div class="chips">${FUENTES.map((f, i) => `<button class="chip ${pref.fuente === i ? "on" : ""}" data-fuente="${i}" style="font-family:${f.familia};font-weight:${f.peso}">${f.n}</button>`).join("")}
        <button class="chip ${pref.cursiva ? "on" : ""}" id="cursiva" style="font-style:italic;font-family:${fu.familia};font-weight:${fu.peso}">${pref.cursiva ? ico("check") : ""}Cursiva</button></div>
      <h3>Tamaño al proyectar: ${pref.tamProyeccion}</h3>
      <input type="range" class="deslizador" id="tamProy" min="18" max="90" step="1" value="${pref.tamProyeccion}">
      <h3>Vista previa</h3>
      <div class="vista-previa" style="background:${est.f};color:${est.t};font-family:${fu.familia};font-weight:${fu.peso};font-style:${pref.cursiva ? "italic" : "normal"}">Cuán grande es Él,<br>su amor nos demostró,<br>nos ha perdonado</div>
    </div>
    <div class="separador"></div>
    <button class="opcion" id="compartirApp">${ico("compartir")}<div class="info">Compartir Corario Abel<small>Código QR o enlace para que otros la instalen</small></div></button>
    <a class="opcion" href="#/ayuda">${ico("ayuda")}<div class="info">Ayuda<small>Cómo usar cada función de Corario</small></div></a>
    <a class="opcion" href="#/acerca">${ico("info")}<div class="info">Acerca de Corario Abel<small>Versión, autor y contacto</small></div></a>
    <div class="caja"><button class="boton borde" id="restablecer">Restablecer apariencia</button></div>
    <div class="version">Corario Abel ${VERSION_APP} para iPhone y Android · © 2026 ${AUTOR.nombre}</div>
  </main>`;
  const cambiar = (cambio, repintar = true) => { Object.assign(pref, cambio); guardarPref(); aplicarTema(); if (repintar) { const y = scrollY; pantallaAjustes(); scrollTo(0, y); } };
  $("#compartirApp").onclick = dialogoCompartirApp;
  $$("[data-fondo]").forEach(b => b.onclick = () => cambiar({ fondo: +b.dataset.fondo }));
  $$("[data-paleta]").forEach(b => b.onclick = () => cambiar({ paleta: +b.dataset.paleta }));
  $$("[data-estilo]").forEach(b => b.onclick = () => cambiar({ proyeccion: +b.dataset.estilo }));
  $$("[data-fuente]").forEach(b => b.onclick = () => cambiar({ fuente: +b.dataset.fuente }));
  $("#cursiva").onclick = () => cambiar({ cursiva: !pref.cursiva });
  if ($("#matiz")) {
    $("#matiz").oninput = e => cambiar({ fondoMatiz: +e.target.value }, false);
    $("#matiz").onchange = () => cambiar({});
    $("#persOscuro").onchange = e => cambiar({ fondoPersOscuro: e.target.checked });
  }
  $("#tamLetra").oninput = e => cambiar({ tamLetra: +e.target.value }, false);
  $("#tamLetra").onchange = () => cambiar({});
  $("#tamProy").onchange = e => cambiar({ tamProyeccion: +e.target.value });
  $("#restablecer").onclick = () => cambiar({ ...PREF_INICIAL, bienvenida: pref.bienvenida });
}

/** Lo que se le pide a una IA para que entregue los acordes como la app los lee (igual que en Android). */
const PEDIDO_ACORDES = `Necesito los acordes de la canción "[TÍTULO]" de [AUTOR O INTÉRPRETE]. Enlace: [LINK, si lo tienes].

Son para el comité de alabanza de una congregación donde cantan juntos hombres y mujeres.

1. Dime el tono original, el compás (4/4, 3/4, 6/8…), el tempo aproximado en golpes por minuto y, si lo sabes, la nota más baja y la más alta de la melodía.
2. Escoge UN solo tono cómodo para la congregación: que la melodía quede, en lo posible, entre La y Re (máximo Mi), con los hombres una octava abajo de las mujeres. Entre dos tonos parecidos, prefiere el más fácil en guitarra.
3. Entrega los acordes solo en ese tono, exactamente con este formato y sin tablas ni negritas:

PROPUESTA PARA CONGREGACIÓN: Re mayor (D)
Intro: D | A | Bm | G
Estrofa: D | % | Bm | G A
Coro: G | A | D | %

Reglas:
- Acordes en letras (C, D, Em, F#m, Bb, D/F#).
- Las barras | separan los compases: cada espacio entre dos barras es UN compás completo de la canción.
- Si en un compás hay dos o más acordes, escríbelos juntos, separados por un espacio: | G A |
- Si un acorde dura más de un compás, escribe % en cada compás siguiente: D | % (nunca al comienzo de un renglón).
- Pon todos los compases de cada parte, para que la duración sea la real.
- Una parte de la canción por renglón: Intro, Estrofa, Pre-coro, Coro, Puente, Final. Si no tiene alguna, no la pongas.
- Los acordes del formato son solo un ejemplo: no los copies, pon los de esta canción.
- No escribas la letra ni explicaciones dentro de los acordes.
- Si no estás seguro de un acorde, escribe (?) en su compás. No lo inventes.`;
/** El pedido con los datos de la canción ya puestos. Lo que no tiene, no se menciona. */
function pedidoAcordes(c) {
  const v = s => (s || "").trim();
  return `Necesito los acordes de la canción cristiana "${v(c.titulo)}"${v(c.autor) ? ` (autor o referencia: ${v(c.autor)})` : ""}.${v(c.link) ? ` Enlace: ${v(c.link)}` : ""}`
    + PEDIDO_ACORDES.slice(PEDIDO_ACORDES.indexOf("\n"));
}
/** Copia el pedido y explica qué hacer. [irAPegar]: abre la edición de la canción, si no está ya en ella. */
async function pedirAcordesIA(c, irAPegar = null) {
  await copiar(pedidoAcordes(c), true);   // la ventana ya dice que se copió
  abrirDialogo(`<h3>Texto copiado para la IA</h3>
    <ol class="pasos-ia">
      <li>Abre tu IA (ChatGPT, Gemini o la que uses), pega el texto y envíalo.</li>
      <li>De la respuesta, copia desde «PROPUESTA» hacia abajo.</li>
      <li>${irAPegar ? "Vuelve aquí, toca «Pegar los acordes»" : "Vuelve aquí"} y pégalos en el campo Acordes.</li>
      <li>En Tono pon el de la propuesta y guarda.</li>
    </ol>
    <p>La IA se puede equivocar o inventar acordes, y marca con (?) los que no tiene seguros: que un músico los pruebe antes del culto.</p>
    <div class="pie">${irAPegar ? `<button class="boton borde" id="iaNo">Cerrar</button><button class="boton" id="iaPegar">Pegar los acordes</button>` : `<button class="boton" id="iaNo">Entendido</button>`}</div>`);
  $("#iaNo").onclick = cerrarDialogo;
  if (irAPegar) $("#iaPegar").onclick = () => { cerrarDialogo(); irAPegar(); };
}
// ---------- Pantalla: Ayuda ----------
const AYUDA = [
  ["Instalar Corario en el iPhone", [
    "Abre la página de Corario en Safari.",
    "Toca el botón Compartir (el cuadro con la flecha hacia arriba) y elige «Agregar a pantalla de inicio».",
    "Corario queda con su ícono como cualquier app, y funciona sin internet.",
    "Tus canciones, favoritas y listas se guardan en el teléfono. Haz un respaldo de vez en cuando.",
  ]],
  ["Buscar canciones", [
    "Escribe en la barra de búsqueda el título, el número del himnario o cualquier frase de la letra.",
    "¿No sabes el título? Escribe lo que recuerdes de la letra, por ejemplo «a donde me iré de tu espíritu». Debajo de cada resultado aparece el verso donde está la frase.",
    "La búsqueda es exacta: solo salen las canciones que tienen lo que escribiste tal cual y en ese orden. Mientras más escribes, menos resultados.",
    "Primero salen los títulos que empiezan así, después los que lo contienen y al final las que lo tienen en la letra.",
    "No importan las tildes, las mayúsculas ni las comas: «jehova» encuentra «Jehová».",
    "Si escribes solo un número (por ejemplo 23), aparece el himno con ese número.",
    "Al escribir, el listado vuelve arriba solo, para que veas la primera canción encontrada.",
  ]],
  ["Buscar por voz", [
    "Toca el micrófono 🎤 que está dentro de la barra de búsqueda y di el título o una frase de la canción, por ejemplo \"a donde me iré\". Mientras escucha, el micrófono se pone rojo.",
    "El teléfono escribe lo que oyó y busca al instante. Si oyó una palabra distinta, Corario busca las canciones que tienen la mayoría de las palabras que dijiste.",
    "Habla cerca del teléfono; en el culto, con la música alta, ayuda decir solo 3 o 4 palabras.",
    "La primera vez el teléfono pide permiso para usar el micrófono: toca Permitir. Si dice «Falta el permiso del micrófono», ahí mismo te explica cómo darlo.",
    "Lo que siempre funciona: toca la caja de búsqueda y usa el micrófono 🎤 del teclado. Lo que digas se escribe y la canción aparece al instante.",
    "En el iPhone la voz de Safari usa el Dictado de Apple: debe estar activado en Ajustes › General › Teclado › Dictado.",
    "Funciona en Chrome (Android) y en Safari (iPhone). Si el micrófono no aparece, tu navegador no permite la búsqueda por voz; en el iPhone, si no funciona desde el ícono de la pantalla de inicio, ábrela en Safari.",
  ]],
  ["En el culto: marcar canciones y letras seguidas", [
    "Cada canción del listado tiene un cuadrito ☐ al frente. Tócalo para marcarla: la canción sube al principio del listado, en el orden en que las vas marcando.",
    "Así, mientras diriges, puedes bajar por el listado (por ejemplo después de mantener oprimida la canción base para ver su mismo tono y ritmo), marcar las que te sirven y con la flechita ↑ volver arriba: ahí están todas juntas.",
    "Las marcadas se quedan arriba aunque cambies de tono con las flechas ◀ ▶ o cambies los filtros. Así puedes marcar canciones de varios tonos. (Mientras escribes una búsqueda no suben, para que veas lo que buscas.)",
    "Para quitar una, toca otra vez su cuadrito y vuelve a su lugar en orden alfabético. Para quitarlas todas de un toque, usa «Desmarcar» en la barra de las marcadas; si fue sin querer, toca «Deshacer».",
    "El botón «Letras» abre las LETRAS SEGUIDAS: todas las canciones marcadas una tras otra, para que quien dirige cante sin buscar. La pantalla no se apaga mientras está abierta.",
    "Arriba hay un acceso rápido con el número, el título y el tono de cada una: tócalo y salta a esa canción.",
    "Entre una canción y la siguiente aparece el aviso del tono: «Sigue en el mismo tono» o «Sube 1 tono: de Sol a La», para que los músicos estén listos.",
    "Con ↑ ↓ cambias el orden de una canción y con la X la desmarcas, sin salir de ahí. Si tiene acordes escritos, «Ver acordes» los muestra.",
    "En el menú ⋮: proyectar las marcadas, guardarlas como una lista (por ejemplo «Culto 10 dic 2026») o anotarlas como cantadas hoy.",
    "Las marcas se guardan aunque cierres la app: puedes prepararlas antes del culto.",
  ]],
  ["Manantial, Cristianas y Todas", [
    "Los tres botones debajo de la búsqueda separan el compilatorio Manantial (las canciones con número) de las demás canciones cristianas.",
    "Todas, que es la opción normal, muestra todas las canciones.",
    "En Manantial las canciones se ordenan por número.",
  ]],
  ["Filtros, mismo tono y ritmo, y flechas de tono", [
    "Además de los tres botones, hay filtros de Favoritas, Mis canciones, Tono, Ritmo y Tema.",
    "En Tema se abre una lista con un buscador: escribe con qué empieza (con «E» salen Esperanza, Evangelistico…) y toca el tema que quieras. «Todos» quita el filtro.",
    "La X al final de los filtros reinicia todo y vuelve al listado original en cualquier momento.",
    "Mantén oprimida una canción del listado para ver todas las que tienen su mismo tono y ritmo. Sirve para armar enlaces de alabanza sin cambiar de tonalidad.",
    "La canción que oprimiste queda de primera, resaltada como CANCIÓN BASE: es con la que se empieza a ministrar. Sigue arriba aunque cambies de tono con las flechas.",
    "Al hacerlo se activan las flechas de arriba: ◀ baja un tono y ▶ sube un tono, mostrando las canciones de ese nuevo tono con el mismo ritmo.",
    "Las flechas saltan los tonos en los que no hay canciones, y conservan si el tono es mayor o menor.",
    "Si bajas mucho por el listado, aparece una flecha redonda para volver al principio.",
  ]],
  ["Ver una canción", [
    "Toca una canción para ver su letra, tono, ritmo, número y temas.",
    "La estrella la marca como favorita. A− y A+ cambian el tamaño de la letra.",
    "Si tiene link, el botón «Escuchar / ver» la abre en YouTube, Spotify o donde esté. Si no, «Buscar en YouTube» la busca por el título.",
    "Si tiene acordes, aparece «Ver acordes»: abre la página donde están o los muestra debajo, si están escritos.",
    "Si no tiene acordes, aparece «Pedir acordes a la IA»: copia el pedido con el título, el autor y el link de la canción, para pegarlo en ChatGPT, Gemini o la IA que uses.",
    "En «Ver acordes», ♭ y ♯ bajan o suben medio tono todos los acordes. Es solo para verlos: lo guardado no cambia, y «Original» los deja como están escritos. Si están escritos en otro tono, «Pasar a…» los lleva al tono de la canción.",
    "En «Cejilla» eliges el traste y verás las formas que se tocan en la guitarra; las que llevan ★ son las más fáciles.",
    "«Escuchar» toca los acordes con sonido de guitarra, y si tocas un acorde suena solo ese. Mira «Escuchar los acordes» en esta ayuda.",
    "El ícono de compartir la envía por WhatsApp u otra app.",
    "En el menú ⋮ puedes agregarla a una lista, mostrar su código QR, copiar la letra o borrarla.",
    "Debajo de los datos ves cuántas veces se ha cantado y cuándo fue la última vez; «Cantada hoy» la anota en el historial.",
  ]],
  ["Agregar y editar canciones", [
    "Toca + en el listado para crear una canción, o el lápiz dentro de una canción para editarla.",
    "Al crear una canción son obligatorios el título, el tono, el ritmo y la letra; lo demás es opcional.",
    "Antes de llenar todo, toca «Verificar» (arriba, junto a Guardar): te dice si ya hay una canción con ese mismo título.",
    "Mientras escribes el título, Corario te avisa si ya existe una canción igual o parecida. Tócala para verla antes de seguir llenando.",
    "Deja una línea en blanco entre estrofas: así se separan las pantallas al proyectar.",
    "En Link pega el enlace donde se puede escuchar o ver la canción. La lupa la busca en YouTube por ti.",
    "En Acordes pega el link de una página con los acordes, o escríbelos directamente (por ejemplo, la propuesta en otro tono para un grupo de alabanza de mujeres). La lupa busca los acordes en internet, y «Pedir acordes a la IA» copia el pedido con los datos de la canción.",
    "Los temas los puedes escribir separados por coma o tocar los que ya existen.",
    "Al final del formulario está la casilla «🔒 Inmodificable». Al actualizar la base de canciones se reemplazan todas, también las que editaste, excepto las que tienen esta marca. Si no quieres perder tus cambios, márcala: se queda siempre tal como la dejaste. Puedes quitarla cuando quieras editando la canción.",
    "Al guardar una canción nueva, Corario te pregunta si la quieres compartir en la página de Facebook de Corario Abel.",
  ]],
  ["Acordes: pegarlos, cambiar el tono y pedirlos a la IA", [
    "Abre la canción, toca el lápiz, pega los acordes en el campo Acordes y guarda. Se pegan una sola vez: después la app los lleva al tono que necesites.",
    "Puedes pegarlos encima de la letra, cada uno sobre su sílaba; por partes con barras (Coro: G | D | C D7 | G), o dentro de la letra entre corchetes ([Sol]Hoy vengo). Sirven en español (Sol, Lam, Re7) o en letras (G, Am, D7).",
    "Lo mejor es con barras: cada espacio entre barras es un compás, dos acordes juntos se lo reparten y % alarga el anterior un compás más. Así «Escuchar» los toca con su duración.",
    "¿Qué significa %? Es «seguir en el mismo acorde un compás más».",
    "Escribe los acordes con mayúscula inicial y los menores pegados (Lam o Am). No mezcles letra y acordes en un mismo renglón, a menos que uses corchetes.",
    "Si pegas dos versiones, ponle a cada una un título en mayúsculas, como TONO ORIGINAL y PROPUESTA. Así la app no las mezcla.",
    "En «Ver acordes», ♭ baja medio tono y ♯ lo sube. Con «Original» vuelven a verse como los pegaste. Si pegaste un enlace, la app solo abre esa página.",
    "Cejilla: si cantan en La y eliges Cejilla 2, verás las formas de Sol. El guitarrista toca acordes de Sol con la cejilla en el traste 2, y suena en La.",
    "Para un comité con voces de hombres y mujeres, el tono original suele quedar incómodo. Pide a la IA (ChatGPT, Gemini o la que uses) una sola versión en un tono cómodo para todos: abre la canción y toca «Pedir acordes a la IA». Copia el texto con el título, el autor y el link ya puestos; pégalo en tu IA. Si la canción ya tiene acordes, el botón está al editarla, debajo del campo Acordes.",
    "Cuando la IA responda, copia solo desde «PROPUESTA» hacia abajo. Vuelve a Corario, toca «Pegar los acordes», pégalos en el campo Acordes, pon en Tono el de esa propuesta y guarda.",
    "El pedido le dice a la IA que escriba los acordes por compases, con barras, y que te diga el compás y el tempo. Esos dos no se guardan solos: ponlos en el botón ♩ de «Ver acordes». El compás de 4/4 son 4 golpes; el de 3/4, 3; y el de 6/8, 2.",
    "La app no trae los acordes sola: prepara el pedido, y la respuesta la da la IA que uses. Si la IA no está segura de un acorde, lo marca con (?): que un músico lo revise y ponga el correcto.",
    "¿La canción no está en Corario? El botón de abajo copia el mismo pedido en blanco: cambia lo que está entre corchetes.",
    "La IA se equivoca con los acordes y a veces los inventa, sobre todo en coros poco conocidos. Que un músico los pruebe con la grabación antes de usarlos en el culto.",
    "Si un día necesitan otro tono, cámbialo en la lista de ese culto. La canción queda igual.",
  ], PEDIDO_ACORDES],
  ["Escuchar los acordes", [
    "Abre una canción que tenga acordes escritos y toca «Ver acordes». También sirve en las letras seguidas.",
    "Toca cualquier acorde y suena como en una guitarra. Es útil para quien está aprendiendo o para confirmar el tono antes de cantar.",
    "«Escuchar» toca todos los acordes en orden y resalta el que va sonando; «Parar» lo detiene. Si mientras suena tocas otro acorde, sigue desde ahí.",
    "El botón ♩ que está al lado muestra el tempo, en golpes por minuto. Tócalo para cambiarlo: con − y +, con la barra, o con «Marcar con el dedo», tocando el botón varias veces al ritmo de la canción.",
    "Ahí mismo eliges cuántos golpes dura cada acorde: 2, 3 o 4. El 3 sirve para las canciones con ritmo de vals.",
    "Si los acordes están escritos con barras (G | D | C D7 | G), cada espacio entre barras es un compás y los acordes que están juntos se lo reparten: Do y Re7 duran la mitad cada uno. El signo % alarga el acorde anterior un compás más.",
    "«Metrónomo» agrega un clic en cada golpe, más fuerte al comienzo del compás.",
    "El tempo queda guardado en cada canción, en tu teléfono y en tu respaldo. Si no lo has puesto, la app usa uno según el ritmo: Lento 72, Moderado 96 y Rápido 126. «Volver al inicial» quita el tuyo.",
    "Suena en el tono que tengas en pantalla: si lo subes o bajas con ♭ y ♯, o pones cejilla, se oye con ese cambio.",
    "Es una guía para ensayar los cambios, no una pista: no trae la melodía. Si los acordes están encima de la letra, sin barras, todos duran lo mismo, porque lo escrito no dice cuánto dura cada uno.",
    "Si pegaste dos versiones, «Escuchar» toca la que está en el tono que muestra la app. Para oír la otra, toca «Escuchar» y luego un acorde de esa versión.",
    "Si la canción solo tiene el link de una página, no hay acordes para tocar: pégalos escritos en el campo Acordes.",
    "¿No se oye? Sube el volumen de música del teléfono y, en el iPhone, revisa que no esté en silencio.",
    "El sonido lo crea el teléfono en el momento: funciona sin internet y no gasta datos.",
  ]],
  ["Listas de servicio", [
    "En la pestaña Listas crea una lista con nombre y fecha (por ejemplo «Culto dominical»).",
    "Toca + dentro de la lista para agregar canciones, o desde una canción usa ⋮ › Agregar a una lista.",
    "El + dentro de la lista abre el armador: busca, filtra por Manantial, Cristianas, tono, ritmo o tema, y toca una canción para agregarla (o quitarla si ya estaba).",
    "En el armador también puedes mantener oprimida una canción para ver las de su mismo tono y ritmo, cambiar de tono con las flechas ◀ ▶ y borrar esa clasificación con la X.",
    "El lápiz de arriba agrega una indicación para el grupo (ej. «Ofrenda», «Repetir el coro»). Tócala para editarla y quítala con la X.",
    "Con las flechas cambias el orden y con la X quitas una canción o indicación de la lista (la canción no se borra de tu biblioteca).",
    "El botón «Letras» de la lista muestra todas sus letras seguidas, con sus indicaciones y el aviso de cambio de tono entre canciones, como en «Letras seguidas».",
    "Junto a cada canción de la lista está su tono con un lápiz: tócalo para elegir en qué tono la cantan en esa lista. La canción original no cambia. Con ese tono salen los acordes, los avisos de cambio de tono y la lista que compartes.",
    "Al lado del tono dice «Completa»: tócalo para cantar solo una parte de esa canción (el coro, una estrofa o las que marques). En esa lista, las letras seguidas, la proyección y lo que compartes traen solo esas partes. La canción original no cambia.",
    "El botón de compartir envía la lista al grupo de alabanza por WhatsApp, con sus indicaciones y un código. Quien la recibe copia el mensaje completo y en Listas toca la flecha hacia abajo › «Pegar el mensaje»: se crea la misma lista en su teléfono.",
    "En ⋮ › Mostrar código QR aparece un código que los músicos escanean para recibir la lista al instante, sin WhatsApp. Puedes mostrarlo en el teléfono o en la pantalla del proyector.",
    "En ⋮ › Marcar como cantada hoy, las canciones de la lista quedan anotadas en el historial.",
    "En el armador, debajo de cada canción, verás cuándo se cantó por última vez, para no repetir siempre las mismas.",
  ]],
  ["Crear popurrí con IA", [
    "En la pestaña Listas toca «Crear popurrí con IA».",
    "Elige el ritmo (rápido, moderado o lento), si quieres coritos, canciones o mixto, y cuántas canciones (mínimo 3). Si quieres, elige la canción con que empieza; si no, la IA escoge una.",
    "La IA propone canciones del mismo ritmo en tonos que empalman: el mismo tono, o medio tono o un tono arriba o abajo. Entre canción y canción te dice si sube, baja o sigue en el mismo tono.",
    "Prefiere las que el grupo ya ha cantado (según tu historial), evita las que se cantaron hace menos de dos semanas y tiene en cuenta tus favoritas y los temas de la canción base.",
    "En «¿Qué parte de cada una?» decides cómo se cantan: «Completas»; «Una parte», para que tú marques en cada canción las estrofas que quieras (la primera, la última, el coro…); o «Solo los coros», y la IA deja solo el coro de cada una.",
    "En la propuesta, toca el botón con el lápiz («Elegir parte», «Completa», «Solo el coro»…) y marca lo que cantan de esa canción. Puedes mezclar: una completa, de otra solo una estrofa y de otra el coro. Si no eliges parte en una canción, queda completa.",
    "¿El coro de una canción no aparece? Edítala y escribe «Coro» en el renglón de encima del coro, con un renglón en blanco antes.",
    "¿No te sabes una? Toca su X y la IA pone otra en su lugar. Las que quites no las vuelve a proponer.",
    "«Agregar otra» suma una canción más que empalme; «Elegir una yo» te deja agregar la que quieras. «Otra propuesta» arma un popurrí distinto.",
    "Al final toca «Guardar y ver las letras»: queda guardado como lista y se abren sus letras seguidas.",
    "Las canciones que no tienen ritmo no salen en el popurrí: ponles el ritmo con el lápiz de la canción.",
    "La IA no propone canciones que tengan el tema Infantil. Si quieres una, agrégala con «Elegir una yo».",
    "Todo se calcula en el teléfono: funciona sin internet y no tiene costo.",
  ]],
  ["Agenda", [
    "Arriba en Canciones, el ícono de calendario abre la Agenda: un cuaderno para anotar rápido en el servicio, sin abrir otra app.",
    "Escribe la anotación (las canciones que canta el comité, un popurrí, un tono…) y toca Guardar: queda con la fecha de hoy.",
    "Las anotaciones se ven por día, las más nuevas arriba. Toca una para editarla, copiarla, borrarla o buscarla en Corario.",
    "«Buscar en Corario» busca esa canción en el cancionero; si la anotación tiene varios renglones, eliges cuál.",
    "La agenda se guarda también en el respaldo.",
  ]],
  ["Recibir una lista con código QR", [
    "Abre la cámara del iPhone y apunta al código QR que te muestran. Toca el aviso que aparece: se abre Corario con las canciones.",
    "Toca «Agregar a mi biblioteca»: se crea la lista con sus indicaciones, en el mismo orden.",
    "Si tienes Corario instalado en la pantalla de inicio y el código se abrió en Safari, toca allí «Copiar código», abre Corario desde su ícono y pégalo en Importar.",
    "El QR trae solo el nombre de las canciones del Corario, porque todos las tienen. Las canciones propias de quien comparte sí vienen completas.",
    "Si alguna canción no la tienes, aparece en rojo: pide que te la compartan por WhatsApp.",
    "En Android se escanea desde Corario: pestaña Listas › ícono de QR.",
  ]],
  ["Historial de canciones cantadas", [
    "Corario anota solo cada canción que proyectas, con la fecha.",
    "Si no usas proyector, en una lista toca ⋮ › Marcar como cantada hoy, o dentro de una canción toca «Cantada hoy».",
    "Dentro de cada canción ves cuántas veces se ha cantado y cuándo fue la última vez. Si la marcaste por error, toca «Quitar la de hoy».",
    "En la pestaña Listas, el ícono del reloj abre el Historial con tres secciones:",
    "Recientes: lo que se cantó en los últimos 3 meses, día por día.",
    "Más cantadas: las que más se repiten.",
    "Olvidadas: las que se cantaron alguna vez pero no en los últimos 6 meses. Buenas para rescatar coros.",
    "El historial se guarda también en el respaldo.",
    "La IA del popurrí usa el historial para proponer canciones que el grupo ya conoce y no repetir las de hace poco.",
  ]],
  ["Proyectar", [
    "Toca Proyectar en una canción, o el botón de proyección en una lista para pasar por todas sus canciones.",
    "Se muestra una estrofa a la vez en pantalla completa.",
    "Toca la parte derecha para avanzar y la izquierda para volver, o desliza el dedo.",
    "Abajo a la derecha están: el ojo tachado (pantalla negra), el tamaño de la letra y la X para salir.",
    "Pantalla negra: deja la pantalla en negro durante la oración o la predicación. Toca la pantalla para volver a mostrar la letra.",
    "Control remoto o teclado Bluetooth: ▶, ▼, Av Pág, espacio o Enter avanzan; ◀, ▲ o Re Pág vuelven; la tecla B o el punto ponen la pantalla negra. Funciona con los controles de presentación (clickers).",
    "Para verla en un televisor, usa Duplicar pantalla (AirPlay) desde el Centro de control del iPhone.",
    "En un computador con proyector: al proyectar, toca el ícono de pantalla para abrir la ventana del público. Arrástrala al proyector y haz clic en ella para verla en pantalla completa.",
    "La ventana principal queda como control: muestra la estrofa actual, la siguiente (solo para ti) y botones grandes de Anterior, Negro y Siguiente. La ventana del público se puede dejar abierta todo el servicio.",
    "Los colores, el tipo de letra y la cursiva se cambian en Ajustes › Presentación al proyectar.",
  ]],
  ["Compartir e intercambiar", [
    "Toca el ícono de compartir en una canción o en una lista y elige: WhatsApp, Otra app o Solo la letra, sin código.",
    "El mensaje trae la letra y, al final, un código que empieza con CORARIO1. El link de YouTube no se ve en el mensaje (así en Facebook se ve la letra y no el video), pero viaja dentro del código.",
    "Quien lo recibe copia el mensaje completo, abre Corario y toca Importar (la flecha hacia abajo, arriba en Canciones).",
    "También puedes mostrar un código QR: en una canción, ⋮ › Código QR; en una lista, ⋮ › Mostrar código QR.",
    "Funciona entre iPhone y Android: los códigos son los mismos en las dos versiones.",
  ]],
  ["Respaldo", [
    "En la pestaña Respaldo toca Exportar para guardar tus canciones propias, favoritas y listas en un archivo.",
    "Guárdalo en Archivos o iCloud, o envíatelo por WhatsApp para no perderlo.",
    "En un teléfono nuevo, instala Corario y toca Restaurar para cargar el archivo. No se borra nada de lo que ya hay.",
    "Corario te lo recuerda: si tienes canciones propias, favoritas o listas y hace 30 días no guardas una copia (o nunca la has guardado), al abrir la app aparece un aviso. «Más tarde» lo pospone una semana.",
    "El respaldo guarda también el historial de canciones cantadas.",
  ]],
  ["Base del grupo y nube", [
    "El administrador de Corario publica la base de canciones (corario-base.json) con las canciones nuevas y corregidas.",
    "La forma más fácil: en la pestaña Respaldo toca «Actualizar desde la nube». Corario descarga la base más reciente.",
    "También la puede enviar al grupo de WhatsApp: abre el archivo, toca Compartir, elige «Guardar en Archivos» y en Respaldo toca «Restaurar o cargar base».",
    "Se agregan las canciones nuevas y se reemplazan todas las que cambiaron, también las que tú editaste. Tus canciones que no vienen en la base no se borran.",
    "Las canciones que marcaste «🔒 Inmodificable» nunca se tocan: la actualización las deja como están, aunque la base traiga otra versión.",
    "Si no quieres perder tus cambios en una canción, edítala y marca «🔒 Inmodificable» antes de actualizar.",
    "Al terminar aparece un aviso con el resumen y el listado de las canciones que no se pudieron cargar, con el motivo (por ejemplo, ya tenías otra con el mismo título). «Copiar listado» lo copia para enviarlo.",
    "Al actualizar una canción así se conservan tu favorita, tus listas y el historial de esa canción.",
  ]],
  ["Cancionero en PDF", [
    "En la pestaña Respaldo, «Cancionero en PDF» crea un archivo con todas tus canciones en orden alfabético.",
    "Índice: una tabla con todas las canciones: número, título, Nº del himnario, tono, ritmo y el link de los acordes.",
    "Con letras: la misma tabla con el número de página de cada canción y luego todas las letras, a dos columnas. Debajo del título va el link de los acordes; si están escritos, van al final de la letra.",
    "Ábrelo para verlo o imprimirlo, o compártelo para enviarlo por WhatsApp o guardarlo en Archivos.",
  ]],
  ["Página de Facebook", [
    "En la página de Facebook de Corario Abel se comparten las canciones nuevas que crean los usuarios, y los avisos de nuevas versiones.",
    "Al final de esta ayuda está el botón para abrirla.",
    "Cuando creas una canción, Corario te pregunta si la quieres compartir allí: copia la canción con su código y abre la página para que la pegues en una publicación.",
    "Para agregar una canción que viste en la página, copia el texto completo de la publicación y en Corario toca Importar.",
    "¿A alguien le gustó Corario Abel? En Ajustes › Compartir Corario Abel (o en Acerca de) aparece un código QR: si la persona está a tu lado, que apunte la cámara de su teléfono al código y se le abre la página para instalarla.",
    "En esa misma ventana puedes enviarle el enlace por WhatsApp, por otra app o copiarlo: fajarua.github.io/Corario/descargar.html. La página reconoce si su teléfono es Android o iPhone y le explica cómo instalarla.",
    "Para actualizar la app no hace falta ese link: mira «Actualizar la app» en esta ayuda.",
  ]],
  ["Actualizar la app", [
    "En iPhone, Corario se actualiza sola: cuando hay una versión nueva, la próxima vez que la abras ya trae lo nuevo. No hay que descargar nada.",
    "Si acabas de oír de una novedad y no la ves, cierra Corario del todo (desliza hacia arriba en el selector de apps) y ábrela otra vez.",
    "Abre Corario siempre desde su ícono en la pantalla de inicio, no desde Safari: así se actualiza y conserva tus canciones.",
    "Las canciones nuevas no necesitan actualizar la app: llegan con «Actualizar desde la nube», en la pestaña Respaldo.",
    "En Android, la app de Corario avisa sola cuando hay una versión nueva y la instala con «Descargar e instalar».",
  ]],
  ["Personalizar", [
    "Toca el engranaje en Canciones para abrir Ajustes.",
    "Elige el fondo de la app, el color principal y el tamaño de la letra.",
    "En Presentación al proyectar eliges los colores, el tipo de letra y la cursiva, con vista previa.",
  ]],
];

function pantallaAyuda() {
  app.innerHTML = barra("Ayuda", botonAtras()) + `<main class="pagina">
    <p class="texto-ayuda">Corario te ayuda a buscar, organizar, proyectar y compartir las canciones de los servicios. Toca un tema para ver cómo funciona.</p>
    ${AYUDA.map(([t, puntos, copiable], i) => `<details class="tema-ayuda" ${i === 0 && !instalada() ? "open" : ""}><summary>${esc(t)}</summary><ul>${puntos.map(p => `<li>${esc(p)}</li>`).join("")}</ul>${copiable ? `<button class="boton tonal copiar-ayuda" data-copiar="${i}">Copiar el texto para la IA</button>` : ""}</details>`).join("")}
    <a class="tema-ayuda opcion" href="#/acerca" style="display:flex">${ico("info")}<div class="info"><b>Acerca de Corario Abel</b><small>Creado por ${AUTOR.nombre} · ${AUTOR.contacto}</small></div></a>
    <a class="creditos-facebook" href="${FACEBOOK_URL}" target="_blank" rel="noopener">Hagamos crecer juntos este corario, comparte tu nueva canción en <b>FACEBOOK</b>, <span>corarioabel</span>.</a>
    <div class="caja"><a class="boton borde ancho" href="${FACEBOOK_URL}" target="_blank" rel="noopener">${ico("compartir")}Abrir la página de Facebook</a></div>
  </main>`;
  $$("[data-copiar]").forEach(b => b.onclick = async () => { await copiar(AYUDA[+b.dataset.copiar][2]); aviso("Texto copiado. Pégalo en la IA que uses."); });
}

const ABEL = {
  titulo: "Abel, el primer adorador.",
  intro: "Abel, fue el segundo hijo de Adán y Eva y fue pastor de ovejas, es recordado en la Biblia como un ejemplo clave de adoración genuina por haber ofrecido a Dios lo mejor de su rebaño con fe y rectitud.",
  subtitulo: "Qué caracteriza su adoración.",
  puntos: [
    ["Una Actitud de fe", "En hebreos 11:4 se destaca que Abel ofreció su sacrificio «por la fe», lo que le valió el testimonio de ser justo delante de Dios."],
    ["Excelencia y entrega", "Llevó de los primogénitos y «lo más gordo» de su rebaño, mostrando diligencia y un corazón sincero en lugar de una ofrenda superficial."],
    ["Legado espiritual", "Aunque murió joven, el Nuevo Testamento nos muestra que su testimonio de fe sigue hablando hasta el día de hoy."],
    ["Recompensa", "Dios también recompensó a Abel incluyéndolo en el Salón de la Fama de la Fe. Hebreos 11:4 termina con la frase: «Y por medio de ella, aunque muerto, todavía habla»"],
  ],
};

// ---------- Pantalla: Acerca de ----------
function pantallaAcerca() {
  app.innerHTML = barra("Acerca de Corario Abel", botonAtras()) + `<main class="pagina acerca">
    <div class="logo">${ico("nota")}</div>
    <h2>Corario Abel</h2>
    <div style="color:var(--tenue)">Versión ${VERSION_APP} para iPhone y Android</div>
    <div class="tarjeta"><small>Creado por</small><div class="grande">${AUTOR.nombre}</div><div>${AUTOR.detalle}</div><div class="cita">${AUTOR.contacto}</div><div><a class="cita" href="mailto:${AUTOR.correo}?subject=Corario%20Abel">${AUTOR.correo}</a></div><div>${AUTOR.ciudad}</div></div>
    <div class="tarjeta"><small>Agradecimiento especial</small>
      <p style="color:var(--texto);font-size:16px">A Juan Sebastián Torres, por la idea inicial del proyecto.</p>
      <p style="color:var(--texto);font-size:16px">A Cristian Fuentes, por su arduo trabajo de programación en las primeras versiones del cancionero.</p></div>
    <div class="versiculo">«Todo lo puedo en Cristo que me fortalece.»</div>
    <div class="cita">Filipenses 4:13</div>
    <div class="separador" style="width:100%"></div>
    <div>Corario ayuda a buscar, organizar, proyectar y compartir las canciones de los servicios.</div>
    <div class="tarjeta abel">
      <button class="cabeza-abel" id="abel" aria-expanded="false"><span>${ABEL.titulo}</span>${ico("buscar")}</button>
      <div class="cuerpo-abel" id="cuerpoAbel" hidden>
        <p>${ABEL.intro}</p>
        <h4>${ABEL.subtitulo}</h4>
        <ul>${ABEL.puntos.map(([t, x]) => `<li><b>${t}:</b> ${x}</li>`).join("")}</ul>
      </div>
    </div>
    <button class="boton" id="compartirAcerca">${ico("compartir")}Compartir Corario Abel</button>
    <div class="lema">App sin ánimo de lucro, solo amor por servir a Jesús.</div>
    <div class="legal">© 2026 ${AUTOR.nombre}. Todos los derechos reservados sobre la aplicación.<br>Las letras de las canciones pertenecen a sus respectivos autores.</div>
  </main>`;
  $("#compartirAcerca").onclick = dialogoCompartirApp;
  // La lupa muestra u oculta el texto de Abel.
  $("#abel").onclick = () => {
    const c = $("#cuerpoAbel"), abrir = c.hidden;
    c.hidden = !abrir;
    $("#abel").setAttribute("aria-expanded", String(abrir));
    $("#abel svg path").setAttribute("d", abrir ? P.cerrar : P.buscar);
  };
}

// ---------- Bienvenida ----------
function bienvenida() {
  if (pref.bienvenida) return;
  abrirDialogo(`<h3>¡Bienvenido a Corario Abel!</h3>
    <ol><li>Busca por título, número o una frase de la letra.</li>
    <li>Mantén oprimida una canción para ver las de su mismo tono y ritmo.</li>
    <li>Toca una canción para verla, proyectarla o compartirla.</li>
    ${esIOS && !instalada() ? "<li><b>Instálala:</b> en Safari toca Compartir › «Agregar a pantalla de inicio».</li>" : ""}</ol>
    <p>La ayuda completa está en el botón ? de la pantalla Canciones.</p>
    <div class="pie"><button class="boton borde" id="bAyuda">Ver la ayuda</button><button class="boton" id="bOk">Empezar</button></div>`,
    () => { pref.bienvenida = true; guardarPref(); });
  $("#bOk").onclick = cerrarDialogo;
  $("#bAyuda").onclick = () => { cerrarDialogo(); ir("#/ayuda"); };
}

// ---------- Inicio ----------
async function iniciar() {
  pref = { ...PREF_INICIAL, ...leerJSON(K.pref, {}) };
  aplicarTema();
  canciones = leerJSON(K.canc, []);
  listas = leerJSON(K.listas, []);
  historial = leerJSON(K.hist, {});
  try {
    if (!canciones.length || (+localStorage.getItem(K.cat) || 0) < VERSION_CATALOGO) await actualizarCatalogo();
  } catch {
    if (!canciones.length) { app.innerHTML = `<div class="cargando">No se pudieron cargar las canciones. Revisa la conexión la primera vez que abres Corario.</div>`; return; }
  }
  canciones.forEach(indexar);
  $("#pestanas").hidden = false;
  // Enlace con código: https://…/?d=XXXX  o  #/importar?d=XXXX
  const d = new URLSearchParams(location.search).get("d");
  if (d) { history.replaceState(null, "", location.pathname + "#/importar?d=" + d); }
  window.addEventListener("hashchange", render);
  render();
  // La ventana del público (proyector) no muestra avisos.
  if (rutaActual !== "/pantalla") {
    if (!pref.bienvenida) bienvenida();
    else if (!rutaActual.startsWith("/importar")) recordarRespaldo();
  }
  activarActualizaciones();
}

/**
 * Recordatorio de respaldo (igual que en Android): si hay canciones propias, favoritas o listas y nunca se ha
 * guardado una copia (7 días después del primer uso) o hace 30 días de la última. «Más tarde» lo pospone una semana.
 */
function recordarRespaldo() {
  const ahora = Date.now(), dia = 864e5;
  if (!+localStorage.getItem(K.primerUso)) localStorage.setItem(K.primerUso, String(ahora));
  if (ahora < (+localStorage.getItem(K.recordar) || 0)) return;
  if (!(listas.length || canciones.some(c => esMia(c) || c.favorita))) return;
  const ultimo = +localStorage.getItem(K.resp) || 0;
  const dias = Math.floor((ahora - (ultimo || +localStorage.getItem(K.primerUso))) / dia);
  if (ultimo ? dias < 30 : dias < 7) return;
  const posponer = () => localStorage.setItem(K.recordar, String(Date.now() + 7 * dia));
  abrirDialogo(`<h3>Guarda una copia de tus canciones</h3>
    <p>${ultimo ? `Hace ${dias} días no guardas una copia` : "Aún no has guardado una copia"} de tus canciones, favoritas y listas.</p>
    <p>Si cambias o pierdes el teléfono, con el respaldo las recuperas. Guarda el archivo en Archivos o iCloud, o envíatelo por WhatsApp.</p>
    <div class="pie"><button class="boton borde" id="rLuego">Más tarde</button><button class="boton" id="rAhora">Guardar ahora</button></div>`, posponer);
  $("#rLuego").onclick = cerrarDialogo;
  $("#rAhora").onclick = () => { cerrarDialogo(); ir("#/respaldo"); exportarRespaldo(); };
}

/**
 * Cuando se publica una versión nueva, el teléfono la descarga en segundo plano y la app se recarga sola
 * para mostrarla de una vez. Si el usuario está editando una canción o proyectando, espera a que salga.
 */
let actualizacionPendiente = false;
function activarActualizaciones() {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
  const habiaVersion = !!navigator.serviceWorker.controller;
  const ocupado = () => /^\/(editar|proyectar|pantalla)/.test(rutaActual) || !$("#dialogo").hidden;
  const aplicar = () => { aviso("Actualizando Corario Abel…"); setTimeout(() => location.reload(), 600); };
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!habiaVersion || actualizacionPendiente) return;   // primera instalación: no hace falta recargar
    actualizacionPendiente = true;
    if (!ocupado()) aplicar();
  });
  window.addEventListener("hashchange", () => { if (actualizacionPendiente && !ocupado()) aplicar(); });
  navigator.serviceWorker.register("sw.js").then(reg => {
    // Buscar versión nueva al abrir la app y cada vez que vuelve a primer plano.
    reg.update().catch(() => {});
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
  }).catch(() => {});
}
iniciar();
