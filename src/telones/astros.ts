import type { Telon } from '../motor/telon';

/**
 * The worlds, each a ball of radius 1 worked out pixel by pixel: real maps for what is known, and on
 * top of them relief, craters and cloud that go on as the camera comes near (always finer than the
 * map, never finer than a pixel). The air is not painted: it is light scattered on the way through,
 * so its blue edge and its red sunsets come out on their own.
 *
 * z.xyz: where the Sun is.
 */

/** What they all use. */
const SUELO = /* glsl */ `
  uniform sampler2D tMapa;
  /** Where a point of the ball is on its map, and how fine the map has to be for a pixel t away seen at mu. */
  vec2 enMapa(vec3 m) { return vec2(0.5 + atan(-m.z, m.x) / TAU, 0.5 + asin(clamp(m.y, -1.0, 1.0)) / PI); }
  float fino(float t, float mu, float ancho) { return max(log2(uPix * t / max(mu, 0.15) * ancho / TAU), 0.0); }
  mat3 vuelta(float k) { float a = k * 2.399, b = k * 1.13; return mat3(cos(a), sin(a) * cos(b), sin(a) * sin(b), -sin(a), cos(a) * cos(b), cos(a) * sin(b), 0.0, -sin(b), cos(b)); }
  /** One size of craters: a bowl with a raised rim, one in each cell or none. f: how many fit in a radius. */
  float crater(vec3 m, float f, float k, float hay) {
    vec3 q = vuelta(k) * m * f + k * 7.3, c = floor(q); float a = hv(c + 3.0); if (a > hay) return 0.0;
    vec3 o = c + 0.5 + (vec3(hv(c + 11.0), hv(c + 23.0), hv(c + 37.0)) - 0.5) * 0.40; float r = 0.11 + 0.13 * a / hay, d = length(q - o) / r;
    if (d > 1.7) return 0.0; float b = d < 1.0 ? (d * d - 1.0) * 0.55 + 0.10 * exp(-d * d * 14.0) : 0.0; return (b + 0.24 * exp(-pow((d - 1.0) * 3.8, 2.0)) * ss(1.7, 1.2, d)) * r / f;
  }
`;
/** The air: H its height, B how much it scatters (per radius, at the ground), M the haze that glows round the Sun. */
const AIRE = (H: number, B: [number, number, number], fuerza: number, haz: number) => /* glsl */ `
  const float HA = ${H.toFixed(5)}; const vec3 BE = vec3(${B.map((b) => (b / H).toFixed(3)).join(', ')});
  /** How much air there is from a place out to space (in heights): h above the ground, c the cosine with the vertical. */
  float columna(float h, float c) { float X = 1.0 / HA, s = 1.2533 * sqrt(X + h); if (c >= 0.0) return s / (s * c + 1.0) * exp(-h); float n = rz(1.0 - c * c), x0 = n * (X + h); return 2.5066 * sqrt(max(x0, 1.0)) * exp(min(X - x0, 9.0)) - s / (1.0 - s * c) * exp(-h); }
  vec3 alSol(vec3 p, vec3 L) { float r = length(p); return exp(-BE * HA * min(max(columna(max(r - 1.0, 0.0) / HA, dot(p, L) / r), 0.0), 4000.0)); }
  /** What the air between t0 and t1 adds, and what it lets through. */
  vec3 aire(vec3 ro, vec3 rd, float t0, float t1, vec3 L, out vec3 deja) {
    const int N = 14; float dt = (t1 - t0) / float(N), od = 0.0; vec3 c = vec3(0.0); float mu = dot(rd, L);
    for (int i = 0; i < hasta(N); i++) { vec3 p = ro + rd * (t0 + dt * (float(i) + 0.5)); float d = exp(-max(length(p) - 1.0, 0.0) / HA) * dt; od += d * 0.5; c += exp(-BE * od) * alSol(p, L) * d; od += d * 0.5; }
    deja = exp(-BE * od); float mie = ${haz.toFixed(3)} * 0.10 / pow(1.62 - 1.55 * mu, 1.5); return c * BE * (0.75 * (1.0 + mu * mu) * 0.55 + mie) * ${fuerza.toFixed(3)};
  }
  const float TECHO = 1.0 + HA * 7.0;
`;
/** A ball of rock with nothing over it (or hardly anything): the ray goes down through its relief. `alto`: its highest ground. */
const ROCA = (alto: number, sombra = 7, pasos = 44, grueso = 0.0026) => /* glsl */ `
  const float ALTO = ${alto.toFixed(4)};
  /** How much of its relief there is: none from afar, all of it from near. (The ray and the shadow must agree, or the ground is buried in its own shadow.) */
  float gRel = 1.0;
  /** Where the ray touches the ground (-1: it does not), px how fine to look. */
  float baja(vec3 ro, vec3 rd, float cerca) {
    gRel = cerca;
    vec2 h = choca(ro, rd, 1.0 + ALTO); if (h.x > h.y || h.y < 0.0) return -1.0; float t = max(h.x, 0.0);
    if (cerca < 0.01) { vec2 g = choca(ro, rd, 1.0); return g.x < g.y ? g.x : -1.0; }
    for (int i = 0; i < hasta(${pasos}); i++) { vec3 p = ro + rd * t; float r = length(p), d = r - 1.0 - gRel * relieve(p / r, max(uPix * t * 2.0, ${grueso.toFixed(4)})); if (d < uPix * t * 0.7) return t; if (t > h.y) return -1.0; t += max(d * 0.62, uPix * t * 0.6); }
    return t;
  }
  vec3 cuesta(vec3 n, float px, float fuerza) { vec3 a = nrm(cross(n, abs(n.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))), b = cross(n, a); float e = max(px * 1.2, 0.00035), h = 0.0; vec2 g = vec2(0.0); /* (one call in a loop, not three: it is three times as quick to compile) */ for (int i = 0; i < hasta(3); i++) { vec2 o = i == 1 ? vec2(e, 0.0) : i == 2 ? vec2(0.0, e) : vec2(0.0); float x = relieve(nrm(n + a * o.x + b * o.y), px); if (i == 0) h = x; else if (i == 1) g.x = x - h; else g.y = x - h; } return nrm(n - (a * g.x + b * g.y) / e * fuerza); }
  /** The shadow of the ground on itself, when the Sun is low. */
  float sombra(vec3 p, vec3 n, vec3 L, float px) { float dia = dot(n, L); if (dia > 0.55 || dia < -0.12) return dia < 0.0 ? 0.0 : 1.0; float k = 1.0, t = max(px * 2.5, 0.0012); for (int i = 0; i < hasta(${sombra}); i++) { vec3 q = p + L * t; float r = length(q), d = r - 1.0 - gRel * relieve(q / r, max(px, t * 0.06)); k = min(k, 0.5 + d / t * 14.0); t *= 1.75; } return ss(0.0, 1.0, k); }
`;
const cabeza = (n: string) => `vec4 ${n}(vec3 ro, vec3 rd, float b, vec4 q, vec4 z)`;

