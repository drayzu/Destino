import * as THREE from 'three';
import { clamp } from './engine/math';
import { aMundo, MARCOS, type Marco, type Ojo, type V3 } from './mundo';

/**
 * The flight: one single way from the Earth to beyond Saturn, never cut and never stopped. The
 * stretches of the script say what is built and when; from where it is seen, along all of act III, is
 * said here.
 *
 * It is flown, not floated:
 * - The way is one smooth curve through the `PUNTOS`. To each world it comes in by a tangent, the
 *   world bends it, and it leaves by the tangent that points to the next one. (A corner on the way is a
 *   jerk of the whole ship.)
 * - Its speed is measured against what is near: a hundred radii out it goes a hundred times as fast as
 *   at one. A point with a beat is passed at about that beat.
 * - The eyes look where it goes. What is worth seeing pulls them to its side, up to so many degrees
 *   (`VER`), and lets go of them when it is left behind: nobody turns round in flight.
 * - The ship has weight: it never turns faster than `TOPE`, it leans into its turns, and up is only
 *   away from the ground when there is a ground. In between there is no up, and it does not look for one.
 */
interface Punto { p: THREE.Vector3; d: number; b?: number }
type K = keyof typeof MARCOS;
const G = Math.PI / 180;
const pol = (az: number, el: number, r: number): V3 => [Math.cos(az * G) * Math.cos(el * G) * r, Math.sin(el * G) * r, Math.sin(az * G) * Math.cos(el * G) * r];
/** A place by a world, in its own frame; d: how far what is looked at is (its radii). */
const P = (m: K, p: V3, b?: number, d?: number): Punto => { const M = MARCOS[m]; return { p: aMundo(M, p), d: (d ?? Math.max(Math.hypot(...p) - 0.55, 0.45)) * M.esc, b }; };

/** On a straight way past a world: t radii further on from the place `p`, along `dir`. */
const rec = (p: V3, dir: V3, t: number): V3 => { const l = Math.hypot(...dir); return [p[0] + (dir[0] / l) * t, p[1] + (dir[1] / l) * t, p[2] + (dir[2] / l) * t]; };
// The straight ways: past each world, and which way.
const AMARTE: V3 = [-0.97, -0.23, -0.05], DEMARTE: V3 = [0.98, 0.21, 0.04], ATIERRA: V3 = [0.97, 0.23, -0.07], DETIERRA: V3 = [0.46, 0.27, 0.85], AVENUS: V3 = [-0.6, -0.25, 0.76], AMERC: V3 = [-0.61, -0.52, -0.60], DEMERC: V3 = [-0.76, 0.23, -0.60], AJUP: V3 = [0.62, -0.06, -0.78], DEJUP: V3 = [0.80, -0.05, -0.60], ASAT: V3 = [0.86, -0.30, -0.42];
const DEVENUS: V3 = [-0.85, 0.33, 0.40], DESOL: V3 = [0.79, -0.01, 0.61], MERC = pol(-62, 12, 2.02);

