/** What the forms and the backdrops share. */

/** The arms of our galaxy: how much of one there is at radius r (0 … 3) and angle th. */
export const BRAZOS = /* glsl */ `
  float brazo(float r, float th) { float a = 2.0 * th - 5.4 * log(r + 0.22) , c = 0.5 + 0.5 * cos(a), d = 0.5 + 0.5 * cos(a * 2.0 + 1.1); return (pow(c, 2.6) * 0.82 + 0.30 * pow(d, 4.0) * smoothstep(0.7, 1.6, r)) * smoothstep(0.18, 0.62, r); }
`;
/** How many neurons are near enough to be yours. */
export const SOMAS = 48;
/** How many cities there are light threads between. */
export const NCIU = 120;

/** What several forms share: their uniforms, being behind a ball, the web of a universe. */
export const PROPIO = /* glsl */ `
  uniform sampler2D tCerP, tCerN, tCiudades;
  /** The neurons near you, and how lit each one is. Your thought: its nine lights, about radius 1. */
  uniform vec4 uSoma[${SOMAS}];
  uniform vec3 uFigura[9];
  /** 0 if the ball of radius R round the origin is between the camera and p. */
  float tapa(vec3 p, float R) { vec3 v = p - Cam; float L = length(v); v /= max(L, 1e-5); float t = -dot(Cam, v); if (t < 0.0 || t > L) return 1.0; vec3 c = Cam + v * t; return dot(c, c) < R * R ? 0.0 : 1.0; }
  ${BRAZOS}
  /** A web of light in a ball of radius 1: nodes on a loose grid, straight threads between them. */
  vec3 nudo(vec3 g) { uint n = uint(int(g.x) + 64) * 7919u ^ uint(int(g.y) + 64) * 104729u ^ uint(int(g.z) + 64) * 1299709u; return (g + (h3(n) - 0.5) * 0.95) * 0.27; }
  void trama(vec4 h, int id, out vec3 p, out float br) {
    uint n = uint(id); vec3 u = bola(h3(n * 3u + 1u)); vec3 g = floor(u / 0.27 + 0.5); float w = fract(h.w * 17.0); int e = int(fract(h.w * 101.0) * 6.0);
    vec3 v = e == 0 ? vec3(1, 0, 0) : e == 1 ? vec3(0, 1, 0) : e == 2 ? vec3(0, 0, 1) : e == 3 ? vec3(1, 1, 0) : e == 4 ? vec3(0, 1, 1) : vec3(1, 0, 1);
    vec3 A = nudo(g), B = nudo(g + v); float k = h.x; k = k < 0.5 ? 2.0 * k * k : 1.0 - 2.0 * (1.0 - k) * (1.0 - k); vec3 el = (h3(n * 7u + 3u) - 0.5); float ancho = 0.004 + 0.016 * pow(abs(k - 0.5) * 2.0, 6.0);
    p = mix(A, B, k) + flujo(mix(A, B, k) * 5.0) * 0.006 * (1.0 - pow(abs(2.0 * k - 1.0), 2.0)) + el * ancho * (0.3 + h.y); br = 0.22 + 1.6 * pow(abs(k - 0.5) * 2.0, 6.0) * (0.4 + h.z);
    if (w < 0.22) { p = A + bola(h3(n * 5u + 2u)) * 0.040 * h.y; br = 1.1; } br *= 1.0 - ss(0.94, 1.04, length(p));
  }
  /** A small spiral galaxy, radius about 1, in the plane y = 0. */
  vec3 espiral(vec4 h, uint n, float az, out float bri) {
    float r = -log(1.0 - h.x * 0.95) * 0.34, bu = step(h1(n + 77u), 0.20), k = floor(h.y * 2.0), th = k * PI + 2.6 * log(r + 0.12) * (az < 0.5 ? 1.0 : -1.0) + (h.z - 0.5) * (h.z - 0.5) * sign(h.z - 0.5) * 3.4;
    vec3 p = vec3(cos(th) * r, (h.w - 0.5) * 0.06, sin(th) * r); if (bu > 0.5 || az > 0.86) p = bola(vec3(h.x, h.y, h.z)) * (az > 0.86 ? 0.55 * h.w : 0.16 * h.w); bri = exp(-r * 1.6) + bu * 0.8; return p;
  }
`;
