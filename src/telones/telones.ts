import type { Telon } from '../motor/telon';
import { BRAZOS } from '../formas/comun';
import { MUNDOS } from './astros';
import { semilla } from './semilla';
import { interior } from './cilindro';

/** Destino's backdrops. (How one is written: src/motor/telon.ts.) */

// ---------------------------------------------------------------- a star, and what is built round it

/** A star of radius 1 and the shells of whatever is built round it, each piece in its own orbit.
 * q.x how closed the shells are, q.y how much of what is seen is their own heat, q.z how much of the
 * star is left to see (its strength), q.w how broken they are; z.x a mirror on one side, z.y how fast they go. */
const estrella = (nombre: string, radios: number[], celdas: number, mente: boolean): Telon => ({
  nombre,
  glsl: /* glsl */ `
  vec3 gBrillo;
  /** Where it is active: a pair of spots each, and over them the arches. */
  vec4 activa(int i) { return i == 0 ? vec4(0.80, 0.33, 0.50, 0.050) : i == 1 ? vec4(0.93, -0.30, -0.10, 0.062) : i == 2 ? vec4(0.62, 0.28, -0.73, 0.046) : i == 3 ? vec4(0.05, -0.25, -0.97, 0.060) : i == 4 ? vec4(-0.52, 0.36, -0.78, 0.052) : i == 5 ? vec4(-0.80, -0.28, 0.53, 0.058) : i == 6 ? vec4(-0.18, 0.30, 0.94, 0.055) : vec4(0.42, -0.27, 0.87, 0.044); }
  vec3 cara(vec3 n, float mu, float t) {
    // The face of a star, as a telescope with a filter shows it: a skin of plasma combed by its magnetism, all of it
    // about as bright; under it the grains that boil; here and there a pair of dark spots, with bright ground round them.
    float px = uPix * t / max(mu, 0.10), man = 0.0, pen = 0.0, pla = 0.0; vec3 g = vec3(n3(n * 2.6 + 3.0), n3(n * 2.6 + 23.0), n3(n * 2.6 + 43.0)) - 0.5, w = n + 0.012 * (vec3(n3(n * 21.0 + uT * 0.03), n3(n * 21.0 + 20.0 - uT * 0.03), n3(n * 21.0 + 40.0)) - 0.5);
    for (int i = 0; i < hasta(8); i++) { vec4 A = activa(i); vec3 c = nrm(A.xyz), este = nrm(cross(vec3(0.0, 1.0, 0.0), c)); if (dot(c, n) < 0.93) continue; for (int k = 0; k < 2; k++) { float s = A.w * (k == 0 ? 1.0 : 0.62); vec3 d = n - nrm(c + este * A.w * (k == 0 ? 1.5 : -1.7)); float l = length(d) * (1.0 + 0.5 * (n3(n * 30.0 + float(i)) - 0.5)); pla += exp(-pow(l / (s * 2.6), 2.0)) * 0.7; g += d / (l + 0.02) * exp(-l / (s * 2.0)) * 0.9; float rayos = n3(d / max(l, 1e-4) * 15.0 + 9.0 * float(i)) * 0.6 + n3(d / max(l, 1e-4) * 34.0) * 0.4; pen = max(pen, ss(s * (1.02 + 0.25 * rayos), s * 0.80, l) * (0.55 + 0.45 * rayos)); man = max(man, ss(s * (0.52 + 0.20 * rayos), s * 0.36, l)); } }
    // (Combed: each noise is stretched along the way the field runs.)
    g = nrm(g - n * dot(g, n)); vec3 wl = w - g * dot(w, g) * 0.80; float pe = 0.0, a = 0.40, f = 26.0; for (int i = 0; i < hasta(6); i++) { if (f * px > 1.0) { pe += 0.5 * a; } else { float q = n3(wl * f + vec3(uT * 0.05 * float(i + 1), float(i) * 7.0, 0.0)); pe += mix(0.5, mix(q, 1.0 - abs(2.0 * q - 1.0), 0.55), ss(1.0, 0.5, f * px)) * a; } f *= 2.17; a *= 0.66; }
    float gra = 0.0; for (int i = 0; i < hasta(2); i++) { float fg = i == 0 ? 105.0 : 330.0, ve = ss(0.75, 0.30, fg * px); if (ve <= 0.0) continue; vec3 q = w * fg + vec3(0.0, uT * 0.18, 0.0), c = floor(q - 0.5), r = q - c; float d1 = 9.0, d2 = 9.0; for (int k = 0; k < hasta(8); k++) { vec3 o = vec3(float(k & 1), float((k >> 1) & 1), float((k >> 2) & 1)), s = o + 0.08 + 0.84 * vec3(hv(c + o + 3.0), hv(c + o + 13.0), hv(c + o + 29.0)); float d = dot(s - r, s - r); if (d < d1) { d2 = d1; d1 = d; } else d2 = min(d2, d); } gra += (ss(0.02, 0.34, d2 - d1) - 0.62) * ve * (i == 0 ? 0.22 : 0.26); }
    float v = 0.80 + 1.05 * (pe - 0.66) + gra + pla * (0.05 + 0.75 * pow(pe, 3.0)) + 0.16 * (n3(n * 5.0 + 60.0) - 0.5); v *= (1.0 - 0.50 * pen) * (1.0 - 0.78 * man); v = max(v, 0.03) * (0.36 + 0.64 * pw(mu, 0.55));
    vec3 col = mix(vec3(0.60, 0.050, 0.004), vec3(1.0, 0.20, 0.016), ss(0.05, 0.45, v)); col = mix(col, vec3(1.0, 0.40, 0.060), ss(0.36, 0.85, v)); return mix(col, vec3(1.0, 0.68, 0.26), ss(0.78, 1.40, v)) * v * 1.95;
  }
  /** The arches over its active ground: sheets of threads of plasma, along lines that go from one spot to the other. ts: where the ray meets the Sun. */
  vec3 arcos(vec3 ro, vec3 rd, float tc) {
    vec3 col = vec3(0.0); for (int i = 0; i < hasta(24); i++) { int ia = i / 3; float fk = float(i - ia * 3); vec4 A = activa(ia); vec3 c = nrm(A.xyz), este = nrm(cross(vec3(0.0, 1.0, 0.0), c)), norte = cross(c, este); float gi = 0.35 * sin(float(ia) * 2.3) + (fk - 1.0) * 0.30; vec3 X = este * cos(gi) + norte * sin(gi), N = cross(c, X); N = nrm(N + c * (fk - 1.0) * 0.28); vec3 Y = nrm(c - N * dot(c, N)); X = cross(Y, N);
      float dn = dot(rd, N); if (abs(dn) < 1e-3) continue; float t = -dot(ro - c * 0.985, N) / dn; if (t < 0.02 || t > tc) continue; vec3 p = ro + rd * t - c * 0.985; vec2 u = vec2(dot(p, X), dot(p, Y)) / (A.w * (3.0 + 1.2 * hv(vec3(float(ia), 2.0, 4.0)))); if (u.y < 0.0 || u.y > 2.2 || abs(u.x) > 1.6) continue;
      u.y /= 1.35; float r = length(u * vec2(1.0 + 0.20 * u.y, 1.0)), an = atan(u.y, u.x), px = uPix * t / (A.w * 3.6); float hi = n3(vec3(r * 42.0, an * 1.2 + fk * 9.0, float(ia) * 5.0)) * 0.55 + n3(vec3(r * 105.0, an * 2.0, float(ia) * 5.0 + fk)) * 0.45; hi = mix(pow(hi, 3.2) * 3.4, 0.42, ss(0.004, 0.03, px));
      float corre = 0.55 + 0.9 * pow(n3(vec3(an * 3.0 - uT * 0.35, r * 8.0, fk + float(ia) * 3.0)), 2.0), haz = ss(0.34, 0.62, r) * ss(1.12, 0.86, r) + 0.35 * ss(0.20, 0.30, r) * ss(0.42, 0.32, r); col += mix(vec3(1.0, 0.22, 0.03), vec3(1.0, 0.56, 0.18), hi) * haz * hi * corre * min(1.0, 0.25 / abs(dn) + 0.35) * (0.45 + 0.55 * ss(1.1, 0.0, u.y)); }
    return col * 0.80; }
  /** One piece of shell k at the direction p: its light and how much it covers. */
  vec4 pieza(vec3 p, int k, bool dentro, float R, float dist, float cierre, float calor, float roto) {
    float fk = float(k); vec3 u = p; u.xy *= rot(0.5 + 2.1 * fk); u.yz *= rot(0.9 * fk + 0.3);
    float dl = PI / (${celdas.toFixed(1)} + 3.0 * fk), la = asin(clamp(u.y, -1.0, 1.0)), j = floor(la / dl), lc = (j + 0.5) * dl;
    float n = max(floor(TAU * cos(lc) / dl * 0.80), 3.0), sent = mod(j + fk, 2.0) < 0.5 ? 1.0 : -1.0;
    float lo = atan(u.z, u.x) / TAU + 0.5 + uT * 0.0016 * uZ.y * sent * (1.0 + 0.4 * h1(uint(int(j) + 200 + 97 * k)));
    float x = lo * n, i = mod(floor(x), n); vec2 c = vec2(fract(x) - 0.5, fract(la / dl) - 0.5);
    uint id = uint(int(i) + 1) * 7919u + uint(int(j) + 300) * 104729u + uint(k + 1) * 15485863u; float az = h1(id), az2 = h1(id + 5u);
    // They come one at a time, and open like a hand.
    float hay = ss(az * 0.88, az * 0.88 + 0.12, cierre); hay *= 1.0 - step(az2, roto * 0.86);
    if (hay < 0.01) return vec4(0.0);
    vec2 a = abs(c); a.x *= 1.0; if (roto > 0.0) { c = rot(roto * (az - 0.5) * 2.2) * c; a = abs(c); a += roto * 0.30 * (n3(vec3(c * 7.0, az * 40.0)) - 0.35); }
    float s = 0.468 * hay, d = max(max(a.x, a.y), (a.x + a.y) * 0.66) - s, w = max(uPix * dist / (R * dl), 1e-4) * 1.2;
    float cub = ss(w, -w, d); if (cub < 0.003) return vec4(0.0);
    float bor = exp(d * 34.0), cerca = ss(0.10, 0.02, w), muy = ss(0.030, 0.006, w);
    // Its panels, and theirs.
    vec2 g = c * 7.0, gi = floor(g), gf = abs(fract(g) - 0.5); float lin = ss(0.5 - 0.055 - w * 7.0, 0.5, max(gf.x, gf.y));
    vec2 G = c * 42.0, Gi = floor(G), Gf = abs(fract(G) - 0.5); float li2 = ss(0.36, 0.5, max(Gf.x, Gf.y)); uint ip = id + uint(int(gi.x) + 9) * 31u + uint(int(gi.y) + 9) * 57u, iq = id + uint(int(Gi.x) + 99) * 131u + uint(int(Gi.y) + 99) * 257u;
    vec3 col; float tono = h1(ip);
    if (dentro) {
      // The face that looks at the star: full of its light.
      ${mente ? 'col = fuego(0.62 - 0.12 * fk) * (0.20 + 0.45 * tono) * exp(-fk * 0.5);' : 'col = mix(vec3(1.0, 0.52, 0.18), vec3(1.0, 0.80, 0.52), tono) * (0.05 + 0.10 * az * tono) * mix(1.0, 0.5, lin) * mix(1.0, 0.6 + 0.8 * h1(iq), cerca) + vec3(1.0, 0.42, 0.12) * bor * 0.45;'}
      col *= gBrillo * (1.4 / (R * R)) * 1.5;
    } else {
      // The face that looks out: dark, with light at its edges and people in it.
      col = vec3(0.010, 0.011, 0.014) * (0.6 + 0.8 * tono) * mix(1.0, 0.35, lin * cerca);
      float ven = step(0.80, h1(iq)) * ss(0.36, 0.22, max(Gf.x, Gf.y)) * step(0.45, n3(vec3(c * 9.0, az * 30.0))) * muy * (1.0 - roto);
      col += mix(vec3(1.0, 0.66, 0.34), vec3(0.45, 1.0, 0.86), step(0.86, h1(iq + 3u))) * ven * 0.55 * (0.7 + 0.3 * sin(uT * 0.8 + 40.0 * h1(iq + 9u)));
      col += gBrillo * vec3(1.0, 0.56, 0.22) * bor * 0.55;
      ${mente ? '' : 'col += vec3(0.36, 1.0, 0.80) * ss(0.5 - 0.02 - w * 2.0, 0.5, max(a.x, a.y) + 0.030) * 0.10 * (1.0 - roto) * cerca;'}
    }
    // What it cannot use comes out as heat.
    float pie = ${mente ? 'pow(h1(iq + uint(int(uT * (3.0 - 0.6 * fk) + h1(iq) * 17.0)) * 7u), 3.0) * muy + 0.25 * pow(h1(ip + uint(int(uT * 1.5 + tono * 9.0)) * 3u), 2.0)' : '0.22 + 0.5 * n3(vec3(c * 5.0, az * 20.0 + uT * 0.1))'};
    vec3 cal = ${mente ? 'k < 2 ? fuego(0.66 - 0.13 * fk) : k < 4 ? fuego(0.36 - 0.06 * float(k - 2)) : mix(vec3(0.30, 0.10, 0.50), vec3(0.10, 0.30, 1.0), float(k - 4))' : 'mix(vec3(1.0, 0.13, 0.03), vec3(1.0, 0.28, 0.07), az)'};
    col += cal * calor * pie * mix(1.0, 0.25, lin) * mix(1.0, 0.3, li2 * muy) * ${mente ? '1.5' : '0.34'};
    return vec4(col, 1.0) * cub;
  }
  vec4 ${nombre}(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    const int N = ${radios.length}; float R[N] = float[N](${radios.map((r) => r.toFixed(3)).join(', ')});
    gBrillo = vec3(max(q.z, 0.0)); vec3 col = vec3(0.0); float T = 1.0;
    for (int n = N - 1; n >= 0; n--) { vec2 h = choca(ro, rd, R[n]); if (h.x > h.y || h.x < 0.02) continue; vec4 c = pieza((ro + rd * h.x) / R[n], n, false, R[n], h.x, q.x, q.y, q.w); c *= ss(0.02, 0.35, h.x); col += T * c.rgb; T *= 1.0 - c.a; if (T < 0.01) return vec4(col, 1.0); }
    vec2 h = choca(ro, rd, 1.0); float tca = -dot(ro, rd), dmin = rz(dot(ro, ro) - tca * tca), pix = uPix * max(tca, 0.05);
    float sol = tca > 0.0 && dot(ro, ro) > 1.0 ? ss(1.0 + pix, 1.0 - pix, dmin) : 0.0;
    if (sol > 0.0) { vec3 n = h.x < h.y ? ro + rd * h.x : nrm(ro + rd * tca); col += T * sol * cara(n, max(-dot(n, rd), 0.0), h.x < h.y ? max(h.x, 0.01) : tca) * gBrillo; }
    if (dot(ro, ro) > 1.0) col += T * arcos(ro, rd, sol > 0.5 && h.x < h.y ? h.x : 1e6) * gBrillo;
    if (tca > 0.0) {
      // Its crown, and the arches at its edge.
      // (A thin red skin of spikes; clouds of plasma that hang over it here and there; and the wide pale crown.)
      // (From very near, half the sky looks away from it: there its light goes out little by little, not at a line.)
      float lado = ss(0.0, 0.55, tca / max(length(ro), 1e-4)), al = max(dmin - 1.0, 0.0); vec3 n = (ro + rd * tca) / max(dmin, 1e-4); float esp = 0.006 + 0.013 * pow(n3(n * 70.0 + vec3(0.0, uT * 0.12, 0.0)), 2.0) + 0.006 * n3(n * 210.0), ll = fbm(n * 4.5 + vec3(uT * 0.02));
      float don = ss(0.60, 0.74, n3(n * 4.2 + 31.0 + uT * 0.004)), pel = don * ss(0.46, 0.70, fbm(vec3(n * 15.0) + vec3(al * 9.0, -uT * 0.05, al * 14.0))) * exp(-al / 0.055) * ss(0.0, 0.012, al);
      col += T * (1.0 - sol) * lado * gBrillo * (vec3(1.0, 0.24, 0.05) * exp(-al / esp) * 0.9 + vec3(1.0, 0.30, 0.08) * pel * 1.1 + vec3(1.0, 0.50, 0.20) * exp(-al / (0.05 + 0.10 * ll)) * 0.26 + vec3(1.0, 0.64, 0.36) * 0.17 / (0.30 + al * al * 5.0 + al) * (0.75 + 0.5 * ll) * mix(1.0, 0.35, q.x));
    }
    T *= 1.0 - sol;
    for (int n = 0; n < N; n++) { if (T < 0.01) break; vec2 g = choca(ro, rd, R[n]); if (g.x > g.y || g.y < 0.02) continue; vec4 c = pieza((ro + rd * g.y) / R[n], n, true, R[n], g.y, q.x, q.y, q.w); c *= ss(0.02, 0.35, g.y); col += T * c.rgb; T *= 1.0 - c.a; }
    return vec4(col, 1.0 - T);
  }`,
});

