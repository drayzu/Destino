import * as THREE from 'three';
import type { Timeline } from '../estudios/timeline';
import { crearVuelo } from '../estudios/vuelo';
import type { PlanoCamara } from './tipos';

/**
 * A route, first person (DIRECCION.md: you are the one who travels), composed rather than derived:
 *
 * - Where the camera is: one smooth curve through the `puntos` the act places, each named one reached
 *   at the beat the act says (`dura`); between them it goes as fast as the worlds round it are far
 *   (the same sense of speed by a world and in the open), its pace smoothed so it never jumps.
 * - Where it looks: ahead along the route, turned as a head turns towards each of the `miradas` as
 *   much as that one's track of the act's timeline says (0..1). Nothing draws the gaze by being near:
 *   every turn is a key somebody wrote. The gaze is then averaged over a beat and a half, so no key
 *   can make it start or stop at once.
 * - Its «up» is the world's (+Y); over a `suelo` (a world it flies low over), that ground's, as much
 *   as its track says. It leans a little into its turns (`alabeo`, degrees at most).
 * - Its lens is the track `fov`: one lens while it travels.
 * - It leaves its first point from rest, gaining its pace over `parte` beats (so every point after
 *   it comes half of that later than its `dura` adds up to).
 * - Across many scales (`decadas`: the galaxy, from tens of units down to thousandths) its speed is in
 *   proportion to how far the nearest world is, so a world grows at an even rate as it comes, and the
 *   pace is smoothed in that measure, not in length: a slow pass by a world is not dragged along by
 *   the fast crossing next to it. Its points go in geometric steps of distance towards each world.
 */
export interface Mirada {
  /** The track (0..1) that says how much the gaze is on it. */
  pista: string;
  a: THREE.Vector3;
}

export interface Ruta {
  camara(p: number, out: PlanoCamara): PlanoCamara;
  /** Where the camera is at beat p. */
  lugar(p: number, out: THREE.Vector3): THREE.Vector3;
  /** Its speed at beat p (units per beat). */
  rapidez(p: number): number;
  /** The beat it is at a named point. */
  en(nombre: string): number;
  /** How far what it frames is at beat p (the nearest ground). */
  escala(p: number): number;
}

/**
 * The way and its clock across many scales: each stretch between two named points takes its beats,
 * at a speed in proportion to the distance to the nearest world; what is smoothed is the measure
 * that speed is even in (the sum of length over that distance), never the length itself. Farther than
 * `tope` from every world its speed grows no more (a long way down from far above takes its time).
 */
function porDecadas(puntos: THREE.Vector3[], hito: Record<string, number>, dura: [string, string, number][], mundos: { pos: THREE.Vector3 }[], tope: number) {
  const curva = new THREE.CatmullRomCurve3(puntos, false, 'centripetal');
  const POR = 3000;
  const NS = POR * (puntos.length - 1);
  const lejos = (q: THREE.Vector3) => {
    let k = Math.pow(tope, -3);
    for (const x of mundos) k += Math.pow(Math.max(1e-9, q.distanceTo(x.pos)), -3);
    return Math.pow(k, -1 / 3);
  };
  const uTab = new Float64Array(NS + 1);
  {
    const q0 = curva.getPoint(0, new THREE.Vector3());
    const q1 = new THREE.Vector3();
    const qm = new THREE.Vector3();
    for (let k = 1; k <= NS; k++) {
      curva.getPoint(k / NS, q1);
      uTab[k] = uTab[k - 1] + q1.distanceTo(q0) / lejos(qm.copy(q0).lerp(q1, 0.5));
      q0.copy(q1);
    }
  }
  const kDe = (n: string) => hito[n] * POR;
  // (the measure against the beat, as written: straight from one named point to the next)
  const nudos: [number, number][] = [[0, uTab[kDe(dura[0][0])]]];
  const tau: Record<string, number> = { [dura[0][0]]: 0 };
  for (const [, b, d] of dura) {
    const t = nudos[nudos.length - 1][0] + d;
    nudos.push([t, uTab[kDe(b)]]);
    tau[b] = t;
  }
  const kFin = kDe(dura[dura.length - 1][1]);
  const [TAU_FIN, U_FIN] = nudos[nudos.length - 1];
  const cFin = (U_FIN - nudos[nudos.length - 2][1]) / (TAU_FIN - nudos[nudos.length - 2][0]);
  const crudo = (t: number) => {
    if (t <= 0) return nudos[0][1];
    if (t >= TAU_FIN) return U_FIN + cFin * (t - TAU_FIN);
    let i = 0;
    while (nudos[i + 1][0] < t) i++;
    return nudos[i][1] + ((nudos[i + 1][1] - nudos[i][1]) * (t - nudos[i][0])) / (nudos[i + 1][0] - nudos[i][0]);
  };
  const DT = 0.02;
  const SIG = 0.45;
  const PAD = Math.ceil((3 * SIG) / DT);
  const T_MIN = -PAD * DT;
  const NG = Math.ceil((TAU_FIN + 6 - T_MIN) / DT) + 1;
  const uGrid = new Float64Array(NG);
  {
    const nucleo: number[] = [];
    let sn = 0;
    for (let i = -PAD; i <= PAD; i++) {
      const w = Math.exp(-0.5 * Math.pow((i * DT) / SIG, 2));
      nucleo.push(w);
      sn += w;
    }
    for (let j = 0; j < NG; j++) {
      let acc = 0;
      for (let i = 0; i < nucleo.length; i++) acc += crudo(T_MIN + (j + i - PAD) * DT) * nucleo[i];
      uGrid[j] = acc / sn;
    }
  }
  // (past its last point it goes straight on, as it went: nearer by the same rate)
  const finP = curva.getPoint(kFin / NS, new THREE.Vector3());
  const finT = finP.clone().sub(curva.getPoint((kFin - 20) / NS, new THREE.Vector3())).normalize();
  const finD = lejos(finP);
  const camino = (t: number, out: THREE.Vector3) => {
    const x = THREE.MathUtils.clamp((t - T_MIN) / DT, 0, NG - 1);
    const j = Math.min(NG - 2, Math.floor(x));
    const u = uGrid[j] + (uGrid[j + 1] - uGrid[j]) * (x - j);
    if (u >= U_FIN) return out.copy(finP).addScaledVector(finT, finD * (1 - Math.exp(U_FIN - u)));
    let lo = 0;
    let hi = kFin;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (uTab[mid] <= u) lo = mid;
      else hi = mid;
    }
    const f = (u - uTab[lo]) / Math.max(1e-300, uTab[hi] - uTab[lo]);
    return curva.getPoint((lo + THREE.MathUtils.clamp(f, 0, 1)) / NS, out);
  };
  return { camino, tauDe: (n: string) => tau[n] };
}