// ---------------------------------------------------------------- the Earth

/** q.x its cities' lights (0: 1800, 1: today), q.y how hot it is seen (0 … 1), q.z its clouds, q.w how far it has been turned. */
const tierra: Telon = {
  nombre: 'tierra',
  glsl: /* glsl */ `
  uniform sampler2D tNubes, tLuces; ${SUELO} ${AIRE(0.0038, [0.040, 0.098, 0.245], 3.6, 0.35)}
  vec3 suya(vec3 n) { n.xy *= rot(0.30); n.xz *= rot(uQ.w); return n; }
  /** Its clouds: the ones there are, torn finer the nearer they are seen. */
  float nubes(vec3 m, float lod, float px) { float n = textureLod(tNubes, enMapa(m), lod).r; float d = 0.0; if (px < 0.02) d = (n3(m * 46.0) - 0.5) * 0.55 + (n3(m * 120.0 + 5.0) - 0.5) * 0.36 * ss(0.014, 0.004, px) + (n3(m * 330.0 + 9.0) - 0.5) * 0.24 * ss(0.005, 0.0015, px); return sat((n * (1.0 + 0.9 * d) - 0.10) * 1.25) * uQ.z; }
  ${cabeza('tierra')} {
    vec3 L = nrm(z.xyz), col = vec3(0.0), deja = vec3(1.0); float cov = 0.0; vec2 at = choca(ro, rd, TECHO), h = choca(ro, rd, 1.0); if (at.x > at.y || at.y < 0.0) return vec4(0.0);
    float tca = -dot(ro, rd), dmin = rz(dot(ro, ro) - tca * tca), pix = uPix * max(tca, 0.02), k = tca > 0.0 ? ss(1.0 + pix, 1.0 - pix, dmin) : 0.0; bool suelo = k > 0.0;
    float t0 = max(at.x, 0.0), t1 = suelo ? (h.x < h.y ? h.x : tca) : at.y; vec3 cie = aire(ro, rd, t0, t1, L, deja);
    if (suelo) {
      vec3 n = nrm(ro + rd * t1), v = -rd, m = suya(n), Lt = nrm(L - n * dot(n, L)); float mu = max(dot(n, v), 0.0), dia = dot(n, L), px = uPix * t1, lod = fino(t1, mu, 4096.0); vec2 uv = enMapa(m);
      vec3 sol = alSol(n * 1.0005, L) * ss(-0.02, 0.10, dia); float det = fbm(m * 60.0), finito = n3(m * 420.0);
      vec3 alb = textureLod(tMapa, uv, lod).rgb; alb *= alb; float mar = ss(-0.005, 0.030, alb.b - alb.r * 1.02) * ss(0.30, 0.10, alb.r);
      // Mountains: where the map gets lighter or darker, the ground goes up or down.
      vec2 e = vec2(1.6 / 4096.0 * exp2(lod), 0.0); float g0 = dot(alb, vec3(0.5, 0.4, 0.1)), gx = dot(pow(textureLod(tMapa, uv + e, lod).rgb, vec3(2.0)), vec3(0.5, 0.4, 0.1)) - g0, gy = dot(pow(textureLod(tMapa, uv + e.yx * 2.0, lod).rgb, vec3(2.0)), vec3(0.5, 0.4, 0.1)) - g0;
      vec3 es = nrm(vec3(n.z, 0.0, -n.x)), no = cross(n, es); vec3 nn = nrm(n - (es * -gx + no * gy) * 5.0 * (1.0 - mar) - (vec3(n3(m * 190.0), n3(m * 190.0 + 9.0), n3(m * 190.0 + 21.0)) - 0.5) * 0.16 * (1.0 - mar) * ss(0.006, 0.002, px));
      alb = mix(alb * vec3(1.12, 1.02, 0.86) * (0.70 + 0.60 * det), vec3(0.0035, 0.013, 0.040) + alb * 0.30, mar);
      // The clouds: four sheets, one over another, that shade each other and the ground.
      float som = nubes(suya(nrm(n + Lt * 0.0060)), lod + 1.0, px), luz = max(dot(nn, L), 0.0);
      vec3 H = nrm(L + v); float on = n3(m * 300.0 + uT * 0.05) - 0.5, nh = max(dot(nrm(n + 0.02 * on), H), 0.0), bri = pw(nh, 260.0) * 1.5 + pw(nh, 40.0) * 0.20;
      vec3 c = alb * luz * sol * (1.0 - 0.72 * som) * 3.4 + sol * mar * bri * (1.0 - som) * (0.25 + pow(1.0 - mu, 3.0));
      vec3 lu = textureLod(tLuces, uv, lod).rgb; float noche = ss(0.06, -0.16, dia), hoy = ss(0.42, 1.0, q.x), antes = ss(0.02, 0.45, q.x), titila = 0.86 + 0.14 * sin(uT * 3.0 + det * 40.0), tapada = nubes(m, lod, px);
      float em = lu.r * hoy + lu.g * antes * (1.0 - 0.6 * hoy); em = em * em * (0.35 + 1.5 * finito * finito) * titila * (1.0 - mar * 0.8);
      c += mix(vec3(1.0, 0.50, 0.17), vec3(1.0, 0.80, 0.52), sat(em * 1.3)) * em * 4.4 * noche * (1.0 - 0.6 * tapada) + vec3(0.0055, 0.010, 0.022) * noche * (0.4 + 0.9 * tapada + (1.0 - mar) * 0.25);
      for (int s = 0; s < 4; s++) {
        float R = 1.0022 + 0.0016 * float(s), up = float(s) * 0.21; vec2 g = choca(ro, rd, R); float tg = g.x < g.y ? g.x : t1; if (tg < 0.0) continue; vec3 pn = nrm(ro + rd * tg); float nu = nubes(suya(pn), lod, px), a = ss(up, up + 0.42, nu) * 0.62;
        if (a < 0.01) continue; float hacia = nubes(suya(nrm(pn + Lt * 0.0038)), lod + 0.5, px), di = dot(pn, L), rel = sat(0.72 + (nu - hacia) * 1.9 * ss(0.9, 0.2, di) + 0.10 * float(s));
        c = mix(c, sol * (max(di, 0.0) * 0.86 + 0.06) * rel * 1.75 + vec3(0.0040, 0.0062, 0.012) * noche, a);
      }
      if (q.y > 0.001) { float ca = 0.20 + 0.34 * (1.0 - mar) + 0.44 * sat(lu.r * 1.3) + 0.20 * (det - 0.5) + 0.10 * n3(m * 9.0 + vec3(0.0, uT * 0.15, 0.0)) - 0.12 * tapada; vec3 f = fuego(ca * (0.40 + 0.42 * q.y)) * (0.42 + 0.34 * q.y) * (0.30 + 0.70 * mu); c = mix(c, f, ss(0.0, 0.7, q.y)); deja = mix(deja, vec3(1.0), q.y); }
      col = c * deja * k; cov = k;
    }
    col += cie * (1.0 - 0.8 * q.y);
    if (q.y > 0.001 && tca > 0.0) { float al = max(dmin - 1.0, 0.0); col += vec3(1.0, 0.26, 0.05) * q.y * (exp(-al / 0.016) * 0.8 + exp(-al / 0.09) * 0.08) * (suelo ? pow(1.0 - max(dot(nrm(ro + rd * t1), -rd), 0.0), 4.0) : 1.0); }
    return vec4(col, max(cov, 1.0 - dot(deja, vec3(0.333))));
  }`,
};

