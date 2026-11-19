import * as THREE from 'three';
import { Timeline } from '../../../estudios/timeline';
import { ruta, type Ruta } from '../../ruta';
import { S, P } from './mundo';

/**
 * The camera of the opening, composed (chasis/ruta.ts, CAMARA.md «Apertura»): one route, first person,
 * across the scales (`decadas`), one lens. One way out and one way in.
 *
 * From the point the thought became (the Sun), straight back with our radio as its bubble grows,
 * round it and up, never stopping, until the whole galaxy is below: the one wide shot, with the title,
 * turning slowly. Down to the neighbourhood in one curve, level as it comes in among the stars with
 * planets, and along the bend that threads them. Then it brakes and draws back, looking home: up only
 * to the neighbourhood, on the galaxy's outer side, the drop of all we have heard a speck by the Sun
 * against the sea of stars, the bulge on the horizon beyond it. It stays there, low in the disc, as
 * the wave of what should be there passes over and away to the horizon; and dives into the Sun ahead.
 *
 * Units: thousands of light years, the galaxy in the XZ plane, its centre at the origin.
 */

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Y = V(0, 1, 0);
const D2R = THREE.MathUtils.degToRad;
/** The way from `c` at azimuth `az`, elevation `el` (degrees; the shots' own: chasis/toma.ts). */
const rumbo = (az: number, el: number) => V(Math.cos(D2R(el)) * Math.sin(D2R(az)), Math.sin(D2R(el)), Math.cos(D2R(el)) * Math.cos(D2R(az)));
const desde = (c: THREE.Vector3, az: number, el: number, d: number) => c.clone().addScaledVector(rumbo(az, el), d);
const G = V();
const FOV = 48;

export interface TravesiaApertura {
  ruta: Ruta;
  /** The beat (this act's) it is at each of its places. */
  t: Record<'burbuja' | 'galaxia' | 'baja' | 'pase0' | 'pase1' | 'lejos' | 'vecindad' | 'quieto' | 'sol', number>;
}

/**
 * @param d0    how far from the Sun it starts (the frame the act comes in on)
 * @param pase  the bend that threads the systems with planets, and how high over it the flight goes
 * @param sistemas their stars (the flight is slower by each)
 */