/** The mirror that pushes a star: a bowl of plates, far to one side. q.x how much of it is built, q.y its light. */
const espejo: Telon = {
  nombre: 'espejo',
  glsl: /* glsl */ `
  vec4 espejo(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    // Part of a ball of radius 6 round the star, on its -x side.
    vec2 h = choca(ro, rd, 6.0); vec3 col = vec3(0.0); float T = 1.0;
    for (int s = 0; s < 2; s++) {
      float t = s == 0 ? h.x : h.y; if (h.x > h.y || t < 0.05) continue; vec3 p = (ro + rd * t) / 6.0;
      float ap = acos(clamp(-p.x, -1.0, 1.0)); if (ap > 0.92) continue;
      vec2 u = p.yz / (1.0 - p.x) * 2.0 * 15.0; // (flat enough: a hexagon stays one)
      vec2 r = vec2(1.0, 1.7320508), hh = r * 0.5, a = mod(u, r) - hh, bb = mod(u - hh, r) - hh; vec2 gv = dot(a, a) < dot(bb, bb) ? a : bb; vec2 id = u - gv;
      float az = hv(vec3(floor(id * 4.0 + 0.5), 3.0)), hay = ss(0.0, 0.10, q.x * 1.25 - 0.10 - ap - 0.10 * az); if (hay < 0.01) continue;
      vec2 ag = abs(gv); float d = max(ag.x, dot(ag, vec2(0.5, 0.8660254))) - 0.47 * hay, w = uPix * t / 6.0 * 15.0; float cub = ss(w, -w, d); if (cub < 0.01) continue;
      vec3 n = nrm(p + (vec3(az, hv(vec3(floor(id * 4.0 + 0.5), 7.0)), hv(vec3(floor(id * 4.0 + 0.5), 9.0))) - 0.5) * 0.10); vec3 c;
      if (s == 0) c = vec3(0.010, 0.011, 0.015) + vec3(1.0, 0.55, 0.22) * exp(d * 24.0) * 0.5 * q.y;
      else { vec3 rf = reflect(rd, -n); float ver = pw(max(dot(rf, nrm(-p * 6.0)), 0.0), 22.0); c = q.y * (vec3(0.17, 0.11, 0.07) + vec3(1.0, 0.70, 0.40) * ver * 2.4) * (0.75 + 0.5 * az) * (1.0 - 0.6 * exp(d * 26.0)); }
      col += T * c * cub; T *= 1.0 - cub;
    }
    return vec4(col, 1.0 - T);
  }`,
};

