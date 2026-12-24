/** A brain, for the oven (from Vida, src/formas/siete.ts). */
export const SDF_CEREBRO = /* glsl */ `
  float pliegue(vec3 p) { vec3 w = p * 3.4 + 1.1 * vec3(n3(p * 2.6), n3(p * 2.6 + 9.0), n3(p * 2.6 + 19.0)) * 2.0; return abs(sin(w.x * 1.2 + sin(w.y * 1.5) * 1.3) * cos(w.z * 1.25 + sin(w.x) * 1.2)); }
  float sdf(vec3 p) {
    vec3 q = vec3(abs(p.x) - 0.34, p.y - 0.08, p.z);
    float d = elip(q - vec3(0.02, 0.10 - 0.10 * q.z * q.z, 0.0), vec3(0.40, 0.56, 0.98));
    d = smin(d, elip(q - vec3(0.12, -0.26, 0.20), vec3(0.30, 0.24, 0.50)), 0.12);
    d = max(d, -(abs(p.x) - 0.016));
    d += 0.055 * (1.0 - ss(0.0, 0.30, pliegue(p))) ;
    float ce = elip(vec3(abs(p.x) - 0.20, p.y + 0.42, p.z + 0.60), vec3(0.34, 0.21, 0.30)) + 0.014 * sin(p.y * 70.0);
    float tr = cap(p, vec3(0.0, -0.22, -0.18), vec3(0.0, -0.92, -0.42), 0.13, 0.085);
    return min(min(d, ce), tr);
  }
  float region(vec3 p) { return 1.0 - ss(0.0, 0.30, pliegue(p)); }`;
