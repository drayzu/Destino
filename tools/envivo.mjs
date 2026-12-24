// The journey in real time: which frames came late, and where the time went (js: the page's own work).
//   node tools/envivo.mjs from to beatsPerSecond port     (alone; a port never used before is a first visit: nothing is ready)
//   VISITA=1: as anybody opens it, without ?debug (the rest gets ready while the opening plays)
import { abrir } from './cromo.mjs';
const [a, b, vel, port] = process.argv.slice(2).map(Number), seg = (b - a) / vel;
const c = await abrir({ port });
const visita = !!process.env.VISITA; await c.ir(visita ? 'index.html' : 'index.html?debug&p=' + a, 300);
if (visita) await c.evaluar("new Promise((ok) => { const f = () => document.documentElement.dataset.listo ? ok(1) : setTimeout(f, 50); f(); })"); else await c.evaluar('viaje.listo()'); if (!visita) await new Promise((r) => setTimeout(r, 1500));
const o = await c.evaluar(`new Promise((ok) => { const L = [], real = window.requestAnimationFrame.bind(window); let js = 0; window.requestAnimationFrame = (f) => real((t) => { const x = performance.now(); f(t); js += performance.now() - x; });
  let t0 = performance.now(), ant = t0, y0 = scrollY; const f = (t) => { L.push([t - ant, ${visita ? 'scrollY / 400' : 'viaje.P'}, js]); js = 0; ant = t; if (t - t0 > ${seg * 1000}) ok(L); else { scrollTo(0, y0 + (t - t0) / 1000 * ${vel} * 400); real(f); } }; real(f); })`);
const m = o.map((x) => x[0]).sort((p, q) => p - q)[o.length >> 1], l = o.filter((x) => x[0] > 2.2 * m);
console.log(`7 · en vivo de ${a} a ${b}: ${o.length} cuadros, mediana ${m.toFixed(1)} ms; tarde: ${l.map((x) => `${x[1].toFixed(2)} (${x[0].toFixed(0)} ms, js ${x[2].toFixed(0)})`).join(' · ') || 'ninguno'}`);
await c.cerrar(); process.exit(0);
