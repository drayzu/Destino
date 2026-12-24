import type { Forma } from '../motor/enjambre';
import { NCIU, SOMAS } from './comun';

/** Destino's forms: light that builds. (How one is written: src/motor/enjambre.ts.) */
const F = (nombre: string, cuerpo: string, antes = ''): Forma => ({ nombre, glsl: `${antes}\n  void ${nombre}(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out float s, out float a) {\n${cuerpo}\n  }` });

/** Almost nothing: dust that turns round the middle. q.x how much. */
export const motas = F('motas', /* glsl */ `
    float r = 0.20 + 3.4 * h.y; p = esf(vec2(h.x, h.z)) * r; p.xz *= rot(uT * 0.05 / (0.3 + r)); p += flujo(p * 0.7 + uT * 0.05) * 0.12;
    float l = 1.0 / (0.30 + r * r * 2.2); c = mix(TU, vec3(0.72, 0.80, 1.0), ss(0.3, 2.2, r)) * (0.05 + 0.16 * l) * (0.6 + 0.4 * sin(uT * (0.5 + h.w) + h.x * 60.0)); s = 0.0042 + 0.006 * h.w * h.w; a = h1(uint(id) + 5u) < 0.012 ? 0.8 * q.x : 0.0;`);

/** Neurons, a whole forest of them. The first ${SOMAS} are near you (uSoma). q.x how alive they are,
 * q.y how far from the middle life still reaches, q.z whose they are (0 yours, 1 someone else's), q.w the sparks that run. */
export const neuronas = F('neuronas', /* glsl */ `
    uint n = uint(id); bool cerca = h1(n * 3u + 1u) < 0.66; int k = int(h1(n * 5u + 2u) * ${SOMAS}.0); uint m = uint(k); vec3 o; float lit = 0.0, tam = 1.0;
    if (cerca) { o = uSoma[k].xyz; lit = uSoma[k].w; } else { m = 100u + uint(h1(n * 7u + 3u) * 260.0); vec3 u = h3(m * 3u) - 0.5; o = u * vec3(17.0, 10.0, 11.0) - vec3(0.0, 0.0, 3.6); if (o.z > -1.4 && length(o.xy) < 3.6) o.z = -1.4 - 6.0 * abs(u.z); tam = 1.0 + 0.6 * u.x; }
    float e = h.w, br = 0.0, g = 0.0; vec3 d; float az = h1(m + 11u);
    if (e < 0.10) { vec3 v = bola(h.xyz); p = o + v * (0.060 + 0.028 * az) * vec3(1.0, 1.25, 1.0) * tam; br = 0.9 + 0.7 * (1.0 - length(v)); s = 0.0052; }
    else if (e < 0.80) {
      // Its branches: each one splits, and splits again, straight and thinner.
      int ra = int(h.x * 7.0), niv = int(pow(h.y, 0.70) * 5.0); d = esf(h2(m * 31u + uint(ra) * 7u)); vec3 x = o + d * 0.05 * tam; uint cam = uint(id / 3) * 2654435761u; float L = 0.40 * tam * (0.7 + 0.6 * az); uint cod = 1u; float t = h.z;
      for (int i = 0; i <= niv; i++) { if (i > 0) { cod = cod * 2u + ((cam >> uint(i + 9)) & 1u); d = nrm(d + 0.62 * (h3(m * 131u + uint(ra) * 17u + cod * 97u) * 2.0 - 1.0)); L *= 0.80; } if (i == niv) { x += d * L * t; break; } x += d * L; }
      g = (float(niv) + t) / 5.0; float gr = 0.0065 * pow(0.62, float(niv)) * tam; p = x + (h3(n * 11u) - 0.5) * gr * 2.0 + 0.006 * flujo(x * 9.0); br = 0.42 * pow(0.72, float(niv)) + 0.05; s = 0.0028 + 0.0016 * (1.0 - g);
    } else {
      // The thread to another one.
      vec3 z; if (cerca) z = uSoma[(k * 7 + 5) % ${SOMAS}].xyz; else z = o + (h3(m * 13u + 5u) - 0.5) * vec3(7.0, 5.0, 5.0); float t = h.x; vec3 me = mix(o, z, 0.5) + (h3(m * 17u) - 0.5) * 0.7; p = mix(mix(o, me, t), mix(me, z, t), t) + (h3(n * 11u) - 0.5) * 0.004; br = 0.09; g = t; s = 0.0024;
    }
    float chi = pow(0.5 + 0.5 * cos(TAU * (g * (e < 0.80 ? 0.8 : 2.0) - uT * 0.32 - az * 7.0)), 40.0) * step(0.10, e) * q.w * step(0.45, h1(m + 3u + uint(int(uT * 0.32 + az * 7.0))));
    vec3 base = mix(mix(vec3(0.62, 0.16, 0.42), vec3(1.0, 0.46, 0.24), az), mix(vec3(0.10, 0.34, 0.95), vec3(0.62, 0.20, 1.0), az), q.z);
    float r = length(p - vec3(0.0, 0.0, -0.5)), vive = q.x * ss(q.y, q.y - 1.6, r + 0.6 * az);
    c = (base * br * vive + base * chi * 1.5 * vive) * (1.0 - lit) + vec3(0.14, 1.0, 0.70) * lit * (br * 1.15 + chi * 1.6) + vec3(0.5) * lit * pow(br, 3.0) * 0.5; a = 0.75 * ss(0.15, 1.1, length(p - Cam));`);

/** Our voice: rings of it that leave, among the nearest stars. q.x how far it has gone, q.y how many of the stars are seen, q.z its strength. */
export const radio = F('radio', /* glsl */ `
    uint n = uint(id);
    if (h.w < 0.70) {
      float k = floor(h1(n * 3u) * 16.0), r = q.x - k * 0.30 - 0.03 * h.z; vec3 u = esf(h.xy); p = u * r; float mu = abs(dot(u, nrm(Cam - p))), mod2 = 0.4 + 0.6 * pow(0.5 + 0.5 * sin(k * 2.1 + h1(uint(int(k)) + 3u) * 6.0), 1.5), li = pow(1.0 - mu, 3.2);
      c = TU * (0.045 + 2.6 * li) * mod2 * exp(-k * 0.13) * q.z; s = 0.0052 * (0.6 + 0.10 * abs(r)); a = r > 0.05 ? 0.55 : 0.0;
    } else {
      vec3 u = h3(n * 5u + 1u) - 0.5; p = u * vec3(34.0, 20.0, 34.0); float m = pow(h.z, 26.0), r = length(p), pasa = exp(-pow((r - q.x) * 1.8, 2.0)); c = mix(vec3(1.0, 0.74, 0.50), vec3(0.62, 0.78, 1.0), h.y) * (0.03 + 4.0 * m) + TU * pasa * (0.3 + 3.0 * m); s = 0.007 + 0.034 * m; a = 0.8 * step(h1(n * 17u), 0.24) * q.y * ss(0.3, 1.5, length(p - Cam));
    }`);

/** Our galaxy, star by star (radius about 3). q.x how far we have filled it, q.y how much of its light has been put to use (it dims to embers),
 * q.z how strong, q.w how torn our edge is. */
export const galaxia = F('galaxia', /* glsl */ `
    uint n = uint(id); float e = h1(n * 3u + 7u), r = -log(1.0 - h.x * 0.985) * 0.82, th = h.y * TAU; vec3 col; float bri;
    if (e < 0.16) { vec3 u = bola(vec3(h.x, h.y, h.z)); p = u * vec3(1.0, 0.62, 1.0) * 0.62 * pow(h.w, 1.3); r = length(p.xz); col = mix(vec3(1.0, 0.60, 0.30), vec3(1.0, 0.86, 0.62), h.w); bri = 0.05 + 0.06 * h.w; }
    else if (e < 0.19) { p = esf(h.xy) * (0.5 + 3.2 * h.z * h.z); r = length(p.xz); col = vec3(1.0, 0.78, 0.56); bri = 0.20; }
    else {
      // Pulled into the arms: a few tries, the best one stays.
      float me = -1.0; for (int i = 0; i < 4; i++) { float t2 = h1(n * 9u + uint(i) * 77u) * TAU, w = brazo(r, t2) + 0.20 * h1(n * 13u + uint(i)); if (w > me) { me = w; th = t2; } }
      float br = brazo(r, th); p = vec3(cos(th) * r, 0.0, sin(th) * r); p.y = (h.z - 0.5) * (h.w - 0.5) * 0.30 * (0.6 + 0.4 * r) * (1.6 - br); p += (h3(n * 17u) - 0.5) * 0.05;
      float jov = step(h1(n * 19u), br * 0.7); col = mix(mix(vec3(1.0, 0.70, 0.42), vec3(1.0, 0.88, 0.72), h.z), vec3(0.50, 0.66, 1.0), jov); bri = (0.13 + 0.62 * br) * exp(-r * 0.16) * ss(0.0, 1.15, r);
    }
    float m = pow(h1(n * 23u), 22.0); bri *= 0.55 + 7.0 * m; s = 0.0030 + 0.0050 * m; c = col * bri;
    vec3 yo = vec3(1.62, 0.0, 0.62); float d = length(p - yo) + q.w * 0.9 * (n3(p * 2.2 + 3.0) - 0.5), fr = exp(-pow((d - q.x + 0.06) * 9.0, 2.0)) * step(0.001, q.x), ll = ss(q.x, q.x - 0.30, d);
    // Ours: every star we reach lights up, and there are threads between them.
    if (q.x > 0.001) {
      if (h1(n * 29u) < 0.34) { vec3 g = floor((yo + bola(h3(n * 31u)) * min(q.x, 4.8) - vec3(0.0, 0.0, 0.0)) / 0.21 + 0.5); g.y = 0.0; int w = int(h1(n * 37u) * 4.0); vec3 v = w == 0 ? vec3(1, 0, 0) : w == 1 ? vec3(0, 0, 1) : w == 2 ? vec3(1, 0, 1) : vec3(1, 0, -1), A = (g + (vec3(hv(g + 3.0), hv(g + 5.0), hv(g + 7.0)) - 0.5) * vec3(0.95, 0.5, 0.95)) * 0.21, B = (g + v + (vec3(hv(g + v + 3.0), hv(g + v + 5.0), hv(g + v + 7.0)) - 0.5) * vec3(0.95, 0.5, 0.95)) * 0.21; float k = h.x; vec3 z = mix(A, B, k); float dz = length(z - yo), rz2 = length(z.xz);
        if (dz < q.x && rz2 < 3.1) { p = z + (h3(n * 41u) - 0.5) * 0.0030; float co = pow(0.5 + 0.5 * cos(TAU * (k - uT * 0.25 - hv(g))), 24.0), en = pow(abs(k - 0.5) * 2.0, 30.0); c = mix(TU, vec3(0.8, 1.0, 0.95), en) * (0.10 + 1.3 * co + 2.4 * en) * exp(-rz2 * 0.12) * 0.62; s = 0.0030 + 0.004 * en; ll = 0.0; fr *= 0.3; } }
      c = mix(c, vec3(dot(c, vec3(0.45))) * vec3(0.24, 1.0, 0.74) * 1.5, ll * 0.9) + TU * fr * 0.9;
    }
    c = mix(c, mix(vec3(1.0, 0.14, 0.04), vec3(1.0, 0.34, 0.10), h.z) * bri * 0.42, q.y); a = 0.62 * q.z * ss(0.0, 0.16, length(p - Cam));`);

