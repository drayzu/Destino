import { acabadoHabitat, LUZ_NAVE, solNave } from './materiales-nave';
import { logDepth } from './motor/logdepth';
import * as THREE from 'three';
import { materia, materiaBuilder, type Nube } from './motor/materia';

/**
 * A world that turns (an O'Neill cylinder), drawn as surfaces of light rather than a cloud of points
 * (Diego, 30 Oct: the cylinder needed it most): three strips of land and three of windows, its end
 * walls and three mirrors, all turning together round the axis.
 *
 * - Inside (the land, seen from within): a landscape worked out in the shader, fields and hedges,
 *   woods, a river down each strip, towns, a haze that thickens with distance, so the land that
 *   rises up the sides and passes overhead reads as land, far and near. The windows let the stars
 *   through and a glow of sunlight in.
 * - Outside (the hull): dark, with fine panel lines and a rim of light; the windows are glass,
 *   through which the land of the far side shows. The mirrors are bright glass panels.
 * - Clouds, in points, float in the middle.
 *
 * Local frame: the axis is +Z (sunward), radius `RC`, length `LC`. Strip k (0..5) spans the angle
 * [k·π/3, (k+1)·π/3]; even strips are land, odd ones windows. `giro` turns everything.
 */

export interface Cilindro {
  grupo: THREE.Group;
  /** Turns with the world (the clouds and the surfaces). */
  giro: THREE.Group;
  nubes: Nube;
  /** Per frame: presence (0..1), the turn (radians), and the camera (world). */
  update(on: number, ag: number, cam: THREE.Vector3): void;
}

const COMUN = /* glsl */ `
  uniform float uOn, uFundido, uRC, uLC;
  uniform vec3 uCamL;
  varying vec3 vL;
  varying vec3 vV;
  #define TERCIO 1.0471976
  float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ruido(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) { return 0.5 * ruido(p) + 0.25 * ruido(p * 2.03) + 0.125 * ruido(p * 4.01) + 0.0625 * ruido(p * 8.02); }
  // A line of width w (in the pattern's units) at the integer values of x, anti-aliased.
  float raya(float x, float w) {
    float d = abs(fract(x + 0.5) - 0.5);
    float fw = max(fwidth(x), 1e-6);
    return 1.0 - smoothstep(w - fw, w + fw, d);
  }
  // A landscape on a strip of land «ancho» across and «largo» along (q: where, in those units; u, v:
  // the same as fractions): fields and hedges, woods, a river meandering down it, towns along the
  // river, a pale road on each edge. Periodic along v, so a ring closes on itself.
  vec3 paisaje(vec2 q, float u, float v, float semilla, float ancho, float largo) {
    float xr = 0.5 + 0.26 * sin(v * 12.566 + semilla) + 0.07 * sin(v * 43.98 + semilla * 2.0);
    float dr = abs(u - xr) * ancho;
    float rio = 1.0 - smoothstep(0.0016, 0.0016 + fwidth(dr) * 1.5, dr);
    float orilla = 1.0 - smoothstep(0.0016, 0.006, dr);
    vec2 c = q / vec2(0.005, 0.008) + vec2(0.0, 0.3 * sin(q.x * 120.0));
    vec2 id = floor(c);
    float h = h21(id + semilla);
    vec3 campo = h < 0.3 ? vec3(0.13, 0.25, 0.07) : h < 0.55 ? vec3(0.22, 0.32, 0.08) : h < 0.75 ? vec3(0.40, 0.36, 0.12) : h < 0.9 ? vec3(0.30, 0.21, 0.11) : vec3(0.17, 0.30, 0.12);
    campo *= 0.85 + 0.3 * ruido(q * 900.0);
    if (h > 0.55 && h < 0.9) campo *= 0.9 + 0.1 * sin((h > 0.75 ? c.x : c.y) * 40.0);
    float seto = max(raya(c.x, 0.04), raya(c.y, 0.025));
    campo = mix(campo, vec3(0.09, 0.14, 0.07), seto * 0.8);
    float bosque = smoothstep(0.58, 0.64, fbm(q * 55.0 + semilla));
    campo = mix(campo, vec3(0.07, 0.13, 0.07) * (0.7 + 0.6 * ruido(q * 1400.0)), bosque);
    float pueblo = 0.0;
    for (int i = 0; i < 4; i++) {
      float vt = (float(i) + 0.5) / 4.0 + 0.07 * sin(semilla + float(i));
      float ut = 0.5 + 0.26 * sin(vt * 12.566 + semilla) + 0.07 * sin(vt * 43.98 + semilla * 2.0) + 0.08 * (h21(vec2(float(i), semilla)) - 0.5);
      vec2 dq = vec2((u - ut) * ancho, (v - vt) * largo);
      pueblo = max(pueblo, 1.0 - smoothstep(0.004, 0.016, length(dq * vec2(1.0, 0.6))));
    }
    vec2 cc = q / 0.0022;
    float manzana = (1.0 - max(raya(cc.x, 0.12), raya(cc.y, 0.12))) * step(0.35, h21(floor(cc)));
    vec3 tejados = mix(vec3(0.42, 0.40, 0.36), vec3(0.62, 0.58, 0.5), h21(floor(cc) + 3.0));
    campo = mix(campo, mix(vec3(0.3, 0.3, 0.28), tejados, manzana), pueblo * 0.9);
    campo = mix(campo, vec3(0.16, 0.22, 0.12), orilla * 0.5);
    vec3 agua = vec3(0.24, 0.40, 0.52) + 0.25 * pow(ruido(q * 2000.0), 6.0);
    campo = mix(campo, agua, rio);
    float costa = smoothstep(0.035, 0.0, u) + smoothstep(0.965, 1.0, u);
    campo = mix(campo, vec3(0.45, 0.46, 0.43), costa * 0.8);
    // (a little less vivid than a game's: seen through air, at the series' quiet pitch)
    return mix(campo, vec3(dot(campo, vec3(0.3, 0.55, 0.15))), 0.22);
  }
  // The strip (0..5) and where across it (0..1) and along the axis (0..1) this point is.
  vec3 franja() {
    float fi = atan(vL.y, vL.x);
    if (fi < 0.0) fi += 6.2831853;
    float s = fi / TERCIO;
    return vec3(floor(s), fract(s), vL.z / uLC + 0.5);
  }
`;

