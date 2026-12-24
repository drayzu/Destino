import { clamp, smoothstep as ss } from './engine/math';
import { calorEn, MUROS, TIPOS, ULTIMOS, vatiosEn, luzEn } from './guion';
import { CAPITULOS, CUENTA, FRASES, ROTULOS, UI, type Lang } from './textos';

/** Everything drawn in 2D over the film: the captions, the phrases and what happens to them, the ladder of power, the sheet. */

export const FONT = {
  serif: (px: number) => `${px}px "Instrument Serif"`,
  italic: (px: number) => `italic ${px}px "Instrument Serif"`,
  mono: (px: number) => `500 ${px}px "Geist Mono Variable"`,
  sans: (px: number) => `500 ${px}px "Geist Variable"`,
};
export const ink = (a = 1) => `rgba(236,231,219,${a})`;
export const ac = (a = 1) => `rgba(130,240,208,${a})`;
const rojo = (a = 1) => `rgba(255,138,92,${a})`;
type G = CanvasRenderingContext2D;

export function wrap(g: G, text: string, maxW: number) {
  const out: string[] = [];
  let l = '';
  for (const w of text.split(' ')) {
    const t = l ? `${l} ${w}` : w;
    if (g.measureText(t).width > maxW && l) { out.push(l); l = w; } else l = t;
  }
  if (l) out.push(l);
  return out;
}
export const angosto = (W: number, u: number) => W / u < 760;
const asoma = (P: number, a: number, b: number) => ss(a, a + 0.9, P) * (1 - ss(b - 0.7, b, P));
/** Repeatable chance. */
const azar = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

interface Palabra { t: string; x: number; y: number; w: number }
/** A phrase laid out word by word, centred at (cx, cy). */
function componer(g: G, texto: string, cx: number, cy: number, ancho: number, alto: number): Palabra[] {
  // (As even as they can be: no word left alone on the last line.)
  let ls = wrap(g, texto, ancho); const n = ls.length;
  if (n > 1) for (let a = ancho * 0.96; a > ancho / n * 0.9; a *= 0.96) { const l2 = wrap(g, texto, a); if (l2.length > n) break; ls = l2; }
  const e = g.measureText(' ').width, out: Palabra[] = [];
  ls.forEach((l, i) => {
    let x = cx - g.measureText(l).width / 2; const y = cy + (i - (ls.length - 1) / 2) * alto;
    for (const t of l.split(' ')) { const w = g.measureText(t).width; out.push({ t, x, y, w }); x += w + e; }
  });
  return out;
}

/** Each word comes into its place on its own, out of the dark; they leave together. */
function decir(g: G, u: number, ps: Palabra[], P: number, d: number, h: number, calma: boolean) {
  const n = ps.length, reparto = Math.min(1.6, 0.18 * n), sale = 1 - ss(h - 0.9, h, P);
  ps.forEach((w, i) => {
    const e = ss(0, 0.9, P - d - (i / n) * reparto), a = e * sale;
    if (a < 0.01) return;
    g.globalAlpha = a;
    g.fillText(w.t, w.x, w.y + (calma ? 0 : (1 - e) * 11 * u - (1 - sale) * 7 * u));
  });
}
/** The same, letter by letter: `f` says where each one is. */
function letras(g: G, ps: Palabra[], f: (c: string, x: number, y: number, n: number, w: number) => void) {
  let n = 0;
  for (const p of ps) { let x = p.x; for (const c of p.t) { const w = g.measureText(c).width; f(c, x, p.y, n++, w); x += w; } }
  return n;
}

/** A soft shade behind words that go over the film. */
function velar(g: G, u: number, cx: number, cy: number, R: number, a: number) {
  if (a < 0.01) return;
  g.save(); g.globalAlpha = a; g.shadowBlur = 0; g.translate(cx, cy); g.scale(1, 0.32);
  const so = g.createRadialGradient(0, 0, 0, 0, 0, R); so.addColorStop(0, 'rgba(0,0,0,0.60)'); so.addColorStop(0.6, 'rgba(0,0,0,0.28)'); so.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = so; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();
}

export interface Mundo {
  /** Your hand on the screen (px). */
  mano: [number, number];
  /** Seconds, for what trembles. */
  t: number;
  reposo: number;
  calma: boolean;
  /** How far the plate is open (0–1): the phrases move over to make room. */
  lamina: number;
}

