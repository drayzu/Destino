import * as THREE from 'three';
import { clamp, smoothstep as ss } from './engine/math';
import type { Forma, Paso } from './motor/enjambre';
import type { Cielo, Luz } from './motor/luces';
import type { Puesta } from './motor/telon';
import { figura, type Pose } from './figura';
import { MARCOS, marcoVela, type Espacio, type Marco, type Vuelo } from './mundo';
import * as F from './formas/formas';

/**
 * The journey: which form the swarm is at each beat, what stands behind it, and from where it is
 * seen. A stretch begins when the swarm starts to leave the form before it; its own beats (`b`) count
 * from there. Everything is a function of the beat, but the nine neurons the visitor lit (src/figura.ts).
 */

export type V3 = [number, number, number];
/** beat, camera, what it looks at, lens (degrees), how open the lens is (blur out of focus). */
type Clave = [b: number, cam: V3, mira: V3, fov: number, ap: number];
export interface Vista { pos: THREE.Vector3; mira: THREE.Vector3; fov: number; ap: number; up: THREE.Vector3 }

export interface Tramo {
  id: string;
  /** Its own frame, if it is a place in a bigger one (src/mundo.ts), and which; and how the camera gets here from the last. */
  marco?: (P: number) => Marco;
  espacio?: Espacio;
  vuelo?: Vuelo;
  /** Whether the Sun and its worlds are drawn. */
  astros?: boolean;
  forma: Forma;
  desde: number;
  paso: Paso;
  via: Clave[];
  q?: (b: number, t: number) => [number, number, number, number];
  gana?: number;
  cielo: Cielo;
  /** What stands behind: its name and how it is at beat b. Drawn in this order. */
  telones?: (b: number, t: number) => [nombre: string, p: Puesta][];
  luces?: (b: number, t: number) => Luz[];
  /** You: where and how strong; hidden if absent. */
  tu?: (b: number, t: number) => [number, number, number, number];
  /** Your thought. */
  fig?: (b: number, t: number) => Pose;
  /** Bloom: strength, radius, threshold; exposure. */
  film?: [number, number, number, number];
}

export const FIN = 787;

const r = (a: number, b: number, x: number) => clamp((x - a) / (b - a), 0, 1);
/** Up at a…b, down at c…d. */
const entre = (a: number, b: number, c: number, d: number, x: number) => ss(a, b, x) * (1 - ss(c, d, x));
const pulso = (t: number, k = 1.35) => 0.92 + 0.16 * Math.sin(t * k);
const mez = (a: number, b: number, k: number) => a + (b - a) * k;
/** Through values by beat, smoothly. */
const curva = (x: number, ...p: [number, number][]) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x < p[i][0]) return mez(p[i - 1][1], p[i][1], ss(p[i - 1][0], p[i][0], x)); return p[p.length - 1][1]; };

const NEGRO: Cielo = { arriba: [0.0008, 0.0012, 0.0020], abajo: [0.0008, 0.0010, 0.0016], nube: 0.3, estrellas: 0 };
const NADA: Cielo = { arriba: [0, 0, 0], abajo: [0, 0, 0], nube: 0, estrellas: 0 };
/** The sky between the planets: the Milky Way is in it. */
const VIA: Cielo = { arriba: [0.0014, 0.0020, 0.0046], abajo: [0.0014, 0.0014, 0.0028], nube: 0.8, estrellas: 0.5, via: 1 };
const NOCHE: Cielo = { arriba: [0.0016, 0.0022, 0.0052], abajo: [0.0014, 0.0016, 0.0032], nube: 0.8, estrellas: 0.55 };
const HONDO: Cielo = { arriba: [0.0022, 0.0030, 0.0085], abajo: [0.0028, 0.0018, 0.0050], nube: 1, estrellas: 0.12 };

// ---------------------------------------------------------------- the moments that depend on the visitor

/** At which beats each of your nine neurons lights; and the nine of whoever thinks for the first time. */
export const ENCIENDE = Array.from({ length: 9 }, (_, i) => 10.5 + i * 1.45);
export const ENCIENDE2 = Array.from({ length: 9 }, (_, i) => 744.5 + i * 1.05);
/** The thoughts left: when each of the last ones flashes. Slower and slower. */
export const ULTIMOS = [681, 682.5, 684.3, 686.5, 689.2, 692.4, 696.2];
/** How bright the last thought is at beat P. */
export const destello = (P: number) => { let v = 0; for (const d of ULTIMOS) if (P >= d - 0.12) v = Math.max(v, ss(d - 0.12, d + 0.04, P) * Math.exp(-(P - d) * 1.9)); return v; };

const TIERRA_W = (b: number, w0: number) => w0 - 0.012 * b;
const O: V3 = [0, 0, 0];
const YO: V3 = [1.62, 0, 0.62];