// ---------------------------------------------------------------- the Moon

/** q.x how far its quarry has got, q.w how far it has been turned. */
const luna: Telon = {
  nombre: 'luna',
  glsl: /* glsl */ `
  ${SUELO}
  vec3 suya(vec3 n) { n = vec3(n.x, -n.z, n.y); n.xz *= rot(uQ.w); return n; }
  /** The quarry: terraces cut into the plain by its pole of light (0, 1, 0), square and in steps. */
  float cantera(vec3 n, out float borde) { borde = 0.0; if (n.y < 0.90 || uQ.x < 0.01) return 0.0; vec2 p = n.xz * 9.0, g = floor(p), f = abs(fract(p) - 0.5); float a = hv(vec3(g, 4.0)); if (a > 0.62 || length(g + 0.5) > 3.4) return 0.0; float m = max(f.x, f.y), e = (0.44 - m) * 9.0; if (e < 0.0) return 0.0; float s = floor(min(e, 4.0)); borde = ss(0.20, 0.0, fract(e)) * step(e, 4.5); return -(s + 1.0) * 0.0021 * ss(a, a + 0.3, uQ.x); }
  float relieve(vec3 n, float px) {
    vec3 m = suya(n); float h = 0.0, b; for (int i = 0; i < 8; i++) { float f = 5.0 * pow(2.05, float(i)); if (f * px > 0.9) break; float viejo = ss(0.36, 0.60, textureLod(tMapa, enMapa(m), 5.0).r); h += crater(m, f, float(i) + 1.0, (i < 2 ? 0.26 : i < 4 ? 0.20 : 0.42) * (0.25 + 0.75 * viejo)) * ss(0.9, 0.35, f * px) * (i < 2 ? 0.45 : i < 4 ? 0.8 : 0.9); } h += (dot(textureLod(tMapa, enMapa(m), max(1.0, log2(px * 326.0))).rgb, vec3(0.333)) - 0.5) * 0.009;
    h += (n3(m * 7.0) - 0.5) * 0.010 + (n3(m * 26.0) - 0.5) * 0.0030; float c = cantera(n, b); return c < 0.0 ? h * 0.15 + c : h; }
  ${ROCA(0.012)}
  ${cabeza('luna')} {
    vec3 L = nrm(z.xyz); float lejos = length(ro), cerca = ss(3.4, 2.2, lejos), t = baja(ro, rd, cerca); if (t < 0.0) return vec4(0.0);
    vec3 p = ro + rd * t, n = nrm(p), v = -rd, m = suya(n); float px = uPix * t, mu0 = max(dot(n, v), 0.02), lod = fino(t, mu0, 2048.0), tca = -dot(ro, rd), dmin = rz(dot(ro, ro) - tca * tca), k = cerca > 0.01 ? 1.0 : ss(1.0 + uPix * tca, 1.0 - uPix * tca, dmin);
    vec3 nn = cuesta(n, px, 1.25); float som = sombra(p, n, L, px), i = max(dot(nn, L), 0.0) * ss(-0.03, 0.05, dot(n, L)), e = max(dot(nn, v), 0.06);
    vec3 alb = textureLod(tMapa, enMapa(m), lod).rgb; float g = dot(alb, vec3(0.333)); alb = mix(vec3(g), alb, 0.8) * vec3(1.04, 1.0, 0.93); alb = pow(alb, vec3(2.5)) * 1.25; alb *= 0.80 + 0.45 * fbm(m * 90.0);
    // Dust gives the light back towards where it came from: no dark edge, like the real one.
    vec3 c = alb * (0.65 * i + 0.70 * i / (i + e)) * som * 2.1;
    float bo, ca = cantera(n, bo); if (ca < 0.0) { c *= 0.72; c += mix(vec3(1.0, 0.66, 0.34), TU, step(0.8, hv(floor(n * 26.0)))) * bo * step(0.62, n3(n * 210.0)) * 0.12 * q.x; }
    // By night, the light of the Earth.
    c += alb * vec3(0.35, 0.55, 1.0) * 0.022 * max(dot(nn, nrm(vec3(-0.4, 0.5, -0.75))), 0.0);
    return vec4(c * k, k);
  }`,
};

