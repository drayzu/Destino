import * as THREE from 'three';
import { Timeline } from '../../../estudios/timeline';
import { ruta, type Ruta } from '../../ruta';

/** The act's shot: p, az, el, ld, lw, mx, my, fov, roll (viaje.transcribir, then by hand). */
export const TOMA_COSMOS: number[][] = [
  [0, 80, 20, 0.575, 0, 0, -0.01, 40, 0],
  [1.2, 82.32, 20.31, 0.55, 0, 0, 0, 40, 0],
  [2.4, 88.74, 21.53, 0.466, 0.029, -0.25, -0.34, 40, 0.04],
  [3.6, 100.04, 27.08, 0.063, 0.33, -1.21, -3.2, 40, 0.5],
  [4.8, 112.5, 33.54, -0.796, 0.814, -0.02, -6.28, 40, 0.51],
  [6, 117.74, 33.9, -1.183, 0.992, 0.02, -6.6, 40, 0.03],
  [7.2, 118, 32.66, -1.158, 1, 0, -6, 40, 0],
  [8.4, 118.14, 30.24, -1.051, 0.999, -0.09, -4.93, 40, 0],
  [9.6, 142.15, 36.94, -1.1, 0.936, -17.2, -17.78, 40, -0.26],
  [10.8, 234.15, 37.18, -1.051, 0.637, -91.51, -41.06, 40, -1.28],
  [12, 175.82, 29.1, -0.338, 0.238, -26.81, -12.42, 40, -1.18],
  [13.2, 172.44, 3.62, 0.243, 0.023, -1.48, -0.32, 40, -0.12],
  [14.4, 188.62, -11.86, 0.33, 0, 0.02, -0.02, 40, 0.01],
  [15.6, 196.4, -17.95, 0.218, 0, 0, 0, 40, 0],
  [16.8, 200.43, -21.46, 0.075, 0, 0, 0, 40, 0],
  [18, 202.61, -23.68, -0.043, 0, -0.07, 0.19, 40, 0],
  [19.2, 218.59, -36.15, -0.146, 0, -3.49, 15.69, 40, -0.03],
  [20.4, 352.15, -57.67, -0.319, 0, 37.86, 70.59, 40, -1.37],
  [21.6, 428.94, -30.34, -0.26, 0, -52.19, 69.42, 40, -7.38],
  [22.8, 437.9, -20.17, -0.224, 0, -84.36, 64.14, 40, -30.25],
  [24, 440.9, -24.95, -0.227, 0, -57.34, 78.17, 40, -7.69],
  [25.2, 442.26, -40.87, -0.225, 0, -110.72, 75.98, 40, -0.07],
  [26.4, 444.04, -48.65, -0.216, 0, -74.78, 65.38, 40, -0.14],
  [27.6, 446.47, -47.14, -0.221, 0, -11.64, 64.11, 40, -5.63],
  [28.8, 479.18, -4.89, -0.114, 0, 67.16, 15.07, 40, -7.55],
  [30, 553, 28.35, 0.497, 0, 9.46, -3.2, 40, -0.44],
  [31.2, 205.43, 26.07, 0.661, 0, 0.07, -0.06, 40, 0],
  [32.4, 206.33, 26, 0.663, 0, 0, 0, 40, 0],
  [33.6, 207.63, 25.92, 0.661, 0, -0.03, 0.01, 40, 0],
  [34.8, 210.72, 24.65, 0.616, 0, 0.01, -0.01, 40, 0],
  [36, 216.7, 21.53, 0.469, 0, 0.01, 0, 40, 0],
  [37.2, 224.01, 19.05, 0.117, 0, 0.01, 0, 40, 0],
  [38.4, 232.64, 17.27, -0.589, 0, 0.01, 0, 40, 0],
  [39.6, 238.38, 16.27, -1.137, 0, 0, 0, 40, 0],
  [40, 240, 16, -1.301, 0, 0, 0, 40, 0]
];

/** Among the bubbles: p, az, el, ld, lw, mx, my, fov, roll, cx, cy, cz (what it looks at). */
/**
 * Either side of the flight among our galaxies (below): p, az, el, ld, lw, mx, my, fov, roll, cx, cy,
 * cz (what it looks at). Before it, close on the wall where the two bubbles touch; after it, the
 * whole island, where the flight comes out to.
 */
export const TOMA_COSMOS_MIRA: number[][] = [
  [18.0, 202.71, -23.8, -0.058, 0, 0, 0, 40.0, 0.0, 0.50363, 0.10945, -0.21895],
  [18.9, 203.19, -23.73, -0.067, 0, 0, 0, 40.0, 0.0, 0.50309, 0.10959, -0.22002],
  [19.0, 203.19, -23.73, -0.067, 0, 0, 0, 40.0, 0.0, 0.50309, 0.10959, -0.22002],
  // (and still there while the flight takes the camera from it, up to P_VUELO + 2.5 in index.ts: the
  // flight leaves from here, from rest. Diego, 17 Nov: before, this shot was already on its way to
  // the island, and the camera, half on each, fell nearly two decades in a beat and a half)
  [21.5, 203.19, -23.73, -0.067, 0, 0, 0, 40.0, 0.0, 0.50309, 0.10959, -0.22002],
  // (what it looks at from here to the act's end is a hair off the island's middle, as it was: the
  // seam with the last act is the same picture with exactly this)
  [27.0, 205.49, 26.0, 0.663, 0, 0, 0, 40.0, 0.0, -0.00026, 3e-05, -0.00035],
  [31.2, 205.49, 26.0, 0.663, 0, 0, 0, 40.0, 0.0, -0.00026, 3e-05, -0.00035]
];