export const TRAMOS: Tramo[] = [
  // ================================================================ a thought
  { id: 'punto', gana: 1, forma: F.motas, desde: 0, paso: { dura: 0 }, via: [[0, [0, 0, 6.6], O, 38, 0.001], [5, [0, 0, 6.0], O, 38, 0.002]], q: () => [0.5, 0, 0, 0], tu: (_, t) => [0, 0, 0, 1.2 * pulso(t)], cielo: NEGRO },
  {
    id: 'pensamiento', gana: 0.4, forma: F.neuronas, desde: 3.4, paso: { dura: 7, reparto: 1.4, barre: 1.2, grano: 0.4, brasa: 0.2, orden: 'centro' },
    via: [[0, [0, 0, 6.0], O, 38, 0.002], [6, [0.5, 0.2, 4.4], [0, 0, -0.5], 46, 0.010], [13, [-0.5, 0.05, 4.1], [0, 0, -0.6], 48, 0.012], [20, [0.4, -0.1, 4.2], [0, 0, -0.6], 47, 0.012], [25, [0.2, 0.2, 5.2], [0, 0, -0.5], 46, 0.008], [31, [0, 0.1, 7.6], O, 44, 0.004], [35, [0, 0, 8.4], O, 42, 0.002]],
    q: (b) => [mez(1, 0.5, r(8, 21, b)), curva(b, [0, 11], [23.4, 11], [30.6, 0.0]), 0, 1],
    tu: (b, t) => [0, 0, 0, pulso(t) * (1 - r(2, 6, b)) + 0.0],
    fig: (b, t) => { const k = ss(27.5, 32.5, b), c = figura.centro; return { p: [c.x * (1 - k), c.y * (1 - k), c.z * (1 - k)], r: figura.radio * mez(1, 0.10, k), a: 1.1 * pulso(t) }; },
    cielo: { arriba: [0.0050, 0.0016, 0.0050], abajo: [0.0034, 0.0014, 0.0016], nube: 1, estrellas: 0 }, film: [0.60, 0.64, 0.16, 1.12],
  },
  // ================================================================ our voice, the galaxy
  {
    id: 'radio', gana: 1.6, forma: F.radio, desde: 36.2, paso: { dura: 4, reparto: 0.9, barre: 0.5, grano: 0.5, brasa: 0.3, orden: 'centro' },
    via: [[0, [0, 0, 8.0], O, 42, 0.002], [4, [0.6, 0.5, 5.0], O, 46, 0.003], [9, [2.2, 1.5, 6.6], O, 50, 0.002], [13, [3.6, 3.4, 13.0], O, 48, 0]],
    q: (b) => [0.1 + 0.62 * b + 0.030 * b * b, r(1, 5, b), 1, 0], fig: (b, t) => ({ p: O, r: 0.62 * mez(1, 0.30, r(4, 12, b)), a: 1.0 * pulso(t), giro: b * 0.05 }),
    cielo: NOCHE, film: [0.46, 0.62, 0.20, 1.12],
  },
  {
    id: 'galaxia', gana: 0.22, forma: F.galaxia, desde: 48.4, paso: { dura: 4.5, reparto: 1.1, barre: 0.6, grano: 0.5, brasa: 0.2, orden: 'centro' },
    via: [[0, [1.70, 0.20, 1.20], YO, 48, 0.002], [4, [2.0, 0.42, 1.8], [1.3, 0, 0.3], 50, 0.002], [8, [1.8, 1.4, 4.2], [0.3, 0, 0], 48, 0], [14, [-0.2, 3.4, 5.2], [0, -0.2, 0], 44, 0], [20, [-2.0, 2.3, 4.6], [0, -0.1, 0], 44, 0], [24, [-1.7, 0.9, 3.2], [0, 0, 0], 48, 0], [27, [-1.1, 0.22, 1.9], [0.3, 0, -0.4], 54, 0.001]],
    q: () => [0, 0, 1, 0], telones: (b) => [['gas', { q: [0, 0, 0.30, 0], alfa: r(0.5, 4, b) }]],
    fig: (b, t) => ({ p: YO, r: 0.10 * mez(1, 0.12, r(1, 7, b)) + 0.004, a: pulso(t) * (1 - r(18, 24, b)) }), cielo: { ...NOCHE, estrellas: 0.25 }, film: [0.34, 0.60, 0.30, 1.12],
  },
  {
    id: 'mundos', gana: 0.7, forma: F.mundos, desde: 73, paso: { dura: 4.5, reparto: 1.0, barre: 0.05, grano: 0.4, brasa: 0.2, orden: 'centro', polvo: 3.2 },
    via: [[0, [0.6, 0.6, 3.5], [0, 0, -4], 52, 0.003], [5, [1.2, 0.8, -2.0], [0.4, 0.2, -10], 54, 0.005], [9, [0.1, 0.25, -8.0], [1.0, 0, -13], 52, 0.003], [13.4, [0.2, 0.18, -9.75], [0.98, -0.08, -11.2], 50, 0.001], [16, [0.6, 0.12, -10.45], [1.0, -0.1, -11.2], 50, 0]],
    q: () => [1, 0, 0, 0], telones: (b) => [['ajeno', { q: [0, 0, 0.75, 1.1 + 0.02 * b], z: [0.75, 0.40, 0.10, 1], alfa: r(0.6, 3, b), o: [1.02, -0.10, -11.2], esc: 0.52 }]], cielo: { ...NOCHE, nube: 1.2 }, film: [0.60, 0.62, 0.16, 1.1],
  },
  {
    id: 'mar', gana: 0.9, forma: F.bruma, desde: 86, paso: { dura: 4, reparto: 1.0, barre: 0.1, grano: 0.3, brasa: 0.1, polvo: 5 },
    via: [[0, [0.6, 1.8, 8.0], [0, 0.8, 0], 50, 0.002], [5, [0.2, 0.72, 4.6], [0, 0.72, 0], 46, 0.004], [8, [0, 0.62, 3.9], [0, 0.55, 0], 46, 0.004], [13, [-0.2, 1.3, 5.8], [0, 0.5, -1], 48, 0.002]],
    q: (b) => [b < 7.6 ? 0.95 + 0.03 * Math.sin(b * 2) - 1.0 * r(6.4, 7.6, b) ** 2 : -1, Math.max(0, b - 7.6), 0, 0],
    telones: (b) => [['mar', { q: [Math.max(0, b - 7.6) * 1.5, 0, 1, 1], alfa: r(0.5, 4, b) }]], cielo: NOCHE, film: [0.40, 0.58, 0.26, 1.14],
  },
  {
    id: 'silencio', gana: 0.22, forma: F.galaxia, desde: 100, paso: { dura: 4, reparto: 1.1, barre: 0.2, grano: 0.4, brasa: 0.1, polvo: 1.2 },
    via: [[0, [0.8, 2.4, 5.4], O, 46, 0], [6, [1.4, 2.6, 4.4], [0.2, -0.1, 0], 46, 0], [11, [0.2, 3.2, 4.9], [0, -0.1, 0], 46, 0], [18, [-0.9, 2.2, 5.0], O, 44, 0]],
    // What there should be: all of it full of someone. And then, that there is not.
    q: (b) => [b < 10.6 ? 0.02 + 5.2 * r(2.6, 9.6, b) ** 1.5 : 5.2 * (1 - ss(10.6, 12.4, b)), 0, mez(1, 0.42, ss(10.6, 13, b)), 1], telones: (b) => [['gas', { q: [b < 10.6 ? 0.02 + 5.2 * r(2.6, 9.6, b) ** 1.5 : 5.2 * (1 - ss(10.6, 12.4, b)), 0, 0.30 * mez(1, 0.35, ss(10.6, 13, b)), 1], alfa: r(0.5, 4, b) }]],
    cielo: { ...NOCHE, estrellas: 0.2 }, film: [0.36, 0.60, 0.28, 1.12],
  },
  {
    id: 'estrella', gana: 0.4, forma: F.obra, desde: 117.6, paso: { dura: 3.6, reparto: 0.8, barre: 0.15, grano: 0.4, brasa: 0.1, orden: 'borde', polvo: 1 },
    via: [[0, [-1.2, 1.6, 9.0], O, 44, 0], [4, [-0.8, 0.3, 3.6], [0.4, 0, 0], 46, 0], [9, [-1.2, 0.2, 2.2], [0.9, 0.1, 0], 48, 0], [11, [-1.0, 0.5, 2.5], [1.2, 0.3, 0], 46, 0]],
    q: () => [0.10, 0, 0, 0], telones: (b) => [['sol', { q: [0, 0, 1, 0], z: [0, 1, 0, 0], alfa: r(0, 3, b) }]], cielo: { ...NOCHE, estrellas: 0.2 }, film: [0.44, 0.66, 0.35, 1.05],
  },
  // ================================================================ I · where thinking comes from
  {
    id: 'celula', gana: 0.045, forma: F.celula, desde: 127, paso: { dura: 4, reparto: 1.0, barre: 1.2, grano: 0.4, brasa: 0.2, orden: 'centro' },
    via: [[0, [0.4, 0.2, 5.0], O, 44, 0.004], [5, [0.9, 0.35, 3.0], [-0.1, 0, 0], 44, 0.010], [10, [0.1, 0.15, 2.4], [0, 0.05, 0], 46, 0.012], [14, [-0.8, 0.2, 3.0], [0, 0.1, 0], 46, 0.008]],
    q: (b) => [r(4.4, 11, b), 0.55, 0, 0], telones: (b) => [['agua', { q: [0.55, 0.9, 0, 0], alfa: r(0, 3, b) }]], cielo: NEGRO, film: [0.50, 0.62, 0.22, 1.1],
  },
  {
    id: 'medusa', gana: 0.03, forma: F.medusa, desde: 140, paso: { dura: 4.5, reparto: 1.0, barre: 0.9, grano: 0.5, brasa: 0.2 },
    via: [[0, [-0.6, 0.0, 3.4], [0, 0.2, 0], 46, 0.006], [5, [0.9, -0.55, 2.35], [0, 0.30, 0], 48, 0.008], [10, [1.5, 0.15, 2.0], [0, 0.32, 0], 48, 0.008], [14, [0.6, 0.9, 2.6], [0, 0.25, 0], 46, 0.006]],
    q: (b) => [b < 9 ? r(5, 8.6, b) : r(9.4, 13, b), r(1, 5, b), 0, 0], telones: () => [['agua', { q: [0.85, 0.85, 0, 0], alfa: 1 }]], cielo: NEGRO, film: [0.54, 0.62, 0.2, 1.1],
  },
  {
    id: 'cerebro', gana: 0.07, forma: F.cerebro, desde: 153, paso: { dura: 4.5, reparto: 1.0, barre: 0.7, grano: 0.6, brasa: 0.2 },
    via: [[0, [0.5, 0.8, 2.6], [0, 0.1, 0], 46, 0.006], [5, [2.1, 0.7, 1.2], [0, 0, 0], 44, 0.008], [9.5, [2.0, 0.6, -0.7], [0, 0, 0], 44, 0.008], [13, [1.2, 1.2, 2.2], O, 42, 0.004]],
    q: (b) => [r(3, 7, b), 0, 0, 0], fig: (b, t) => ({ p: [0.12, 0.10, 0.05], r: 0.42, a: r(4, 7, b) * pulso(t), giro: 1.1 }), cielo: { arriba: [0.0055, 0.0022, 0.0042], abajo: [0.0026, 0.0012, 0.0020], nube: 0.7, estrellas: 0 }, film: [0.56, 0.62, 0.18, 1.1],
  },
  // ================================================================ II · us, today
  {
    id: 'ciudades', gana: 0.8, forma: F.hilos, desde: 166, paso: { dura: 4.5, reparto: 0.9, barre: 0.15, grano: 1.0, brasa: 0.3, polvo: 0.35 },
    via: [[0, [0.5, 0.7, 2.5], O, 44, 0], [5, [0.7, 0.75, 1.75], [0.05, 0.25, 0.3], 44, 0], [10, [0.15, 0.95, 1.30], [-0.05, 0.42, 0.55], 46, 0], [15, [-0.75, 0.75, 1.55], [0.05, 0.36, 0.30], 46, 0], [20, [-0.9, 0.5, 1.9], [0, 0.15, 0.1], 46, 0]],
    q: (b) => [0.9 * r(8, 12, b), r(9, 11, b), 0, TIERRA_W(b, -2.05)], telones: (b) => [['tierra', { q: [1, 0, 0.55, TIERRA_W(b, -2.05)], z: [-0.55, 0.25, -0.95, 0], alfa: r(1.4, 4.4, b) }]], cielo: NOCHE, film: [0.55, 0.64, 0.2, 1.12],
  },
  {
    id: 'maquinas', gana: 0.8, forma: F.motas, desde: 185, paso: { dura: 3, reparto: 0.8, barre: 0.1, grano: 0.8, brasa: 0.1, polvo: 0.6 },
    via: [[0, [0.0, 1.0, 3.4], [0, 1.0, -4], 52, 0.002], [4, [-0.25, 1.15, 0.4], [0.1, 0.95, -6], 56, 0.002], [9, [0.30, 0.70, -5.2], [-0.2, 0.95, -12], 58, 0.002], [13, [0.0, 1.0, -11], [0, 1.0, -20], 54, 0.002]],
    q: () => [0.7, 0, 0, 0], telones: (b) => [['granja', { q: [r(1, 6, b), -4 + 3.0 * b, 0, 0], alfa: r(0, 2.6, b) }]], fig: (b, t) => ({ p: [0, 1.05, -3.6 - 1.15 * b], r: 0.42, a: 0.9 * r(5, 7, b) * pulso(t, 3), giro: 0.2 * b }), cielo: NADA, film: [0.55, 0.62, 0.2, 1.1],
  },
  {
    id: 'calor', marco: () => MARCOS.tierra, espacio: 'sol', gana: 0.8, forma: F.hilos, desde: 198, paso: { dura: 3.6, reparto: 0.9, barre: 0.1, grano: 0.8, brasa: 0.1, polvo: 0.6 },
    via: [[0, [0.0, 0.7, 2.7], O, 46, 0], [4, [0.35, 0.85, 1.75], [0.02, 0.30, 0.30], 46, 0], [10, [-0.4, 0.9, 1.65], [-0.02, 0.32, 0.30], 46, 0], [17, [-0.8, 0.62, 2.0], [0, 0.12, 0.1], 46, 0], [23, [0.0, 0.42, 1.80], [0.0, 0.22, 0.2], 48, 0], [29, [0.4, 0.3, 1.58], [0, 0.26, 0.2], 50, 0], [33, [0.7, 0.4, 2.5], O, 48, 0], [38, [1.2, 0.5, 3.5], O, 48, 0]],
    q: (b) => [0.9 * r(6, 11, b) * (1 - r(17, 21, b)), 0, ss(17, 25, b) * (1 - ss(30, 36, b)), TIERRA_W(b, -1.55)], telones: (b) => [['tierra', { q: [curva(b, [2.5, 0.0], [11, 1]), curva(b, [16, 0], [26, 1], [29.5, 1], [32, 0.62], [36, 0.0]), 0.45, TIERRA_W(b, -1.55)], z: [mez(-0.6, 0.7, r(24, 34, b)), 0.25, mez(-0.9, 0.5, r(24, 34, b)), 0], alfa: r(2.9, 4.6, b) }]], cielo: NOCHE, film: [0.55, 0.64, 0.2, 1.12],
  },
  {
    id: 'anillo', gana: 0.45, marco: () => MARCOS.tierra, espacio: 'sol', astros: true, forma: F.anillo, desde: 232, paso: { dura: 4, reparto: 1.0, barre: 0.08, grano: 0.7, brasa: 0.2, polvo: 0.5 },
    via: [[0, [0.8, 0.5, 2.7], O, 48, 0], [4, [1.62, 0.02, 1.15], [0.85, 0.25, -0.5], 54, 0.001], [8.5, [1.545, 0.33, 0.56], [0.9, 0.42, -1.2], 58, 0.002], [11.5, [1.75, 0.60, 0.30], [0.35, 0.05, -1.0], 56, 0.002], [15, [2.3, 1.35, 2.3], O, 48, 0]],
    q: (b) => [ss(0.6, 7.5, b), r(3, 8, b), 0, TIERRA_W(b, -1.9)], telones: (b) => [['tierra', { q: [1, 0, 0.9, TIERRA_W(b, -1.9)], z: [0.80, 0.30, 0.50, 0], alfa: 1 }]], cielo: { ...VIA, estrellas: 0.4 }, film: [0.48, 0.62, 0.26, 1.06],
  },
  // ================================================================ III · the solar system at work: one flight
  {
    id: 'luna', gana: 0.3, marco: () => MARCOS.luna, espacio: 'sol', astros: true, forma: F.luna, desde: 246, paso: { dura: 6.4, reparto: 0.9, barre: 0.06, grano: 0.7, brasa: 0.1, polvo: 0.3 },
    vuelo: { dura: 6.4, ojos: [[0.10, 'de'], [0.62, 'a']], arco: [0, 0.05, 0] },
    via: [[4, [1.0, 1.9, 3.0], [0, 0.2, 0], 46, 0], [6.8, [0.55, 1.45, 1.7], [0, 0.62, 0], 48, 0], [10, [0.24, 1.17, 0.72], [-0.06, 0.96, -0.30], 50, 0], [14, [0.10, 1.105, 0.36], [-0.14, 1.055, -0.70], 46, 0], [17.4, [0.02, 1.16, 0.26], [-0.22, 1.17, -0.80], 42, 0]],
    q: (b) => [r(5, 11, b), 0, 0, 0], cielo: { ...VIA, estrellas: 0.4 }, film: [0.44, 0.62, 0.30, 1.10],
  },
  {
    id: 'cilindro', gana: 0.2, marco: () => MARCOS.cilindro, espacio: 'sol', astros: true, forma: F.cilindro, desde: 260.4, paso: { dura: 6, reparto: 0.9, barre: 0.15, grano: 0.4, brasa: 0.2, polvo: 0.8 },
    vuelo: { dura: 6, ojos: [[0.04, 'de'], [0.58, 'a']] },
    via: [[4, [5.6, 2.9, 12.0], [0, 0, 1], 48, 0], [6.4, [3.7, 1.8, 9.2], [0, -0.1, 1.2], 50, 0], [9.6, [1.2, 0.8, 8.4], [0, 0, 1], 48, 0], [12.4, [0.10, 0.05, 6.0], [0, 0, 0], 52, 0], [14.6, [0, 0, 4.72], [0, 0, 0], 60, 0]],
    q: (b, t) => [t * 0.05, ss(2.5, 9, b), 1, 0], telones: (b, t) => [['interior', { q: [0.02, 0.85, t * 0.035, 0], alfa: r(0, 1, b), frente: true }]],
    cielo: { ...VIA, estrellas: 0.5 }, film: [0.36, 0.62, 0.42, 1.06],
  },
  {
    id: 'interior', gana: 0.5, marco: () => MARCOS.cilindro, espacio: 'sol', astros: true, forma: F.motas, desde: 277.6, paso: { dura: 1.8, reparto: 0.4, barre: 0.2, grano: 0.8, brasa: 0.1 },
    via: [[0, [0, 0, 4.5], [0, 0, 0], 62, 0], [3.6, [0.05, -0.34, 2.9], [0.02, -0.16, -2.0], 64, 0], [8, [-0.10, -0.52, 0.6], [0.05, -0.20, -3.4], 66, 0], [12, [0.12, -0.40, -1.6], [-0.04, 0.0, -4.8], 62, 0], [14.6, [0.02, -0.08, -3.6], [0, 0, -6], 58, 0], [17, [0, 0, -5.0], [0, 0, -9], 56, 0]],
    q: () => [0, 0, 0, 0], telones: (b, t) => [['interior', { q: [curva(b, [4.5, 0.02], [10.5, 1.0]), 0.85 - 0.6 * r(6, 11, b), t * 0.035, 0], alfa: 1, frente: true }]],
    // (In by one mouth, out by the other: beyond it is Mars.)
    cielo: { ...VIA, estrellas: 0.5 }, film: [0.36, 0.62, 0.45, 1.02],
  },
  {
    id: 'marte', gana: 0.25, marco: () => MARCOS.marte, espacio: 'sol', astros: true, forma: F.espejos, desde: 294, paso: { dura: 7.4, reparto: 0.8, barre: 0.08, grano: 0.6, brasa: 0.2, polvo: 0.8 },
    vuelo: { dura: 7.4, ojos: [[0, 'a']] },
    via: [[5, [0.2, 0.0, 3.6], [0, -0.05, 0], 42, 0], [8, [0.6, -0.55, 2.15], [0.20, -0.42, 0.2], 48, 0.001], [11.6, [0.35, -0.95, 1.72], [0.34, -0.60, 0.1], 52, 0.0003], [15, [-0.35, 0.05, 1.42], [-0.1, 0.05, 0.6], 50, 0.0003], [17, [-0.6, 0.35, 2.0], O, 46, 0]],
    q: (b) => [ss(5, 11, b), r(9.5, 14, b), 0, 0], cielo: { ...VIA, estrellas: 0.45 }, film: [0.46, 0.62, 0.28, 1.08],
  },
  {
    id: 'venus', gana: 0.1, marco: () => MARCOS.venus, espacio: 'sol', astros: true, forma: F.flotantes, desde: 310, paso: { dura: 8.4, reparto: 0.8, barre: 0.08, grano: 0.6, brasa: 0.2, polvo: 0.5 },
    // (Home, on the way in: seen from outside, with everything we put round it.)
    vuelo: { dura: 8.4, escalas: [{ por: 'tierra', a: [2.6, 1.15, 2.7] }], ojos: [[0.02, 'de'], [0.34, 'tierra'], [0.56, 'tierra'], [0.86, 'a']] },
    via: [[6, [-0.4, 0.5, 3.0], O, 46, 0], [8.8, [0.28, 0.48, 1.46], [0.1, 0.24, 0.55], 48, 0], [12, [0.29, 0.415, 1.115], [0.150, 0.352, 0.94], 50, 0.0004], [14, [0.27, 0.42, 1.15], [0.14, 0.345, 0.94], 50, 0.0004], [15.4, [0.36, 0.50, 1.36], [0.10, 0.28, 0.75], 50, 0.0002], [17, [0.62, 0.68, 1.95], [0.05, 0.1, 0.2], 48, 0]],
    q: (b) => [r(6, 10.5, b), ss(9, 15.5, b), 0, 0], cielo: { ...VIA, estrellas: 0.35 }, film: [0.46, 0.62, 0.28, 1.06],
  },
  {
    id: 'sistema', gana: 0.12, marco: () => MARCOS.sistema, espacio: 'sol', astros: true, forma: F.sistema, desde: 326.4, paso: { dura: 5.4, reparto: 1.0, barre: 0.1, grano: 0.4, brasa: 0.2, orden: 'centro', polvo: 1.6 },
    vuelo: { dura: 5.4, ojos: [[0.05, 'de'], [0.45, 'a']] },
    via: [[3, [0.5, 11.0, 12.0], O, 46, 0], [6, [3.6, 9.4, 13.4], [0.8, 0, 0], 48, 0], [9, [5.2, 5.0, 10.4], [0.4, 0, 0.2], 50, 0], [12, [1.4, 1.5, 5.6], [-0.8, 0, 0.7], 50, 0]],
    q: (b) => [r(2.5, 7, b), 0.30 * r(4, 10, b), 0, 0], cielo: { ...VIA, estrellas: 0.35 }, film: [0.56, 0.64, 0.18, 1.1],
  },
  {
    id: 'mercurio', gana: 0.1, marco: () => MARCOS.mercurio, espacio: 'sol', astros: true, forma: F.mercurio, desde: 338, paso: { dura: 6.4, reparto: 0.9, barre: 0.1, grano: 0.5, brasa: 0.2, polvo: 1.4 },
    vuelo: { dura: 6.4, ojos: [[0, 'de'], [0.56, 'a']] },
    via: [[3.4, [-1.7, 0.8, 3.4], O, 46, 0], [6, [-1.0, 0.5, 2.2], [0.05, 0, 0], 48, 0], [9.6, [-0.35, 0.45, 1.75], [0.05, 0.05, 0], 52, 0], [13, [1.1, 0.75, 2.0], [-0.5, 0.05, -0.1], 52, 0], [17, [2.4, 0.9, 1.3], [-1.4, 0.05, -0.4], 50, 0]],
    q: (b) => [ss(3, 15, b), r(3, 8, b) ** 2, 0, 0], cielo: { ...VIA, estrellas: 0.4 }, film: [0.50, 0.64, 0.24, 1.08],
  },
  {
    id: 'muro', gana: 0.38, marco: () => MARCOS.sol, espacio: 'sol', astros: true, forma: F.obra, desde: 354.6, paso: { dura: 5, reparto: 1.0, barre: 0.1, grano: 0.4, brasa: 0.2, polvo: 1.6 },
    vuelo: { dura: 5, ojos: [[0, 'de'], [0.30, 'a']] },
    via: [[3, [-1.2, 1.1, 5.0], O, 46, 0], [6, [0.7, 0.55, 3.7], [0.35, 0, 0], 50, 0], [11, [-0.45, 0.35, 2.75], [0.45, 0.05, 0], 56, 0], [16, [-0.95, 0.20, 2.42], [0.30, 0.05, 0], 58, 0], [20, [-0.9, 0.35, 3.4], [0.05, 0, 0], 50, 0], [26, [0.9, 1.0, 6.2], O, 40, 0], [31, [2.2, 1.6, 8.4], O, 36, 0]],
    // The visitor's own scroll closes it.
    q: (b) => [r(1, 6, b) * (1 - 0.7 * r(15, 20, b)), 0, 0, 0], telones: (b) => [['sol', { q: [curva(b, [2.4, 0], [9, 0.34], [18.4, 1]), ss(11, 20, b), mez(1, 0.62, ss(10, 19, b)), 0], z: [0, 1, 0, 0], alfa: 1 }]],
    cielo: { ...VIA, estrellas: 0.6 }, film: [0.36, 0.62, 0.36, 1.06],
  },
  {
    id: 'motor', gana: 0.45, marco: () => MARCOS.sol, espacio: 'sol', astros: true, forma: F.obra, desde: 385, paso: { dura: 3.6, reparto: 0.8, barre: 0.02, grano: 0.5, brasa: 0.2, polvo: 0.5 },
    via: [[0, [2.4, 1.2, 7.2], O, 40, 0], [4, [0.5, 1.5, 3.5], [0.05, 0.95, 0], 50, 0], [9, [-0.6, 1.2, 4.6], [0, 0.55, 0], 52, 0], [14, [7.2, 1.9, 9.2], [-2.8, 0.1, 0], 50, 0], [20, [10.0, 0.9, 5.6], [-3.0, 0.1, 0], 50, 0], [27, [12.5, 3.6, 13.5], [-1.4, 0, 0], 48, 0]],
    q: (b) => [0.7, r(2, 5.5, b), 0, 0], telones: (b) => [['espejo', { q: [ss(9.6, 17, b), 1, 0, 0], alfa: r(9.4, 10.4, b) }], ['sol', { q: [0.42, 0.35, 1, 0], z: [0, 1, 0, 0], alfa: 1 }]], cielo: { ...VIA, estrellas: 0.6 }, film: [0.46, 0.66, 0.32, 1.06],
  },
  {
    id: 'saturno', gana: 0.4, marco: () => MARCOS.saturno, espacio: 'sol', astros: true, forma: F.hielo, desde: 412, paso: { dura: 9.4, reparto: 0.8, barre: 0.05, grano: 0.5, brasa: 0.1, polvo: 1 },
    vuelo: { dura: 9.4, escalas: [{ por: 'jupiter', a: [-0.35, 0.22, 1.75] }], ojos: [[0.03, 'de'], [0.32, 'jupiter'], [0.56, 'jupiter'], [0.88, 'a']] },
    via: [[8, [0.4, 1.2, 5.4], O, 44, 0], [10.4, [1.3, 0.50, 3.4], [0.2, 0, 0], 46, 0], [12.4, [2.05, 0.035, 1.7], [0.7, 0.01, 0], 54, 0.0002], [13.8, [2.62, -0.14, 0.4], [0.6, 0.0, -0.2], 54, 0.0002], [15.4, [3.10, -0.62, -1.05], [0, 0, 0], 50, 0], [17.0, [3.24, -0.97, -0.78], [0, 0.05, 0.15], 48, 0], [18.6, [3.38, -1.00, -0.48], [0, 0.10, 0.30], 48, 0], [21, [3.56, -1.03, -0.20], [0, 0.12, 0.40], 48, 0]],
    q: (b) => [r(6, 10, b), 0, 0, 0], cielo: { ...VIA, estrellas: 0.5 }, film: [0.50, 0.64, 0.24, 1.10],
  },
  // ================================================================ IV · neighbouring stars
  {
    id: 'vela', gana: 0.3, marco: marcoVela, espacio: 'sol', astros: true, forma: F.campo, desde: 430, paso: { dura: 5.4, reparto: 0.9, barre: 0.1, grano: 0.4, brasa: 0.2, polvo: 2.5 },
    vuelo: { dura: 5.4, ojos: [[0.08, 'de'], [0.44, 'a']] },
    via: [[4, [2.2, 0.7, -3.4], [0, 0, 0.2], 46, 0.001], [6.4, [1.5, 0.42, -2.7], [0, 0, 0.6], 48, 0.001], [9, [2.5, 0.5, -0.3], [0, 0, 0], 48, 0.002], [12, [-0.6, 0.25, 2.35], [0.1, 0, 0], 48, 0.002], [16, [-1.8, 0.55, 1.75], [0.25, 0, -0.3], 54, 0.002], [22, [-0.55, 0.45, 3.6], [0, 0.1, -1], 52, 0.001], [27, [0.4, 0.35, 4.6], [0, 0.1, -2], 50, 0.001], [32, [1.7, 0.6, 2.6], [0, 0, 0], 48, 0.002], [38, [1.0, 0.2, 2.2], [0, 0, 0], 48, 0.002], [40, [0.8, 0.2, 3.0], O, 48, 0.001]],
    q: (b) => [curva(b, [5, 0.02], [11, 1], [18, 1], [22, 0.34], [29, 0.34], [36, 0.03]), curva(b, [7, 0], [14, 1], [29, 0.9], [37, 0]), 1, entre(4.4, 5.4, 9.4, 11.5, b)],
    telones: (b) => [['lona', { q: [entre(4.6, 5.6, 9.4, 11.5, b), ss(29, 33, b), r(2, 5, b), 0], alfa: r(0.6, 2.4, b) * (1 - r(39, 41, b)) }]],
    luces: (b) => { const k = ss(28, 33.5, b), d = mez(60, 7.5, ss(27, 38, b)); return k > 0.01 ? [{ p: [-0.42 * d, 0.26 * d, -d], r: 0.055 * d * k + 0.06, c: [1.7 * k, 1.25 * k, 0.72 * k], rayos: 0.5 }, { p: [0.36 * d, 0.40 * d, -1.5 * d], r: 0.045 * d * k + 0.05, c: [1.5 * k, 0.78 * k, 0.34 * k], rayos: 0.4 }] : []; },
    cielo: { arriba: [0.0016, 0.0024, 0.0060], abajo: [0.0022, 0.0014, 0.0030], nube: 0.8, estrellas: 0 }, film: [0.52, 0.64, 0.22, 1.1],
  },
  {
    id: 'nave', gana: 0.6, marco: () => MARCOS.nave, espacio: 'galaxia', forma: F.luciernagas, desde: 469.4, paso: { dura: 4, reparto: 0.8, barre: 0.1, grano: 0.4, brasa: 0.1, polvo: 2 },
    // (Round it as it comes, in through the glass, over the lake, and down behind the two on the shore, never close.)
    via: [[0, [-5.4, 2.0, 6.6], O, 44, 0], [3.4, [-2.5, 1.05, 4.2], [0, -0.05, 0], 44, 0], [6.2, [0.45, 0.42, 2.75], [0, -0.14, 0], 46, 0], [8.6, [1.20, 0.10, 1.10], [0, -0.18, 0], 50, 0], [10.6, [0.70, -0.09, 0.55], [-0.06, -0.21, -0.05], 54, 0], [12.6, [0.40, -0.165, 0.41], [-0.02, -0.215, -0.06], 56, 0], [14.8, [0.318, -0.2040, 0.385], [0.01, -0.200, -0.12], 53, 0], [17.4, [0.272, -0.2225, 0.340], [-0.05, -0.165, -0.38], 50, 0], [21, [0.252, -0.2300, 0.314], [-0.09, -0.115, -0.42], 46, 0]],
    q: (b) => [r(6, 12, b), 0, 0, 0], telones: (b) => [['semilla', { q: [r(4, 11, b), 0, 0, 0], alfa: r(0.6, 3.6, b), borde: 3.4 }]], cielo: { ...NOCHE, estrellas: 0.7 }, film: [0.52, 0.64, 0.22, 1.16],
  },
  // ================================================================ V · the galaxy
  {
    id: 'burbuja', gana: 0.22, marco: () => MARCOS.galaxia, espacio: 'galaxia', forma: F.galaxia, desde: 490, paso: { dura: 8, reparto: 1.0, barre: 0.15, grano: 0.6, brasa: 0.2, orden: 'centro', polvo: 0.9 },
    // (The ship, its stars, the whole galaxy: without a cut.)
    vuelo: { dura: 8, ojos: [[0.10, 'de'], [0.62, 'a']] },
    via: [[4, [1.95, 0.42, 1.55], YO, 50, 0.001], [9, [2.6, 0.9, 2.2], [1.3, 0, 0.4], 50, 0], [14, [1.6, 2.3, 4.0], [0.4, -0.1, 0.1], 48, 0], [20, [-1.0, 2.8, 4.8], [0, -0.2, 0], 46, 0], [26, [-2.0, 1.2, 3.4], [0, -0.1, 0], 48, 0], [31, [-1.5, 0.85, 3.5], [0, 0, 0], 48, 0]],
    q: (b) => [curva(b, [1, 0.03], [8, 0.95], [21, 5.2]), ss(21, 27, b), 1, 1], telones: (b) => [['gas', { q: [curva(b, [1, 0.03], [8, 0.95], [21, 5.2]), ss(21, 27, b), 0.30, 1], alfa: r(1.2, 4, b) }]],
    cielo: { ...NOCHE, estrellas: 0.2 }, film: [0.36, 0.60, 0.28, 1.12],
  },
  {
    id: 'zoo', gana: 0.75, forma: F.vigias, desde: 521, paso: { dura: 4, reparto: 1.0, barre: 0.1, grano: 0.5, brasa: 0.1, polvo: 1.2 },
    via: [[0, [-0.4, 0.5, 4.2], O, 44, 0], [4, [0.5, 0.42, 2.7], [0.1, 0, 0], 46, 0.001], [9, [0.95, 0.40, 1.66], [0.28, 0.12, 0.3], 50, 0.002], [13, [0.6, 0.7, 2.4], O, 46, 0]],
    q: (b) => [r(1.5, 7, b), 1, 0, 0], telones: (b) => [['ajeno', { q: [0, 0, 0.9, 2.5 + 0.02 * b], z: [-0.72, 0.30, 0.30, 0], alfa: r(0.4, 3.4, b) }]], cielo: NOCHE, film: [0.52, 0.64, 0.22, 1.1],
  },
  {
    id: 'callan', gana: 0.9, forma: F.campo, desde: 534.4, paso: { dura: 4, reparto: 1.0, barre: 0.1, grano: 0.4, brasa: 0.1, polvo: 2.2 },
    via: [[0, [0, 0.3, 14], [0, 0, 0], 52, 0.001], [6, [0.8, 0.3, 11], [0, 0, 0], 54, 0.001], [12, [0.9, 0.6, 8.2], [0, 0, 0], 52, 0.001]],
    q: (b) => [0.012, 0, 1 - 0.93 * ss(3, 11.5, b), 0], cielo: { arriba: [0.0020, 0.0026, 0.0060], abajo: [0.0016, 0.0016, 0.0034], nube: 1.2, estrellas: 0 }, film: [0.60, 0.64, 0.16, 1.14],
  },
  {
    id: 'filtro', gana: 0.8, forma: F.obra, desde: 546, paso: { dura: 4, reparto: 1.0, barre: 0.1, grano: 0.4, brasa: 0.1, orden: 'borde', polvo: 1.6 },
    via: [[0, [1.0, 0.6, 7.0], O, 48, 0], [4, [0.8, 0.7, 4.4], O, 50, 0], [9, [-0.9, 0.35, 3.0], [0.2, 0, 0], 54, 0], [13, [-1.4, 0.9, 4.4], O, 50, 0]],
    q: () => [0.9, 0, 0.9, 0], telones: (b) => [['sol', { q: [1, 0.30, 0.55, 0.62], z: [0, 0.35, 0, 0], alfa: r(0, 3.2, b) }]], cielo: { arriba: [0.0030, 0.0016, 0.0030], abajo: [0.0020, 0.0010, 0.0012], nube: 0.9, estrellas: 0.35 }, film: [0.50, 0.66, 0.22, 1.16],
  },
  {
    id: 'borde', gana: 0.36, forma: F.cosmos, desde: 558.4, paso: { dura: 4.4, reparto: 1.0, barre: 0.1, grano: 0.3, brasa: 0.1, polvo: 1.6 },
    via: [[0, [0.5, 0.35, 2.2], O, 48, 0.001], [5, [0.62, 0.20, 0.80], [-0.1, -0.03, -1.0], 54, 0.001], [10, [0.30, 0.30, 0.30], [-1.2, 0.35, -4.0], 56, 0], [15, [-0.1, 0.5, -0.4], [-2.2, 0.7, -7.0], 54, 0]],
    q: () => [0.34, 0, 0, 1], cielo: HONDO, film: [0.42, 0.60, 0.24, 1.12],
  },
  // ================================================================ VI · inwards
  {
    id: 'mente', gana: 0.09, forma: F.mensajes, desde: 574, paso: { dura: 4, reparto: 1.0, barre: 0.15, grano: 0.4, brasa: 0.2, orden: 'borde', polvo: 2 },
    via: [[0, [0.6, 0.6, 9.8], O, 50, 0], [4, [0.4, 0.5, 5.4], O, 54, 0], [8.4, [0.6, 0.35, 2.55], [0.2, 0.05, 0], 58, 0], [12, [1.6, 0.6, 3.7], [0.2, 0.5, -1.4], 60, 0], [17, [3.4, 1.6, 6.6], [0.4, 1.2, -1.2], 60, 0], [22, [4.8, 2.6, 12.4], [0.6, 1.0, 0], 56, 0], [25, [5.4, 3.4, 17.5], O, 50, 0]],
    q: (b) => [r(2, 6, b), r(10, 20, b), 0, 0], telones: (b) => [['mente', { q: [mez(0.80, 0.86, r(0, 10, b)), 1, 0.9, 0], z: [0, 1.4, 0, 0], alfa: r(0, 3.2, b) }]], cielo: { ...NEGRO, estrellas: 0.25 }, film: [0.46, 0.64, 0.28, 1.08],
  },
  {
    id: 'forma', gana: 0.08, forma: F.cerebro, desde: 598, paso: { dura: 4, reparto: 1.0, barre: 0.2, grano: 0.5, brasa: 0.1, polvo: 0.8 },
    via: [[0, [1.2, 0.9, 3.6], O, 44, 0.003], [4, [1.9, 0.5, 1.7], O, 44, 0.006], [9, [0.8, 0.3, 2.4], O, 42, 0.006], [14, [0, 0.05, 3.4], O, 38, 0.002]],
    q: (b) => [0.8, ss(4.5, 13, b), 1, 0], fig: (b, t) => ({ p: [0.12 * (1 - r(8, 13, b)), 0.10 * (1 - r(8, 13, b)), 0], r: 0.42 + 0.16 * r(6, 13, b), a: r(2, 5, b) * pulso(t), giro: 0.9 * (1 - r(6, 13, b)) }), cielo: { arriba: [0.0016, 0.0026, 0.0080], abajo: [0.0014, 0.0016, 0.0040], nube: 0.8, estrellas: 0 }, film: [0.58, 0.62, 0.17, 1.1],
  },
  // ================================================================ VII · the cosmos
  {
    id: 'cosmos', gana: 0.42, forma: F.cosmos, desde: 613, paso: { dura: 4.4, reparto: 1.2, barre: 0.1, grano: 0.25, brasa: 0.2, orden: 'centro', polvo: 2.4 },
    via: [[0, [0, 0.3, 3.0], O, 44, 0.001], [5, [1.2, 1.0, 2.6], [0, 0, 0], 50, 0.001], [10, [3.0, 2.0, 5.6], O, 52, 0], [16, [0.5, 2.4, 9.0], [0.5, 0, -1], 52, 0], [22, [3.4, 1.6, 8.0], [3.6, 0.6, -1.2], 52, 0], [27, [6.6, 3.4, 10.5], [3.6, 0.6, -1.6], 52, 0], [33, [1.0, 5.6, 17.0], [2.2, 0.2, -1.0], 50, 0], [39, [0.6, 2.0, 9.0], O, 48, 0], [46, [0.2, 0.6, 3.4], O, 44, 0]],
    q: (b) => [curva(b, [1.5, 0.1], [9, 4.2], [18, 6.4], [30, 13]), curva(b, [8, 0], [16, 0.10], [31, 0.14], [45, 3.0]), curva(b, [12, 0], [22, 6.4], [30, 13]), mez(1, 0.22, ss(38, 46, b))],
    luces: (b) => { const k = Math.exp(-(((b - 2.6) / 1.1) ** 2)); return [{ p: O, r: 0.10, c: [1.4 * k, 2.6 * k, 2.2 * k], rayos: 1.2 }]; }, cielo: HONDO, film: [0.44, 0.60, 0.24, 1.14],
  },
  // ================================================================ VIII · the end
  {
    id: 'agujero', gana: 0.22, forma: F.centrales, desde: 659, paso: { dura: 4.4, reparto: 1.0, barre: 0.1, grano: 0.25, brasa: 0.1, polvo: 3 },
    via: [[0, [0, 6.0, 24], O, 46, 0], [4, [3.0, 5.4, 16], [-0.6, 0, 0], 46, 0], [9, [8.6, 4.4, 9.4], [0.4, 0, 0], 50, 0.001], [13, [5.2, 4.2, 13.0], [0, 0, 0], 46, 0], [17, [1.0, 3.6, 22.0], O, 44, 0]],
    q: (b) => [r(1.5, 6, b) * (1 - r(12.6, 17.4, b)), r(3, 7, b) * (1 - r(11, 15, b)), 0, 0], cielo: NADA, film: [0.42, 0.62, 0.26, 1.1],
  },
  {
    id: 'contados', gana: 1, forma: F.motas, desde: 675.4, paso: { dura: 3.4, reparto: 1.0, barre: 0.1, grano: 0.4, brasa: 0, orden: 'borde', polvo: 1.5 },
    via: [[0, [0, 0.6, 9.0], O, 40, 0], [5, [0, 0, 6.4], O, 38, 0], [21, [0, 0, 5.2], O, 38, 0], [25, [0, 0, 5.4], O, 38, 0]],
    q: () => [0.25, 0, 0, 0], fig: (b, t) => { const d = destello(b + 675.4); return { p: O, r: 1.25, a: r(-0.4, 0.9, b) * (0.13 * (1 - r(20, 23, b)) + 1.35 * d) + 0.02 * pulso(t), giro: 0.10 * Math.sin(b * 0.2) }; }, cielo: NADA, film: [0.62, 0.68, 0.14, 1.12],
  },
  {
    id: 'fragua', gana: 0.1, forma: F.fragua, desde: 700.4, paso: { dura: 4, reparto: 1.0, barre: 0.1, grano: 0.4, brasa: 0.2, orden: 'borde', polvo: 1.4 },
    via: [[0, [0, 0.2, 6.2], O, 42, 0], [4, [2.6, 1.4, 7.4], O, 46, 0], [9, [-1.6, 0.9, 5.2], O, 46, 0.001], [12.6, [-0.4, 0.2, 2.6], O, 48, 0.001], [15, [0, 0, 0.4], [0, 0, -1], 54, 0]],
    q: (b) => [ss(3, 11, b), r(1, 5, b) * (1 - r(12.6, 14.6, b)), 0.03 + 1.05 * ss(6.4, 13.4, b), 0], telones: (b) => { const x = burbujaEn(b + 700.4); return [['pompa', { q: [x.fuego, 1, 0.3, x.r], alfa: x.alfa }]]; },
    luces: (b) => { const k = entre(3, 6.6, 8.0, 10.6, b); return [{ p: O, r: 0.03 + 0.05 * k, c: [2.4 * k, 2.0 * k, 1.6 * k], rayos: 1.2 }]; }, cielo: NADA, film: [0.56, 0.66, 0.2, 1.1],
  },
  // ================================================================ somebody
  {
    id: 'comienzo', gana: 0.05, forma: F.red, desde: 714.4, paso: { dura: 2.6, reparto: 0.5, barre: 0.4, grano: 0.8, brasa: 0.3, orden: 'centro' },
    via: [[0, [0, 0, 0.5], [0, 0, -1], 56, 0], [4, [0.4, 0.3, 2.4], [0, 0, -0.4], 56, 0.0004], [9, [1.4, 0.7, 3.2], [0, 0, -0.4], 52, 0.0006], [13, [0.6, 0.3, 1.4], [0, 0, -1], 52, 0.0004]],
    q: (b) => [0.45 + 0.85 * ss(0, 8, b), 1 - ss(3.6, 9, b), 0, 2.4], telones: (b) => [['incendio', { q: [0.92 - 0.55 * ss(1, 8.4, b), ss(1, 8, b), 1, 0], alfa: ss(0, 1.5, b) * (1 - ss(5.4, 10.4, b)) }]], cielo: { ...HONDO, estrellas: 0 }, film: [0.40, 0.66, 0.28, 1.10],
  },
  {
    id: 'orilla', gana: 0.9, forma: F.bruma, desde: 726.6, paso: { dura: 4, reparto: 1.0, barre: 0.2, grano: 0.4, brasa: 0.1, polvo: 1.5 },
    via: [[0, [0, 2.2, 6.4], [0, 1.4, 0], 52, 0.002], [5, [0.2, 0.9, 4.6], [0, 1.1, -2], 54, 0.002], [10, [-0.1, 0.72, 3.0], [0, 0.72, -3], 54, 0.002], [13, [0.1, 0.80, 2.8], [0, 0.6, -2], 52, 0.003]],
    q: () => [-1, 0, 1, 0], telones: (b) => [['mar', { q: [0, 1, 1.15, 1], alfa: r(0.3, 3.6, b) }]], cielo: NOCHE, film: [0.42, 0.60, 0.24, 1.16],
  },
  {
    id: 'alguien', gana: 0.45, forma: F.neuronas, desde: 738.4, paso: { dura: 4.4, reparto: 1.0, barre: 0.3, grano: 0.5, brasa: 0.2, polvo: 0.8 },
    via: [[0, [0.5, 1.1, 4.8], [0, 0.6, -0.6], 48, 0.006], [5, [0.4, 0.05, 4.1], [0, 0, -0.6], 48, 0.012], [14, [-0.4, 0.1, 4.2], [0, 0, -0.6], 47, 0.012], [19, [0, 0.1, 5.6], [0, 0, -0.4], 46, 0.008], [23, [0, 0.1, 7.6], O, 44, 0.004]],
    q: (b) => [mez(0.85, 0.5, r(6, 17, b)), 12, 1, 0.8], fig: (_, t) => ({ p: [figura.centro.x, figura.centro.y, figura.centro.z], r: figura.radio, a: 1.1 * pulso(t) }), cielo: { arriba: [0.0014, 0.0028, 0.0090], abajo: [0.0030, 0.0012, 0.0070], nube: 1, estrellas: 0 }, film: [0.60, 0.64, 0.16, 1.12],
  },
  {
    id: 'burbujas', gana: 0.18, forma: F.burbujas, desde: 760.4, paso: { dura: 5, reparto: 1.2, barre: 0.2, grano: 0.3, brasa: 0.2, orden: 'centro', polvo: 1.6 },
    via: [[0, [0.1, 0.1, 1.2], O, 48, 0.004], [5, [-1.6, 0.4, 4.6], [0, 0, 0], 46, 0.004], [10, [-4.6, 0.2, 9.6], [0.2, 0.4, 1.0], 48, 0.002], [16, [-7.4, 1.6, 17.5], [0.4, 0.9, 1.6], 46, 0], [21, [-6.4, 1.4, 20], [0.4, 1.4, 3.0], 44, 0]],
    q: (b) => [r(1, 9, b), 1, 0, 0], tu: (b, t) => { const k = r(1, 5, b); return [mez(0, 1.2, r(8, 13, b)), mez(0, 2.5, r(8, 13, b)), mez(0, 6.4, r(8, 13, b)), k * pulso(t)]; }, cielo: { ...HONDO, estrellas: 0 }, film: [0.62, 0.66, 0.14, 1.1],
  },
  {
    id: 'uno', gana: 1, forma: F.motas, desde: 778.4, paso: { dura: 3, reparto: 0.8, barre: 0.6, grano: 0.4, brasa: 0, orden: 'borde' },
    via: [[0, [0, 0, 9], O, 40, 0], [4, [0, 0, 6.6], O, 38, 0.001], [8.6, [0, 0, 6.6], O, 38, 0.001]], q: () => [0.5, 0, 0, 0], tu: (_, t) => [0, 0, 0, 1.2 * pulso(t)], cielo: NEGRO,
  },
];