/** Every star with its worlds. We fly among them. q.x how many are seen, q.y which one stands out (0 none, 1 the yellow one). */
export const mundos = F('mundos', /* glsl */ `
    uint blo = uint(id / 1700), n = uint(id); vec3 D = vec3(7.4, 4.6, 7.4), NN = vec3(7.0, 5.0, 9.0), u = floor(h3(blo * 3u + 5u) * NN), c0 = Cam / D - vec3(0.0, 0.0, 3.0); /* (Each keeps its place, and only when it is far behind goes to stand far ahead: nobody changes star in sight.) */ vec3 cel = u + NN * floor((c0 - u) / NN + 0.5), orl = abs(cel - c0) / (NN * 0.5); float az = hv(cel + 3.0), az2 = hv(cel + 9.0); vec3 o = (cel + (vec3(hv(cel + 1.0), hv(cel + 2.0), hv(cel + 4.0)) - 0.5) * 0.72) * D; float d = length(o - Cam);
    vec3 est = az < 0.45 ? vec3(1.0, 0.40, 0.18) : az < 0.70 ? vec3(1.0, 0.66, 0.34) : az < 0.88 ? vec3(1.0, 0.90, 0.74) : vec3(0.56, 0.72, 1.0); vec3 ej = nrm(vec3(az - 0.5, 1.1, az2 - 0.5)), e1 = nrm(cross(ej, vec3(0.2, 0.1, 1.0))), e2 = cross(ej, e1); float nn = 2.0 + floor(az2 * 4.0), k = floor(h.x * nn), r = 0.42 + 0.36 * k + 0.24 * hv(cel + 20.0 + k), fa = uT * 0.35 / pow(r, 1.5) + k * 2.4 + az * 30.0;
    if (h.w < 0.16) { vec3 v = bola(h3(n * 3u)); p = o + v * 0.085 * (0.7 + 0.6 * az2); c = est * (1.6 + 1.2 * h.y); s = 0.010; a = 0.8; }
    else if (h.w < 0.66) { float th = h.y * TAU; p = o + (e1 * cos(th) + e2 * sin(th)) * r + (h3(n * 7u) - 0.5) * 0.004; float de = fract((fa - th) / TAU); c = mix(est, vec3(0.7, 0.8, 1.0), 0.4) * (0.035 + 0.55 * pow(1.0 - de, 7.0)); s = 0.0042; a = 0.6; }
    else { // A world, lit on the side of its star. One in five has water.
      vec3 q0 = o + (e1 * cos(fa) + e2 * sin(fa)) * r, v = esf(h3(n * 3u).xy); float R = 0.034 + 0.12 * pow(hv(cel + 40.0 + k), 2.0), hu = hv(cel + 50.0 + k); p = q0 + v * R; float lu = max(dot(v, nrm(o - q0)), 0.0); vec3 al = hu < 0.24 ? mix(vec3(0.10, 0.40, 1.0), vec3(0.85, 0.95, 1.0), step(0.6, n3(v * 3.0 + hu * 90.0))) : hu < 0.6 ? vec3(0.85, 0.48, 0.28) : mix(vec3(0.95, 0.80, 0.58), vec3(0.72, 0.46, 0.28), step(0.5, fract(v.y * 3.0 + hu * 9.0))); c = al * lu * 1.2 + (hu < 0.24 ? vec3(0.15, 0.5, 1.0) * 0.10 : vec3(0.0)); s = 0.0070 * (0.4 + R * 8.0); a = dot(v, Cam - p) > 0.0 ? 0.85 : 0.0; }
    c *= 1.0 / (1.0 + d * 0.030) * (1.0 + 0.16 * d * step(h.w, 0.16)); s *= 1.0 + 0.055 * d; a *= q.x * ss(0.25, 1.4, length(p - Cam)) * ss(48.0, 30.0, d) * ss(1.0, 0.78, max(orl.x, max(orl.y, orl.z)));
    // (Nothing in front of the world we go to is behind it.)
    { vec3 M = vec3(1.02, -0.10, -11.2) - Cam, v = p - Cam; float L = length(v); v /= L; float t = dot(M, v); if (t > 0.0 && t < L && length(M - v * t) < 0.525) a = 0.0; }`);

/** What hangs over the sea of stars, and the drop. q.x how high the drop is (< 0: it has fallen), q.y how long ago, q.z whose sea. */
export const bruma = F('bruma', /* glsl */ `
    uint n = uint(id);
    if (h.w < 0.22) {
      // One drop, with its stars in it. Then its crown.
      float baja = q.y > 0.0 ? -0.03 - 0.55 * q.y : q.x; vec3 u = bola(h.xyz); float R = 0.17; p = vec3(0.0, baja, 0.0) + u * R * vec3(1.0, 1.0 + 0.22 * ss(0.4, 1.4, q.x) * ss(0.0, 1.0, u.y + 0.5), 1.0); float bo = pow(1.0 - abs(dot(nrm(u), nrm(Cam - p))), 2.5); c = (TU * (0.10 + 1.1 * bo) + vec3(1.0, 0.9, 0.7) * step(0.985, h1(n * 7u)) * 3.0) * ss(-0.22, 0.02, baja); s = 0.0040; a = 0.6;
      if (q.y * 0.36 > h1(n * 5u) * 0.16) { float t = q.y * 0.36 - h1(n * 5u) * 0.16, th = floor(h.y * 26.0) / 26.0 * TAU + 0.05 * h.x, v = 0.55 + 0.35 * h1(uint(int(h.y * 26.0)) + 5u); p = vec3(cos(th) * (0.20 + t * 0.7), v * 1.9 * t - 1.5 * t * t, sin(th) * (0.20 + t * 0.7)); if (h.z < 0.3) p = vec3((h.x - 0.5) * 0.10, 1.15 * t * h.z * 3.0 - 0.75 * t * t, (h.y - 0.5) * 0.10); c = mix(TU, vec3(1.0), 0.3) * 0.30 * exp(-q.y * 0.35); a = p.y > 0.0 && t > 0.0 ? 0.55 : 0.0; s = 0.0044; }
    } else {
      p = vec3((h.x - 0.5) * 30.0, pow(h.y, 2.6) * 4.6 + 0.02, (h.z - 0.72) * 34.0) + vec3(Cam.x, 0.0, Cam.z); p += flujo(p * 0.35 + uT * 0.05) * 0.35; p.y = abs(p.y); float d = length(p - Cam), vi = pow(h1(n * 3u), 5.0);
      c = mix(mix(vec3(0.62, 0.74, 1.0), vec3(1.0, 0.80, 0.60), h1(n * 11u)), mix(vec3(0.10, 0.85, 1.0), vec3(0.75, 0.35, 1.0), h1(n * 11u)), q.z) * (1.1 * vi * vi) * exp(-p.y * 0.55) * (0.6 + 0.4 * sin(uT * (0.5 + h.w * 2.0) + h.x * 90.0)); s = 0.006 + 0.010 * vi; a = 0.5 * ss(0.4, 2.0, d) * step(h1(n * 43u), 0.05);
    }`);

/** A cell. q.x how open its eye is to what comes (the wave that crosses it), q.y where what it feels is (angle), q.z how many there are. */
export const celula = F('celula', /* glsl */ `
    uint n = uint(id); float e = h.w; vec3 luz = nrm(vec3(cos(q.y), 0.42, sin(q.y)) ); vec3 u = esf(h.xy);
    float on = q.x, toca2 = acos(clamp(dot(u, luz), -1.0, 1.0)), ola2 = exp(-pow((toca2 - on * 3.4) * 2.8, 2.0)) * step(0.001, on) * (1.0 - ss(0.85, 1.0, on)), hin = 0.16 * exp(-toca2 * toca2 * 3.0) * ss(0.0, 0.5, on);
    float lat = 1.0 + 0.030 * sin(u.y * 5.0 + uT * 0.9) + 0.024 * sin(u.x * 7.0 - uT * 0.7) + 0.05 * (n3(u * 2.4 + uT * 0.12) - 0.5) + hin;
    if (e < 0.46) {
      // Its skin: two leaves, with doors in it.
      float hoja = h.z < 0.5 ? 1.0 : 0.975; p = u * lat * hoja; float mu = abs(dot(u, nrm(Cam - p))), pu = step(0.90, n3(u * 22.0)) ; c = mix(vec3(0.30, 0.90, 0.82), vec3(1.0, 0.76, 0.52), ss(0.3, 0.8, n3(u * 2.6 + 3.0))) * (0.030 + 1.0 * pow(1.0 - mu, 3.6)) + vec3(1.0, 0.62, 0.36) * pu * 0.55 + TU * ola2 * 1.7; s = 0.0058; a = 0.5;
    } else if (e < 0.56) { // Its core.
      vec3 v = bola(h.xyz); p = vec3(-0.16, 0.05, -0.1) + v * 0.33; float hi = pow(1.0 - abs(2.0 * n3(p * 9.0 + uT * 0.06) - 1.0), 6.0); c = mix(vec3(1.0, 0.36, 0.30), vec3(1.0, 0.72, 0.40), hi) * (0.12 + 1.3 * hi); s = 0.0052; a = 0.42;
    } else if (e < 0.84) { // What it is made of, all in motion.
      int k = int(h1(n * 3u) * 90.0); vec3 o = bola(h3(uint(k) * 7u + 1u)) * 0.80; o.xz *= rot(uT * 0.10 * (0.5 + h1(uint(k)))); o += flujo(o * 2.0 + uT * 0.16) * 0.07; if (length(o - vec3(-0.16, 0.05, -0.1)) < 0.40) o = vec3(-0.16, 0.05, -0.1) + nrm(o - vec3(-0.16, 0.05, -0.1)) * 0.44; float R = 0.022 + 0.060 * pow(h1(uint(k) + 9u), 2.0), ti = h1(uint(k) + 31u); vec3 v = esf(h3(n * 5u).xy) * vec3(1.0, 0.6 + 0.8 * ti, 1.0); p = o + v * R; float bo = pow(1.0 - abs(dot(nrm(v), nrm(Cam - p))), 2.0); c = (ti < 0.4 ? vec3(1.0, 0.56, 0.28) : ti < 0.75 ? vec3(0.42, 0.95, 0.62) : vec3(0.75, 0.55, 1.0)) * (0.05 + 0.55 * bo); s = 0.0044; a = 0.5;
    } else { // The water it lives in, and what it feels.
      p = (h3(n * 9u) - 0.5) * vec3(15.0, 9.0, 13.0); p += flujo(p * 0.5 + uT * 0.07) * 0.4; float vi = pow(h1(n * 13u), 7.0); c = vec3(0.62, 1.0, 0.92) * (0.05 + 1.0 * vi); s = 0.007 + 0.016 * vi; a = length(p) < 1.12 ? 0.0 : 0.40; if (h1(n * 17u) < 0.10) { p = luz * (3.4 - 2.05 * min(on * 2.6, 1.0)) + bola(h.xyz) * 0.09; c = vec3(1.0, 0.86, 0.50) * 1.4; s = 0.007; a = 0.6 * ss(0.0, 0.05, on) * (1.0 - ss(0.7, 1.0, on)); }
    }`);

/** A jellyfish: the first nerves there were, a net with no centre. q.x the spark that crosses it (where), q.y how lit its nerves are. */
export const medusa = F('medusa', /* glsl */ `
    uint n = uint(id); float e = h.w, lat = 0.5 + 0.5 * sin(uT * 1.15), ap = 1.0 - 0.15 * pow(lat, 3.0), alz = 0.12 * sin(uT * 1.15 - 0.9);
    float v = h.y, th = h.x * TAU;
    // A bell: from its top (v 0) to its rim (v 1).
    float R = sin(v * 1.62) * mix(1.0, ap, v) * (1.0 + 0.035 * cos(th * 16.0) * v * v), Y = cos(v * 1.62) * 0.78 + 0.12 * (1.0 - ap) * (1.0 - v); vec3 cam = vec3(cos(th) * R, Y + alz, sin(th) * R), nor = nrm(vec3(cos(th) * sin(v * 1.62), cos(v * 1.62) + 0.15, sin(th) * sin(v * 1.62)));
    if (e < 0.40) { p = cam; float mu = abs(dot(nor, nrm(Cam - p))); c = mix(vec3(0.46, 0.62, 1.0), vec3(1.0, 0.52, 0.72), v * v) * (0.026 + 0.62 * pow(1.0 - mu, 2.6)) + vec3(1.0, 0.62, 0.80) * 0.12 * pow(0.5 + 0.5 * cos(th * 16.0), 9.0) * v; s = 0.0062; a = 0.42; }
    else if (e < 0.84) {
      // The net: straight threads from knot to knot, and the spark that goes through all of them.
      vec2 g = vec2(34.0, 13.0), u = vec2(h1(n * 3u) * g.x, 0.6 + h1(n * 5u) * (g.y - 1.0)), i = floor(u); int w = int(h1(n * 7u) * 3.0); vec2 j = i + (w == 0 ? vec2(1.0, 0.0) : w == 1 ? vec2(0.0, 1.0) : vec2(1.0, 1.0)); vec2 A = i + (vec2(hv(vec3(mod(i.x, g.x), i.y, 1.0)), hv(vec3(mod(i.x, g.x), i.y, 2.0))) - 0.5) * 0.8, B = j + (vec2(hv(vec3(mod(j.x, g.x), j.y, 1.0)), hv(vec3(mod(j.x, g.x), j.y, 2.0))) - 0.5) * 0.8; vec2 z = mix(A, B, h.z) / g;
      z.y = min(z.y, 1.0); th = z.x * TAU; v = z.y; R = sin(v * 1.62) * mix(1.0, ap, v) * 0.985; Y = cos(v * 1.62) * 0.78 + 0.12 * (1.0 - ap) * (1.0 - v); p = vec3(cos(th) * R, Y + alz, sin(th) * R) + (h3(n * 11u) - 0.5) * 0.004;
      float ang = abs(mod(th - 1.35 + PI, TAU) - PI), di = length(vec2(ang * max(v, 0.25), v - 0.95)), ch = exp(-pow((di - q.x * 3.6) * 3.2, 2.0)) * step(0.001, q.x), kn = pow(abs(h.z - 0.5) * 2.0, 20.0); c = mix(vec3(0.95, 0.70, 0.90), TU, 0.25) * (0.09 + 0.7 * kn) * q.y + mix(TU, vec3(1.0), 0.35) * ch * (1.5 + 2.6 * kn); s = 0.0038 + 0.0035 * kn; a = 0.6;
    } else if (e < 0.92) { // A fringe of fine straight threads, that ends soon.
      float k = floor(h.x * 180.0) / 180.0 * TAU, t = h.y; R = sin(1.62) * ap; p = vec3(cos(k) * R * (1.0 - 0.16 * t), cos(1.62) * 0.78 + alz - t * (0.42 + 0.30 * h1(uint(int(h.x * 180.0)) + 3u)), sin(k) * R * (1.0 - 0.16 * t)); c = vec3(0.80, 0.66, 1.0) * 0.22 * pow(1.0 - t, 1.5); s = 0.0034; a = 0.5; }
    else { p = (h3(n * 9u) - 0.5) * vec3(16.0, 10.0, 14.0); p.y += mod(uT * 0.03, 1.0); p += flujo(p * 0.5 + uT * 0.07) * 0.4; float vi = pow(h1(n * 13u), 7.0); c = vec3(0.62, 0.90, 1.0) * (0.05 + 1.0 * vi); s = 0.007 + 0.014 * vi; a = length(p) < 1.2 ? 0.0 : 0.4; }`);

