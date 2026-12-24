import * as THREE from 'three';
import { SOMAS } from './formas/comun';

/**
 * Your thought: the nine neurons your hand lights, in the order it lit them. That figure is what
 * travels through the whole piece: the radio carries it, a sail, a mind, the last light there is.
 */
export const LUCES = 9;
const semilla = (n: number) => { const x = Math.sin(n * 91.345 + 47.853) * 47453.5453; return x - Math.floor(x); };

/** The neurons near you, spread over what the camera sees; never two too close. */
export const somas: THREE.Vector3[] = [];
for (let n = 0; somas.length < SOMAS && n < 4000; n++) {
  const p = new THREE.Vector3((semilla(n) - 0.5) * 6.6, (semilla(n + 0.31) - 0.5) * 3.5, -1.5 + semilla(n + 0.67) * 2.0);
  if (somas.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 0.44)) somas.push(p);
}
while (somas.length < SOMAS) somas.push(new THREE.Vector3((semilla(somas.length + 0.2) - 0.5) * 12, (semilla(somas.length + 0.5) - 0.5) * 6, -3));

/** Which ones are lit. (The first pick of whoever has no hand here is always this one.) */
export const elegidas: number[] = [];
/** The figure about the origin, about radius 1; where it was, and how big. */
export const figura = { p: Array.from({ length: LUCES }, () => new THREE.Vector3()), lazos: Array.from({ length: LUCES }, () => ({ x: 0, y: 0 })), centro: new THREE.Vector3(), radio: 1 };

export function componer() {
  const e = elegidas.map((i) => somas[i]);
  if (!e.length) return;
  const min = new THREE.Vector3(1e9, 1e9, 1e9), max = min.clone().negate();
  for (const p of e) { min.min(p); max.max(p); }
  figura.centro.copy(min).add(max).multiplyScalar(0.5);
  figura.radio = Math.max(0.35, ...e.map((p) => Math.hypot(p.x - figura.centro.x, p.y - figura.centro.y)));
  for (let i = 0; i < LUCES; i++) {
    figura.p[i].copy(e[Math.min(i, e.length - 1)]).sub(figura.centro).divideScalar(figura.radio);
    // Each one is tied to the nearest that was lit before it.
    let de = 0, d = 1e9;
    for (let j = 0; j < Math.min(i, e.length - 1); j++) { const x = figura.p[j].distanceTo(figura.p[i]); if (x < d) { d = x; de = j; } }
    figura.lazos[i].x = i && i < e.length ? de : 0; figura.lazos[i].y = i < e.length ? i : 0;
  }
}

/** The one to light next: the unlit one nearest to the hand, not so near another that they would be one light. */
export function buscar(mx: number, my: number, camera: THREE.Camera): number {
  let mejor = 0, d = 1e9;
  const v = new THREE.Vector3();
  somas.forEach((s, i) => {
    if (elegidas.includes(i)) return;
    v.copy(s).project(camera);
    let x = Math.hypot((v.x - mx) * 1.6, v.y - my);
    if (Math.abs(v.x) > 0.86 || Math.abs(v.y) > 0.80 || v.z > 1) x += 5;
    if (x < d) { d = x; mejor = i; }
  });
  return mejor;
}

/** Where the figure is at a moment: its middle, its size, how much of it is seen, how it is turned (yaw, pitch), and how bright each beat of it is. */
export interface Pose { p: [number, number, number]; r: number; a: number; giro?: number; alza?: number; late?: number }

/** The threads between its lights: thin, straight, always about the same width on the screen. */
export function crearHilos() {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new THREE.InstancedBufferAttribute(new Float32Array(LUCES * 3), 3), B = new THREE.InstancedBufferAttribute(new Float32Array(LUCES * 3), 3), K = new THREE.InstancedBufferAttribute(new Float32Array(LUCES), 1);
  g.setAttribute('aA', A); g.setAttribute('aB', B); g.setAttribute('aK', K);
  g.instanceCount = LUCES;
  const u = { uRes: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 }, uAn: { value: 7 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: /* glsl */ `attribute vec3 aA, aB; attribute float aK; uniform vec2 uRes; uniform float uAn; varying vec2 v; varying float vK;
      void main() { vec4 a = projectionMatrix * viewMatrix * vec4(aA, 1.0), b = projectionMatrix * viewMatrix * vec4(aB, 1.0); v = position.xy; vK = aK;
        if (aK < 0.004 || a.w < 0.02 || b.w < 0.02) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        vec2 d = (b.xy / b.w - a.xy / a.w) * uRes; float L = length(d); d = L > 0.01 ? d / L : vec2(1.0, 0.0); vec4 p = mix(a, b, position.x); p.xy += vec2(-d.y, d.x) * position.y * uAn / uRes * 2.0 * p.w; gl_Position = p; }`,
    fragmentShader: /* glsl */ `uniform float uT; varying vec2 v; varying float vK; void main() { float d = abs(v.y), l = exp(-d * d * 60.0) * 0.85 + 0.10 * exp(-d * d * 6.0); float co = pow(0.5 + 0.5 * cos(6.2831853 * (v.x - uT * 0.45)), 14.0); gl_FragColor = vec4(mix(vec3(0.32, 1.0, 0.78), vec3(0.85, 1.0, 0.96), co) * l * (0.42 + 1.1 * co) * vK, 1.0); }`,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
  }));
  m.frustumCulled = false;
  m.renderOrder = 4;
  return {
    malla: m,
    poner(P: THREE.Vector3[], k: number[], W: number, H: number, t: number) {
      figura.lazos.forEach((l, i) => { const a = P[l.x], b = P[l.y]; A.setXYZ(i, a.x, a.y, a.z); B.setXYZ(i, b.x, b.y, b.z); K.setX(i, l.x === l.y ? 0 : Math.min(k[l.x], k[l.y])); });
      A.needsUpdate = B.needsUpdate = K.needsUpdate = true;
      u.uRes.value.set(W, H); u.uT.value = t; u.uAn.value = 7 * Math.max(0.8, H / 900);
    },
  };
}