const VERT = /* glsl */ `
  varying vec3 vL;
  varying vec3 vV;
  void main() {
    vL = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vV = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

/** The land, seen from inside (and, through the windows, from outside). */
const TIERRA = /* glsl */ `
  ${COMUN}
  void main() {
    vec3 f = franja();
    float k = f.x;
    float u = f.y;
    float v = f.z;
    // Haze: the air inside, thicker the farther the view runs through it (the far end and the land
    // overhead go pale blue); from outside, only the stretch inside counts.
    vec3 dirL = vL - uCamL;
    float d = length(dirL);
    dirL /= max(d, 1e-9);
    float a2 = dot(dirL.xy, dirL.xy);
    float b2 = dot(uCamL.xy, dirL.xy);
    float c2 = dot(uCamL.xy, uCamL.xy) - uRC * uRC;
    float tIn = 0.0;
    if (c2 > 0.0 && a2 > 1e-9) tIn = max(0.0, (-b2 - sqrt(max(b2 * b2 - a2 * c2, 0.0))) / a2);
    float bruma = 1.0 - exp(-max(d - tIn, 0.0) / (uLC * 0.7));
    vec3 aire = vec3(0.42, 0.52, 0.64);
    if (mod(k, 2.0) > 0.5) {
      // A window, from inside: a strip of sky, the sunlight the mirrors send in, brightest along its
      // middle, through the same air as the land (so far off it is haze too); a few fine frames.
      float centro = 1.0 - abs(u - 0.5) * 2.0;
      vec3 cielo = mix(vec3(0.42, 0.55, 0.72), vec3(0.92, 0.94, 0.9), pow(centro, 2.2));
      float marco = raya(vL.z / uLC * 12.0, 0.015) * 0.18;
      vec3 luz = cielo * (0.24 + 0.12 * centro) * (1.0 - marco);
      luz = mix(luz, aire * 0.6, bruma * 0.6);
      // (only from inside: from outside, the glass shows the land of the far side through it)
      // (fading in over the whole approach to the door, not at the moment the camera crosses it)
      float dentroT = (1.0 - smoothstep(uRC * 0.9, uRC * 1.4, length(uCamL.xy))) * (1.0 - smoothstep(uLC * 0.5 - 0.05, uLC * 0.5 + 0.7, abs(uCamL.z)));
      gl_FragColor = vec4(luz * dentroT * uOn * uFundido, dentroT * uOn * uFundido);
      return;
    }
    vec3 campo = paisaje(vec2(u * TERCIO * uRC, vL.z), u, v, k * 13.7, TERCIO * uRC, uLC);
    // Light: sunlight through the windows, brightest beside them.
    float sol = 0.75 + 0.35 * (smoothstep(0.3, 0.0, u) + smoothstep(0.7, 1.0, u));
    vec3 col = campo * sol * 1.25;
    col = mix(col, aire, bruma * 0.8);
    gl_FragColor = vec4(col * uOn * uFundido, uOn * uFundido);
  }
