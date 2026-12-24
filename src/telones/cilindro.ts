import type { Telon } from '../motor/telon';

/**
 * A world that turns: a seed of glass, radius 1 and half length 2.7, round everywhere and open at both
 * ends. Its land winds along its inner side in three strips, between three long windows; at each end
 * the ground curves up to a round mouth. Behind it opens a flower of thin petals, that gather the light
 * of the Sun and send it in. It is one image from outside and from inside: through its glass the land of
 * the other side is seen, and the flight goes in by one mouth and out by the other.
 *
 * q.x how late it is in there (0 noon … 1 night), q.y its clouds, q.z how far it has turned.
 */
export const interior: Telon = {
  nombre: 'interior',
  glsl: /* glsl */ `
  const float LARGO = 2.7, BOCA = 0.26; const float PUNTA = 2.7317, REDON = 2.6; const vec3 SOLC = vec3(0.3506, 0.4508, 0.8213);
  /** Points of light, one to a cell or none, that melt into an even glow when they are too small to be seen. */
  float focos(vec2 u, float F, float k, float px) {
    float r = 0.0; for (int i = 0; i < hasta(3); i++) { float f = F * (i == 0 ? 1.0 : i == 1 ? 2.3 : 5.1); vec2 q = u * f + float(i) * 17.0, c = floor(q); float w0 = 0.11, w = max(w0, px * f * 0.75), az = hv(vec3(c, k + float(i))); vec2 o = 0.28 + 0.44 * vec2(hv(vec3(c, k + 11.0)), hv(vec3(c, k + 23.0))); vec2 d = q - c - o; float br = az * az * az * 1.6; r += mix(br * exp(-dot(d, d) / (w * w)) * (w0 * w0) / (w * w), 0.4 * PI * w0 * w0, ss(0.30, 0.55, w)) * (i == 0 ? 1.0 : i == 1 ? 0.8 : 0.6); }
    return r; }
  /** Where people live, seen by night from the other side of the sky: streets, squares, and the glow over them. D: how many live there. */
  vec3 ciudad(vec2 u, float D, float k, float px) {
    // (Each quarter laid out its own way.)
    float ba = floor(n3(vec3(u * 3.1, k + 60.0)) * 9.0); u = rot(ba * 0.71) * u + 0.030 * (vec2(n3(vec3(u * 11.0, k)), n3(vec3(u * 11.0, k + 9.0))) - 0.5);
    float f = focos(u, 34.0, k, px); vec2 g = u * 21.0 + 0.35 * (vec2(n3(vec3(u * 9.0, k)), n3(vec3(u * 9.0, k + 5.0))) - 0.5), l = abs(fract(g) - 0.5); float w = max(0.035, px * 21.0), ca = max(ss(w, 0.0, l.x), ss(w, 0.0, l.y)) * 0.035 / w * (0.4 + 0.6 * n3(vec3(u * 60.0, k)));
    return vec3(1.0, 0.60, 0.26) * (f * 3.4 * D + ca * 0.55 * D * D + 0.050 * D * D) + vec3(0.75, 0.90, 1.0) * focos(u + 3.7, 15.0, k + 40.0, px) * 1.3 * D * D; }
  /** Its hull from outside: plates of plates, ribs, and the windows of whoever lives in the wall. */
  vec3 casco(vec3 n, vec2 u, vec3 x, vec3 rd, float px, float k) {
    float t = 0.0, lin = 0.0; for (int i = 0; i < hasta(4); i++) { float f = i == 0 ? 3.3 : i == 1 ? 11.0 : i == 2 ? 34.0 : 97.0; if (f * px > 0.7) break; vec2 q = u * f * vec2(1.0, 0.72) + float(i) * 3.0; q.x += floor(q.y) * 0.37; float az = hv(vec3(floor(q), k + float(i))); vec2 l = abs(fract(q) - 0.5); t += (az - 0.5) * (i == 0 ? 0.0 : i == 1 ? 0.10 : 0.34); lin = max(lin, ss(0.5 - max(0.022, px * f), 0.5, max(l.x, l.y)) * (i == 0 ? 0.0 : i == 1 ? 0.22 : 0.42) * ss(0.7, 0.2, f * px)); }
    t = t * 0.6 + 0.7 * (n3(x * 1.9 + k) - 0.5) + 0.5 * (n3(x * 6.0 + k) - 0.5);
    float sol = max(dot(n, SOLC), 0.0), mu = max(dot(n, -rd), 0.0); vec3 h = nrm(SOLC - rd), alb = vec3(0.60, 0.61, 0.62) * (0.80 + t) * (1.0 - 0.55 * lin);
    vec3 c = alb * (vec3(1.0, 0.95, 0.88) * sol * 0.85 + vec3(0.34, 0.46, 0.56) * 0.34 * (0.6 + max(dot(n, vec3(-0.61, 0.16, -0.77)), 0.0) * 1.6)) + vec3(1.0, 0.95, 0.86) * pw(max(dot(n, h), 0.0), 50.0) * sol * 0.28 * (0.7 + t) + (0.5 + 0.5 * cos(6.283 * (vec3(0.0, 0.30, 0.60) + 1.1 * mu + 0.6 * n3(x * 1.3 + k)))) * 0.045;
    float D = ss(0.50, 0.74, n3(x * 2.8 + k + 7.0) * 0.6 + n3(x * 8.0 + k) * 0.4); return c + vec3(1.0, 0.72, 0.42) * focos(u * vec2(1.0, 1.35), 26.0, k, px) * (0.10 + 2.0 * D) * (1.0 - 0.6 * sol); }
  /** Which strip an angle is in, and how far from its edge: land (even) or window (odd). */
  vec2 franja(float th) { float s = th / (TAU / 6.0); float k = floor(s); return vec2(mod(k, 6.0), 0.5 - abs(fract(s) - 0.5)); }
  /** The strips wind round it, and their edges are not drawn with a ruler. */
  float vira(vec3 p) { return 0.24 * p.z + 0.06 * sin(p.z * 2.1 + 1.0) + 0.025 * sin(p.z * 4.7); }
  /** A window: long, and round at its ends. How far inside its edge (under 0: outside). */
  float vano(vec2 f, float x, float zz) { if (mod(f.x, 2.0) < 0.5) return -1.0; float a = abs(x - 0.5) * 2.08, b = abs(zz) / 2.15; return 0.5 * (1.0 - pow(pow(a, 2.4) + pow(b, 3.6), 0.4)); }
  /** Under 0 inside the seed. xyz: which way it grows, and so its outward normal; w: about how far. */
  vec4 semi(vec3 p) { float r = max(length(p.xy), 1e-4), z = abs(p.z) / PUNTA, a = pow(r, REDON), b = pow(z, REDON), m = max(a + b, 1e-6), F = pow(m, 1.0 / REDON); float k = F / m; vec3 g = vec3(p.xy / r * k * a / r, sign(p.z) * k * b / max(z, 1e-4) / PUNTA); float l = max(length(g), 1e-4); return vec4(g / l, (F - 1.0) / l); }
  float rio(vec2 u, float k) { float c = 0.5 + 0.085 * sin(u.y * 1.3 + k * 2.0) + 0.015 * sin(u.y * 4.7 + k); return (mod(k, 2.0) > 0.5 ? 1.0 : abs(u.x - c)) + 0.12 * ss(1.35, 1.75, abs(u.y)); }
  float alto(float th, float zz) {
    vec2 f = franja(th); vec2 u = vec2(fract(th / (TAU / 6.0)), zz); if (vano(f, u.x, zz) > 0.0) return 0.0; vec3 p = vec3(cos(th), sin(th), zz) ;
    float h = pow(fbm(p * 3.3 + 3.0 * f.x), 2.2) * 0.17, v = ss(0.03, 0.20, rio(u, f.x)); h *= v * ss(0.0, 0.10, f.y);
    float fin = ss(1.7, 2.5, abs(zz)); return h * (1.0 - 0.55 * fin) + 0.05 * fin * ss(2.68, 2.50, abs(zz)) * (0.3 + fbm(p * 2.2));
  }
  void mundo(vec3 ro, vec3 rd, vec4 q, vec4 z, out vec4 sale) {
    sale = vec4(0.0);
    float gi = q.z, noche = q.x, dia = 1.0 - noche; vec3 col, fuera = vec3(0.0); float T = 1.0, lejos = 0.0;
    // (What is hull is worked out in one place, at the end of this: asked for from five, it takes the compiler twenty seconds.)
    bool ch = false; vec3 cn = vec3(0.0), ca2 = vec3(0.0); vec2 cu2 = vec2(0.0); vec3 cx = vec3(0.0); float cp = 0.0, ck = 0.0, cm2 = 1.0;
    if (semi(ro).w > 0.0 || abs(ro.z) > LARGO) {
      float th = 1e9; vec3 p = vec3(0.0); vec4 su = vec4(0.0);
      // From outside: this one, and its sisters farther away. For each, the seed, and before it or behind it the flower that feeds it.
      for (int i = 0; i < hasta(7); i++) {
        if (T < 0.02) break; vec3 o = i == 0 ? vec3(0.0) : i == 1 ? vec3(15.0, 7.5, -9.0) : i == 2 ? vec3(23.0, -11.0, 1.0) : i == 3 ? vec3(-5.0, 19.0, -22.0) : i == 4 ? vec3(34.0, 8.0, -20.0) : i == 5 ? vec3(10.0, -21.0, -26.0) : vec3(-25.0, -15.0, -36.0);
        vec3 r = ro - o; float bb = dot(r, rd), cc = dot(r, r), dd = bb * bb - cc + 46.0; if (dd < 0.0 || (bb > 0.0 && cc > 46.0)) continue;
        float gs = gi * (i % 2 == 0 ? 1.0 : -1.0) + float(i) * 1.7, t = max(-bb - sqrt(dd), 0.0), fin = -bb + sqrt(dd), da = 1e9; bool toca = false; vec4 h = vec4(0.0);
        for (int j = 0; j < hasta(40); j++) { h = semi(r + rd * t); if (dot(h.xyz, rd) < 0.03) da = min(da, h.w); if (h.w < 0.0015 + uPix * t * 0.3) { toca = true; break; } t += h.w * 0.92; if (t > fin) break; }
        float me = toca ? t : 1e9; vec3 tras = vec3(0.0); float Tt = 1.0;
        // The petals lie on one bowl, z = -2.9 + 0.25 r².
        float A = 0.25 * dot(rd.xy, rd.xy), B = 0.5 * dot(r.xy, rd.xy) - rd.z, C = 0.25 * dot(r.xy, r.xy) - r.z - 2.9, D = B * B - 4.0 * A * C;
        if (D > 0.0) for (int k = 0; k < hasta(2); k++) {
          float tp = (-B + (k == 0 ? -1.0 : 1.0) * sqrt(D)) / (2.0 * max(A, 1e-6)); if (tp < 0.02) continue; vec3 x = r + rd * tp; float ra = length(x.xy); if (ra > 5.4 || ra < 0.5) continue;
          float an = (atan(x.y, x.x) + gs - 0.62 + 0.16 * (ra - 0.5)) * 6.0 / TAU, cu = mod(floor(an), 6.0), y = fract(an) * 2.0 - 1.0, la = mod(cu, 2.0) > 0.5 ? 1.0 : 0.60, s = (ra - 0.55) / (4.6 * la); if (s < 0.0 || s > 1.0) continue;
          float an2 = 0.90 * sqrt(max(0.0, 1.0 - pow(abs(2.0 * s - 0.96), 2.5))) * (0.75 + 0.25 * s), px = uPix * tp, bo = (an2 - abs(y)) * ra * 0.52; if (bo < 0.0) continue;
          vec3 N = nrm(vec3(0.5 * x.xy, -1.0)); bool dentro = dot(rd, N) > 0.0; vec3 n = nrm((dentro ? -N : N) + 0.10 * vec3(n3(x * 1.3 + cu), n3(x * 1.3 + 7.0), 0.5) - 0.05), rf = reflect(rd, n); float mu = abs(dot(rd, n)), fr = pow(1.0 - mu, 3.0);
          // Fibres from the root to the tip, and a thread of light along the edge.
          float fi = 0.5 + 0.5 * sin(y / max(an2, 0.05) * 26.0 + 4.0 * n3(vec3(s * 3.0, cu, 1.0))), fv = mix(fi, 0.5, ss(0.02, 0.08, px * 6.0 / max(ra, 0.3))), pa = n3(vec3(y * 2.0, s * 5.0, cu + 3.0));
          vec3 ir = 0.5 + 0.5 * cos(6.283 * (vec3(0.0, 0.33, 0.62) + 0.55 * s + 0.35 * mu + 0.25 * pa));
          vec3 c = mix(mix(vec3(0.06, 0.62, 0.72), vec3(0.42, 0.46, 0.95), ss(0.05, 0.45, s)), vec3(1.0, 0.62, 0.40), ss(0.35, 0.95, s)) * (0.05 + 0.03 * fv + 0.20 * pa * pa + 0.20 * s * s + 0.22 * pow(abs(y) / max(an2, 0.05), 3.0)) * (dentro ? 1.5 : 1.0) + ir * (0.015 + 0.24 * fr) + vec3(1.0, 0.86, 0.64) * (pw(max(dot(rf, SOLC), 0.0), 18.0) * 0.40 + pw(max(dot(rf, SOLC), 0.0), 400.0) * 2.5) + mix(vec3(0.40, 0.95, 0.90), vec3(1.0, 0.84, 0.60), s) * (exp(-bo / 0.022) * 0.85 + exp(-bo / 0.14) * 0.16);
          float ca = ss(0.0, max(0.02, 1.6 * px), bo) * (0.10 + 0.45 * fr + 0.03 * fv + 0.10 * s) * ss(0.0, 0.10, s); c *= 0.9;
          if (tp < me) { fuera += T * c * ss(0.0, max(0.02, 1.6 * px), bo); T *= 1.0 - ca; } else { tras += Tt * c * ss(0.0, max(0.02, 1.6 * px), bo); Tt *= 1.0 - ca; } }
        // It holds air, and from afar it shows: a blue edge, as a world has.
        if (!toca) { fuera += T * (tras + vec3(0.26, 0.55, 1.0) * (exp(-da / 0.05) * 0.34 + exp(-da / 0.22) * 0.07)); T *= Tt; continue; }
        if (i == 0) { th = t; su = h; break; }
        vec3 x = r + rd * t; float an = atan(x.y, x.x) + gs + vira(x), rr = length(x.xy), px = uPix * t, va = vano(franja(an), fract(an / (TAU / 6.0)), x.z), mu = max(dot(h.xyz, -rd), 0.0); ch = true; cn = h.xyz; cu2 = vec2(an * max(rr, 0.3), x.z + sign(x.z) * (1.0 - rr)); cp = px; ck = float(i) * 3.0; cx = vec3(rr * cos(an), rr * sin(an), x.z);
        float vi = ss(-0.01, 0.02 + px, va) * step(abs(x.z), LARGO - 0.02); cm2 = 1.0 - vi; ca2 = vi * (mix(vec3(0.42, 0.62, 0.74), vec3(0.26, 0.38, 0.17), ss(0.35, 0.6, n3(vec3(an * 2.0, x.z * 1.6, float(i))))) * 0.40 + vec3(1.0, 0.9, 0.7) * pw(max(dot(reflect(rd, h.xyz), SOLC), 0.0), 40.0) * 0.5) + vec3(0.26, 0.55, 1.0) * pow(1.0 - mu, 3.0) * 0.30; break; }
      if (th > 1e8 && !ch) { sale = vec4(fuera, 1.0 - T); return; }
      if (!ch) {
      p = ro + rd * th; float px = uPix * th, r = length(p.xy), an = atan(p.y, p.x) + gi + vira(p), mu = max(dot(su.xyz, -rd), 0.0), aro = r - BOCA; vec3 aire = vec3(0.26, 0.55, 1.0) * pow(1.0 - mu, 3.0) * 0.34; vec2 f = franja(an); float x = fract(an / (TAU / 6.0)), va = vano(f, x, p.z);
      if (abs(p.z) < LARGO - 0.004) {
        // Hull, with the light of its mouth on it; or glass.
        if (va < 0.0) { ch = true; cn = nrm(su.xyz + 0.5 * vec3(p.xy, 0.0) * ss(-0.03, 0.0, va)); cu2 = vec2(an * max(r, 0.3), p.z + sign(p.z) * (1.0 - r)); cp = px; ck = 1.0; cx = vec3(r * cos(an), r * sin(an), p.z); ca2 = aire + mix(vec3(1.0, 0.86, 0.66), vec3(0.42, 1.0, 0.84), 0.45) * ss(1.6, 2.4, abs(p.z)) * (exp(-max(aro, 0.0) / 0.012) * 1.3 + exp(-max(aro, 0.0) / 0.10) * 0.16) + vec3(0.55, 0.85, 1.0) * exp(va / 0.012) * 0.16; }
        else { vec2 l = abs(fract(vec2(x * 9.0 + p.z * 2.0, x * 9.0 - p.z * 2.0)) - 0.5); float w = px * 11.0, ba = ss(0.5 - 0.018 - w, 0.5 - 0.006, max(l.x, l.y)) * mix(0.7, 0.0, ss(0.02, 0.22, w)), fr = 0.04 + 0.7 * pow(1.0 - mu, 4.0); fuera += T * (vec3(0.05, 0.055, 0.06) * ba + vec3(1.0, 0.92, 0.80) * (pw(max(dot(reflect(rd, su.xyz), SOLC), 0.0), 60.0) * 0.45) + aire); T *= (1.0 - 0.55 * ba) * (1.0 - fr); } } }
      if (ch) { vec3 c = ca2; if (cm2 > 0.0) c += casco(cn, cu2, cx, rd, cp, ck) * cm2; sale = vec4(fuera + T * c, 1.0); return; }
      lejos = th; ro = p + rd * 0.002;
    } float Ac = max(dot(rd.xy, rd.xy), 1e-6), Bc = dot(ro.xy, rd.xy), Cc = dot(ro.xy, ro.xy);
    // Through the air, in long steps, and over the ground in short ones.
    float t = 0.0; bool tapa = false; vec3 p = ro;
    vec3 calima = mix(mix(vec3(0.42, 0.62, 0.86), vec3(0.62, 0.27, 0.17), ss(0.25, 0.60, noche)), vec3(0.012, 0.018, 0.045), ss(0.55, 0.95, noche)) * mix(0.62, 1.0, 1.0 - noche);
    vec4 su = vec4(0.0); for (int i = 0; i < hasta(44); i++) { p = ro + rd * t; su = semi(p); if (abs(p.z) > LARGO && p.z * rd.z > 0.0) { tapa = true; break; } float d = -su.w; if (lejos > 0.0 && t < 0.35) { t += max(d * 0.9, 0.05); continue; } if (d > 0.20) t += min((d - 0.15) * 0.95, 1.2); else if (length(p.xy) < BOCA) t += min(max(LARGO + 0.02 - abs(p.z), 0.02), BOCA + 0.02 - length(p.xy)); else { d -= alto(atan(p.y, p.x) + gi + vira(p), p.z); if (d < 0.0008 + uPix * t * 0.4) break; t += max(d * 0.62, 0.0008); } }
    float dis = t;
    vec2 vu = vec2(0.0); float vD = 0.0, vk = 0.0, vp = 0.0, vg = 0.0;
    if (tapa) {
      // The mouth: beyond it, the stars.
      float k = (1.0 - exp(-dis * 0.05)) * mix(0.8, 0.25, noche); sale = vec4(fuera + T * calima * k, 1.0 - T * (1.0 - k)); return;
    } else {
      float th = atan(p.y, p.x) + gi + vira(p), rr = length(p.xy); vec2 f = franja(th); vec2 u = vec2(fract(th / (TAU / 6.0)), p.z); vec3 suelo = vec3(cos(th) * rr, sin(th) * rr, p.z), arr = -su.xyz; float va = vano(f, u.x, p.z), fin = ss(1.7, 2.45, abs(p.z));
      if (va > 0.0) {
        // A window. By day, the Sun in its mirror; by night, the stars going by.
        vec2 ma = abs(fract(vec2(u.x * 9.0 + p.z * 2.0, u.x * 9.0 - p.z * 2.0)) - 0.5); float wm = uPix * (dis + lejos) * 11.0, ar = ss(0.5 - 0.016 - wm, 0.5 - 0.005, max(ma.x, ma.y)) * mix(0.20, 0.0, ss(0.02, 0.25, wm)), gr = ss(0.02, 0.0, va) * 0.7;
        vec3 sd = rd; sd.xy *= rot(gi); float es = astros(sd, 70.0, 0.0, uPix) + 0.6 * astros(sd, 130.0, 5.0, uPix);
        // (The Sun is seen along the middle of each window, towards the far end.)
        float me = exp(-pow((u.x - 0.5) * 3.2, 2.0)) * exp(-pow((p.z - ro.z - 1.5) * 0.75, 2.0));
        vec3 cie = mix(vec3(0.62, 0.80, 1.0), vec3(1.0, 0.60, 0.30), ss(0.15, 0.6, noche)) * (0.62 + 0.4 * me) + mix(vec3(1.0, 0.94, 0.82), vec3(1.0, 0.50, 0.20), ss(0.1, 0.6, noche)) * me * me * 2.6;
        col = cie * ss(1.0, 0.45, noche) * 0.76 + vec3(0.85, 0.92, 1.0) * es * ss(0.45, 1.0, noche) * 1.6 + vec3(0.002, 0.003, 0.007); col *= 1.0 - 0.80 * max(ar, gr);
      } else {
        vec2 e = vec2(0.006, 0.0); float h0 = 0.0, hx = 0.0, hz = 0.0; for (int i = 0; i < hasta(3); i++) { float x = alto(th + (i == 1 ? e.x : 0.0), p.z + (i == 2 ? e.x : 0.0)); if (i == 0) h0 = x; else if (i == 1) hx = x; else hz = x; }
        vec3 tg = nrm(vec3(-p.y, p.x, 0.0)), n = nrm(arr - tg * (hx - h0) / e.x - nrm(cross(arr, tg)) * sign(dot(cross(arr, tg), vec3(0.0, 0.0, 1.0))) * (hz - h0) / e.x * (1.0 - 0.7 * fin));
        float dr0 = rio(u, f.x), ag = ss(0.030, 0.022, dr0 - 0.020 * sin(p.z * 1.3)), fl = fbm(suelo * 9.0 + 2.0), fi = n3(suelo * 60.0), mon = ss(0.018, 0.075, h0);
        // Fields in their squares, woods, bare rock on top.
        vec2 ce = floor(vec2(u.x * 30.0, p.z * 28.0)); float cm = hv(vec3(ce, f.x)), cam = ss(0.42, 0.58, n3(suelo * 4.0 + 7.0)) * (1.0 - mon);
        vec3 ver = mix(vec3(0.022, 0.085, 0.016), vec3(0.10, 0.19, 0.034), fl), par = mix(mix(vec3(0.16, 0.22, 0.05), vec3(0.42, 0.33, 0.10), cm), vec3(0.09, 0.17, 0.05), step(0.6, cm));
        vec3 alb = mix(ver * (0.6 + 0.8 * fi), par * (0.8 + 0.3 * fi), cam); alb = mix(alb, vec3(0.30, 0.28, 0.25) * (0.6 + 0.8 * fl), ss(0.045, 0.095, h0)); alb = mix(alb, vec3(0.80, 0.84, 0.90), ss(0.085, 0.125, h0 + 0.03 * fl)); { float te = fract(rr * 9.0); alb = mix(alb, mix(ver * 1.1, vec3(0.30, 0.27, 0.23) * (0.5 + 0.9 * fl), ss(0.46, 0.72, fbm(suelo * 3.0) + 0.14 * (1.0 - rr))) * (0.92 + 0.12 * ss(0.0, 0.25, te) - 0.10 * ss(0.90, 1.0, te)), fin); } if (z.x > 0.5) alb = mix(alb, alb.grb * vec3(0.9, 0.8, 1.2), 0.5);
        // Light from the windows on the other side: one straight across, two aslant.
        vec3 Ls = nrm(arr + vec3(0.0, 0.0, 0.50)); float luz = 0.25 + 0.95 * max(dot(n, Ls), 0.0); vec3 cs = mix(vec3(1.0, 0.95, 0.86), vec3(1.0, 0.50, 0.22), ss(0.1, 0.6, noche)) * ss(0.92, 0.30, noche);
        col = alb * (luz * cs * 1.45 + calima * 0.16);
        // Water: it gives the windows back.
        vec3 rf = reflect(rd, nrm(arr + 0.05 * vec3(n3(suelo * 70.0 + uT * 0.5) - 0.5, n3(suelo * 70.0 + 9.0 - uT * 0.4) - 0.5, 0.0))); float fr = 0.06 + 0.94 * pow(1.0 - max(dot(-rd, arr), 0.0), 4.0), esp = pw(max(dot(rf, Ls), 0.0), 30.0);
        col = mix(col, vec3(0.008, 0.045, 0.060) * (0.25 + dia) + calima * fr * 0.9 + cs * esp * 1.6, ag);
        // Where people live: by the water, in clusters, with a light in every house.
        float pu = ss(0.40, 0.70, 0.45 * n3(suelo * 3.0 + 20.0) + 0.55 * n3(suelo * 15.0 + 8.0)) * max(ss(0.52, 0.02, dr0), 0.8 * fin) * (1.0 - ag) * (1.0 - mon); vec2 cu = vec2(u.x * 150.0, p.z * 143.0), ci = floor(cu); float ch = hv(vec3(ci, f.x + 11.0)), cd = max(abs(fract(cu.x) - 0.5), abs(fract(cu.y) - 0.5)), px = uPix * (dis + lejos) * 143.0;
        float cas = step(0.50, ch) * ss(0.34 + px, 0.30 - px, cd); cas = mix(cas, 0.28, ss(0.35, 1.2, px)); col = mix(col, mix(vec3(0.72, 0.66, 0.58), vec3(0.58, 0.20, 0.11), step(0.72, ch)) * (cs * 0.85 + 0.04), pu * cas);
        float cal = max(ss(0.10, 0.02, abs(fract(cu.x / 6.0) - 0.5)), ss(0.10, 0.02, abs(fract(cu.y / 6.0) - 0.5)));
        float gen = max(ss(0.30, 0.72, 0.55 * n3(suelo * 3.0 + 20.0) + 0.45 * n3(suelo * 11.0 + 8.0)) * ss(0.55, 0.05, dr0), 0.07) * (1.0 - ag) * (1.0 - 0.85 * mon); gen = mix(gen, (0.22 + 0.78 * ss(0.30, 0.70, fbm(suelo * 2.4 + 4.0))) * ss(0.98, 0.70, rr), fin); vu = vec2(u.x * 1.047 * mix(1.0, rr, fin), p.z + sign(p.z) * (1.0 - rr) * fin); vD = gen; vk = f.x; vp = uPix * (dis + lejos); vg = ss(0.40, 0.85, noche) * 1.7;
        // By night the water holds the stars of the window across from it.
        col += vec3(0.72, 0.84, 1.0) * ag * (astros(rf, 34.0, 3.0, uPix * 2.0) * 1.2 + 0.010) * ss(0.45, 0.95, noche);
        float aro = max(rr - BOCA, 0.0); col = mix(col, vec3(0.05, 0.055, 0.06), ss(0.030, 0.022, aro) * fin); col += mix(vec3(1.0, 0.86, 0.66), vec3(0.42, 1.0, 0.84), 0.45) * (exp(-aro / 0.010) * 0.9 + exp(-aro / 0.10) * 0.10) * fin;
      }
    }
    if (vg > 0.0) col += ciudad(vu, vD, vk, vp) * vg;
    // The air: far things go into it. And the clouds, half way up.
    float k = 1.0 - exp(-dis * mix(0.115, 0.075, noche)); col = mix(col, calima * mix(0.82, 1.0, noche), k * 0.92);
    for (int s = 0; s < hasta(2); s++) { float rn = s == 0 ? 0.66 : 0.74, Dn = Bc * Bc - Ac * (Cc - rn * rn); if (Dn < 0.0 || q.y < 0.01) continue; float tn = (-Bc + sqrt(Dn)) / Ac; if (tn > dis || tn < 0.02) continue; vec3 c = ro + rd * tn; c.xy *= rot(gi * 0.96); float nu = ss(0.50, 0.76, fbm(vec3(c.xy * 2.4, c.z * 1.5 + uT * 0.01) + float(s) * 9.0)) * q.y * ss(2.2, 1.2, abs(c.z)) * ss(0.05, 0.7, tn);
      vec3 cn = mix(mix(vec3(1.0, 0.99, 0.97), vec3(1.0, 0.60, 0.40), ss(0.1, 0.6, noche)), vec3(0.03, 0.035, 0.06), ss(0.5, 0.95, noche)); col = mix(col, mix(cn * 0.92, calima, 1.0 - exp(-tn * 0.18)), nu * 0.72); }
    { sale = vec4(fuera + T * col, 1.0); return; }
  }
  vec4 interior(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) { vec4 s; mundo(ro, rd, q, z, s); return s; }`,
};
