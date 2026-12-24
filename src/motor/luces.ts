import * as THREE from 'three';
import { COMUN } from './glsl';

/** Two things that are not the swarm: the far background, and a few big soft lights (suns, stars, you). */

export interface Cielo {
  /** Colours of the dark, above and below (linear, very low). */
  arriba: [number, number, number];
  abajo: [number, number, number];
  /** How much cloud there is in it, and how many stars. */
  nube: number;
  estrellas: number;
  /** How much of the Milky Way crosses it. */
  via?: number;
}

export function crearCielo() {
  const u = {
    uInv: { value: new THREE.Matrix4() },
    uRot: { value: new THREE.Matrix4() },
    uArriba: { value: new THREE.Vector3() },
    uAbajo: { value: new THREE.Vector3() },
    uNube: { value: 0 },
    uVia: { value: 0 },
    uEstrellas: { value: 0 },
    uPx: { value: 900 },
    uT: { value: 0 },
  };
  const m = new THREE.Mesh(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)),
    new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: `uniform mat4 uInv, uRot; varying vec3 vR; void main() { vec4 q = uInv * vec4(position.xy, -1.0, 1.0); vR = mat3(uRot) * (q.xyz / q.w); gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uArriba, uAbajo; uniform float uVia, uNube, uEstrellas, uPx, uT; varying vec3 vR;
        ${COMUN}
        float nubes(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += n3(p) * a; p = p * 2.07 + 11.3; a *= 0.5; } return s; }
        float capa(vec3 r, float e, float k) {
          // Stars in the cells of a cube map: one per cell, its own size and colour.
          vec3 a = abs(r); vec2 q; float cara;
          if (a.x > a.y && a.x > a.z) { q = r.yz / a.x; cara = r.x > 0.0 ? 1.0 : 2.0; } else if (a.y > a.z) { q = r.xz / a.y; cara = r.y > 0.0 ? 3.0 : 4.0; } else { q = r.xy / a.z; cara = r.z > 0.0 ? 5.0 : 6.0; }
          vec2 g = q * e, c = floor(g); float n = hv(vec3(c, cara * 17.0 + k));
          vec2 o = vec2(hv(vec3(c, cara * 31.0 + k)), hv(vec3(c, cara * 47.0 + k))) * 0.8 + 0.1;
          float d = length(g - c - o) * uPx / e;
          return pow(n, 9.0) * exp(-d * d * 0.7);
        }
        void main() {
          vec3 r = normalize(vR);
          vec3 c = mix(uAbajo, uArriba, ss(-0.7, 0.7, r.y));
          if (uNube > 0.001) {
            vec3 q = r * 2.2; float n = n3(q) * 0.55 + n3(q * 2.1 + 9.0) * 0.28 + n3(q * 4.3 + 3.0) * 0.17;
            float v = n3(r * 1.3 + 21.0);
            c += (uArriba + uAbajo) * uNube * (ss(0.35, 0.8, n) * 2.4 - 0.4) * (0.4 + v);
          }
          float banda = 0.0;
          if (uVia > 0.001) {
            // The galaxy from inside: a band of light, thicker towards its heart, torn by dark dust.
            vec3 v = r; v.xy *= rot(0.95); v.yz *= rot(0.5); float h = v.y + 0.05 * (n3(v * 2.6 + 5.0) - 0.5), co = 0.45 + 0.55 * pow(0.5 + 0.5 * v.x, 2.0); banda = exp(-pow(h / (0.13 + 0.13 * co), 2.0));
            if (banda > 0.004) { float n = nubes(v * 5.5 + 1.1 * n3(v * 4.0) + 3.0), pol = ss(0.42, 0.62, nubes(v * vec3(6.0, 11.0, 6.0) + 11.0)) * exp(-pow((h + 0.015) / (0.05 + 0.05 * co), 2.0));
              c += mix(vec3(0.50, 0.60, 1.0), vec3(1.0, 0.76, 0.56), co * exp(-pow(h / 0.12, 2.0))) * banda * co * (0.006 + 0.17 * n * n * n) * (1.0 - 0.88 * pol) * uVia; }
            c += (capa(r, 210.0, 21.0) * vec3(0.95, 0.92, 1.0)) * uVia * (0.06 + 0.55 * banda);
          }
          if (uEstrellas > 0.001) c += (capa(r, 60.0, 0.0) * vec3(1.0, 0.86, 0.72) + capa(r, 95.0, 9.0) * vec3(0.72, 0.84, 1.0) * 0.6) * uEstrellas;
          gl_FragColor = vec4(max(c, 0.0), 1.0);
        }`,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = -10;
  return {
    malla: m,
    poner(c: Cielo, camera: THREE.PerspectiveCamera, H: number, t: number, giro?: THREE.Matrix3) {
      u.uInv.value.copy(camera.projectionMatrixInverse);
      u.uRot.value.copy(camera.matrixWorld);
      if (giro) u.uRot.value.setPosition(0, 0, 0).premultiply(new THREE.Matrix4().setFromMatrix3(giro));
      u.uArriba.value.fromArray(c.arriba);
      u.uAbajo.value.fromArray(c.abajo);
      u.uNube.value = c.nube; u.uVia.value = c.via ?? 0;
      u.uEstrellas.value = c.estrellas;
      u.uPx.value = H / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      u.uT.value = t;
    },
  };
}

