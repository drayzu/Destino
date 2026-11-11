import * as THREE from 'three';
import { S0 } from './mundo';

/**
 * The camera of the sail's act (CAMARA.md). Diego, 11 Nov: it works, but it turned too many times
 * (two and a half). Now it turns one way all through the act, and goes round only once:
 *
 * - In from the Sun's picture, past the Sun, straight to behind the sail (it no longer goes round
 *   the sail on the way in), and stays behind it while it gains a fifth of the speed of light; the
 *   lens goes once to the one it travels with, then opens for the effect.
 * - Once round the sail: ahead of it looking back home («La luz es lenta»), and on round to behind it
 *   again as Alpha Centauri comes up and the sail opens. (The turn that was, mirrored, so that it
 *   ends on the side the ship is seen from.)
 * - Out to the map on that same side (the Sun to the left, Alpha Centauri to the right); down from
 *   the map straight to the ship as it arrives, at its bow; along its flank from bow to stern, close
 *   (it no longer crosses its bow, nor goes stern, bow, stern); and back once to see it whole, where
 *   the galaxy takes over.
 */

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** A place on the ship (along its spine, −0.5 stern … 0.5 bow), where it comes to rest. */
const enNave = (z: number) => V(0, 0, z).applyAxisAngle(V(0, 1, 0), 0.15).add(V(0.9, 0.1, 0.8));
/** The middle of the way between the two stars, as the map frames it. */
const MEDIO = V(-1.5, -2.6, -29);
const O = V();
const entre = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);
const fila = (p: number, az: number, el: number, ld: number, fov: number, c: THREE.Vector3 = O, mx = 0, my = 0, roll = 0) => [p, az, el, ld, 0, mx, my, fov, roll, c.x, c.y, c.z];
const PROA = enNave(0.5);

/** The act's shot: p, az, el, ld, lw, mx, my, fov, roll, cx, cy, cz (what it looks at). */
export const TOMA_VELA: number[][] = [
  // From the Sun's picture, past the Sun, to behind the sail.
  fila(0, 106.56, 30, 2.2, 34, S0, -0.02),
  fila(1.2, 125, 24, 1.55, 38),
  fila(2.4, 150, 17, 0.75, 43),
  fila(3.6, 175, 12, -0.1, 47),
  fila(4.8, 190, 10, -0.7, 48),
  // Behind it, beside the beam, closing in as it gains its speed; the lens opens.
  fila(6, 196, 9.2, -0.95, 48),
  fila(7.2, 199, 8.6, -1.08, 51),
  fila(8.4, 201.5, 8, -1.15, 56),
  fila(9.6, 203.5, 7.5, -1.19, 61),
  fila(10.8, 205, 7.2, -1.2, 64),
  // Once round the sail (`mx`, `my`: the gaze leading the turn, between the sail and home).
  fila(12, 206.3, 7.09, -1.195, 64.44),
  fila(13.2, 254.93, 10.73, -1.01, 59.4, O, 3.02, 0.05),
  fila(14.4, 299.09, 14.94, -0.806, 54.23, O, 11.53, -1.78),
  fila(15.6, 335.7, 18.54, -0.646, 50.83, O, 8.87, -5.59),
  fila(16.8, 368.63, 21.24, -0.532, 48.6, O, -4.3, -8.03),
  fila(18, 401.31, 21.59, -0.501, 48.3, O, -19.15, -8.04),
  fila(19.2, 433.63, 20.21, -0.5, 49, O, -24.86, -4.56),
  fila(20.4, 468.52, 18.52, -0.501, 49.8, O, -11.6, 0.17),
  fila(21.6, 515.35, 17.22, -0.527, 50, O, -0.82, 0.17),
  fila(22.8, 563.1, 16.28, -0.577, 50),
  // Out to the map: both stars and the way between them.
  fila(24, 580.22, 16.36, -0.437, 49.06),
  fila(25.2, 593.49, 18.02, 0.335, 44.61),
  fila(26.4, 611.32, 20.35, 1.411, 38.41, entre(O, MEDIO, 0.04)),
  fila(27.6, 622.33, 21.78, 2.074, 34.59, entre(O, MEDIO, 0.75)),
  fila(28.8, 624.33, 22, 2.175, 34, MEDIO),
  fila(30, 626.5, 22, 2.176, 34, MEDIO),
  fila(31.6, 630, 22, 2.176, 34, MEDIO),
  // Down from the map to where the ship arrives: its bow, three-quarters from ahead.
  fila(32.8, 634, 21.5, 2.0, 34.5, entre(MEDIO, PROA, 0.35)),
  fila(34.0, 641, 20.5, 1.3, 36, entre(MEDIO, PROA, 0.88)),
  fila(35.2, 649, 19.5, 0.6, 38, PROA),
  fila(36.4, 655, 19, 0.15, 39.5, PROA),
  fila(37.6, 658, 19, -0.08, 40, PROA),
  // Along its flank, close: the rings turning past, the radiators, the drive.
  fila(39.6, 654, 17, -0.2, 40, enNave(0.38)),
  fila(41.6, 646, 14.5, -0.36, 40, enNave(0.2)),
  fila(43.6, 638, 12.5, -0.47, 40, enNave(0)),
  fila(45.6, 630, 11.5, -0.5, 40, enNave(-0.22)),
  fila(47.2, 625, 11.5, -0.42, 40, enNave(-0.4)),
  // Back once, to see it whole from beside it: the galaxy takes over from here.
  fila(49.0, 625, 13, -0.1, 40, enNave(-0.15)),
  fila(50.6, 625, 14, 0.097, 40, enNave(0), -0.33, 0.23, 0.14),
];
