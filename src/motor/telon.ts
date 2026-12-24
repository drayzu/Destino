import * as THREE from 'three';
import { COMUN } from './glsl';

/**
 * A backdrop: something so large, or so solid, that the swarm alone would be thin. Each one is a
 * ray per pixel worked out in a shader: the Sun behind its wall, the inside of a turning world, a
 * planet, the dust of a galaxy. The swarm is drawn over it, and it is made of light too.
 *
 * It is a GLSL function `vec4 NAME(vec3 ro, vec3 rd, float b, vec4 q, vec4 z)`: from where the
 * camera is (in the backdrop's own frame) and which way the pixel looks, the light that comes from
 * there and how much of the sky it covers (premultiplied).
 */
export interface Telon {
  nombre: string;
  glsl: string;
  uniforms?: Record<string, THREE.IUniform>;
  /** Its exposure. */
  gana?: number;
}
/** What a stretch asks of its backdrop at a beat. */
export interface Puesta { q: [number, number, number, number]; z?: [number, number, number, number]; alfa: number; /** Drawn in front of the planets. */ frente?: boolean; /** Where its centre is, its size, and how it is turned. */ o?: [number, number, number]; esc?: number; m?: THREE.Matrix3; /** How far from its centre it draws anything (its radii): the rest of the screen is not even asked. */ borde?: number }

/** What several backdrops use. */
const COMUN_TELON = /* glsl */ `
  /** n, but the compiler cannot know it: it would write a long loop out in full, and take a minute over it. */
  int hasta(int n) { return n + int(min(uT, 0.0)); }
  float fbm(vec3 p) { return n3(p) * 0.52 + n3(p * 2.03 + 7.1) * 0.27 + n3(p * 4.11 + 3.7) * 0.14 + n3(p * 8.3 + 1.3) * 0.07; }
  /** The two places where a ray meets a ball of radius R round the origin (x > y: it does not). */
  vec2 choca(vec3 ro, vec3 rd, float R) { float B = dot(ro, rd), D = B * B - dot(ro, ro) + R * R; if (D < 0.0) return vec2(1.0, -1.0); D = sqrt(D); return vec2(-B - D, -B + D); }
  /** Stars by direction: e cells per face, k another set. */
  float astros(vec3 r, float e, float k, float px) {
    vec3 a = abs(r); vec2 q; float cara;
    if (a.x > a.y && a.x > a.z) { q = r.yz / a.x; cara = r.x > 0.0 ? 1.0 : 2.0; } else if (a.y > a.z) { q = r.xz / a.y; cara = r.y > 0.0 ? 3.0 : 4.0; } else { q = r.xy / a.z; cara = r.z > 0.0 ? 5.0 : 6.0; }
    vec2 g = q * e, c = floor(g); float n = hv(vec3(c, cara * 17.0 + k)); vec2 o = vec2(hv(vec3(c, cara * 31.0 + k)), hv(vec3(c, cara * 47.0 + k))) * 0.8 + 0.1;
    float d = length(g - c - o) / max(px * e, 1e-5); return pow(n, 9.0) * exp(-d * d * 0.7);
  }
`;

