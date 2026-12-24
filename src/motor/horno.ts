import * as THREE from 'three';
import { COMUN } from './glsl';

/**
 * The oven: turns a solid written as a distance field into a cloud of points on its skin, on the
 * GPU, once, at the start. Every texel starts at a random place and walks down the field until it is
 * on the surface: one step per pass (a loop in the shader takes some drivers many seconds to
 * compile). Two textures come out: where the point is (w: whatever the solid says of that place,
 * `region`; −1 if it never arrived) and which way its skin faces.
 */
export interface Horneado {
  pos: THREE.Texture;
  nor: THREE.Texture;
}

const VUELTAS = 26;

export async function hornear(renderer: THREE.WebGLRenderer, glsl: string, caja: [THREE.Vector3, THREE.Vector3], lado = 512): Promise<Horneado> {
  const op = { type: THREE.FloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, generateMipmaps: false, count: 2 } as const;
  let a = new THREE.WebGLRenderTarget(lado, lado, op), b = new THREE.WebGLRenderTarget(lado, lado, op);
  const mat = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: { uA: { value: caja[0] }, uB: { value: caja[1] }, tP: { value: null }, uV: { value: 0 } },
    vertexShader: `in vec3 position; void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `precision highp float; precision highp int; precision highp sampler2D;
      layout(location = 0) out vec4 oPos; layout(location = 1) out vec4 oNor;
      uniform vec3 uA, uB; uniform sampler2D tP; uniform int uV;
      ${COMUN}
      float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
      float smax(float a, float b, float k) { return -smin(-a, -b, k); }
      float elip(vec3 p, vec3 r) { float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / max(k1, 1e-5); }
      float cap(vec3 p, vec3 a, vec3 b, float r1, float r2) { vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - mix(r1, r2, h); }
      ${glsl}
      void main() {
        uint n = uint(gl_FragCoord.x) + uint(gl_FragCoord.y) * ${lado}u;
        vec3 p = uV == 0 ? mix(uA, uB, h3(n + 7u)) : texelFetch(tP, ivec2(gl_FragCoord.xy), 0).xyz;
        // The slope from four places round it.
        const float e = 0.0016; vec4 s = vec4(0.0);
        vec3 k[4] = vec3[4](vec3(1, -1, -1), vec3(-1, -1, 1), vec3(-1, 1, -1), vec3(1, 1, 1)); vec3 g = vec3(0.0); float d = 0.0;
        for (int i = 0; i < 4; i++) { float f = sdf(p + k[i] * e); g += k[i] * f; d += f * 0.25; }
        g /= 4.0 * e;
        if (uV < ${VUELTAS}) { oPos = vec4(p - d * g / max(dot(g, g), 0.05) * 0.85, 0.0); oNor = vec4(0.0); }
        else { oPos = vec4(p, abs(d) < 0.02 ? region(p) : -1.0); oNor = vec4(nrm(g), 0.0); }
      }`,
    depthTest: false,
    depthWrite: false,
  });
  const malla = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), mat);
  malla.frustumCulled = false;
  const esc = new THREE.Scene(), cam = new THREE.Camera();
  esc.add(malla);
  renderer.setRenderTarget(a);
  const lista = renderer.compileAsync(esc, cam);
  renderer.setRenderTarget(null);
  await lista;
  const antes = renderer.getRenderTarget();
  for (let v = 0; v <= VUELTAS; v++) {
    mat.uniforms.uV.value = v;
    mat.uniforms.tP.value = a.textures[0];
    renderer.setRenderTarget(b);
    renderer.render(esc, cam);
    [a, b] = [b, a];
  }
  renderer.setRenderTarget(antes);
  b.dispose();
  mat.dispose();
  return { pos: a.textures[0], nor: a.textures[1] };
}