/** A brain, from the oven. q.x how much of it is thinking, q.y how much it lets go of itself, q.z the cold it is seen in. */
export const cerebro = F('cerebro', /* glsl */ `
    ivec2 px = ivec2(id % 1024, (id / 1024) % 1024); vec4 P = texelFetch(tCerP, px, 0); vec3 N = texelFetch(tCerN, px, 0).xyz; uint n = uint(id); p = P.xyz; float den = step(0.72, h.w);
    if (den > 0.5) p *= 0.30 + 0.66 * h.y; // (some of it, inside)
    float mu = dot(N, nrm(Cam - p)), sur = P.w; float ola = pow(n3(p * 2.4 + vec3(0.0, uT * 0.22, uT * 0.31)), 3.0) * 2.6, chi = pow(h1(n + uint(int(uT * 3.0 + h.x * 19.0)) * 101u), 60.0);
    vec3 base = mix(mix(vec3(0.95, 0.34, 0.24), vec3(1.0, 0.70, 0.48), 1.0 - sur), mix(vec3(0.16, 0.34, 1.0), vec3(0.55, 0.85, 1.0), 1.0 - sur), q.z);
    c = base * (0.07 + 0.30 * pow(1.0 - abs(mu), 2.0) + 0.16 * max(dot(N, nrm(vec3(0.4, 0.8, 0.4))), 0.0)) * mix(1.0, 0.20, sur) + mix(vec3(1.0, 0.80, 0.55), TU, 0.35) * (ola * 0.34 * (1.0 - 0.6 * sur) + chi * 3.0) * q.x; if (den > 0.5) c = base * 0.030 + mix(TU, vec3(1.0, 0.85, 0.7), 0.6) * pow(n3(p * 5.0 + uT * 0.4), 8.0) * 5.0 * q.x;
    a = P.w < 0.0 ? 0.0 : (mu > -0.05 || den > 0.5 ? 0.6 : 0.10); s = 0.0046;
    if (q.y > 0.0) { float t = ss(h.z * 0.62, h.z * 0.62 + 0.38, q.y); p += (N * 0.5 + flujo(p * 2.2 + uT * 0.05) * 0.8) * t * t * 1.7 + vec3(0.0, 0.5 * t * t, 0.0); c = mix(c, mix(TU, vec3(0.45, 0.65, 1.0), h.y) * 0.25, t); a *= 1.0 - 0.92 * t; }`);

/** What flies over the Earth: threads of light between its cities (tCiudades), and later its factories.
 * q.x how many threads, q.y one of them alone (yours), q.z how hard the air boils, q.w how far the planet has turned. */
export const hilos = F('hilos', /* glsl */ `
    uint n = uint(id); int k = int(h1(n * 3u) * 340.0); uint uk = uint(k); if (h.w < 0.20) { uk = 0u; k = 0; }
    int A = int(h1(uk * 5u + 1u) * h1(uk * 7u + 2u) * ${NCIU}.0), B = int(h1(uk * 11u + 3u) * ${NCIU}.0); if (k == 0) { A = 5; B = 11; } vec4 a0 = texelFetch(tCiudades, ivec2(A, 0), 0), b0 = texelFetch(tCiudades, ivec2(B, 0), 0); vec3 x = a0.xyz, y = b0.xyz; float an = acos(clamp(dot(x, y), -1.0, 1.0)), t = h.x, sa = max(sin(an), 1e-3); vec3 m = (x * sin((1.0 - t) * an) + y * sin(t * an)) / sa; float al = 0.004 + 0.16 * an / PI * 4.0 * t * (1.0 - t) * (0.6 + 0.5 * h1(uk + 9u)); m = nrm(m) * (1.0 + al);
    m.xz *= rot(-q.w); m.xy *= rot(-0.30); p = m + (h3(n * 13u) - 0.5) * 0.0011; float co = pow(0.5 + 0.5 * cos(TAU * (t * 1.0 - uT * (0.22 + 0.18 * h1(uk + 3u)) - h1(uk) * 9.0)), 60.0), noche = 1.0;
    c = k == 0 ? mix(TU, vec3(1.0), 0.2) * (0.25 + 5.0 * co) * q.y * 0.32 : mix(TU, vec3(0.60, 0.85, 1.0), h1(uk + 21u)) * (0.10 + 2.6 * co) * step(h1(uk + 31u), q.x) * 0.8; s = 0.00125 + (k == 0 ? 0.0006 : 0.0); a = 0.7 * tapa(p, 0.998) * (h.w < 0.80 ? 1.0 : 0.0) * (k == 0 ? 1.0 : ss(0.05, 0.50, dot(nrm(p), nrm(Cam - p))));
    if (h.w >= 0.80) { // The air, as it warms.
      vec3 u = esf(vec2(h.x, h.y)); float r = 1.0 + 0.012 + 0.16 * h.z * h.z * q.z; vec3 w = u * r; w += flujo(u * 7.0 + vec3(0.0, uT * 0.5, 0.0)) * 0.010 * q.z; p = w; c = fuego(0.45 + 0.3 * h1(n * 17u)) * q.z * 0.45 * exp(-(r - 1.0) * 16.0); s = 0.0026; a = 0.40 * tapa(p, 0.998); }`);

/** What is built round the Earth: a ring, its cables, and the ships that go to it. q.x how much of the ring is there, q.y the traffic, q.w the planet's turn. */
export const anillo = F('anillo', /* glsl */ `
    uint n = uint(id); const float RA = 1.34; float e = h.w;
    if (e < 0.74) {
      // The ring: a girder of four rails with a town every so often.
      float N = 420.0, u = h.x * N, k = floor(u), f = fract(u), az = h1(uint(int(k)) + 5u); float w = 0.017, th, x = 0.0, y = 0.0; bool mod2 = az > 0.62; vec3 col; float r1 = h.z;
      if (h.y < 0.34) { int c4 = int(r1 * 4.0); x = c4 < 2 ? -w : w; y = (c4 == 0 || c4 == 2) ? -w * 0.8 : w * 0.8; th = (k + f) / N; col = vec3(0.50, 0.62, 0.80) * 0.55; }
      else if (h.y < 0.62) { int c4 = int(r1 * 4.0); float s2 = h1(n * 7u) * 2.0 - 1.0; if (c4 == 0) { x = s2 * w; y = w * 0.8; } else if (c4 == 1) { x = s2 * w; y = -w * 0.8; } else if (c4 == 2) { x = w; y = s2 * w * 0.8; } else { x = -w; y = s2 * w * 0.8; } th = (k + (h.y < 0.48 ? 0.0 : 0.5 + 0.5 * s2)) / N; col = vec3(0.45, 0.58, 0.78) * 0.36; }
      else if (mod2) { // Towns: boxes with lit windows, inside the girder and out of it.
        vec3 v = h3(n * 3u) * 2.0 - 1.0; int ca = int(r1 * 3.0); if (ca == 0) v.x = sign(v.x); else if (ca == 1) v.y = sign(v.y); else v.z = sign(v.z); float gr = 1.0 + 2.6 * pow(h1(uint(int(k)) + 9u), 3.0); x = v.x * w * gr; y = v.y * w * 0.7 * gr; th = (k + 0.5 + 0.40 * v.z) / N; vec3 ce = floor(v * vec3(9.0, 7.0, 11.0)); float ve = hv(ce + k); col = ve > 0.55 ? mix(vec3(1.0, 0.70, 0.38), TU, step(0.86, ve)) * 1.5 : vec3(0.09, 0.11, 0.15); }
      else { x = (h1(n * 3u) - 0.5) * w * 0.3; y = (h1(n * 5u) - 0.5) * w * 0.3; th = (k + f) / N; float co = pow(0.5 + 0.5 * cos(TAU * (th * 60.0 - uT * 0.25)), 20.0); col = TU * (0.08 + 1.6 * co); }
      float hay = ss(abs(th - 0.5) * 2.0, abs(th - 0.5) * 2.0 + 0.02, q.x * 1.02), an = th * TAU - 0.45; vec3 d = vec3(cos(an), 0.0, sin(an)); p = d * (RA + x) + vec3(0.0, y, 0.0); float so = max(dot(d, nrm(vec3(0.8, 0.3, 0.5))), 0.0); c = col * (0.45 + 1.0 * so); s = 0.00115; a = hay * 0.75;
    } else if (e < 0.84) { // Cables down to the ground, and what goes up them.
      float k = floor(h.x * 9.0), an = k / 9.0 * TAU + 0.1, r = mix(1.0, RA, h.y); p = vec3(cos(an) * r, (h.z - 0.5) * 0.0010, sin(an) * r); float co = pow(0.5 + 0.5 * cos(TAU * (h.y * 3.0 - uT * 0.25 + k * 0.3)), 60.0); c = vec3(0.7, 0.9, 1.0) * 0.16 + mix(TU, vec3(1.0, 0.8, 0.5), 0.3) * co * 2.4; s = 0.0011; a = 0.7 * ss(0.15, 0.6, q.x); }
    else { // Ships, in lanes.
      float k = floor(h.x * 26.0), az = h1(uint(int(k)) + 77u), r = RA + 0.05 + 0.75 * az, th = h.y * TAU, inc = (h1(uint(int(k)) + 99u) - 0.5) * 0.8; float nav = 40.0, i = floor(h.y * nav), v = 0.05 + 0.08 * az; th = (i + 0.4 * h1(uint(int(i + k * 91.0)))) / nav * TAU + uT * v * (az < 0.5 ? 1.0 : -1.0); float co = pow(h.z, 3.0); th -= co * 0.05 * (az < 0.5 ? 1.0 : -1.0); p = vec3(cos(th) * r, 0.0, sin(th) * r); p.yz *= rot(inc); p += (h3(n * 3u) - 0.5) * 0.0016; c = mix(vec3(0.8, 1.0, 0.95), TU, co) * (1.0 - co) * 1.1; s = 0.0013; a = 0.6 * q.y; }
    p.xy *= rot(-0.30); a *= tapa(p, 0.998) * ss(0.02, 0.12, length(p - Cam));`);

/** Round a turning world: whoever comes and goes, and the dust. q.z how much of it is seen. */
export const cilindro = F('cilindro', /* glsl */ `
    // (The world itself is a backdrop.) Ships that come and go by its mouth, and the dust of the works in the sunlight.
    uint n = uint(id); float e = h.w; const float L = 2.7;
    if (e < 0.10) { uint k = uint(int(h.x * 70.0)); float az = h1(k * 5u + 5u), an = az * 40.0, t = fract(h1(k * 7u + 9u) + uT * (0.010 + 0.014 * az)), co = pow(h.z, 3.0), sg = h1(k * 9u + 1u) < 0.5 ? 1.0 : -1.0; float zz = L + 0.1 + 15.0 * (1.0 - t) * (1.0 - t), r = 0.13 + 3.4 * az * (1.0 - t) * (1.0 - t); p = vec3(cos(an) * r, sin(an) * r, zz + sg * co * 0.13 * (1.2 - t)) + (h3(n * 3u) - 0.5) * 0.005; c = mix(vec3(1.0, 0.96, 0.88), TU, co) * (1.0 - co) * 0.5; s = 0.0020; a = 0.5 * step(h1(n * 43u), 0.35); }
    else { vec3 u = h3(n * 3u + 1u) - 0.5; p = u * vec3(24.0, 24.0, 34.0); float mg = pow(h1(n * 5u), 14.0); c = vec3(1.0, 0.94, 0.84) * (0.03 + 0.7 * mg); s = 0.0030 + 0.004 * mg; float r = length(p.xy); a = 0.5 * step(h1(n * 43u), 0.06) * ss(1.3, 2.2, r + step(L + 0.4, abs(p.z)) * 9.0); }
    a *= q.z * ss(0.10, 0.9, length(p - Cam));`);