/** A letter nobody here can read: a few strokes, always the same for the same letter. */
function signo(g: G, c: string, x: number, y: number, w: number, px: number) {
  if (c === ' ') return;
  const k = c.charCodeAt(0) * 3.7, an = Math.max(w, px * 0.30) * 0.8, al = px * 0.50, n = 2 + Math.floor(azar(k) * 3);
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = k + i * 17.3, x0 = x + an * Math.round(azar(a) * 2) / 2, y0 = y - al * Math.round(azar(a + 1) * 2) / 2, x1 = x + an * Math.round(azar(a + 2) * 2) / 2, y1 = y - al * Math.round(azar(a + 3) * 2) / 2;
    if (azar(a + 4) < 0.45) g.arc((x0 + x1) / 2, (y0 + y1) / 2, al * 0.22, azar(a + 5) * 6, azar(a + 5) * 6 + 3 + azar(a + 6) * 2.4); else { g.moveTo(x0, y0); g.lineTo(x1, y1); }
  }
  g.stroke();
  g.beginPath(); g.arc(x + an * azar(k + 9), y - al * (azar(k + 8) < 0.5 ? -0.28 : 1.3), px * 0.028, 0, 7); g.fill();
}

export function dibujar(g: G, u: number, W: number, H: number, P: number, lang: Lang, o: Mundo) {
  const L = lang === 'es' ? 0 : 1, chico = angosto(W, u);
  const x = (chico ? 26 : 44) * u, ancho = chico ? W - 2 * x - 14 * u : 440 * u, calor = o.calma ? 0 : calorEn(P);
  const cap = CAPITULOS.filter(([d]) => P >= d).at(-1)![1][L];
  const hay = ROTULOS.filter(([d, h]) => P > d && P < h);
  const velo = Math.max(...hay.map(([d, h]) => asoma(P, d, h)), 0);
  g.save();
  if (velo > 0.01) {
    const R = 520 * u; g.save(); g.translate(x + 170 * u, H - 70 * u); g.scale(1.15, 0.56); const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
    for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, `rgba(0,0,0,${0.66 * velo * (0.5 + 0.5 * Math.cos((Math.PI * i) / 8))})`);
    g.fillStyle = gr; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();
  }
  g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 14 * u;
  for (const [d, h, n, t] of hay) {
    const a = asoma(P, d, h);
    g.font = FONT.sans(16 * u);
    const ls = wrap(g, t[L], ancho), y0 = H - (chico ? 84 : 78) * u - (ls.length - 1) * 23 * u;
    g.globalAlpha = a;
    if (cap) { g.font = FONT.mono(10.5 * u); g.letterSpacing = `${1.6 * u}px`; g.fillStyle = ac(0.95); g.fillText(cap.toUpperCase(), x, y0 - 70 * u); g.letterSpacing = '0px'; }
    // Each line of it comes on its own; in the heat, every word trembles.
    const tiembla = (s: string, xx: number, yy: number, k: number) => {
      if (calor < 0.02) { g.fillText(s, xx, yy); return; }
      let q = xx; for (const [i, w] of s.split(' ').entries()) { g.fillText(w, q + Math.sin(o.t * 5.3 + i * 1.7 + yy) * 1.3 * u * calor * k, yy + Math.sin(o.t * 7.1 + i * 2.3) * 1.7 * u * calor * k); q += g.measureText(`${w} `).width; }
    };
    g.font = FONT.italic(36 * u); { const m = g.measureText(n[L]).width, cabe = W - 2 * x; if (m > cabe) g.font = FONT.italic((36 * u * cabe) / m); } g.fillStyle = ink(); tiembla(n[L], x, y0 - 30 * u, 1.8);
    g.font = FONT.sans(16 * u); g.fillStyle = ink(0.9);
    ls.forEach((l, i) => { g.globalAlpha = a * ss(0.25 + i * 0.22, 1.1 + i * 0.22, P - d); tiembla(l, x, y0 + i * 23 * u, 1); });
  }

  // ---- Alone, on the film.
  const libre = W - (chico ? 0 : 514 * u * o.lamina), cx = libre / 2;
  for (const [d, h, t, y, tam, modo = 'solo'] of FRASES) {
    if (P < d || P > h) continue;
    const px = Math.max(tam * (chico ? (tam > 60 ? 0.56 : 0.72) : 1), 19) * u, an = libre * (chico ? 0.84 : 0.62 + 0.24 * o.lamina);
    g.font = FONT.italic(px); g.fillStyle = ink(0.97); g.shadowBlur = 26 * u; g.shadowColor = 'rgba(0,0,0,0.9)';
    const ps = componer(g, t[L], cx, H * y, an, px * 1.16);
    if (modo === 'lejos') {
      // Said to a whole galaxy: it goes away until it is a point.
      const k = ss(d + 2.2, h - 0.2, P), e = Math.exp(-k * k * 5.6), ax = cx, ay = H * (y + (0.5 - y) * k);
      g.save(); g.translate(ax, ay); g.scale(e, e); g.translate(-ax, -H * y); g.globalAlpha = 1;
      const a = ss(d, d + 1.0, P) * (1 - ss(h - 0.8, h, P)); g.globalAlpha = a; for (const w of ps) { g.globalAlpha = a * ss(0, 0.9, P - d - (ps.indexOf(w) / ps.length) * 0.8); g.fillText(w.t, w.x, w.y); } g.restore();
      const b = ss(d + 4.4, h - 0.9, P) * (1 - ss(h - 0.6, h, P)); if (b > 0.01) { g.globalAlpha = b; g.fillStyle = ink(); g.beginPath(); g.arc(ax, ay, 1.5 * u, 0, 7); g.fill(); }
    } else if (modo === 'lenta') {
      // It comes letter by letter: nothing goes faster.
      velar(g, u, cx, H * y, (chico ? 300 : 460) * u, asoma(P, d, h)); const sale = 1 - ss(h - 0.9, h, P), T = h - d - 3.2; let N = 0; for (const w of ps) N += w.t.length;
      letras(g, ps, (c, xx, yy, n, w) => { const e = P - d - (n / N) * T, k = ss(0, 0.35, e); if (k <= 0) return; g.globalAlpha = k * sale; g.fillText(c, xx, yy); if (e < 0.5) { g.globalAlpha = (1 - e / 0.5) * sale; g.fillStyle = ac(0.9); g.beginPath(); g.arc(xx + w + 7 * u, yy - px * 0.24, 2.2 * u, 0, 7); g.fill(); g.fillStyle = ink(0.97); } });
    } else if (modo === 'vacia') {
      // The space between the letters is what grows; and what goes away reddens.
      const k = o.calma ? 0 : ss(d + 2.6, h, P) ** 1.6, sale = 1 - ss(h - 1.6, h, P); velar(g, u, cx, H * y, 460 * u, asoma(P, d, h) * (1 - k));
      letras(g, ps, (c, xx, yy, n) => { const e = ss(0, 0.9, P - d - n * 0.03), dx = (xx - cx) * (1 + 1.7 * k), dy = (yy - H * y) * (1 + 1.7 * k) + (azar(n) - 0.5) * 260 * u * k, le = clamp(k * (0.4 + 1.2 * azar(n + 40)), 0, 1); g.globalAlpha = e * sale * (1 - 0.75 * le); g.fillStyle = `rgba(${236 + 19 * le},${231 - 140 * le},${219 - 165 * le},1)`; g.fillText(c, cx + dx, H * y + dy); });
    } else if (modo === 'ajena') {
      // First as they would write it. Then you understand.
      velar(g, u, cx, H * y, (chico ? 300 : 460) * u, asoma(P, d, h)); g.strokeStyle = 'rgba(190,200,255,0.95)'; g.lineWidth = Math.max(1.2, px * 0.045); g.lineCap = 'round'; const sale = 1 - ss(h - 0.9, h, P);
      letras(g, ps, (c, xx, yy, n, w) => { const e = ss(0, 0.6, P - d - n * 0.10), k = ss(0, 0.9, P - d - 3.0 - azar(n) * 1.3); g.fillStyle = 'rgba(190,200,255,0.95)'; g.globalAlpha = e * (1 - k) * sale; if (g.globalAlpha > 0.01) signo(g, c, xx, yy, w, px); g.fillStyle = ink(0.97); g.globalAlpha = k * sale; if (k > 0.01) g.fillText(c, xx, yy); });
    } else { velar(g, u, cx, H * y, (chico ? 300 : 460) * u, asoma(P, d, h)); decir(g, u, ps, P, d, h, o.calma); }
  }
  // The last thoughts, counted.
  if (P > ULTIMOS[0] - 0.2 && P < 700) {
    let i = 0; while (i < ULTIMOS.length - 1 && P >= ULTIMOS[i + 1]) i++;
    const m = P - ULTIMOS[i], a = ss(0, 0.15, m) * (1 - ss(0.9, i === ULTIMOS.length - 1 ? 2.6 : 1.9, m));
    if (a > 0.01) { g.textAlign = 'center'; g.globalAlpha = a; g.fillStyle = ac(0.95); g.font = FONT.italic((chico ? 30 : 40) * u); g.fillText(CUENTA[i][L], cx, H * 0.10 + 20 * u); g.textAlign = 'left'; }
  }
  g.restore();
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const potencia = (n: number) => `10${n < 0 ? '⁻' : ''}${String(Math.abs(n)).split('').map((d) => SUP[+d]).join('')}`;
/** The ladder of power, at the right: from what a cell lives on to all that can be reached, in powers of ten. A light climbs it. */
/** A time, said the way one would. */
function tarda(s: number, lang: Lang) {
  const es = lang === 'es', n = (x: number) => { const y = x < 10 ? Math.round(x * 10) / 10 : x < 100 ? Math.round(x) : Number(x.toPrecision(2)); return String(y).replace('.', es ? ',' : '.'); }, A = s / 31557600;
  if (s < 90) return `${n(s)} s`; if (s < 7200) return `${n(s / 60)} min`; if (s < 172800) return `${n(s / 3600)} h`;
  if (A < 1) return `${n(s / 86400)} ${es ? 'días' : 'days'}`; const u = (x: number, a: string, b: string) => `${n(x)}${es ? a : b}`;
  return A < 1000 ? u(A, ' años', ' years') : A < 1e6 ? u(A / 1000, ' mil años', ' thousand years') : A < 1e9 ? u(A / 1e6, ' millones de años', ' million years') : u(es ? A / 1e9 : A / 1e9, ' mil millones de años', ' billion years');
}
export function escalera(g: G, u: number, W: number, H: number, P: number, lang: Lang, k: number) {
  if (k < 0.01) return;
  const chico = angosto(W, u), v = vatiosEn(P), x = W - (chico ? 13 : 40) * u, y0 = H * (chico ? 0.715 : 0.80), y1 = H * (chico ? 0.22 : 0.20), A = -13, B = 47;
  const Y = (l: number) => y0 + ((l - A) / (B - A)) * (y1 - y0), y = Y(v);
  g.save(); g.textBaseline = 'middle'; g.textAlign = 'right'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 10 * u;
  for (let l = -12; l <= 46; l += 2) { const c = Math.abs(Y(l) - y), a = 0.16 + 0.5 * Math.exp(-((c / (34 * u)) ** 2)); g.globalAlpha = k * a; g.fillStyle = ink(); const w = (l % 10 === 0 ? 9 : 5) * u; g.fillRect(x - w, Y(l) - 0.5 * u, w, Math.max(1, u)); }
  // The types: a step that stays lit once it is reached.
  for (const [n, l, d] of TIPOS) {
    const e = ss(d - 0.4, d + 0.4, P), f = Math.exp(-Math.max(0, P - d) * 0.5) * e, yy = Y(l); g.globalAlpha = k * (0.32 + 0.63 * e); g.fillStyle = e > 0.02 ? ac() : ink(); g.fillRect(x - 14 * u, yy - 0.8 * u, 14 * u, Math.max(1.4, 1.6 * u));
    if (Math.abs(yy - y) > 19 * u || e < 0.5) { g.font = FONT.serif((chico ? 12 : 15) * u); g.fillText(n, x - (chico ? 17 : 21) * u, yy); }
    if (f > 0.02) { g.globalAlpha = k * f; g.strokeStyle = ac(); g.lineWidth = 1.4 * u; g.beginPath(); g.arc(x, yy, (4 + 34 * (1 - f)) * u, 0, 7); g.stroke(); }
  }
  // What is under it is lit.
  const gr = g.createLinearGradient(0, y, 0, y0); gr.addColorStop(0, ac(0.95)); gr.addColorStop(1, ac(0)); g.globalAlpha = k; g.fillStyle = gr; g.fillRect(x - 0.7 * u, y, Math.max(1, 1.4 * u), Math.max(0, y0 - y));
  g.shadowColor = ac(1); g.shadowBlur = 16 * u; g.fillStyle = '#eafff8'; g.beginPath(); g.arc(x, y, 3 * u, 0, 7); g.fill(); g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 10 * u;
  const n = Math.round(v), cerca = Math.abs(v - 1.3) < 0.35; g.fillStyle = ink(); g.font = FONT.serif((chico ? 17 : 24) * u); g.globalAlpha = k; const s = `${cerca ? '20' : Math.abs(v - 13.28) < 0.12 ? '19 × 10¹²' : potencia(n)} W`; g.fillText(s, x - (chico ? 12 : 26) * u, y);
  const m = MUROS.find(([d, h]) => P > d && P < h);
  if (m && !chico) { const a = asoma(P, m[0], m[1]); g.globalAlpha = k * a; g.strokeStyle = rojo(0.9); g.lineWidth = Math.max(1, 1.4 * u); g.beginPath(); g.moveTo(x - 118 * u * a, y - 22 * u); g.lineTo(x + 8 * u, y - 22 * u); g.stroke(); g.font = FONT.mono(9.5 * u); g.letterSpacing = `${1.4 * u}px`; g.fillStyle = rojo(0.95); g.fillText(`${UI[lang].muro} · ${lang === 'es' ? m[2] : m[3]}`.toUpperCase(), x + 2 * u, y - 34 * u); }
  // How far home is.
  const L = luzEn(P); if (L.a > 0.02) { g.globalAlpha = k * L.a * 0.78; g.font = FONT.mono((chico ? 8 : 10) * u); g.letterSpacing = `${0.8 * u}px`; g.fillStyle = ink(0.95); g.fillText(`${UI[lang].casa} · ${tarda(L.s, lang)}`, x, y0 + (chico ? 13 : 26) * u); g.letterSpacing = '0px'; }
  g.restore();
}