// ---------------------------------------------------------------- the camera between its keys

const Y = new THREE.Vector3(0, 1, 0);
/** Through every key, with the speed at each one taken from its neighbours (no stops, no corners). */
export function vista(t: Tramo, b: number): Vista {
  const K = t.via, x = clamp(b, K[0][0], K[K.length - 1][0]);
  let i = 0;
  while (i < K.length - 2 && x > K[i + 1][0]) i++;
  const A = K[i], B = K[i + 1], d = B[0] - A[0], k = (x - A[0]) / d;
  const h00 = 2 * k ** 3 - 3 * k * k + 1, h10 = k ** 3 - 2 * k * k + k, h01 = -2 * k ** 3 + 3 * k * k, h11 = k ** 3 - k * k;
  const val = (f: (c: Clave) => number) => {
    const tan = (j: number) => { if (!j && K[0][0] > 0) return 0; /* (Still until then: it sets off gently.) */ const P = K[Math.max(0, j - 1)], N = K[Math.min(K.length - 1, j + 1)]; return (f(N) - f(P)) / Math.max(N[0] - P[0], 1e-6); };
    return h00 * f(A) + h10 * d * tan(i) + h01 * f(B) + h11 * d * tan(i + 1);
  };
  const v = (w: 1 | 2) => new THREE.Vector3(val((c) => c[w][0]), val((c) => c[w][1]), val((c) => c[w][2]));
  return { pos: v(1), mira: v(2), fov: val((c) => c[3]), ap: Math.max(0, val((c) => c[4])), up: Y.clone() };
}

