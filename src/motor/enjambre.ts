import * as THREE from 'three';
import { COMUN } from './glsl';
import { PROPIO } from '../formas/comun';
import { CONSTRUIDO } from '../formas/construido';

/**
 * The swarm: one cloud of points that is everything the piece shows. It never ends and nothing is
 * ever cut: the same points go from one form to the next.
 *
 * A form is a GLSL function `void NAME(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out
 * float s, out float a)`: from a point's four random numbers, where it is at beat `b` of the form,
 * its colour (linear, may pass 1), its radius (world units) and how much of it there is. Forms keep
 * no memory: any beat can be drawn at any time, so the journey can be scrubbed both ways.
 *
 * Between two forms the points fly: each one leaves at its own time (`Paso.orden`), swept by a flow.
 * One program per pair of neighbours, compiled at the start.
 */

export interface Forma {
  nombre: string;
  glsl: string;
  /** Its own uniforms (textures from the oven, …). */
  uniforms?: Record<string, THREE.IUniform>;
}

/** How the points go from one form to the next. */
export interface Paso {
  /** How long it takes (beats). */
  dura: number;
  /** How far apart the first and the last leave (0: together). */
  reparto?: number;
  /** How far the flow sweeps them (world units), and how fine it is. */
  barre?: number;
  grano?: number;
  /** How much each point goes its own way (world units): what is made of small clusters has to turn to dust, or it is pulled into strands. */
  polvo?: number;
  /** Who leaves first: at random; from the middle out; from the outside in; from below. */
  orden?: 'azar' | 'centro' | 'borde' | 'abajo';
  /** How much they glow on the way. */
  brasa?: number;
}

const ORDEN = { azar: 0, centro: 1, borde: 2, abajo: 3 } as const;

