import * as THREE from 'three';
import { Timeline } from '../../../estudios/timeline';
import { PASILLO_Z } from '../../../estudios/momentos-tierra';
import { ruta, type Ruta } from '../../ruta';
import { HORIZONTE, marcasSuelo, polar, salto } from '../despierta/camara';
import { ALTO, CABLE, CARA, DC, TU_EN, marcoSala, rutaSuave } from './mundo';
import { caraHacia } from '../../../estudios/remake';

/**
 * The camera of the Earth's act, composed (chasis/ruta.ts, CAMARA.md «Tierra»): one route, first
 * person, one lens. A V: down once, up once.
 *
 * It takes the leap out of the brain over (despierta/camara.ts) as it comes down onto the Gulf of
 * Aden; along the cable over the sea after the pulse, to Mumbai; once round over the city as it comes
 * down, into the data centre and along its aisle; out of it ahead, low over the lights to the point
 * among them in the Red Sea (the pause, «Hoy», low and slow); and up from there, never down again:
 * the day side at the limb as it rises, the curtain, then beside the cable up to the ring, and the one
 * pull-back, to the whole Earth with its ring, where the system's act begins.
 *
 * Units: Earth radii, the Earth at the origin turned by CARA (the hall in metres: `marcoSala`).
 */

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = caraHacia(CARA.lat, CARA.lon);
const FOV = 48;
/** How many beats before the act starts the route takes up the leap. */
const ANTES = 2.0;
/** Over the Earth (lat, lon) at `alt` radii. */
const sobre = (lat: number, lon: number, alt: number) => polar(lat, lon, 1 + alt);
/** Over the cable's way at route s (tierra/mundo.ts `rutaSuave`), at `alt` radii. */
const sobreRuta = (s: number, alt: number) => rutaSuave(s).setLength(1 + alt).applyQuaternion(Q);

export interface TravesiaTierra {
  ruta: Ruta;
  /** The beat (this act's) it is at each of its places. */
  t: Record<'aden' | 'bombay' | 'sala0' | 'sala' | 'sala1' | 'luces' | 'kar' | 'dub' | 'riy' | 'hoy' | 'hoy1' | 'dia' | 'cable0' | 'anillo' | 'fin', number>;
}