/** Beside your light, while there are neurons left to light. */
export function pista(g: G, u: number, W: number, H: number, a: number, lang: Lang) {
  if (a < 0.01) return;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.font = FONT.mono(10.5 * u); g.letterSpacing = `${1.6 * u}px`; g.fillStyle = ink(0.85); g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 12 * u; g.fillText(UI[lang].toca.toUpperCase(), W / 2, H - 46 * u); g.restore();
}

/** The title, over the galaxy. */
export function titulo(g: G, u: number, W: number, H: number, P: number, lang: Lang) {
  const a = ss(59.4, 60.6, P) * (1 - ss(64.0, 65.2, P));
  if (a < 0.01) return;
  const y = H * 0.46;
  g.save(); velar(g, u, W / 2, y - 10 * u, 520 * u, a * 1.0); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 24 * u; g.globalAlpha = a;
  g.font = FONT.mono(11 * u); g.letterSpacing = `${3 * u}px`; g.fillStyle = ac(); g.fillText('HORIZONTES · 03', W / 2, y - 86 * u);
  // Its letters gather from wide apart.
  g.font = FONT.serif(118 * u); g.fillStyle = ink(); g.letterSpacing = `${(1 - ss(59.4, 62, P)) * 26 * u}px`; g.fillText('Destino', W / 2, y + 16 * u); g.letterSpacing = '0px';
  g.font = FONT.italic(27 * u); g.fillStyle = ink(0.86); g.globalAlpha = a * ss(60.4, 61.6, P); g.fillText(UI[lang].sub, W / 2, y + 62 * u);
  g.restore();
}

