import type { Timeline } from '../../../estudios/timeline';

/**
 * The camera of the Sun's act (CAMARA.md, «Sol»; Diego, 11 Nov: one of the work's main scenes, the
 * Sun has to be present). A shot round the Sun (chasis/toma.ts), which it now goes into: before, it
 * stayed outside the swarm all the act, where the Sun is a dim ember behind its collectors.
 *
 * - In (0–3.4): from Mercury's last picture, high over the system's north, down to the swarm and
 *   its pole (Mercury's act went out low on the other side: it never comes back the way it went).
 *   The gaze leaves the Sun's middle for its pole all the way in, one turn: the Sun sinks in the
 *   frame and the jet rises over it (going out, the Sun was centred: coming in, it is not the same).
 * - Into the light (3.4–5): through the wall of collectors; inside, the Sun blazes. The gaze lifts
 *   off its middle to its northern horizon: the Sun is the ground now, and over that horizon the jet
 *   off its pole stands like a pillar.
 * - Low over the Sun towards its pole (5–7.4), the pillar growing ahead. (Never nearer the jet's
 *   axis than a solar radius: inside its plume the grains burn the whole frame white.)
 * - Round the pole, beside its pillar rather than over it (from above, near its base, it burns white), and up (7.4–10), the pillar ahead all the while, north always up (turning the
 *   gaze's heading here rolled the picture 30°); out of the swarm before the mirror lights, so that it
 *   lights as a dome beyond the whole Sun (from inside the jet's plume it was a white blur).
 * - Back to beside it (10–15): the Sun moves away from its mirror, its thread behind it.
 * - On round and out (15–20.6) to the act's last picture (the sail's act starts on it: unchanged).
 *
 * Rows: p, az, el, ld (log10 of the distance to the Sun's middle, which the act moves), pitch (−90:
 * at the Sun's middle; nearer 0: towards its horizon), yaw (90: north up; less: the gaze turned to
 * the east, the way it goes round), fov, mx, my, roll. It goes round one way (az only falls).
 */
export const CAMARA_SOL: number[][] = [
  [0, -43.4486, 38, 2.2267, -90, 90, 30, -0.0261, 0.0454, 0.1422],
  [1.4, -43.5, 37.5, 1.5, -85, 90, 33, 0, 0, 0],
  [2.6, -43.8, 35.5, 0.85, -79, 90, 38, 0, 0, 0],
  [3.4, -44.5, 32, 0.52, -74, 90, 43, 0, 0, 0],
  [4.2, -46, 29.5, 0.33, -65, 90, 46, 0, 0, 0],
  [5.0, -48, 31, 0.28, -54, 90, 48, 0, 0, 0],
  [5.8, -51, 38, 0.275, -51, 90, 48, 0, 0, 0],
  [6.6, -56, 45, 0.29, -52, 90, 48, 0, 0, 0],
  [7.4, -65, 48, 0.36, -59, 90, 48, 0, 0, 0],
  [8.2, -80, 49, 0.48, -68, 90, 47, 0, 0, 0],
  [9.0, -97, 48, 0.62, -77, 90, 46, 0, 0, 0],
  [9.8, -113, 45, 0.76, -84, 90, 45, 0, 0, 0],
  [10.8, -130, 39, 0.9, -89, 90, 44, 0, 0, 0],
  [11.8, -146, 30, 1.0, -90, 90, 43, 0, 0, 0],
  [13.0, -160, 22, 1.08, -90, 90, 40, 0, 0, 0],
  [15.0, -172, 18, 1.15, -90, 90, 39, 0, 0, 0],
  [16.6, -195, 20, 1.45, -90, 90, 37.5, 0, 0, 0],
  [18.2, -228, 25, 1.85, -90, 90, 36, 0, 0, 0],
  [19.6, -248, 29, 2.12, -90, 90, 34.5, 0, 0, 0],
  [20.6, -253.45, 30, 2.2, -90, 90, 34, -0.02, 0, 0],
];

const PISTAS = ['az', 'el', 'ld', 'pitch', 'yaw', 'fov', 'mx', 'my', 'roll'] as const;

/** Writes the act's camera over whatever keys those tracks had (and rides no guide: `lw` 0). */
export function escribirCamara(tl: Timeline, filas: readonly (readonly number[])[]) {
  tl.quitar([...PISTAS, 'lw'], filas[0][0], filas[filas.length - 1][0]);
  for (const f of filas) tl.keyAt(f[0], { ...Object.fromEntries(PISTAS.map((k, j) => [k, f[j + 1]])), lw: 0 });
}
