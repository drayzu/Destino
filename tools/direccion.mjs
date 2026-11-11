// Dirección: the guards on how the camera is directed (CAMARA.md), beside the ones on how it is made
// (guardias.mjs: jumps, jolts, seams). They read the camera as a function of the beat, act by act, and
// say where it does what a director would not:
//
//   vaivén      it pulls away from a place and comes back to the same place (a yo-yo of scale);
//   repetido    the same wide shot twice in one act (out to the same view from the same side);
//   lente       the lens opens and closes and opens (or the other way) within a few beats;
//   cabeceo     the gaze turns away and straight back (a short, odd look), measured against the way the
//               camera travels: looking at a world while going round it and then ahead again is not one;
//   zigzag      the way it travels turns and straight back;
//   ida-vuelta  the camera itself goes somewhere and straight back;
//   vacío       (with --imagen: it draws, a few minutes) the picture almost black for beats on end.
//
//   node tools/direccion.mjs [--desde 0 --hasta 449] [--imagen] [--traza]     (PUERTO=5213 by default)
//
// --traza prints, per act, the scale (log10 of the distance to what it frames) and the lens every beat:
// the shape of the journey at a glance. Exit code 1 if it finds anything in the range that
// is not in tools/direccion-aceptados.json (act, kind, beat ±3, and the reason it was accepted).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i < 0 ? d : process.argv[i + 1];
};
const has = (k) => process.argv.includes(`--${k}`);
const DESDE = Number(arg('desde', '0'));
const HASTA = Number(arg('hasta', '1e9'));
const H = 0.1;
// What counts (change them here, with a reason in CAMARA.md).
const VAIVEN = 0.8; // decades it must pull away, and come back, to be a yo-yo
const MISMO = 0.35; // «the same place»: as far apart as this much of how far it pulled away
const LENTE = 6; // degrees the lens must change each way
const LENTE_VENTANA = 14; // beats within which it opens and closes
const CABECEO = 14; // degrees the gaze must turn away
const ZIGZAG = 25; // degrees its way must turn away
const VUELVE = 0.35; // and come back to within this much of that
const VACIO_LUZ = 1.2; // mean light (0..255) under which the picture is «almost black»
const VACIO_LARGO = 2.5; // beats