// ---------------------------------------------------------------- a world from the inside

// ---------------------------------------------------------------- the machines that think

/** An aisle with no end between machines. q.x how awake they are, q.y a wave of thought going by (where, along z), q.z how many of them there are. */
const granja: Telon = {
  nombre: 'granja',
  glsl: /* glsl */ `
  vec3 muro(vec2 u, float lado, float dis) {
    // u: along the aisle, up. Cabinets, their trays, and a light on each.
    float an = 0.62, k = floor(u.x / an), f = fract(u.x / an); uint id = uint(int(k) + 5000) * 131u + uint(lado > 0.0 ? 1 : 0) * 977u; float px = uPix * dis;
    float hueco = ss(0.030, 0.045, min(f, 1.0 - f)), al = u.y / 1.72; if (al > 1.0 || al < 0.02) return vec3(0.0);
    vec2 g = vec2(f * 26.0, u.y * 44.0), gi = floor(g), gf = fract(g) - 0.5; uint ib = id + uint(int(gi.x) + 3) * 7u + uint(int(gi.y) + 3) * 1013u;
    float ban = floor(u.y * 11.0), hb = h1(id + uint(int(ban)) * 71u); float vivo = step(h1(ib), 0.16 + 0.5 * hb) * step(0.12, uQ.x * 1.1 - 0.2 * hb);
    float tic = h1(ib + uint(int(uT * (2.0 + 6.0 * hb) + h1(ib + 3u) * 31.0)) * 13u); float on = vivo * (0.20 + 0.80 * step(0.42, tic));
    // The thought that crosses them all.
    float on2 = exp(-pow((u.x - uQ.y) * 0.75, 2.0)); on = max(on, on2 * step(h1(ib + 7u), 0.55));
    float r = length(gf * vec2(1.0, 0.8)), pun = mix(ss(0.34, 0.10, r), 0.20, ss(0.3, 1.5, px * 44.0));
    vec3 c = mix(mix(vec3(0.20, 0.62, 1.0), TU, step(0.35, hb)), vec3(1.0, 0.66, 0.30), step(0.93, h1(ib + 5u))); c = mix(c, vec3(0.86, 1.0, 0.95), on2 * 0.6);
    vec3 col = c * on * pun * (0.85 + 2.2 * on2) * hueco; float lam = ss(0.10, 0.04, abs(fract(u.y * 11.0) - 0.5) - 0.40);
    col += vec3(0.008, 0.013, 0.020) * hueco * (0.4 + 0.6 * lam) * uQ.x + vec3(0.10, 0.36, 0.42) * (1.0 - hueco) * 0.10 * uQ.x;
    return col;
  }
  vec3 pasil(vec3 ro, vec3 rd, out float t, out int que) {
    float tx = rd.x > 0.0 ? (1.0 - ro.x) / max(rd.x, 1e-5) : (-1.0 - ro.x) / min(rd.x, -1e-5), ty = rd.y > 0.0 ? (1.95 - ro.y) / max(rd.y, 1e-5) : (0.0 - ro.y) / min(rd.y, -1e-5); t = min(tx, ty); que = tx < ty ? 0 : rd.y > 0.0 ? 1 : 2; vec3 p = ro + rd * t, c = vec3(0.0);
    if (que == 0) c = muro(vec2(-p.z, p.y), sign(rd.x), t);
    else if (que == 1) { float f = abs(fract(p.z / 1.24) - 0.5), px = uPix * t; float tu2 = ss(0.05 + px, 0.03 - px * 0.2, abs(abs(p.x) - 0.42)) ; c = vec3(0.55, 0.85, 1.0) * tu2 * (0.25 + 0.75 * ss(0.46, 0.40, f)) * 0.75 * uQ.x + vec3(0.004, 0.007, 0.011); }
    return c;
  }
  vec4 granja(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    ro.x = clamp(ro.x, -0.80, 0.80); ro.y = clamp(ro.y, 0.08, 1.85);
    float t; int que; vec3 c = pasil(ro, rd, t, que), nie = vec3(0.012, 0.060, 0.085) * q.x; float kk = exp(-t * 0.055);
    if (que == 2) { vec3 p = ro + rd * t; float t2 = 0.0; int q2; vec3 d = vec3(0.0); for (int i = 0; i < 6; i++) { vec3 r = nrm(vec3(rd.x + (float(i) - 2.5) * 0.026 * (0.3 + abs(rd.y)), -rd.y * (1.0 + 0.03 * float(i)), rd.z)); d += pasil(p + vec3(0.0, 0.001, 0.0), r, t2, q2) / 6.0; } float fr = 0.10 + 0.80 * pow(1.0 - abs(rd.y), 3.0); vec2 lo = abs(fract(vec2(p.x * 1.61, p.z * 1.61)) - 0.5); c = d * fr * exp(-t2 * 0.055) * (1.0 - 0.6 * ss(0.485, 0.50, max(lo.x, lo.y))) + nie * (1.0 - exp(-t2 * 0.055)) * fr; }
    c = c * kk + nie * (1.0 - kk); c += TU * 0.10 * q.x * exp(-pow(length(rd.xy) * 5.0, 2.0));
    return vec4(c, 1.0);
  }`,
};