`;

/** The hull, seen from outside: dark panels and fine lines; the windows are glass. */
const CASCO = /* glsl */ `
  ${COMUN}
  varying vec3 vN;
  void main() {
    vec3 f = franja();
    float k = f.x;
    float u = f.y;
    vec3 n = normalize(vN);
    float rim = pow(max(1.0 - abs(dot(n, normalize(-vV))), 0.0), 3.0);
    if (mod(k, 2.0) > 0.5) {
      // Glass: mostly clear (the land of the far side shows through); mullions across.
      float mull = raya(vL.z / uLC * 36.0, 0.05);
      float cant = smoothstep(0.03, 0.0, u) + smoothstep(0.97, 1.0, u);
      vec3 col = vec3(0.03, 0.05, 0.07) + vec3(0.5, 0.58, 0.66) * (mull * 0.2 + cant * 0.6) + vec3(0.35, 0.45, 0.55) * rim * 0.6;
      float a = 0.1 + 0.3 * mull + 0.8 * cant;
      gl_FragColor = vec4(col * uOn * uFundido, clamp(a, 0.0, 1.0) * uOn * uFundido);
      return;
    }
    // Panels: rings round the hull, seams along it.
    float anillos = raya(vL.z / uLC * 30.0, 0.03);
    float costuras = raya(u * 6.0, 0.025);
    float bordes = smoothstep(0.02, 0.0, u) + smoothstep(0.98, 1.0, u);
    vec3 col = vec3(0.022, 0.025, 0.03) * (0.8 + 0.4 * ruido(vec2(u * 30.0, vL.z * 200.0)));
    col += vec3(0.32, 0.36, 0.4) * (anillos * 0.13 + costuras * 0.09 + bordes * 0.4);
    col += vec3(0.3, 0.38, 0.46) * rim * 0.7;
    gl_FragColor = vec4(col * uOn * uFundido, uOn * uFundido);
  }
`;

/** The end walls: dark discs with rings and spokes; open in the middle (the door). */
const PARED = /* glsl */ `
  ${COMUN}
  varying vec3 vN;
  void main() {
    float r = length(vL.xy) / uRC;
    float fi = atan(vL.y, vL.x);
    float anillos = raya(r * 7.0, 0.04);
    float rayos = raya(fi / 6.2831853 * 24.0, 0.03);
    float borde = smoothstep(0.96, 1.0, r) + smoothstep(0.36, 0.32, r);
    vec3 n = normalize(vN);
    float rim = pow(max(1.0 - abs(dot(n, normalize(-vV))), 0.0), 3.0);
    vec3 col = vec3(0.03, 0.034, 0.04) + vec3(0.32, 0.36, 0.4) * (anillos * 0.1 + rayos * 0.06 + borde * 0.35) + vec3(0.3, 0.38, 0.46) * rim * 0.4;
    gl_FragColor = vec4(col * uOn * uFundido, uOn * uFundido);
  }
`;

/** A mirror: bright glass that catches the Sun, framed. */
const ESPEJO = /* glsl */ `
  ${COMUN}
  varying vec3 vN;
  varying vec2 vUv;
  void main() {
    vec3 n = normalize(vN);
    float fres = pow(max(1.0 - abs(dot(n, normalize(-vV))), 0.0), 2.0);
    float marco = max(smoothstep(0.02, 0.0, vUv.x) + smoothstep(0.98, 1.0, vUv.x), smoothstep(0.012, 0.0, vUv.y) + smoothstep(0.988, 1.0, vUv.y));
    float vetas = raya(vUv.y * 12.0, 0.03) * 0.25;
    // (the Sun caught in it: a soft bright band that slides with the view)
    float brillo = pow(max(0.0, 1.0 - abs(vUv.x - 0.5 - 0.3 * n.x) * 2.2), 4.0) * 0.18;
    vec3 col = vec3(0.025, 0.035, 0.05) + vec3(0.35, 0.42, 0.5) * fres * 0.35 + vec3(0.9, 0.88, 0.8) * brillo + vec3(0.5, 0.56, 0.62) * (marco * 0.6 + vetas * 0.15);
    float a = 0.35 + 0.3 * fres + marco;
    // (from inside, through the windows, only their backs: dim, the stars mostly through)
    float dentro = (1.0 - smoothstep(uRC * 0.9, uRC * 1.4, length(uCamL.xy))) * (1.0 - smoothstep(uLC * 0.5 - 0.05, uLC * 0.5 + 0.7, abs(uCamL.z)));
    col *= 1.0 - dentro;
    a *= 1.0 - dentro;
    gl_FragColor = vec4(col * uOn * uFundido, clamp(a, 0.0, 1.0) * uOn * uFundido);
  }