/** Mars: the mirrors that light its pole, and the towns under their domes. q.x how much the mirrors give, q.y how many towns. */
export const espejos = F('espejos', /* glsl */ `
    uint n = uint(id); float e = h.w; vec3 polo = nrm(vec3(0.27, -0.93, 0.36));
    if (e < 0.52) { // Mirrors: thin discs of film, a flock of them, all leaning towards the pole.
      float k = floor(h1(n * 3u) * 70.0); uint uk = uint(int(k)); vec3 o = vec3(1.0, -1.25, 1.25) + (h3(uk * 5u) - 0.5) * vec3(2.6, 0.9, 1.9) + 0.02 * sin(uT * 0.3 + k); vec3 ej = nrm(nrm(polo - o) + nrm(vec3(1.0, 0.25, 0.2))), a1 = nrm(cross(ej, vec3(0.1, 1.0, 0.2))), a2 = cross(ej, a1); float R = 0.050 + 0.050 * h1(uk + 7u), r = sqrt(h.x), th = h.y * TAU; p = o + (a1 * cos(th) + a2 * sin(th)) * r * R; vec3 rf = reflect(-nrm(Cam - p), ej); float bo = ss(0.90, 0.98, r), ra = ss(0.46, 0.49, abs(fract(th / TAU * 12.0) - 0.5)); c = iris(0.6 + 0.5 * abs(dot(ej, nrm(Cam - p))) + 0.3 * r) * (0.10 + 0.30 * pow(abs(rf.x), 4.0)) + vec3(1.0, 0.90, 0.74) * (0.7 * bo + 0.35 * ra); s = 0.0022; a = 0.5 * ss(h1(uk + 31u) * 0.7, h1(uk + 31u) * 0.7 + 0.3, q.x); a *= tapa(p, 1.0); }
    else if (e < 0.66) { // Their light, on its way to the ice.
      float k = floor(h1(n * 3u) * 70.0); uint uk = uint(int(k)); vec3 o = vec3(1.0, -1.25, 1.25) + (h3(uk * 5u) - 0.5) * vec3(2.6, 0.9, 1.9), z = polo * 1.0 + (h3(uk * 11u) - 0.5) * 0.16; float R = 0.05; p = mix(o, z, h.x) + bola(h3(n * 7u)) * R * 0.9; c = vec3(1.0, 0.86, 0.62) * 0.045; s = 0.0030; a = 0.35 * ss(0.3, 1.0, q.x) * tapa(p, 1.0); }
    else if (e < 0.92) { // Towns under glass, on the night side and the day side.
      float k = floor(h1(n * 3u) * 340.0); uint uk = uint(int(k)); vec3 d = nrm(vec3(-0.62, 0.02, 0.38) + (h3(uk * 5u) - 0.5) * vec3(1.5, 1.5, 2.0)), a1 = nrm(cross(d, vec3(0.1, 1.0, 0.2))), a2 = cross(d, a1); float no = ss(0.12, -0.10, dot(d, nrm(vec3(0.9, 0.25, 0.45)))), R = (0.006 + 0.017 * pow(h1(uk + 7u), 3.0)) * mix(1.0, 1.5, no), r = mix(sqrt(h.x), 0.62 * sqrt(-log(max(h.x, 0.004))), no), th = h.y * TAU; bool cup = h.z < 0.45 * (1.0 - no); vec3 v = a1 * cos(th) * r + a2 * sin(th) * r; p = d + v * R + d * (cup ? rz(1.0 - r * r) * R * 0.75 : 0.0005); float ve = h1(n * 13u); c = cup ? vec3(0.62, 0.86, 1.0) * (0.10 + 0.5 * pow(r, 6.0)) : (ve > 0.55 ? mix(vec3(1.0, 0.74, 0.42), TU, step(0.90, ve)) * 0.5 : vec3(0.05, 0.16, 0.05)); if (no > 0.0) c = mix(c, vec3(1.0, 0.60, 0.26) * (0.10 + 0.7 * step(0.6, ve)), no); c *= mix(0.55, 0.10, ss(-0.15, 0.25, dot(d, nrm(vec3(0.9, 0.25, 0.45))))); s = 0.0009; a = 0.8 * step(h1(uk + 41u), q.y) * step(0.0, dot(d, Cam - d)); }
    else { p = (h3(n * 9u) - 0.5) * vec3(9.0, 6.0, 9.0); c = vec3(1.0, 0.72, 0.52) * 0.05; s = 0.004; a = 0.3 * tapa(p, 1.0) * step(1.1, length(p)); }`);

/** Venus: cities that float over its clouds, and the shade a long way off. q.x how many, q.y where the shade is. */
export const flotantes = F('flotantes', /* glsl */ `
    uint n = uint(id); float e = h.w;
    if (e < 0.74) { // A city: a wheel of lights under a great clear balloon.
      float k = h1(n * 23u) < 0.42 ? 0.0 : 1.0 + floor(h1(n * 3u) * 60.0); uint uk = uint(int(k)); vec3 d = k < 0.5 ? nrm(vec3(0.150, 0.318, 0.936)) : nrm(vec3(0.15, 0.30, 0.90) + (h3(uk * 5u) - 0.5) * vec3(1.1, 0.8, 0.5)), a1 = nrm(cross(d, vec3(0.1, 1.0, 0.2))), a2 = cross(d, a1); float R = k < 0.5 ? 0.030 : 0.006 + 0.010 * h1(uk + 7u), alt = 1.024 + 0.010 * h1(uk + 3u) + 0.0010 * sin(uT * 0.5 + k); vec3 o = d * alt, v; float th = h.y * TAU + uT * 0.02;
      if (h.z < 0.30) { vec3 u = esf(h.xy); v = (a1 * u.x + a2 * u.z + d * (u.y * 0.62 + 0.62)) * R; p = o + v; float mu = abs(dot(nrm(a1 * u.x + a2 * u.z + d * u.y), nrm(Cam - p))); c = vec3(1.0, 0.90, 0.78) * (0.020 + 0.62 * pow(1.0 - mu, 3.0)); s = R * 0.020; a = 0.45; }
      else { float an = floor(h.x * 7.0) + 1.0, r = an / 8.0 + 0.03 * (h1(n * 5u) - 0.5); if (h1(n * 7u) < 0.05) { r = h.x; th = floor(h.y * 12.0) / 12.0 * TAU + uT * 0.02; } float al = 0.42 * pow(h1(n * 11u), 5.0) * (1.1 - r) * step(0.4, h1(uint(int(th * 30.0)) + uint(int(an)))); v = (a1 * cos(th) * r + a2 * sin(th) * r) * R * 0.86 + d * al * R; p = o + v; float ve = hv(floor(vec3(r * 30.0, th * 20.0, al * 60.0)) + k); c = ve > 0.42 ? mix(vec3(1.0, 0.72, 0.38), TU, step(0.86, ve)) * 0.60 : vec3(0.10, 0.075, 0.06); s = R * 0.010; a = 0.85; }
      s = max(s, 0.00016); if (k < 0.5) c *= 0.42; a *= step(h1(uk + 41u) * 0.98, q.x); }
    else if (e < 0.86) { // The shade: a sheet so thin that light almost goes through, between here and the Sun.
      float r = sqrt(h.x) , th = h.y * TAU; vec3 S = nrm(vec3(0.80, 0.40, 0.10)), a1 = nrm(cross(S, vec3(0.0, 1.0, 0.0))), a2 = cross(S, a1); vec3 o = S * 7.0 + a1 * (4.4 - 4.4 * q.y); p = o + (a1 * cos(th) + a2 * sin(th)) * r * 1.5; float ra = ss(0.47, 0.49, abs(fract(th / TAU * 24.0) - 0.5)), an = ss(0.45, 0.49, abs(fract(r * 7.0) - 0.5)); c = vec3(1.0, 0.76, 0.46) * (0.02 + 0.16 * max(ra, an) + 0.9 * ss(0.985, 1.0, r)); s = 0.010; a = 0.6 * tapa(p, 1.0); }
    else { // The highest haze, over its edge.
      vec3 u = esf(h.xy); float r = 1.004 + 0.016 * h.z; p = u * r; p.xz *= rot(uT * 0.01); float f = n3(u * vec3(6.0, 26.0, 6.0)); c = vec3(1.0, 0.76, 0.48) * f * f * 0.16 * pow(1.0 - abs(dot(u, nrm(Cam - p))), 2.0); s = 0.0030; a = 0.35 * tapa(p, 0.999); }`);

/** The solar system at work: its orbits full of traffic, and near the Sun, the first of the swarm. q.x how busy it is, q.y the swarm. */
export const sistema = F('sistema', /* glsl */ `
    // (In hundreds of Earths, the Sun at the origin: the worlds themselves, and the lights between them, are the journey's own: src/mundo.ts.)
    uint n = uint(id); float e = h.w; float R[7] = float[7](1.5, 4.0, 7.0, 10.0, 16.5, 25.0, 43.0), G[7] = float[7](2.478, -1.6755, 0.0, 0.196, 0.0, 0.7156, 0.8029); vec3 CO[7] = vec3[7](vec3(0.80, 0.72, 0.64), vec3(1.0, 0.80, 0.50), vec3(0.36, 0.66, 1.0), vec3(1.0, 0.44, 0.24), vec3(0.75, 0.68, 0.60), vec3(1.0, 0.76, 0.54), vec3(1.0, 0.86, 0.60));
    float L = 1.0;
    if (e < 0.40) { // The way each one goes, brighter just behind it.
      int k = int(h.x * 7.0); if (k == 4) k = 2; float th = h.y * TAU, de = fract((G[k] - th) / TAU); p = vec3(cos(th) * R[k], (h1(n * 5u) - 0.5) * 0.004, sin(th) * R[k]); c = CO[k] * (0.10 + 1.1 * pow(1.0 - de, 8.0)); a = 0.55 * ss(1.2, 3.6, length(p - Cam)); /* (a drawing for far away: it goes out before it can break into beads) */ }
    else if (e < 0.72) { // The belt: stones, some with a light on them.
      float r = R[4] + (h1(n * 3u) + h1(n * 7u) - 1.0) * 3.0, th = h.y * TAU + uT * 0.004; r *= 1.0 + 0.04 * sin(th * 3.0); p = vec3(cos(th) * r, (h1(n * 5u) - 0.5) * 0.9 * h.z, sin(th) * r); float vi = pow(h.z, 14.0) * q.x; c = mix(vec3(0.62, 0.54, 0.46) * 0.20, mix(vec3(1.0, 0.72, 0.42), TU, step(0.7, h.x)), step(0.05, vi)) * (0.6 + 1.2 * vi); a = 0.5; }
    else if (e < 0.86) { // Freight in from the belt.
      float k = floor(h1(n * 3u) * 420.0); uint uk = uint(int(k)); float g = h1(uk * 5u) * TAU, t = fract(h1(uk * 13u) + uT * 0.004 * (0.6 + 0.8 * h1(uk * 15u))), al = 2.0 + 0.8 * h1(uk * 9u), co = 0.7 * h.z * h.z; float r = mix(R[4], h1(uk * 7u) < 0.5 ? 7.0 : 10.0, ss(0.0, 1.0, t)), th = g + al * t; p = vec3(cos(th) * r, 0.5 * sin(PI * t) * (h1(uk * 11u) - 0.5) * 2.0, sin(th) * r); c = mix(vec3(1.0, 0.84, 0.62), TU, co) * (1.0 - 0.9 * co) * 0.7; a = 0.6 * step(h1(uk + 21u), q.x); }
    else { // The swarm round the Sun, still small.
      vec3 u = esf(h.xy); float r = 0.22 + 0.07 * floor(h.z * 3.0); vec3 v = u; v.xz *= rot(uT * 0.05 / r); p = v * r; c = mix(vec3(1.0, 0.66, 0.32), TU, step(0.80, h1(n * 5u))) * 0.6; a = 0.6 * step(h1(uint(int(h.x * 60.0)) * 7u + uint(int(h.y * 60.0))), q.y); }
    s = max(0.0016, 0.00085 * length(p - Cam)); a *= tapa(p, 0.139);`);

