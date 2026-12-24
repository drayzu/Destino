import * as THREE from 'three';
import { clamp, smoothstep as ss } from './engine/math';

/**
 * One place for the whole journey out: the Sun at the origin and every world round it, in the plane
 * y = 0, in units of the Earth's radius. Distances are squeezed (the real ones would leave nothing on
 * the screen but black), their order and the angles between them are kept.
 *
 * A stretch of the script stays in its own frame (`Marco`: where its origin is, how it is turned, how
 * big its unit is), so each scene is still written round its own world. What makes it one journey is
 * that the frames are places in here: the camera really goes from one to the next (`volar`), and what
 * was left behind is still there, smaller.
 */
export type V3 = [number, number, number];
export interface Marco { o: THREE.Vector3; m: THREE.Matrix3; esc: number }
export type Espacio = 'sol' | 'galaxia';

const v = (a: V3) => new THREE.Vector3(...a);
const base = (l: THREE.Vector3, y: THREE.Vector3) => { const a = l.clone().normalize(), b = y.clone().addScaledVector(a, -y.dot(a)).normalize(), c = a.clone().cross(b); return new THREE.Matrix3().set(a.x, b.x, c.x, a.y, b.y, c.y, a.z, b.z, c.z); };
/** The turn that takes the local direction `sol` to where the Sun is from `o`, with the local `arriba` as upright as it can be. */
const giro = (sol: V3, o: THREE.Vector3, arriba: V3 = [0, 1, 0], suArriba = new THREE.Vector3(0, 1, 0)) => base(o.clone().negate(), suArriba).multiply(base(v(sol), v(arriba)).transpose());
const marco = (o: THREE.Vector3, esc: number, sol: V3, arriba?: V3): Marco => ({ o, m: giro(sol, o, arriba), esc });
export const aMundo = (m: Marco, p: V3 | THREE.Vector3) => (Array.isArray(p) ? v(p) : p.clone()).multiplyScalar(m.esc).applyMatrix3(m.m).add(m.o);

/** Where the Sun is, seen from each one (in its own frame): the light every scene was drawn with. */
export const SOL_DE = {
  tierra: [0.80, 0.30, 0.50], luna: [0.62, 0.34, -0.42], cilindro: [0.35, 0.45, 0.82], marte: [0.9, 0.25, 0.45], venus: [0.80, 0.40, 0.10], mercurio: [-0.95, 0.10, -0.26], jupiter: [-0.62, 0.05, 0.70], saturno: [-0.80, 0.30, 0.52], sol: [1, 0, 0],
} satisfies Record<string, V3>;

const polar = (r: number, g: number, y = 0) => new THREE.Vector3(r * Math.cos((g * Math.PI) / 180), y, r * Math.sin((g * Math.PI) / 180));
const TIERRA = marco(polar(700, 0), 1, SOL_DE.tierra);
/** Where the Earth is seen from the quarry of the Moon: low, just over the horizon. */
const TIERRA_DE_LUNA: V3 = [-0.25, 0.20, -0.95];
const LUNA = (() => { const d = new THREE.Vector3(-0.38, -0.05, -0.92).normalize(), o = TIERRA.o.clone().addScaledVector(d, -16); return { o, m: giro(SOL_DE.luna, o, TIERRA_DE_LUNA, d), esc: 0.27 }; })();
// (The axis of the turning world lies in the plane of the planets, and its far end points at Mars.)
const CILINDRO = ((): Marco => { const m = giro(SOL_DE.cilindro, TIERRA.o, [-0.45, 0.35, 0].map((x) => -x) as V3); return { o: TIERRA.o.clone().sub(new THREE.Vector3(-0.62, 0.16, -0.78).normalize().multiplyScalar(11).applyMatrix3(m)), m, esc: 0.25 }; })();
const MARTE = (() => { const d = new THREE.Vector3(0, 0, -1).applyMatrix3(CILINDRO.m), o = CILINDRO.o, B = o.dot(d), t = -B + Math.sqrt(B * B - o.lengthSq() + 1e6); return marco(o.clone().addScaledVector(d, t), 0.53, SOL_DE.marte); })();
const VENUS = marco(polar(400, -96), 0.95, SOL_DE.venus);
const MERCURIO = marco(polar(150, 142), 0.6, SOL_DE.mercurio);
const JUPITER = marco(polar(2500, 41), 7, SOL_DE.jupiter);
const SATURNO = marco(polar(4300, 46), 6, SOL_DE.saturno);
const SOL: Marco = { o: new THREE.Vector3(), m: new THREE.Matrix3(), esc: 14 };
export const MARCOS = { tierra: TIERRA, luna: LUNA, cilindro: CILINDRO, marte: MARTE, venus: VENUS, mercurio: MERCURIO, jupiter: JUPITER, saturno: SATURNO, sol: SOL, galaxia: { o: new THREE.Vector3(), m: new THREE.Matrix3(), esc: 1 } as Marco, nave: { o: new THREE.Vector3(1.62, 0, 0.62), m: new THREE.Matrix3(), esc: 1e-4 } as Marco, sistema: { o: new THREE.Vector3(), m: new THREE.Matrix3(), esc: 100 } as Marco };