`;

const VERT_N = /* glsl */ `
  varying vec3 vL;
  varying vec3 vV;
  varying vec3 vN;
  varying vec2 vUv;
  void main() {
    vL = position;
    vUv = uv;
    vN = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vV = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

export function crearCilindro(RC: number, LC: number): Cilindro {
  const grupo = new THREE.Group();
  const giro = new THREE.Group();
  grupo.add(giro);
  const uniforms = { uOn: { value: 0 }, uFundido: { value: 1 }, uRC: { value: RC }, uLC: { value: LC }, uCamL: { value: new THREE.Vector3() } };
  const mat = (frag: string, side: THREE.Side, vert = VERT, depthWrite = true) =>
    logDepth(new THREE.ShaderMaterial({
      uniforms,
      vertexShader: vert,
      fragmentShader: frag,
      side,
      transparent: true,
      depthTest: true,
      depthWrite,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    }));
  // The tube, axis along +Z.
  const tubo = new THREE.CylinderGeometry(RC, RC, LC, 240, 48, true);
  tubo.rotateX(Math.PI / 2);
  const tierra = new THREE.Mesh(tubo, mat(TIERRA, THREE.BackSide));
  tierra.renderOrder = -2;
  const casco = new THREE.Mesh(tubo, mat(CASCO, THREE.FrontSide, VERT_N));
  casco.renderOrder = -1;
  giro.add(tierra, casco);
  // The end walls (an annulus each: the middle is the door).
  for (const z of [-LC / 2, LC / 2]) {
    const g = new THREE.RingGeometry(RC * 0.32, RC, 120, 6);
    const pared = new THREE.Mesh(g, mat(PARED, THREE.DoubleSide, VERT_N));
    pared.position.z = z;
    pared.renderOrder = -1;
    giro.add(pared);
  }
  // The mirrors: one beside each window, hinged at the shaded end (−Z), opened 28° outwards.
  const abre = THREE.MathUtils.degToRad(28);
  for (let k = 0; k < 3; k++) {
    const fi0 = ((2 * k + 1) * Math.PI) / 3;
    const g = new THREE.PlaneGeometry(1, 1, 24, 8);
    const pos = g.getAttribute('position') as THREE.BufferAttribute;
    const uv = g.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const a = uv.getX(i);
      const b = uv.getY(i);
      const fi = fi0 + a * (Math.PI / 3);
      const rr = RC + b * LC * Math.sin(abre);
      pos.setXYZ(i, Math.cos(fi) * rr, Math.sin(fi) * rr, -LC / 2 + b * LC * Math.cos(abre));
    }
    g.computeVertexNormals();
    const espejo = new THREE.Mesh(g, mat(ESPEJO, THREE.DoubleSide, VERT_N, false));
    espejo.renderOrder = 0;
    giro.add(espejo);
  }
  // Clouds: a thin shell of soft cloud a little above the land, wisps and gaps, drifting with the
  // world (from below, the land shows through its gaps; from the axis, the land under a veil).
  const nubeG = new THREE.CylinderGeometry(RC * 0.8, RC * 0.8, LC * 0.92, 200, 24, true);
  nubeG.rotateX(Math.PI / 2);
  const nubeM = new THREE.Mesh(
    nubeG,
    logDepth(new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERT,
      fragmentShader: /* glsl */ `
        ${COMUN}
        void main() {
          float fi = atan(vL.y, vL.x);
          vec2 q = vec2(fi * 6.0, vL.z / uLC * 22.0);
          float n = fbm(q) * 0.65 + fbm(q * 2.7 + 3.0) * 0.35;
          float nube = smoothstep(0.52, 0.74, n);
          // (thinner towards the end walls)
          nube *= smoothstep(0.5, 0.42, abs(vL.z / uLC));
          float d = length(vV);
          vec3 col = vec3(0.96, 0.97, 1.0) * (0.55 + 0.35 * n);
          gl_FragColor = vec4(col * nube * 0.5 * uOn * uFundido, nube * 0.6 * uOn * uFundido);
        }
      `,
      side: THREE.DoubleSide,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    })),
  );
  nubeM.renderOrder = 0;
  giro.add(nubeM);
  // (the clouds of points are no longer drawn; kept empty for whoever focuses them)
  const b = materiaBuilder(133);
  b.push(0, 0, 0, 0xffffff, 0.0001, 0);
  const nubes = materia(b.data(), {
    pre: /* glsl */ `uniform float uCil;`,
    move: /* glsl */ `em *= uCil;`,
    uniforms: { uCil: { value: 0 } },
  });
  nubes.u.uSpread.value = 0;
  nubes.u.uFuente.value = 0.2;
  giro.add(nubes.points);
  const inv = new THREE.Matrix4();
  return {
    grupo,
    giro,
    nubes,
    update(on, ag, cam) {
      uniforms.uOn.value = on;
      giro.rotation.z = ag;
      giro.updateMatrixWorld(true);
      uniforms.uCamL.value.copy(cam).applyMatrix4(inv.copy(giro.matrixWorld).invert());
      nubes.u.uCil.value = on;
      const vis = on > 0.002;
      giro.visible = vis;
    },
  };
}