/** Mercury, being taken apart. q.x how much is gone, q.y how many machines there are, q.w its turn. The Sun is at -x. */
export const luna = F('luna', /* glsl */ `
    // The quarry on the Moon (the ground is a backdrop), by the pole of light (0, 1, 0), and the rail that throws its rock.
    uint n = uint(id); float e = h.w; vec3 A = vec3(0.16, 0.996, 0.30), D = nrm(vec3(-0.42, 0.075, -0.90)), U = vec3(0.0, 1.0, 0.0), W = nrm(cross(D, U)); const float LR = 0.62;
    if (e < 0.30) { // The rail: a straight girder on legs, rings of light along it.
      float N = 120.0, u = h.x * N, k = floor(u), f = fract(u); vec2 o; float r1 = h.z; vec3 col = vec3(0.60, 0.68, 0.80) * 0.10; float w = 0.0036; if (h.y < 0.40) { int c4 = int(r1 * 4.0); o = vec2(c4 < 2 ? -w : w, (c4 == 0 || c4 == 2) ? 0.0 : w * 1.5); }
      else if (h.y < 0.66) { float t = f; o = vec2((h1(n * 7u) < 0.5 ? -w : w), w * 1.5 * f); col *= 0.7; }
      else if (h.y < 0.84) { float th = r1 * TAU; o = vec2(cos(th), sin(th)) * w * 1.7 + vec2(0.0, w * 0.75); f = 0.5; float co = pow(0.5 + 0.5 * cos(TAU * (k / 40.0 - uT * 0.9)), 18.0); col = TU * (0.05 + 0.45 * co); }
      else { o = vec2((h1(n * 7u) < 0.5 ? -w : w) * 1.4, 0.0); f = 0.5; col *= 0.6; k = floor(k / 6.0) * 6.0; }
      p = A + D * ((k + f) / N) * LR + W * o.x + U * o.y; if (h.y >= 0.84) { float su = length(p) - 0.9975; p -= nrm(p) * su * r1; if (su < 0.0) { a = 0.0; return; } } c = col; s = 0.00042; a = 0.8 * q.x; }
    else if (e < 0.46) { // What it throws: one load after another, faster and faster, and then out, in a straight line, to where it is needed.
      float nv = 4.0, i = floor(h.x * nv), t = (i + fract(uT * 0.55)) / nv, d = LR * pow(t * 2.2, 2.0); float co = pow(h.y, 2.0) * (0.004 + 0.05 * t); p = A + D * (d - co) + U * 0.0030 + (h3(n * 3u) - 0.5) * 0.0010; c = mix(vec3(0.95, 1.0, 1.0), TU, h.y) * (1.0 - h.y) * 0.45; s = 0.0006; a = 0.8 * q.x; }
    else if (e < 0.74) { // Where they work and sleep: low domes under the dust, by the rail.
      uint k = uint(int(h1(n * 3u) * 90.0)); float al = h1(k * 5u) * 1.0 - 0.15, la = (h1(k * 7u) - 0.5); la = sign(la) * (0.016 + 0.13 * abs(la) * 2.0); vec3 d = nrm(A + D * al * LR + W * la), a1 = nrm(cross(d, vec3(0.3, 0.1, 1.0))), a2 = cross(d, a1); float R = 0.0035 + 0.0085 * pow(h1(k + 9u), 3.0), r = sqrt(h.x), th = h.y * TAU; bool cup = h.z < 0.5; vec3 v = a1 * cos(th) * r + a2 * sin(th) * r; p = d * 1.0010 + v * R + d * (cup ? rz(1.0 - r * r) * R * 0.7 : 0.0); float ve = h1(n * 13u); c = cup ? vec3(0.70, 0.82, 1.0) * (0.03 + 0.16 * pow(r, 6.0)) : (ve > 0.72 ? mix(vec3(1.0, 0.72, 0.40), TU, step(0.92, ve)) * 0.11 : vec3(0.03, 0.03, 0.03)); s = 0.00036; a = 0.7 * step(h1(k + 41u), q.x); }
    else if (e < 0.86) { // Lorries on the terraces: a pair of lights each.
      uint k = uint(int(h1(n * 3u) * 420.0)); vec2 g = (h2(k * 5u) - 0.5) * 0.62; float v = uT * 0.004 * (0.5 + h1(k * 7u)); if (h1(k * 9u) < 0.5) g.x += mod(v, 0.08) - 0.04; else g.y += mod(v, 0.08) - 0.04; vec3 d = nrm(vec3(g.x, 1.0, g.y)); p = d * 1.0004 + (h3(n * 9u) - 0.5) * 0.0007; c = (h1(k * 11u) < 0.5 ? vec3(1.0, 0.90, 0.72) : vec3(1.0, 0.40, 0.16)) * 0.045; s = 0.00034; a = 0.7 * step(h1(k + 41u), q.x); }
    else { // Dust the works lift, that falls straight down again.
      uint k = uint(int(h1(n * 3u) * 60.0)); vec2 g = (h2(k * 5u + 9u) - 0.5) * 0.55; vec3 d = nrm(vec3(g.x, 1.0, g.y)); float t = fract(h.x + uT * 0.10), al = 4.0 * t * (1.0 - t); p = d * (0.998 + 0.020 * al * h.y) + (h3(n * 9u) - 0.5) * vec3(0.03, 0.0, 0.03) * (0.4 + t); c = vec3(0.80, 0.78, 0.74) * 0.07; s = 0.0010; a = 0.35 * q.x; }
    a *= tapa(p, 0.994) * ss(0.01, 0.06, length(p - Cam));`);
export const hielo = F('hielo', /* glsl */ `
    // The rings of Saturn from among them (the planet and the rings as a whole are a backdrop): ice, from dust to houses, and those who gather it.
    uint n = uint(id); float e = h.w; vec3 S = nrm(vec3(-0.80, 0.30, 0.52)); float cerca = ss(0.55, 0.05, abs(Cam.y));
    if (e < 0.80) { float gr = h1(n * 3u), al = gr < 0.45 ? 0.16 : gr < 0.8 ? 0.45 : 1.3; vec2 g = (h.xy - 0.5) * 2.0 * al, gi = vec2(Cam.x, Cam.z); g = mod(g - gi + al, 2.0 * al) - al; p = vec3(gi.x + g.x, (h1(n * 5u) + h1(n * 7u) - 1.0) * 0.0040 * (0.5 + al), gi.y + g.y); float r = length(p.xz), hay = ss(1.24, 1.30, r) * ss(2.26, 2.20, r) * mix(1.0, 0.12, ss(1.94, 1.97, r) * ss(2.05, 2.02, r)); float ta = pow(h.z, 9.0); vec3 v = nrm(p - Cam); float con = pow(max(dot(v, S), 0.0), 8.0), bri = pow(0.5 + 0.5 * sin(uT * (0.4 + h1(n * 9u)) + h1(n * 11u) * 60.0), 6.0); c = mix(vec3(1.0, 0.92, 0.80), vec3(0.78, 0.88, 1.0), h1(n * 13u)) * (0.10 + 0.40 * bri + 1.1 * con) * (0.5 + 2.0 * ta); s = (0.00028 + 0.0030 * ta) * (0.6 + al * 0.7); float L = length(p.xz - gi) / al; a = 0.55 * hay * ss(1.0, 0.7, L) * cerca; }
    else if (e < 0.92) { // Those who come for water: a lamp in front, a load behind.
      if (h1(n * 27u) < 0.85) return; uint k = uint(int(h1(n * 3u) * 44.0)); float r = 1.30 + 0.92 * h1(k * 5u), th = h1(k * 7u) * TAU + uT * 0.010 * (0.6 + 0.8 * h1(k * 9u)), co = pow(h.x, 2.0); th -= co * 0.018; p = vec3(cos(th) * r, 0.008 + 0.16 * pow(h1(k * 11u), 3.0), sin(th) * r) + (h3(n * 9u) - 0.5) * 0.0020; c = mix(vec3(1.0, 0.82, 0.58), TU, max(co, step(0.75, h1(k * 13u)))) * (1.0 - 0.85 * co) * 0.7; s = max(0.0010, 0.0006 * length(p - Cam)); a = 0.7 * step(h1(k + 41u), q.x); }
    else { // Snow that hangs over them.
      float r = 1.24 + 1.02 * sqrt(h.x), th = h.y * TAU; p = vec3(cos(th) * r, (h.z - 0.5) * 0.05, sin(th) * r); c = vec3(0.9, 0.94, 1.0) * 0.05 * pow(h1(n * 15u), 4.0); s = 0.0014; a = 0.4 * ss(0.8, 0.2, abs(Cam.y)); }
    { // (In the planet's own shadow there is no sun.)
      float bb = dot(p, S); if (bb < 0.0 && e >= 0.92 || bb < 0.0 && e < 0.80) { float dn = rz(dot(p, p) - bb * bb); c *= mix(0.03, 1.0, ss(0.96, 1.02, dn)); } }
    a *= tapa(p, 0.97) * ss(0.004, 0.05, length(p - Cam));`);