// ---------------------------------------------------------------- Mars

/** q.x the mirrors' work, q.w how far it has been turned. */
const marte: Telon = {
  nombre: 'marte',
  glsl: /* glsl */ `
  ${SUELO} ${AIRE(0.0070, [0.060, 0.036, 0.021], 3.0, 0.9)}
  vec3 suya(vec3 n) { n.xy *= rot(0.30); n.xz *= rot(uQ.w); return n; }
  float lecho(vec3 m) { return textureLod(tMapa, enMapa(m), 1.0).r; }
  /** Old highlands full of craters, and plains that lava smoothed; and broken ground everywhere, finer the nearer. */
  float relieve(vec3 n, float px) {
    vec3 m = suya(n); float viejo = ss(0.40, 0.62, n3(m * 2.3 + 5.0) + 0.12 * (n3(m * 9.0) - 0.5)), h = (textureLod(tMapa, enMapa(m), max(1.0, log2(px * 326.0))).r - 0.5) * 0.007; for (int i = 0; i < 7; i++) { float f = 6.0 * pow(1.93, float(i)); if (f * px > 0.9) break; h += crater(m, f, float(i) + 4.0, 0.10 + 0.36 * viejo) * ss(0.9, 0.35, f * px) * (i < 2 ? 0.34 : 0.62); }
    float f = 9.0, a = 0.0060; for (int i = 0; i < 6; i++) { if (f * px > 0.7) break; float q = n3(m * f + float(i) * 13.0); h += (mix(q, 1.0 - abs(2.0 * q - 1.0), 0.5 * viejo) - 0.5) * a * (0.35 + 0.85 * viejo); f *= 2.17; a *= 0.50; } return h; }
  ${ROCA(0.007)}
  ${cabeza('marte')} {
    vec3 L = nrm(z.xyz), col = vec3(0.0), deja = vec3(1.0); vec2 at = choca(ro, rd, TECHO); if (at.x > at.y || at.y < 0.0) return vec4(0.0); float lejos = length(ro), cerca = ss(3.4, 2.4, lejos), t = baja(ro, rd, cerca), tca = -dot(ro, rd), dmin = rz(dot(ro, ro) - tca * tca), k = t < 0.0 ? 0.0 : cerca > 0.01 ? 1.0 : ss(1.0 + uPix * tca, 1.0 - uPix * tca, dmin);
    vec3 cie = aire(ro, rd, max(at.x, 0.0), t > 0.0 ? t : at.y, L, deja);
    if (t > 0.0) {
      vec3 p = ro + rd * t, n = nrm(p), v = -rd, m = suya(n); float px = uPix * t, mu = max(dot(n, v), 0.02), lod = fino(t, mu, 2048.0), dia = dot(n, L); vec3 nn = cuesta(n, px, 1.5); float som = sombra(p, n, L, px), i = max(dot(nn, L), 0.0) * ss(-0.03, 0.06, dia), e = max(dot(nn, v), 0.06);
      vec3 alb = textureLod(tMapa, enMapa(m), lod).rgb; float g = dot(alb, vec3(0.45, 0.4, 0.15)), det = fbm(m * 70.0), fi = n3(m * 480.0);
      // (The map's dark plains are basalt under dust: brown, not burnt.)
      alb = mix(vec3(0.080, 0.042, 0.032), vec3(0.50, 0.205, 0.082), ss(0.24, 0.62, g + 0.06 * (det - 0.5))) * (0.76 + 0.36 * det + 0.16 * fi); alb = mix(alb, vec3(0.72, 0.44, 0.24), 0.30 * ss(0.5, 0.72, n3(m * 3.0 + 40.0)) * ss(0.4, 0.6, g));
      float la = -m.y, de = fbm(m * 26.0), polo = max(ss(0.865 + 0.05 * (de - 0.5), 0.915, la) * (1.0 - 0.55 * q.x * ss(0.93, 0.87, la + 0.05 * (de - 0.5))), ss(0.95, 0.965, m.y + 0.03 * (de - 0.5))); alb = mix(alb, vec3(0.86, 0.88, 0.92) * (0.72 + 0.35 * de) - vec3(0.0, 0.06, 0.14) * ss(0.48, 0.60, n3(vec3(la * 140.0, de * 3.0, 1.0))), polo);
      vec3 c = alb * (0.75 * i + 0.55 * i / (i + e)) * som * alSol(n * 1.0005, L) * 2.5;
      // The mirrors' light on the ice, and the steam it lifts.
      float dp = length(m - vec3(0.0, -0.965, 0.26)), foco = exp(-dp * dp / 0.040) * q.x; c += vec3(1.0, 0.90, 0.74) * foco * (0.18 + 1.1 * alb) * max(dot(nn, n), 0.0) * 0.85;
      float br = ss(0.42, 0.78, fbm(m * 9.0 + vec3(uT * 0.02, 0.0, 0.0) + 0.7 * n3(m * 20.0))) * exp(-pow(length(m - vec3(0.0, -0.95, 0.30)) / 0.40, 2.0)) * q.x; c = mix(c, vec3(1.0, 0.86, 0.78) * (0.02 + 0.75 * max(dia, 0.0) + 0.45 * foco), br * 0.55);
      // A thin veil of cloud, and dust that a wind lifts.
      float ve = ss(0.55, 0.85, fbm(m * vec3(3.0, 7.0, 3.0) + 13.0)) * 0.22; c = mix(c, vec3(0.92, 0.80, 0.72) * max(dia, 0.0), ve);
      col = c * deja * k;
    }
    return vec4(col + cie, max(k, 1.0 - dot(deja, vec3(0.333))));
  }`,
};