/** @param fin where the last shot stands (the whole Earth with its ring), where the route arrives */
export function travesia(fin: THREE.Vector3): TravesiaTierra {
  const s = salto();
  const c = s.t.llegada;
  const { enSala } = marcoSala(Q);
  const PZ = PASILLO_Z;
  const cW = polar(CABLE.lat, CABLE.lon, 1);
  const lado = V(0, 1, 0).cross(cW).normalize().multiplyScalar(0.011);
  /** Beside the cable, r from the Earth's centre. */
  const enCable = (r: number) => cW.clone().multiplyScalar(r).add(lado);
  const puntos: [THREE.Vector3, string?][] = [
    // The leap as it comes down (it is let go over the first beats of the act).
    [s.ruta.lugar(c - ANTES, V()), 'antes'],
    [s.ruta.lugar(c - ANTES / 2, V())],
    [s.ruta.lugar(c, V()), 'corte'],
    // Down onto the sea off Aden in one easy curve (bending right onto the cable's way), and along the
    // cable after its pulse, to Mumbai.
    [polar(10.0, 43.0, 1.12)],
    [sobre(11.8, 46.3, 0.05)],
    [sobreRuta(6.35, 0.04), 'aden'],
    [sobreRuta(6.7, 0.034)],
    [sobreRuta(7.05, 0.029)],
    [sobreRuta(7.4, 0.024)],
    // Down along it onto Mumbai, straight on down the hall's line (its aisles run the cable's way), on
    // one even slope. (Its points in steps of about ×3 towards the hall: a step much shorter than the
    // last broke the curve.)
    [enSala(-450000, 135000, PZ)],
    [enSala(-165000, 50000, PZ), 'bombay'],
    [enSala(-60000, 18000, PZ)],
    [enSala(-22000, 6500, PZ)],
    [enSala(-8000, 2400, PZ)],
    [enSala(-3000, 900, PZ)],
    [enSala(-1000, 300, PZ)],
    [enSala(-350, 100, PZ)],
    [enSala(-120, 33, PZ)],
    [enSala(-50, 11, PZ)],
    [enSala(-26, 3.5, PZ)],
    // Along the aisle (metres), and out of its far end ahead, climbing over the city's lights inland
    // (low and long at first: the city round the hall shows from 3.5 to 14 metres up, and a steep
    // climb through them switched it on at once).
    [enSala(-15, 1.6, PZ), 'sala0'],
    [enSala(0, 1.55, PZ), 'sala'],
    [enSala(15, 1.6, PZ), 'sala1'],
    [enSala(40, 3.5, PZ)],
    [enSala(80, 7, PZ)],
    [enSala(140, 13, PZ)],
    [enSala(220, 25, PZ)],
    [enSala(350, 55, PZ)],
    [enSala(600, 160, PZ)],
    [enSala(1500, 400, PZ)],
    [enSala(4000, 1100, PZ)],
    [enSala(12000, 3000, PZ)],
    // Up over India's lights, banking round to the north and the west once, wide (always turning left,
    // from here to the point); on along the lights of Gujarat, Karachi, the Gulf and Riyadh to the point
    // in the Red Sea.
    [enSala(37000, 5000, PZ)],
    [enSala(90000, 25000, PZ)],
    [sobre(19.9, 74.2, 0.011), 'luces'],
    [sobre(21.2, 73.9, 0.022)],
    [sobre(22.6, 72.4, 0.032)],
    [sobre(24.0, 69.5, 0.042)],
    [sobre(24.6, 66.0, 0.05), 'kar'],
    [sobre(25.3, 60.0, 0.058)],
    [sobre(25.3, 55.0, 0.06), 'dub'],
    [sobre(24.6, 47.5, 0.056), 'riy'],
    [sobre(23.6, 42.6, 0.05)],
    [sobre(23.0, 40.0, 0.045), 'hoy'],
    // (the pause: slowly on towards it, straight; it turns south only once it rises)
    [sobre(22.88, 39.45, 0.043)],
    [sobre(22.75, 38.9, 0.041), 'hoy1'],
    // Up and never down again: on west first, towards the day it looks at coming over the limb, then
    // round to the south (always left) high up, to the cable; the curtain on the way.
    [sobre(22.6, 37.6, 0.06)],
    [sobre(21.8, 35.0, 0.1)],
    [sobre(19, 31, 0.2)],
    [sobre(14, 28, 0.45), 'dia'],
    [sobre(8, 30, 0.8)],
    [sobre(3, 34, 1.1)],
    // Beside the cable up past the ring, the Earth below growing small as the factories climb past.
    [enCable(2.35), 'cable0'],
    [enCable(3.0)],
    [enCable(4.0)],
    [enCable(5.2)],
    [enCable(6.3)],
    [enCable(7.3), 'anillo'],
    // And out, once, to the whole Earth with its ring.
    [enCable(7.3).lerp(fin, 0.4).addScaledVector(fin.clone().normalize(), 2.5)],
    [fin.clone(), 'fin'],
  ];

  const tl = new Timeline();
  tl.set({ gH: 1, gDC: 0, gA: 0, gK: 0, gG: 0, gR: 0, gTu: 0, gDia: 0, gT: 0, sT: 1, sL: 0, fov: FOV, roll: 0 });
  const r = ruta(tl, {
    desde: -ANTES,
    puntos,
    dura: [
      ['antes', 'corte', ANTES],
      ['corte', 'aden', 2.6],
      ['aden', 'bombay', 3.8],
      ['bombay', 'sala0', 2.8],
      ['sala0', 'sala', 1.0],
      ['sala', 'sala1', 1.0],
      ['sala1', 'luces', 3.2],
      ['luces', 'kar', 1.4],
      ['kar', 'dub', 1.2],
      ['dub', 'riy', 0.9],
      ['riy', 'hoy', 0.9],
      ['hoy', 'hoy1', 3.2],
      ['hoy1', 'dia', 3.8],
      ['dia', 'cable0', 4.4],
      ['cable0', 'anillo', 8.4],
      ['anillo', 'fin', 4.3],
    ],
    decadas: true,
    mundos: marcasSuelo(puntos.map(([p]) => p)),
    miradas: [
      // (the lights on the horizon the leap looks at as it comes down)
      { pista: 'gH', a: HORIZONTE },
      { pista: 'gDC', a: marcoSala(Q).dcW },
      // (the lights it flies over on the way to the point: Ahmedabad, Karachi, Dubai, Riyadh)
      { pista: 'gA', a: polar(23.0, 72.6, 1) },
      { pista: 'gK', a: polar(24.9, 67.0, 1) },
      { pista: 'gG', a: polar(25.2, 55.3, 1) },
      { pista: 'gR', a: polar(24.7, 46.7, 1) },
      { pista: 'gTu', a: polar(TU_EN.lat, TU_EN.lon, 1.004) },
      // (rising: the night ground towards the Sun's side, the day coming over the limb beyond it)
      { pista: 'gDia', a: polar(8, 22, 1) },
      { pista: 'gT', a: V() },
    ],
    // (sL: an «up» to the west of the way down to the cable, far off so it hardly turns as it goes)
    suelos: [{ pista: 'sT', c: V() }, { pista: 'sL', c: polar(0, CABLE.lon + 94, 60) }],
  });
  const t = {
    aden: r.en('aden'),
    bombay: r.en('bombay'),
    sala0: r.en('sala0'),
    sala: r.en('sala'),
    sala1: r.en('sala1'),
    luces: r.en('luces'),
    kar: r.en('kar'),
    dub: r.en('dub'),
    riy: r.en('riy'),
    hoy: r.en('hoy'),
    hoy1: r.en('hoy1'),
    dia: r.en('dia'),
    cable0: r.en('cable0'),
    anillo: r.en('anillo'),
    fin: r.en('fin'),
  };
  const k = (p: number, v: Record<string, number>) => tl.keyAt(p, v);
  // The lights on the horizon as it comes down (as the leap looks); Mumbai ahead along the cable, the
  // way's end, and while it goes round over it; ahead into the aisle.
  k(t.aden - 0.8, { gDC: 0 });
  k(t.aden + 0.6, { gDC: 0.7 });
  k(t.aden + 1.0, { gH: 1 });
  k(t.aden + 1.8, { gH: 0 });
  k(t.sala0 - 1.2, { gDC: 0.7 });
  k(t.sala0 - 0.4, { gDC: 0 });
  // Out of the hall ahead over the lights inland; then, as it banks round, the lights ahead, one city
  // to the next while it is still ahead (each gone from the gaze before the way passes it), and the point.
  // (each next city's track up, over half a beat, before the last one's comes down)
  k(t.sala1 + 1.0, { gA: 0 });
  k(t.luces - 0.4, { gA: 0.8, gK: 0 });
  k(t.luces - 0.2, { gA: 0.8 });
  k(t.luces + 0.1, { gK: 0.8 });
  k(t.luces + 0.3, { gA: 0 });
  k(t.kar - 1.0, { gG: 0 });
  k(t.kar - 0.8, { gK: 0.8 });
  k(t.kar - 0.4, { gG: 0.8 });
  k(t.kar - 0.3, { gK: 0 });
  k(t.dub - 1.0, { gR: 0 });
  k(t.dub - 0.7, { gG: 0.8 });
  k(t.dub - 0.4, { gR: 0.8 });
  k(t.dub - 0.2, { gG: 0 });
  k(t.riy - 0.9, { gTu: 0 });
  k(t.riy - 0.6, { gR: 0.8 });
  k(t.riy - 0.2, { gTu: 0.85 });
  k(t.riy - 0.1, { gR: 0 });
  k(t.hoy1 - 0.6, { gTu: 0.85, gDia: 0 });
  // Rising: from the point straight to the night ground the day comes over beyond.
  k(t.hoy1 + 1.2, { gDia: 0.9 });
  k(t.hoy1 + 1.6, { gTu: 0 });
  // Towards the cable: to the whole Earth below, and on it as it climbs and pulls back. Heading south
  // and looking down, the ground's «up» ends at the south of the picture and the world's (north) at
  // its top: half a turn of the horizon either way. Swapping one for the other flipped it in under half
  // a beat (Diego, 17 Nov: «extremadamente abrupta» at 101). So «up» goes round by the west instead (the side it looks to as it rises, so never into the gaze),
  // one way, slowly: a quarter as the gaze goes down, the other quarter as it climbs.
  k(t.cable0 - 3.0, { gT: 0 });
  k(t.cable0 - 1.2, { gT: 1 });
  k(t.cable0 - 3.6, { sL: 0 });
  k(t.cable0 - 1.6, { sL: 1, sT: 1 });
  k(t.cable0 - 1.4, { sT: 0 });
  k(t.cable0 - 1.2, { sL: 1 });
  k(t.cable0 + 2.2, { sL: 0 });
  k(t.cable0 - 0.6, { gDia: 0.9 });
  k(t.cable0, { gDia: 0 });
  return { ruta: r, t };
}
