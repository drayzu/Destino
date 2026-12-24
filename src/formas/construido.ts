/**
 * What has been built so far, seen from anywhere in the solar system: the ring of the Earth, the
 * quarry of the Moon, the turning worlds, the mirrors of Mars, the shade of Venus, what is left of
 * Mercury on its way to the Sun, and the lights of whoever goes from one to another. It is one point
 * in twelve of the swarm, it is in no form, and once lit it never goes out: looking back, the way we
 * came is there. (Its places, and how far each work has got: src/mundo.ts.)
 *
 * uAs: 0 Sun, 1 Mercury, 2 Venus, 3 Earth, 4 Moon, 5 Mars, 6 Jupiter, 7 Saturn, 8 the turning worlds.
 * uHe: 0 ring, 1 quarry, 2 turning worlds, 3 mirrors, 4 shade, 5 Mercury, 6 wall, 7 routes.
 */
export const CONSTRUIDO = /* glsl */ `
  uniform vec4 uAs[9]; uniform mat3 uMT, uMC, uMM, uMV, uMR; uniform float uHe[8]; uniform vec3 uVia; uniform float uViaY, uViaL;
  /** Dust that goes by while we travel: short straight dashes along the way, always the same few round us. */
  float visto(vec3 p);
  void camino(vec4 h, uint n, out vec3 p, out vec3 c, out float s, out float a) {
    uint k = uint(int(h1(n * 17u) * 700.0)) * 3u; vec3 o = h3(k + 5u) - 0.5, e1 = normalize(cross(uVia, abs(uVia.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))), e2 = cross(uVia, e1); float B = 9.0, z = mod(o.z * B - uViaY * (3.0 + 2.0 * h1(k + 9u)), B) - 0.5 * B; vec2 q = (o.xy) * 9.0; q += normalize(q + 1e-4) * 0.9;
    p = uCam + e1 * q.x + e2 * q.y + uVia * (z + (h1(n * 23u) - 0.5) * (0.13 + 1.2 * uViaL * uViaL)); float L = length(p - uCam); c = mix(vec3(0.62, 0.78, 1.0), vec3(1.0, 0.84, 0.66), h1(k + 13u)) * (0.22 + 1.1 * pow(h1(k + 17u), 3.0)); s = 0.0015; a = (0.16 + 0.7 * uViaL) * ss(0.0, 0.2, uViaL) * ss(0.8, 2.2, L) * ss(4.5, 2.6, abs(z)); if (a > 0.0) a *= visto(uCam + (p - uCam) * 1e5); }
  /** 0 behind any of the worlds. */
  float visto(vec3 p) { vec3 v = p - uCam; float L = length(v); v /= max(L, 1e-6); float k = 1.0; for (int i = 0; i < 8; i++) { vec3 o = uCam - uAs[i].xyz; float R = uAs[i].w, t = -dot(o, v); if (t < 0.0 || t > L) continue; vec3 c = o + v * t; if (dot(c, c) < R * R) k = 0.0; }
    // (And the turning world: a seed. From inside it, nothing of this is seen.)
    vec3 a = (uCam - uAs[8].xyz) * uMC / uAs[8].w, d = v * uMC; a.z /= 2.7; d.z /= 2.7; float A = dot(d, d), B = dot(a, d), D = B * B - A * (dot(a, a) - 1.0); if (D > 0.0) { D = sqrt(D); float t0 = max((-B - D) / A, 0.0), t1 = (-B + D) / A; bool boca = t0 <= 0.0 && length((a + d * ((sign(d.z) - a.z) / d.z)).xy) < 0.26; if (t0 < t1 && !boca && t0 * uAs[8].w < L) k = 0.0; }
    return k; }
  void construido(vec4 h, uint n, out vec3 p, out vec3 c, out float s, out float a) {
    float e = h1(n * 11u + 3u), az = h1(n * 13u + 5u); p = vec3(0.0); c = vec3(0.0); s = 0.0; a = 0.0; float cerca = 1.0;
    vec3 T = uAs[3].xyz; float RT = uAs[3].w;
    if (e < 0.16) { // The ring of the Earth.
      float N = 420.0, th = (floor(h.x * N) + 0.5 + (h.y - 0.5) * (az > 0.6 ? 0.7 : 1.0)) / N; if (th > uHe[0]) return; float an = th * TAU - 0.45; vec3 d = vec3(cos(an) * (1.34 + (h.z - 0.5) * 0.034), (h.w - 0.5) * 0.028, sin(an) * (1.34 + (h.z - 0.5) * 0.034)); d.xy *= rot(-0.30); p = T + uMT * d * RT; c = mix(vec3(0.62, 0.80, 1.0), az > 0.80 ? vec3(1.0, 0.72, 0.40) : TU, 0.55) * 0.9; a = 0.55; c *= mix(0.45, 1.0, ss(60.0, 12.0, length(uCam - T) / RT)); cerca = ss(2.4, 5.5, length(uCam - T) / RT); }
    else if (e < 0.26) { // From the Moon to where the worlds are made: its rock.
      // (Loose loads, wide apart: never a string of them.)
      uint k = uint(int(h1(n * 17u) * 46.0)) * 5u; float t = fract(h1(k + 1u) + uT * 0.012 * (0.6 + 0.8 * h1(k + 2u))); vec3 A = uAs[4].xyz + uMM * vec3(-0.10, 1.03, -0.50) * uAs[4].w, B = uAs[8].xyz + uMC * vec3(-0.6, 0.8, 5.0) * uAs[8].w; p = mix(A, B, t) + (h3(k + 3u) - 0.5) * RT * 5.0 * sin(PI * t) + (h3(n * 3u) - 0.5) * RT * 0.012; c = mix(vec3(0.90, 0.92, 1.0), TU, step(0.8, az)) * 0.30; a = 0.40 * step(t, uHe[1] * 1.1) * step(0.72, h1(n * 19u)); cerca = 1.0; }
    else if (e < 0.38) { // The turning worlds: a fleet of them.
      float k = floor(h1(n * 17u) * 13.0); uint uk = uint(int(k)); if (h1(uk * 7u + 2u) > uHe[2]) return; vec3 o = (h3(uk * 5u + 1u) - 0.5) * vec3(60.0, 30.0, 46.0); o += sign(o) * vec3(8.0, 5.0, 4.0); float th = h.x * TAU, z = (h.y * 2.0 - 1.0) * 2.7, f = floor((th + 0.24 * z) / (TAU / 6.0)); vec3 d = vec3(cos(th + uT * 0.05), sin(th + uT * 0.05), 0.0) * pow(max(1.0 - pow(abs(z) / 2.73, 2.6), 0.0), 0.385); p = uAs[8].xyz + uMC * (o + d + vec3(0.0, 0.0, z)) * uAs[8].w; bool ven = mod(f, 2.0) > 0.5; c = ven ? vec3(1.0, 0.86, 0.62) * 0.7 : vec3(0.5, 0.6, 0.8) * (0.1 + 0.5 * max(dot(d, nrm(vec3(0.35, 0.45, 0.82))), 0.0)); s = 0.012 * uAs[8].w; float Lc = length(uAs[8].xyz - uCam) / uAs[8].w; a = 0.5 * ss(50.0, 110.0, Lc) * mix(1.0, 0.25, ss(150.0, 700.0, Lc)); cerca = 1.0; }
    else if (e < 0.48) { // The mirrors of Mars.
      uint uk = uint(int(h1(n * 17u) * 70.0)); vec3 o = vec3(1.0, -1.25, 1.25) + (h3(uk * 5u) - 0.5) * vec3(2.6, 0.9, 1.9); p = uAs[5].xyz + uMR * (o + (h3(n * 3u) - 0.5) * 0.05) * uAs[5].w; c = vec3(1.0, 0.88, 0.68) * (0.5 + 1.2 * pow(0.5 + 0.5 * sin(uT * 0.7 + float(uk)), 12.0)); a = 0.6 * step(h1(uk + 31u), uHe[3]); cerca = ss(3.0, 7.0, length(uCam - uAs[5].xyz) / uAs[5].w); }
    else if (e < 0.55) { // The shade of Venus, edge of light.
      float r = az < 0.6 ? 1.0 : sqrt(h.z), th = h.y * TAU; vec3 S = nrm(vec3(0.80, 0.40, 0.10)), a1 = nrm(cross(S, vec3(0.0, 1.0, 0.0))), a2 = cross(S, a1); p = uAs[2].xyz + uMV * (S * 5.0 + a1 * (4.4 - 4.4 * uHe[4]) + (a1 * cos(th) + a2 * sin(th)) * r * 1.35) * uAs[2].w; c = vec3(1.0, 0.76, 0.46) * (r > 0.999 ? 0.8 : 0.10); a = 0.6 * ss(0.0, 0.3, uHe[4]); cerca = ss(3.5, 9.0, length(uCam - uAs[2].xyz) / uAs[2].w); }
    else if (e < 0.63) { // Mercury, on its way.
      float t = sqrt(fract(h.x + uT * 0.008 * (0.7 + 0.6 * az))); vec3 A = uAs[1].xyz, B = uAs[0].xyz, d = nrm(cross(B - A, vec3(0.0, 1.0, 0.0))); float an = h.y * TAU, r = uAs[1].w * 0.8 + uAs[0].w * 2.6 * t; p = mix(A, B + (A - B) * 0.10, t) + (d * cos(an) + vec3(0.0, 0.35, 0.0) * sin(an)) * r * sqrt(h.z); c = mix(vec3(1.0, 0.70, 0.42), TU, step(0.86, az)) * 0.24; a = 0.35 * uHe[5] * (1.0 - 0.8 * uHe[6]); cerca = ss(6.0, 14.0, length(uCam - A) / uAs[1].w); }
    else { // The routes: from world to world, round the Sun.
      const int NR = 9; ivec2 R[NR] = ivec2[NR](ivec2(3, 8), ivec2(3, 5), ivec2(3, 2), ivec2(3, 5), ivec2(2, 1), ivec2(3, 1), ivec2(5, 6), ivec2(3, 6), ivec2(6, 7)); int k = int(h1(n * 17u) * float(NR)); float hay = ss(float(k) / float(NR) * 0.86, float(k) / float(NR) * 0.86 + 0.14, uHe[7]); if (hay <= 0.0) return;
      vec3 A = uAs[R[k].x].xyz - uAs[0].xyz, B = uAs[R[k].y].xyz - uAs[0].xyz; float ga = atan(A.z, A.x), gb = atan(B.z, B.x), dg = mod(gb - ga + PI, TAU) - PI, ra = length(A), rb = length(B); bool ida = h.y < 0.5; // (Each ship keeps its own way, well apart from the others: a scatter of lights, never a string.)
      uint i = uint(int(h.x * 26.0)) * 7u + uint(k) * 1013u + (ida ? 0u : 501u); float t = fract(h1(i + 1u) + uT * 0.0025 * (0.6 + 0.8 * h1(i + 2u)) * (ida ? 1.0 : -1.0)), an = sin(PI * t); if (h1(n * 19u) < 0.90) return;
      float g = ga + dg * t + (h1(i + 3u) - 0.5) * 0.10 * an, r = mix(ra, rb, ss(0.0, 1.0, t)) * (1.0 + 0.34 * (h1(i + 4u) - 0.5) * an); p = uAs[0].xyz + vec3(cos(g) * r, mix(A.y, B.y, t) + 0.16 * r * an * (h1(i + 5u) - 0.5), sin(g) * r); c = mix(vec3(0.80, 1.0, 0.95), k % 3 == 1 ? vec3(1.0, 0.74, 0.44) : TU, h1(i + 6u)) * 0.42 * (0.4 + 0.9 * h1(i + 6u)); a = 0.5 * step(t, hay); cerca = ss(0.5, 3.0, length(p - uCam) / RT); }
    // A light is a light at any distance.
    s = max(s, 0.0010 * length(p - uCam)); a *= cerca; if (a > 0.0) a *= visto(p); }
`;