const PUNTOS: Punto[] = [
  // The Earth: round it, by its ring, from the day to the night, and off towards the Moon.
  P('tierra', [0.10, 0.62, 3.05], 230), P('tierra', [0.98, 0.50, 2.35], 234), P('tierra', [1.60, 0.42, 1.30], 237.4), P('tierra', [1.84, 0.40, 0.20], 240.6), P('tierra', [1.74, 0.34, -0.95], 243), P('tierra', [1.80, 0.17, -2.4]),
  // The Moon: in over its dark side, a wide turn low over the quarry, along the rail, and thrown by it.
  P('luna', [-2.75, 2.15, -5.0], 248.2), P('luna', [-2.45, 1.62, -1.9], 250.4), P('luna', [-1.95, 1.38, -0.05], 252), P('luna', [-1.05, 1.27, 1.12], 253.8), P('luna', [-0.02, 1.19, 1.16], 255.4, 0.45), P('luna', [0.34, 1.115, 0.56], 256.8, 0.34), P('luna', [0.16, 1.075, 0.02], 258, 0.30), P('luna', [0.20, 1.15, -0.62], 259.2, 0.45), P('luna', [0.62, 1.29, -1.7]),
  // The worlds that turn: past the flank of one, and round, and in by its mouth.
  P('cilindro', [-17, -9.2, 3.2], 264.4, 15), P('cilindro', [-10.6, -4.9, 7.9], 267.4, 9), P('cilindro', [-5.6, -1.9, 10.6], 270.2, 7), P('cilindro', [-1.9, -0.45, 10.9], 272.6, 6), P('cilindro', [-0.28, -0.04, 7.6], 274.8, 4.4), P('cilindro', [0, 0, 4.9], 276.3, 2.6), P('cilindro', [0, 0, 2.85], 277.8, 0.7),
  P('cilindro', [0.03, -0.08, 2.0], undefined, 0.75), P('cilindro', [0.10, -0.34, 1.0], 282.6, 0.6), P('cilindro', [0.02, -0.46, -0.05], undefined, 0.55), P('cilindro', [-0.12, -0.30, -1.1], 288, 0.6), P('cilindro', [-0.04, -0.07, -1.8], 289.7, 0.5), P('cilindro', [-0.01, -0.02, -2.36], 291, 0.32), P('cilindro', [0, 0, -2.74], 292.2, 0.24), P('cilindro', [0, 0, -3.2], 293, 0.5), P('cilindro', [0, 0, -3.9], undefined, 1.1), P('cilindro', [0, 0, -5.4], undefined, 2.2), P('cilindro', [0, 0, -10], undefined, 5),
  // Mars: past its south, where the mirrors are, round its night, and out with the Sun ahead.
  P('marte', rec([0.02, -0.55, 2.0], AMARTE, -6.6), 296.8), P('marte', rec([0.02, -0.55, 2.0], AMARTE, -3), 299.2), P('marte', rec([0.02, -0.55, 2.0], AMARTE, -1.2), 301), P('marte', pol(103, -17, 1.84), 303), P('marte', pol(140, -13, 1.68), 305), P('marte', pol(182, -2, 1.64), 307), P('marte', pol(226, 8, 1.76), 309), P('marte', pol(262, 9, 2.10), 310.6), P('marte', rec([-0.05, 0.42, -2.18], DEMARTE, 2.6), 311.9), P('marte', rec([-0.05, 0.42, -2.18], DEMARTE, 7)),
  // Home, on the way in: a bend round it.
  P('tierra', rec([-0.12, 0.42, -2.75], ATIERRA, -7), 313.4), P('tierra', rec([-0.12, 0.42, -2.75], ATIERRA, -2.4), 314.4), P('tierra', pol(-76, 11, 2.62), 315.3), P('tierra', pol(-50, 13, 2.62), 316), P('tierra', rec(pol(-34, 14, 2.85), DETIERRA, 2.4), 316.6), P('tierra', rec(pol(-34, 14, 2.85), DETIERRA, 7)),
  // Venus: into its shade, low by a city, and up.
  P('venus', rec(pol(36, 14, 2.0), AVENUS, -7), 318.4), P('venus', rec(pol(36, 14, 2.0), AVENUS, -2.6), 319.6), P('venus', pol(34, 14, 1.94), 320.8), P('venus', pol(62, 19, 1.44), 322.2), P('venus', pol(90, 25, 1.30), 323.8), P('venus', pol(118, 33, 1.42), 325.2), P('venus', pol(141, 41, 2.0), 326.6), P('venus', rec(pol(141, 41, 2.0), DEVENUS, 2.4)), P('venus', rec(pol(141, 41, 2.0), DEVENUS, 9)),
  // The whole of it from above, and down to Mercury.
  P('sistema', [-3.6, 2.6, -5.6], 329.6, 5), P('sistema', [-7.0, 5.6, -5.4], 331.8, 9.5), P('sistema', [-9.3, 7.4, -2.8], 334.2, 11.5), P('sistema', [-8.7, 6.4, 0.2], 336.4, 10), P('sistema', [-5.8, 3.4, 1.5], 338.4, 5.6),
  P('mercurio', rec(MERC, AMERC, -24)), P('mercurio', rec(MERC, AMERC, -7), 341), P('mercurio', rec(MERC, AMERC, -3), 342.8), P('mercurio', rec(MERC, AMERC, -1.2), 344.6), P('mercurio', MERC, 346.6), P('mercurio', rec(MERC, DEMERC, 1.1), 348.6), P('mercurio', rec(MERC, DEMERC, 2.4), 350.6), P('mercurio', rec(MERC, DEMERC, 5.5), 352.8),
  // The Sun: more than once round it. In through the first of its collectors, low over it, out as they close, round it all, and off by the tangent that leads to Jupiter.
  P('sol', pol(127, 5, 6.8), 356), P('sol', pol(108, 7, 3.9), 357.8), P('sol', pol(84, 7, 2.40), 359.6), P('sol', pol(56, 5, 1.56), 361.2, 0.62), P('sol', pol(26, 2, 1.28), 362.7, 0.48), P('sol', pol(-6, -1, 1.22), 364.2, 0.44), P('sol', pol(-40, -2, 1.22), 365.7, 0.44), P('sol', pol(-74, 0, 1.26), 367.2, 0.47), P('sol', pol(-107, 4, 1.42), 368.8, 0.56), P('sol', pol(-138, 8, 1.95), 370.6, 0.9), P('sol', pol(-168, 11, 3.0), 372.8), P('sol', pol(-198, 14, 4.4), 375.4),
  P('sol', pol(-232, 17, 5.6), 378.8), P('sol', pol(-270, 19, 5.9), 382.4), P('sol', pol(-308, 18, 5.0), 386), P('sol', pol(-346, 14, 4.3), 389.6), P('sol', pol(-386, 9, 4.5), 393.2), P('sol', pol(-430, 7, 6.0), 396.8), P('sol', pol(-474, 8, 8.4), 400.6), P('sol', pol(-516, 9, 10.6), 404.4), P('sol', pol(-555, 8, 12.4), 408), P('sol', pol(-586, 6, 13.6), 410.8), P('sol', rec(pol(-603, 5, 14.2), DESOL, 9), 412.6), P('sol', rec(pol(-603, 5, 14.2), DESOL, 34)),
  // Jupiter, close by.
  P('jupiter', rec(pol(-134, 7, 2.1), AJUP, -8), 414.6), P('jupiter', rec(pol(-134, 7, 2.1), AJUP, -3), 416), P('jupiter', pol(-133, 7, 2.08), 417.6), P('jupiter', rec(pol(-131, 6, 2.1), DEJUP, 2.8), 419), P('jupiter', rec(pol(-131, 6, 2.1), DEJUP, 8)),
  // Saturn: down to its rings, through them, into its shadow, and the Sun again on the other side.
  P('saturno', rec([0.86, 0.02, 1.92], ASAT, -8.5), 421.4), P('saturno', rec([0.86, 0.02, 1.92], ASAT, -4), 422.8), P('saturno', rec([0.86, 0.02, 1.92], ASAT, -1.5), 424.2), P('saturno', [1.02, 0.02, 1.84], 425.4, 1.0), P('saturno', [2.02, -0.30, 1.16], 426.8, 1.2), P('saturno', [2.72, -0.68, 0.14], 428.2), P('saturno', [3.05, -1.04, -1.05], 429.8), P('saturno', [3.10, -1.40, -2.4], 431.8), P('saturno', [3.35, -2.0, -4.6], 434.6), P('saturno', [4.2, -3.2, -8.8], 439),
];