/** A soft light: where, how wide (world), its colour (its strength in it) and its rays. */
export interface Luz {
  p: [number, number, number];
  r: number;
  c: [number, number, number];
  rayos?: number;
}
const N = 28;
export function crearLuces() {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const P = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4);
  const C = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4);
  g.setAttribute('aP', P);
  g.setAttribute('aC', C);
  g.instanceCount = 0;
  const u = { uAsp: { value: 1.7 }, uMin: { value: 0.004 } };
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: `attribute vec4 aP, aC; uniform float uAsp, uMin; varying vec2 q; varying vec4 vC;
        void main() { q = position.xy; vC = aC; vec4 c = projectionMatrix * viewMatrix * vec4(aP.xyz, 1.0);
          float r = max(aP.w * projectionMatrix[1][1] / max(c.w, 0.01), uMin) * 9.0;
          gl_Position = c.w < 0.02 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(c.xy / c.w + position.xy * r * vec2(1.0 / uAsp, 1.0), 0.0, 1.0); }`,
      fragmentShader: `varying vec2 q; varying vec4 vC;
        void main() { float d = length(q) * 9.0; if (d > 9.0) discard;
          float nucleo = 1.0 - smoothstep(0.62, 1.0, d);
          float halo = 0.17 / (0.35 + d * d) * smoothstep(9.0, 2.5, d);
          float a = atan(q.y, q.x); float ray = vC.w * (pow(abs(cos(a * 3.0 + 0.5)), 60.0) + 0.6 * pow(abs(cos(a * 2.0 - 0.7)), 90.0)) * 0.35 / (0.6 + d) * smoothstep(9.0, 1.0, d);
          gl_FragColor = vec4(mix(vC.rgb, vec3(dot(vC.rgb, vec3(0.4))), nucleo * 0.4) * (nucleo * 1.3 + halo + ray), 1.0); }`,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 5;
  return {
    malla: m,
    poner(l: Luz[], asp: number, H: number) {
      const n = Math.min(N, l.length);
      for (let i = 0; i < n; i++) {
        P.setXYZW(i, ...l[i].p, l[i].r);
        C.setXYZW(i, ...l[i].c, l[i].rayos ?? 0);
      }
      P.needsUpdate = C.needsUpdate = true;
      g.instanceCount = n;
      u.uAsp.value = asp;
      u.uMin.value = 2.4 / H;
    },
  };
}