// ---------------------------------------------------------------- the galaxy's gas and dust

/** What is between the stars of a galaxy (radius about 3, in the plane y = 0). q.x how far our light has
 * filled it, q.y how much of it is seen as heat, q.z how strong, q.w how torn that front is. */
const gas: Telon = {
  nombre: 'gas',
  glsl: /* glsl */ `
  ${BRAZOS}
  vec4 gas(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    const float A = 0.30; float ty = rd.y; float t0 = (-A - ro.y) / (abs(ty) < 1e-4 ? 1e-4 : ty), t1 = (A - ro.y) / (abs(ty) < 1e-4 ? 1e-4 : ty); if (t0 > t1) { float x = t0; t0 = t1; t1 = x; }
    vec2 g = choca(ro, rd, 3.7); if (g.x > g.y) return vec4(0.0); t0 = max(max(t0, g.x), 0.0); t1 = min(t1, g.y); if (t1 <= t0) return vec4(0.0);
    const int N = 34; float dt = (t1 - t0) / float(N), t = t0 + dt * hv(vec3(gl_FragCoord.xy, 3.0)); vec3 col = vec3(0.0); float T = 1.0, paso = min(dt, 0.20);
    for (int i = 0; i < N; i++) {
      vec3 p = ro + rd * t; t += dt; float r = length(p.xz); if (r > 3.6) continue; float al = 0.045 + 0.030 * r * 0.3, y = p.y / al, fino = exp(-y * y), bul = exp(-(dot(p, p * vec3(1.0, 3.2, 1.0))) * 5.5);
      // (Over the disc there is nothing: its noises are not even asked for.)
      bool aire = fino < 0.0015 && bul < 0.0015; if (aire && q.x < 0.001) continue;
      float th = atan(p.z, p.x), br = brazo(r, th), pol = brazo(r, th - 0.26 - 0.05 * r), cl = aire ? 0.5 : n3(p * 3.4 + 5.0) * 0.5 + n3(p * 8.5) * 0.32 + n3(p * 21.0) * 0.18;
      float den = fino * exp(-r * 0.62) * (0.10 + 1.5 * br * br) * (0.25 + 1.5 * cl) * ss(3.6, 2.4, r);
      float pv = exp(-y * y * 2.6) * pol * pol * ss(0.42, 0.72, cl) * exp(-r * 0.30) * ss(0.22, 0.6, r) * 7.0;
      vec3 c = mix(vec3(1.0, 0.72, 0.44), vec3(0.42, 0.58, 1.0), ss(0.3, 1.9, r)) * den * 1.25 + vec3(1.0, 0.80, 0.54) * bul * 1.5; float hii = br * br * fino; if (hii > 0.002) hii *= ss(0.70, 0.86, n3(p * 5.5 + 31.0)); c += vec3(1.0, 0.24, 0.42) * hii * 0.85 * exp(-r * 0.35);
      // Ours: from one place outwards.
      float dd = length(p - vec3(1.62, 0.0, 0.62)) + (q.w * q.x > 0.0 ? q.w * 0.9 * (n3(p * 2.2 + 3.0) - 0.5) : 0.0), ll = ss(q.x, q.x - 0.45, dd), fr = exp(-pow((dd - q.x + 0.10) * 6.0, 2.0)) * step(0.001, q.x); c = mix(c, vec3(dot(c, vec3(0.36))) * vec3(0.26, 1.0, 0.76) * 1.35, ll * 0.88) + TU * fr * (den * 3.0 + 0.06) * 0.9;
      if (q.y > 0.0) { c = mix(c, vec3(1.0, 0.15, 0.045) * (den * 0.55 + bul * 0.8) * (0.5 + cl), q.y); pv *= 1.0 - 0.6 * q.y; }
      col += T * c * paso * 2.6; T *= exp(-pv * paso * 2.2);
    }
    return vec4(col * q.z, (1.0 - T) * 0.9 * q.z);
  }`,
};