/** What is worth seeing, from when to when, where it is, and how many degrees away from the way ahead the eyes may go for it. */
const VER: [de: number, a: number, m: K, p: V3, grados: number][] = [
  [220, 244, 'tierra', [0.2, 0.05, -0.2], 62], [246, 257, 'luna', [0, 0.55, 0], 52], [257, 262, 'luna', [-0.6, 0.98, -1.2], 20], [262, 277, 'cilindro', [0, 0, 1.5], 80], [279, 291, 'cilindro', [0, 0, -6], 14],
  [292, 311.4, 'marte', [0, 0, 0], 58], [312, 316.8, 'tierra', [0, 0, 0], 46], [317, 322.6, 'venus', [0, 0.1, 0], 62], [322.6, 329.4, 'venus', [0, 0, 0], 150], [329.4, 339.4, 'sol', [0, 0, 0], 150], [340.4, 346, 'mercurio', [0, 0, 0], 60], [346, 351.8, 'mercurio', [0, 0, 0], 150],
  [351.8, 360.6, 'sol', [0, 0, 0], 62], [359.6, 370.4, 'sol', [0, 0, 0], 34], [370, 410.4, 'sol', [0, 0, 0], 100], [412.4, 419.6, 'jupiter', [0, 0, 0], 105], [419.6, 427.4, 'saturno', [0, 0, 0], 56], [426.4, 446, 'saturno', [0, 0, 0], 125],
];
/** Where there is an up, and how much it pulls (0 … 1): away from a world so near that it is the ground, or the one of the plane they all go round in. */
const SUELOS: [de: number, a: number, m: K, radial: 0 | 1, fuerza: number][] = [
  [220, 244, 'tierra', 0, 0.5], [249, 260, 'luna', 1, 0.8], [299, 311, 'marte', 1, 0.25], [313, 317, 'tierra', 0, 0.2], [319.6, 326, 'venus', 1, 0.5], [327.6, 338, 'sol', 0, 0.5], [342, 352, 'mercurio', 1, 0.2], [356, 369.4, 'sol', 1, 0.8], [371, 410, 'sol', 0, 0.35], [414, 420, 'jupiter', 0, 0.4], [420.4, 446, 'saturno', 0, 0.45],
];
/** The most it turns, in degrees a beat. */
const TOPE = 21;
const LENTE: [number, number][] = [[230, 48], [237, 54], [243, 52], [250, 48], [257, 56], [263, 48], [274, 52], [279, 66], [289, 64], [295, 46], [302, 48], [311, 48], [320, 50], [328, 48], [342, 46], [357, 48], [361, 56], [367, 58], [374, 48], [384, 42], [392, 48], [403, 50], [412, 46], [420, 46], [425, 54], [432, 48], [440, 48]];
export const RUTA: [number, number] = [230, 439];
/** Whether the flight says where the camera is at beat P: 0 … 1. */
export const rutaEn = (b: number) => { const x = clamp((b - 229) / 8, 0, 1); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------------------------------------------------------- the way and its clock

/** Between two worlds, points at even steps of distance (each a bit over twice as far as the last), first from one and then from the other. */
const seguidos = PUNTOS.flatMap((a, i) => {
  const c = PUNTOS[i + 1]; if (!c) return [a]; const D = a.p.distanceTo(c.p), r: Punto[] = [a];
  const de: number[] = [], al: number[] = []; for (let x = Math.max(a.d, D * 0.004) * 2.2; x < D / 2; x *= 2.4) de.push(x); for (let x = Math.max(c.d, D * 0.004) * 2.2; x < D / 2; x *= 2.4) al.push(x);
  if (D < 4 * (a.d + c.d)) return r;
  for (const x of de) r.push({ p: a.p.clone().lerp(c.p, x / D), d: a.d + 0.75 * x }); for (const x of al.reverse()) r.push({ p: c.p.clone().lerp(a.p, x / D), d: c.d + 0.75 * x }); return r;
});
const curva = new THREE.CatmullRomCurve3(seguidos.map((x) => x.p), false, 'centripetal');
const NP = seguidos.length - 1, POR = 80, NS = NP * POR;
const lugares: THREE.Vector3[] = [], medida = new Float64Array(NS + 1);
for (let i = 0; i <= NS; i++) { lugares.push(curva.getPoint(i / NS)); if (i) { const j = Math.min(NP - 1, Math.floor((i - 0.5) / POR)), f = (i - 0.5) / POR - j, d = Math.exp(Math.log(seguidos[j].d) * (1 - f) + Math.log(seguidos[j + 1].d) * f); medida[i] = medida[i - 1] + lugares[i].distanceTo(lugares[i - 1]) / d; } }

/** Through every pair, never turning back and never faster than it must (Fritsch and Carlson). */
function suaveEntre(X: number[], Y: number[]) {
  const n = X.length, h = X.slice(1).map((x, i) => x - X[i]), s = Y.slice(1).map((y, i) => (y - Y[i]) / h[i]), m = [s[0]];
  for (let i = 1; i < n - 1; i++) { if (s[i - 1] * s[i] <= 0) m.push(0); else { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m.push((a + b) / (a / s[i - 1] + b / s[i])); } } m.push(s[n - 2]);
  return (x: number) => { x = clamp(x, X[0], X[n - 1]); let i = 0; while (i < n - 2 && x > X[i + 1]) i++; const t = (x - X[i]) / h[i], t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (3 * t2 - 2 * t3) * Y[i + 1] + (t3 - t2) * h[i] * m[i + 1]; };
}
const conHora = seguidos.map((x, i) => [x.b, medida[i * POR]] as const).filter((x): x is readonly [number, number] => x[0] !== undefined);
const crudo = suaveEntre(conHora.map((x) => x[0]), conHora.map((x) => x[1]));
const lente = suaveEntre(LENTE.map((x) => x[0]), LENTE.map((x) => x[1]));
/** The same, averaged over the beats round it: its pace has no corners. */
const PESO = Array.from({ length: 13 }, (_, i) => Math.exp(-0.5 * ((i - 6) / 2.6) ** 2)), PT = PESO.reduce((a, b) => a + b, 0);
const media = (f: (x: number) => number, b: number, ancho: number) => PESO.reduce((s, w, i) => s + w * f(b + ((i - 6) / 6) * ancho), 0) / PT;
const paso = (b: number) => media(crudo, b, 2.2);
/** The way again, at even steps of its own measure, and its corners worn away: each place, the mean of those round it. */
const DU = 0.02, NU = Math.ceil(medida[NS] / DU), camino: THREE.Vector3[] = [];
{ let j = 0; for (let i = 0; i <= NU; i++) { const u = (i / NU) * medida[NS]; while (j < NS - 1 && medida[j + 1] < u) j++; camino.push(lugares[j].clone().lerp(lugares[j + 1], clamp((u - medida[j]) / Math.max(medida[j + 1] - medida[j], 1e-12), 0, 1))); } }
for (let v = 0; v < 3; v++) { const W = 13, S = [new THREE.Vector3()]; for (const p of camino) S.push(S[S.length - 1].clone().add(p)); for (let i = 1; i < NU; i++) { const w = Math.min(W, i, NU - i); camino[i].copy(S[i + w + 1]).sub(S[i - w]).divideScalar(2 * w + 1); } }
function en(b: number) { const x = clamp((paso(b) / medida[NS]) * NU, 0, NU - 1e-6), i = Math.floor(x); return camino[i].clone().lerp(camino[i + 1], x - i); }

// ---------------------------------------------------------------- the ship: where it looks, and how it leans

const PASO = 0.1, B0 = RUTA[0], N = Math.round((RUTA[1] - B0) / PASO), RAD = Math.PI / 180;
/** Up and down again at the ends of something that is on from a to c. */
const dura = (b: number, a: number, c: number, m = 1.6) => { const s = (x: number) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }; return s((b - a) / m + 0.5) * s((c - b) / m + 0.5); };
/** As it is up to 0.7, and then slower and slower: never past 1. */
const hasta1 = (x: number) => (x < 0.7 ? x : 0.7 + 0.3 * Math.tanh((x - 0.7) / 0.3));
/** Looking along `dir` with its head `up`, for every tenth of a beat. */
const nave = (() => {
  const via: THREE.Vector3[] = [], dir: THREE.Vector3[] = [], up: THREE.Vector3[] = [], t = new THREE.Vector3(), eje = new THREE.Vector3(), suma = new THREE.Vector3(), q = new THREE.Quaternion();
  const alisa = (v: THREE.Vector3[], w: number, veces: number) => { for (let k = 0; k < veces; k++) { const o = v.map((x) => x.clone()); for (let i = 0; i <= N; i++) { v[i].set(0, 0, 0); for (let j = -w; j <= w; j++) v[i].add(o[clamp(i + j, 0, N)]); v[i].normalize(); } } };
  for (let i = 0; i <= N; i++) { const b = B0 + i * PASO; via.push(en(b + 0.12).sub(en(b - 0.12)).normalize()); }
  alisa(via, 4, 2);
  for (let i = 0; i <= N; i++) {
    const b = B0 + i * PASO, pos = en(b); suma.set(0, 0, 0);
    for (const [a, c, m, p, g] of VER) { const f = dura(b, a, c, 3); if (f <= 0) continue; t.copy(aMundo(MARCOS[m], p)).sub(pos).normalize(); const th = Math.acos(clamp(t.dot(via[i]), -1, 1)) / RAD; if (th < 0.05) continue; eje.copy(via[i]).cross(t).normalize(); const deja = g > 90 ? 1 : 1 - clamp((th - 105) / 55, 0, 1); suma.addScaledVector(eje, f * g * hasta1(th / g) * deja); }
    const L = suma.length(); dir.push(via[i].clone()); if (L > 0.01) dir[i].applyQuaternion(q.setFromAxisAngle(eje.copy(suma).divideScalar(L), Math.min(L, 150) * RAD));
  }
  alisa(dir, 6, 2);
  // It has weight: where it would turn too fast, it begins earlier and ends later, until it does not.
  for (let k = 0; k < 400; k++) { let mal = 0; const o = dir.map((x) => x.clone()); for (let i = 4; i < N - 4; i++) { const g = Math.max(o[i - 2].angleTo(o[i + 2]), o[i - 4].angleTo(o[i]), o[i].angleTo(o[i + 4])) / (4 * PASO) / RAD; if (g < TOPE) continue; mal++; dir[i].copy(o[i - 4]).add(o[i - 2]).add(o[i]).add(o[i + 2]).add(o[i + 4]).normalize(); } if (!mal) break; }
  alisa(dir, 4, 2);
  // Its head: carried along as it turns, and brought up little by little where there is an up.
  const u = new THREE.Vector3(0, 1, 0).applyMatrix3((MARCOS.tierra as Marco).m), giro = new THREE.Quaternion(), gira = new Array<number>(N + 1).fill(0);
  for (let i = 0; i <= N; i++) {
    const b = B0 + i * PASO; if (i) u.applyQuaternion(giro.setFromUnitVectors(dir[i - 1], dir[i])); u.addScaledVector(dir[i], -u.dot(dir[i])).normalize();
    for (const [a, c, m, rad, f] of SUELOS) { const k = dura(b, a, c, 3); if (k <= 0) continue; if (rad) t.copy(en(b)).sub(MARCOS[m].o).normalize(); else t.set(0, 1, 0).applyMatrix3((MARCOS[m] as Marco).m); t.addScaledVector(dir[i], -t.dot(dir[i])); const l = t.length(); if (l < 0.05) continue; t.divideScalar(l); const an = Math.atan2(eje.copy(u).cross(t).dot(dir[i]), u.dot(t)); gira[i] += clamp(an * f * k * Math.min(1, l * 1.6), -15 * RAD, 15 * RAD) * PASO; }
    u.applyAxisAngle(dir[i], gira[i]); up.push(u.clone());
  }
  // And it leans into the turn: as much as the way bends to one side.
  const lad = up.map((x, i) => { const a = via[Math.max(0, i - 3)], c = via[Math.min(N, i + 3)], g = c.clone().sub(a).divideScalar(6 * PASO); return Math.atan(1.7 * g.dot(eje.copy(dir[i]).cross(x))) * dura(B0 + i * PASO, 236, 426, 4); });
  for (let k = 0; k < 3; k++) { const o = lad.slice(); for (let i = 0; i <= N; i++) { let s = 0; for (let j = -7; j <= 7; j++) s += o[clamp(i + j, 0, N)]; lad[i] = s / 15; } }
  up.forEach((x, i) => x.applyAxisAngle(dir[i], clamp(lad[i], -0.6, 0.6)));
  return { via, dir, up };
})();
const enTabla = (v: THREE.Vector3[], b: number) => { const x = clamp((b - B0) / PASO, 0, N - 1e-6), i = Math.floor(x); return v[i].clone().lerp(v[i + 1], x - i).normalize(); };

