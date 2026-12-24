import type { Telon } from '../motor/telon';

/**
 * The ship that is a world: a ball of glass (radius 1) with a garden at night in it. This is what is
 * smooth in it: the glass, the lake that holds the sky, the mist, the hull. What grows in it, and
 * the two who look at the star it left, are made of points of light (`luciernagas`, src/formas/formas.ts):
 * nothing here is a model, and nothing pretends to be.
 *
 * q.x how far in we are (0: outside).
 */
export const semilla: Telon = {
  nombre: 'semilla',
  glsl: /* glsl */ `
  const float SUELO0 = -0.285, AGUA = -0.2465;
  /** Where the star they left is seen. */
  const vec3 SOLV = vec3(-0.51996, 0.32998, -0.78794);
  float orilla(vec2 p) { return length((p - vec2(0.02, -0.10)) * vec2(1.0, 1.25)) + 0.030 * sin(p.x * 17.0) + 0.022 * sin(p.y * 23.0 + 1.0); }
  /** Its lanterns, over the water. */
  vec3 farol(int i) { return i == 0 ? vec3(-0.30, -0.205, -0.16) : i == 1 ? vec3(-0.12, -0.200, -0.44) : i == 2 ? vec3(0.34, -0.205, -0.28) : vec3(0.1520, -0.2400, 0.1545); }
  /** Where the two of them stand. */
  const vec3 ELLOS = vec3(0.150, -0.2464, 0.168);
  float suave(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
  float cono(vec3 p, vec3 a, vec3 b, float r1, float r2) { vec3 d = b - a; float h = clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0); return length(p - a - d * h) - mix(r1, r2, h); }
  float huevo(vec3 p, vec3 c, vec3 r) { vec3 q = (p - c) / r; float l = length(q); return (l - 1.0) * l / max(length(q / r), 1e-4); }
  /** The two on the shore, from behind: somebody in a long coat, and a child who holds their hand and points at the star. Small and against the light: what is seen of them is their outline, and never from near. (x to the right, y up, z towards us; 1: how tall the grown one is.) */
  float ambos(vec3 p) {
    vec3 a = p - vec3(0.11, 0.0, 0.0); float d = cono(a, vec3(-0.042, 0.02, 0.0), vec3(-0.036, 0.42, 0.0), 0.021, 0.040); d = min(d, cono(a, vec3(0.046, 0.02, 0.012), vec3(0.036, 0.42, 0.0), 0.021, 0.040));
    vec3 q = a * vec3(1.0, 1.0, 1.35); float co = cono(q, vec3(0.004, 0.34, 0.0), vec3(0.0, 0.62, 0.0), 0.098, 0.066); co = suave(co, cono(q, vec3(0.0, 0.62, 0.0), vec3(0.0, 0.76, 0.0), 0.066, 0.076), 0.05); co = suave(co, cono(q, vec3(-0.070, 0.785, 0.0), vec3(0.070, 0.785, 0.0), 0.034, 0.034), 0.045); d = suave(d, max(co, 0.27 - p.y) * 0.8, 0.012);
    d = suave(d, cono(a, vec3(0.0, 0.78, 0.0), vec3(0.0, 0.87, -0.008), 0.030, 0.026), 0.03);
    float ca = huevo(a, vec3(0.0, 0.925, -0.010), vec3(0.047, 0.062, 0.056)); ca = suave(ca, huevo(a, vec3(0.0, 0.930, 0.006), vec3(0.053, 0.063, 0.058)), 0.01); ca = suave(ca, cono(a, vec3(0.002, 0.900, 0.030), vec3(0.008, 0.790, 0.045), 0.040, 0.022), 0.025); d = suave(d, ca, 0.010);
    d = suave(d, cono(a, vec3(0.092, 0.775, 0.0), vec3(0.122, 0.590, 0.010), 0.028, 0.022), 0.02); d = suave(d, cono(a, vec3(0.122, 0.590, 0.010), vec3(0.112, 0.430, -0.020), 0.022, 0.016), 0.012);
    d = suave(d, cono(a, vec3(-0.092, 0.775, 0.0), vec3(-0.142, 0.605, 0.0), 0.028, 0.021), 0.02); d = suave(d, cono(a, vec3(-0.142, 0.605, 0.0), vec3(-0.190, 0.470, -0.012), 0.021, 0.015), 0.012);
    vec3 n = p - vec3(-0.165, 0.0, 0.0); float e = cono(n, vec3(-0.030, 0.015, 0.0), vec3(-0.024, 0.22, 0.0), 0.018, 0.028); e = min(e, cono(n, vec3(0.030, 0.015, -0.012), vec3(0.024, 0.22, 0.0), 0.018, 0.028));
    vec3 m = n * vec3(1.0, 1.0, 1.25); e = suave(e, max(cono(m, vec3(0.0, 0.19, 0.0), vec3(0.0, 0.415, 0.0), 0.088, 0.038), 0.165 - p.y) * 0.85, 0.010); e = suave(e, cono(m, vec3(-0.036, 0.420, 0.0), vec3(0.036, 0.420, 0.0), 0.026, 0.026), 0.025); e = suave(e, cono(n, vec3(0.0, 0.42, 0.0), vec3(-0.004, 0.475, -0.006), 0.020, 0.020), 0.02);
    vec3 k = n - vec3(-0.008, 0.532, -0.006); e = suave(e, huevo(k, vec3(0.0), vec3(0.046, 0.053, 0.051)), 0.010); e = suave(e, huevo(k, vec3(0.0, 0.006, 0.008), vec3(0.051, 0.053, 0.053)), 0.008); e = suave(e, cono(k, vec3(0.004, 0.030, 0.048), vec3(0.010, -0.040, 0.066), 0.020, 0.010), 0.012);
    e = suave(e, cono(n, vec3(0.050, 0.420, 0.0), vec3(0.085, 0.472, -0.012), 0.020, 0.015), 0.014);
    e = suave(e, cono(n, vec3(-0.048, 0.425, 0.0), vec3(-0.098, 0.500, -0.040), 0.020, 0.015), 0.016); e = suave(e, cono(n, vec3(-0.098, 0.500, -0.040), vec3(-0.142, 0.605, -0.085), 0.015, 0.009), 0.010); return min(d, e); }
  const float TALLA = 0.0245;
  /** From the ship to them, and back. */
  vec3 aEllos(vec3 v) { return vec3(dot(v, vec3(0.8347, 0.0, -0.5508)), v.y, dot(v, vec3(0.5508, 0.0, 0.8347))); }
  /** The two on the shore: against the light, with the lantern on their side and the sky round their edges. */
  vec4 siluetas(vec3 ro, vec3 rd) {
    vec3 o = aEllos(ro - ELLOS) / TALLA, d = aEllos(rd), ce = vec3(0.0, 0.50, 0.0) - o; float tc = dot(ce, d); vec3 e = ce - d * tc; if (tc < 0.0 || dot(e, e) > 0.34) return vec4(0.0); float t = max(tc - 0.60, 0.0), px = uPix * tc, cerca = 1e3, tm = t;
    for (int i = 0; i < hasta(44); i++) { float h = ambos(o + d * t); if (h < cerca) { cerca = h; tm = t; } if (h < px * 0.1) break; t += max(h * 0.85, px * 0.3); if (t > tc + 0.62) break; }
    // (Its edge, as soft as a pixel.)
    float cu = ss(px * 0.9, -px * 0.1, cerca); if (cu <= 0.0) return vec4(0.0);
    vec3 p = o + d * tm, n = vec3(0.0); float h = max(px, 0.004); for (int i = 0; i < hasta(4); i++) { vec3 k = 0.5773 * (2.0 * vec3(float(((i + 3) >> 1) & 1), float((i >> 1) & 1), float(i & 1)) - 1.0); n += k * ambos(p + k * h); } n = nrm(n);
    float bo = pow(1.0 - max(dot(n, -d), 0.0), 2.5); vec3 l = aEllos(farol(3) - ELLOS) / TALLA - p; float d2 = dot(l, l), fa = max(dot(n, l) / sqrt(d2) * 0.7 + 0.1, 0.0);
    return vec4(vec3(0.0016, 0.0022, 0.0032) + vec3(1.0, 0.52, 0.20) * fa * (0.004 + 0.10 * bo) / (d2 + 0.12) + (vec3(0.45, 0.66, 0.95) * 0.05 + vec3(1.0, 0.80, 0.52) * 0.10 * max(dot(n, aEllos(SOLV)), 0.0)) * bo * (0.35 + 0.65 * max(n.y, 0.0)), cu); }
  /** The sky it goes through. */
  vec3 cielo0(vec3 r) { float px = uPix * 1.1; vec3 v = r; v.xy *= rot(0.75); v.yz *= rot(0.4); float ba = exp(-pow(v.x / 0.26, 2.0)), nu = fbm(v * 4.6 + 1.2 * n3(v * 4.0) + 3.0), pol = ss(0.44, 0.66, fbm(v * 7.0 + 11.0)) * exp(-pow(v.x / 0.08, 2.0)); return mix(vec3(0.95, 0.74, 0.58), vec3(0.50, 0.60, 1.0), 0.5 + 0.5 * v.y) * ba * (0.006 + 0.42 * pow(nu, 3.0)) * (1.0 - 0.85 * pol) + (vec3(1.0, 0.86, 0.72) * astros(r, 40.0, 0.0, px) * 1.6 + vec3(0.72, 0.84, 1.0) * astros(r, 90.0, 9.0, px) * 0.6 + vec3(0.9) * astros(r, 170.0, 5.0, px) * (0.05 + 0.6 * ba)); }
  /** The ribs of its glass. */
  float costilla(vec3 n, float w) { vec3 a = abs(n); float t = (1.0 + sqrt(5.0)) * 0.5, m = 1.0; for (int i = 0; i < 3; i++) { vec3 g = i == 0 ? nrm(vec3(0.0, 1.0, t)) : i == 1 ? nrm(vec3(1.0, t, 0.0)) : nrm(vec3(t, 0.0, 1.0)); m = min(m, 1.0 - dot(a, g)); } float A = 9.0, B = 9.0; for (int i = 0; i < 6; i++) { vec3 g = i < 2 ? nrm(vec3(0.0, 1.0, i == 0 ? t : -t)) : i < 4 ? nrm(vec3(1.0, i == 2 ? t : -t, 0.0)) : nrm(vec3(t, 0.0, i == 4 ? 1.0 : -1.0)); float d = length(n * sign(dot(n, g)) - g); if (d < A) { B = A; A = d; } else B = min(B, d); } return ss(0.0065 + w, 0.0020, B - A) * 0.8; }
  /** Which way the sky is looked at (the lake and the glass turn the look), and how much of it comes: it is worked out once, at the end. */
  vec3 gMira = vec3(0.0, 0.0, 1.0); float gCielo = 0.0;
  /** Down to the lake or its shore: what is there, or nothing (w 0). */
  vec4 valle(vec3 ro, vec3 rd, float t0, float t1) {
    if (rd.y > -1e-5) return vec4(0.0); float t = (AGUA - ro.y) / rd.y; if (t < t0 || t > t1) return vec4(0.0); vec3 p = ro + rd * t; float l = orilla(p.xz), lago = ss(0.300, 0.285, l), px = uPix * t / max(-rd.y, 0.05);
    float su = 0.045 * ss(0.0, 0.03, t) / (1.0 + t * 3.0) * ss(0.02, 0.004, px); vec3 n = nrm(vec3((n3(vec3(p.xz * 90.0, uT * 0.25)) - 0.5) * su, 1.0, (n3(vec3(p.xz * 90.0 + 30.0, uT * 0.25)) - 0.5) * su)), r = reflect(rd, n); r.y = max(r.y, 0.004); r = nrm(r); float fr = max(0.03 + 0.97 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0), 0.30);
    vec3 lz = vec3(0.0), su2 = vec3(0.0); for (int i = 0; i < hasta(4); i++) { vec3 o = farol(i) - p; float d2 = dot(o, o), x = max(dot(o / sqrt(d2), r), 0.0); lz += vec3(1.0, 0.56, 0.24) * (pw(x, 700.0) * 0.9 + pw(x, 60.0) * 0.05); su2 += vec3(1.0, 0.56, 0.22) * 0.00055 / (d2 + 0.0016) * (i == 3 ? 0.3 : 1.0); }
    vec3 agua = vec3(0.0014, 0.0040, 0.0070) + lz * 0.55 * fr + vec3(1.0, 0.86, 0.62) * pw(clamp(dot(r, SOLV), 0.0, 1.0), 9000.0) * 0.5, tierra = (vec3(0.0030, 0.0072, 0.0066) + su2 * vec3(0.10, 0.075, 0.04)) * (0.4 + 1.1 * n3(vec3(p.xz * 40.0, 2.0)));
    gMira = r; gCielo = lago * 0.9 * fr; float nie = 1.0 - exp(-max(t - t0, 0.0) * 1.3); vec3 c = mix(mix(tierra, agua, lago), vec3(0.008, 0.017, 0.028), nie * 0.8); gCielo *= 1.0 - nie * 0.7; return vec4(c, 1.0); }
  vec4 semilla(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    vec2 h = choca(ro, rd, 1.0); bool dentro = dot(ro, ro) < 1.0; float tca = -dot(ro, rd), dmin = rz(dot(ro, ro) - tca * tca); vec3 col = vec3(0.0); float cov = 0.0, junto = dentro ? 1.0 : ss(1.55, 1.01, length(ro));
    if (!dentro && (h.x > h.y || h.y < 0.0)) { float al = max(dmin - 1.0, 0.0); return vec4(vec3(0.95, 0.62, 0.34) * 0.0042 / (0.06 + al * al * 8.0 + al * 0.6) * exp(-al * 2.4) * step(0.0, tca), 0.0); }
    float t0 = dentro ? 0.0 : h.x, t1 = h.y; vec3 n0 = ro + rd * t0, n1 = ro + rd * t1; float px = uPix * t0;
    // The hull, below the valley.
    float ts = 1e9; if (!dentro && n0.y < SUELO0 + 0.004) { float mu = max(dot(n0, -rd), 0.0), an = atan(n0.z, n0.x); vec2 u = vec2(an * 60.0 / PI, asin(clamp(n0.y, -1.0, 1.0)) * 30.0); u.x += floor(u.y) * 0.37; vec2 f = abs(fract(u) - 0.5); float ju = ss(0.44, 0.5, max(f.x, f.y)) * ss(0.5, 0.1, px * 20.0); vec3 N = n0; float l1 = max(dot(N, nrm(vec3(-0.6, 0.35, 0.7))), 0.0), l2 = max(dot(N, SOLV), 0.0); col = vec3(0.045, 0.052, 0.066) * (0.10 + 0.9 * l1 + 0.3 * l2) * (0.86 + 0.28 * hv(vec3(floor(u), 5.0))) * (1.0 - 0.6 * ju) + vec3(0.25, 0.36, 0.55) * pow(1.0 - mu, 4.0) * 0.18 + vec3(1.0, 0.66, 0.36) * exp((n0.y - SUELO0) * 40.0) * 0.12; float pop = ss(-0.93, -0.98, n0.y); col += vec3(0.55, 0.80, 1.0) * pop * 0.7; return vec4(col, 1.0); }
    vec4 v = valle(ro, rd, t0, t1);
    if (v.w > 0.5) { col = v.rgb; cov = 1.0; }
    else {
      // The sky through the glass: its ribs, and a breath of the valley's own light on it.
      float co = costilla(n1, uPix * t1); vec3 fo = vec3(0.0); if (junto > 0.0) { gMira = rd; gCielo = (1.0 - 0.75 * co) * junto; } if (n1.y < SUELO0) { gCielo = 0.0; fo = vec3(0.006, 0.009, 0.014); } float bajo = exp(-max(n1.y - SUELO0, 0.0) * 5.0);
      col = fo * (1.0 - 0.75 * co) + vec3(0.040, 0.050, 0.070) * co * (0.35 + 0.9 * bajo) + vec3(0.016, 0.022, 0.036) * bajo + vec3(1.0, 0.60, 0.30) * 0.010 * bajo; cov = mix(max(0.35, co * 0.8), 1.0, junto);
      if (junto > 0.0) { float x = max(dot(rd, SOLV), 0.0); col += vec3(1.0, 0.86, 0.62) * (pw(min(x, 1.0), 120000.0) * 2.2 + pw(min(x, 1.0), 9000.0) * 0.06 + pw(min(x, 1.0), 700.0) * 0.004) * (1.0 - 0.6 * co) * junto; }
      float k = 1.0 - exp(-t1 * 0.10); col = mix(col, vec3(0.012, 0.018, 0.030), k * 0.4 * junto);
    }
    if (!dentro) { float le = 1.0 - junto, mu = max(dot(n0, -rd), 0.0), co = costilla(n0, px) * le, fr = pow(1.0 - mu, 4.0) * le; vec3 r = reflect(rd, n0); col = col * (1.0 - 0.55 * co) + vec3(0.10, 0.12, 0.16) * co * (0.25 + 0.6 * exp(-(n0.y - SUELO0) * 3.0)); col += vec3(0.42, 0.60, 0.95) * fr * 0.13 + vec3(0.9, 0.95, 1.0) * pw(max(dot(r, nrm(vec3(-0.5, 0.7, 0.5))), 0.0), 900.0) * 0.35 * le; if (cov < 0.5 && junto <= 0.0) { gMira = r; gCielo = 0.06 + 0.5 * fr; } cov = max(cov, max(co * 0.8, fr * 0.8)); }
    if (gCielo > 0.001) col += cielo0(gMira) * gCielo;
    // The breath of the garden: from outside, a lantern alone among the stars.
    { vec3 o = vec3(0.0, -0.17, 0.0); float t = clamp(dot(o - ro, rd), t0, t1); vec3 d = (ro + rd * t - o) * vec3(1.0, 2.6, 1.0); float g = exp(-dot(d, d) * 3.4); col += (vec3(0.10, 0.34, 0.30) * g * 0.10 + vec3(1.0, 0.58, 0.26) * exp(-dot(d, d) * 11.0) * 0.16) * (1.0 - 0.82 * q.x); }
    if (dentro) { vec4 s = siluetas(ro, rd); col = mix(col, s.rgb, s.w); cov = max(cov, s.w); }
    return vec4(col, cov);
  }`,
};
