"use strict";
/*
 * Corario para iPhone (y cualquier navegador). App web instalable que funciona sin internet.
 * Usa los mismos formatos que la app Android: código CORARIO1 para compartir y archivo .json de respaldo/base.
 * Creado por Fausto Rueda, Miembro IPUC (@fajarua).
 */
const VERSION_APP = "1.1.1";
/** Sube este número cuando cambie catalogo.json: los teléfonos actualizan las canciones del catálogo. */
const VERSION_CATALOGO = 1;
const AUTOR = { nombre: "Fausto Rueda", detalle: "Miembro IPUC Cabecera", contacto: "@fajarua", ciudad: "Bucaramanga-Colombia" };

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
const PREF_INICIAL = { fondo: 0, paleta: 0, proyeccion: 0, fuente: 0, cursiva: false, tamLetra: 18, tamProyeccion: 34, fondoMatiz: 210, fondoPersOscuro: false, bienvenida: false };

// ---------- Íconos ----------
const P = {
  atras: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
  cerrar: "M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
  buscar: "M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
  mas: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
  arriba: "M7.41 15.41 12 10.83l4.59 4.58L18 14l-6-6-6 6z",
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
  borrar: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
  agregarLista: "M14 10H3v2h11v-2zm0-4H3v2h11V6zm4 8v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zM3 16h7v-2H3v2z",
  check: "M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
  info: "M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z",
  nota: "M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z",
  chat: "M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z",
  copiar: "M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z",
  texto: "M14 17H4v2h10v-2zm6-8H4v2h16V9zM4 15h16v-2H4v2zM4 5v2h16V5H4z",
  lista: "M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18A3 3 0 0 0 16 14a3 3 0 1 0 3 3V8h3V6h-5z",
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
  const a = $("#aviso"); a.textContent = t; a.classList.add("ver");
  clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove("ver"), 2800);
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
const K = { canc: "corario-canciones", listas: "corario-listas", pref: "corario-pref", cat: "corario-catalogo", resp: "corario-ultimo-respaldo" };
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
const guardarListas = () => guardarJSON(K.listas, listas);
const guardarPref = () => guardarJSON(K.pref, pref);

function indexar(c) { indice.set(c.uuid, paraBuscar([c.titulo, c.numero, c.autor, c.etiqueta, c.temas, c.letra].filter(v => v != null).join(" "))); }
const porUuid = u => canciones.find(c => c.uuid === u);

function desdeCatalogo(it) {
  return {
    uuid: "cat-" + it.id_original, titulo: it.titulo, numero: it.numero_himnario ?? null, autor: it.autor_o_referencia ?? null,
    etiqueta: it.etiqueta ?? null, tipo: it.tipo ?? null, tono: it.tono || "", ritmo: it.ritmo ?? null,
    temas: (it.temas || []).join(", "), letra: it.letra, link: it.link ?? null, origen: "catalogo", favorita: false, actualizado: 0,
  };
}