/** The sail: it leaves from behind Saturn, away from the Sun (which is on its +z), a little and then faster than anything we have made. */
const SALIDA = SATURNO.o.clone().normalize();
export const marcoVela = (P: number): Marco => { const o = SATURNO.o.clone().addScaledVector(SALIDA, 18 + 2.2 * Math.exp(0.95 * clamp(P - 430, 0, 13))).add(new THREE.Vector3(9, 5, 0)); return { o, m: giro([0, 0, 1], o), esc: 1.2 }; };

// ---------------------------------------------------------------- what is always there

/** A world of the Sun: which backdrop it is, how far out it reaches (radii), and the dot of light it is from afar. */
export interface Astro { nombre: keyof typeof MARCOS; borde: number; punto: V3; q: (P: number, t: number) => [number, number, number, number]; z?: (P: number) => number }
const S = { hecho: 0 };
/** How far each work has got, by beat: the ring, the quarry on the Moon, the turning worlds, the mirrors of Mars, the shade of Venus, the end of Mercury, the wall round the Sun, the routes. */
export const HECHO = { anillo: [232, 240], luna: [250, 258], cilindros: [262, 270], marte: [298, 306], venus: [319, 325.5], mercurio: [345, 354], muro: [356, 373], rutas: [246, 334] } as const;
export const hechoEn = (P: number, k: keyof typeof HECHO) => { S.hecho = clamp((P - HECHO[k][0]) / (HECHO[k][1] - HECHO[k][0]), 0, 1); return S.hecho; };
export const ASTROS: Astro[] = [
  { nombre: 'sol', borde: 3.2, punto: [1.6, 1.16, 0.74], q: (P) => [0.42 * hechoEn(P, 'muro'), 0.35, 1, 0] },
  { nombre: 'mercurio', borde: 1.1, punto: [0.9, 0.8, 0.7], q: (P) => [ss(341, 353, P), 0, 0, 0.5 + 0.004 * P] },
  { nombre: 'venus', borde: 1.15, punto: [1.0, 0.86, 0.62], q: (P) => [0, 0, 0, 0.3 + 0.03 * (P - 300)], z: (P) => ss(319, 326, P) },
  { nombre: 'tierra', borde: 1.12, punto: [0.45, 0.70, 1.0], q: (P) => [1, 0, 0.9, -1.9 - 0.012 * (P - 232)] },
  { nombre: 'luna', borde: 1.05, punto: [0.8, 0.8, 0.82], q: (P) => [hechoEn(P, 'luna'), 0, 0, 0.9] },
  { nombre: 'marte', borde: 1.08, punto: [1.0, 0.45, 0.24], q: (P) => [hechoEn(P, 'marte'), 0, 0, 0.6 + 0.012 * (P - 300)] },
  { nombre: 'jupiter', borde: 1.1, punto: [1.0, 0.82, 0.62], q: (P) => [0, 0, 0, 0.02 * P] },
  { nombre: 'saturno', borde: 2.6, punto: [1.0, 0.88, 0.64], q: (P) => [0, 0, 0, 0.01 * P] },
];

// ---------------------------------------------------------------- a flight

export interface Ojo { pos: THREE.Vector3; mira: THREE.Vector3; up: THREE.Vector3 }
/** A world passed on the way: which, how far from it (its radii, in its own frame), and between which moments of the flight it is looked at. */
export interface Escala { por: keyof typeof MARCOS; a: V3 }
export interface Vuelo {
  dura: number;
  /** Where the eyes go: [moment 0 … 1, at what]. 'de': where we come from; 'a': where we are going. */
  ojos?: [number, 'de' | 'a' | keyof typeof MARCOS][];
  escalas?: Escala[];
  /** How far the way bends (share of its length), and to which side. */
  arco?: V3;
}