const run = (expr) => {
  const out = execFileSync('node', [new URL('./chasis.mjs', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'), expr], { encoding: 'utf8', maxBuffer: 1 << 28 });
  let v = JSON.parse(out.trim().split('\n').pop());
  if (typeof v === 'string') v = JSON.parse(v);
  return v;
};
const actos = run(`viaje.muestras(${H})`);
const avisos = [];
const aviso = (b, acto, tipo, que) => {
  if (b >= DESDE && b <= HASTA) avisos.push([+b.toFixed(1), acto, tipo, que]);
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const ang = (a, b) => (Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180) / Math.PI;

const norm = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return l > 1e-300 ? [a[0] / l, a[1] / l, a[2] / l] : null;
};
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** g turned by the smallest turn that takes direction a to direction b (Rodrigues). */
function llevar(g, a, b) {
  const e = cruz(a, b);
  const s = Math.hypot(e[0], e[1], e[2]);
  const c = punto(a, b);
  if (s < 1e-9) return g;
  const k = [e[0] / s, e[1] / s, e[2] / s];
  const kxg = cruz(k, g);
  const kg = punto(k, g);
  return [0, 1, 2].map((i) => g[i] * c + kxg[i] * s + k[i] * kg * (1 - c));
}

/** The turning points of a series that stand out by at least `prom` on both sides: [index, value, +1 peak | -1 valley]. */
function extremos(v, prom) {
  const out = [];
  let iMin = 0;
  let iMax = 0;
  let dir = 0;
  for (let i = 1; i < v.length; i++) {
    if (v[i] > v[iMax]) iMax = i;
    if (v[i] < v[iMin]) iMin = i;
    if (dir >= 0 && v[iMax] - v[i] >= prom) {
      out.push([iMax, v[iMax], 1]);
      dir = -1;
      iMin = i;
    } else if (dir <= 0 && v[i] - v[iMin] >= prom) {
      out.push([iMin, v[iMin], -1]);
      dir = 1;
      iMax = i;
    }
  }
  return out;
}

for (const a of actos) {
  const n = a.s.length / 13;
  const p = (i) => a.s[i * 13];
  const pos = (i) => [a.s[i * 13 + 1], a.s[i * 13 + 2], a.s[i * 13 + 3]];
  const mira = (i) => [a.s[i * 13 + 4], a.s[i * 13 + 5], a.s[i * 13 + 6]];
  const fov = Array.from({ length: n }, (_, i) => a.s[i * 13 + 10]);
  const d = Array.from({ length: n }, (_, i) => a.s[i * 13 + 11]);
  const ld = d.map((x) => Math.log10(Math.max(x, 1e-300)));
  const en = (i) => a.inicio + p(i);
  // (the way it travels at each sample; null where it hardly moves)
  const via = Array.from({ length: n }, (_, i) => {
    const [x, y] = [pos(Math.max(0, i - 1)), pos(Math.min(n - 1, i + 1))];
    const v = [y[0] - x[0], y[1] - x[1], y[2] - x[2]];
    return Math.hypot(v[0], v[1], v[2]) > 0.004 * d[i] ? norm(v) : null;
  });
  /** The gaze at sample j as seen from sample i's way (the turn of the way taken out). */
  // (only where it flies looking where it goes: a camera that orbits or backs away has no «ahead»)
  const vuela = (i) => via[i] && ang(mira(i), via[i]) < 95;
  const miraDesde = (i, j) => (vuela(i) && vuela(j) ? llevar(mira(j), via[j], via[i]) : mira(j));

  if (has('traza')) {
    const cada = Math.round(1 / H);
    const linea = [];
    for (let i = 0; i < n; i += cada) linea.push(`${ld[i].toFixed(1)}/${Math.round(fov[i])}`);
    console.log(`${a.id} @${a.inicio.toFixed(1)}  ${linea.join(' ')}`);
  }

  // The scale: far peaks between two near valleys.
  const ex = extremos(ld, VAIVEN);
  const picos = [];
  for (let k = 1; k < ex.length - 1; k++) {
    if (ex[k][2] !== 1) continue;
    const [i0, i1, i2] = [ex[k - 1][0], ex[k][0], ex[k + 1][0]];
    const sep = dist(pos(i0), pos(i2));
    if (sep < MISMO * d[i1]) aviso(en(i1), a.id, 'vaivén', `se aleja ${(ld[i1] - ld[i0]).toFixed(1)} décadas (${en(i0).toFixed(1)}→${en(i1).toFixed(1)}) y vuelve al mismo lugar en ${en(i2).toFixed(1)}`);
  }
  for (const e of ex) if (e[2] === 1) picos.push(e[0]);
  // (the first and last samples count as wide shots too when the act starts or ends far)
  for (let x = 0; x < picos.length; x++)
    for (let y = x + 1; y < picos.length; y++) {
      const [i, j] = [picos[x], picos[y]];
      if (Math.abs(ld[i] - ld[j]) < 0.4 && dist(pos(i), pos(j)) < 0.6 * Math.max(d[i], d[j]) && ang(mira(i), mira(j)) < 35)
        aviso(en(j), a.id, 'repetido', `el mismo plano general que en ${en(i).toFixed(1)} (escala ${ld[j].toFixed(1)})`);
    }

  // The lens: opens and closes (or closes and opens) within a few beats.
  const fx = extremos(fov, LENTE);
  for (let k = 1; k < fx.length - 1; k++) {
    const largo = p(fx[k + 1][0]) - p(fx[k - 1][0]);
    if (largo <= LENTE_VENTANA) aviso(en(fx[k][0]), a.id, 'lente', `${Math.round(fx[k - 1][1])}°→${Math.round(fx[k][1])}°→${Math.round(fx[k + 1][1])}° en ${largo.toFixed(1)} compases`);
  }

  // The gaze and the camera itself: away and straight back.
  for (const w of [0.5, 1.0, 1.5]) {
    const k = Math.round(w / H);
    for (let i = 0; i + 2 * k < n; i++) {
      const g = ang(mira(i), miraDesde(i, i + k));
      if (vuela(i) && vuela(i + k) && vuela(i + 2 * k)) {
        const z = ang(via[i], via[i + k]);
        if (z > ZIGZAG && ang(via[i], via[i + 2 * k]) < VUELVE * z) aviso(en(i + k), a.id, 'zigzag', `el rumbo gira ${z.toFixed(0)}° y vuelve en ${(2 * w).toFixed(0)} compases`);
      }
      if (g > CABECEO && ang(mira(i), miraDesde(i, i + 2 * k)) < VUELVE * g && ang(mira(i), mira(i + 2 * k)) < 2 * VUELVE * g) aviso(en(i + k), a.id, 'cabeceo', `la mirada gira ${g.toFixed(0)}° y vuelve en ${(2 * w).toFixed(0)} compases`);
      const m = dist(pos(i), pos(i + k));
      const dm = Math.min(d[i], d[i + k], d[i + 2 * k]);
      if (m > 0.3 * dm && dist(pos(i), pos(i + 2 * k)) < VUELVE * m) aviso(en(i + k), a.id, 'ida-vuelta', `la cámara va ${(m / dm).toFixed(1)}× su distancia y vuelve en ${(2 * w).toFixed(0)} compases`);
    }
  }
}

// The picture: almost black for beats on end (drawn; in stretches of 60 beats, each a page load).
if (has('imagen')) {
  const total = actos[actos.length - 1].inicio + actos[actos.length - 1].largo;
  const hasta = Math.min(HASTA, total - 0.01);
  const luz = [];
  for (let x = DESDE; x < hasta; x += 60) {
    const v = run(`viaje.imagen(${x}, ${Math.min(hasta, x + 60)}, 0.25)`);
    for (let i = 0; i < v.length; i += 3) luz.push([v[i], v[i + 2]]);
    process.stderr.write(`${Math.min(hasta, x + 60).toFixed(0)} `);
  }
  process.stderr.write('\n');
  const acto = (b) => actos.reduce((s, t) => (b >= t.inicio ? t.id : s), actos[0].id);
  let i0 = -1;
  for (let i = 0; i <= luz.length; i++) {
    const negro = i < luz.length && luz[i][1] < VACIO_LUZ;
    if (negro && i0 < 0) i0 = i;
    if (!negro && i0 >= 0) {
      const largo = luz[i - 1][0] - luz[i0][0];
      if (largo >= VACIO_LARGO) aviso(luz[i0][0], acto(luz[i0][0]), 'vacío', `casi negro ${largo.toFixed(1)} compases (hasta ${luz[i - 1][0].toFixed(1)})`);
      i0 = -1;
    }
  }
}

// (one report per place and kind)
avisos.sort((x, y) => x[0] - y[0]);
const uno = [];
for (const e of avisos) if (!uno.some((u) => u[2] === e[2] && u[1] === e[1] && Math.abs(u[0] - e[0]) < 2.5)) uno.push(e);
// (the ones somebody looked at and accepted, each with its reason: tools/direccion-aceptados.json)
const aceptados = JSON.parse(readFileSync(new URL('./direccion-aceptados.json', import.meta.url), 'utf8'));
const aceptado = (e) => aceptados.filter((x) => x.acto === e[1] && x.tipo === e[2] && Math.abs(x.compas - e[0]) <= 3).sort((x, y) => Math.abs(x.compas - e[0]) - Math.abs(y.compas - e[0]))[0];
const quedan = uno.filter((e) => !aceptado(e));
const fila = (e) => `${String(e[0]).padStart(7)}  ${e[1].padEnd(10)} ${e[2].padEnd(11)} ${e[3]}`;
if (uno.length > quedan.length) {
  console.log(`\n${uno.length - quedan.length} aceptado(s):`);
  for (const e of uno) if (aceptado(e)) console.log(`${fila(e)}\n${' '.repeat(32)}↳ ${aceptado(e).razon}`);
}
if (quedan.length) {
  console.log(`\n${quedan.length} aviso(s) de dirección:`);
  for (const e of quedan) console.log(fila(e));
  process.exit(1);
}
console.log('\ndirección: nada que avisar');
