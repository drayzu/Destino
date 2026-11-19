import * as THREE from 'three';
import { Timeline } from '../../../estudios/timeline';
import { ruta, type Mirada, type Ruta } from '../../ruta';
import { A_CALLAN, A_FILTRO, CALLAN, D2R, DESDE_UNA, D_FIN, FILTRO, G, R_CALLAN, R_FILTRO, R_ZOO, SOL_ZOO, UNA, V, Y, ZOO } from './mundo';

/**
 * The act's shot up to the whole galaxy seen from above (type III): p, az, el, ld, lw, mx, my, fov,
 * roll (viaje.transcribir, then by hand). It holds there: from DESDE on the camera is the flight below.
 * (0.6 and 1.4 by hand, 17 Nov: the ship stays lit across the seam now, so the shot first draws back
 * with its gaze still on it and only then turns to the spark; it used to turn at once, and the ship,
 * 700–1000 px, left the frame in half a beat)
 */
export const TOMA_GALAXIA: number[][] = [
  [0, -95, 14, -3.3221, 0, -0.33, 0.23, 40, 0.0578],
  [0.6, -101, 14.4, -3.12, 0.2, -0.2, -0.4, 40, 0.08],
  [1.4, -150, 16.2, -2.86, 0.7, 3, -4, 40, 0.3],
  [2.4, -206.25, 24.53, -2.844, 0.956, 4.57, -8.63, 40, 1.92],
  [3.6, -220.64, 17.67, -2.786, 0.997, 1.04, -2.8, 40, 0.32],
  [4.8, -214.2, 19.14, -2.819, 1, 1.1, -3.59, 40, 0.01],
  [6, -203.6, 12.74, -2.296, 1, 0.35, -3.72, 40, -0.01],
  [7.2, -199.36, 19.16, -1.795, 1, -0.36, -3.1, 40, -0.01],
  [8.4, -199.82, 12.25, -0.932, 0.965, 0.29, 2.58, 40, -0.04],
  [9.6, -197.42, 15.8, -0.303, 0.338, 0.52, 2.43, 40, -0.01],
  [10.8, -195.39, 21.14, 0.08, 0.004, 0.01, 0.03, 40, 0],
  [12, -193.68, 24.01, 0.458, 0, -0.01, -0.01, 40, 0],
  [13.2, -191.63, 26.7, 0.744, 0, -0.01, -0.01, 40, 0],
  [14.4, -189.28, 29.01, 0.883, 0, 0, 0, 40, 0],
  [15.6, -187.05, 31.11, 0.939, 0, 0.01, -0.01, 40, 0],
  [16.8, -185.38, 33.63, 1.091, 0, 0, -0.01, 40, 0],
  [18, -183.99, 36.28, 1.32, 0, 0, 0, 40, 0],
  [19.2, -182.55, 38.53, 1.542, 0, 0, -0.01, 40, 0],
  [20.4, -180.67, 39.77, 1.674, 0, 0, 0, 40, 0],
  [21.6, -177.92, 39.99, 1.7, 0, 0, 0, 40, 0],
  [22.8, -173.73, 39.74, 1.703, 0, 0.01, 0, 40, 0],
  [24, -166.98, 37.28, 1.731, 0, -0.02, 0.01, 40, 0],
  [25.2, -157.91, 31.7, 1.792, 0, -0.01, 0.02, 40, 0],
  [26.4, -148.48, 24.79, 1.861, 0, 0, 0, 40, 0.03],
  [27.6, -140.86, 18.55, 1.89, 0.001, -0.04, 0.01, 40, 0],
  [75.2, -140.86, 42, 1.89, 0, 0, 0, 40, 0],
];

/**
 * The camera from the galaxy seen whole to the single star at its edge, composed (chasis/ruta.ts): one
 * flight, first person, one lens, across five decades of scale (`decadas`).
 *
 * From above it dives once into the disc, onto the living world's night side, its star right behind
 * it: a dark disc ringed by its air that grows and grows; over its limb as the star comes out (the
 * dawn), through the lattice of probes, and on, level, the same way. Into the cluster that keeps
 * quiet, through it as the call sweeps it and its stars go out round the camera, and out of its far
 * side. In through the dead swarm's broken shell, past the cold star among the wreck, and out. And on
 * outwards, the same way still, as the disc's stars thin out and end: black, and one star ahead.
 * It never leaves the disc between encounters, and never looks back at the galaxy.
 */

/** Where the shot leaves the camera (the last row of the table: over the galaxy, looking at its centre). */
const INICIO = (() => {
  const az = D2R(-140.86);
  const el = D2R(42);
  return V(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).multiplyScalar(Math.pow(10, 1.89));
})();
/** The beat (the act's) the flight leaves from there, and the beats it takes to gain its pace. */
export const DESDE = 26.4;
const PARTE = 3.0;
const FOV = 44;