export const luciernagas = F('luciernagas', /* glsl */ `
    // The garden in the ship that is a world (its glass and its lake are a backdrop): trees of light, what they leave on the water, two who sit on the shore, and fireflies.
    uint n = uint(id); float e = h1(n * 41u); const float AG = -0.2465; vec3 OJO = Cam;
    if (e < 0.74) {
      // A tree: up its trunk, and at each fork one way or another, until the leaves. Every point climbs one by itself.
      bool cerca = h1(n * 3u) < 0.55; uint k = cerca ? uint(int(h1(n * 5u) * 34.0)) + 1000u : uint(int(h1(n * 5u) * 190.0)); vec2 g = h2(k * 7u); float th = g.x * TAU, r = cerca ? 0.36 + 0.16 * g.y : 0.40 + 0.50 * sqrt(g.y); vec2 o = vec2(cos(th), sin(th) / 1.18) * r + vec2(0.02, -0.08);
      if (length(o) > 0.90) o *= 0.86 / length(o); vec2 sa = o - vec2(0.150, 0.168), sb = vec2(0.13, 0.26); if (length(sa - sb * clamp(dot(sa, sb) / dot(sb, sb), 0.0, 1.0)) < 0.075) return;
      float H = (0.085 + 0.085 * h1(k + 3u)) * mix(1.0, 0.75, ss(0.6, 0.9, length(o))), az = h1(k + 9u), li = H * 0.34, gr = 1.0; vec3 q0 = vec3(0.0), d = nrm(vec3((h2(k + 21u) - 0.5) * 0.35, 1.0)).xzy; uint rama = k * 31u + 7u; bool hoja = true; float tt = 0.0;
      for (int i = 0; i < 5; i++) { if (h1(n * 13u + uint(i) * 101u) < (i == 0 ? 0.080 : 0.065)) { hoja = false; tt = h1(n * 17u + 3u); break; } q0 += d * li; uint hijo = uint(int(h1(n * 19u + uint(i) * 57u) * 3.0)); rama = rama * 3u + hijo + 1u; vec3 v = h3(rama * 5u) - 0.5; d = nrm(d * (i == 0 ? 0.62 : 0.80) + v * vec3(1.9, 1.05, 1.9) + vec3(0.0, 0.10, 0.0)); li *= 0.72; gr *= 0.62; }
      vec3 w = hoja ? q0 + d * li * 0.4 + bola(h3(n * 23u)) * H * 0.050 : q0 + d * li * tt + (h3(n * 23u) - 0.5) * H * 0.030 * gr; w += vec3(sin(uT * 0.5 + az * 40.0 + w.y * 20.0), 0.0, cos(uT * 0.42 + az * 23.0 + w.y * 20.0)) * 0.05 * w.y * w.y / H;
      p = vec3(o.x, AG + 0.004 + 0.030 * ss(0.42, 0.75, r), o.y) + w; float al = w.y / H, br = pow(h1(n * 29u), 5.0);
      vec3 frio = mix(vec3(0.10, 0.52, 0.50), vec3(0.22, 0.42, 0.95), h1(k + 33u)), tono = az < 0.60 ? frio : az < 0.80 ? vec3(1.0, 0.50, 0.17) : az < 0.92 ? vec3(0.95, 0.30, 0.46) : vec3(0.80, 0.85, 0.95);
      c = hoja ? mix(tono, vec3(1.0, 0.94, 0.80), 0.55 * br) * (0.010 + 0.024 * al * al + 0.30 * br * (0.5 + 0.5 * sin(uT * 0.7 + h1(n * 31u) * 60.0))) * (cerca ? 1.15 : 1.7) : mix(vec3(0.60, 0.44, 0.30), tono, 0.35) * 0.050;
      // (The lanterns warm the nearest leaves.)
      vec3 fa = p - vec3(0.1520, -0.2400, 0.1545); c += vec3(1.0, 0.55, 0.22) * 0.00012 / (dot(fa, fa) + 0.004);
      s = (hoja ? 0.00050 + 0.00045 * br : 0.00042) * (cerca ? 1.0 : 1.35); a = 0.80;
      // One in four is its own reflection.
      if (h1(n * 37u) < 0.27) { p.y = 2.0 * AG - p.y; if (OJO.y < AG + 0.0005) return; float t = (OJO.y - AG) / max(OJO.y - p.y, 1e-5); vec2 x = mix(OJO.xz, p.xz, t); float l = length((x - vec2(0.02, -0.10)) * vec2(1.0, 1.25)) + 0.030 * sin(x.x * 17.0) + 0.022 * sin(x.y * 23.0 + 1.0); if (l > 0.292) return; p.xz += (n3(vec3(x * 80.0, uT * 0.3)) - 0.5) * 0.010; c *= 0.75; a *= 0.6 * ss(0.0, 0.004, OJO.y - AG); }
      a *= mix(0.55, 1.0, q.x) * ss(0.025, 0.09, length(p - Cam)); }
    else if (e < 0.80) { // The grass of its shore.
      float th = h.x * TAU, r = 0.300 + 0.60 * pow(h.y, 1.6); vec2 o = vec2(cos(th) * r, sin(th) * r / 1.25) + vec2(0.02, -0.10); float l = length((o - vec2(0.02, -0.10)) * vec2(1.0, 1.25)) + 0.030 * sin(o.x * 17.0) + 0.022 * sin(o.y * 23.0 + 1.0); if (l < 0.292 || length(o) > 0.92) return; float al = h.z * (0.004 + 0.008 * h1(n * 7u)); p = vec3(o.x + al * 0.4 * sin(uT * 0.6 + o.x * 30.0), AG + 0.001 + al + 0.030 * ss(0.42, 0.75, r), o.y); c = mix(vec3(0.05, 0.16, 0.13), vec3(0.20, 0.50, 0.36), h.z) * (0.10 + 0.5 * pow(h1(n * 9u), 6.0)); vec3 fa = p - vec3(0.1520, -0.2400, 0.1545); c += vec3(1.0, 0.55, 0.22) * 0.00022 / (dot(fa, fa) + 0.0008); s = 0.00032; a = 0.7 * ss(0.012, 0.05, length(p - Cam)); }
    else if (e < 0.86) { if (h1(n * 27u) < 0.60) return; uint k = uint(int(h1(n * 3u) * 240.0)); vec2 g = h2(k * 5u); float r = 0.82 * sqrt(g.x), th = g.y * TAU; vec3 o = vec3(cos(th) * r, -0.235 + 0.12 * h1(k * 7u), sin(th) * r); o += vec3(sin(uT * 0.21 + float(k)), 0.4 * sin(uT * 0.33 + float(k) * 2.1), cos(uT * 0.18 + float(k) * 1.3)) * 0.016; float t = fract(uT * (0.12 + 0.10 * h1(k * 9u)) + h1(k * 11u)), l = ss(0.0, 0.12, t) * ss(0.55, 0.20, t); p = o + (h3(n * 9u) - 0.5) * 0.0009; c = mix(vec3(1.0, 0.86, 0.40), vec3(0.65, 1.0, 0.55), h1(k * 13u)) * 0.45 * l; s = 0.00060; a = 0.7 * step(length(p), 0.93) * ss(0.02, 0.09, length(o - Cam)); }
    else if (e < 0.88) { // Its lanterns.
      int i = int(h.x * 4.0); vec3 o = i == 0 ? vec3(-0.30, -0.205, -0.16) : i == 1 ? vec3(-0.12, -0.200, -0.44) : i == 2 ? vec3(0.34, -0.205, -0.28) : vec3(0.1520, -0.2400, 0.1545); float R = i == 3 ? 0.0011 : 0.0040; p = o + bola(h3(n * 9u)) * R; if (h1(n * 11u) < 0.3) p.y = 2.0 * AG - p.y; c = vec3(1.0, 0.60, 0.26) * 0.16; s = R * 0.35; a = 0.5; }
    else if (e < 0.92) { // Its hull: a collar of light, and windows below.
      float th = h.x * TAU; if (h.y < 0.30) { p = vec3(cos(th), 0.0, sin(th)) * (0.972 + (h.z - 0.5) * 0.006) + vec3(0.0, -0.285 + (h.w - 0.5) * 0.008, 0.0); c = vec3(1.0, 0.74, 0.44) * 0.35; } else { float la = -0.32 - 0.62 * h.y, r = rz(1.0 - la * la) * 1.004, k = floor(la * 34.0), w = floor(h.x * 150.0); p = vec3(cos((w + 0.5 + (h.z - 0.5) * 0.5) / 150.0 * TAU) * r, (k + 0.5 + (h.w - 0.5) * 0.3) / 34.0, sin((w + 0.5 + (h.z - 0.5) * 0.5) / 150.0 * TAU) * r); c = vec3(1.0, 0.70, 0.40) * step(0.86, hv(vec3(k, w, 3.0))) * 0.5; } s = 0.0013; a = 0.6 * (1.0 - q.x) * step(0.0, dot(nrm(p), Cam - p)) ; }
    else { // What it goes through.
      vec3 u = h3(n * 3u + 1u) - 0.5; vec3 w = u * vec3(26.0, 26.0, 26.0); w.y = mod(w.y - uT * 0.35, 26.0) - 13.0; p = w; float L = length(p); float mg = pow(h1(n * 5u), 12.0); c = mix(vec3(1.0, 0.74, 0.5), vec3(0.72, 0.84, 1.0), h1(n * 7u)) * (0.05 + 1.4 * mg); s = 0.006 + 0.014 * mg; a = 0.5 * ss(1.3, 2.4, L) * ss(13.0, 8.0, L) * step(h1(n * 43u), 0.12); }
    // (Nothing shines through the two who sit on the shore.)
    if (q.x > 0.5) { vec3 v = p - Cam; float L = length(v); v /= L; for (int i = 0; i < 4; i++) { vec3 w = i == 0 ? vec3(0.11, 0.60, 0.0) : i == 1 ? vec3(0.11, 0.92, 0.0) : i == 2 ? vec3(-0.165, 0.30, 0.0) : vec3(-0.172, 0.53, 0.0); vec3 o = vec3(0.150, -0.2464, 0.168) + 0.0245 * (w.x * vec3(0.8347, 0.0, -0.5508) + vec3(0.0, w.y, 0.0) + w.z * vec3(0.5508, 0.0, 0.8347)) - Cam; float t = dot(o, v), R = i == 0 ? 0.0021 : i == 1 ? 0.0013 : i == 2 ? 0.0019 : 0.0012; if (t > 0.0 && t < L && dot(o, o) - t * t < R * R) a = 0.0; } }`);
export const mercurio = F('mercurio', /* glsl */ `
    // (The planet itself, with its quarries, is a backdrop. These are the machines, and what they throw.)
    uint n = uint(id); vec3 S = nrm(vec3(-0.95, 0.10, -0.26)); float e = h1(n * 41u), hondo = 1.0 - 0.05 * q.x;
    if (e < 0.16) { // Machines at work, on the ground and just over it: each one is a light, and they double.
      uint k = uint(int(h1(n * 3u) * 9000.0)); vec3 u = esf(h2(k * 5u + 1u)); u = nrm(u + 0.010 * vec3(sin(uT * 0.5 + float(k)), cos(uT * 0.4 + float(k) * 1.7), sin(uT * 0.3 + float(k) * 2.3))); p = u * (hondo + 0.006 + 0.03 * pow(h1(k * 7u), 4.0)) + (h3(n * 9u) - 0.5) * 0.0016; float gru = ss(0.50, 0.68, n3(u * 5.0 + 3.0)); c = mix(vec3(1.0, 0.62, 0.30), TU, step(0.84, h1(k * 11u))) * (0.05 + 0.40 * gru) * mix(1.0, 0.25, ss(-0.05, 0.2, dot(u, S))); s = 0.0015; a = 0.7 * step(h1(k * 13u), q.y) * step(h1(k * 15u), 0.25 + gru) * tapa(p, 0.93); }
    else if (e < 0.44) { // Rock coming off the ground, in plumes over each quarry.
      uint k = uint(int(h1(n * 3u) * 220.0)); vec3 u = esf(h2(k * 5u + 3u)), a1 = nrm(cross(u, vec3(0.1, 1.0, 0.2))), a2 = cross(u, a1); float nace = 0.04 + 0.8 * h1(k * 7u), hay = ss(nace, nace + 0.10, q.x), t = fract(h.x + uT * 0.035 * (0.7 + 0.6 * h.z)), an = h.y * TAU, w = (0.010 + 0.10 * t) * sqrt(h.z); p = u * (hondo + 0.55 * t * t + 0.10 * t) + (a1 * cos(an) + a2 * sin(an)) * w + S * 0.35 * t * t; float vi = pow(h1(n * 29u), 7.0); c = mix(vec3(1.0, 0.60, 0.30), vec3(0.62, 0.52, 0.44), ss(0.0, 0.35, t)) * (0.10 + 0.9 * vi) * (1.0 - 0.8 * t); s = 0.0030 + 0.0045 * vi; a = 0.55 * hay * tapa(p, 0.94); }
    else { // And away: great slow streams that lean towards the Sun and open as they go.
      float t = fract(h1(n * 13u) + uT * 0.010 * (0.7 + 0.6 * h1(n * 17u))), an = h1(n * 11u) * TAU; vec3 a1 = nrm(cross(S, vec3(0.0, 1.0, 0.0))), a2 = cross(S, a1), v = a1 * cos(an) + a2 * sin(an); float d = 1.02 + 24.0 * t * t; float an2 = h1(n * 11u + 7u); p = v * (0.90 + 5.5 * t * sqrt(an2)) * mix(1.0, sqrt(an2), min(1.0, 3.0 * t)) + S * (d - 0.9); float vi = pow(h1(n * 29u), 8.0); c = mix(vec3(1.0, 0.72, 0.46), TU, step(0.90, h1(n * 23u))) * (0.07 + 0.8 * vi) * (0.35 + 0.65 * t); s = 0.0040 + 0.009 * vi + 0.006 * t; a = 0.42 * ss(0.15, 0.6, q.x) * ss(t - 0.15, t + 0.05, q.x * 1.3) * tapa(p, 0.94); }`);