// ---------------------------------------------------------------- Venus

/** z.w the shade that crosses it, q.w how far it has been turned. */
const venus: Telon = {
  nombre: 'venus',
  glsl: /* glsl */ `
  ${SUELO} ${AIRE(0.0060, [0.050, 0.100, 0.200], 1.7, 0.9)}
  vec3 suya(vec3 n) { n.xz *= rot(uQ.w); return n; }
  /** The top of its clouds: the wind draws them out into streaks that bend back towards the poles. */
  float nube(vec3 m, float px) { vec3 w = m; w.xz *= rot(1.9 * m.y * m.y + uT * 0.004); vec3 q = w * vec3(2.6, 7.0, 2.6); q += 0.55 * vec3(n3(q * 0.9 + 3.0), n3(q * 0.9 + 17.0), n3(q * 0.9 + 29.0)); float n = n3(q) * 0.44 + n3(q * vec3(2.1, 2.7, 2.1) + 7.0) * 0.27, f = 4.4, a = 0.15; for (int i = 0; i < 5; i++) { if (f * 7.0 * px > 1.6) break; n += (n3(q * f + float(i) * 5.0) ) * a; f *= 2.15; a *= 0.56; } return n; }
  ${cabeza('venus')} {
    vec3 L = nrm(z.xyz), col = vec3(0.0), deja = vec3(1.0); vec2 at = choca(ro, rd, TECHO), h = choca(ro, rd, 1.0); if (at.x > at.y || at.y < 0.0) return vec4(0.0); float tca = -dot(ro, rd), dmin = rz(dot(ro, ro) - tca * tca), pix = uPix * max(tca, 0.02), k = tca > 0.0 ? ss(1.0 + pix, 1.0 - pix, dmin) : 0.0;
    vec3 M = nrm(vec3(L.z, 0.25, -L.x)); float t1 = k > 0.0 ? (h.x < h.y ? h.x : tca) : at.y; vec3 cie = aire(ro, rd, max(at.x, 0.0), t1, L, deja);
    float som = 1.0;
    if (k > 0.0) {
      vec3 n = nrm(ro + rd * t1), v = -rd, m = suya(n); float px = uPix * t1, mu = max(dot(n, v), 0.02), dia = dot(n, L), h0 = nube(m, px), e = max(px * 2.0, 0.0010);
      vec3 a = nrm(cross(n, vec3(0.0, 1.0, 0.001))), bb = cross(n, a); float al = 0.016 * ss(0.03, 0.004, px) + 0.012; vec3 nn = nrm(n - (a * (nube(suya(nrm(n + a * e)), px) - h0) + bb * (nube(suya(nrm(n + bb * e)), px) - h0)) / e * al);
      som = ss(-0.10, 0.10, dot(n, M) + 1.25 - 2.5 * z.w);
      vec3 mp = textureLod(tMapa, enMapa(m), fino(t1, mu, 2048.0)).rgb; float cl = ss(0.34, 0.68, h0); vec3 alb = mix(vec3(0.60, 0.40, 0.18), vec3(0.96, 0.86, 0.66), cl) * mix(vec3(1.0), mp * mp * 1.9 + 0.15, 0.55);
      float luz = max(dot(nn, L), 0.0) * 0.85 + 0.15 * ss(-0.20, 0.5, dia); luz *= ss(-0.16, 0.12, dia); vec3 rojo = mix(vec3(1.0, 0.46, 0.20), vec3(1.0), ss(-0.05, 0.28, dia));
      vec3 c = alb * luz * rojo * 1.30 * mix(vec3(0.16, 0.115, 0.075), vec3(1.0), som); c += vec3(1.0, 0.34, 0.08) * (0.03 + 0.17 * pow(1.0 - cl, 2.0)) * (1.0 - som) * ss(-0.2, 0.2, dia);
      // (The night of Venus glows a little by itself.)
      c += vec3(0.60, 0.22, 0.08) * 0.010 * ss(0.05, -0.2, dia) * (0.4 + cl); col = c * deja * k;
    }
    return vec4(col + cie * mix(0.22, 1.0, som), max(k, 1.0 - dot(deja, vec3(0.333))));
  }`,
};

// ---------------------------------------------------------------- Mercury, being taken apart

