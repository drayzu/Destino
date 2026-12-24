// Cuts: steps of 0.05 beats, and any frame that changes more than its neighbours do.
//   node tools/cortes.mjs 225 300 [port]
// It looks at the whole picture, not at a small one: a world that jumps fifteen pixels aside is a cut too.
import { abrir } from './cromo.mjs';
const [a, b, port] = process.argv.slice(2).map(Number), PASO = 0.05;
const c = await abrir({ port: port || 9740 });
await c.ir('index.html?debug&cap=960x540', 200);
await c.evaluar('viaje.listo()'); await c.evaluar('viaje.grabar()');
await c.evaluar(`(() => { const cv = document.createElement('canvas'); cv.width = 960; cv.height = 540; const x = cv.getContext('2d', { willReadFrequently: true }), src = [...document.querySelectorAll('canvas')].find((k) => k.id !== 'placa'); let q = null;
  window.__c = (b) => { viaje.sonda(b, 40 + b / 0.85); x.drawImage(src, 0, 0, 960, 540); const d = x.getImageData(0, 0, 960, 540).data; let s = 0, g = 0, n = 0; if (q) for (let j = 0; j < d.length; j += 4) { const v = Math.abs(d[j] - q[j]) + Math.abs(d[j + 1] - q[j + 1]) + Math.abs(d[j + 2] - q[j + 2]); s += v; if (v > 60) g++; n++; } const o = q ? [s / n, 100 * g / n] : null; q = d; return o; }; return 1; })()`);
const D = [];
for (let x = a; x < b; x += 10) D.push(...await c.evaluar(`(() => { const o = []; for (let i = ${x === a ? 0 : 1}; i * ${PASO} <= ${Math.min(10, b - x)} + 1e-6; i++) { const b = ${x} + i * ${PASO}, v = __c(b); if (v) o.push([+b.toFixed(2), ...v]); } return o; })()`));
let n = 0;
for (let i = 0; i < D.length; i++) {
  const cerca = [-4, -3, -2, -1, 1, 2, 3, 4].map((k) => D[i + k]).filter(Boolean); if (cerca.length < 4) continue;
  const tope = (k) => cerca.map((x) => x[k]).sort((p, q) => q - p)[1];
  const m = tope(1), g = tope(2);
  if ((D[i][1] > 1.45 * m && D[i][1] - m > 1.2) || (D[i][2] > 1.9 * g && D[i][2] - g > 1.5)) { n++; console.log(`  ${D[i][0]}: cambia ${D[i][1].toFixed(1)} (a su lado, ${m.toFixed(1)}); puntos que saltan ${D[i][2].toFixed(1)} % (${g.toFixed(1)} %)`); }
}
console.log(`6 · cortes de ${a} a ${b}: ${n || 'ninguno'}`);
await c.cerrar(); process.exit(0);