/** Round a star while it is being covered: freight that comes in, and the dust of the work. q.x how much there is, q.y jets from its poles, q.z how torn apart it all is. */
export const obra = F('obra', /* glsl */ `
    uint n = uint(id); float e = h.w;
    if (q.y > 0.0 && e < 0.46) { // Matter drawn up from its poles, spreading as it goes.
      float sg = h.x < 0.5 ? 1.0 : -1.0, t = fract(h.y + uT * 0.05 * (0.7 + 0.6 * h.z)), r = (0.06 + 0.30 * t * t) * pow(h1(n * 3u), 0.7), th = h.z * TAU + 9.0 * t + uT * 0.4; p = vec3(cos(th) * r, sg * (0.98 + 6.6 * t), sin(th) * r); c = mix(vec3(1.0, 0.90, 0.76), vec3(1.0, 0.42, 0.14), t) * (0.55 * exp(-t * 2.2)) * (0.5 + 1.0 * pow(n3(vec3(th, t * 16.0 - uT * 1.2, 1.0)), 2.0)); s = 0.010 + 0.012 * t; a = 0.42 * q.y * tapa(p, 0.98);
      if (h1(n * 5u) < 0.14) { float k = floor(h.y * 3.0); th = h.z * TAU; r = 0.42 + 0.12 * k; p = vec3(cos(th) * r, sg * (1.16 + 0.30 * k), sin(th) * r) + (h3(n * 7u) - 0.5) * 0.022; c = TU * (0.25 + 0.9 * pow(0.5 + 0.5 * cos(th * 6.0 - uT * 2.0), 6.0)); s = 0.006; a = 0.6 * q.y * tapa(p, 0.98); } }
    else if (e < 0.72) { // The collectors still far from their place: each one a flat tile that turns, and flashes when it faces you.
      uint k = uint(h1(n * 11u) * 1500.0); float o1 = h1(k * 3u + 1u), o2 = h1(k * 5u + 2u), r = 1.75 + 3.6 * o1 * o1, inc = (o2 - 0.5) * 1.1, fa = h1(k * 7u + 3u) * TAU + uT * 0.16 / pow(r, 1.5), nd = h1(k * 9u + 4u) * TAU; vec3 w = vec3(cos(fa), 0.0, sin(fa)) * r; w.yz *= rot(inc); w.xz *= rot(nd);
      vec3 N = nrm(-w + (h3(k * 13u) - 0.5) * r * 0.9), U = nrm(cross(N, vec3(0.1, 1.0, 0.2))), V = cross(N, U); vec2 g = (vec2(h.x, h.y) - 0.5) * 2.0; float ta = 0.016 + 0.034 * h1(k * 15u), bo = ss(0.80, 0.96, max(abs(g.x), abs(g.y))); p = w + (U * g.x + V * g.y) * ta; float br = pow(abs(dot(N, nrm(Cam - w))), 24.0), sol = 0.5 + 0.5 * dot(N, nrm(-w));
      c = mix(vec3(1.0, 0.70, 0.40), vec3(1.0, 0.92, 0.80), br) * (0.05 * sol + 0.10 * bo + 0.34 * br); s = 0.0032; a = 0.7 * step(h1(k * 19u), 0.6) * ss(o2, o2 + 0.12, q.x * 1.12) * tapa(p, 1.0) * ss(0.7, 1.7, length(w - Cam)); if (q.z > 0.0) { p += (h3(k * 17u) - 0.5) * 1.6 * q.z; c *= mix(vec3(1.0), vec3(0.34, 0.13, 0.07), q.z); } }
    else { vec3 u = esf(h.xy); float r = 1.28 + 1.5 * h.z * h.z; u.xz *= rot(uT * 0.08 / r); p = u * r; float vi = pow(h1(n * 31u), 9.0); c = mix(vec3(1.0, 0.62, 0.30), TU, step(0.9, h1(n * 37u))) * (0.02 + 0.8 * vi) * mix(1.0, 0.45, h1(n * 53u)); s = 0.0030 + 0.0030 * vi; a = 0.45 * q.x * tapa(p, 1.0) * ss(0.25, 0.9, length(p - Cam)) * step(h1(n * 57u), 0.55); if (q.z > 0.0) { p += (h3(uint(int(h1(n * 3u) * 900.0)) * 5u) - 0.5) * 3.0 * q.z; c = mix(c, vec3(1.0, 0.24, 0.08) * 0.07, q.z); } }`);

/** Stars, going by. q.x how fast (they stretch), q.y how much the sky bends towards the front and changes colour, q.z how many are still on,
 * q.w the beam that pushes from behind (along -z … 0). uMano: they go out where the hand is. */
export const campo = F('campo', /* glsl */ `
    uint n = uint(id);
    if (q.w > 0.0 && h.w < 0.16) { float z = -pow(h.x, 1.8) * 42.0 - 0.02, r = 0.62 * sqrt(h.y) * (1.0 + 0.004 * z) * (0.35 + 0.65 * h1(n * 3u)), th = h.z * TAU; p = vec3(cos(th) * r, sin(th) * r, -z * -1.0); c = mix(vec3(0.90, 1.0, 0.96), TU, h.y) * 0.045 * (0.5 + 1.2 * pow(0.5 + 0.5 * cos(z * 3.0 + uT * 9.0), 8.0)) * q.w; s = 0.010; a = 0.40 * ss(0.3, 1.6, length(p - Cam)); return; }
    int gr = q.x > 0.02 ? 72 : 1; uint m = uint(id / gr); vec3 u = h3(m * 3u + 1u) - 0.5; vec3 w = u * vec3(30.0, 22.0, 64.0); w.z = mod(w.z + uT * q.x * 6.5 + b * q.x * 1.2, 64.0) - 40.0; if (gr > 1 && length(w.xy) < 1.35) w.xy *= 1.35 / max(length(w.xy), 0.05); vec3 o = vec3(Cam.x, Cam.y, 0.0); float f = gr > 1 ? (float(id % gr) + h1(n * 43u)) / float(gr) : 0.0; /* (a trail is one stroke of light, never a row of dots) */ w.z += f * q.x * 2.3 * (gr > 1 ? 1.0 : 0.0);
    // The faster, the more the sky gathers ahead (that is -z), and the bluer.
    vec3 v = w - vec3(0.0, 0.0, Cam.z); float L = length(v), cs = -v.z / max(L, 1e-4), be = 0.72 * q.y, c2 = (cs + be) / (1.0 + be * cs), sn = rz(1.0 - c2 * c2); vec2 xy = nrm(vec3(v.xy, 0.0)).xy; v = vec3(xy * sn, -c2) * L; p = vec3(Cam.xy, Cam.z) + v; float dop = q.y * c2;
    float mg = pow(h1(m * 5u), 10.0), hu = h1(m * 7u); vec3 co = mix(vec3(1.0, 0.68, 0.42), vec3(0.72, 0.84, 1.0), hu); co = mix(co, dop > 0.0 ? vec3(0.42, 0.66, 1.0) : vec3(1.0, 0.24, 0.10), min(abs(dop) * 1.15, 1.0)); float br = (0.10 + 3.2 * mg) * (1.0 + 1.4 * max(dop, 0.0)) * mix(1.0, 0.55, max(-dop, 0.0)) * (gr > 1 ? (1.0 - f) * 0.30 : 1.0);
    // Someone turns it off.
    float az = h1(m * 11u), on = ss(az * 0.94, az * 0.94 + 0.06, q.z); float ca = uMano.w > 0.0 ? dot(nrm(p - Cam), uMano.xyz) : -1.0; on *= 1.0 - 0.96 * ss(cos(0.36), cos(0.17), ca) * uMano.w; c = co * br * on; s = (0.012 + 0.020 * mg) * (0.5 + 0.035 * L); a = 0.8 * (gr > 1 ? ss(3.0, 8.0, L) : ss(0.5, 3.0, L)) * ss(-39.0, -20.0, w.z) * ss(1.0, 0.72, length(w.xy / vec2(15.0, 11.0))) * (gr > 1 ? 1.0 : step(h1(n * 41u), 0.16));`);

/** Those who watch over a world and leave it alone: a cage of small lights, a long way round it. q.x how many of them there are, q.y how quiet. */
export const vigias = F('vigias', /* glsl */ `
    uint n = uint(id); float e = h.w;
    if (e < 0.55) { float N = 420.0, k = floor(h1(n * 3u) * N), z = 1.0 - 2.0 * (k + 0.5) / N, th = k * 2.39996; vec3 d = vec3(rz(1.0 - z * z) * cos(th), z, rz(1.0 - z * z) * sin(th)); d.xz *= rot(uT * 0.006); vec3 a1 = nrm(cross(d, vec3(0.1, 1.0, 0.2))), a2 = cross(d, a1); vec3 o = d * 1.62; float an = h.x * TAU, r = 0.0125; if (h.y < 0.6) p = o + (a1 * cos(an) + a2 * sin(an)) * r; else p = o + (a1 * cos(floor(h.x * 6.0) / 6.0 * TAU) + a2 * sin(floor(h.x * 6.0) / 6.0 * TAU)) * r * h.z; bool pun = h.y > 0.94; if (pun) p = o + bola(h.xyz) * 0.0016; c = pun ? TU * 2.2 * (0.5 + 0.5 * sin(uT * 0.8 + k)) : vec3(0.52, 0.86, 0.80) * 0.22; s = 0.0013; a = 0.8 * step(h1(uint(int(k)) + 5u), q.x) * tapa(p, 1.0); }
    else if (e < 0.75) { // The thread of the fence: from each one to its neighbours.
      float N = 420.0, k = floor(h1(n * 3u) * N), j = k + (h.y < 0.33 ? 21.0 : h.y < 0.66 ? 34.0 : 13.0); if (j > N - 1.0) j = k; float z = 1.0 - 2.0 * (k + 0.5) / N, z2 = 1.0 - 2.0 * (j + 0.5) / N; vec3 d = vec3(rz(1.0 - z * z) * cos(k * 2.39996), z, rz(1.0 - z * z) * sin(k * 2.39996)), d2 = vec3(rz(1.0 - z2 * z2) * cos(j * 2.39996), z2, rz(1.0 - z2 * z2) * sin(j * 2.39996)); p = nrm(mix(d, d2, h.x)) * 1.62; p.xz *= rot(uT * 0.006); c = TU * 0.10; s = 0.0012; a = 0.6 * q.x * tapa(p, 1.0); }
    else { vec3 u = esf(h.xy); p = u * (14.0 + 20.0 * h.z); float vi = pow(h1(n * 5u), 12.0); c = mix(vec3(1.0, 0.76, 0.52), vec3(0.68, 0.82, 1.0), h1(n * 7u)) * (0.10 + 3.0 * vi); s = 0.030 + 0.040 * vi; a = 0.6 * tapa(p, 1.0); }`);

/** Galaxies, and what grows among them. Ours is at the origin. q.x how far we have reached, q.y how far they have been carried away,
 * q.z how far the others have reached (from the right), q.w how much of all this is left. */
export const cosmos = F('cosmos', /* glsl */ `
    uint blo = uint(id / 760), n = uint(id); vec3 u = h3(blo * 3u + 5u) - 0.5; vec3 g = u * vec3(26.0, 14.0, 26.0); g += flujo(g * 0.26) * 1.5; if (blo < 6u) g = vec3(0.0); else if (length(g) < 1.5) g = nrm(g + 0.01) * (1.5 + length(g)); float r0 = length(g), az = h1(blo * 7u + 3u); if (blo > 5u && blo < 30u) { g = nrm(u) * (1.2 + 1.3 * az); r0 = length(g); }
    // Whoever is far enough goes, and reddens, and does not come back.
    float le = ss(1.6, 12.0, r0), ex = 1.0 + q.y * (0.25 + 3.4 * le); vec3 o = g * ex; float T = blo < 6u ? 0.42 : 0.13 + 0.62 * pow(h1(blo * 11u), 4.0); vec3 ej = nrm(h3(blo * 13u) - 0.5 + vec3(0.0, 0.01, 0.0)), a1 = nrm(cross(ej, vec3(0.3, 0.2, 0.9))), a2 = cross(ej, a1); if (blo < 6u) { ej = nrm(vec3(0.25, 1.0, 0.35)); a1 = nrm(cross(ej, vec3(0.0, 0.0, 1.0))); a2 = cross(ej, a1); }
    float br; vec3 e = espiral(h, n, blo < 6u ? 0.1 : az, br); p = o + (a1 * e.x + ej * e.y + a2 * e.z) * T; vec3 col = mix(mix(vec3(1.0, 0.72, 0.46), vec3(0.55, 0.70, 1.0), ss(0.05, 0.5, length(e))), vec3(1.0, 0.82, 0.62), step(0.86, az)); c = col * br * 0.55; s = 0.0075 + 0.012 * T; a = 0.62;
    // Ours, and theirs: the light of all of it, put to use. Where they meet, a wall.
    vec3 OT = vec3(9.5, 1.8, -3.0); float da = r0 + 0.8 * (az - 0.5), db = length(g - OT) + 0.8 * (h1(blo * 17u) - 0.5), mio = ss(q.x, q.x - 0.9, da) * step(length(g), length(g - OT) + 0.0), suyo = ss(q.z, q.z - 0.9, db) * step(length(g - OT), length(g)); vec3 gr = vec3(dot(c, vec3(0.42)));
    c = mix(c, gr * vec3(0.22, 1.0, 0.74) * 2.0, mio * 0.95); c = mix(c, gr * vec3(1.0, 0.62, 0.20) * 2.0, suyo * 0.95);
    float ro = sat(q.y * le * 1.5); c = mix(c, vec3(1.0, 0.13, 0.04) * dot(c, vec3(0.4)), ro) * (1.0 - 0.85 * sat(q.y * le * 1.2 - 0.35)); float vivo = 1.0 - (1.0 - q.w) * ss(0.0, 1.0, r0 * 1.2); c *= vivo;
    float w = h1(n * 19u);
    if (w < 0.13) { // Threads: a ship on its way to every one of them, from the one before.
      vec3 A = blo < 260u ? vec3(0.0) : (h3((blo % 200u + 30u) * 3u + 5u) - 0.5) * vec3(26.0, 14.0, 26.0); bool su = length(g - OT) < length(g); if (su) A = OT; float t = h.x, lim = su ? q.z : q.x; vec3 z = mix(A, g, t) * ex; float dt2 = su ? length(mix(A, g, t) - OT) : length(mix(A, g, t)); p = z + (h3(n * 23u) - 0.5) * 0.012; float pu = exp(-pow((dt2 - lim) * 1.3, 2.0)); c = (su ? vec3(1.0, 0.70, 0.30) : TU) * (0.045 + 1.5 * pu) * (1.0 - ro) * q.w; s = 0.0050; a = (dt2 < lim ? 0.5 : 0.0) * ss(0.7, 2.4, length(p - Cam)); }
    else if (w < 0.17 && min(q.x, q.z) > 0.0) { // The wall between.
      vec3 nn = nrm(OT), a3 = nrm(cross(nn, vec3(0.0, 1.0, 0.0))), a4 = cross(nn, a3); float R = 7.0 * sqrt(h.x), th = h.y * TAU; vec3 z = OT * 0.5 + (a3 * cos(th) + a4 * sin(th)) * R; float hay = ss(0.0, 0.9, min(q.x, q.z) - length(z)); p = z * ex; c = mix(TU, vec3(1.0, 0.70, 0.30), step(0.5, h.z)) * (0.10 + 0.55 * pow(n3(z * 1.6 + uT * 0.12), 3.0) * 2.0) * hay * q.w * (1.0 - 0.8 * ss(0.0, 0.6, q.y)); s = 0.016; a = 0.5; }
    a *= ss(0.05, 0.9, length(p - Cam));`);

