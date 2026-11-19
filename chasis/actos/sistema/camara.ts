import * as THREE from 'three';
import { Timeline } from '../../../estudios/timeline';
import { E, FIN_RIEL_LUNA, LUNA, M, MA, N_LUNA, RE, RL, RM, RMA, RV, SOL_V, U_LUNA, VE, enRielLuna } from '../../../estudios/interior';
import { ruta, type Ruta } from '../../ruta';

/**
 * The camera of the inner system, composed (chasis/ruta.ts): one flight, first person, from the map
 * to the handover to Mercury's act, with one lens.
 *
 * From the map it does not go back to where it was: it dives into the map, towards the Earth, round
 * its dusk side as it levels out, the Moon ahead; down onto the Moon's rail and along it, fired
 * straight at Mars; once round Mars behind it (the Sun goes behind it and comes out; the mirrors under
 * its pole), always the same way; across to Venus and round its night side the other way (the parasol
 * over the Sun, the cities' lights); and on towards Mercury, where Mercury's act takes it with the
 * same picture.
 */

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Y = V(0, 1, 0);
const D2R = THREE.MathUtils.degToRad;

/** The map: everything in one frame (centred between the Sun and Mars), from where the flight leaves. */
export const MAPA = {
  c: V(20, 0, -14),
  az: -30,
  el: 50,
  ld: Math.log10(105),
  fov: 36,
};
/** The beat the flight leaves the map, and the beats it takes to gain its pace. */
export const DESDE = 8.0;
const PARTE = 3.0;
const FOV = 48;

export interface Travesia {
  ruta: Ruta;
  /** The beat (the system act's) it is at each of its places. */
  t: {
    tierra: number;
    riel0: number;
    riel1: number;
    marte: number;
    marteB: number;
    marte2: number;
    venus: number;
    venusB: number;
    venus2: number;
    corte: number;
  };
}

