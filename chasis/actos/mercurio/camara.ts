import * as THREE from 'three';
import { Timeline } from '../../../estudios/timeline';
import { D_RIO, M, N_RIO, RM, VE, caminoRio, enRiel, enRielX } from '../../../estudios/interior';
import { ruta, type Ruta } from '../../ruta';
import type { Travesia } from '../sistema/camara';

/** The flight round the spark: p, az, el, ld, mx, my, fov (tools: claves, from the old chase). */
export const VUELO_MERCURIO: number[][] = [[1.2, 152.5, 25.1, 0.54, -3.7, -2.5, 44.0], [2.4, 150.4, 21.7, 0.362, -4.5, -2.8, 44.0], [3.6, 146.9, 21.1, 0.08, -3.5, -3.2, 44.0], [4.8, 141.9, 17.4, -0.208, 1.8, -3.6, 44.0], [6.0, 156.5, 13.7, -0.349, 7.0, -3.0, 44.0], [7.2, 184.1, 13.8, -0.36, 7.0, -3.0, 44.0], [8.4, 218.5, 15.9, -0.32, 5.5, -2.9, 44.0], [9.6, 233.9, 22.2, -0.157, -4.3, -2.1, 44.0], [10.8, 228.0, 25.4, 0.179, -7.1, -2.5, 44.0], [12.0, 214.3, 19.9, 0.661, -3.0, -2.7, 44.0], [13.2, 241.5, 16.5, 0.751, 0.8, -3.4, 43.9], [14.4, 260.5, 16.5, 0.239, 12.8, -8.2, 43.7], [15.6, 253.3, 10.6, -0.114, 29.1, -7.8, 47.1], [16.8, 279.6, 5.8, 0.054, 32.2, -2.4, 52.1], [18.0, 311.1, 2.8, 0.094, 33.1, 0.5, 53.7], [19.2, 344.5, -5.9, 0.099, 32.8, 7.2, 52.6], [20.4, 380.8, -12.5, 0.117, 31.6, 11.9, 50.4], [21.6, 434.3, -4.8, 0.226, 26.8, 5.8, 47.8], [22.8, 490.7, 8.6, 0.528, 14.9, -2.0, 45.2], [24.0, 529.9, 13.5, 0.836, 6.9, -2.9, 42.8], [25.2, 564.0, 15.0, 1.137, 2.8, -1.9, 40.3], [26.4, 596.4, 16.3, 1.439, 1.0, -1.2, 37.5], [27.6, 625.8, 17.5, 1.721, 0.4, -0.7, 34.9], [28.8, 650.0, 18.5, 1.96, 0.3, -0.5, 32.6], [30.0, 664.6, 19.1, 2.105, 0.4, -0.4, 31.1]];

/**
 * The camera of Mercury's act up to the swarm, composed (chasis/ruta.ts, CAMARA.md): the system's
 * flight goes on, one lens, to its handover to the written orbit round the Sun.
 *
 * Mercury half lit ahead, growing all the way down; down onto its rail as onto the Moon's (its ground
 * becomes «down»: the rail runs along its equator, so the horizon turns as it lands); fired along the
 * rail into its night; off its end into the river of rock, the Sun coming up over Mercury's limb; down
 * the river among its rock towards the Sun, and into the swarm on the way the orbit round the Sun goes
 * on by (that orbit, and the rest of the act, are the Sun's scene: CAMARA.md, «Sol»).
 */

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Y = V(0, 1, 0);
const FOV = 48;
/** How many beats before the act starts the route takes up the system's flight. */
const ANTES = 2.0;

export interface TravesiaMercurio {
  ruta: Ruta;
  /** The beat (this act's) it is at each of its places. */
  t: { mercurio: number; riel0: number; riel1: number; rio: number; orbita: number };
}

/**
 * @param llega  the system's flight (its beats are the system act's; it hands over at `llega.t.corte`)
 * @param orbita where the written orbit round the Sun has the camera at beat p (this act's), from `P_ORB` on
 * @param P_ORB  the beat the route meets that orbit
 */