/** What a mind made of shells says to itself: messages from one shell to another. q.x how much, q.y how cold. */
export const mensajes = F('mensajes', /* glsl */ `
    uint n = uint(id); float R[6] = float[6](2.0, 3.1, 4.6, 6.6, 9.2, 12.6); int gr = 24; uint m = uint(id / gr); float f = float(id % gr) / float(gr - 1); int k = int(h1(m * 3u) * 5.0); vec3 A = esf(h2(m * 5u)), B = nrm(A + (h3(m * 7u) - 0.5) * 0.7); bool sale = h1(m * 11u) < 0.6; float t = fract(h1(m * 13u) + uT * (0.10 + 0.10 * h1(m * 17u))) - f * 0.05; if (!sale) t = 1.0 - t; t = clamp(t, 0.0, 1.0); p = mix(A * R[k], B * R[k + 1], t); vec3 co = k < 2 ? vec3(1.0, 0.72, 0.42) : k < 4 ? vec3(1.0, 0.42, 0.40) : vec3(0.42, 0.62, 1.0); c = mix(co, TU, 0.35) * pow(1.0 - f, 2.0) * 1.1 * q.x; s = 0.0070 + 0.0011 * R[k]; a = 0.55 * tapa(p, 1.0) * ss(0.1, 0.9, length(p - Cam));`);

/** The last power stations: a ring of them round a hole that turns (each goes out like an ember, not like a lamp). The hole itself is ray traced (radius of its horizon: 1). q.x how many, q.y what falls in and what comes out. */
export const centrales = F('centrales', /* glsl */ `
    uint n = uint(id); float e = h.w; mat2 inc = rot(0.24);
    if (e < 0.50) { float N = 34.0, k = floor(h.x * N); uint uk = uint(int(k)); float fa = k / N * TAU + uT * 0.05, r = 9.0 + 1.2 * sin(k * 2.4); vec3 o = vec3(cos(fa) * r, 0.25 * sin(k * 1.7), sin(fa) * r), a1 = nrm(o), a2 = vec3(-a1.z, 0.0, a1.x), a3 = vec3(0.0, 1.0, 0.0); vec3 v; float an = h.y * TAU; if (h.z < 0.5) { float R = 0.24 + 0.13 * floor(h1(n * 3u) * 3.0); v = (a2 * cos(an) + a3 * sin(an)) * R + a1 * (h1(n * 5u) - 0.5) * 0.05; c = vec3(0.60, 0.76, 1.0) * 0.22 + TU * pow(0.5 + 0.5 * cos(an * 3.0 - uT), 14.0) * 0.8; } else { v = (a1 * (h.y - 0.5) * 1.5) + (h3(n * 7u) - 0.5) * 0.07; c = (hv(floor(v * 40.0) + k) > 0.72 ? vec3(1.0, 0.76, 0.46) * 1.3 : vec3(0.05, 0.06, 0.08)); } p = o + v; float hu = h1(uk + 5u) * 0.90, vi = ss(hu, hu + 0.10, q.x); c *= mix(vec3(1.0, 0.30, 0.08), vec3(1.0), vi); s = 0.0090; a = 0.65 * vi; }
    else if (e < 0.72) { // A thread down to the edge of the hole, and back with more than it took.
      float N = 34.0, k = floor(h.x * N), fa = k / N * TAU + uT * 0.05, r = 9.0 + 1.2 * sin(k * 2.4), t = h.y, ra = mix(r, 1.9, t), th = fa + 1.5 * t * t; bool vuelve = h.z > 0.5; if (vuelve) th = fa + 1.5 + 1.1 * (1.0 - t); p = vec3(cos(th) * ra, 0.25 * sin(k * 1.7) * (1.0 - t), sin(th) * ra) + (h3(n * 3u) - 0.5) * 0.02; float co = pow(0.5 + 0.5 * cos(TAU * (t * 2.0 + (vuelve ? 1.0 : -1.0) * uT * 0.35 + k * 0.37)), 260.0) * 1.8; c = (vuelve ? vec3(0.85, 1.0, 0.96) * 1.8 : vec3(1.0, 0.45, 0.18) * 0.8) * (0.03 + co) * q.y; float hu = h1(uint(int(k)) + 5u) * 0.90; s = 0.0085; a = 0.5 * ss(hu + 0.03, hu + 0.10, q.x); }
    else { float r = 3.0 + 11.0 * h.x * h.x, th = h.y * TAU + uT * 1.2 / pow(r, 1.5) * 3.0; p = vec3(cos(th) * r, (h.z - 0.5) * 0.10 * r * 0.4, sin(th) * r); c = fuego(0.20 + 0.5 * (1.0 - h.x)) * 0.08; s = 0.010; a = 0.4; }
    p.xy *= inc; vec3 v2 = p - Cam; float L = length(v2); v2 /= L; float t2 = -dot(Cam, v2); if (t2 > 0.0 && t2 < L) a *= ss(2.55, 2.95, length(Cam + v2 * t2)); a *= ss(2.0, 7.0, L);`);

/** The machine that makes a universe: rings that tighten round one place. q.x how tight, q.y how much of it is there, q.z how big the bubble is (nothing goes in front of it). */
export const fragua = F('fragua', /* glsl */ `
    uint n = uint(id);
    if (h.w < 0.62) { float k = floor(h.x * 9.0); uint uk = uint(int(k)); vec3 ej = nrm(vec3(sin(k * 2.4) * 0.9, 0.35, cos(k * 2.4) * 0.9)), a1 = nrm(cross(ej, vec3(0.3, 0.9, 0.2))), a2 = cross(ej, a1); float R = mix(4.4 + 0.5 * k, 1.30 + 0.24 * k, q.x), th = h.y * TAU + uT * (0.10 + 0.8 * q.x * q.x) * (k * 0.5 - 3.0) * 0.3, pi = floor(h.y * 60.0); p = (a1 * cos(th) + a2 * sin(th)) * R + ej * (h3(n * 3u).x - 0.5) * 0.03 + (h3(n * 5u) - 0.5) * 0.008; float co = pow(0.5 + 0.5 * cos(th * 3.0 + uT * 2.0), 16.0); c = mix(vec3(0.50, 0.70, 1.0) * 0.16, TU, 0.2) + TU * co * 0.9 + vec3(1.0, 0.8, 0.5) * step(0.965, h1(n * 7u)) * 0.9; s = 0.0070; a = 0.55 * q.y * ss(1.2, 3.4, length(p - Cam)); }
    else { // All that is left, poured into one point.
      vec3 u = esf(h.xy); float t = fract(h.z + uT * 0.16 * (0.4 + q.x)), r = 8.0 * pow(1.0 - t, 1.7) + 0.03; float pi = floor(h1(n * 5u) * 200.0); u = esf(h2(uint(int(pi)) * 3u)); p = u * r + (h3(n * 11u) - 0.5) * 0.03 * r; c = mix(vec3(0.55, 0.75, 1.0), vec3(1.0, 0.92, 0.80), t) * (0.05 + 0.9 * t * t) * q.x; s = 0.0060; a = 0.5 * q.y; }
    if (q.z > 0.01) { a *= tapa(p, q.z); a *= ss(q.z, q.z * 1.02 + 0.01, length(p)); }`);

/** A universe: the web, warm. q.x how far it has grown (1), q.y how hot it still is, q.w its size. */
export const red = F('red', /* glsl */ `
    float br; trama(h, id, p, br); vec3 n = nrm(p); float r = length(p); c = mix(vec3(1.0, 0.50, 0.20), vec3(0.55, 0.50, 1.0), ss(0.25, 1.0, r + 0.25 * h.y)) * (0.8 * min(br, 0.5) + 0.12 * br) * ss(0.3, 2.2, length(p * q.x * q.w - Cam)); a = 0.55;
    vec3 lisa = bola(h.xyz); float rayo = n3(nrm(lisa) * 7.0 + 3.0), jun = 1.0 - ss(0.0, 1.0, q.y); vec3 jo = lisa * (0.80 + 0.35 * h.w) + flujo(lisa * 3.0 + 4.0) * 0.07; p = mix(jo, p, jun); c = mix(mix(vec3(1.0, 0.52, 0.22), vec3(0.95, 0.72, 0.70), n3(lisa * 2.6 + 9.0)) * 0.16 * (0.10 + 1.9 * pow(n3(lisa * 5.0 + 0.6 * flujo(lisa * 4.0)), 3.0) + 0.6 * pow(rayo, 4.0)), c, jun); p *= max(q.x, 0.0001) * q.w; s = 0.0055 * q.w;`);

/** Universes, side by side. Number 0 is the one we made, at the origin. q.x how many are seen, q.y the light inside the first. */
export const burbujas = F('burbujas', /* glsl */ `
    float e = fract(h.w * 13.0), w = fract(h.w * 173.0); uint n = uint(id); int i = e < 0.24 ? 0 : e < 0.38 ? 1 : 2 + int(h1(n * 3u + 1u) * 170.0); vec4 B = i == 0 ? vec4(0.0, 0.0, 0.0, 1.30) : i == 1 ? vec4(1.2, 2.5, 6.4, 3.0) : vec4(0.0); if (i > 1) { vec3 u = h3(uint(i) * 5u + 3u) * 2.0 - 1.0; vec3 o = u * vec3(26.0, 14.0, 24.0) + vec3(0.0, 0.0, -9.0); if (length(o) < 6.0) o = nrm(o) * (6.0 + length(o)); B = vec4(o + vec3(sin(uT * 0.05 + float(i)), cos(uT * 0.04 + float(i) * 2.0), 0.0) * 0.3, 0.4 + 2.1 * pow(h1(uint(i) + 9u), 3.0)); }
    float R = B.w * (i > 0 ? ss(0.0, 1.0, q.x * 1.6 - h1(uint(i) + 40u) * 0.6) : 1.0), tono = h1(uint(i) + 21u); vec3 u = esf(vec2(h.x, h.y));
    if (w < 0.40 || i > 1 && w < 0.74) { vec3 lat = u * (1.0 + 0.018 * sin(uT * 0.9 + u.y * 4.0 + float(i))); p = B.xyz + lat * R; float bo = 1.0 - abs(dot(u, nrm(Cam - p))); vec3 pi = iris(bo * 1.1 + tono + 0.35 * n3(u * 2.2 + uT * 0.05)); if (i == 0) pi = mix(pi, vec3(1.0, 0.76, 0.5), 0.6); if (i == 1) pi = mix(pi, TU, 0.45); c = pi * (0.018 + 1.25 * pow(bo, 4.5)) * (i > 1 ? 6.0 : 1.0); s = 0.0052 * (0.5 + R); a = 0.55; }
    else if (i < 2) { float br; trama(h, id, p, br); p = B.xyz + p * R * 0.90; c = (i == 0 ? mix(vec3(1.0, 0.56, 0.26), vec3(1.0, 0.80, 0.60), h.y) : mix(TU, vec3(0.5, 0.7, 1.0), h.y)) * br * 0.42; s = 0.0048 * R; a = 0.62; }
    else { p = B.xyz + bola(h.xyz) * R * 0.9; float d = n3(p * (1.5 + 3.0 * tono) + float(i)); c = iris(tono + 0.3) * ss(0.4, 0.85, d) * 0.9; s = 0.013; a = 0.3; }`);