let hecha: Travesia | null = null;
export function travesia(): Travesia {
  if (hecha) return hecha;
  const sM = MA.clone().negate().setY(0).normalize();
  const lM = Y.clone().cross(sM).normalize();
  const enMarte = (az: number, r: number, y: number) =>
    MA.clone()
      .addScaledVector(sM, Math.cos(D2R(az)) * r)
      .addScaledVector(lM, Math.sin(D2R(az)) * r)
      .addScaledVector(Y, y);
  const sV = SOL_V.clone().setY(0).normalize();
  const lV = Y.clone().cross(sV).normalize();
  const enVenus = (az: number, el: number, r: number) =>
    VE.clone()
      .addScaledVector(sV, Math.cos(D2R(az)) * Math.cos(D2R(el)) * r)
      .addScaledVector(lV, Math.sin(D2R(az)) * Math.cos(D2R(el)) * r)
      .addScaledVector(Y, Math.sin(D2R(el)) * r);
  const enTierra = (x: number, y: number, z: number) => E.clone().add(V(x, y, z));

  const inicio = MAPA.c.clone().addScaledVector(V(Math.cos(D2R(MAPA.el)) * Math.sin(D2R(MAPA.az)), Math.sin(D2R(MAPA.el)), Math.cos(D2R(MAPA.el)) * Math.cos(D2R(MAPA.az))), Math.pow(10, MAPA.ld));
  const aVenus = VE.clone().sub(M).setY(0).normalize();
  const puntos: [THREE.Vector3, string?][] = [
    // Down from the map, levelling out round the Earth's dusk side, the Moon ahead.
    [inicio, 'inicio'],
    [enTierra(-2.1, 2.5, 1.4)],
    [enTierra(-0.22, 0.45, -0.71), 'tierra'],
    [enTierra(0.5, 0.4, -0.42)],
    // Onto the Moon's rail from the side that faces the Earth, as a plane lands; along it, and off its end.
    [LUNA.clone().addScaledVector(U_LUNA, -0.32).addScaledVector(N_LUNA, 0.03)],
    [enRielLuna(-0.7, 0.045)],
    [enRielLuna(-0.35, 0.02)],
    [enRielLuna(0, 0.009), 'riel0'],
    [enRielLuna(0.2, 0.007)],
    [enRielLuna(0.4, 0.007)],
    [enRielLuna(0.6, 0.007)],
    [enRielLuna(0.8, 0.007)],
    [enRielLuna(1, 0.006), 'riel1'],
    [FIN_RIEL_LUNA.clone().addScaledVector(U_LUNA, 0.1).addScaledVector(N_LUNA, 0.012)],
    [FIN_RIEL_LUNA.clone().addScaledVector(U_LUNA, 0.6).addScaledVector(N_LUNA, 0.06)],
    // Across to Mars and once round it, behind it, dipping under its south where the mirrors are.
    [LUNA.clone().lerp(MA, 0.3).addScaledVector(Y, 0.6)],
    [enMarte(-60, 4.0, 0.3)],
    [enMarte(-80, 1.8, 0.15)],
    [enMarte(-105, 0.95, 0.08), 'marte'],
    [enMarte(-135, 0.62, 0.02)],
    [enMarte(-165, 0.42, -0.03)],
    [enMarte(-195, 0.33, -0.06), 'marteB'],
    [enMarte(-225, 0.34, -0.07)],
    [enMarte(-255, 0.4, -0.05)],
    [enMarte(-295, 0.54, 0.0)],
    [enMarte(-340, 0.85, 0.08), 'marte2'],
    [enMarte(-372, 1.6, 0.12)],
    [enMarte(-388, 3.4, 0.15)],
    // Across to Venus and round its night side, the other way (never between it and its parasol).
    [MA.clone().lerp(VE, 0.5).addScaledVector(Y, 1.6)],
    [enVenus(72, 7, RV * 13)],
    [enVenus(84, 8, RV * 7.5)],
    [enVenus(104, 8, RV * 4.2), 'venus'],
    [enVenus(135, 6, RV * 2.9)],
    [enVenus(165, 4, RV * 2.6)],
    [enVenus(192, 4, RV * 2.2)],
    [enVenus(215, 6, RV * 1.7), 'venusB'],
    [enVenus(235, 10, RV * 1.5)],
    [enVenus(252, 16, RV * 1.7)],
    [enVenus(266, 22, RV * 2.45), 'venus2'],
    [enVenus(276, 28, RV * 3.6)],
    [enVenus(284, 34, RV * 6)],
    // On towards Mercury (the way Mercury's act goes on by, estudios/vuelo.ts).
    [VE.clone().lerp(M, 0.5).addScaledVector(Y, 1.4), 'corte'],
    [M.clone().addScaledVector(aVenus, 3.0).addScaledVector(Y, 0.5), 'fin'],
    [M.clone().addScaledVector(aVenus, 1.0).addScaledVector(Y, 0.14)],
  ];

  // Where it looks, besides ahead: every turn of the gaze is written here.
  const tl = new Timeline();
  tl.set({ gT: 0, gL: 0, gMa: 0, gV: 0, gMe: 0, gF: 0, sL: 0, fov: FOV, roll: 0 });
  const r = ruta(tl, {
    desde: DESDE,
    parte: PARTE,
    puntos,
    dura: [
      ['inicio', 'tierra', 5.0],
      ['tierra', 'riel0', 3.8],
      ['riel0', 'riel1', 2.0],
      ['riel1', 'marte', 3.5],
      ['marte', 'marteB', 4.2],
      ['marteB', 'marte2', 4.6],
      ['marte2', 'venus', 4.0],
      ['venus', 'venusB', 4.4],
      ['venusB', 'venus2', 4.0],
      ['venus2', 'corte', 3.2],
      ['corte', 'fin', 3.4],
    ],
    acelera: ['riel0'],
    mundos: [
      { pos: E, R: RE },
      { pos: LUNA, R: RL },
      { pos: MA, R: RMA },
      { pos: VE, R: RV },
      { pos: M, R: RM },
      { pos: V(), R: 1 },
    ],
    miradas: [
      { pista: 'gT', a: E },
      { pista: 'gL', a: LUNA },
      { pista: 'gMa', a: MA.clone().addScaledVector(Y, -0.05) },
      { pista: 'gV', a: VE },
      { pista: 'gMe', a: M },
      // (a little beyond Mercury on the line from the Sun: on the screen, always Mercury's side away from it)
      { pista: 'gF', a: M.clone().multiplyScalar(1.06) },
    ],
    suelos: [{ pista: 'sL', c: LUNA }],
  });
  const t = {
    tierra: r.en('tierra'),
    riel0: r.en('riel0'),
    riel1: r.en('riel1'),
    marte: r.en('marte'),
    marteB: r.en('marteB'),
    marte2: r.en('marte2'),
    venus: r.en('venus'),
    venusB: r.en('venusB'),
    venus2: r.en('venus2'),
    corte: r.en('corte'),
  };
  const k = (p: number, v: Record<string, number>) => tl.keyAt(p, v);
  // Every turn of the gaze goes straight from one thing to the next (the next one's track rises before the
  // last one's falls: a later track wins), never through «ahead» in between: that is a look away and back.
  // The Earth all the way down; as it levels out beside it, across to the Moon.
  k(DESDE, { gT: 1 });
  k(t.tierra - 1.6, { gT: 1, gL: 0 });
  k(t.tierra + 0.8, { gL: 0.8 });
  k(t.tierra + 1.6, { gT: 0 });
  // Over the Moon its ground is «down»; coming onto the rail it looks along it, where Mars is.
  k(t.riel0 - 2.2, { sL: 0 });
  k(t.riel0 - 1.6, { gL: 0.8, gMa: 0 });
  k(t.riel0 - 0.4, { sL: 1 });
  k(t.riel0 + 0.2, { gMa: 1 });
  k(t.riel0 + 0.8, { gL: 0 });
  k(t.riel1 + 0.2, { sL: 1 });
  k(t.riel1 + 1.8, { sL: 0 });
  // Mars ahead all the crossing; beside it while it goes round; then across to Venus.
  k(t.marte - 1.2, { gMa: 1 });
  k(t.marte + 0.6, { gMa: 0.85 });
  // (at its lowest, behind it, the gaze eases ahead to the limb the Sun comes out over)
  k(t.marteB - 0.6, { gMa: 0.7 });
  k(t.marteB + 2.2, { gMa: 0.7 });
  k(t.marte2 - 1.2, { gMa: 0.85, gV: 0 });
  k(t.marte2 + 0.8, { gV: 1 });
  k(t.marte2 + 1.6, { gMa: 0 });
  // Venus the same; then Mercury, where the way goes on.
  k(t.venus - 1.2, { gV: 1 });
  k(t.venus + 0.6, { gV: 0.82 });
  // (behind it, all its rim in the frame; then down towards the limb the Sun comes out over, the gaze easing ahead to it)
  k(t.venusB - 0.8, { gV: 0.82 });
  k(t.venusB + 1.0, { gV: 0.62 });
  k(t.venusB + 2.2, { gV: 0.62 });
  // As the Sun comes up beside the parasol, one slow turn from Venus' limb on to Mercury, which passes
  // over the Sun on the way and lets it go (Diego, 17 Nov: before, the gaze went back to Venus and then
  // swung to Mercury at 62°/beat; and the Sun is the moment as it rises, not after it: past 161, on).
  k(t.venus2 - 2.2, { gV: 0.62, gMe: 0 });
  k(t.venus2 + 0.4, { gV: 0 });
  k(t.venus2 + 0.8, { gMe: 1 });
  // (Mercury a little to the side, so the Sun goes out past the frame's edge once and stays out: on
  // Mercury itself it sat on the edge 162–164 and its limb peeped in and out; by the cut it is far out,
  // and the gaze is on Mercury again, as Mercury's act takes it)
  k(t.venus2 - 2.2, { gF: 0 });
  k(t.venus2 + 0.8, { gF: 1 });
  k(t.venus2 + 1.6, { gF: 1 });
  k(t.corte - 0.8, { gF: 0 });
  hecha = { ruta: r, t };
  return hecha;
}
