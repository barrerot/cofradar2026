/**
 * Tu cofrade (F-60) dibujado por piezas, en SVG, sobre el lienzo de 200 × 320 u del diseño de Claude Design
 * («Cofradar · Tu cofrade», A1–A3). De atrás adelante: fondo, cuerpo, cabeza, hábito, encima.
 *
 * Reglas del diseño que se cumplen aquí:
 *   - Un solo trazo de tinta #1D1A16 de 2,2 u; sobre negro, el trazo pasa a #6A5F55.
 *   - Rellenos planos: sin degradados ni brillos. La única sombra es la mancha de suelo.
 *   - El blanco no se pinta: es papel #FDF9F1 con su hilo de tinta.
 *   - Las túnicas solo con las tintas aprobadas. Lo que la ficha no dice se dibuja neutro, nunca inventado:
 *     el antifaz, del color de la túnica; la túnica sin dato, en marfil de papel.
 *   - El cofrade es la PERSONA. Nada de imágenes sagradas.
 */
import { TINTAS, TUNICAS, type Color } from "../datos/tunicas";
import { HABITOS } from "./habitos";
import { PAPELES_SVG } from "./papeles";
import type { Cofrade, Habito, Tinta } from "./tipos";

const TINTA = "#1D1A16";
const PAPEL = "#FDF9F1";
const SOBRE_NEGRO = "#6A5F55";
const SUELO = "#DFD3BE";
const CERA = "#C9B896";
const LLAMA = "#E8B44D";
const GRANATE = "#6E1C2F";

export const PIELES = ["#F4DCC4", "#EAC4A0", "#D6A57B", "#B47E55", "#8A5A3B", "#5E3D29"];
const pielN = (n: number) => (n >= 1 && n <= 6 ? n - 1 : 1);
export const pielDe = (n: number) => PIELES[pielN(n)]!;
const MEJILLAS = ["#DEBFAC", "#D6AA8E", "#C5906F", "#A8704F", "#855139", "#60392A"];
export const COLORES_PELO: Record<Cofrade["cara"]["color"], string> = {
  negro: "#2B241D",
  castano: "#5B3B26",
  "castano-claro": "#8C6440",
  rubio: "#C9A266",
  pelirrojo: "#A3532F",
  canoso: "#B9B2A6",
  blanco: "#E9E4DA",
};
export const UNIFORMES: Record<Cofrade["uniforme"], string> = { negro: TINTAS.negro, azul: TINTAS.azul, burdeos: TINTAS.burdeos, verde: TINTAS.verde };

export function hex(t: Tinta | null | undefined): string | null {
  if (!t) return null;
  return t === "oro" ? CERA : TINTAS[t as Color];
}

/** Trazo de una pieza: sobre negro se aclara para que se lea el pliegue */
const trazo = (relleno: string) => (relleno === TINTAS.negro ? SOBRE_NEGRO : TINTA);

function mezcla(a: string, b: string, t: number): string {
  const n = (h: string, i: number) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t).toString(16).padStart(2, "0")).join("").toUpperCase();
}

/** Los pliegues: un hilo algo más claro (o más oscuro sobre papel) que la tela */
function pliegue(relleno: string): string {
  const luz = parseInt(relleno.slice(1, 3), 16) + parseInt(relleno.slice(3, 5), 16) + parseInt(relleno.slice(5, 7), 16);
  return luz > 600 ? mezcla(relleno, TINTA, 0.38) : mezcla(relleno, PAPEL, 0.34);
}

const P = (d: string, relleno: string, ancho = 2.2) =>
  `<path d="${d}" fill="${relleno}" stroke="${relleno === "none" ? TINTA : trazo(relleno)}" stroke-width="${ancho}" stroke-linejoin="round" stroke-linecap="round"/>`;