export interface Travesia {
  ruta: Ruta;
  /** The beat (the act's) it is at each of its places. */
  t: Record<'zooA' | 'zooB' | 'zooC' | 'calA' | 'calB' | 'calC' | 'filA' | 'filB' | 'filC' | 'borde' | 'unaA', number>;
}

let hecha: Travesia | null = null;
export function travesia(): Travesia {
  if (hecha) return hecha;
  const puntos: [THREE.Vector3, string?][] = [];
  const pon = (q: THREE.Vector3, nombre?: string) => puntos.push(nombre ? [q, nombre] : [q]);
  // (every approach and every way out in steps of about three times the distance: see `decadas`)

  // The dive: from over the galaxy down to the living world, turning onto the line its star is behind it on.
  const deZoo = INICIO.clone().sub(ZOO);
  const L0 = deZoo.length();
  deZoo.normalize();
  const atras = SOL_ZOO.clone().negate();
  pon(INICIO, 'inicio');
  for (const s of [40, 18, 7, 2.5, 0.8, 0.25, 0.08, 0.03]) {
    const w = Math.pow(Math.log10(s / 0.02) / Math.log10(L0 / 0.02), 1.3);
    pon(ZOO.clone().addScaledVector(atras.clone().lerp(deZoo, w).normalize(), s));
  }
  // The living world (in its radii: along the line to its star, and «up» off it): behind it, then over
  // its limb as the star comes out, and on.
  const uZ = Y.clone().addScaledVector(SOL_ZOO, -Y.dot(SOL_ZOO)).normalize();
  const enZoo = (a: number, b: number) => ZOO.clone().addScaledVector(SOL_ZOO, a * R_ZOO).addScaledVector(uZ, b * R_ZOO);
  pon(enZoo(-25, 0), 'zooA');
  pon(enZoo(-12, 0));
  pon(enZoo(-6.5, 0.25));
  pon(enZoo(-4, 1.1));
  pon(enZoo(-2, 2.2));
  pon(enZoo(0, 2.8), 'zooB');
  pon(enZoo(2.5, 3.2));
  pon(enZoo(6, 4.2));
  pon(enZoo(12, 6));
  pon(enZoo(25, 9), 'zooC');
  pon(enZoo(60, 15));
  pon(enZoo(200, 32));
  // Across to the cluster, level, and through it a little off its middle (bending towards the swarm).
  const giroC = A_FILTRO.clone().sub(A_CALLAN).normalize();
  const enCallan = (a: number, s: number, y: number, eje = A_CALLAN) =>
    CALLAN.clone()
      .addScaledVector(eje, a * R_CALLAN)
      .addScaledVector(giroC, -s * R_CALLAN)
      .addScaledVector(Y, y * R_CALLAN);
  for (const d of [0.25, 0.8, 2.5]) pon(ZOO.clone().addScaledVector(A_CALLAN, d).addScaledVector(Y, 0.02 * Math.sqrt(d)));
  pon(ZOO.clone().lerp(CALLAN, 0.5).addScaledVector(Y, 0.05));
  for (const d of [2.5, 0.8, 0.25, 0.09, 0.045]) pon(CALLAN.clone().addScaledVector(A_CALLAN, -d).addScaledVector(Y, 0.02 * Math.sqrt(d)));
  pon(enCallan(-3.7, 0.15, 0.1));
  pon(enCallan(-2.2, 0.22, 0.12));
  pon(enCallan(-1.35, 0.26, 0.13), 'calA');
  pon(enCallan(-0.8, 0.3, 0.14));
  pon(enCallan(-0.35, 0.33, 0.15));
  pon(enCallan(0.05, 0.34, 0.15), 'calB');
  pon(enCallan(0.5, 0.33, 0.14, A_FILTRO));
  pon(enCallan(0.95, 0.3, 0.13, A_FILTRO));
  pon(enCallan(1.4, 0.26, 0.12, A_FILTRO), 'calC');
  pon(enCallan(2.2, 0.22, 0.1, A_FILTRO));
  pon(enCallan(4, 0.15, 0.1, A_FILTRO));
  // Across to the dead swarm, in through its shell on the far side of the turn, past its star, and out.
  const aUna = UNA.clone().sub(FILTRO).normalize();
  const giroF = aUna.clone().sub(A_FILTRO).setY(0).normalize();
  const enFiltro = (a: number, s: number, y: number, eje = A_FILTRO) =>
    FILTRO.clone()
      .addScaledVector(eje, a * R_FILTRO)
      .addScaledVector(giroF, -s * R_FILTRO)
      .addScaledVector(Y, y * R_FILTRO);
  for (const d of [0.045, 0.09, 0.25, 0.8, 2.5]) pon(CALLAN.clone().addScaledVector(A_FILTRO, d).addScaledVector(Y, 0.02 * Math.sqrt(d)));
  pon(CALLAN.clone().lerp(FILTRO, 0.5).addScaledVector(Y, 0.05));
  for (const d of [2.5, 0.8, 0.25, 0.08]) pon(FILTRO.clone().addScaledVector(A_FILTRO, -d).addScaledVector(Y, 0.02 * Math.sqrt(d)));
  pon(enFiltro(-40, 1, 0.5), 'filA');
  pon(enFiltro(-18, 1.6, 0.5));
  pon(enFiltro(-9, 2.2, 0.4));
  pon(enFiltro(-5, 2.6, 0.35));
  pon(enFiltro(-2.5, 2.6, 0.3));
  pon(enFiltro(0, 2.4, 0.3), 'filB');
  pon(enFiltro(2.5, 2.5, 0.3, aUna));
  pon(enFiltro(5, 2.6, 0.35, aUna));
  pon(enFiltro(9, 2.4, 0.4, aUna));
  pon(enFiltro(18, 2, 0.5, aUna));
  pon(enFiltro(40, 1.5, 0.5, aUna), 'filC');
  // Out to the edge: the disc's stars thin out and end; the single star ahead, come to from the
  // galaxy's side; it ends where the next act's first picture is.
  for (const d of [0.06, 0.2]) pon(FILTRO.clone().addScaledVector(aUna, d));
  // (the star act looks at the star from another side than the swarm's: the camera comes round to it
  // on its way out, an arc of ~90° spread evenly over the beats from the swarm to close by the star,
  // with the star in the middle. Done close to the star, the same turn took two beats and the last
  // stars jumped about; spread by distance, it bunched up where the way is fastest)
  const deUna = FILTRO.clone().sub(UNA).normalize();
  const L1 = FILTRO.distanceTo(UNA);
  const ejeArco = deUna.clone().cross(DESDE_UNA).normalize();
  const arco = Math.acos(THREE.MathUtils.clamp(deUna.dot(DESDE_UNA), -1, 1));
  const MEDIO = L1 / 2;
  const base = puntos.slice();
  // The arc's points, close together (each 1.15× nearer the star than the last), so that between two
  // of them the way is still the spiral. With 13 points 1.8× apart the way cut across from one to the
  // next: the turn round the star sped up and slowed down once per stretch, and the star, held in the
  // middle by the averaged gaze, swayed 3–10 px from side to side in 334–340 (Diego, 17 Nov: «tiembla»).
  const DISTANCIAS: number[] = [];
  const tramo = (a: number, b: number) => {
    const n = Math.ceil(Math.log(a / b) / Math.log(1.15));
    for (let i = 0; i < n; i++) DISTANCIAS.push(a * Math.pow(b / a, i / n));
  };
  tramo(L1 - 0.7, MEDIO);
  tramo(MEDIO, 0.04);
  DISTANCIAS.push(0.04, 0.012, 0.0045, D_FIN, 0.001);
  /** The whole way, the arc out to the star going round by w(d) (0..1) at distance d from it. */
  const conArco = (w: (d: number) => number) => {
    const todos = base.slice();
    for (const d of DISTANCIAS) {
      const q = UNA.clone().addScaledVector(deUna.clone().applyAxisAngle(ejeArco, arco * w(d)), d);
      todos.push(d === L1 - 0.7 ? [q, 'salF'] : d === MEDIO ? [q, 'borde'] : d === 0.04 ? [q, 'unaA'] : d === D_FIN ? [q, 'fin'] : [q]);
    }
    return todos;
  };
  const suave = (x: number) => {
    const c = THREE.MathUtils.clamp(x, 0, 1);
    // (it goes into the arc and out of it gently: begun at once, the way bent at a stroke)
    return c * c * (3 - 2 * c);
  };
  const opciones = (ps: [THREE.Vector3, string?][], miradas: Mirada[]) => ({
    desde: DESDE,
    parte: PARTE,
    decadas: true,
    // (the way down from over the galaxy takes its time: the disc opens up under the camera)
    tope: 10,
    puntos: ps,
    dura: [
      ['inicio', 'zooA', 4.4],
      ['zooA', 'zooB', 3.2],
      ['zooB', 'zooC', 3.0],
      ['zooC', 'calA', 5.6],
      ['calA', 'calB', 3.2],
      ['calB', 'calC', 2.6],
      ['calC', 'filA', 4.6],
      ['filA', 'filB', 3.6],
      ['filB', 'filC', 3.2],
      // (out of the swarm briskly: round the star it can only go once well away from the swarm, so
      // the beats go there)
      ['filC', 'salF', 2.4],
      ['salF', 'borde', 3.6],
      ['borde', 'unaA', 4.7],
      ['unaA', 'fin', 3.2],
    ] as [string, string, number][],
    mundos: [
      { pos: ZOO, R: R_ZOO },
      { pos: CALLAN, R: 0 },
      { pos: FILTRO, R: R_FILTRO },
      { pos: UNA, R: 0 },
    ],
    miradas,
  });
  // A first way, going round by decades of distance from the star; then when it is how far from the
  // star, and the arc again, even in those beats.
  const r1 = ruta(new Timeline(), opciones(conArco((d) => suave(Math.log10(L1 / d) / Math.log10(L1 / 0.04))), []));
  const pA = r1.en('salF');
  const pB = r1.en('unaA');
  const muestras: [number, number][] = [];
  const q1 = V();
  for (let p = pA; p <= pB + 1e-9; p += 0.02) muestras.push([p, r1.lugar(p, q1).distanceTo(UNA)]);
  // (between the two samples it passes d at, not the first one past it: rounded to the samples'
  // 0.02 beats, each point's angle was a little off its neighbours', and the turn round the star
  // went in small jerks, ±2°/beat, a few times a beat)
  const cuando = (d: number) => {
    const i = muestras.findIndex(([, dd]) => dd <= d);
    if (i < 0) return pB;
    if (i === 0) return muestras[0][0];
    const [p0, d0] = muestras[i - 1];
    const [p1, d1] = muestras[i];
    return p0 + ((p1 - p0) * Math.log(d0 / d)) / Math.log(d0 / d1);
  };
  puntos.splice(0, puntos.length, ...conArco((d) => suave((cuando(d) - pA) / (pB - pA))));

  // Where it looks, besides ahead: every turn of the gaze is written here.
  const tl = new Timeline();
  tl.set({ gG: 1, gZ: 0, gC: 0, gF: 0, gU: 0, fov: 40, roll: 0 });
  const r = ruta(
    tl,
    opciones(puntos, [
      { pista: 'gG', a: G },
      { pista: 'gZ', a: ZOO },
      { pista: 'gC', a: CALLAN },
      { pista: 'gF', a: FILTRO },
      { pista: 'gU', a: UNA },
    ]),
  );
  const t = {
    zooA: r.en('zooA'),
    zooB: r.en('zooB'),
    zooC: r.en('zooC'),
    calA: r.en('calA'),
    calB: r.en('calB'),
    calC: r.en('calC'),
    filA: r.en('filA'),
    filB: r.en('filB'),
    filC: r.en('filC'),
    borde: r.en('borde'),
    unaA: r.en('unaA'),
  };
  const k = (p: number, v: Record<string, number>) => tl.keyAt(p, v);
  // (straight from one thing to the next: the next one's track rises before the last one's falls)
  // The galaxy's centre, as the shot left it; then down the dive, the living world, all the way in. One lens.
  k(DESDE, { gG: 1, gZ: 0, fov: 40 });
  k(DESDE + 1.0, { gZ: 0 });
  k(DESDE + 3.0, { gZ: 1 });
  k(DESDE + 3.6, { gG: 0 });
  k(DESDE + 4.0, { fov: FOV });
  // (over its limb the gaze eases ahead to the dawn; then on, to the cluster)
  k(t.zooB - 1.6, { gZ: 1 });
  // (right over it the world is straight below: less than towards the others, so its lit limb, where
  // the star comes up, stays in the frame)
  k(t.zooB - 0.3, { gZ: 0.72 });
  k(t.zooB + 0.9, { gZ: 0.5 });
  k(t.zooC - 0.6, { gZ: 0, gC: 0 });
  k(t.zooC + 1.2, { gC: 1 });
  // (through the cluster it looks ahead: its middle goes by beside it)
  k(t.calA - 1.0, { gC: 1 });
  k(t.calA + 0.8, { gC: 0 });
  k(t.calC - 0.2, { gF: 0 });
  k(t.calC + 1.6, { gF: 1 });
  // The cold star beside it as it goes by; then the single star, to the end.
  k(t.filB - 1.6, { gF: 1 });
  k(t.filB - 0.3, { gF: 0.85 });
  k(t.filB + 0.9, { gF: 0.6 });
  // (straight from the cold star to the single one, over three beats: the single one's track rises
  // before the cold one's falls)
  k(t.filC - 2.2, { gU: 0 });
  k(t.filC + 1.0, { gF: 0.6, gU: 1 });
  k(t.filC + 1.6, { gF: 0 });
  // (and it eases onto it: without a key after, the turn stopped at once)
  k(t.filC + 2.4, { gU: 1 });
  hecha = { ruta: r, t };
  return hecha;
}