export function travesia(d0: number, pase: THREE.Curve<THREE.Vector3>, alto: number, sistemas: THREE.Vector3[]): TravesiaApertura {
  // The galaxy seen whole: from above its centre, the Sun's side towards the camera.
  const T1 = desde(G, 40, 56, 108);
  const T2 = desde(G, 62, 42, 104);
  // Up from the Sun to there, on one line once far.
  const lejos = T1.clone().sub(S).normalize();
  // The neighbourhood seen from the galaxy's outer side, low over the disc: the Sun ahead, the bulge
  // on the horizon beyond it.
  const afuera = V(S.x, 0, S.z).normalize();
  const V1 = S.clone().addScaledVector(afuera, 1.4).addScaledVector(Y, 0.2);
  const V2 = V1.clone().addScaledVector(Y.clone().cross(afuera).normalize(), 0.08).addScaledVector(Y, -0.02);
  const enPase = (f: number) => pase.getPointAt(f).addScaledVector(Y, alto);
  const finPase = enPase(1);
  const aV1 = V1.clone().sub(finPase).normalize();
  const aSol = V2.clone().sub(S).normalize();

  const puntos: [THREE.Vector3, string?][] = [
    // Straight back from the Sun as our radio's bubble grows, round it and up: a point each beat, about
    // two of its radii out (the front grows at its own pace; nearer, the camera was inside the bubble,
    // where its shells do not show).
    // (straight back at first, round only once it is a little way off: a route stirs a little before
    // it leaves, and stirring sideways so near the Sun moved it off the first frame's middle)
    [desde(S, -52, 10, d0), 'voz'],
    [desde(S, -52, 10, 0.026), 'v1'],
    [desde(S, -47, 11, 0.08), 'v2'],
    [desde(S, -36, 13, 0.15), 'v3'],
    [desde(S, -20, 17, 0.24), 'v4'],
    [desde(S, -2, 22, 0.38), 'burbuja'],
    [desde(S, 25, 34, 0.75)],
    [desde(S, 45, 50, 2.6)],
    [S.clone().addScaledVector(lejos, 12)],
    [S.clone().addScaledVector(lejos, 40)],
    // The one wide shot, turning slowly the same way.
    [T1, 'galaxia'],
    [T2, 'gira'],
    // Down to the neighbourhood in one curve, level as it comes in behind the bend's start.
    [desde(P, 82, 42, 20), 'baja'],
    [desde(P, 86, 36, 9)],
    [desde(P, 89, 30, 2.7)],
    [desde(P, 92, 24, 0.8)],
    [desde(P, 94, 17, 0.25)],
    [desde(P, 95, 11, 0.07)],
    [desde(P, 96, 6, 0.02)],
    [desde(P, 96, 3, 0.006)],
    // Along the bend among the systems.
    ...[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map((f): [THREE.Vector3, string?] => [enPase(f), f === 0 ? 'pase0' : f === 1 ? 'pase1' : undefined]),
    // Braking, and on back up to the neighbourhood, looking home.
    ...[0.001, 0.004, 0.015, 0.06, 0.2].map((d): [THREE.Vector3, string?] => [finPase.clone().addScaledVector(aV1, d)]),
    [finPase.clone().addScaledVector(aV1, 0.6), 'lejos'],
    [V1, 'vecindad'],
    // Still, low in the disc, while the wave goes by.
    [V2, 'quieto'],
    // Into the Sun ahead.
    ...[0.5, 0.15, 0.05, 0.015].map((d): [THREE.Vector3, string?] => [S.clone().addScaledVector(aSol, d)]),
    [S.clone().addScaledVector(aSol, 0.0055), 'sol'],
  ];

  const tl = new Timeline();
  tl.set({ gS: 1, gG: 0, gP: 0, fov: 40, roll: 0 });
  const r = ruta(tl, {
    desde: 0,
    parte: 1.5,
    puntos,
    dura: [
      ['voz', 'v1', 0.25],
      ['v1', 'v2', 1.0],
      ['v2', 'v3', 1.0],
      ['v3', 'v4', 1.0],
      ['v4', 'burbuja', 1.0],
      ['burbuja', 'galaxia', 4.6],
      ['galaxia', 'gira', 4.4],
      ['gira', 'baja', 2.6],
      ['baja', 'pase0', 3.0],
      ['pase0', 'pase1', 6.0],
      ['pase1', 'lejos', 2.4],
      ['lejos', 'vecindad', 1.6],
      ['vecindad', 'quieto', 5.6],
      ['quieto', 'sol', 5.2],
    ],
    decadas: true,
    tope: 30,
    mundos: [{ pos: S, R: 0 }, { pos: P, R: 0 }, { pos: G, R: 0 }, ...sistemas.map((c) => ({ pos: c, R: 0 }))],
    miradas: [
      { pista: 'gS', a: S },
      { pista: 'gG', a: G },
      { pista: 'gP', a: P },
    ],
  });
  const t = {
    burbuja: r.en('burbuja'),
    galaxia: r.en('galaxia'),
    baja: r.en('baja'),
    pase0: r.en('pase0'),
    pase1: r.en('pase1'),
    lejos: r.en('lejos'),
    vecindad: r.en('vecindad'),
    quieto: r.en('quieto'),
    sol: r.en('sol'),
  };
  const k = (p: number, v: Record<string, number>) => tl.keyAt(p, v);
  // Home all the way out; the galaxy's middle only once far, where the two are a few degrees apart
  // (from nearer, the gaze swung off to it and the two closed up again: a look away and back); down,
  // to where it goes.
  k(t.galaxia - 1.0, { gG: 0 });
  k(t.galaxia + 0.4, { gG: 1 });
  k(t.galaxia + 0.4, { gS: 1 });
  k(t.galaxia + 1.0, { gS: 0 });
  k(t.baja - 2.6, { gG: 1, gP: 0 });
  k(t.baja - 1.0, { gP: 1 });
  k(t.baja - 0.6, { gG: 0 });
  // In among the stars, ahead along the bend.
  k(t.pase0 - 1.2, { gP: 1 });
  k(t.pase0 + 0.2, { gP: 0 });
  // Braking, it turns to look home, and stays on it, down to the dive.
  k(t.pase1 - 0.4, { gS: 0 });
  k(t.pase1 + 1.8, { gS: 1 });
  // One lens: the act's first frame's, opened once as it draws back.
  k(1.0, { fov: 40 });
  k(t.burbuja, { fov: FOV });
  return { ruta: r, t };
}