/** How far along a leg of length D at x (0 … 1), when what is near at each end is d0 and d1 away: slow by a world, fast between two. */
function tramo(D: number, d0: number, d1: number, x: number) {
  // s = d0·sinh(k·y) from one end, D − d1·sinh(…) from the other, met where both go at the same speed.
  let a = 0, b = 60;
  // (total length of the exponent K so that both halves meet at the middle of the way)
  const f = (K: number) => { const m = 0.5 * (K + Math.log(d1 / d0)); return d0 * Math.sinh(m) + d1 * Math.sinh(K - m) - D; };
  a = Math.abs(Math.log(d1 / d0)); if (f(a) > 0) { a = 0; b = a + 60; }
  for (let i = 0; i < 48; i++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; }
  const K = (a + b) / 2, m = clamp(0.5 * (K + Math.log(d1 / d0)), 0, K);
  return { K, s: (y: number) => (y < m ? d0 * Math.sinh(y) : D - d1 * Math.sinh(K - y)) / D, x };
}

const E = new THREE.Matrix4();
const giroHacia = (pos: THREE.Vector3, mira: THREE.Vector3, up: THREE.Vector3) => new THREE.Quaternion().setFromRotationMatrix(E.lookAt(pos, mira, up));

/** Where the camera is and how it is turned at moment `k` (0 … 1, already eased) of a flight between two eyes. `de`, `a`: what each one is next to. */
export function volar(vu: Vuelo, A: Ojo, B: Ojo, de: Marco, a: Marco, k: number) {
  const N: { p: THREE.Vector3; d: number }[] = [
    { p: A.pos, d: Math.max(A.pos.distanceTo(de.o) - de.esc * 0.6, de.esc * 0.4) },
    ...(vu.escalas ?? []).map((e) => { const m = MARCOS[e.por]; return { p: aMundo(m, e.a), d: v(e.a).length() * m.esc * 0.22 }; }),
    { p: B.pos, d: Math.max(B.pos.distanceTo(a.o) - a.esc * 0.6, a.esc * 0.4) },
  ];
  const L = N.slice(1).map((n, i) => tramo(n.p.distanceTo(N[i].p), N[i].d, n.d, 0)), total = L.reduce((s, x) => s + x.K, 0);
  const en = (u: number) => { let y = clamp(u, 0, 1) * total, i = 0; while (i < L.length - 1 && y > L[i].K) { y -= L[i].K; i++; } return N[i].p.clone().lerp(N[i + 1].p, clamp(L[i].s(y), 0, 1)); };
  // (A corner at a world passed by becomes a curve.)
  let pos: THREE.Vector3;
  if (N.length > 2) { pos = new THREE.Vector3(); const w = 0.05 * Math.min(1, k / 0.05, (1 - k) / 0.05); let s = 0; for (let j = -4; j <= 4; j++) { const g = 1 - Math.abs(j) / 5; pos.addScaledVector(en(k + (w * j) / 4), g); s += g; } pos.divideScalar(s); } else pos = en(k);
  if (vu.arco) { const D = A.pos.distanceTo(B.pos), d = pos.distanceTo(A.pos) / D; pos.addScaledVector(v(vu.arco), D * 4 * d * Math.max(0, 1 - d)); }
  // (Never through a world, nor so close that it is only a wall: the way goes round it.)
  const lado = ss(0, 0.12, k) * (1 - ss(0.88, 1, k));
  if (lado > 0) for (const n of ['tierra', 'luna', 'marte', 'venus', 'mercurio', 'jupiter', 'saturno'] as const) {
    const m = MARCOS[n], x = pos.clone().sub(m.o), d = x.length(), r = lado * Math.min(2.5 * m.esc, 0.8 * A.pos.distanceTo(m.o), 0.8 * B.pos.distanceTo(m.o)); if (d < 3 * r) pos.copy(m.o).addScaledVector(x, (d ** 6 + r ** 6) ** (1 / 6) / Math.max(d, 1e-6));
  }
  const up = A.up.clone().lerp(B.up, k).normalize();
  const donde = (q: string) => (q === 'de' ? A.mira : q === 'a' ? B.mira : MARCOS[q as keyof typeof MARCOS].o);
  const O = vu.ojos ?? [[0.12, 'de'], [0.52, 'a']];
  let i = 0; while (i < O.length - 1 && k > O[i + 1][0]) i++;
  const q = giroHacia(pos, donde(O[i][1]), up);
  if (i < O.length - 1 && k > O[i][0]) q.slerp(giroHacia(pos, donde(O[i + 1][1]), up), ss(O[i][0], O[i + 1][0], k));
  // (What goes by on the way: which way we are moving, how far along we feel we are, and how fast.)
  const h = 0.004, via = en(k + h).sub(en(k - h)).normalize();
  return { pos, q, via, y: k * total, l: Math.sin(Math.PI * clamp(k, 0, 1)) ** 0.7 };
}