const L = (d: string, color: string, ancho: number, extra = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const C = (cx: number, cy: number, r: number, relleno: string, color = TINTA, ancho = 2.2) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${relleno}" stroke="${color}" stroke-width="${ancho}"/>`;
const E = (cx: number, cy: number, rx: number, ry: number, relleno: string, ancho = 2.2) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${relleno}" stroke="${TINTA}" stroke-width="${ancho}"/>`;

/** Los colores de la medalla de una hermandad: los dos de su estampa */
export function coloresDe(hermandad: string | null): [string, string] {
  const t = hermandad ? TUNICAS[hermandad] : undefined;
  if (!t) return [TINTA, TINTA];
  const a = TINTAS[t[0]];
  return [a === PAPEL ? CERA : a, TINTAS[t[1] ?? t[0]]];
}

/** El hábito de la hermandad que viste al cofrade, en su tramo */
export function habitoDe(hermandad: string | null, tramo: Cofrade["tramo"]): Habito | null {
  const h = hermandad ? HABITOS[hermandad] : undefined;
  if (!h) return null;
  return h[tramo ?? "cristo"] ?? h.todos ?? h.cristo ?? h.virgen ?? null;
}

export function tieneTramos(hermandad: string | null): boolean {
  const h = hermandad ? HABITOS[hermandad] : undefined;
  return !!h && !h.todos && !!h.cristo && !!h.virgen;
}

// ── La cabeza de calle ────────────────────────────────────────────────────────────────────────────────

function pelos(c: Cofrade["cara"]): { atras: string; delante: string } {
  const pelo = COLORES_PELO[c.color];
  const piel = pielDe(c.piel);
  const recogido = "M61,102 C60,72 80,60 100,60 C120,60 140,72 139,102 C130,84 116,76 100,76 C84,76 70,84 61,102 Z";
  const melena = "M60,106 C58,72 80,58 100,58 C120,58 142,72 140,106 C132,86 116,78 104,80 C92,76 70,88 60,106 Z";
  switch (c.pelo) {
    case "corto":
      return { atras: "", delante: P("M61,104 C58,70 78,56 100,56 C124,56 143,70 139,104 C136,90 126,80 110,82 C96,76 74,84 61,104 Z", pelo) };
    case "raya":
      return { atras: "", delante: P("M61,106 C56,70 80,54 102,55 C126,56 144,72 139,106 C135,90 126,80 115,77 C104,90 80,86 61,106 Z", pelo) };
    case "rizado": {
      const r: [number, number][] = [[64, 96], [66, 82], [74, 70], [86, 62], [100, 59], [114, 62], [126, 70], [134, 82], [136, 96]];
      return {
        atras: "",
        delante:
          r.map(([x, y]) => C(x, y, 11.5, TINTA, TINTA, 0)).join("") +
          r.map(([x, y]) => C(x, y, 9.4, pelo, TINTA, 0)).join("") +
          `<path d="M70,92 C78,78 122,78 130,92 C124,84 76,84 70,92 Z" fill="${pelo}"/>`,
      };
    }
    case "rapado":
      return { atras: "", delante: `<path d="M61,104 C60,74 78,60 100,60 C122,60 140,74 139,104 C132,86 118,76 100,76 C82,76 68,86 61,104 Z" fill="${mezcla(piel, pelo, 0.55)}" stroke="${TINTA}" stroke-width="1.6" stroke-linejoin="round"/>` };
    case "calvo":
      return { atras: "", delante: P("M60,96 C57,110 59,120 63,126 L66,100 Z", pelo, 1.4) + P("M140,96 C143,110 141,120 137,126 L134,100 Z", pelo, 1.4) };
    case "melena":
      return { atras: P("M58,100 C54,62 80,50 100,50 C122,50 148,62 142,100 L145,146 C130,154 70,154 55,146 Z", pelo), delante: P(melena, pelo) };
    case "largo":
      return { atras: P("M58,100 C54,62 80,50 100,50 C122,50 148,62 142,100 L148,176 C128,186 72,186 52,176 Z", pelo), delante: P(melena, pelo) };
    case "recogido":
      return { atras: C(100, 54, 13, pelo), delante: P(recogido, pelo) };
    case "coleta":
      return { atras: P("M128,70 C150,74 158,98 150,128 C146,112 140,98 130,92 Z", pelo), delante: P(recogido, pelo) };
  }
}

function cabeza(c: Cofrade["cara"], delante: string): string {
  const piel = pielDe(c.piel);
  const mejilla = MEJILLAS[pielN(c.piel)]!;
  const pelo = COLORES_PELO[c.color];
  const cejas = c.color === "canoso" || c.color === "blanco" ? "#8D8982" : TINTA;
  const bigote = P("M87,125 C91,118.5 97,119.5 100,122 C103,119.5 109,118.5 113,125 C107,127 103,126 100,124.5 C97,126 93,127 87,125 Z", pelo, 1.4);
  let s = E(61, 108, 6.5, 9, piel) + E(139, 108, 6.5, 9, piel) + E(100, 104, 39, 42, piel);
  if (c.barba === "dias") s += `<path d="M64,114 C66,140 82,148 100,148 C118,148 134,140 136,114 C130,128 120,136 100,136 C80,136 70,128 64,114 Z" fill="${mezcla(piel, pelo, 0.32)}"/>`;
  if (c.barba === "barba") s += P("M62,110 C62,140 80,150 100,150 C120,150 138,140 138,110 C134,126 124,134 112,132 C106,128 94,128 88,132 C76,134 66,126 62,110 Z", pelo);
  s += `<ellipse cx="78" cy="121" rx="6" ry="3.6" fill="${mejilla}"/><ellipse cx="122" cy="121" rx="6" ry="3.6" fill="${mejilla}"/>`;
  s += `<circle cx="86" cy="107" r="3.7" fill="${TINTA}"/><circle cx="114" cy="107" r="3.7" fill="${TINTA}"/>`;
  s += L("M79,97 Q86,92.5 93,95.5", cejas, 2.4) + L("M107,95.5 Q114,92.5 121,97", cejas, 2.4);
  s += L("M101.5,109 C98.5,116 99,119.5 104,119.5", TINTA, 2);
  if (c.barba === "bigote" || c.barba === "perilla" || c.barba === "barba") s += bigote;
  if (c.barba === "perilla") s += P("M93,136 C94,145 106,145 107,136 C103,138 97,138 93,136 Z", pelo, 1.4);
  s += L("M90,128 Q100,136.5 110,128", TINTA, 2.4);
  if (c.gafas === "redondas") s += C(86, 107, 9.5, "none", TINTA, 2) + C(114, 107, 9.5, "none", TINTA, 2) + L("M95.5,106 Q100,103.5 104.5,106", TINTA, 2);
  if (c.gafas === "cuadradas")
    s += `<rect x="75" y="99.5" width="22" height="15" rx="4" fill="none" stroke="${TINTA}" stroke-width="2"/><rect x="103" y="99.5" width="22" height="15" rx="4" fill="none" stroke="${TINTA}" stroke-width="2"/>` + L("M97,105 L103,105", TINTA, 2);
  if (c.gafas === "pasta")
    s += `<rect x="74" y="98.5" width="23.5" height="16" rx="6" fill="none" stroke="${TINTA}" stroke-width="3.4"/><rect x="102.5" y="98.5" width="23.5" height="16" rx="6" fill="none" stroke="${TINTA}" stroke-width="3.4"/>` + L("M97.5,104.5 L102.5,104.5", TINTA, 3);
  return s + delante;
}

function medalla(c1: string, c2: string, y = 158, punta = 206): string {
  const d = `M90,${y} L100,${punta} L110,${y}`;
  return (
    L(d, TINTA, 4.6) +
    L(d, c1, 2.6) +
    `<path d="${d}" fill="none" stroke="${c2}" stroke-width="2.6" stroke-dasharray="3 3"/>` +
    C(100, punta + 6, 7, PAPEL, TINTA, 1.8) +
    C(100, punta + 6, 3.6, "none", TINTA, 1)
  );
}

/** Los detalles de calle que se llevan puestos (F2): pines de las otras hermandades, sello, estampita, ramita */
function solapa(c: Cofrade, conseguidos: Set<string>): string {
  let s = "";
  c.otras.slice(0, 2).forEach((h, i) => {
    const [a, b] = coloresDe(h);
    s += C(121 + 2 * i, 178 + 13 * i, 4.8, a, TINTA, 1.4) + C(121 + 2 * i, 178 + 13 * i, 2.2, b === a ? PAPEL : b, TINTA, 0.9);
  });
  const puesto = (d: string) => c.puestos.includes(d) && conseguidos.has(d);
  if (puesto("sello-dar-fe")) s += C(126, 208, 9, GRANATE, PAPEL, 1.6) + L("M121.95,208 L125.1,211.42 L130.5,204.85", PAPEL, 1.5);
  if (puesto("estampita")) {
    const [a] = coloresDe(c.hermandad);
    s +=
      `<rect x="70" y="166" width="12" height="18" rx="1" fill="${PAPEL}" stroke="${TINTA}" stroke-width="1.1"/>` +
      `<rect x="72" y="168" width="8" height="14" fill="none" stroke="${a === CERA ? TINTA : a}" stroke-width="1.4"/>` +
      `<path d="M66,182 L86,182 L86,188 L66,188 Z" fill="${TINTA}" stroke="${SOBRE_NEGRO}" stroke-width="1"/>`;
  }
  if (puesto("ramita-olivo"))
    s +=
      L("M110,190 C114,180 118,172 126,160", TINTAS.marron, 1.6) +
      [[115, 178, -60], [121, 172, 20], [119, 166, -70], [126, 165, 30], [124, 158, -40]]
        .map(([x, y, g]) => `<ellipse cx="${x}" cy="${y}" rx="5.2" ry="2.2" transform="rotate(${g} ${x} ${y})" fill="${TINTAS.verde}" stroke="${TINTA}" stroke-width="1"/>`)
        .join("");
  return s;
}

// ── De calle ──────────────────────────────────────────────────────────────────────────────────────────

function deCalle(c: Cofrade, conseguidos: Set<string>): string {
  const piel = pielDe(c.cara.piel);
  const { atras, delante } = pelos(c.cara);
  const [c1, c2] = coloresDe(c.hermandad);
  return (
    `<ellipse cx="100" cy="309" rx="52" ry="5" fill="${SUELO}"/>` +
    P("M66,262 L98,262 L97,300 L70,300 Z", "#2C2722") +
    P("M102,262 L134,262 L130,300 L103,300 Z", "#2C2722") +
    `<ellipse cx="82" cy="303" rx="15" ry="6" fill="${TINTA}"/><ellipse cx="118" cy="303" rx="15" ry="6" fill="${TINTA}"/>` +
    `<rect x="91" y="136" width="18" height="24" fill="${piel}" stroke="${TINTA}" stroke-width="2.2"/>` +
    P("M62,184 C62,166 76,158 90,157 L110,157 C124,158 138,166 138,184 L142,264 L58,264 Z", TINTA) +
    P("M90,157 L100,184 L110,157 Z", PAPEL, 1.6) +
    P("M98,162 L102,162 L104.5,190 L100,197 L95.5,190 Z", TINTA, 1.2) +
    L("M90,157 L95,206 L100,214", "#696660", 1.6) +
    L("M110,157 L105,206 L100,214", "#696660", 1.6) +
    `<circle cx="100" cy="228" r="2" fill="#696660"/><circle cx="100" cy="244" r="2" fill="#696660"/>` +
    P("M64,176 C56,196 54,224 55,246 L68,247 C68,226 70,206 74,190 Z", TINTA) +
    P("M136,176 C144,196 146,224 145,246 L132,247 C132,226 130,206 126,190 Z", TINTA) +
    C(61.5, 252, 7, piel) +
    C(138.5, 252, 7, piel) +
    atras +
    cabeza(c.cara, delante) +
    (c.hermandad ? medalla(c1, c2) : "") +
    solapa(c, conseguidos)
  );
}

// ── De hábito: el nazareno ────────────────────────────────────────────────────────────────────────────

function nazareno(c: Cofrade, id: string): string {
  const h = habitoDe(c.hermandad, c.tramo);
  const piel = pielDe(c.cara.piel);
  // Sin dato de túnica: neutra, en marfil de papel. Sin dato de antifaz: del color de la túnica.
  const T = hex(h?.tunica) ?? TINTAS.marfil;
  const A = hex(h?.antifaz) ?? T;
  const capa = hex(h?.capa);
  const [c1, c2] = coloresDe(c.hermandad);
  let s = `<ellipse cx="100" cy="309" rx="${h?.cola ? 66 : 60}" ry="5" fill="${SUELO}"/>`;
  if (capa) s += P("M78,160 C64,172 54,204 38,306 L162,306 C146,204 136,172 122,160 Z", capa);
  if (h?.cola) s += P("M62,282 C54,296 34,306 8,311 L64,311 Z", T) + L("M54,298 C44,304 30,308 18,310", pliegue(T), 1.3);
  s += P("M66,176 C68,162 80,156 92,155 L108,155 C120,156 132,162 134,176 L150,306 L50,306 Z", T);
  s += L("M84,214 L80,300", pliegue(T), 1.4) + L("M117,214 L121,300", pliegue(T), 1.4);
  const esc = hex(h?.escapulario);
  if (esc) s += P("M90,160 L110,160 L113,300 L87,300 Z", esc, 1.6);
  const bot = hex(h?.botonadura);
  if (bot) for (let y = 240; y <= 290; y += 10) s += C(100, y, 2.1, bot, TINTA, 0.9);
  // La cintura
  const cc = hex(h?.cinturaColor);
  if (h?.cintura === "esparto") {
    const banda = "M60.3,222 L139.7,222 L141.4,236 L58.6,236 Z";
    const rayas = Array.from({ length: 24 }, (_, i) => `M${52 + 4 * i},222 L${60 + 4 * i},236`).join(" ");
    s +=
      `<defs><clipPath id="esp${id}"><path d="${banda}"/></clipPath></defs>` +
      P(banda, TINTAS.marfil, 1.6) +
      `<g clip-path="url(#esp${id})">${L(rayas, TINTAS.marron, 0.9)}</g>` +
      L(banda, TINTA, 1.6) +
      P("M72,234 L68,266 L74,266 L77,236 Z", TINTAS.marfil, 1.3) +
      P("M78,234 L80,262 L86,261 L83,235 Z", TINTAS.marfil, 1.3);
  } else if (h?.cintura === "cingulo") {
    const k = cc ?? CERA;
    s +=
      L("M59.5,229 L140.5,229", TINTA, 5) + L("M59.5,229 L140.5,229", k, 3) +
      L("M78,230 L74,278", TINTA, 4.4) + L("M78,230 L74,278", k, 2.4) + E(74, 283, 3, 5.5, k, 1.3) +
      L("M82,230 L84,282", TINTA, 4.4) + L("M82,230 L84,282", k, 2.4) + E(84, 287, 3, 5.5, k, 1.3);
  } else if (h?.cintura === "correa") {
    s += P("M60.3,223 L139.7,223 L140.6,233 L59.4,233 Z", cc ?? CERA, 1.6) + `<rect x="94" y="222" width="12" height="12" rx="1.5" fill="none" stroke="${CERA}" stroke-width="1.6"/>`;
  }
  // Mangas y la mano de delante
  const cruz = c.mano === "cruz";
  s += P("M70,170 C58,184 54,210 54,236 L72,238 C72,214 74,196 80,186 Z", T);
  s += P("M130,170 C142,184 148,208 148,226 L132,230 C132,212 128,196 120,186 Z", T);
  if (!cruz) s += C(63, 242, 7, piel);
  // El antifaz, con capirote o sin él, y la esclavina
  const conCapirote = c.capirote && !cruz;
  s += conCapirote
    ? P("M100,6 L131,92 C143,104 146,140 144,170 C143,186 142,196 141,204 Q100,212 59,204 C58,196 57,186 56,170 C54,140 57,104 69,92 Z", A)
    : P("M100,58 C122,58 136,72 137,96 C143,108 146,140 144,170 C143,186 142,196 141,204 Q100,212 59,204 C58,196 57,186 56,170 C54,140 57,108 63,96 C64,72 78,58 100,58 Z", A);
  if (conCapirote) s += L("M100,14 L94,88", pliegue(A), 1.3) + L("M118,58 L124,92", pliegue(A), 1.1);
  s += L("M78,140 C74,160 74,180 78,200", pliegue(A), 1.3) + L("M122,140 C126,160 126,180 122,200", pliegue(A), 1.3);
  const escl = hex(h?.esclavina);
  if (escl) s += P("M60,168 C80,182 120,182 140,168 L141,204 Q100,212 59,204 Z", escl, 1.8);
  s += E(87, 113, 7.5, 5.4, piel, 1.7) + `<circle cx="87" cy="113" r="2.9" fill="${TINTA}"/>`;
  s += E(113, 113, 7.5, 5.4, piel, 1.7) + `<circle cx="113" cy="113" r="2.9" fill="${TINTA}"/>`;
  // Lo que va en la mano
  if (c.mano === "cirio") {
    s +=
      `<rect x="145" y="128" width="9" height="178" rx="1.5" fill="${PAPEL}" stroke="${TINTA}" stroke-width="1.8"/>` +
      L("M149.5,128 L149.5,122", TINTA, 1.4) +
      P("M149.5,108 C154.5,116 155,122 149.5,124 C144,122 144.5,116 149.5,108 Z", LLAMA, 1.4) +
      C(146, 232, 7, piel);
  } else if (c.mano === "vara") {
    s +=
      L("M150,116 L150,306", TINTA, 4.2) + C(150, 110, 6.5, PAPEL, TINTA, 1.8) + `<circle cx="150" cy="110" r="2.4" fill="${TINTA}"/>` +
      P("M146,118 L154,118 L152,124 L148,124 Z", PAPEL, 1.4) + C(146, 232, 7, piel);
  } else if (c.mano === "insignia") {
    const flecos = Array.from({ length: 12 }, (_, i) => `L${128 + 4 * i},153 L${130 + 4 * i},148`).join(" ");
    s +=
      L("M150,84 L150,306", TINTA, 3.6) + L("M124,94 L176,94", TINTA, 3) +
      P("M126,96 L174,96 L174,148 L126,148 Z", c1 === CERA ? T : c1, 1.8) +
      `<path d="M131,101 L169,101 L169,143 L131,143 Z" fill="none" stroke="${c2 === (c1 === CERA ? T : c1) ? PAPEL : c2}" stroke-width="1.6"/>` +
      L(`M126,148 ${flecos}`, TINTA, 1) + C(150, 80, 4, PAPEL, TINTA, 1.6) + C(146, 232, 7, piel);
  } else {
    s += P("M34,298 L44,304 L156,118 L146,112 Z", TINTAS.marron, 1.8) + P("M118,128 L172,160 L167,168 L113,136 Z", TINTAS.marron, 1.8) + C(101, 198, 7, piel) + C(140, 232, 7, piel);
  }
  // La medalla, encima
  s += L("M80,150 L100,214 L120,150", TINTA, 4.6) + L("M80,150 L100,214 L120,150", c1, 2.6);
  s += `<path d="M80,150 L100,214 L120,150" fill="none" stroke="${c2}" stroke-width="2.6" stroke-dasharray="3 3"/>`;
  s += C(100, 220, 7, PAPEL, TINTA, 1.8) + C(100, 220, 3.6, "none", TINTA, 1);
  return s;
}

// ── El resto de papeles, de las piezas del diseño ─────────────────────────────────────────────────────

function otroPapel(c: Cofrade, id: string): string {
  const piel = pielDe(c.cara.piel);
  const mejilla = MEJILLAS[pielN(c.cara.piel)]!;
  const { atras, delante } = pelos(c.cara);
  const [c1, c2] = coloresDe(c.hermandad);
  const t1 = hex(habitoDe(c.hermandad, c.tramo)?.tunica) ?? TINTAS.azul;
  const t1Dalmatica = t1 === PAPEL ? (coloresDe(c.hermandad)[1] === PAPEL ? TINTAS.azul : coloresDe(c.hermandad)[1]) : t1;
  const uni = UNIFORMES[c.uniforme];
  let s = (PAPELES_SVG[c.papel] ?? "")
    .replaceAll("{piel}", piel)
    .replaceAll("{mejilla}", mejilla)
    .replaceAll("{t1}", t1Dalmatica)
    .replaceAll("{t1trazo}", trazo(t1Dalmatica))
    .replaceAll("{uni}", uni)
    .replaceAll("{unitrazo}", trazo(uni))
    .replaceAll("{c1}", c1)
    .replaceAll("{c2}", c2)
    .replaceAll("{id}", id)
    .replace("{atras}", atras)
    .replace("{cabeza}", cabeza(c.cara, delante));
  // Sin hermandad (de bulla), sin medalla
  if (!c.hermandad) s = s.replace(/<path d="M90,158 L100,206 L110,158"[\s\S]*$/, "");
  return s;
}

// ── Montaje ──────────────────────────────────────────────────────────────────────────────────────────

export type Version = "calle" | "habito";

let cuenta = 0;

/**
 * El SVG del cofrade. `redondo`: la cara en círculo, para 40 y 72 px (listas, carnet, trivial); si no,
 * entero en su lámina de 200 × 320. `conseguidos`: los detalles que ya son suyos (se llevan si están puestos).
 */
export function svgCofrade(c: Cofrade, version: Version, opciones: { redondo?: boolean; conseguidos?: Set<string>; etiqueta?: string } = {}): string {
  const id = `c${++cuenta}`;
  const conseguidos = opciones.conseguidos ?? new Set<string>();
  // De chaqueta (el papel «mantilla» en masculino): traje oscuro, corbata y medalla, como de calle
  const deChaqueta = c.papel === "mantilla" && c.forma !== "f";
  const cuerpo = version === "calle" || deChaqueta ? deCalle(c, conseguidos) : c.papel === "nazareno" ? nazareno(c, id) : otroPapel(c, id);
  const etiqueta = (opciones.etiqueta ?? "Tu cofrade").replace(/[<>&"]/g, "");
  if (opciones.redondo) {
    // De hábito, el nazareno se encuadra con el capirote; los demás, por la cara
    const [x, y, w] = version === "habito" && c.papel === "nazareno" ? [18, 20, 164] : [28, 40, 144];
    const caja = `${x} ${y} ${w} ${w}`;
    const r = w / 2;
    const cx = x + r;
    const cy = y + r;
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caja}" role="img" aria-label="${etiqueta}">` +
      `<clipPath id="r${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>` +
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${PAPEL}"/><g clip-path="url(#r${id})">${cuerpo}</g>` +
      `<circle cx="${cx}" cy="${cy}" r="${r - 1.2}" fill="none" stroke="${CERA}" stroke-width="2.4"/></svg>`
    );
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 320" role="img" aria-label="${etiqueta}">${cuerpo}</svg>`;
}

/**
 * El cofrade que se pone al crearlo (C3, «Ya está»): una cara de calle cualquiera, al azar, que cada uno cambia
 * luego. La forma («Nazareno» o «Nazarena») no decide la cara: cualquier peinado es para cualquiera.
 */
export function cofradePorDefecto(papel: Cofrade["papel"], forma: Cofrade["forma"], hermandad: string | null): Cofrade {
  const azar = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
  return {
    papel,
    forma,
    hermandad,
    tramo: null,
    otras: [],
    cara: {
      piel: 1 + Math.floor(Math.random() * 6),
      pelo: azar(["corto", "raya", "rizado", "melena", "recogido", "coleta"] as const),
      color: azar(["negro", "castano", "castano-claro", "rubio", "pelirrojo"] as const),
      barba: "no",
      gafas: "no",
    },
    mano: "cirio",
    capirote: true,
    uniforme: "negro",
    puestos: [],
    anunciados: [],
  };
}