/**
 * A ring of a ship that is a world: a band of radius `R` and width `W` whose inside is land (the
 * same landscape), a dark hull outside with rows of lit windows, side walls, a glass roof `H` above
 * the land, and spokes to the spine. Local frame: the ship's axis is +Z, the ring in the plane z = 0.
 * `uDentro` (0..1): the camera inside the ring, under its roof (the haze then runs along the view).
 */
const TIERRA_ANILLO = /* glsl */ `
  ${COMUN}
  uniform float uR, uW, uDentro, uSemilla;
  void main() {
    float fi = atan(vL.y, vL.x);
    if (fi < 0.0) fi += 6.2831853;
    float u = vL.z / uW + 0.5;
    float v = fi / 6.2831853;
    vec3 campo = paisaje(vec2(u * uW, fi * uR), u, v, uSemilla, uW, 6.2831853 * uR);
    float d = length(vV);
    float bruma = mix(0.17, 1.0 - exp(-d / (uR * 1.6)), uDentro);
    // The glazed roof throws a soft shadow along each bank. Outside, the far
    // fields sit behind two layers of glass; the travelling interior stays clear.
    float ribera = smoothstep(0.0, 0.22, min(u, 1.0-u));
    float cubierta = mix(0.51 + 0.31 * ribera, 1.2, uDentro);
    vec3 col = mix(campo * cubierta, vec3(0.32, 0.43, 0.51), bruma * 0.78);
    gl_FragColor = vec4(col * uOn * uFundido, uOn * uFundido);
  }
`;
const CASCO_ANILLO = /* glsl */ `
  ${COMUN}
  ${LUZ_NAVE}
  uniform float uW, uSemilla;
  uniform sampler2D uAcabado;
  varying vec3 vN;
  varying vec2 vUv;
  void main() {
    float u = vL.z / uW + 0.5;
    vec4 piel = texture2D(uAcabado, vec2(-vUv.x + uSemilla * 0.083, u));
    vec3 n = normalize(vN), v = normalize(-vV), l = luzNave();
    float sol = max(dot(n, l), 0.0);
    float brillo = pow(max(dot(n, normalize(l + v)), 0.0), 68.0);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    float galeria = 1.0 - smoothstep(0.041, 0.065, abs(u - 0.47));
    vec3 albedo = piel.rgb * piel.rgb;
    vec3 col = albedo * (vec3(0.10, 0.14, 0.18) + vec3(1.09, 1.02, 0.89) * sol);
    col += vec3(0.68, 0.75, 0.8) * (brillo * (0.04 + galeria * 0.12) + fresnel * 0.052);
    col += vec3(0.93, 0.63, 0.36) * piel.a;
    gl_FragColor = vec4(col * uOn * uFundido, uOn * uFundido);
  }
`;
const TECHO = /* glsl */ `
  ${COMUN}
  uniform float uW;
  varying vec3 vN;
  void main() {
    float fi = atan(vL.y, vL.x);
    float u = vL.z / uW + 0.5;
    float mull = max(raya(fi / 6.2831853 * 180.0, 0.03), raya(u * 6.0, 0.03));
    vec3 n = normalize(vN);
    float rim = pow(max(1.0 - abs(dot(n, normalize(-vV))), 0.0), 3.0);
    vec3 col = vec3(0.4, 0.48, 0.56) * (mull * 0.12 + rim * 0.3);
    gl_FragColor = vec4(col * uOn * uFundido, (0.04 + 0.3 * mull) * uOn * uFundido);
  }
`;
const LADO = /* glsl */ `
  ${COMUN}
  ${LUZ_NAVE}
  uniform float uR;
  varying vec3 vN;
  void main() {
    float r = length(vL.xy) / uR;
    float fi = atan(vL.y, vL.x) / 6.2831853;
    float aro = smoothstep(0.983, 0.99, r) + 0.6 * (1.0 - smoothstep(0.865, 0.875, r));
    float bay = fi * 64.0;
    float tramo = smoothstep(0.04, 0.09, abs(fract(bay) - 0.5));
    float zanja = smoothstep(0.903, 0.915, r) * (1.0 - smoothstep(0.946, 0.955, r)) * tramo;
    vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
    float sol = max(dot(n, luzNave()), 0.0);
    vec3 col = mix(vec3(0.13, 0.145, 0.15), vec3(0.030, 0.042, 0.05), zanja);
    col += vec3(0.23, 0.245, 0.25) * aro + 0.055 * raya(bay, 0.025);
    col *= vec3(0.19, 0.24, 0.30) + sol * vec3(0.97, 0.91, 0.82);
    gl_FragColor = vec4(col * uOn * uFundido, uOn * uFundido);
  }
`;
/** Small riverside settlements. Footprints follow the curvature of the land;
 * gravity is outwards, so their roofs sit closer to the axis than their bases. */