export function crearEnjambre(cuantos: number) {
  // Four random numbers per point. Plain chance, always the same: an even sequence would leave
  // combs and grids wherever a form cuts it.
  const H = new Float32Array(cuantos * 3);
  const G = new Float32Array(cuantos);
  let e = 0x9e3779b9;
  const azar = () => { e ^= e << 13; e ^= e >>> 17; e ^= e << 5; return (e >>> 0) / 4294967296; };
  for (let i = 0; i < cuantos; i++) { H[i * 3] = azar(); H[i * 3 + 1] = azar(); H[i * 3 + 2] = azar(); G[i] = azar(); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(H, 3));
  geo.setAttribute('aW', new THREE.BufferAttribute(G, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);

  /** Shared by every program. */
  const u = {
    uT: { value: 0 },
    uCam: { value: new THREE.Vector3() },
    uFocal: { value: 900 },
    uFoco: { value: 5 },
    uApertura: { value: 0 },
    uMano: { value: new THREE.Vector4() },
    uGana: { value: 1 },
    uMax: { value: 64 },
    uPx: { value: 1 },
    uN: { value: cuantos },
    // The places of the solar system in the drawing's own units (x, y, z, size), and what has been built in each.
    uAs: { value: Array.from({ length: 9 }, () => new THREE.Vector4()) },
    uMT: { value: new THREE.Matrix3() }, uMC: { value: new THREE.Matrix3() }, uMM: { value: new THREE.Matrix3() }, uMV: { value: new THREE.Matrix3() }, uMR: { value: new THREE.Matrix3() },
    uHe: { value: new Array<number>(8).fill(0) },
    /** The dust of the way, in a flight: which way we go, how far along we are, and how much of it is seen. */
    uVia: { value: new THREE.Vector3(0, 0, -1) }, uViaY: { value: 0 }, uViaL: { value: 0 },
  } satisfies Record<string, THREE.IUniform>;

  const grupo = new THREE.Group();

  function par(A: Forma, B: Forma | null, paso: Paso) {
    const propios = {
      uW: { value: 0 },
      uBA: { value: 0 },
      uBB: { value: 0 },
      uQA: { value: new THREE.Vector4() },
      uQB: { value: new THREE.Vector4() },
      uPaso: { value: new THREE.Vector4(paso.reparto ?? 1.2, paso.barre ?? 0.6, paso.grano ?? 0.8, paso.brasa ?? 0.25) },
      uPolvo: { value: paso.polvo ?? 0 },
      uLejos: { value: 0 },
      /** The frame of each side: where its origin is, how it is turned, how big its unit is. */
      uOA: { value: new THREE.Vector3() },
      uOB: { value: new THREE.Vector3() },
      uMA: { value: new THREE.Matrix3() },
      uMB: { value: new THREE.Matrix3() },
      uEA: { value: 1 },
      uEB: { value: 1 },
      /** How much of what has been built is seen, on each side. */
      uObA: { value: 0 },
      uObB: { value: 0 },
      uGanaA: { value: 1 },
      uGanaB: { value: 1 },
    };
    const orden = ORDEN[paso.orden ?? 'azar'];
    const vertexShader = /* glsl */ `
      precision highp int;
      attribute float aW;
      uniform float uT, uFocal, uFoco, uApertura, uGana, uMax, uPx, uN;
      uniform vec3 uCam;
      uniform vec4 uMano;
      uniform float uW, uBA, uBB, uGanaA, uGanaB, uPolvo;
      uniform vec4 uQA, uQB, uPaso;
      uniform float uLejos;
      uniform vec3 uOA, uOB;
      uniform mat3 uMA, uMB;
      uniform float uEA, uEB, uObA, uObB;
      /** The camera in the frame of the form being drawn (each form has its own origin). */
      vec3 Cam;
      varying vec4 vC;
      varying float vD;
      ${COMUN}
      ${PROPIO}
      ${CONSTRUIDO}
      ${[...new Set([A, ...(B ? [B] : [])])].map((f) => f.glsl).join('\n')}
      void main() {
        vec4 h = vec4(position, aW);
        int id = gl_VertexID;
        vec3 p, c; float s, a;
        // One point in twelve is what we have built on the way, and stays where it is.
        bool hecho = max(uObA, uObB) > 0.0 && id % 12 == 7;
        ${B ? /* glsl */ `
        vec3 pA = vec3(0.0), cA = vec3(0.0), pB = vec3(0.0), cB = vec3(0.0); float sA = 0.0, aA = 0.0, sB = 0.0, aB = 0.0;
        if (uViaL > 0.0 && id % 24 == 11) { camino(h, uint(id), p, c, s, a); }
        else if (hecho) { construido(h, uint(id), p, c, s, a); a *= uObB < uObA ? max(0.0, 1.0 - 3.0 * uW) : mix(uObA, uObB, uW); }
        else {
        if (uW < 1.0) { Cam = (uCam - uOA) * uMA / uEA; ${A.nombre}(h, id, uBA, uQA, pA, cA, sA, aA); pA = uMA * (pA * uEA) + uOA; sA *= uEA; }
        if (uW > 0.0) { Cam = (uCam - uOB) * uMB / uEB; ${B.nombre}(h, id, uBB, uQB, pB, cB, sB, aB); pB = uMB * (pB * uEB) + uOB; sB *= uEB; }
        if (uW <= 0.0) { p = pA; c = cA; s = sA; a = aA * uGanaA; }
        else if (uW >= 1.0) { p = pB; c = cB; s = sB; a = aB * uGanaB; }
        else {
          float LA = 0.35 / uEA, un = mix(uEA, uEB, 0.5);
          float r = fract(h.x * 7.31 + h.w * 3.17 + h.z);
          float o = ${orden === 0 ? 'r' : orden === 1 ? 'sat(length(pA - uOA) * LA) * 0.75 + r * 0.25' : orden === 2 ? '(1.0 - sat(length(pA - uOA) * LA)) * 0.75 + r * 0.25' : 'sat((pA.y - uOA.y) * 0.25 / uEA + 0.5) * 0.75 + r * 0.25'};
          float w = clamp(uW * (1.0 + uPaso.x) - o * uPaso.x, 0.0, 1.0);
          w = w * w * w * (w * (w * 6.0 - 15.0) + 10.0);
          float v = 4.0 * w * (1.0 - w);
          // (Points neither form shows keep still, unseen; one shown only by one side fades with it.)
          // (Between two frames far apart they do not cross the void: they leave one place and gather at the other.)
          float lejos = uLejos; vec3 q0 = mix(pA, pB, w); if (lejos > 0.0) q0 = w < 0.5 ? pA : pB;
          p = q0 + flujo((lejos > 0.0 ? q0 : mix(pA, pB, 0.5)) / un * uPaso.z + vec3(uT * 0.13, r * 0.6, w * 1.3)) * uPaso.y * v * un;
          if (uPolvo > 0.0) p += bola(h3(uint(id) * 37u + 11u)) * uPolvo * min(1.0, 2.5 * v) * (lejos > 0.0 ? (w < 0.5 ? uEA : uEB) : un);
          c = mix(cA, cB, w);
          // (Exposures go from one to the other by ratio: a dense form is not lit by the next one's.)
          a = (mix(aA, aB, w) + v * uPaso.w * min(aA, aB)) * max(uGanaA, 1e-5) * pow(max(uGanaB, 1e-5) / max(uGanaA, 1e-5), w);
          if (uPolvo > 0.0) a *= 1.0 - 0.55 * min(1.0, 1.4 * v);
          s = mix(sA, sB, w);
          if (lejos > 0.0) { s = w < 0.5 ? sA : sB; c = w < 0.5 ? cA : cB; a = (w < 0.5 ? aA * uGanaA : aB * uGanaB) * sat(1.0 - 1.25 * v); }
        } }` : `Cam = (uCam - uOA) * uMA / uEA; ${A.nombre}(h, id, uBA, uQA, p, c, s, a); p = uMA * (p * uEA) + uOA; s *= uEA; a *= uGanaA;`}
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float z = -mv.z;
        gl_Position = projectionMatrix * mv;
        if (a <= 0.0 || z < 0.02) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vC = vec4(0.0); vD = 0.0; return; }
        // Its size on the film, the blur of a real lens around the focus, and the same light spread
        // over whatever it covers.
        float r = s * uFocal / z;
        float coc = uApertura * uFocal * abs(z - uFoco) / (z * max(uFoco, 0.05));
        coc = min(coc, uMax * 0.5);
        float R = max(sqrt(r * r + coc * coc), 0.62 * uPx);
        R = min(R, uMax * 0.5);
        a *= min(1.0, (r * r) / (R * R)) * smoothstep(0.02, 0.35, z);
        gl_PointSize = 2.0 * R + 1.0;
        vD = sat(coc / max(R, 0.001) * 1.4 - 0.35);
        vC = vec4(c * uGana, a);
        if (a * max(c.r, max(c.g, c.b)) < 0.00002) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; }
      }`;
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...u, ...propios, ...(A.uniforms ?? {}), ...(B?.uniforms ?? {}) },
      vertexShader,
      fragmentShader: /* glsl */ `
        varying vec4 vC;
        varying float vD;
        void main() {
          vec2 q = gl_PointCoord * 2.0 - 1.0;
          float d = dot(q, q);
          if (d > 1.0) discard;
          // In focus, a small sun; out of it, the round of the lens.
          float punto = exp(-d * 3.6) * (1.0 - d) * 1.9;
          float disco = smoothstep(1.0, 0.72, d) * (0.62 + 0.5 * d);
          gl_FragColor = vec4(vC.rgb * vC.a * mix(punto, disco, vD), 1.0);
        }`,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    pts.visible = false;
    grupo.add(pts);
    return { pts, mat, u: propios };
  }
  return { grupo, u, par, cuantos };
}
export type Enjambre = ReturnType<typeof crearEnjambre>;
export type Par = ReturnType<Enjambre['par']>;