async function actualizarCatalogo() {
  const cat = await (await fetch("catalogo.json")).json();
  const mapa = new Map(canciones.map(c => [c.uuid, c]));
  for (const it of cat) {
    const nueva = desdeCatalogo(it), existe = mapa.get(nueva.uuid);
    if (!existe) canciones.push(nueva);
    // Solo se reemplazan las del catálogo que nadie ha tocado (ni el usuario ni una base del grupo).
    else if (existe.origen === "catalogo" && !(existe.actualizado > 0)) Object.assign(existe, nueva, { favorita: existe.favorita });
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
const FILTROS_INICIALES = { texto: "", coleccion: 0, favoritas: false, mias: false, tono: null, ritmo: null, tema: null, referencia: null, referenciaUuid: null };
let F = { ...FILTROS_INICIALES };
const hayFiltro = () => JSON.stringify(F) !== JSON.stringify(FILTROS_INICIALES);
const pasaColeccion = (c, col) => col === 1 ? esManantial(c) : col === 2 ? !esManantial(c) : true;

function verso(c, frase, palabras) {
  const lineas = c.letra.split("\n").map(s => s.trim()).filter(Boolean);
  const norm = lineas.map(paraBuscar);
  const i = norm.findIndex(l => l.includes(frase));
  if (i >= 0) return lineas[i];
  let mejor = -1, puntos = 0;
  norm.forEach((l, j) => { const p = palabras.filter(w => l.includes(w)).length; if (p > puntos) { puntos = p; mejor = j; } });
  return mejor >= 0 ? lineas[mejor] : null;
}

/** Listado principal. */
function filtrar() { return filtrarCon(F); }

/** Busca con unos filtros cualquiera (el listado principal o el armador de listas). */
function filtrarCon(F) {
  const frase = paraBuscar(F.texto), palabras = frase.split(" ").filter(Boolean);
  let r = canciones.filter(c =>
    pasaColeccion(c, F.coleccion) && (!F.favoritas || c.favorita) && (!F.mias || esMia(c)) &&
    (!F.tono || c.tono === F.tono) && (!F.ritmo || c.ritmo === F.ritmo) && (!F.tema || listaTemas(c).includes(F.tema)) &&
    palabras.every(w => indice.get(c.uuid).includes(w)));
  r.sort(F.coleccion === 1 ? (a, b) => (a.numero ?? 1e9) - (b.numero ?? 1e9) : (a, b) => a.titulo.localeCompare(b.titulo, "es"));
  let res = r.map(c => ({ c }));
  if (palabras.length) {
    const num = /^\d+$/.test(F.texto.trim()) ? +F.texto.trim() : null;
    res = r.map(c => {
      const enTitulo = paraBuscar(c.titulo).includes(frase);
      const p = num !== null && c.numero === num ? 0 : enTitulo ? 1 : indice.get(c.uuid).includes(frase) ? 2 : 3;
      return { c, p, v: enTitulo ? null : verso(c, frase, palabras) };
    }).sort((a, b) => a.p - b.p);
  }
  // La canción base (mantenida oprimida) siempre de primera.
  if (F.referenciaUuid) {
    const base = porUuid(F.referenciaUuid);
    if (base) res = [{ c: base, base: true }, ...res.filter(h => h.c.uuid !== base.uuid)];
  }
  return res;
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
  const q = new URLSearchParams(consulta || "");
  const [a, b, c] = partes;
  const pestanas = $("#pestanas");
  pestanas.hidden = ["proyectar", "editar"].includes(a);
  const activa = !a || a === "c" ? "canciones" : a === "lista" ? "listas" : a;
  $$("#pestanas a").forEach(x => x.classList.toggle("activa", x.dataset.p === activa));
  switch (a) {
    case undefined: pantallaCanciones(venia !== "" && venia !== "/"); break;
    case "c": pantallaDetalle(decodeURIComponent(b)); break;
    case "editar": pantallaEditar(decodeURIComponent(b)); break;
    case "listas": pantallaListas(); break;
    case "lista": if (c === "armar") pantallaArmador(b); else pantallaLista(b); break;
    case "proyectar": pantallaProyectar(b, decodeURIComponent(c)); break;
    case "importar": pantallaImportar(q.get("d")); break;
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
const aCompartida = c => ({ t: c.titulo, n: c.numero, a: c.autor, e: c.etiqueta, y: c.tipo, o: c.tono || "", r: c.ritmo, m: c.temas || "", l: c.letra, k: c.link, u: c.uuid });

async function textoCancion(c, conCodigo = true) {
  const datos = [c.tono && "Tono: " + c.tono, c.ritmo && "Ritmo: " + c.ritmo, c.autor].filter(Boolean).join(" · ");
  let t = ["🎵 " + c.titulo, datos, c.link ? "▶ " + c.link : null].filter(Boolean).join("\n") + "\n\n" + c.letra.trim();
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
    return `${++n}. ${c.titulo}${c.tono ? ` (${c.tono})` : ""}`;
  }).filter(Boolean);
  let t = "📋 " + l.nombre + (l.fecha ? " — " + l.fecha : "") + "\n" + lineas.join("\n");
  if (conCodigo) t += "\n\n— Para importar la lista en Corario, copia este mensaje y abre Importar en la app:\n" + await codificar({ v: 1, lista: l.nombre, fecha: l.fecha, c: cs.map(aCompartida) });
  else t += "\n" + cs.map((c, i) => `\n${i + 1}. ${c.titulo.toUpperCase()}\n${c.letra.trim()}`).join("\n");
  return t;
}
async function copiar(t) {
  try { await navigator.clipboard.writeText(t); }
  catch {
    const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select();
    document.execCommand("copy"); a.remove();
  }
  aviso("Mensaje copiado");
}
async function compartirSistema(t) {
  if (navigator.share) { try { await navigator.share({ text: t }); } catch { /* cancelado */ } }
  else copiar(t);
}
const whatsapp = t => window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank");

function menuCompartir(titulo, obtener) {
  menu(titulo, [
    { icono: "chat", texto: "Enviar por WhatsApp", nota: "Con el código para importarla en Corario", accion: async () => whatsapp(await obtener(true)) },
    { icono: "compartir", texto: "Otra app", nota: "Mensajes, Telegram, correo, Facebook…", accion: async () => compartirSistema(await obtener(true)) },
    { icono: "texto", texto: "Solo la letra, sin código", nota: "Ideal para grupos y redes sociales", accion: async () => compartirSistema(await obtener(false)) },
    { icono: "copiar", texto: "Copiar el mensaje", accion: async () => copiar(await obtener(true)) },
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
    `<button class="icono" data-ir="#/importar" aria-label="Importar canciones">${ico("descargar")}</button>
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
      </div>
      <div class="caja segmentos">${COLECCIONES.map((n, i) => `<button data-col="${i}" class="${F.coleccion === i ? "on" : ""}">${n}</button>`).join("")}</div>
      <div class="caja fila">
        <button class="chip ${F.favoritas ? "on" : ""}" id="fFav">${ico("estrella")}<span>Favoritas</span></button>
        <button class="chip ${F.mias ? "on" : ""}" id="fMias">${ico("persona")}<span>Mis canciones</span></button>
      </div>
      <div class="caja fila">
        ${chipSel("fTono", "Tono", F.tono, tonos)}
        ${chipSel("fRitmo", "Ritmo", F.ritmo, RITMOS)}
        ${chipSel("fTema", "Tema", F.tema, temas)}
        <button class="btn-x" id="reiniciar" ${hayFiltro() ? "" : "disabled"} aria-label="Reiniciar búsqueda y filtros">${ico("cerrar")}</button>
      </div>
      <div class="conteo" id="conteo"></div>
      <ul class="lista" id="lista"></ul>
    </main>
    <div class="flotantes">
      <button class="fab-chico oculto" id="subir" aria-label="Ir al principio">${ico("arriba")}</button>
      <button class="fab" data-ir="#/editar/nueva" aria-label="Nueva canción">${ico("mas")}</button>
    </div>`;

  pintarListado();
  const q = $("#q");
  q.addEventListener("input", () => { F.texto = q.value; $("#borrarQ").hidden = !q.value; $("#reiniciar").disabled = !hayFiltro(); pintarListado(); });
  $("#borrarQ").onclick = () => { F.texto = ""; q.value = ""; $("#borrarQ").hidden = true; $("#reiniciar").disabled = !hayFiltro(); pintarListado(); };
  $$("[data-col]").forEach(b => b.onclick = () => { F.coleccion = +b.dataset.col; scrollCanciones = 0; pantallaCanciones(); });
  $("#fFav").onclick = () => { F.favoritas = !F.favoritas; pantallaCanciones(); };
  $("#fMias").onclick = () => { F.mias = !F.mias; pantallaCanciones(); };
  $("#fTono").onchange = e => { F.tono = e.target.value || null; F.referencia = F.referenciaUuid = null; pantallaCanciones(); };
  $("#fRitmo").onchange = e => { F.ritmo = e.target.value || null; F.referencia = F.referenciaUuid = null; pantallaCanciones(); };
  $("#fTema").onchange = e => { F.tema = e.target.value || null; pantallaCanciones(); };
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
  const ul = $("#lista");
  if (!r.length) {
    ul.innerHTML = `<li class="vacio">${ico("buscar")}<p>No se encontraron canciones.<br>Prueba con otras palabras o toca la X para ver todas.</p></li>`;
    return;
  }
  ul.innerHTML = filasHTML(r, c => c.favorita ? ico("estrella", "estrella") : "");
}

/** Filas del listado de canciones; [final] dibuja lo que va a la derecha de cada fila. */
function filasHTML(r, final) {
  return r.map(({ c, v, base }) => {
    const sub = [c.numero != null ? "Nº " + c.numero : c.tipo, c.ritmo, c.autor].filter(Boolean).join(" · ");
    return `<li class="cancion ${base ? "base" : ""}" data-u="${esc(c.uuid)}">
      <div class="insignia">${esc((c.tono || "?").replace(" menor", "m"))}</div>
      <div class="info">${base ? `<div class="etiqueta-base">CANCIÓN BASE</div>` : ""}
        <div class="titulo">${esc(c.titulo)}</div>
        <div class="sub">${esc(sub)}</div>
        ${v ? `<div class="verso">«${esc(v)}»</div>` : ""}</div>
      ${final(c)}</li>`;
  }).join("");
}

// Toque y toque largo en el listado (toque largo = mismo tono y ritmo).
(() => {
  let timer = null, x0 = 0, y0 = 0, largo = false, fila = null;
  const limpiar = () => { clearTimeout(timer); timer = null; fila?.classList.remove("presion"); };
  app.addEventListener("pointerdown", e => {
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
    if (largo) { largo = false; return; }
    alTocarCancion(li.dataset.u);
  });
})();

function revisarSubir() { const b = $("#subir"); if (b) b.classList.toggle("oculto", window.scrollY < 700); }
window.addEventListener("scroll", revisarSubir, { passive: true });

// ---------- Pantalla: Detalle ----------
function pantallaDetalle(uuid) {
  const c = porUuid(uuid);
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
        ${c.ritmo ? `<span class="dato">${esc(c.ritmo)}</span>` : ""}
        ${c.numero != null ? `<span class="dato">Nº ${c.numero}</span>` : ""}
        ${c.tipo ? `<span class="dato">${esc(c.tipo)}</span>` : ""}
        ${c.autor ? `<span class="dato">${esc(c.autor)}</span>` : ""}
      </div>
      ${temas.length ? `<div class="datos">${temas.map(t => `<span class="dato" style="background:none;border:1px solid var(--borde)">${esc(t)}</span>`).join("")}</div>` : ""}
      <div class="acciones">
        <button class="boton" data-ir="#/proyectar/c/${encodeURIComponent(c.uuid)}">${ico("proyectar")}Proyectar</button>
        ${c.link
          ? `<a class="boton tonal" href="${esc(/^https?:\/\//.test(c.link) ? c.link : "https://" + c.link)}" target="_blank" rel="noopener">${ico("play")}Escuchar / ver</a>`
          : `<a class="boton tonal" href="${esc(youtube(c))}" target="_blank" rel="noopener">${ico("buscar")}Buscar en YouTube</a>`}
      </div>
      <div class="tam"><button id="menos">A−</button><button id="masA">A+</button></div>
      <div class="letra">${esc(c.letra)}</div>
    </main>`;
  $("#fav").onclick = () => { c.favorita = !c.favorita; guardarCanciones(); pantallaDetalle(uuid); aviso(c.favorita ? "Agregada a favoritas" : "Quitada de favoritas"); };
  $("#compartir").onclick = () => menuCompartir("Compartir «" + c.titulo + "»", con => textoCancion(c, con));
  const tam = d => { pref.tamLetra = Math.min(36, Math.max(13, pref.tamLetra + d)); guardarPref(); aplicarTema(); };
  $("#menos").onclick = () => tam(-2);
  $("#masA").onclick = () => tam(2);
  $("#mas").onclick = () => menu(null, [
    { icono: "agregarLista", texto: "Agregar a una lista", accion: () => dialogoAgregarALista([c.uuid]) },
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
  const c = esNueva ? { titulo: "", numero: null, autor: "", tipo: null, tono: "", ritmo: null, temas: "", letra: "", link: "" } : porUuid(uuid);
  if (!c) { location.replace("#/"); return; }
  const todosTemas = [...new Set(canciones.flatMap(listaTemas))].sort((a, b) => a.localeCompare(b, "es"));
  const opts = (ops, val, vacio) => `<option value="">${vacio}</option>` + ops.map(o => `<option ${o === val ? "selected" : ""}>${esc(o)}</option>`).join("");
  app.innerHTML = barra(esNueva ? "Nueva canción" : "Editar canción", `<button class="icono" data-atras="#/" aria-label="Cancelar">${ico("cerrar")}</button>`,
    `<button class="boton" id="guardar" style="margin-right:6px">Guardar</button>`) +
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
      <div class="campo"><label>Temas</label><input id="eTemas" value="${esc(c.temas || "")}" placeholder="Separados por coma">
        <div class="chips" id="chipsTemas" style="margin-top:6px"></div></div>
      <div class="campo" id="wLetra"><label>Letra <b>*</b></label>
        <textarea id="eLetra" placeholder="Deja una línea en blanco entre estrofas">${esc(c.letra)}</textarea>
        <span class="nota" id="nEstrofas"></span></div>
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
  }
  $("#eNumero").oninput = e => { if (e.target.value && !$("#eTipo").value) $("#eTipo").value = "Manantial"; };
  $("#buscarYT").onclick = () => window.open(youtube({ titulo: $("#eTitulo").value, autor: $("#eAutor").value }), "_blank");
  $("#guardar").onclick = () => {
    const v = id => $(id).value.trim();
    const d = {
      titulo: v("#eTitulo"), tono: v("#eTono"), ritmo: v("#eRitmo") || null, numero: v("#eNumero") ? parseInt(v("#eNumero"), 10) : null,
      tipo: v("#eTipo") || null, autor: v("#eAutor") || null, link: v("#eLink") || null,
      temas: v("#eTemas").split(",").map(t => t.trim()).filter(Boolean).join(", "), letra: $("#eLetra").value.replace(/\s+$/, ""),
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
  app.innerHTML = barra("Listas") + `<main class="pagina">
    ${listas.length ? listas.map(l => `<div class="item-lista" data-ir="#/lista/${l.id}">
        <div class="insignia">${ico("lista")}</div>
        <div class="info"><div class="titulo">${esc(l.nombre)}</div><div class="sub">${esc([l.fecha, numCanciones(l) === 1 ? "1 canción" : numCanciones(l) + " canciones"].filter(Boolean).join(" · "))}</div></div>
      </div>`).join("")
      : `<div class="vacio">${ico("lista")}<p>Aún no tienes listas.<br>Crea una para el próximo servicio con el botón +.</p></div>`}
    </main><div class="flotantes"><button class="fab" id="nueva" aria-label="Nueva lista">${ico("mas")}</button></div>`;
  $("#nueva").onclick = () => nuevaLista();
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
      <div class="info" data-ir="#/c/${encodeURIComponent(c.uuid)}"><div class="titulo">${esc(c.titulo)}</div><div class="sub">${esc([c.tono, c.ritmo].filter(Boolean).join(" · "))}</div></div>${ctrl}</div>`;
  }).join("");
  app.innerHTML = barra(esc(l.nombre), botonAtras("#/listas"),
    `<button class="icono" id="nota" aria-label="Agregar indicación">${ico("editar")}</button>
     <button class="icono" id="proy" ${cs.length ? "" : "disabled"} aria-label="Proyectar la lista">${ico("proyectar")}</button>
     <button class="icono" id="comp" ${cs.length ? "" : "disabled"} aria-label="Compartir">${ico("compartir")}</button>
     <button class="icono" id="mas" aria-label="Más">${ico("menu")}</button>`) +
    `<main class="pagina">
      ${l.fecha ? `<div class="conteo">${esc(l.fecha)}</div>` : ""}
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
  $("#nota").onclick = () => editarNota(-1);
  $$("[data-nota]").forEach(d => d.onclick = () => editarNota(+d.dataset.nota));
  $("#proy").onclick = () => ir("#/proyectar/l/" + l.id);
  $("#comp").onclick = () => menuCompartir("Compartir «" + l.nombre + "»", con => textoLista(l, cs, con));
  $("#mas").onclick = () => menu(null, [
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
        ${chipSel("aTema", "Tema", FA.tema, temas)}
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
  $("#aTema").onchange = e => { FA.tema = e.target.value || null; repintar(); };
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
    ? filasHTML(r, c => l.canciones.includes(c.uuid) ? ico("check", "en-lista") : ico("mas", "agregar"))
    : `<li class="vacio">${ico("buscar")}<p>No se encontraron canciones.<br>Toca la X para borrar la clasificación.</p></li>`;
}

// ---------- Pantalla: Proyectar ----------
let wakeLock = null, teclasProyeccion = null;
async function mantenerPantalla() { try { wakeLock = await navigator.wakeLock?.request("screen"); } catch { /* no disponible */ } }
function terminarProyeccion() {
  wakeLock?.release?.().catch(() => {}); wakeLock = null;
  if (teclasProyeccion) { document.removeEventListener("keydown", teclasProyeccion); teclasProyeccion = null; }
}

function pantallaProyectar(tipo, id) {
  let cs = [];
  if (tipo === "c") cs = [porUuid(id)].filter(Boolean);
  else { const l = listas.find(x => String(x.id) === String(id)); if (l) cs = cancionesDe(l); }
  const diapos = cs.flatMap(c => { const e = estrofas(c.letra); return e.map((t, i) => ({ titulo: c.titulo, parte: i + 1, total: e.length, texto: t })); });
  if (!diapos.length) { atras(); return; }
  const est = ESTILOS[pref.proyeccion] || ESTILOS[0], fu = FUENTES[pref.fuente] || FUENTES[0];
  let i = 0;
  app.innerHTML = `<div class="proyeccion" style="background:${est.f};color:${est.t}">
    <div class="cabeza" id="pCab"></div>
    <div class="texto" id="pTxt" style="font-family:${fu.familia};font-weight:${fu.peso};font-style:${pref.cursiva ? "italic" : "normal"}"></div>
    <div class="zona" style="left:0" id="pIzq"></div><div class="zona" style="right:0" id="pDer"></div>
    <div class="controles"><button id="pMenos">A−</button><button id="pMas">A+</button><button id="pSalir" aria-label="Salir">${ico("cerrar")}</button></div>
  </div>`;
  const pintar = () => {
    const d = diapos[i];
    $("#pCab").textContent = `${d.titulo}  ·  ${d.parte}/${d.total}`;
    const t = $("#pTxt"); t.textContent = d.texto; t.style.fontSize = pref.tamProyeccion + "px";
  };
  const mover = n => { i = Math.min(diapos.length - 1, Math.max(0, i + n)); pintar(); };
  $("#pIzq").onclick = () => mover(-1);
  $("#pDer").onclick = () => mover(1);
  $("#pTxt").onclick = () => mover(1);
  const tam = d => { pref.tamProyeccion = Math.min(90, Math.max(18, pref.tamProyeccion + d)); guardarPref(); pintar(); };
  $("#pMenos").onclick = () => tam(-3);
  $("#pMas").onclick = () => tam(3);
  $("#pSalir").onclick = () => atras();
  teclasProyeccion = e => {
    if (["ArrowRight", "ArrowDown", " ", "PageDown"].includes(e.key)) { e.preventDefault(); mover(1); }
    else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); mover(-1); }
    else if (e.key === "Escape") atras();
  };
  document.addEventListener("keydown", teclasProyeccion);
  // Deslizar con el dedo
  let x0 = null;
  const caja = $(".proyeccion");
  caja.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  caja.addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 60) mover(dx < 0 ? 1 : -1); x0 = null; });
  mantenerPantalla();
  pintar();
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && rutaActual.startsWith("/proyectar")) mantenerPantalla(); });

// ---------- Pantalla: Importar ----------
async function pantallaImportar(d) {
  app.innerHTML = barra("Importar canciones", botonAtras()) + `<main class="pagina">
    <div class="tarjeta"><h3>Pega aquí el mensaje que recibiste</h3>
      <p>Copia el mensaje completo de WhatsApp (el que trae el código CORARIO1) y pégalo aquí. Corario encuentra el código solo.</p>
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
    const filas = p.c.map(x => ({ x, dup: (x.u && porUuid(x.u)) || titulos.get(paraBuscar(x.t)) || null }));
    $("#iPrevia").innerHTML = `<div class="conteo">${p.lista ? `Lista «${esc(p.lista)}» · ` : ""}${filas.length} canción${filas.length > 1 ? "es" : ""}</div>
      ${filas.map((f, i) => `<label class="item-lista"><input type="checkbox" class="check" data-i="${i}" ${f.dup ? "" : "checked"}>
        <div class="info"><div class="titulo">${esc(f.x.t)}</div><div class="sub">${esc([f.x.o, f.x.r].filter(Boolean).join(" · "))}${f.dup ? " · ya la tienes" : ""}</div></div></label>`).join("")}
      ${p.lista ? `<label class="item-lista"><input type="checkbox" class="check" id="iLista" checked><div class="info">Crear la lista «${esc(p.lista)}»</div></label>` : ""}
      <div class="caja"><button class="boton ancho" id="iImportar">Agregar a mi biblioteca</button></div>`;
    $("#iImportar").onclick = () => {
      const uuidsLista = [];
      let n = 0;
      filas.forEach((f, i) => {
        const marcada = $(`[data-i="${i}"]`).checked;
        if (!marcada) { if (f.dup) uuidsLista.push(f.dup.uuid); return; }
        const x = f.x;
        const c = {
          uuid: x.u && !porUuid(x.u) ? x.u : nuevoUuid(), titulo: x.t, numero: x.n ?? null, autor: x.a ?? null, etiqueta: x.e ?? null,
          tipo: x.y ?? null, tono: x.o || "", ritmo: x.r ?? null, temas: x.m || "", letra: x.l, link: x.k ?? null,
          origen: "importada", favorita: false, actualizado: Date.now(),
        };
        canciones.push(c); indexar(c); uuidsLista.push(c.uuid); n++;
      });
      guardarCanciones();
      if (p.lista && $("#iLista")?.checked) {
        listas.unshift({ id: Date.now(), nombre: p.lista, fecha: p.fecha || "", canciones: uuidsLista, creada: Date.now() });
        guardarListas();
      }
      aviso(n ? `${n} canción${n > 1 ? "es" : ""} agregada${n > 1 ? "s" : ""}` : "No se agregó ninguna canción");
      location.replace(p.lista && $("#iLista")?.checked ? "#/listas" : "#/");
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
      <p>Guarda tus canciones propias (${mias}), favoritas y listas en un archivo. Guárdalo en Archivos, iCloud o envíatelo por WhatsApp para no perderlo.</p>
      <p>Último respaldo: <b>${ult ? new Date(ult).toLocaleString("es-CO") : "nunca"}</b></p>
      <div class="acciones"><button class="boton" id="rExportar">${ico("subirArchivo")}Exportar</button>
      <button class="boton tonal" id="rRestaurar">${ico("descargar")}Restaurar o cargar base</button></div>
      <input type="file" id="rArchivo" accept=".json,application/json" hidden>
    </div>
    <div class="tarjeta"><h3>Base del grupo</h3>
      <p>Cuando el administrador envíe al grupo de WhatsApp el archivo <b>corario-base-(fecha).json</b>:</p>
      <ol style="color:var(--tenue);font-size:14px;padding-left:20px;margin:6px 0">
        <li>En WhatsApp, abre el archivo, toca Compartir y elige <b>Guardar en Archivos</b>.</li>
        <li>Aquí toca <b>Restaurar o cargar base</b> y escoge ese archivo.</li>
      </ol>
      <p>Se agregan las canciones nuevas y se actualizan las corregidas. No se borra nada de lo tuyo.</p>
    </div></main>`;
  $("#rExportar").onclick = exportarRespaldo;
  $("#rRestaurar").onclick = () => $("#rArchivo").click();
  $("#rArchivo").onchange = async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    const ok = await confirmar("¿Cargar este archivo?", "Puede ser tu respaldo personal o la base del administrador. Se agregan las canciones nuevas y se actualizan las más recientes. No se borra nada.", "Cargar");
    if (!ok) return;
    const r = restaurar(await f.text());
    abrirDialogo(`<h3>${r.ok ? "Listo" : "No se pudo cargar"}</h3><p>${esc(r.msg)}</p><div class="pie"><button class="boton" id="rOk">Aceptar</button></div>`);
    $("#rOk").onclick = () => { cerrarDialogo(); pantallaRespaldo(); };
  };
}

async function exportarRespaldo() {
  const mias = canciones.filter(esMia);
  const r = {
    app: "Corario", version: 1, fecha: Date.now(),
    canciones: mias.map(c => ({
      uuid: c.uuid, titulo: c.titulo, numeroHimnario: c.numero, autor: c.autor, etiqueta: c.etiqueta, tipo: c.tipo, tono: c.tono || "",
      ritmo: c.ritmo, temas: c.temas || "", letra: c.letra, link: c.link, origen: c.origen, publica: false, actualizado: c.actualizado || 0,
    })),
    favoritas: canciones.filter(c => c.favorita).map(c => c.uuid),
    listas: listas.map(l => ({ nombre: l.nombre, fecha: l.fecha, canciones: l.canciones.join(","), creada: l.creada })),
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
function restaurar(texto) {
  let r;
  try { r = JSON.parse(texto); } catch { return { ok: false, msg: "Ese archivo no es un respaldo de Corario" }; }
  if (!r || r.app !== "Corario" || !Array.isArray(r.canciones)) return { ok: false, msg: "Ese archivo no es un respaldo de Corario" };
  // Nunca se borra nada: las canciones que el usuario creó y no vienen en el archivo se quedan intactas.
  // Se compara por título para no duplicar una canción que el usuario ya había agregado por su cuenta.
  const propias = canciones.filter(esMia).length;
  const titulos = new Set(canciones.map(c => paraBuscar(c.titulo)));
  const favs = new Set(r.favoritas || []);
  let nuevas = 0, actualizadas = 0, repetidas = 0;
  for (const x of r.canciones) {
    if (!x.uuid || !x.titulo || typeof x.letra !== "string") continue;
    const c = {
      uuid: x.uuid, titulo: x.titulo, numero: x.numeroHimnario ?? null, autor: x.autor ?? null, etiqueta: x.etiqueta ?? null, tipo: x.tipo ?? null,
      tono: x.tono || "", ritmo: x.ritmo ?? null, temas: x.temas || "", letra: x.letra, link: x.link ?? null,
      origen: x.origen || "propia", favorita: favs.has(x.uuid), actualizado: x.actualizado || 0,
    };
    const local = porUuid(c.uuid);
    if (!local) {
      const clave = paraBuscar(c.titulo);
      if (titulos.has(clave)) { repetidas++; continue; }
      canciones.push(c); indexar(c); titulos.add(clave); nuevas++;
    }
    else if (c.actualizado > (local.actualizado || 0)) { Object.assign(local, c, { favorita: local.favorita || c.favorita }); indexar(local); actualizadas++; }
  }
  canciones.forEach(c => { if (favs.has(c.uuid)) c.favorita = true; });
  const existentes = new Set(listas.map(l => l.nombre + "|" + l.creada));
  let listasNuevas = 0;
  for (const l of r.listas || []) {
    if (existentes.has(l.nombre + "|" + l.creada)) continue;
    listas.push({ id: Date.now() + listasNuevas, nombre: l.nombre, fecha: l.fecha || "", canciones: (l.canciones || "").split(",").filter(Boolean), creada: l.creada || Date.now() });
    listasNuevas++;
  }
  guardarCanciones(); guardarListas();
  const firma = r.publicadoPor ? `Base enviada por ${r.publicadoPor}. ` : "";
  const extra = (repetidas ? ` ${repetidas} no se agregaron porque ya tenías una canción con el mismo título.` : "")
    + (propias ? ` Tus ${propias} canciones propias se conservaron.` : "");
  return { ok: true, msg: `${firma}Cargado: ${nuevas} canciones nuevas, ${actualizadas} actualizadas y ${listasNuevas} listas.${extra}` };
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
    <a class="opcion" href="#/ayuda">${ico("ayuda")}<div class="info">Ayuda<small>Cómo usar cada función de Corario</small></div></a>
    <a class="opcion" href="#/acerca">${ico("info")}<div class="info">Acerca de Corario Abel<small>Versión, autor y contacto</small></div></a>
    <div class="caja"><button class="boton borde" id="restablecer">Restablecer apariencia</button></div>
    <div class="version">Corario Abel ${VERSION_APP} para iPhone · © 2026 ${AUTOR.nombre}</div>
  </main>`;
  const cambiar = (cambio, repintar = true) => { Object.assign(pref, cambio); guardarPref(); aplicarTema(); if (repintar) { const y = scrollY; pantallaAjustes(); scrollTo(0, y); } };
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
    "Primero salen las canciones con la frase exacta y después las que tienen las palabras sueltas.",
    "No importan las tildes, las mayúsculas ni las comas: «jehova» encuentra «Jehová».",
    "Si escribes solo un número (por ejemplo 23), primero aparece el himno con ese número.",
  ]],
  ["Manantial, Cristianas y Todas", [
    "Los tres botones debajo de la búsqueda separan el compilatorio Manantial (las canciones con número) de las demás canciones cristianas.",
    "Todas, que es la opción normal, muestra todas las canciones.",
    "En Manantial las canciones se ordenan por número.",
  ]],
  ["Filtros, mismo tono y ritmo, y flechas de tono", [
    "Además de los tres botones, hay filtros de Favoritas, Mis canciones, Tono, Ritmo y Tema.",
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
    "El ícono de compartir la envía por WhatsApp u otra app.",
    "En el menú ⋮ puedes agregarla a una lista, copiar la letra o borrarla.",
  ]],
  ["Agregar y editar canciones", [
    "Toca + en el listado para crear una canción, o el lápiz dentro de una canción para editarla.",
    "Al crear una canción son obligatorios el título, el tono, el ritmo y la letra; lo demás es opcional.",
    "Mientras escribes el título, Corario te avisa si ya existe una canción igual o parecida. Tócala para verla antes de seguir llenando.",
    "Deja una línea en blanco entre estrofas: así se separan las pantallas al proyectar.",
    "En Link pega el enlace donde se puede escuchar o ver la canción. La lupa la busca en YouTube por ti.",
    "Los temas los puedes escribir separados por coma o tocar los que ya existen.",
  ]],
  ["Listas de servicio", [
    "En la pestaña Listas crea una lista con nombre y fecha (por ejemplo «Culto dominical»).",
    "Toca + dentro de la lista para agregar canciones, o desde una canción usa ⋮ › Agregar a una lista.",
    "El + dentro de la lista abre el armador: busca, filtra por Manantial, Cristianas, tono, ritmo o tema, y toca una canción para agregarla (o quitarla si ya estaba).",
    "En el armador también puedes mantener oprimida una canción para ver las de su mismo tono y ritmo, cambiar de tono con las flechas ◀ ▶ y borrar esa clasificación con la X.",
    "El lápiz de arriba agrega una indicación para el grupo (ej. «Ofrenda», «Repetir el coro»). Tócala para editarla y quítala con la X.",
    "Con las flechas cambias el orden y con la X quitas una canción o indicación de la lista (la canción no se borra de tu biblioteca).",
    "El botón de compartir envía la lista al grupo de alabanza por WhatsApp, con sus indicaciones.",
  ]],
  ["Proyectar", [
    "Toca Proyectar en una canción, o el botón de proyección en una lista para pasar por todas sus canciones.",
    "Se muestra una estrofa a la vez en pantalla completa.",
    "Toca la parte derecha para avanzar y la izquierda para volver, o desliza el dedo.",
    "Abajo a la derecha cambias el tamaño de la letra y sales con la X.",
    "Para verla en un televisor, usa Duplicar pantalla (AirPlay) desde el Centro de control del iPhone.",
    "Los colores, el tipo de letra y la cursiva se cambian en Ajustes › Presentación al proyectar.",
  ]],
  ["Compartir e intercambiar", [
    "Toca el ícono de compartir en una canción o en una lista y elige: WhatsApp, Otra app o Solo la letra, sin código.",
    "El mensaje trae la letra y, al final, un código que empieza con CORARIO1.",
    "Quien lo recibe copia el mensaje completo, abre Corario y toca Importar (la flecha hacia abajo, arriba en Canciones).",
    "Funciona entre iPhone y Android: los códigos son los mismos en las dos versiones.",
  ]],
  ["Respaldo", [
    "En la pestaña Respaldo toca Exportar para guardar tus canciones propias, favoritas y listas en un archivo.",
    "Guárdalo en Archivos o iCloud, o envíatelo por WhatsApp para no perderlo.",
    "En un teléfono nuevo, instala Corario y toca Restaurar para cargar el archivo. No se borra nada de lo que ya hay.",
  ]],
  ["Base del grupo", [
    "El administrador de Corario envía al grupo de WhatsApp un archivo llamado corario-base-(fecha).json con las canciones nuevas y corregidas.",
    "En WhatsApp abre el archivo, toca Compartir y elige «Guardar en Archivos».",
    "En Corario, pestaña Respaldo, toca «Restaurar o cargar base» y escoge ese archivo.",
    "Se agregan las canciones nuevas y se actualizan las corregidas. No se borra nada de lo tuyo.",
    "Si tú cambiaste una canción después de que el administrador la editó, se conserva tu versión.",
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
    ${AYUDA.map(([t, puntos], i) => `<details class="tema-ayuda" ${i === 0 && !instalada() ? "open" : ""}><summary>${esc(t)}</summary><ul>${puntos.map(p => `<li>${esc(p)}</li>`).join("")}</ul></details>`).join("")}
    <a class="tema-ayuda opcion" href="#/acerca" style="display:flex">${ico("info")}<div class="info"><b>Acerca de Corario Abel</b><small>Creado por ${AUTOR.nombre} · ${AUTOR.contacto}</small></div></a>
    <p class="creditos-facebook">Hagamos crecer juntos este corario, comparte tu nueva canción en <b>FACEBOOK</b>, <span>corarioabel</span>.</p>
  </main>`;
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
    <div style="color:var(--tenue)">Versión ${VERSION_APP} para iPhone</div>
    <div class="tarjeta"><small>Creado por</small><div class="grande">${AUTOR.nombre}</div><div>${AUTOR.detalle}</div><div class="cita">${AUTOR.contacto}</div><div>${AUTOR.ciudad}</div></div>
    <div class="tarjeta"><small>Agradecimiento especial</small>
      <p style="color:var(--texto);font-size:16px">A Juan Sebastián Torres, por la idea inicial del proyecto.</p>
      <p style="color:var(--texto);font-size:16px">A Cristian Fuentes, por su arduo trabajo en las primeras versiones del Cancionero.</p></div>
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
    <div class="lema">App sin ánimo de lucro, solo amor por servir a Jesús.</div>
    <div class="legal">© 2026 ${AUTOR.nombre}. Todos los derechos reservados sobre la aplicación.<br>Las letras de las canciones pertenecen a sus respectivos autores.</div>
  </main>`;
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
  bienvenida();
  activarActualizaciones();
}

/**
 * Cuando se publica una versión nueva, el teléfono la descarga en segundo plano y la app se recarga sola
 * para mostrarla de una vez. Si el usuario está editando una canción o proyectando, espera a que salga.
 */
let actualizacionPendiente = false;
function activarActualizaciones() {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
  const habiaVersion = !!navigator.serviceWorker.controller;
  const ocupado = () => /^\/(editar|proyectar)/.test(rutaActual) || !$("#dialogo").hidden;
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