function barriosDelAnillo(R: number, W: number, semilla: number) {
  const pos: number[] = [], color: number[] = [], indices: number[] = [];
  let estado = Math.round(semilla * 1793);
  const azar = () => {
    estado = (Math.imul(1664525, estado) + 1013904223) >>> 0;
    return estado / 4294967296;
  };
  function edificio(fi: number, z: number, largo: number, ancho: number, alto: number) {
    const paredes = [0.25, 0.36, 0.21, 0.31, 0.52 + 0.18 * azar()];
    const esquinas = [[-1,-1], [1,-1], [1,1], [-1,1]];
    for (let cara = 0; cara < 5; cara++) {
      const inicio = pos.length / 3;
      const tono = paredes[cara];
      for (let j = 0; j < 4; j++) {
        const techo = cara === 4 || j >= 2;
        const k = cara === 4 ? j : (cara + (j === 1 || j === 2 ? 1 : 0)) % 4;
        const [x, y] = esquinas[k];
        const a = fi + x * largo / (2*R);
        const r = techo ? R - alto : R + 0.00004;
        pos.push(Math.cos(a)*r, Math.sin(a)*r, z + y*ancho/2);
        const luz = tono * (techo ? 1 : 0.73);
        color.push(luz, luz * 0.99, luz * 0.91);
      }
      indices.push(inicio, inicio+1, inicio+2, inicio, inicio+2, inicio+3);
    }
  }
  for (let barrio = 0; barrio < 14; barrio++) {
    const centro = (barrio + 0.34*azar()) * 2*Math.PI / 14;
    const margen = barrio % 2 ? -1 : 1;
    for (let calle = 0; calle < 6; calle++) {
      const a = centro + (calle-2.5) * 0.017;
      // This is the same meander that paisaje() paints beneath the buildings.
      const rio = 0.5 + 0.26*Math.sin(a*2+semilla) + 0.07*Math.sin(a*7+semilla*2);
      for (let fila = 0; fila < 4; fila++) {
        if (azar() < 0.24) continue;
        const z = W * (rio-0.5) + margen * (0.0048 + fila*0.0025);
        if (Math.abs(z) > W*0.47) continue;
        edificio(a, z, 0.00065 + azar()*0.0011, 0.0008 + azar()*0.0011,
          0.00032 + azar()**2 * 0.0019);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('aFachada', new THREE.Float32BufferAttribute(color,3));
  geo.setIndex(indices);
  return geo;
}

const VERT_BARRIO = /* glsl */ `
  attribute vec3 aFachada;
  varying vec3 vFachada;
  void main() {
    vFachada = aFachada;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`;
const BARRIO = /* glsl */ `
  uniform float uOn, uFundido;
  varying vec3 vFachada;
  void main() {
    vec3 col = vFachada * vec3(0.59,0.62,0.65);
    gl_FragColor = vec4(col*uOn*uFundido, uOn*uFundido);
  }
`;

export interface Anillo {
  grupo: THREE.Group;
  /** Per frame: presence, the turn (radians), whether the camera is inside it (0..1). */
  update(on: number, ag: number, dentro: number): void;
}

let texturaHabitat: THREE.DataTexture | undefined;

export function crearAnillo(R: number, W: number, H: number, semilla = 1, detalle = 1): Anillo {
  const grupo = new THREE.Group();
  const uniforms = {
    uOn: { value: 0 },
    uFundido: { value: 1 },
    uRC: { value: R },
    uLC: { value: W },
    uCamL: { value: new THREE.Vector3() },
    uR: { value: R },
    uSolMundo: { value: solNave },
    uAcabado: { value: texturaHabitat ??= acabadoHabitat() },
    uW: { value: W },
    uDentro: { value: 0 },
    uSemilla: { value: semilla * 7.3 },
  };
  const mat = (frag: string, side: THREE.Side, vert = VERT_N, depthWrite = true) =>
    logDepth(new THREE.ShaderMaterial({
      uniforms,
      vertexShader: vert,
      fragmentShader: frag,
      side,
      transparent: true,
      depthTest: true,
      depthWrite,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    }));
  const seg = Math.round(240 * detalle);
  const banda = new THREE.CylinderGeometry(R, R, W, seg, 4, true);
  banda.rotateX(Math.PI / 2);
  const tierra = new THREE.Mesh(banda, mat(TIERRA_ANILLO, THREE.BackSide, VERT));
  tierra.renderOrder = -2;
  // A recessed gallery, two armoured shoulders and narrow polished edge rails.
  // The profile supplies actual depth at grazing angles and at the silhouette.
  const seccion = [
    [-0.5, 0], [-0.486, 0.0016], [-0.472, 0.0016], [-0.46, 0.0008],
    [-0.43, 0.0011], [-0.40, 0.0036], [-0.17, 0.0036], [-0.12, 0.0024],
    [-0.10, 0.0033], [-0.086, 0.0033], [-0.077, 0.0004],
    [0.021, 0.0004], [0.033, 0.0033], [0.046, 0.0033], [0.057, 0.0023],
    [0.12, 0.0040], [0.38, 0.0040], [0.43, 0.0010], [0.46, 0.0008],
    [0.472, 0.0016], [0.486, 0.0016], [0.5, 0],
  ].map(([z, altura]) => new THREE.Vector2(R + altura, z * W));
  const blindaje = new THREE.LatheGeometry(seccion, seg);
  blindaje.rotateX(Math.PI / 2);
  const casco = new THREE.Mesh(blindaje, mat(CASCO_ANILLO, THREE.FrontSide));
  casco.renderOrder = -1;
  const techoG = new THREE.CylinderGeometry(R - H, R - H, W, seg, 2, true);
  techoG.rotateX(Math.PI / 2);
  const techo = new THREE.Mesh(techoG, mat(TECHO, THREE.DoubleSide, VERT_N, false));
  techo.renderOrder = 1;
  const barrios = new THREE.Mesh(barriosDelAnillo(R, W, uniforms.uSemilla.value),
    mat(BARRIO, THREE.DoubleSide, VERT_BARRIO));
  barrios.renderOrder = -1;
  grupo.add(tierra, casco, techo, barrios);
  for (const z of [-W / 2, W / 2]) {
    const lado = new THREE.Mesh(new THREE.RingGeometry(R - H, R, seg, 2), mat(LADO, THREE.DoubleSide));
    lado.position.z = z;
    lado.renderOrder = -1;
    grupo.add(lado);
  }
  return {
    grupo,
    update(on, ag, dentro) {
      uniforms.uOn.value = on;
      uniforms.uDentro.value = dentro;
      grupo.rotation.z = ag;
      grupo.visible = on > 0.002;
    },
  };
}