/** The camera of the flight at beat P, in the space of the Sun; how fast it goes by what is near, and which way. */
export function volarRuta(b: number): Ojo & { fov: number; via: THREE.Vector3; y: number; l: number } {
  const pos = en(b), dir = enTabla(nave.dir, b), up = enTabla(nave.up, b), h = 0.25, prisa = (paso(b + h) - paso(b - h)) / (2 * h), corre = clamp((prisa - 0.5) / 4, 0, 1);
  // (The air it does not have: a breath of movement, always.)
  const lado = dir.clone().cross(up); dir.addScaledVector(lado, 0.0035 * Math.sin(b * 1.31) + 0.002 * Math.sin(b * 2.77)).addScaledVector(up, 0.003 * Math.sin(b * 1.07 + 1) + 0.0016 * Math.sin(b * 3.1)).normalize(); up.addScaledVector(lado, 0.008 * Math.sin(b * 0.83 + 2)).normalize();
  return { pos, mira: pos.clone().add(dir.clone().multiplyScalar(50)), up, fov: media(lente, b, 1.5) + 9 * corre, via: enTabla(nave.via, b), y: paso(b), l: 0.22 + 0.78 * clamp((prisa - 0.45) / 2.4, 0, 1) };
}
/** For the tests: how near the way comes to each world (its radii), and its pace. */
export const revisa = () => (Object.keys(MARCOS) as K[]).filter((k) => !['galaxia', 'nave', 'sistema', 'cilindro'].includes(k)).map((k) => { let d = 1e9, b0 = 0; for (let b = RUTA[0]; b < RUTA[1]; b += 0.1) { const x = en(b).distanceTo(MARCOS[k].o) / MARCOS[k].esc; if (x < d) { d = x; b0 = b; } } return [k, +d.toFixed(2), +b0.toFixed(1)]; });
export const prisas = () => { const o: [number, number][] = []; for (let b = RUTA[0] + 1; b < RUTA[1] - 1; b += 1) o.push([b, +((paso(b + 0.25) - paso(b - 0.25)) / 0.5).toFixed(2)]); return o; };
