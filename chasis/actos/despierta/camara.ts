import * as THREE from 'three';
import { Timeline } from '../../../estudios/timeline';
import { caraHacia, dirLatLon } from '../../../estudios/remake';
import { CARA } from '../tierra/mundo';
import { ruta, type Ruta } from '../../ruta';

/**
 * The leap out of the brain (moment 14), composed (chasis/ruta.ts, CAMARA.md «Despierta»): one route,
 * first person, from the point in the brain where the flight rests, straight back out as its network
 * becomes the night Earth's lights, through the ground and up over Arabia, the night face below; and
 * without stopping, down in the same curve, once round the Red Sea, onto the Gulf of Aden, where the
 * Earth's act goes on with it (tierra/camara.ts takes this route over).
 *
 * Units: Earth radii, the Earth at the origin turned by CARA (the brain is drawn the size of the Earth).
 */

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = caraHacia(CARA.lat, CARA.lon);
/** Over the Earth (lat, lon), r from its centre. */
export const polar = (lat: number, lon: number, r: number) => dirLatLon(lat, lon).applyQuaternion(Q).multiplyScalar(r);

/** Where the leap looks as it comes down: the lights of Oman and the Gulf on the horizon ahead (the
 * Earth's act goes on looking there, tierra/camara.ts). */
export const HORIZONTE = polar(22, 56, 1);

/** The point in the brain, and where the flight through it rests (index.ts: its last knot). */
export const TU = V(0, 0.02, 0.04);
export const ULTIMO = V(0.1, 0.05, 0.13);
/** The act's beats: «Ocho mil millones» begins where the flight rests, and the act ends (index.ts checks them). */
export const OCHO = 15.4;
export const FIN = 21.4;

/**
 * Marks on the ground under a way, for its pace (chasis/ruta.ts `decadas` goes by the distance to the
 * nearest world, and the Earth is one big world: low over it, the distance to its centre says nothing).
 * Under each bit of the way at r(2 − r) from the centre, so each is about height × r away: the height
 * down low, the distance to the centre from two radii out. From point `desde` on.
 */
export function marcasSuelo(puntos: THREE.Vector3[], desde = 0): { pos: THREE.Vector3; R: number }[] {
  const curva = new THREE.CatmullRomCurve3(puntos, false, 'centripetal');
  const POR = 1500;
  const n = puntos.length - 1;
  const out: { pos: THREE.Vector3; R: number }[] = [];
  const q = V();
  let ultima: THREE.Vector3 | null = null;
  for (let k = desde * POR; k <= n * POR; k++) {
    curva.getPoint(k / (n * POR), q);
    const r = q.length();
    const rho = r >= 2 ? 0 : r * (2 - r);
    const f = r - rho;
    const m = q.clone().setLength(rho);
    if (!ultima || m.distanceTo(ultima) > 0.35 * f) {
      out.push({ pos: m, R: 0 });
      ultima = m;
    }
  }
  return out;
}

export interface Salto {
  ruta: Ruta;
  /** The beat (this act's) it is at each of its places, and the one it leaves the point at. */
  t: { sale: number; fuera: number; llegada: number };
}

let hecho: Salto | null = null;
export function salto(): Salto {
  if (hecho) return hecho;
  const atras = ULTIMO.clone().sub(TU).normalize();
  // (backing away from the point, but not down the line the flight came in by: off to the side it is
  // going to turn to, or it went in and straight back out)
  const hacia = polar(31, 64, 1).normalize();
  const lado = hacia.clone().addScaledVector(atras, -hacia.dot(atras)).normalize();
  const puntos: [THREE.Vector3, string?][] = [
    // Back out of the brain, from rest, turning west as it goes (its network becomes the lights).
    [ULTIMO.clone(), 'cerebro'],
    [ULTIMO.clone().addScaledVector(atras, 0.07).addScaledVector(lado, 0.07)],
    [polar(32, 78, 0.5)],
    [polar(31, 64, 0.85)],
    // Through the ground over Iran, and up over Arabia: the night face below.
    [polar(29, 54, 1.2)],
    [polar(26, 44, 1.65), 'fuera'],
    // Down in the same curve, once round the Red Sea, onto the Gulf of Aden.
    [polar(19, 37.5, 1.64)],
    [polar(12, 37.5, 1.48)],
    [polar(8, 40, 1.3), 'llegada'],
    [polar(10, 44, 1.12)],
    [polar(12, 47, 1.05)],
  ];
  const tl = new Timeline();
  tl.set({ gTu: 1, gT: 0, gH: 0, sT: 0, fov: 40, roll: 0 });
  const r = ruta(tl, {
    // (from rest a little after the flight comes to rest there: a route's pace is smoothed over about
    // half a beat, so it stirs a little before it leaves, and the flight still coming in met it)
    desde: OCHO + 0.4,
    parte: 1.2,
    puntos,
    dura: [
      ['cerebro', 'fuera', 2.0],
      ['fuera', 'llegada', 3.0],
    ],
    decadas: true,
    mundos: [{ pos: TU, R: 0 }, ...marcasSuelo(puntos.map(([p]) => p), 5)],
    miradas: [
      { pista: 'gTu', a: TU },
      { pista: 'gT', a: V() },
      { pista: 'gH', a: HORIZONTE },
    ],
    suelos: [{ pista: 'sT', c: V() }],
  });
  const t = { sale: OCHO + 0.4, fuera: r.en('fuera'), llegada: r.en('llegada') };
  const k = (p: number, v: Record<string, number>) => tl.keyAt(p, v);
  // The point as the flight left it; the Earth its network becomes; then straight to the lights on the
  // horizon ahead as it comes down.
  // (all on the point until all on the Earth: backing away, «ahead» is right behind the point, and half
  // way between two opposite looks the gaze has no way to turn and spins)
  k(OCHO + 0.4, { gTu: 1, gT: 0 });
  k(OCHO + 1.4, { gT: 1 });
  k(OCHO + 1.6, { gTu: 1 });
  k(OCHO + 2.0, { gTu: 0 });
  k(t.llegada - 2.6, { gT: 1, gH: 0 });
  k(t.llegada - 1.2, { gH: 1 });
  k(t.llegada - 0.8, { gT: 0 });
  // «Up» the world's while it looks at the Earth's middle (the ground's «up» would be the gaze itself);
  // its ground's once it looks ahead to the horizon.
  k(t.llegada - 1.6, { sT: 0 });
  k(t.llegada - 0.4, { sT: 1 });
  // One lens: the flight's, opened once as it comes out to the one the Earth's act travels with.
  k(OCHO + 1.0, { fov: 40 });
  k(t.fuera, { fov: 48 });
  hecho = { ruta: r, t };
  return hecho;
}