// ---------------------------------------------------------------- seas

/** A night sea. q.x how long ago the drop fell (0: it has not), q.y whose sea it is (0: ours, of stars; 1: another's),
 * q.z how rough, q.w how many stars there are in it. */
const mar: Telon = {
  nombre: 'mar',
  glsl: /* glsl */ `
  float ola(vec2 p) { float a = uQ.z, h = 0.0; vec2 d = vec2(1.0, 0.25); float f = 0.55, k = 0.115; for (int i = 0; i < 5; i++) { h += k * (sin(dot(p, d) * f + uT * (0.42 + 0.23 * float(i)) + 1.5 * sin(dot(p, d.yx) * f * 0.37)) ); d = mat2(0.72, -0.69, 0.69, 0.72) * d; f *= 1.72; k *= 0.52; }
    h += 0.018 * (n3(vec3(p * 5.0, uT * 0.5)) - 0.5) + 0.010 * (n3(vec3(p * 13.0, uT * 0.8)) - 0.5); float r = length(p), ed = uQ.x; if (ed > 0.0) h += 0.10 / a * sin(r * 11.0 - ed * 3.4) * exp(-pow((r - ed * 0.33) * 1.1, 2.0)) * exp(-ed * 0.10); return h * a; }
  vec3 techo(vec3 r) {
    // The sky over it: the Milky Way standing on the horizon; or another one, that nobody has named.
    float px = uPix * 1.2; vec3 v = r; v.xy *= rot(uQ.y > 0.5 ? -0.5 : 0.62); float ba = exp(-pow(v.x / 0.24, 2.0)), nu = fbm(v * 5.0 + 1.3 * n3(v * 4.0) + 3.0), pol = ss(0.44, 0.66, fbm(v * 7.5 + 11.0)) * exp(-pow(v.x / 0.07, 2.0));
    vec3 c = mix(vec3(0.95, 0.72, 0.55), vec3(0.45, 0.55, 1.0), ss(0.0, 0.9, r.y)) * ba * (0.010 + 0.42 * pow(nu, 3.0)) * (1.0 - 0.85 * pol); if (uQ.y > 0.0) c = mix(c, (vec3(0.80, 0.34, 1.0) * pow(fbm(v * 2.2 + 1.6 * fbm(v * 1.9) + 3.0), 3.0) + vec3(0.10, 0.70, 0.95) * pow(fbm(v * 2.0 + 1.4 * fbm(v * 2.3 + 8.0) + 21.0), 3.0)) * 0.30 * (0.35 + 0.65 * exp(-r.y * 1.6)), uQ.y);
    c += (vec3(1.0, 0.86, 0.72) * astros(r, 40.0, 0.0, px) * 1.7 + vec3(0.72, 0.84, 1.0) * astros(r, 90.0, 9.0, px) * 0.6 + vec3(0.9) * astros(r, 170.0, 5.0, px) * (0.06 + 0.7 * ba)) * uQ.w; return c;
  }
  vec4 mar(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    vec3 hon = mix(vec3(0.020, 0.030, 0.060), vec3(0.030, 0.045, 0.075), q.y);
    bool cie = rd.y > -0.002; vec3 mirada = rd; float cuanto = 1.0; vec4 res = vec4(cie ? hon * exp(-max(rd.y, 0.0) * 9.0) : vec3(0.0), 1.0);
    if (!cie) {
    float t = -(ro.y - 0.12 * q.z) / rd.y; for (int i = 0; i < hasta(5); i++) { vec3 p = ro + rd * t; float h = ola(p.xz); t += (p.y - h) / max(-rd.y, 0.10) * 0.72; } t = max(t, 0.05); vec3 p = ro + rd * t;
    vec2 e = vec2(max(0.012, t * uPix * 1.6), 0.0); vec3 al = vec3(0.0); for (int i = 0; i < hasta(3); i++) { float x = ola(p.xz + (i == 1 ? e.xy : i == 2 ? e.yx : vec2(0.0))); if (i == 0) al.x = x; else if (i == 1) al.y = x; else al.z = x; } float h = al.x; vec3 n = nrm(vec3(h - al.y, e.x, h - al.z)); n = nrm(mix(n, vec3(0.0, 1.0, 0.0), ss(6.0, 60.0, t) * 0.8));
    vec3 r = reflect(rd, n); r.y = abs(r.y) + 0.01; r = nrm(r); float fr = 0.03 + 0.97 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0), cre = ss(0.02, 0.22, h);
    mirada = r; cuanto = fr * 1.5 * exp(-t * 0.018); vec3 c = mix(vec3(0.0015, 0.0035, 0.0080), vec3(0.002, 0.010, 0.018), q.y) + mix(vec3(0.05, 0.10, 0.26), vec3(0.02, 0.30, 0.42), q.y) * cre * 0.20;
    // Stars for drops: the nearer, the more there are.
    for (int k = 0; k < 3; k++) { float es = k == 0 ? 7.0 : k == 1 ? 19.0 : 47.0; vec2 g = p.xz * es, gi = floor(g); float az = hv(vec3(gi, 5.0 + float(k))); vec2 o = vec2(hv(vec3(gi, 11.0)), hv(vec3(gi, 13.0))) * 0.7 + 0.15; float d = length(g - gi - o), px = uPix * t * es / max(-rd.y, 0.08) * 0.8, ta = 0.060 + 0.10 * az * az;
      float lu = exp(-d * d / (ta * ta + px * px)) * (ta * ta) / (ta * ta + px * px); vec3 cc = mix(vec3(1.0, 0.72, 0.46), vec3(0.62, 0.80, 1.0), hv(vec3(gi, 17.0))); if (q.y > 0.0) cc = mix(cc, mix(vec3(0.10, 0.95, 1.0), vec3(0.72, 0.36, 1.0), hv(vec3(gi, 19.0))), q.y);
      c += cc * lu * pow(az, 5.0) * (0.6 + 0.8 * cre) * 2.8 * q.w * (0.75 + 0.25 * sin(uT * 2.0 + az * 90.0)) / (1.0 + 0.10 * t); }
    if (q.x > 0.0) { float R = length(p.xz); c += TU * exp(-pow((R - q.x * 0.33) * 2.4, 2.0)) * exp(-q.x * 0.16) * (0.10 + 0.9 * cre) * 0.9; }
    res = vec4(mix(c, hon * 1.05, 1.0 - exp(-t * 0.018)), 1.0);
    }
    res.rgb += techo(mirada) * cuanto;
    return res;
  }`,
};