/** q.x how much of it is gone, q.w how far it has been turned. */
const mercurio: Telon = {
  nombre: 'mercurio',
  glsl: /* glsl */ `
  ${SUELO}
  vec3 suya(vec3 n) { n.xz *= rot(uQ.w); return n; }
  /** What the machines have dug: cells in steps, each one twice as deep as the last to have begun. */
  float obra(vec3 n, float px, out float filo, out float hondo) {
    filo = 0.0; hondo = 0.0; if (uQ.x < 0.004) return 0.0; float D = 0.0; // (Open pits, as they are here: round, uneven, in terraces, and some of them already one.)
    for (int i = 0; i < 3; i++) { float f = i == 0 ? 2.6 : i == 1 ? 8.0 : 25.0; if (f * px > 0.06) break; vec3 q = n * f; if (i < 2) q += 0.10 * (vec3(n3(n * f * 2.6), n3(n * f * 2.6 + 9.0), n3(n * f * 2.6 + 19.0)) - 0.5); vec3 c = floor(q - 0.5); float mejor = 0.0, kk = 0.0;
      for (int j = 0; j < 8; j++) { vec3 e = c + vec3(float(j & 1), float((j >> 1) & 1), float((j >> 2) & 1)); float az = hv(e + float(i) * 17.0); if (az > (i == 0 ? 0.80 : 0.62)) continue; float nace = (i == 0 ? 0.22 : 0.03) + az * 0.85; if (uQ.x <= nace) continue; vec3 o = e + 0.5 + 0.7 * (vec3(hv(e + 31.0), hv(e + 47.0), hv(e + 59.0)) - 0.5); float lo = length(o); if (abs(lo - f) > 0.62) continue; float k = ss(nace, nace + 0.22, uQ.x), R = (0.34 + 0.42 * hv(e + 71.0)) * k; if (R < 0.02) continue; float x = 1.0 - length(q - o / lo * f) / R; if (x * R > mejor) { mejor = x * R; kk = k; } }
      if (mejor <= 0.0) continue; float e = mejor * 13.0, s = floor(min(e, 5.0)); D += (s + 1.0) * (i == 0 ? 0.017 : i == 1 ? 0.0060 : 0.0019); filo = max(filo, ss(0.24, 0.0, fract(e)) * step(e, 5.6)); hondo += 0.33 * kk; }
    return -D; }
  float relieve(vec3 n, float px) { vec3 m = suya(n); float h = 0.0, a, b, o = obra(n, px, a, b); int cu = o < 0.0 ? 2 : 6; for (int i = 0; i < 6; i++) { if (i >= cu) break; float f = 5.0 * pow(2.1, float(i)); if (f * px > 0.9) break; h += crater(m, f, float(i) + 9.0, 0.58) * ss(0.9, 0.35, f * px); } return o < 0.0 ? h * 0.10 + o : h; }
  ${ROCA(0.010, 6, 30, 0.0060)}
  ${cabeza('mercurio')} {
    vec3 L = nrm(z.xyz); float lejos = length(ro), cerca = ss(6.0, 5.0, lejos), t = baja(ro, rd, cerca); if (t < 0.0) return vec4(0.0);
    vec3 p = ro + rd * t, n = nrm(p), v = -rd, m = suya(n); float px = uPix * t, tca = -dot(ro, rd), dmin = rz(dot(ro, ro) - tca * tca), k = cerca > 0.01 ? 1.0 : ss(1.0 + uPix * tca, 1.0 - uPix * tca, dmin); vec3 nn = cuesta(n, px, 1.2); float som = sombra(p, n, L, px), i = max(dot(nn, L), 0.0) * ss(-0.05, 0.05, dot(n, L)), e = max(dot(nn, v), 0.06), filo, hondo, o = obra(n, 0.0, filo, hondo);
    vec3 alb = textureLod(tMapa, enMapa(m), fino(t, max(dot(n, v), 0.02), 2048.0)).rgb; alb *= alb * vec3(1.10, 1.0, 0.90) * (0.8 + 0.45 * fbm(m * 80.0)); if (o < 0.0) alb = mix(alb, vec3(0.20, 0.15, 0.12) * (0.6 + 0.8 * n3(n * 160.0)), 0.7);
    vec3 c = alb * (0.7 * i + 0.65 * i / (i + e)) * som * 2.6;
    // The machines work day and night: light on the edge of every step, and heat at the bottom.
    float r = length(p); c += vec3(1.0, 0.34, 0.09) * ss(0.93, 0.87, r) * 0.30 * pow(n3(n * 30.0 + uT * 0.1), 1.5) * 1.6; c += mix(vec3(1.0, 0.62, 0.30), TU, step(0.78, hv(floor(n * 40.0)))) * filo * ss(0.30, 0.62, n3(n * 240.0 + uT * 0.3)) * 0.50 * ss(0.0, 0.05, q.x);
    return vec4(c * k, k);
  }`,
};

// ---------------------------------------------------------------- the giants