const Y = new THREE.Vector3(0, 1, 0);
const VENTANA = 0.75;
const PESOS = Array.from({ length: 11 }, (_, i) => Math.exp(-0.5 * (((i - 5) / 5) * 2.2) ** 2));

export function ruta(
  tl: Timeline,
  o: {
    /** The beat of the first point. */
    desde: number;
    puntos: [THREE.Vector3, string?][];
    /** Each stretch between two named points, and the beats it takes. */
    dura: [string, string, number][];
    /** Stretches (by the name they start at) along which it gains speed (a launcher). */
    acelera?: string[];
    mundos: { pos: THREE.Vector3; R: number }[];
    miradas: Mirada[];
    suelos?: { pista: string; c: THREE.Vector3 }[];
    alabeo?: number;
    parte?: number;
    /** Across many scales: speed by the distance to the nearest world, smoothed in that measure. */
    decadas?: boolean;
    /** With `decadas`: the distance to the nearest world beyond which it goes no faster. */
    tope?: number;
  },
): Ruta {
  const hito: Record<string, number> = {};
  o.puntos.forEach(([, n], i) => {
    if (n) hito[n] = i;
  });
  const v = o.decadas
    ? porDecadas(
        o.puntos.map(([q]) => q),
        hito,
        o.dura,
        o.mundos,
        o.tope ?? Infinity,
      )
    : crearVuelo(
        o.puntos.map(([q]) => q),
        hito,
        o.dura,
        o.acelera ?? [],
        o.mundos,
        [],
      );
  const PARTE = o.parte ?? 0;
  /** The flight's own clock at beat p: from rest, its pace gained over PARTE beats. */
  const reloj = (p: number) => {
    const t = p - o.desde;
    if (PARTE <= 0 || t <= 0) return t;
    if (t >= PARTE) return t - PARTE / 2;
    const x = t / PARTE;
    return PARTE * x ** 4 * (x * x - 3 * x + 2.5);
  };
  const lugar = (p: number, out: THREE.Vector3) => v.camino(reloj(p), out);
  // (the way it leaves by: where it looks before it has moved)
  const sale = v.camino(1, new THREE.Vector3()).sub(v.camino(0, new THREE.Vector3())).normalize();
  const P = new THREE.Vector3();
  const A = new THREE.Vector3();
  const T = new THREE.Vector3();
  const W = new THREE.Vector3();
  const hA = new THREE.Vector3();
  const hB = new THREE.Vector3();
  const recto = new THREE.Vector3();
  const up = new THREE.Vector3();
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const Z = new THREE.Vector3(0, 0, 1);
  const cero = new THREE.Vector3();

  /** «Up» at beat p, the camera at P. */
  const arriba = (p: number, out: THREE.Vector3) => {
    out.copy(Y);
    for (const s of o.suelos ?? []) {
      const k = tl.get(s.pista, p);
      if (k > 0) out.lerp(T.copy(P).sub(s.c).normalize(), k);
    }
    return out.normalize();
  };
  /** From direction a towards b by k, as a head turns: round «up», then up or down (into a). */
  const girar = (a: THREE.Vector3, b: THREE.Vector3, k: number, ar: THREE.Vector3) => {
    const elA = Math.asin(THREE.MathUtils.clamp(a.dot(ar), -1, 1));
    const elB = Math.asin(THREE.MathUtils.clamp(b.dot(ar), -1, 1));
    hA.copy(a).addScaledVector(ar, -a.dot(ar));
    hB.copy(b).addScaledVector(ar, -b.dot(ar));
    if (hA.lengthSq() < 1e-12 || hB.lengthSq() < 1e-12) return a.lerp(b, k).normalize();
    // (that way only while b's heading means something and says which way round: towards something
    // nearly straight below, or right behind, it could not tell left from right and spun the gaze
    // from one frame to the next; there it turns the shortest way, straight at it)
    const largoB = hB.length();
    hA.normalize();
    hB.normalize();
    const giro = Math.atan2(T.crossVectors(hA, hB).dot(ar), hA.dot(hB));
    const rumbo = THREE.MathUtils.smoothstep(largoB, 0.05, 0.3) * (1 - THREE.MathUtils.smoothstep(Math.abs(giro), 2.3, 2.9));
    const th = Math.acos(THREE.MathUtils.clamp(a.dot(b), -1, 1));
    if (th < 1e-6) recto.copy(b);
    else recto.copy(a).multiplyScalar(Math.sin((1 - k) * th)).addScaledVector(b, Math.sin(k * th)).divideScalar(Math.sin(th));
    if (rumbo <= 0) return a.copy(recto).normalize();
    hA.applyAxisAngle(ar, giro * k);
    const el = elA + (elB - elA) * k;
    hA.multiplyScalar(Math.cos(el)).addScaledVector(ar, Math.sin(el));
    return a.copy(recto).lerp(hA, rumbo).normalize();
  };
  /** Where it looks at beat p, as written (into `out`); leaves the camera's place in P and «up» in `up`. */
  const mirada = (p: number, out: THREE.Vector3) => {
    A.set(0, 0, 0);
    for (let i = 0; i < 4; i++) A.addScaledVector(lugar(p + 0.25 + i * 0.2, T), 0.25);
    lugar(p, P);
    out.copy(A).sub(P);
    if (out.lengthSq() < 1e-16) out.copy(sale);
    out.normalize();
    arriba(p, up);
    for (const x of o.miradas) {
      const k = THREE.MathUtils.clamp(tl.get(x.pista, p), 0, 1);
      if (k <= 0) continue;
      W.copy(x.a).sub(P);
      if (W.lengthSq() < 1e-20) continue;
      girar(out, W.normalize(), k, up);
    }
    return out;
  };
  /** The gaze at beat p, averaged over the beats round it. */
  const D = new THREE.Vector3();
  const suave = (p: number, out: THREE.Vector3) => {
    out.set(0, 0, 0);
    for (let i = 0; i < PESOS.length; i++) out.addScaledVector(mirada(p + ((i - 5) / 5) * VENTANA, D), PESOS[i]);
    return out.normalize();
  };
  const g0 = new THREE.Vector3();
  const g1 = new THREE.Vector3();
  const g = new THREE.Vector3();
  const arr = new THREE.Vector3();
  const ALABEO = o.alabeo ?? 9;
  const E = new THREE.Vector3();
  const escala = (p: number) => {
    lugar(p, E);
    let k = 0;
    for (const x of o.mundos) k += Math.pow(Math.max(1e-4, E.distanceTo(x.pos) - x.R), -3);
    return Math.pow(k, -1 / 3);
  };

  return {
    lugar,
    rapidez: (p) => lugar(p + 0.06, T).distanceTo(lugar(p - 0.06, W)) / 0.12,
    en: (n) => o.desde + v.tauDe(n) + (v.tauDe(n) > 0 ? PARTE / 2 : 0),
    escala,
    camara(p, out) {
      suave(p - 0.3, g0);
      suave(p + 0.3, g1);
      suave(p, g);
      lugar(p, P);
      arriba(p, arr);
      out.pos.copy(P);
      m.lookAt(cero, g, arr);
      out.quat.setFromRotationMatrix(m);
      // Leaning into the turn: how fast the gaze turns round «up» (degrees per beat).
      hA.copy(g0).addScaledVector(arr, -g0.dot(arr));
      hB.copy(g1).addScaledVector(arr, -g1.dot(arr));
      if (ALABEO > 0 && hA.lengthSq() > 1e-8 && hB.lengthSq() > 1e-8) {
        const giro = THREE.MathUtils.radToDeg(Math.atan2(T.crossVectors(hA, hB).dot(arr), hA.dot(hB))) / 0.6;
        // (looking nearly straight up or down its heading means little: no lean from it)
        const lado = ALABEO * Math.tanh((giro * 0.22) / ALABEO) * THREE.MathUtils.smoothstep(Math.sqrt(Math.min(hA.lengthSq(), hB.lengthSq())), 0.15, 0.45);
        out.quat.multiply(q.setFromAxisAngle(Z, THREE.MathUtils.degToRad(lado)));
      }
      const roll = tl.get('roll', p);
      if (roll) out.quat.multiply(q.setFromAxisAngle(Z, THREE.MathUtils.degToRad(-roll)));
      out.fov = tl.get('fov', p) || 50;
      // (how far what it frames is: the nearest ground)
      out.dist = escala(p);
      out.lw = 0;
      return out;
    },
  };
}