export function crearTelones(lista: Telon[], comunes: Record<string, THREE.IUniform>) {
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  const grupo = new THREE.Group();
  const todos = new Map<string, { malla: THREE.Mesh; u: Record<string, THREE.IUniform> }>();
  for (const t of lista) {
    const u = {
      ...comunes, ...(t.uniforms ?? {}),
      uInv: { value: new THREE.Matrix4() }, uRot: { value: new THREE.Matrix4() }, uRo: { value: new THREE.Vector3() },
      uB: { value: 0 }, uQ: { value: new THREE.Vector4() }, uZ: { value: new THREE.Vector4() }, uCaja: { value: new THREE.Vector4(0, 0, 1, 1) }, uAlfa: { value: 0 }, uT: { value: 0 }, uPix: { value: 0.001 }, uGana: { value: t.gana ?? 1 },
    };
    const malla = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: `uniform mat4 uInv, uRot; uniform vec4 uCaja; varying vec3 vR; void main() { vec2 e = uCaja.xy + position.xy * uCaja.zw; vec4 q = uInv * vec4(e, -1.0, 1.0); vR = mat3(uRot) * (q.xyz / q.w); gl_Position = vec4(e, 0.0, 1.0); }`,
      fragmentShader: /* glsl */ `precision highp float; precision highp int;
        uniform vec3 uRo; uniform vec4 uQ, uZ; uniform float uB, uAlfa, uT, uPix, uGana; varying vec3 vR;
        ${COMUN} ${COMUN_TELON} ${t.glsl}
        void main() { vec4 c = ${t.nombre}(uRo, normalize(vR), uB, uQ, uZ); gl_FragColor = vec4(max(c.rgb, 0.0) * uGana, clamp(c.a, 0.0, 1.0)) * uAlfa; }`,
      transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    }));
    malla.name = t.nombre; malla.frustumCulled = false; malla.visible = false; malla.renderOrder = -5;
    grupo.add(malla); todos.set(t.nombre, { malla, u });
  }
  return {
    grupo,
    /** Its exposure, to be tried from the console. */
    ganar(nombre: string, v: number) { todos.get(nombre)!.u.uGana.value = v; },
    apagar() { for (const { malla } of todos.values()) malla.visible = false; },
    encender(cuales?: Set<string>) { for (const [n, { malla }] of todos) if (!cuales || cuales.has(n)) malla.visible = true; },
    poner(nombre: string, p: Puesta, origen: [number, number, number], b: number, camera: THREE.PerspectiveCamera, H: number, t: number, orden = -5) {
      const x = todos.get(nombre)!;
      if (p.alfa < 0.002) return;
      x.malla.visible = true; x.malla.renderOrder = orden;
      const u = x.u;
      u.uInv.value.copy(camera.projectionMatrixInverse); u.uRot.value.copy(camera.matrixWorld);
      const C = new THREE.Vector3(...(p.o ?? origen));
      u.uRo.value.copy(camera.position).sub(C).divideScalar(p.esc ?? 1);
      if (p.m) { const T = p.m.clone().transpose(); u.uRo.value.applyMatrix3(T); u.uRot.value.setPosition(0, 0, 0).premultiply(new THREE.Matrix4().setFromMatrix3(T)); }
      u.uCaja.value.set(0, 0, 1, 1);
      if (p.borde) {
        const c = C.applyMatrix4(camera.matrixWorldInverse), R = p.borde * (p.esc ?? 1), z = -c.z;
        if (z + R < 0) { x.malla.visible = false; return; }
        if (z > R * 1.3) {
          const py = camera.projectionMatrix.elements[5], px = camera.projectionMatrix.elements[0], ex = [(c.x - R) / (z - R), (c.x - R) / (z + R), (c.x + R) / (z - R), (c.x + R) / (z + R)].map((e) => e * px), ey = [(c.y - R) / (z - R), (c.y - R) / (z + R), (c.y + R) / (z - R), (c.y + R) / (z + R)].map((e) => e * py);
          const x0 = Math.max(-1, Math.min(...ex)), x1 = Math.min(1, Math.max(...ex)), y0 = Math.max(-1, Math.min(...ey)), y1 = Math.min(1, Math.max(...ey));
          if (x1 <= x0 || y1 <= y0) { x.malla.visible = false; return; }
          u.uCaja.value.set((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2);
        }
      }
      u.uB.value = b; u.uQ.value.set(...p.q); u.uZ.value.set(...(p.z ?? [0, 0, 0, 0])); u.uAlfa.value = p.alfa; u.uT.value = t;
      u.uPix.value = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / H;
    },
  };
}
export type Telones = ReturnType<typeof crearTelones>;