/** Which stretch is on at beat P, and how far the change into it is (0 … 1). */
export function donde(P: number) {
  let i = 0;
  while (i < TRAMOS.length - 1 && P >= TRAMOS[i + 1].desde) i++;
  const T = TRAMOS[i], w = T.paso.dura ? clamp((P - T.desde) / T.paso.dura, 0, 1) : 1;
  return { i, w: i ? w : 1 };
}

// ---------------------------------------------------------------- what is not a stretch

/** The black hole at beat P: how much of it there is, and of its disc. */
export const agujeroEn = (P: number) => ({ alfa: ss(660, 663.4, P) * (1 - ss(674.6, 678, P)), disco: ss(660.6, 664, P) * (1 - 0.8 * ss(670, 676, P)) });
/** The bubble being made: its size, how much burns in it, how much is seen. */
export const burbujaEn = (P: number) => ({ r: 0.03 + 1.05 * ss(706.8, 713.8, P), fuego: ss(706.6, 710, P), alfa: ss(706.4, 707.6, P) * (1 - ss(715.4, 716.4, P)) });
/** How hot the page itself is. */
export const calorEn = (P: number) => ss(218, 224, P) * (1 - ss(230, 233.4, P));

/** The power at hand, as a power of ten of a watt, and whose it is. */
const RELOJ: [beat: number, log: number][] = [
  [0, 1.3], [36, 1.3], [50, 1.3], [58, 37], [70, 37], [117, 37], [121, 26.6], [127, 26.6], [131, -12], [140, -12], [145, -2], [153, -2], [158, 1.3], [167, 1.3], [172, 11.2], [185, 11.2], [190, 10.7], [198, 10.7], [201, 11.8], [209, 13.28], [216, 13.28], [230, 15.6], [241, 16], [354, 17], [360, 18], [374, 26.6], [430, 26.6], [490, 27], [511, 36.4], [517, 37], [574, 37], [579, 26.6], [609, 26.6], [617, 26.6], [647, 46], [653, 46], [659, 40], [675, 20], [681, 1.3], [699, 1.3], [714, 1.3],
];
/** How long light takes from here to home, as a power of ten of a second: what tells one jump from the next. */
const LEJOS: [beat: number, log: number][] = [[246, -1.4], [248, -0.9], [251, 0.11], [264, 0.11], [270, 0.09], [294, 0.09], [300, 2.88], [310, 2.88], [314, -0.9], [315, -0.9], [318, 2.56], [326, 2.56], [331, 3.0], [342, 2.72], [356, 2.70], [411, 2.70], [416.4, 3.41], [421, 3.676], [430, 3.676], [438, 5.6], [447, 7.5], [462, 8.139], [470, 8.139], [479, 9.6], [490, 9.6], [500, 11.6], [511, 12.5], [574, 12.5], [614, 13.2], [622, 15.4], [642, 17.7], [660, 17.7]];
export const luzEn = (P: number) => ({ s: 10 ** curva(P, ...LEJOS), a: ss(247, 249, P) * (1 - ss(570, 573, P)) + ss(616, 618, P) * (1 - ss(655, 657, P)) });
export const vatiosEn = (P: number) => curva(P, ...RELOJ);
/** When each type is reached. */
export const TIPOS: [n: string, log: number, desde: number][] = [['I', 16, 241], ['II', 26.6, 374], ['III', 37, 516], ['IV', 46, 646]];
/** What stops the light, while it does. */
export const MUROS: [desde: number, hasta: number, es: string, en: string][] = [
  [110, 117, 'el silencio', 'the silence'], [217, 232, 'el calor', 'the heat'], [404, 414, 'un solo sol', 'a single sun'], [447, 457, 'la luz es lenta', 'light is slow'], [547, 557, 'el filtro', 'the filter'], [605, 613, 'el frío', 'the cold'], [621, 633, 'el horizonte', 'the horizon'],
];