const gigante = (nombre: string, achata: number, anillos: boolean): Telon => ({
  nombre,
  glsl: /* glsl */ `
  ${SUELO} ${anillos ? 'uniform sampler2D tAnillo;' : ''}
  const float ACH = ${(1 / (1 - achata)).toFixed(5)};
  vec3 suya(vec3 n) { n.xz *= rot(uQ.w); return n; }
  /** Its clouds: the map, stirred by a wind that runs along each band, and streaks finer than the map. */
  vec3 banda(vec3 m, float px, float lod) {
    float y = m.y; vec3 w = m; w.xz *= rot(0.05 * sin(y * 31.0)); vec3 r = vec3(n3(w * vec3(11.0, 30.0, 11.0)), n3(w * vec3(11.0, 30.0, 11.0) + 40.0), 0.0) - 0.5; r += 0.55 * (vec3(n3(w * vec3(27.0, 70.0, 27.0) + 7.0), n3(w * vec3(27.0, 70.0, 27.0) + 60.0), 0.0) - 0.5);
    vec2 uv = enMapa(m) + r.xy * vec2(0.0075, 0.0060) * ${anillos ? '0.35' : '1.0'}; vec3 c = textureLod(tMapa, uv, lod).rgb; c *= c;
    if (px < 0.03) { float s = 0.0, f = 1.0, a = 0.5; vec3 u = (w + r * 0.030) * vec3(26.0, 120.0, 26.0); for (int i = 0; i < 4; i++) { if (f * 60.0 * px > 1.4) break; s += (n3(u * f + float(i) * 9.0) - 0.5) * a; f *= 2.2; a *= 0.62; } c *= 1.0 + ${anillos ? '0.16' : '0.42'} * s; }
    return c; }
  ${anillos ? /* glsl */ `
  /** The rings at radius r: their colour, and how much they cover. Finer than the map, there are always more. */
  vec4 anillo(float r, float w) { float u = (r - 1.16) / 1.18; if (u < 0.0 || u > 1.0) return vec4(0.0); vec4 c = textureLod(tAnillo, vec2(u, 0.5), max(log2(w * 1735.0), 0.0)); float d = 0.0, f = 160.0, a = 0.5; for (int i = 0; i < 5; i++) { if (f * w > 0.8) break; d += (n3(vec3(r * f, float(i) * 7.0, 2.0)) - 0.5) * a * ss(0.8, 0.3, f * w); f *= 2.6; a *= 0.75; } c.a = sat(c.a * (1.0 + 0.9 * d)); c.rgb = c.rgb * c.rgb * (1.0 + 0.5 * d) * vec3(1.05, 0.98, 0.86); return c; }` : ''}
  ${cabeza(nombre)} {
    vec3 L = nrm(z.xyz), E = vec3(1.0, ACH, 1.0), o2 = ro * E, d2 = rd * E; float A = dot(d2, d2), B = dot(o2, d2) / A, C = (dot(o2, o2) - 1.0) / A, D = B * B - C; vec3 col = vec3(0.0); float cov = 0.0, tp = 1e9; vec3 Le = nrm(L * E);
    float tca = max(-B, 0.0), dm = rz(dot(o2, o2) - B * B * A), k = B < 0.0 ? ss(1.0 + uPix * tca, 1.0 - uPix * tca, dm) : 0.0;
    if (k > 0.0) {
      tp = D > 0.0 ? -B - sqrt(D) : tca; vec3 p = ro + rd * tp, m = nrm(p * E), n = nrm(p * E * E), v = -rd; float px = uPix * tp, mu = max(dot(n, v), 0.02), dia = dot(n, L); vec3 c = banda(suya(m), px / max(mu, 0.2), fino(tp, mu, 2048.0));${anillos ? ' vec3 c0 = c;' : ''}
      float luz = ss(-0.10, 0.18, dia) * pow(max(dia, 0.0) * 0.94 + 0.06, 0.80); c *= luz * pow(mu, 0.28) * mix(vec3(1.0, 0.62, 0.38), vec3(1.0), ss(-0.02, 0.30, dia)) * ${anillos ? '0.62' : '1.7'};
      ${anillos ? `if (L.y * p.y < 0.0) { float s = -p.y / L.y; vec3 g = p + L * s; c *= 1.0 - 0.86 * anillo(length(g.xz), 0.004).a; }
      // The rings light its night: hardly at the equator (they are edge on there), most half way to the poles, and less the further from the day.
      c += c0 * vec3(1.0, 0.84, 0.62) * 0.15 * ss(0.34, 0.0, dia) * (0.22 + 0.78 * ss(0.02, 0.36, abs(m.y))) * (1.0 - 0.55 * ss(0.55, 1.0, abs(m.y))) * mix(0.55, 1.0, ss(-1.0, -0.1, dia)) * pow(mu, 0.45);` : ''}
      col = c; float bo = pow(1.0 - mu, 5.0); col += vec3(0.85, 0.72, 0.52) * bo * 0.30 * ss(-0.12, 0.25, dia);
      // Against the Sun, its air lights up all along the edge.
      col += vec3(1.0, 0.72, 0.42) * pow(1.0 - mu, 14.0) * (0.05 + 2.4 * pw(max(dot(rd, L), 0.0), 5.0)); col *= k; cov = k;
    } else if (B < 0.0) { vec3 n = nrm((ro + rd * tca) * E); float al = max(dm - 1.0, 0.0); col += vec3(1.0, 0.80, 0.54) * exp(-al / 0.0035) * (0.30 * ss(-0.15, 0.30, dot(n, L)) + 0.9 * pw(max(dot(rd, L), 0.0), 24.0)); }
    ${anillos ? /* glsl */ `
    float tr = abs(rd.y) < 1e-6 ? -1.0 : -ro.y / rd.y;
    if (tr > 0.0) { vec3 p = ro + rd * tr; float r = length(p.xz), w = uPix * tr / max(abs(rd.y), 0.02); vec4 a = anillo(r, w); /* (From very near it is loose ice, not a sheet: one goes through it without the picture emptying at once.) */ a.a *= ss(0.01, 0.34, tr); if (a.a > 0.002) {
      // Which face is it seen from? The lit one shines; through the other one the light comes where they are thin.
      vec3 q2 = p * E, l2 = L * E; float b2 = dot(q2, l2), dd = b2 * b2 - dot(l2, l2) * (dot(q2, q2) - 1.0), umbra = b2 < 0.0 && dd > 0.0 ? 0.0 : 1.0; if (b2 < 0.0) { float dn = rz(dot(q2, q2) - b2 * b2 / dot(l2, l2)); umbra = ss(0.985, 1.012, dn); }
      bool cara2 = ro.y * L.y > 0.0; float con = pw(max(dot(rd, L), 0.0), 6.0); vec3 c = cara2 ? a.rgb * (0.55 + 0.9 * a.a) * 1.35 : a.rgb * (exp(-a.a * 2.0) * a.a * 2.6 + 0.05) * 1.8; c *= 1.0 + 3.0 * con; float tn = a.a * mix(0.96, 0.78, ss(0.02, 0.0, w)); c = c * umbra + a.rgb * 0.05;
      if (tr < tp) { col = col * (1.0 - tn) + c * tn; cov = cov + (1.0 - cov) * tn; } else { col += c * tn * (1.0 - cov); cov = cov + (1.0 - cov) * tn; } } }` : ''}
    return vec4(col, cov);
  }`,
});

// ---------------------------------------------------------------- a world that is not ours