/** Under water, with the light above. q.x how deep, q.y how strong the light is. */
const agua: Telon = {
  nombre: 'agua',
  glsl: /* glsl */ `
  vec4 agua(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    float up = rd.y; vec3 c = mix(vec3(0.002, 0.012, 0.030), vec3(0.010, 0.095, 0.135), ss(-0.7, 0.5, up)); c = mix(c, vec3(0.10, 0.46, 0.50), ss(0.25, 1.0, up) * 0.8);
    // Rays that come down from one place over the water.
    vec3 s = nrm(vec3(0.22, 1.0, -0.42)); vec3 a = nrm(cross(s, vec3(0.0, 0.0, 1.0))), d = cross(s, a); float x = atan(dot(rd, a), dot(rd, d)), mu = dot(rd, s);
    float ry = pow(n3(vec3(x * 9.0, uT * 0.10, 1.0)), 2.0) * 0.6 + pow(n3(vec3(x * 23.0, uT * 0.16, 5.0)), 2.0) * 0.4; c += vec3(0.24, 0.80, 0.78) * ry * ss(-0.55, 0.9, mu) * 0.42; c += vec3(0.75, 1.0, 0.92) * (pw(max(mu, 0.0), 14.0) * 0.45 + pw(max(mu, 0.0), 90.0) * 0.8);
    float ca = pow(1.0 - abs(n3(vec3(rd.xz / max(rd.y, 0.12) * 1.8, uT * 0.22)) * 2.0 - 1.0), 6.0) * ss(0.30, 0.9, up); c += vec3(0.50, 1.0, 0.92) * ca * 0.35;
    c /= 1.0 + 0.9 * max(c.g, c.b); return vec4(c * q.y * exp(-q.x), 1.0);
  }`,
};