/** The beat the flight leaves the wall, and the beats over which the island's shot takes it back. */
export const P_VUELO = 19.0;
export const P_ISLA: [number, number] = [28.7, 31.2];

export interface TravesiaCosmos {
  ruta: Ruta;
  t: { primera: number; cumulo: number; sale: number; isla: number };
}

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const D2R = THREE.MathUtils.degToRad;

/**
 * Type IV, the flight among our galaxies, composed (chasis/ruta.ts, CAMARA.md): one curve, one lens.
 * From the wall where the bubbles touch, in past the first galaxy, close; once round the far side of
 * the cluster along our filament, its galaxies turning by on the inside; and out the same way round,
 * up to where the whole island is in the frame. The gaze goes from the wall to ahead, to the cluster
 * while it goes round it and as it falls behind, and far out to the island's middle.
 *
 * @param g      our galaxies near the way (the act's `candidatas`)
 * @param inicio where the shot at the wall has the camera, and what it looks at
 * @param fin    where the island's shot has the camera (it looks at the island's middle, the origin)
 */
export function travesia(g: THREE.Vector3[], inicio: { pos: THREE.Vector3; mira: THREE.Vector3 }, fin: THREE.Vector3): TravesiaCosmos {
  const haciaMira = inicio.mira.clone().sub(inicio.pos).normalize();
  // The first galaxy, alone on the way in: under it, close.
  const primera = g[10].clone().add(V(0.013, -0.026, 0));
  const llega = primera.clone().sub(inicio.pos).normalize();
  // The cluster: eight galaxies along our filament. Round its middle, level, a little lower as it goes.
  const cumulo = [0, 1, 2, 3, 4, 6, 8, 9].reduce((c, i) => c.add(g[i]), V()).divideScalar(8);
  const R = 0.095;
  const enCumulo = (a: number, y: number) => cumulo.clone().add(V(R * Math.cos(D2R(a)), y, R * Math.sin(D2R(a))));
  const puntos: [THREE.Vector3, string?][] = [
    // Off the wall, straight at first along what it looks at.
    [inicio.pos.clone(), 'inicio'],
    [inicio.pos.clone().addScaledVector(haciaMira, 0.25)],
    [primera.clone().addScaledVector(llega, -0.3)],
    [primera.clone().addScaledVector(llega, -0.1)],
    [primera, 'primera'],
    // Once round the cluster's far side.
    [enCumulo(-50, 0.06), 'cumulo'],
    [enCumulo(-10, 0.04)],
    [enCumulo(30, 0.02)],
    [enCumulo(70, 0.0), 'lejos'],
    [enCumulo(110, -0.02)],
    [enCumulo(150, -0.03)],
    [enCumulo(190, -0.025), 'sale'],
    // Out the way it leaves the cluster, and up to the line the island is looked at along.
    [cumulo.clone().add(V(-0.1, 0.0, -0.18))],
    [cumulo.clone().add(V(-0.18, 0.09, -0.43))],
    [fin.clone().multiplyScalar(0.22)],
    [fin.clone().multiplyScalar(0.5)],
    [fin.clone(), 'isla'],
  ];
  const tl = new Timeline();
  tl.set({ gMuro: 1, gCum: 0, gIsla: 0, fov: 40, roll: 0 });
  const r = ruta(tl, {
    desde: P_VUELO,
    parte: 1.6,
    puntos,
    // (from the wall down to the first galaxy is nearly two decades: it takes the beats the cluster's
    // way round does for its, about three and a half of its distances a beat, and comes out a little
    // later to the island, inside the shot that takes it. Diego, 17 Nov: before, 1.9 and 3.6, and it
    // fell on the first galaxy at seven and a half)
    dura: [
      ['inicio', 'primera', 2.7],
      ['primera', 'cumulo', 0.9],
      ['cumulo', 'lejos', 1.8],
      ['lejos', 'sale', 1.8],
      ['sale', 'isla', 3.2],
    ],
    mundos: [0, 1, 3, 9, 4, 2, 8, 6, 10].map((i) => ({ pos: g[i], R: 0.012 })),
    miradas: [
      { pista: 'gMuro', a: inicio.mira },
      { pista: 'gCum', a: cumulo },
      { pista: 'gIsla', a: V() },
    ],
    decadas: true,
    tope: 0.8,
    alabeo: 6,
  });
  const t = { primera: r.en('primera'), cumulo: r.en('cumulo'), sale: r.en('sale'), isla: r.en('isla') };
  const k = (p: number, v: Record<string, number>) => tl.keyAt(p, v);
  // From the wall to ahead as it leaves; past the first galaxy, to the cluster while it goes round it.
  // Leaving, the gaze stays on the cluster as it falls behind (the galaxies it was among, smaller and
  // smaller, never an empty frame), and only far out, where the cluster and the island's middle are
  // almost the same way, eases over to the middle.
  k(P_VUELO, { gMuro: 1 });
  k(P_VUELO + 1.6, { gMuro: 0 });
  k(t.primera - 0.1, { gCum: 0 });
  k(t.cumulo + 0.5, { gCum: 0.8 });
  // (wholly on it before it is behind: turned only partly to something nearly behind, the gaze cannot
  // tell which way round to go, and shakes)
  k(t.sale - 1.0, { gCum: 0.8 });
  k(t.sale - 0.2, { gCum: 1 });
  k(t.sale + 1.6, { gIsla: 0 });
  k(t.sale + 3.2, { gIsla: 1 });
  return { ruta: r, t };
}