/** q.z its clouds, q.w how far it has been turned; z.w 1: its nights do not glow yet. */
const ajeno: Telon = {
  nombre: 'ajeno',
  glsl: /* glsl */ `
  ${SUELO} ${AIRE(0.0045, [0.030, 0.120, 0.185], 3.4, 0.4)}
  vec3 suya(vec3 n) { n.xy *= rot(0.30); n.xz *= rot(uQ.w); return n; }
  /** Its land: how high it is (0 is the shore). */
  float tierraAlta(vec3 m, float px) { vec3 q = m * 1.7 + 0.9 * vec3(n3(m * 1.9 + 5.0), n3(m * 1.9 + 15.0), n3(m * 1.9 + 25.0)); float h = 0.0, a = 0.5, f = 1.0; for (int i = 0; i < 9; i++) { if (f * 1.7 * px > 0.8) break; float n = n3(q * f + float(i) * 11.3); h += (i > 2 ? mix(n, 1.0 - abs(2.0 * n - 1.0), 0.45) : n) * a; f *= 2.07; a *= 0.51; } return h - 0.500; }
  float nubosa(vec3 m, float px) { vec3 w = m; w.xz *= rot(0.7 * sin(m.y * 4.0) + uT * 0.003); vec3 q = w * vec3(2.6, 4.2, 2.6); q += 0.9 * vec3(n3(q * 0.7 + 2.0), n3(q * 0.7 + 12.0), n3(q * 0.7 + 22.0)); float n = 0.0, a = 0.5, f = 1.0; for (int i = 0; i < 8; i++) { if (f * 3.0 * px > 0.9) break; n += n3(q * f + float(i) * 6.7) * a; f *= 2.13; a *= 0.55; } return ss(0.50, 0.80, n) * uQ.z; }
  ${cabeza('ajeno')} {
    vec3 L = nrm(z.xyz), col = vec3(0.0), deja = vec3(1.0); vec2 at = choca(ro, rd, TECHO), h = choca(ro, rd, 1.0); if (at.x > at.y || at.y < 0.0) return vec4(0.0); float tca = -dot(ro, rd), dmin = rz(dot(ro, ro) - tca * tca), pix = uPix * max(tca, 0.02), k = tca > 0.0 ? ss(1.0 + pix, 1.0 - pix, dmin) : 0.0, t1 = k > 0.0 ? (h.x < h.y ? h.x : tca) : at.y; vec3 cie = aire(ro, rd, max(at.x, 0.0), t1, L, deja);
    if (k > 0.0) {
      vec3 n = nrm(ro + rd * t1), v = -rd, m = suya(n), Lt = nrm(L - n * dot(n, L)); float px = uPix * t1, mu = max(dot(n, v), 0.02), dia = dot(n, L), h0 = tierraAlta(m, px), tie = ss(-0.001 - px * 0.5, 0.001 + px * 0.5, h0), e = max(px * 1.5, 0.0008); vec3 a = nrm(cross(n, vec3(0.0, 1.0, 0.001))), b2 = cross(n, a), nn = nrm(n - (a * (tierraAlta(suya(nrm(n + a * e)), px) - h0) + b2 * (tierraAlta(suya(nrm(n + b2 * e)), px) - h0)) / e * 0.055 * tie), sol = alSol(n * 1.0005, L) * ss(-0.02, 0.10, dia);
      float seca = ss(0.42, 0.62, n3(m * 3.0 + 8.0) + 0.25 * abs(m.y)), det = n3(m * 260.0); vec3 al = mix(mix(vec3(0.020, 0.075, 0.038), vec3(0.105, 0.040, 0.085), ss(0.40, 0.65, n3(m * 5.0 + 2.0))), vec3(0.22, 0.13, 0.075), seca * 0.8); al = mix(al, vec3(0.24, 0.22, 0.21), ss(0.06, 0.13, h0)); al = mix(al, vec3(0.86, 0.90, 0.95), max(ss(0.14, 0.19, h0), ss(0.86, 0.93, abs(m.y) + 0.2 * h0))) * (0.72 + 0.56 * det);
      vec3 mar = mix(vec3(0.004, 0.028, 0.058), vec3(0.016, 0.16, 0.17), exp(h0 * 26.0)); vec3 H = nrm(L + v); float nh = max(dot(n, H), 0.0);
      vec3 c = mix(mar, al, tie) * max(dot(nn, L), 0.0) * sol * 3.3 + sol * (1.0 - tie) * (pw(nh, 320.0) * 1.2 + pw(nh, 50.0) * 0.07);
      float nu = nubosa(m, px), so = nubosa(suya(nrm(n + Lt * 0.010)), px * 1.5); c *= 1.0 - 0.6 * so * ss(0.0, 0.3, dia);
      // Its nights are alive: the shores and the woods glow on their own.
      float viva = (exp(-pow(h0 / 0.030, 2.0)) * 0.7 + tie * ss(0.50, 0.75, n3(m * 9.0 + 3.0)) * 0.6) * (0.03 + 9.0 * pow(n3(m * 120.0), 7.0) + 2.2 * pow(n3(m * 52.0), 5.0)) * (0.7 + 0.3 * sin(uT * 0.6 + n3(m * 20.0) * 12.0)); c += mix(vec3(0.10, 0.85, 1.0), vec3(0.62, 0.35, 1.0), ss(0.35, 0.65, n3(m * 4.0 + 2.0))) * viva * 0.55 * (1.0 - z.w) * ss(0.06, -0.16, dia) * (1.0 - 0.8 * nu);
      c = mix(c, sol * (max(dia, 0.0) * 0.86 + 0.05) * sat(0.80 + (nu - so) * 1.5 * ss(0.9, 0.2, dia)) * 1.7 + vec3(0.003, 0.006, 0.010) * ss(0.1, -0.1, dia), nu * 0.90);
      col = c * deja * k;
    }
    return vec4(col + cie, max(k, 1.0 - dot(deja, vec3(0.333))));
  }`,
};

export const MUNDOS: Telon[] = [tierra, luna, marte, venus, mercurio, gigante('jupiter', 0.065, false), gigante('saturno', 0.098, true), ajeno];