// ---------------------------------------------------------------- the sail

/** The sail: a round film of light, radius 1, facing z. q.x how lit by the beam, q.y the light it brakes against, q.z how much of your thought is seen in it, q.w how far the picture has bent. */
const lona: Telon = {
  nombre: 'lona',
  glsl: /* glsl */ `
  uniform vec3 uFigura[9]; uniform ivec2 uLazos[9];
  float tramo2(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / max(dot(d, d), 1e-5), 0.0, 1.0)); }
  vec4 lona(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    // A shallow bowl: the nearer of the two places where the look meets it, if the sail reaches there.
    float A = max(0.16 * dot(rd.xy, rd.xy), 1e-6), B = 0.5 * (0.32 * dot(ro.xy, rd.xy) - rd.z), C = 0.16 * (dot(ro.xy, ro.xy) - 0.5) - ro.z, D = B * B - A * C; if (D < 0.0) return vec4(0.0);
    float s0 = B > 0.0 ? -B - sqrt(D) : -B + sqrt(D), u0 = s0 / A, u1 = C / s0, ta = min(u0, u1), tb = max(u0, u1), t = ta > 0.0 && length(ro.xy + rd.xy * ta) < 1.04 ? ta : tb;
    if (t < 0.0) return vec4(0.0); vec3 p = ro + rd * t; float r = length(p.xy), px = uPix * t; if (r > 1.04) return vec4(0.0);
    float th = atan(p.y, p.x), ond = 0.5 * sin(r * 26.0 - uT * 1.6) + 0.5 * sin(th * 9.0 + r * 5.0 + uT * 0.7), arr = n3(vec3(p.xy * 5.0, uT * 0.2)) - 0.5; vec3 n = nrm(vec3(-p.xy * 0.32 + 0.030 * vec2(cos(th), sin(th)) * ond + 0.10 * arr, 1.0)); if (dot(n, rd) > 0.0) n = -n;
    float mu = abs(dot(n, rd)), cub = ss(1.0 + px, 1.0 - px, r); vec3 pel = iris(1.35 * mu + 0.42 * r + 0.10 * ond + 0.35 * arr + 0.1);
    // A net of threads finer than a hair, and the hem.
    vec2 u = p.xy * 13.0, rr = vec2(1.0, 1.7320508), hh = rr * 0.5, a = mod(u, rr) - hh, bb = mod(u - hh, rr) - hh; vec2 gv = dot(a, a) < dot(bb, bb) ? a : bb; vec2 ag = abs(gv); float hex = max(ag.x, dot(ag, vec2(0.5, 0.8660254))), hil = ss(0.5 - 0.020 - px * 13.0, 0.5, hex), bor = ss(0.975 - px, 0.985, r);
    vec3 c = pel * (0.045 + 0.60 * pow(1.0 - mu, 2.0) + 0.26 * q.x + 0.20 * q.y) + pel * hil * (0.12 + 0.35 * q.x); c += TU * bor * (0.35 + 0.7 * q.x);
    vec3 L = nrm(vec3(0.35, 0.30, 1.0)); c += vec3(1.0, 0.76, 0.48) * q.y * (0.10 + 0.9 * pw(max(dot(reflect(rd, n), L), 0.0), 8.0));
    // The beam, on the back.
    c += vec3(0.85, 1.0, 0.95) * q.x * exp(-r * r * 3.2) * 0.30;
    // Your thought, written on it.
    if (q.z > 0.0) { float d = 9.0, e = 9.0; for (int i = 0; i < 9; i++) { vec2 f = uFigura[i].xy * 0.62; e = min(e, length(p.xy - f)); vec2 g0 = uFigura[uLazos[i].x].xy * 0.62, g1 = uFigura[uLazos[i].y].xy * 0.62; d = min(d, tramo2(p.xy, g0, g1)); } c += (TU * (exp(-d * d / (0.00006 + px * px)) * 1.3 + 0.0016 / (0.0016 + d * d) * 0.30) + vec3(0.8, 1.0, 0.95) * (exp(-e * e / 0.0006) * 2.6 + 0.0022 / (0.0022 + e * e) * 0.55)) * q.z; }
    return vec4(c * cub, 0.80 * cub);
  }`,
};

