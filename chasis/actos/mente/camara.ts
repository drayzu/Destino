import * as THREE from 'three';
import { Timeline } from '../../../estudios/timeline';
import { ruta, type Ruta } from '../../ruta';

/**
 * The camera of the thought, composed (chasis/ruta.ts, CAMARA.md «Mente»): one route, first person,
 * one lens (40°, the next act's first frame's).
 *
 * In close on the point as the network grows round it; past it, through its dendrites, and on through
 * the network in one wide, gentle curve (it does not go through each neuron: they warm as the way goes
 * by them), faster and faster, evenly; out of it still turning the same way, the gaze coming round
 * once, slowly, onto the network, until it is a point far away (the next act's Sun).
 *
 * Units: about a neuron's reach; «tú» at the origin.
 */

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Y = V(0, 1, 0);
const D2R = THREE.MathUtils.degToRad;
const rumbo = (az: number, el: number) => V(Math.cos(D2R(el)) * Math.sin(D2R(az)), Math.sin(D2R(el)), Math.cos(D2R(el)) * Math.cos(D2R(az)));
/** How far the act's last frame is from the network's middle (the seam with the Sun: `salida`). */
export const LEJOS = 90;
/** The way through the network: its steps, the turn at each (some 15° in all: never more than 25° in four beats, with the way out it leans into at its edge), and the beats it is at
 * each, from the point on: its pace grows evenly, from about 0.6 a beat to 3 (a step a neuron). */
const PASO = 1.25;
const GIRO = 2.5;
const EN_PASO = [1.39, 0.89, 0.72, 0.61, 0.55, 0.5];

export interface TravesiaMente {
  ruta: Ruta;
  /** The way inside the network (where the axon you run along is drawn, round the camera). */
  dentro: THREE.Curve<THREE.Vector3>;
  t: { punto: number; pasa: number; borde: number; fin: number };
}

let hecha: TravesiaMente | null = null;
export function travesia(): TravesiaMente {
  if (hecha) return hecha;
  // In along the line the camera looks at the point by, and on past it, just over it.
  const h = rumbo(34, 12).negate();
  const pasa = h.clone().multiplyScalar(0.25).addScaledVector(Y, 0.1);
  // Through the network in one gentle curve.
  const dentro: THREE.Vector3[] = [pasa.clone()];
  const q = pasa.clone();
  for (let i = 0; i < EN_PASO.length; i++) {
    h.applyAxisAngle(Y, D2R(-GIRO));
    q.addScaledVector(h, PASO);
    dentro.push(q.clone());
  }
  // Out of it, on turning the same way and opening out, and climbing a little (so the network stays
  // below and beside the gaze as it comes round, never above it), to the point far away.
  const fuera: THREE.Vector3[] = [];
  for (const [paso, giro] of [
    [2.5, 8],
    [5, 10],
    [10, 10],
  ]) {
    h.applyAxisAngle(Y, D2R(-giro));
    h.y = THREE.MathUtils.lerp(h.y, 0.3, 0.5);
    h.normalize();
    q.addScaledVector(h, paso);
    fuera.push(q.clone());
  }
  // (and its last stretch straight away from the network's middle: the gaze is averaged over the beats
  // round it, and moving sideways as it ended left the point a degree off the middle at the seam)
  // (its points in proportion to where the curve ends, always outwards: a fixed one fell behind the
  // other once the curve ended farther out, and the camera went out and back a little)
  const radial = q.clone().normalize();
  const r0 = q.length();
  fuera.push(radial.clone().multiplyScalar(r0 * 1.6));
  fuera.push(radial.clone().multiplyScalar(Math.sqrt(r0 * 1.6 * LEJOS)));
  const fin = radial.clone().multiplyScalar(LEJOS);
  // What the gaze comes round onto as it leaves: first the network's flank on the side it falls away
  // to (it bends right), far out to the left of where it leaves it; then a point beside its middle; then
  // the middle itself, a degree or two on, far away. (A turn onto what is nearly behind changes its way
  // of turning half way, and a point inside the network near the way swept by as the camera left: the
  // turn goes in steps, each well under a right angle, onto things far enough to hold still.)
  const lado = Y.clone().cross(dentro[4].clone().sub(dentro[2]).normalize()).normalize();
  const izquierda = lado.clone().multiplyScalar(3);
  const borde = dentro[dentro.length - 1];
  const hBorde = borde.clone().sub(dentro[dentro.length - 2]).normalize();
  const flanco = borde.clone().addScaledVector(Y.clone().cross(hBorde).normalize(), 30).addScaledVector(hBorde, -6).setY(0);
  // The pace goes by the distance to a mark beside the point (not the point itself: the way goes by
  // the point a tenth of a step away, and there it all but stopped for two beats).
  const ancla = Y.clone().cross(rumbo(34, 12)).normalize().multiplyScalar(0.6);

  const nombres = ['d1', 'd2', 'd3', 'd4', 'd5', 'borde'];
  const puntos: [THREE.Vector3, string?][] = [
    [rumbo(20, 8).multiplyScalar(10), 'inicio'],
    [rumbo(26, 9).multiplyScalar(3)],
    [rumbo(31, 11).multiplyScalar(1.0)],
    [rumbo(34, 12).multiplyScalar(0.4), 'punto'],
    [pasa, 'pasa'],
    ...dentro.slice(1).map((p, i): [THREE.Vector3, string?] => [p, nombres[i]]),
    ...fuera.map((p): [THREE.Vector3, string?] => [p]),
    [fin, 'fin'],
  ];
  const enDentro = EN_PASO.map((d, i): [string, string, number] => [i === 0 ? 'pasa' : nombres[i - 1], nombres[i], d]);
  const tl = new Timeline();
  tl.set({ gT: 1, gF: 0, gL: 0, fov: 40, roll: 0 });
  const r = ruta(tl, {
    desde: 0,
    parte: 1.0,
    puntos,
    dura: [['inicio', 'punto', 3.5], ['punto', 'pasa', 0.8], ...enDentro, ['borde', 'fin', 12 - 4.8 - EN_PASO.reduce((a, b) => a + b, 0)]],
    decadas: true,
    mundos: [{ pos: ancla, R: 0 }],
    miradas: [
      { pista: 'gF', a: flanco },
      { pista: 'gL', a: izquierda },
      { pista: 'gT', a: V() },
    ],
  });
  const t = { punto: r.en('punto'), pasa: r.en('pasa'), borde: r.en('borde'), fin: r.en('fin') };
  const k = (p: number, v: Record<string, number>) => tl.keyAt(p, v);
  // On the point as it comes in (the way goes straight at it); ahead as it passes it; then, still
  // inside, round once (over three beats and more) onto the network on the left, on to beside its
  // middle, and to the middle itself, settled before the gaze's averaging reaches the end.
  // (let go of before it goes by it: held as it passed just over it, the gaze dipped after it and back)
  k(t.punto - 1.0, { gT: 1 });
  k(t.punto + 0.2, { gT: 0 });
  k(t.borde - 2.4, { gF: 0, gT: 0 });
  k(t.borde - 0.2, { gF: 1 });
  k(t.borde - 0.6, { gL: 0 });
  k(t.borde + 1.8, { gL: 1 });
  k(t.borde + 1.4, { gF: 1 });
  k(t.borde + 2.0, { gF: 0 });
  k(t.fin - 1.2, { gT: 0 });
  k(t.fin - 0.75, { gT: 1 });
  hecha = { ruta: r, dentro: new THREE.CatmullRomCurve3(dentro, false, 'centripetal'), t };
  return hecha;
}