export function travesia(llega: Travesia, orbita: (p: number) => THREE.Vector3, P_ORB: number): TravesiaMercurio {
  const c = llega.t.corte;
  const aVenus = VE.clone().sub(M).setY(0).normalize();
  // Round Mercury in its equator, the way its rail goes: `a` as the rail measures it (enRielX: 1.15 at
  // the rail's start, 0 at its end), r from its centre, y above its equator.
  const enMerc = (a: number, r: number, y: number) =>
    M.clone()
      .addScaledVector(N_RIO, Math.cos(a) * r)
      .addScaledVector(D_RIO, -Math.sin(a) * r)
      .addScaledVector(Y, y);
  // (where the system's flight points: Mercury seen from Venus' side)
  const aLlega = Math.atan2(-aVenus.dot(D_RIO), aVenus.dot(N_RIO));
  const enRio = (s: number) => caminoRio(s).addScaledVector(Y, 0.006);
  const puntos: [THREE.Vector3, string?][] = [
    // The system's flight as it comes, the same way (it is let go over the first beats of the act).
    [llega.ruta.lugar(c - ANTES, V()), 'antes'],
    [llega.ruta.lugar(c - ANTES / 2, V())],
    [llega.ruta.lugar(c, V()), 'corte'],
    // Mercury half lit ahead, growing all the way; in by its side and round it as it comes down, the
    // way the rail goes (once, the same way), onto the rail as a plane lands.
    [enMerc(aLlega, 3.0, 0.5)],
    [enMerc(aLlega + 0.25, 1.55, 0.24)],
    [enMerc(aLlega + 0.1, 0.95, 0.1), 'mercurio'],
    [enMerc(2.0, 0.64, 0.035)],
    [enMerc(1.7, RM * 1.004 + 0.08, 0.008)],
    [enRielX(-0.25, 0.022)],
    [enRiel(0, 0.006), 'riel0'],
    [enRiel(0.25, 0.006)],
    [enRiel(0.5, 0.006)],
    [enRiel(0.75, 0.006)],
    [enRiel(1, 0.006), 'riel1'],
    // Off its end into the river of rock, and down it towards the swarm.
    [enRio(0.006)],
    [enRio(0.03)],
    [enRio(0.08)],
    [enRio(0.16)],
    [enRio(0.26)],
    [enRio(0.38), 'rio'],
    [enRio(0.5)],
    [enRio(0.62)],
    [enRio(0.72)],
    // Into the swarm on the way the orbit round the Sun goes on by.
    [orbita(P_ORB), 'o0'],
    [orbita(P_ORB + 0.5), 'o1'],
    [orbita(P_ORB + 1.0), 'o2'],
    [orbita(P_ORB + 1.5), 'o3'],
    [orbita(P_ORB + 2.0), 'o4'],
    [orbita(P_ORB + 2.5), 'o5'],
  ];

  // Where it looks, besides ahead: every turn of the gaze is written here.
  const tl = new Timeline();
  tl.set({ gMe: 1, gS: 0, sM: 0, fov: FOV, roll: 0 });
  const r = ruta(tl, {
    desde: -ANTES,
    puntos,
    dura: [
      ['antes', 'corte', ANTES],
      ['corte', 'mercurio', 4.0],
      ['mercurio', 'riel0', 1.6],
      ['riel0', 'riel1', 1.8],
      ['riel1', 'rio', 3.9],
      ['rio', 'o0', 3.5],
      ['o0', 'o1', 0.5],
      ['o1', 'o2', 0.5],
      ['o2', 'o3', 0.5],
      ['o3', 'o4', 0.5],
      ['o4', 'o5', 0.5],
    ],
    acelera: ['riel0'],
    mundos: [
      { pos: M, R: RM },
      { pos: V(), R: 1 },
    ],
    miradas: [
      { pista: 'gMe', a: M },
      { pista: 'gS', a: V() },
    ],
    suelos: [{ pista: 'sM', c: M }],
  });
  const t = { mercurio: r.en('mercurio'), riel0: r.en('riel0'), riel1: r.en('riel1'), rio: r.en('rio'), orbita: r.en('o0') };
  const k = (p: number, v: Record<string, number>) => tl.keyAt(p, v);
  // Mercury as it comes (as the system's act already looks at it); as the way starts round it, ahead
  // to its limb and the rail (looking at its middle while going round it, the gaze swung away and back).
  k(t.mercurio - 0.9, { gMe: 1 });
  k(t.mercurio + 0.9, { gMe: 0 });
  // Its ground is «down» as it comes round it and lands (it banks into the turn), and long after it
  // leaves (the horizon turns back slowly).
  k(t.riel0 - 2.6, { sM: 0 });
  k(t.riel0 - 0.3, { sM: 1 });
  k(t.riel1 + 0.3, { sM: 1 });
  k(t.riel1 + 3.6, { sM: 0 });
  // Off the rail the Sun comes up over the limb ahead; down the river the gaze goes on turning to it.
  k(t.riel1 + 0.6, { gS: 0 });
  k(t.orbita, { gS: 0.6 });
  return { ruta: r, t };
}

/**
 * Round the Sun inside the swarm, and out (CAMARA.md, «Sol»; Diego: the Sun was hidden at the left
 * edge of the frame). The old keys went round a point beside the Sun where the spark used to be,
 * with the Sun 50° off the middle. Now the shot goes round the Sun itself (chasis/toma.ts), looking
 * at its middle, which sits `mx` degrees left of the frame's middle: the Sun fills the left of the
 * frame, its limb down the middle, the collectors crossing its face as the wall closes. It goes
 * round once, the way the river brought it (az only grows), a little nearer at the middle of the
 * turn (never inside the band the collectors fly in: from there the Sun's face is bare), then out through the wall as it closes: from outside, the Sun goes out behind it.
 * Going out it rises over the system (el 5 → 38), so the map of orbits opens from above and the Sun's
 * act comes back in from the north, down towards its pole: never back the way it went out (CAMARA.md,
 * rule 2; before, it went out and came back along the same line, the same picture both ways).
 *
 * Rows: beats after the moment «pared» starts, az, el, ld (log10 of the distance to the Sun's
 * middle), fov, mx. The act adds its last picture (far away, where the Sun's act takes over).
 */
export const ORBITA_ENJAMBRE: number[][] = [
  [3.6, 296, 4.5, 0.597, 48, -22],
  [4, 305, 4.5, 0.577, 48, -23.5],
  [4.8, 322, 5, 0.544, 49, -25],
  [5.6, 341, 5.5, 0.521, 50, -25.5],
  [6.4, 362, 6, 0.508, 51, -26],
  [7.4, 392, 6, 0.498, 52, -26],
  [8.6, 432, 5, 0.491, 52, -26],
  [9.8, 472, 3.5, 0.494, 52, -25.5],
  [10.8, 505, 3, 0.512, 51, -23],
  [11.8, 535, 3.5, 0.568, 49, -15],
  [12.6, 556, 6, 0.663, 47, -8],
  [13.8, 585, 11, 0.903, 44, -2],
  [15.2, 615, 18, 1.301, 40, 0],
  [17.2, 648, 28, 1.778, 36, 0],
  [19.2, 668, 36.5, 2.097, 32, 0]
];