// ---------------------------------------------------------------- a universe that begins

/** Fire everywhere, from inside. q.x how hot, q.y how far it has opened (it tears, and the dark comes through), q.z how fast it goes. */
const incendio: Telon = {
  nombre: 'incendio',
  glsl: /* glsl */ `
  vec4 incendio(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    vec3 col = vec3(0.0); float T = 1.0;
    for (int i = 0; i < 9; i++) { float k = (float(i) + fract(uT * 0.03 * q.z)) / 9.0, d = 0.5 + 5.0 * k * k; vec3 p = rd * d * (1.7 - 0.6 * q.y) + vec3(3.0, 1.0, 7.0); vec3 w = p + 0.55 * flujo(p * 0.9 + uT * 0.05); float n = fbm(w * 1.5), m = ss(0.30 + 0.28 * q.y, 0.74, n), f = pow(1.0 - abs(2.0 * n3(w * 2.6 + 9.0) - 1.0), 5.0);
      vec3 c = fuego(sat(q.x * (0.30 + 0.75 * n) + 0.10 * f)) * (m * 0.42 + f * m * 0.65) * (0.35 + q.x); c *= mix(mix(vec3(1.35, 0.80, 0.42), vec3(1.30, 0.38, 0.72), ss(0.36, 0.62, n3(w * 0.8 + 4.0))), vec3(0.52, 0.42, 1.60), ss(0.44, 0.70, n3(w * 0.7 + 14.0)) * (0.35 + 0.65 * q.y)); c *= 0.35 + 1.5 * pow(n, 2.0) + 1.2 * f * m; float a = m * 0.34 * sin(PI * min(k * 1.2 + 0.05, 1.0)); col += T * c * sin(PI * clamp(k, 0.03, 0.97)); T *= 1.0 - a; }
    return vec4(col, 1.0 - T);
  }`,
};

/** A bubble of radius 1: a skin as thin as soap's, and what is inside. q.x what burns inside (0 … 1), q.y how much of the skin is seen, q.z how clear the inside is, q.w its size. */
const pompa: Telon = {
  nombre: 'pompa',
  glsl: /* glsl */ `
  vec4 pompa(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) { ro /= max(q.w, 0.01);
    vec2 h = choca(ro, rd, 1.0); float tca = -dot(ro, rd), dmin = rz(dot(ro, ro) - tca * tca); vec3 col = vec3(0.0); float cov = 0.0;
    if (tca > 0.0 || dot(ro, ro) < 1.0) col += vec3(1.0, 0.66, 0.40) * q.x * 0.10 / (0.10 + 6.0 * pow(max(dmin - 1.0, 0.0), 2.0)) * exp(-max(dmin - 1.0, 0.0) * 2.2);
    if (h.x < h.y && h.y > 0.0) {
      float t = max(h.x, 0.0), dt = (h.y - t) / 14.0; float az = hv(vec3(gl_FragCoord.xy, 5.0)); t += dt * az; if (q.x > 0.0) for (int i = 0; i < 14; i++) { vec3 p = ro + rd * t; t += dt; vec3 w = p * 2.2 + 0.4 * flujo(p * 2.0 + uT * 0.12); float n = n3(w) * 0.55 + n3(w * 2.4 + 4.0) * 0.30 + n3(w * 5.0) * 0.15, r = length(p); float fi = pow(1.0 - abs(2.0 * n3(w * 1.7 + 20.0) - 1.0), 4.0), m = (0.10 + 0.9 * ss(0.36 + 0.30 * q.z, 0.90, n + 0.18 * (1.0 - r)) + 0.8 * fi * n) * ss(1.0, 0.86, r); col += fuego(sat(0.10 + 0.62 * n * q.x + 0.30 * fi)) * mix(mix(vec3(1.35, 0.80, 0.42), vec3(1.30, 0.38, 0.72), ss(0.36, 0.62, n3(w * 1.1 + 4.0))), vec3(0.52, 0.42, 1.60), 0.7 * ss(0.44, 0.70, n3(w * 0.9 + 14.0))) * m * (0.4 + 2.2 * fi) * dt * 2.4 * q.x; }
      for (int s = 0; s < 2; s++) { float ts = s == 0 ? h.x : h.y; if (ts < 0.0) continue; vec3 n = ro + rd * ts; float mu = abs(dot(n, rd)), g = 0.75 * mu + 0.45 * fbm(n * 1.8 + vec3(0.0, uT * 0.06, 0.0)) + 0.25 * n.y; col += iris(g * 1.7) * (0.035 + 1.15 * pow(1.0 - mu, 3.2)) * q.y; col += vec3(1.0) * pw(max(dot(reflect(rd, n), nrm(vec3(-0.5, 0.75, 0.42))), 0.0), 220.0) * 0.8 * q.y; }
    }
    return vec4(col, cov);
  }`,
};

export const TELONES: Telon[] = [
  ...MUNDOS, semilla,
  estrella('sol', [1.42, 1.62, 1.86, 2.16], 17, false), estrella('mente', [2.0, 3.1, 4.6, 6.6, 9.2, 12.6], 15, true),
  espejo, interior, granja, gas, mar, agua, lona, incendio, pompa,
];

/** Measured (tools/calibra.mjs), and then by eye. */
const GANA: Record<string, number> = { semilla: 1.6, luna: 0.36, mercurio: 0.29, jupiter: 0.19, saturno: 0.42, sol: 0.36, marte: 0.30, mente: 0.46, gas: 0.6, granja: 1.4, lona: 0.30, mar: 1.3, interior: 0.62, ajeno: 0.30, agua: 1.6, venus: 0.26, pompa: 0.15, tierra: 0.18, espejo: 0.6, incendio: 0.30 };
for (const t of TELONES) t.gana = GANA[t.nombre] ?? 1;