/** The sheet (key I). */
export function lamina(g: G, u: number, W: number, H: number, l: { titulo: string; parrafos: string[]; fuentes: string }, a: number, lang: Lang) {
  if (a <= 0.01) return;
  const chico = angosto(W, u), w = chico ? W - 48 * u : 440 * u, x = W - w - (chico ? 24 : 44) * u + (1 - a) * 30 * u;
  g.save(); g.globalAlpha = a; g.fillStyle = chico ? 'rgba(6,8,9,0.97)' : 'rgba(6,8,9,0.93)'; g.fillRect(x - 30 * u, 0, w + 90 * u, H);
  g.fillStyle = ink(0.18); g.fillRect(x - 30 * u, 0, Math.max(1, u), H);
  g.textBaseline = 'alphabetic'; g.font = FONT.mono(10.5 * u); g.letterSpacing = `${1.6 * u}px`; g.fillStyle = ac(); g.fillText(UI[lang].lamina.toUpperCase(), x, 96 * u); g.letterSpacing = '0px';
  g.font = FONT.italic(34 * u); g.fillStyle = ink(); g.fillText(l.titulo, x, 140 * u);
  let z = 15; const alto = () => { g.font = FONT.sans(z * u); let y = 184 * u; for (const p of l.parrafos) y += wrap(g, p, w).length * z * 1.5 * u + z * 0.9 * u; g.font = FONT.sans(z * 0.8 * u); return y + wrap(g, l.fuentes, w).length * z * 1.2 * u + 20 * u; };
  while (z > 9 && alto() > H - 30 * u) z -= 0.5;
  let y = 184 * u; g.font = FONT.sans(z * u); g.fillStyle = ink(0.86);
  for (const p of l.parrafos) { for (const s of wrap(g, p, w)) { g.fillText(s, x, y); y += z * 1.5 * u; } y += z * 0.9 * u; }
  g.font = FONT.sans(z * 0.8 * u); g.fillStyle = ink(0.55); for (const s of wrap(g, l.fuentes, w)) { g.fillText(s, x, y); y += z * 1.2 * u; }
  g.restore();
}
