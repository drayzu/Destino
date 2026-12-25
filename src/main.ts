import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './style.css';
import * as THREE from 'three';
import { clamp, damp, smoothstep as ss } from './engine/math';
import { crearAgujero } from './engine/agujero';
import { crearEscenario } from './motor/escenario';
import { crearFluidez } from './motor/fluidez';
import { crearEnjambre, type Par } from './motor/enjambre';
import { crearCielo, crearLuces, type Cielo, type Luz } from './motor/luces';
import { hornear } from './motor/horno';
import { crearTelones, type Puesta } from './motor/telon';
import { agujeroEn, calorEn, donde, ENCIENDE, ENCIENDE2, FIN, TRAMOS, vista, type Tramo } from './guion';
import { ASTROS, aMundo, hechoEn, HECHO, MARCOS, SOL_DE, volar, type Marco, type Ojo } from './mundo';
import { RUTA, rutaEn, volarRuta } from './ruta';
import { crearNumero } from './numero';
import { buscar, componer, crearHilos, elegidas, figura, LUCES, somas, type Pose } from './figura';
import { SDF_CEREBRO } from './formas/cerebro';
import { SOMAS } from './formas/comun';
import { TELONES } from './telones/telones';
import { luzDeCiudades, sitios } from './ciudad-luces';
import { dibujar, escalera, FONT, ink, lamina, pista, titulo, type Mundo } from './placa';
import { ROTULOS, type Lang } from './textos';
import { LAMINAS } from './laminas';
import { crearMarco, idiomaInicial } from './marco/marco';
import { sonido, escenaEn, sinEscena } from './sonido';
import mapaTierra from './texturas/4k_earth_daymap.jpg';
import mapaNubes from './texturas/4k_earth_clouds.jpg';
import mapaLuna from './texturas/2k_moon.jpg';
import mapaVenus from './texturas/2k_venus_atmosphere.jpg';
import mapaJupiter from './texturas/2k_jupiter.jpg';
import mapaSaturno from './texturas/2k_saturn.jpg';
import mapaAnillo from './texturas/2k_saturn_ring_alpha.png';
import mapaMarte from './texturas/2k_mars.jpg';
import mapaMercurio from './texturas/2k_mercury.jpg';

/**
 * Destino: a thought of yours, and what carries it further than you. One scroll, one swarm, no cuts.
 * (GUION-remake.md.)
 *
 * What is the visitor's: the nine neurons their hand lights. The figure they make is what travels
 * through the whole piece. Nothing of it is sent anywhere, and only it is kept in this browser, for
 * the last piece of the series (`llevar`). Without a hand (▷, a phone, the keyboard) the light
 * wanders on its own and lights its own nine.
 *
 * URL: ?lang=en ?p=beat (start there) &ver=beat (freeze) &cap=1600x900 (render at that size)
 * &n=points &beat (say where we are) &debug (leaves `viaje` in the console).
 */

const params = new URLSearchParams(location.search);
const num = (k: string, d: number) => { const v = Number(params.get(k)); return params.has(k) && Number.isFinite(v) ? v : d; };
const capM = /^(\d+)x(\d+)$/.exec(params.get('cap') ?? '');
const fijo = capM ? { w: +capM[1], h: +capM[2] } : null;
if (fijo) document.body.classList.add('is-cap');
const lang: Lang = idiomaInicial();
document.documentElement.lang = lang;
const tactil = matchMedia('(pointer: coarse)').matches;
const calma = matchMedia('(prefers-reduced-motion: reduce)');

const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
const plate = document.querySelector<HTMLCanvasElement>('#placa')!;
const g = plate.getContext('2d')!;

const escenario = (() => {
  try {
    return crearEscenario(canvas, fijo, tactil ? 1.4 : 1.5);
  } catch {
    const p = document.createElement('p');
    p.className = 'sin-gl';
    p.textContent = lang === 'es' ? 'Esta obra necesita WebGL 2, y este navegador no lo tiene encendido.' : 'This piece needs WebGL 2, and this browser does not have it on.';
    document.body.append(p);
    throw new Error('no webgl2');
  }
})();
const { renderer, scene, camera } = escenario;
renderer.getContext().getExtension('EXT_color_buffer_float');

// ---------------------------------------------------------------- the swarm and what it needs

const LLENO = 1 << 20;
const cuantos = Math.round(num('n', tactil ? 360000 : LLENO));
const enjambre = crearEnjambre(cuantos);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const faltan = new Set<string>();
const fijos: Record<string, THREE.IUniform> = {
  tCerP: { value: null }, tCerN: { value: null }, tCiudades: { value: sitios() },
  uSoma: { value: Array.from({ length: SOMAS }, (_, i) => new THREE.Vector4(somas[i].x, somas[i].y, somas[i].z, 0)) }, uFigura: { value: figura.p }, uLazos: { value: figura.lazos },
};
/** The maps of each planet, for its backdrop. */
const mapas: Record<string, Record<string, THREE.IUniform>> = { tierra: { tMapa: { value: null }, tNubes: { value: null }, tLuces: { value: null } }, ajeno: { tMapa: { value: null } } };
{
  const carga = new THREE.TextureLoader();
  const tex = (u: string, hecho?: (t: THREE.Texture) => void) => { faltan.add(u); const t = carga.load(u, () => { hecho?.(t); faltan.delete(u); }, undefined, () => faltan.delete(u)); t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; return t; };
  mapas.tierra.tMapa.value = tex(mapaTierra, (t) => { mapas.tierra.tLuces.value = luzDeCiudades(t.image as HTMLImageElement); });
  mapas.tierra.tNubes.value = tex(mapaNubes);
  for (const [n, u] of Object.entries({ luna: mapaLuna, marte: mapaMarte, venus: mapaVenus, mercurio: mapaMercurio, jupiter: mapaJupiter, saturno: mapaSaturno })) mapas[n] = { tMapa: { value: tex(u) } };
  const an = tex(mapaAnillo); an.wrapS = THREE.ClampToEdgeWrapping; mapas.saturno.tAnillo = { value: an };
}
for (const t of TRAMOS) t.forma.uniforms = fijos;
for (const t of TELONES) t.uniforms = { ...(mapas[t.nombre] ?? {}), ...(t.nombre === 'lona' ? { uFigura: fijos.uFigura, uLazos: fijos.uLazos } : {}) };
/** pares[i]: from stretch i − 1 to stretch i. */
const pares: (Par | null)[] = TRAMOS.map((t, i) => (i ? enjambre.par(TRAMOS[i - 1].forma, t.forma, t.paso) : null));
const cielo = crearCielo();
const luces = crearLuces();
const hoyo = crearAgujero();
hoyo.mesh.renderOrder = -5;
hoyo.u.uDiskIn.value = 3; hoyo.u.uDiskOut.value = 11; hoyo.u.uDiskT.value = 5200; hoyo.u.uSpin.value = 0.6; hoyo.u.uBand.value = 0; hoyo.u.uStars.value = 0;
const telones = crearTelones(TELONES, {});
const hilos = crearHilos();
scene.add(cielo.malla, telones.grupo, hoyo.mesh, enjambre.grupo, hilos.malla, luces.malla);
/** With fewer points each gives more light. */
let vivos = cuantos;
const ajustarGana = () => { enjambre.grupo.children.forEach((p) => (p as THREE.Points).geometry.setDrawRange(0, vivos)); enjambre.u.uGana.value = (LLENO / vivos) ** 0.9; };
ajustarGana();

/** Compiled is not enough: the first time something is drawn, or a map is used, the card still has to get it ready, and the picture stops for a moment. So everything is drawn once before, on a film nobody sees. */
const ESTRENO: [string, number][] = [];
const estrenados = new Set<object>();
const mapasDe = (m: THREE.Material) => Object.values((m as THREE.ShaderMaterial).uniforms ?? {}).map((x) => x?.value).filter((v): v is THREE.Texture => !!v?.isTexture && !!v.image && !v.isRenderTargetTexture);
async function estrenar(cosas: THREE.Object3D[], rt: THREE.WebGLRenderTarget, pausa: () => Promise<unknown>) {
  const gl = renderer.getContext(), px = new Uint8Array(4), mide = params.has('debug');
  const paso = async (n: string, f: () => void) => { const t = performance.now(); f(); if (mide) { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ESTRENO.push([n, Math.round(performance.now() - t)]); } await pausa(); };
  for (const o of cosas) {
    const m = (o as THREE.Mesh).material as THREE.Material;
    for (const x of mapasDe(m)) if (!estrenados.has(x)) { estrenados.add(x); await paso('mapa', () => renderer.initTexture(x)); }
    if (estrenados.has(m)) continue;
    estrenados.add(m);
    const g = (o as THREE.Mesh).geometry as THREE.InstancedBufferGeometry, { start, count } = g.drawRange, hay = g.instanceCount;
    await paso(o.name || o.type, () => {
      // (Alone, out of its scene: what the journey is drawing goes on as it was.)
      const v = o.visible, padre = o.parent!, solo = new THREE.Scene(); o.visible = true; if ((o as THREE.Points).isPoints) g.setDrawRange(0, 3); if (g.isInstancedBufferGeometry) g.instanceCount = 1;
      solo.children.push(o); o.parent = solo; const auto = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(rt); renderer.render(solo, camera); renderer.setRenderTarget(null); renderer.autoClear = auto; o.parent = padre;
      g.setDrawRange(start, count); if (g.isInstancedBufferGeometry) g.instanceCount = hay; o.visible = v;
    });
  }
}

/** Every solid baked and every program compiled at the start: the journey never waits for one. */
let compilado = false;
/** From which beat to which it can be drawn already, and whether that is all of it. */
const lista: [number, number] = [0, 0];
let todo = false;
/** The visitor is at the edge of it, waiting. */
let esperando = false;
const listo = (async () => {
  const horno = hornear(renderer, SDF_CEREBRO, [V(-0.9, -1.0, -1.1), V(0.9, 0.85, 1.1)], 1024).then((h) => { fijos.tCerP.value = h.pos; fijos.tCerN.value = h.nor; });
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  /** The backdrops a stretch uses. */
  const suyos = (x: Tramo) => new Set([...[0, 1, 2, 4, 7, 10, 14, 18, 24, 30].flatMap((b) => (x.telones?.(b, 0) ?? []).map(([n]) => n)), ...(x.astros ? ASTROS.map((a) => a.nombre as string) : [])]);
  /** All there is to draw from one beat to another, and the stretches it touches on each side. */
  const cosas = (de: number, a: number): THREE.Object3D[] => {
    const hay = new Set<string>(), o: THREE.Object3D[] = [cielo.malla, hilos.malla, luces.malla], i1 = Math.min(TRAMOS.length - 1, donde(Math.min(a, FIN) - 0.01).i + 1);
    for (let i = Math.max(0, donde(de).i - 1); i <= i1; i++) { const p = pares[i]; if (p) o.push(p.pts); for (const n of suyos(TRAMOS[i])) hay.add(n); }
    for (const m of telones.grupo.children) if (hay.has(m.name)) o.push(m);
    if (a > 655 && de < 680) o.push(hoyo.mesh);
    return o;
  };
  const cuadroMas = () => new Promise((r) => (document.hidden ? setTimeout(r, 30) : requestAnimationFrame(r)));
  /** Compiles it. (Apart, in a scene with nothing else: three compiles what is not visible too, and all the piece at once kept the card half a minute.) */
  const pide = (o: THREE.Object3D[]) => {
    const solo = new THREE.Scene(); solo.children = o;
    renderer.setRenderTarget(rt); const l = renderer.compileAsync(solo, camera); renderer.setRenderTarget(null); return l;
  };
  // (Where the visitor comes in goes first: it can begin while the rest is still being made ready. Going past what is ready waits at its edge, `lista`.)
  const TANDAS = [[0, 70], [70, 200], [200, 330], [330, 480], [480, FIN + 1]];
  const desde = clamp(num('p', 0) || num('ver', 0) || scrollY / 400, 0, FIN), pronto = !params.has('debug'), k0 = TANDAS.findIndex(([, a]) => desde < a);
  const pedidas = new Map<THREE.Object3D, Promise<unknown>>();
  /** On the way they are asked for one at a time, a few at once: each takes the card a moment to read, and all together they stopped the picture for five seconds. (Whoever is waiting at the edge has nothing moving to spoil: then, all at once.) The slowest goes first: it takes twenty seconds by itself, and is not seen until the fourth minute. */
  const pideResto = async () => {
    let vuelan = 0; const o = cosas(0, FIN + 1).filter((x) => !pedidas.has(x)), orden = TANDAS.slice(k0).concat(TANDAS.slice(0, k0).reverse()).flatMap(([de, a]) => cosas(de, a));
    o.sort((x, y) => +(y.name === 'interior') - +(x.name === 'interior') || orden.indexOf(x) - orden.indexOf(y));
    const suelta = new Map(o.map((x) => { let ya!: () => void; const p = new Promise<void>((f) => (ya = f)); pedidas.set(x, p); return [x, ya] as const; }));
    for (const x of o) { while (vuelan >= 4 && !esperando) await cuadroMas(); vuelan++; void pide([x]).then(() => { vuelan--; suelta.get(x)!(); }); if (!esperando) { await cuadroMas(); await cuadroMas(); } }
  };
  const tanda = async (de: number, a: number, enCamino: boolean) => {
    const o = cosas(de, a);
    if (enCamino) return void (await Promise.all(o.map((x) => pedidas.get(x))));
    const p = pide(o.filter((x) => !pedidas.has(x))); o.forEach((x) => pedidas.set(x, p)); await p;
  };
  // (A map that has not come yet cannot be got ready.)
  const mapasYa = async () => { while (faltan.size) await new Promise((r) => setTimeout(r, 40)); };
  const alista = async (k: number, pausa: () => Promise<unknown>) => {
    const [de, a] = TANDAS[k]; await tanda(de, a, pronto && k !== k0); if (k) await horno; if (cosas(de, a).some((o) => mapas[o.name])) await mapasYa(); await estrenar(cosas(de, a), rt, pausa);
    lista[0] = Math.min(lista[0], de); lista[1] = Math.max(lista[1], a);
  };
  lista[0] = lista[1] = desde;
  await alista(k0, async () => {});
  // (Asked for by name: the plate is a canvas, and a canvas does not wait for a letter it has never used.)
  await Promise.all(['40px "Instrument Serif"', 'italic 40px "Instrument Serif"', '500 16px "Geist Variable"', '500 11px "Geist Mono Variable"'].map((f) => document.fonts.load(f, 'aé¿·')));
  // (The film has programs of its own: they are asked for here. The rest is not, until the piece is on the screen: whatever comes after it would wait for all of it.)
  cuadro(desde, performance.now() / 1000, 1 / 60);
  const otras = [...TANDAS.keys()].filter((k) => k > k0).concat([...TANDAS.keys()].filter((k) => k < k0).reverse());
  const resto = (async () => { while (pronto && !compilado) await new Promise((r) => setTimeout(r, 60)); if (pronto) { await new Promise((r) => setTimeout(r, 1200)); void pideResto(); } for (const k of otras) { await alista(k, pronto ? cuadroMas : async () => {}); if (pronto) await new Promise((r) => setTimeout(r, 60)); } await horno; await mapasYa(); })();
  if (!pronto) await resto;
  void resto.then(() => { rt.dispose(); todo = true; });
  // (And what is written: the browser too gets ready each kind of stroke the first time it draws one.)
  const letras = async (de: number, a: number, cada: number) => {
    const W = escenario.papelW, H = escenario.papelH, c = document.createElement('canvas'), x = c.getContext('2d')!, uu = Math.min(H / 860, W / 400); c.width = W; c.height = H;
    for (let b = de, n = 1; b < a; b += cada, n++) {
      escrito(x, uu, W, H, b, { mano: [W / 2, H / 2], t: b, reposo: marco.reposo, calma: calma.matches, lamina: 0 });
      if (n % 24 === 0) { (await createImageBitmap(c)).close(); x.clearRect(0, 0, W, H); if (pronto && cada > 1) await new Promise((q) => setTimeout(q, 30)); }
    }
    (await createImageBitmap(c)).close();
  };
  await letras(TANDAS[k0][0], Math.min(TANDAS[k0][0] + 70, FIN), 0.5); const demas = (async () => { await resto; await letras(0, FIN, 1.5); })(); if (!pronto) await demas;
  compilado = true; document.documentElement.dataset.listo = '1';
})();

// ---------------------------------------------------------------- scroll and autoplay

const PX = 400;
/** Beats a second with ▷. */
const RITMO = 0.85;
const spacer = document.querySelector<HTMLElement>('#spacer')!;
const largo = () => (spacer.style.height = `${FIN * PX + innerHeight}px`);
largo();
addEventListener('resize', largo);
let P = clamp(num('p', 0), 0, FIN);
let meta = P;
let auto = false;
const quieta: number | null = params.has('ver') ? num('ver', 0) : null;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, P * PX);
addEventListener('scroll', () => { if (!auto || Math.abs(scrollY / PX - meta) > 0.5) meta = clamp(scrollY / PX, 0, FIN); });
addEventListener('wheel', () => (auto = false), { passive: true });
let toque: [number, number] | null = null;
addEventListener('touchstart', (e) => (toque = [e.touches[0].clientX, e.touches[0].clientY]), { passive: true });
// Only a drag up or down takes the wheel from ▷; a tap, or a finger moved sideways, is a hand.
addEventListener('touchmove', (e) => { if (toque && Math.abs(e.touches[0].clientY - toque[1]) > 12) auto = false; }, { passive: true });
addEventListener('keydown', (e) => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) auto = false; });

const numero = crearNumero();
let laminaAbierta = params.has('lamina');
let laminaK = laminaAbierta ? 1 : 0;
const marco = crearMarco({
  obra: 'destino',
  lang,
  acciones: {
    play: () => { if (!auto && meta >= FIN - 0.05) { scrollTo(0, 0); meta = 0; } auto = !auto; },
    lamina: () => (laminaAbierta = !laminaAbierta),
    sonido: () => sonido.toggle(),
    idioma: () => { const q = new URLSearchParams(location.search); q.set('lang', lang === 'es' ? 'en' : 'es'); q.set('p', meta.toFixed(1)); location.search = q.toString(); },
  },
});
marco.espera(listo);

// ---------------------------------------------------------------- the visitor

/** The hand: where it is (−1 … 1), when it last moved, and how much of the light's place is its own. */
const mano = { x: 0, y: 0, cuando: -1e9, k: 0 };
const toca = (e: PointerEvent) => { mano.x = (e.clientX / innerWidth) * 2 - 1; mano.y = 1 - (e.clientY / innerHeight) * 2; mano.cuando = performance.now(); };
addEventListener('pointermove', toca);
addEventListener('pointerdown', toca);
// The keys lean it too.
addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { mano.x = e.key === 'ArrowLeft' ? -0.7 : 0.7; mano.y = 0; mano.cuando = performance.now(); } });
/** The hand with its own slow life (−1 … 1): what the light does when nobody moves it. */
const VIVO = { mx: 0, my: 0 };
/** The nine that light on their own for a capture: always the same. */
const PROPIAS = [7, 19, 3, 28, 12, 33, 22, 40, 15];
const luzDe = new Float32Array(SOMAS);
/** Lights what the hand is near: one neuron at each of its beats, nine in all. (Going back puts them out.) */
function vivir(P: number, t: number, dt: number) {
  const con = !fijo && performance.now() - mano.cuando < 5000 ? 1 : 0;
  mano.k = damp(mano.k, con, con ? 5 : 1.2, dt);
  const sx = Math.sin(t * 0.61) * 0.62 + Math.sin(t * 0.23 + 1) * 0.25, sy = Math.sin(t * 0.47 + 0.8) * 0.55;
  const mx = sx + (mano.x - sx) * mano.k, my = sy + (mano.y - sy) * mano.k;
  if (fijo) { VIVO.mx = sx; VIVO.my = sy; } else { VIVO.mx = damp(VIVO.mx, mx, 6, dt); VIVO.my = damp(VIVO.my, my, 6, dt); }
  const n = ENCIENDE.filter((d) => P >= d).length;
  let cambia = false;
  while (elegidas.length > n) { elegidas.pop(); cambia = true; }
  while (elegidas.length < n) {
    const i = elegidas.length, vale = !fijo && Math.abs(P - ENCIENDE[i]) < 2;
    // (Not with a hand here: near where the light wanders, but never all of them together.)
    let j = vale ? buscar(VIVO.mx, VIVO.my, camera) : PROPIAS[i];
    if (elegidas.includes(j)) j = somas.findIndex((_, q) => !elegidas.includes(q));
    elegidas.push(j); cambia = true;
  }
  if (cambia) componer();
  const otra = P > 700, us = fijos.uSoma.value as THREE.Vector4[];
  luzDe.fill(0);
  elegidas.forEach((j, i) => { luzDe[j] = otra ? ss(ENCIENDE2[i], ENCIENDE2[i] + 0.7, P) : ss(ENCIENDE[i], ENCIENDE[i] + 0.7, P) * (1 - ss(31, 35, P)); });
  us.forEach((v, i) => (v.w = luzDe[i]));
}

// ---------------------------------------------------------------- one frame

const suave = (x: number) => x * x * (3 - 2 * x);
const mez = (a: number, b: number, k: number) => a + (b - a) * k;
const mezC = (a: Cielo, b: Cielo, k: number): Cielo => ({ arriba: a.arriba.map((x, i) => mez(x, b.arriba[i], k)) as Cielo['arriba'], abajo: a.abajo.map((x, i) => mez(x, b.abajo[i], k)) as Cielo['abajo'], nube: mez(a.nube, b.nube, k), via: mez(a.via ?? 0, b.via ?? 0, k), estrellas: mez(a.estrellas, b.estrellas, k) });
const FILM: [number, number, number, number] = [0.6, 0.6, 0.14, 1.1];
const TU: [number, number, number] = [0.42, 1.0, 0.82];
const cieloR = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(1.1, 0.4, 0.3)));
const SOL_LOCAL = Object.fromEntries(ASTROS.map((a) => [a.nombre, SOL_DE[a.nombre as keyof typeof SOL_DE]])) as Record<string, [number, number, number]>;
const NORMAL = V(-Math.sin(0.24), Math.cos(0.24), 0);
let limpia = false;

const nudos = Array.from({ length: LUCES }, () => new THREE.Vector3()), brillos = new Array<number>(LUCES).fill(0);
/** All that is written at beat P. */
function escrito(g: CanvasRenderingContext2D, uu: number, W: number, H: number, P: number, mundo: Mundo) {
  titulo(g, Math.min(uu, W / 480), W, H, P, lang);
  escalera(g, uu, W, H, P, lang, ss(19, 21, P) * (1 - ss(772, 775, P)));
  pista(g, uu, W, H, fijo || tactil && mano.k < 0.1 ? 0 : ss(8.6, 9.8, P) * (1 - ss(14, 16, P)), lang);
  dibujar(g, uu, W, H, P, lang, mundo);
}
/** One frame at journey beat `P`, ambient seconds `t`, step `dt`. */
function cuadro(P: number, t: number, dt: number) {
  const { W, H } = escenario;
  vivir(P, t, dt);
  const { i, w } = donde(P);
  const en = i > 0 && w < 1;
  const A: Tramo = en ? TRAMOS[i - 1] : TRAMOS[i], B: Tramo | null = en ? TRAMOS[i] : (TRAMOS[i + 1] ?? null);
  const bA = P - A.desde, bB = B ? P - B.desde : 0, k = en ? suave(w) : 0;
  const par = (en ? pares[i] : (pares[i + 1] ?? pares[i]))!;
  const ultimo = !en && !pares[i + 1];
  for (const p of pares) if (p) p.pts.visible = p === par;

  // ---- The camera, between the two.
  const vA = vista(A, bA), vB = B && en ? vista(B, bB) : vA;
  // Their frames. Two that share one space are places in it, and the camera flies from one to the other;
  // it is always drawn from where the camera is (nothing trembles far from the Sun), in a unit that fits.
  const mA = A.marco?.(P), mB = en && B ? B.marco?.(P) : mA, enMundo = !!mA && !!mB && (!en || A.espacio === B!.espacio), solar = enMundo && (en ? B! : A).espacio === 'sol' && !!(A.astros || (en && B!.astros)), fA_ = A.astros ? 1 : 0, fB_ = (en ? B!.astros : A.astros) ? 1 : 0;
  let fovR = 0, fovK = 0, uni = 1, ojo = V(0, 0, 0), mira: THREE.Vector3, via: ReturnType<typeof volar> | null = null;
  const arriba = V(0, 1, 0);
  let ru0 = false, esVela0 = false;
  if (enMundo) {
    const eye = (v: typeof vA, m: Marco): Ojo => ({ pos: aMundo(m, v.pos), mira: aMundo(m, v.mira), up: v.up.clone().applyMatrix3(m.m) });
    // (All along act III there is one flight, and it alone says where the camera is: src/ruta.ts. It comes in little by little, and what comes after takes the camera from it while it still moves.)
    const kr = P > 228 && P < RUTA[1] && A.espacio === 'sol' && A.id !== 'vela' ? rutaEn(P) : 0, ru = kr > 0 ? volarRuta(P) : null, esVela = B?.id === 'vela';
    ru0 = !!ru; esVela0 = esVela && en;
    const oA = eye(vA, mA!), oB = en ? eye(vB, mB!) : oA, vu = en ? B!.vuelo : undefined;
    if (ru) {
      // (Ways of looking are blended, not places looked at: those of the flight are far off, and would win at once.)
      const lejos = ru.mira.distanceTo(ru.pos), va = ru.mira.clone().sub(ru.pos).divideScalar(lejos);
      // (Out of a crossing both are the same eye: once, not twice.)
      for (const o of new Set([oA, oB])) { if (o === oB && o !== oA && esVela && en) continue; const d = o.mira.clone().sub(o.pos), l = d.length(); o.pos.lerp(ru.pos, kr); o.mira.copy(d.divideScalar(l).lerp(va, kr).normalize().multiplyScalar(mez(l, lejos, kr)).add(o.pos)); o.up.lerp(ru.up, kr).normalize(); } fovR = ru.fov; fovK = kr * (esVela && en ? 1 - k : 1); if (A.id === 'vela' && !en) fovK = 0; }
    if (ru && !(esVela && en) && A.id !== 'vela') { ojo = oA.pos; mira = oA.mira; arriba.copy(oA.up); if (oB !== oA && kr < 1) { ojo.lerp(oB.pos, k); mira.lerp(oB.mira, k); arriba.lerp(oB.up, k).normalize(); } via = { pos: ojo, q: new THREE.Quaternion(), via: ru.via, y: ru.y, l: ru.l * kr * kr }; } else
    if (vu) { const f = volar(vu, oA, oB, mA!, mB!, k); via = f; ojo = f.pos; arriba.set(0, 1, 0).applyQuaternion(f.q); mira = V(0, 0, -1).applyQuaternion(f.q).multiplyScalar(Math.exp(mez(Math.log(oA.pos.distanceTo(oA.mira)), Math.log(oB.pos.distanceTo(oB.mira)), k))).add(ojo); }
    else { ojo = oA.pos.lerp(oB.pos, k); mira = oA.mira.lerp(oB.mira, k); arriba.copy(oA.up).lerp(oB.up, k).normalize(); }
    uni = Math.exp(mez(Math.log(mA!.esc), Math.log(mB!.esc), k));
    camera.position.set(0, 0, 0); mira.sub(ojo).divideScalar(uni);
  } else { camera.position.copy(vA.pos).lerp(vB.pos, k); mira = vA.mira.clone().lerp(vB.mira, k); arriba.copy(vA.up).lerp(vB.up, k).normalize(); }
  /** A frame, and a place in it, as they are drawn. */
  const NADIE: Marco = { o: V(0, 0, 0), m: new THREE.Matrix3(), esc: 1 };
  const dib = (m?: Marco): Marco => (enMundo && m ? { o: m.o.clone().sub(ojo).divideScalar(uni), m: m.m, esc: m.esc / uni } : NADIE);
  const dA = dib(mA), dB = dib(mB);
  let fov = mez(mez(vA.fov, vB.fov, k), fovR, fovK);
  // On a screen taller than wide the same things must still fit.
  const asp = camera.aspect;
  if (asp < 1.35) fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * Math.min(1.7, (1.35 / asp) ** 0.62)));
  camera.fov = fov;
  camera.up.copy(arriba);
  camera.lookAt(mira);
  if (!fijo && !calma.matches) {
    // The hand leans the whole view a little, round what it looks at.
    const d = camera.position.distanceTo(mira!) * 0.03 * mano.k;
    camera.translateX(VIVO.mx * d); camera.translateY(VIVO.my * d * 0.6);
    camera.lookAt(mira);
  }
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();

  // ---- The swarm.
  const u = enjambre.u;
  u.uT.value = t;
  u.uCam.value.copy(camera.position);
  u.uFocal.value = H / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  u.uFoco.value = camera.position.distanceTo(mira);
  // (Between two sizes the lens goes by ratio, as the flight does: if not, the bigger world blurs the smaller one at once.)
  u.uApertura.value = mez(vA.ap, vB.ap, k) * Math.exp(mez(Math.log(dA.esc), Math.log(dB.esc), k));
  u.uMax.value = 0.06 * H;
  u.uPx.value = Math.max(1, H / 1000);
  // Which way the hand points (they fall silent there).
  { const v = V(VIVO.mx, VIVO.my, 0.5).unproject(camera).sub(camera.position).normalize(); u.uMano.value.set(v.x, v.y, v.z, ss(538, 541, P) * (1 - ss(546, 548, P))); }
  const pu = par.u;
  pu.uOA.value.copy(dA.o); pu.uMA.value.copy(dA.m); pu.uEA.value = dA.esc;
  pu.uOB.value.copy(dB.o); pu.uMB.value.copy(dB.m); pu.uEB.value = dB.esc;
  u.uViaL.value = via ? via.l * (fovK >= 1 || (ru0 && !esVela0) ? 1 : ss(0, 0.12, w) * (1 - ss(0.88, 1, w))) : 0; if (via) { u.uVia.value.copy(via.via); u.uViaY.value = via.y; }
  pu.uLejos.value = en && enMundo && B!.vuelo ? 1 : 0;
  pu.uObA.value = solar ? fA_ : 0; pu.uObB.value = solar ? fB_ : 0;
  if (solar) {
    (['sol', 'mercurio', 'venus', 'tierra', 'luna', 'marte', 'jupiter', 'saturno', 'cilindro'] as const).forEach((n, j) => { const d = dib(MARCOS[n]); u.uAs.value[j].set(d.o.x, d.o.y, d.o.z, d.esc); });
    u.uMT.value.copy(MARCOS.tierra.m); u.uMC.value.copy(MARCOS.cilindro.m); u.uMM.value.copy(MARCOS.luna.m); u.uMV.value.copy(MARCOS.venus.m); u.uMR.value.copy(MARCOS.marte.m);
    (Object.keys(HECHO) as (keyof typeof HECHO)[]).forEach((n, j) => (u.uHe.value[j] = hechoEn(P, n)));
  }
  if (ultimo) { pu.uW.value = 1; pu.uGanaB.value = A.gana ?? 1; pu.uBB.value = bA; pu.uQB.value.set(...(A.q?.(bA, t) ?? [0, 0, 0, 0]));  }
  else {
    pu.uW.value = en ? w : 0; pu.uGanaA.value = A.gana ?? 1; pu.uGanaB.value = B?.gana ?? 1;
    pu.uBA.value = bA; pu.uQA.value.set(...(A.q?.(bA, t) ?? [0, 0, 0, 0])); 
    if (B) { pu.uBB.value = Math.max(bB, 0); pu.uQB.value.set(...(B.q?.(Math.max(bB, 0), t) ?? [0, 0, 0, 0]));  }
  }

  // ---- What stands behind, the hole, the lights, you, your thought.
  telones.apagar();
  /** What a stretch asks of a backdrop, in the frame of that stretch. */
  const puesta = (p: Puesta, d: Marco): Puesta => (p.o || d === NADIE ? p : { ...p, o: d.o.toArray() as [number, number, number], esc: d.esc, m: d.m });
  const esAstro = (n: string) => solar && ASTROS.some((a) => a.nombre === n);
  const fondo = (x: Tramo, d: Marco, b: number, f: number, o: number) => { for (const [j, [n, p]] of (x.telones?.(b, t) ?? []).entries()) if (!esAstro(n)) telones.poner(n, puesta({ ...p, alfa: p.alfa * f }, d), [0, 0, 0], b, camera, H, t, p.frente ? -4.4 : o + j * 0.1); };
  // (The same backdrop on both sides is one: it does not fade into itself.)
  const nA = A.telones?.(bA, t) ?? [], nB = en && B ? (B.telones?.(Math.max(bB, 0), t) ?? []) : [], misma = nA.length === 1 && nB.length === 1 && nA[0][0] === nB[0][0];
  if (misma && !esAstro(nA[0][0])) { const p = nA[0][1], q = nB[0][1], z = p.z ?? [0, 0, 0, 0], y = q.z ?? [0, 0, 0, 0]; telones.poner(nA[0][0], { ...puesta(q, dB), alfa: 1, q: p.q.map((v, j) => mez(v, q.q[j], k)) as Puesta['q'], z: z.map((v, j) => mez(v, y[j], k)) as Puesta['q'] }, [0, 0, 0], bB, camera, H, t, q.frente ? -4.4 : -5); }
  else { fondo(A, dA, bA, en ? 1 - ss(0.2, 0.8, w) : 1, -6); if (en && B) fondo(B, dB, Math.max(bB, 0), 1, -5); }
  const ll: Luz[] = [];
  if (solar) {
    // Every world of the Sun, the farthest first; a dot of light when it is too far to be round.
    const F = u.uFocal.value, x = ASTROS.map((a) => { const d = dib(MARCOS[a.nombre]); return { a, d, L: d.o.length() }; }).sort((p, q) => q.L - p.L), hay = fA_ === fB_ ? fA_ : fB_ ? ss(0.02, 0.2, w) : 1 - ss(0, 0.3, w);
    for (const [j, { a, d, L }] of x.entries()) {
      const R = (d.esc / L) * F, pA = nA.find(([n]) => n === a.nombre)?.[1], pB = en ? nB.find(([n]) => n === a.nombre)?.[1] : pA;
      let q = a.q(P, t), z = [...SOL_LOCAL[a.nombre], a.z?.(P) ?? 0] as [number, number, number, number], propio = false;
      const q0 = q, z0 = z, de = (p?: Puesta) => (p ? { q: p.q, z: p.z ?? z0 } : { q: q0, z: z0 });
      if (pA || pB) { const s = de(pA), e = de(pB); q = s.q.map((v, i) => mez(v, e.q[i], k)) as typeof q; z = s.z.map((v, i) => mez(v, e.z[i], k)) as typeof z; propio = true; }
      const alfa = propio ? mez(pA ? 1 : fA_, pB ? 1 : fB_, k) : hay;
      if (R > 0.6) telones.poner(a.nombre, { q, z, alfa, o: d.o.toArray() as [number, number, number], esc: d.esc, m: d.m, borde: a.nombre === 'sol' && R > 60 ? 0 : a.borde }, [0, 0, 0], P, camera, H, t, -5 + j * 0.01);
      let vis = hay * (a.nombre === 'sol' ? 1 : 1 - ss(4, 20, R)); if (vis < 0.01 || (A.id === 'interior' && !en && a.nombre !== 'marte')) continue;
      // (What stands in front of it puts it out: a sunrise, an eclipse.)
      for (const y of x.slice(j + 1)) { const g = d.o.angleTo(y.d.o), ry = Math.asin(Math.min(0.999, y.d.esc / y.L)), rx = Math.asin(Math.min(0.999, d.esc / L)); vis *= ss(ry - rx * 0.6, ry + rx * 0.9 + 0.001, g); }
      if (a.nombre === 'sol') { const lj = 1 + 2.6 * (1 - ss(4, 14, R)), m = vis * (1 - ss(45, 150, R)) * (1 - q[0]) ** (R < 12 ? 0.8 : 2.2); if (m > 0.004) ll.push({ p: d.o.toArray() as [number, number, number], r: Math.max(d.esc * 0.8, 0.0042 * L), c: [a.punto[0] * m * lj, a.punto[1] * m * lj, a.punto[2] * m * lj], rayos: 0.42 }); }
      else { const m = vis * 1.2; ll.push({ p: d.o.toArray() as [number, number, number], r: 0.0036 * L, c: [a.punto[0] * m, a.punto[1] * m, a.punto[2] * m] }); }
    }
  }
  const ag = agujeroEn(P);
  hoyo.u.uDiskL.value = 0.46 * ag.disco; hoyo.u.uDiskT.value = 4600; hoyo.u.uDiskIn.value = 2.5;
  hoyo.update({ camera, center: V(0, 0, 0), normal: NORMAL, rs: 1, sky: cieloR, time: t, alpha: ag.alfa });
  const enDib = (d: Marco, p: [number, number, number]) => aMundo(d, p).toArray() as [number, number, number];
  const poner = (x: Tramo, d: Marco, b: number, f: number) => { for (const l of x.luces?.(b, t) ?? []) if (f > 0.001) ll.push({ ...l, p: enDib(d, l.p), r: l.r * d.esc, c: [l.c[0] * f, l.c[1] * f, l.c[2] * f] }); };
  poner(A, dA, bA, 1 - k); if (en && B) poner(B, dB, Math.max(bB, 0), k);
  const alt = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const tuDe = (d: Marco, p?: [number, number, number, number]) => (p ? ([...enDib(d, [p[0], p[1], p[2]]), p[3]] as [number, number, number, number]) : undefined);
  const tA = tuDe(dA, A.tu?.(bA, t)), tB = en && B ? tuDe(dB, B.tu?.(bB, t)) : tA;
  if (tA || tB) {
    const a = tA ?? null, b = tB ?? null, p = a && b ? a.map((x, j) => mez(x, b[j], k)) : a ? [a[0], a[1], a[2], a[3] * (1 - k)] : [b![0], b![1], b![2], b![3] * k];
    const d = V(p[0], p[1], p[2]).distanceTo(camera.position);
    if (p[3] > 0.01) ll.push({ p: [p[0], p[1], p[2]], r: 0.0050 * d * alt * 2.0, c: [TU[0] * 1.7 * p[3], TU[1] * 1.7 * p[3], TU[2] * 1.7 * p[3]] });
  }
  // Your thought: it goes from one stretch to the next, and changes size on the way.
  const figDe = (d: Marco, p?: Pose) => (p ? { ...p, p: enDib(d, p.p), r: p.r * d.esc } : undefined);
  const fA0 = figDe(dA, A.fig?.(bA, t)), fB0 = en && B ? figDe(dB, B.fig?.(Math.max(bB, 0), t)) : fA0; let po: Pose | null = null;
  if (fA0 && fB0) po = { p: fA0.p.map((x, j) => mez(x, fB0.p[j], k)) as Pose['p'], r: Math.exp(mez(Math.log(fA0.r), Math.log(fB0.r), k)), a: mez(fA0.a, fB0.a, k), giro: mez(fA0.giro ?? 0, fB0.giro ?? 0, k) };
  else if (fA0) po = { ...fA0, a: fA0.a * (1 - k) }; else if (fB0) po = { ...fB0, a: fB0.a * k };
  brillos.fill(0);
  if (po && po.a > 0.004 && elegidas.length) {
    const c = Math.cos(po.giro ?? 0), s = Math.sin(po.giro ?? 0), otra = P > 700;
    for (let j = 0; j < LUCES; j++) {
      const f = figura.p[j], x = f.x * c + f.z * s, z = -f.x * s + f.z * c;
      nudos[j].set(po.p[0] + x * po.r, po.p[1] + f.y * po.r, po.p[2] + z * po.r);
      const kj = j < elegidas.length ? (otra ? luzDe[elegidas[j]] : P < 30 ? luzDe[elegidas[j]] : 1) : 0; brillos[j] = po.a * kj;
      const d = nudos[j].distanceTo(camera.position), late = 0.75 + 0.25 * Math.sin(t * 2.2 + j * 1.9), v = brillos[j] * late;
      if (v > 0.004) ll.push({ p: nudos[j].toArray() as [number, number, number], r: Math.min(0.0046 * d * alt * 2, po.r * 0.055), c: [TU[0] * 1.5 * v, TU[1] * 1.5 * v, TU[2] * 1.5 * v] });
    }
    hilos.poner(nudos, brillos, W, H, t); hilos.malla.visible = true;
  } else hilos.malla.visible = false;
  luces.poner(ll, asp, H);
  cielo.poner(en && B ? mezC(A.cielo, B.cielo, B.vuelo ? ss(0.02, 0.4, w) : k) : A.cielo, camera, H, t, enMundo ? undefined : (mB ?? mA)?.m);
  const fA = A.film ?? FILM, fB = en && B ? (B.film ?? FILM) : fA;
  escenario.bloom.strength = mez(fA[0], fB[0], k); escenario.bloom.radius = mez(fA[1], fB[1], k); escenario.bloom.threshold = mez(fA[2], fB[2], k); renderer.toneMappingExposure = mez(fA[3], fB[3], k);
  escenario.acabado.uniforms.uCalor.value = calma.matches ? 0 : calorEn(P);
  if (!fijo && compilado) fluidez.antes();
  escenario.render(t);
  if (!fijo) fluidez.despues();

  // ---- The words, on their own sheet: as sharp as the page, whatever the film is.
  { const W = escenario.papelW, H = escenario.papelH;
  const uu = Math.min(H / 860, W / 400);
  if (plate.width !== W || plate.height !== H) { plate.width = W; plate.height = H; limpia = true; }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (!limpia) g.clearRect(0, 0, W, H);
  limpia = false;
  const mundo: Mundo = { mano: [(VIVO.mx * 0.5 + 0.5) * W, (0.5 - VIVO.my * 0.5) * H], t, reposo: marco.reposo, calma: calma.matches, lamina: laminaK };
  escrito(g, uu, W, H, P, mundo);
  laminaK = damp(laminaK, laminaAbierta ? 1 : 0, 9, dt);
  lamina(g, uu, W, H, LAMINAS.filter(([d]) => P >= d).at(-1)![1][lang], laminaK, lang);
  if (params.has('beat')) { g.font = FONT.mono(12 * uu); g.fillStyle = ink(0.7); g.fillText(`beat ${P.toFixed(1)}`, 44 * uu, 96 * uu); }
  }
}

// ---------------------------------------------------------------- keeping up

/** If the machine cannot keep up, first the film gets less sharp, then the swarm smaller. */
const fluidez = crearFluidez(escenario, (parte) => { vivos = Math.round(cuantos * parte); ajustarGana(); });

/** What this piece leaves in the light you carry through the series: your thought (its nine places). */
let llevada = false;
function llevar() {
  if (llevada || fijo) return;
  llevada = true;
  try { localStorage.setItem('horizontes:luz', JSON.stringify({ ...JSON.parse(localStorage.getItem('horizontes:luz') ?? '{}'), destino: figura.p.map((p) => [Math.round(p.x * 100), Math.round(p.y * 100)]) })); } catch {}
}

let antes = performance.now();
let grabando = false;
function bucle(now: number) {
  if (grabando) return;
  const dt = clamp((now - antes) / 1000, 0, 0.1);
  antes = now;
  // (Nothing is drawn before its programs are ready: a single picture asked for too soon stops the page until all of them are.)
  if (!compilado) { P = quieta ?? meta; requestAnimationFrame(bucle); return; }
  if (auto && compilado) {
    meta = Math.min(FIN, meta + dt * RITMO);
    scrollTo(0, meta * PX);
    if (meta >= FIN) auto = false;
  }
  const Pa = P;
  // (Past what is ready, it waits there, with the light of the opening.)
  const va = todo ? meta : clamp(meta, lista[0], lista[1] - 0.05);
  if (va !== meta && Math.abs(P - va) < 1 && !esperando) { esperando = true; const [a, b] = lista; marco.espera((async () => { while (!todo && lista[0] === a && lista[1] === b) await new Promise((r) => setTimeout(r, 60)); esperando = false; })(), false); }
  P = quieta ?? damp(P, va, 4.2, dt);
  if (Math.abs(P - va) < 0.0005) P = quieta ?? va;
  if (sonido.on) sonido.update({ escena: escenaEn(P), ritmo: dt > 0 ? (P - Pa) / dt : 0, salto: Math.abs(P - Pa) > 2, tiempo: now / 1000 });
  cuadro(P, now / 1000, dt); numero(P);
  if (!fijo) fluidez.sigue(dt);
  if (P > 781) llevar();
  marco.update({ p: P / FIN, playing: auto, cromo: ss(33, 36, P) * (1 - ss(59, 60, P) * (1 - ss(65, 66, P))) * (1 - ss(677, 680, P) * (1 - ss(702, 704, P))), inicio: compilado ? 1 - ss(0.1, 0.9, P) : 0, fin: ss(783.4, 785.4, P) });
  requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);

// ---------------------------------------------------------------- captures and tests (?debug)

async function guardar(ruta: string, c: HTMLCanvasElement, q = 0.88) {
  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/jpeg', q));
  await fetch(`/__guardar?f=${encodeURIComponent(ruta)}`, { method: 'POST', body: blob });
}
/** A still at beat b. */
function foto(b: number, t = 40 + b, marcas = true) {
  cuadro(b, t, 1 / 60);
  const o = document.createElement('canvas');
  o.width = escenario.W; o.height = escenario.H;
  const x = o.getContext('2d')!;
  x.drawImage(canvas, 0, 0);
  if (marcas) x.drawImage(plate, 0, 0);
  return o;
}
const espera = () => new Promise((r) => setTimeout(r, 0));
let lienzo: HTMLCanvasElement | undefined;
const api = {
  listo: async () => { await listo; },
  get total() { return FIN; },
  get P() { return P; },
  get estreno() { return ESTRENO; },
  get estado() { return { dpr: escenario.dpr, vivos, ...fluidez.estado, auto, elegidas: [...elegidas] }; },
  pxDe: (b: number) => b * PX,
  tramos: () => TRAMOS.map((t) => [t.id, t.desde]),
  grabar() { grabando = true; }, foto,
  sinEscena,
  /** Tests: one frame (needs ?cap): the camera, the brightest pixel, the share of lit pixels, a 32×18 signature. */
  sonda(b: number, t = 50) {
    cuadro(b, t, 1 / 60);
    const c = (lienzo ??= document.createElement('canvas'));
    c.width = 320; c.height = 180;
    const x = c.getContext('2d', { willReadFrequently: true })!;
    x.drawImage(canvas, 0, 0, 320, 180);
    const d = x.getImageData(0, 0, 320, 180).data;
    const firma = new Array<number>(32 * 18).fill(0);
    let max = 0, con = 0, quema = 0;
    for (let j = 0; j < 180; j++) for (let n = 0; n < 320; n++) {
      const o = (j * 320 + n) * 4, v = d[o] + d[o + 1] + d[o + 2];
      if (v > max) max = v; if (v > 45) con++; if (v > 690) quema++;
      firma[Math.floor(j / 10) * 32 + Math.floor(n / 10)] += v;
    }
    return { pos: camera.position.toArray(), fov: camera.fov, max, luz: con / 57600, quema: quema / 57600, firma: firma.map((v) => Math.round(v / 100)) };
  },
  /** Tests: the mean cost of a frame at beat b (ms, waiting for the card). */
  ritmo(b: number, n = 20) {
    const gl = renderer.getContext(), px = new Uint8Array(4);
    const fin = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    cuadro(b, 50, 1 / 60); fin();
    const t0 = performance.now();
    for (let j = 0; j < n; j++) cuadro(b, 50 + j / 60, 1 / 60);
    fin();
    return (performance.now() - t0) / n;
  },
  /** What each backdrop on at beat `b` costs: the frame without it. */
  pesos(b: number, n = 4) { api.ritmo(b, 1); const hay = telones.grupo.children.filter((m) => m.visible), todo = api.ritmo(b, n); return [['todo', +todo.toFixed(1)], ...hay.map((m) => { const l = m.layers.mask; m.layers.mask = 0; const x = api.ritmo(b, n); m.layers.mask = l; return [m.name, +(todo - x).toFixed(1)]; })]; },
  /** The same with a film less sharp, and with fewer points. */
  costo(b: number, n = 4, nitidez = 1, parte = 1) {
    const antes = [escenario.nitidez, vivos]; escenario.nitidez = nitidez; vivos = Math.round(cuantos * parte); ajustarGana();
    const ms = api.ritmo(b, n); [escenario.nitidez, vivos] = antes; ajustarGana(); return ms;
  },
  momentos: () => ROTULOS.map(([d, , n]) => [d, n[0]]),
  async sonar(desde = 0, hasta = FIN, nombre = 'viaje') {
    const fps = 15, cuadros = [];
    for (let b = desde, k = 0; b < hasta; b += RITMO / fps, k++) cuadros.push({ escena: escenaEn(b), ritmo: RITMO, salto: false, tiempo: k / fps });
    const datos = await sonido.renderizar(cuadros, fps);
    await fetch(`/__guardar?f=capturas/sonido/${nombre}.wav`, { method: 'POST', body: datos });
    return { segundos: cuadros.length / fps };
  },
  /** Finds the gain of the stretch on at beats `bs` that leaves `meta` of the frame at its brightest. */
  calibra(bs: number[], meta = 0.004) {
    const i = donde(bs[0]).i, t = TRAMOS[i];
    let a = Math.log(0.01), b = Math.log(6);
    // (Only what the swarm adds to what already burns behind it.)
    t.gana = 0; const base = bs.map((x) => api.sonda(x).quema);
    for (let n = 0; n < 9; n++) { const m = (a + b) / 2; t.gana = Math.exp(m); let q = 0; for (const [j, x] of bs.entries()) q = Math.max(q, api.sonda(x).quema - base[j]); if (q > meta) b = m; else a = m; }
    const x = Math.exp((a + b) / 2); t.gana = x; return [t.id, +x.toFixed(4)];
  },
  /** The same for a backdrop, with the swarm out. */
  calibraTelon(n: string, bs: number[], meta = 0.004) {
    const antes = TRAMOS.map((x) => x.gana); for (const x of TRAMOS) x.gana = 0;
    let a = Math.log(0.003), b = Math.log(4);
    for (let j = 0; j < 9; j++) { const m = (a + b) / 2; telones.ganar(n, Math.exp(m)); let q = 0; for (const x of bs) q = Math.max(q, api.sonda(x).quema); if (q > meta) b = m; else a = m; }
    const x = Math.exp((a + b) / 2); telones.ganar(n, x); TRAMOS.forEach((y, i) => (y.gana = antes[i])); return [n, +x.toFixed(4)];
  },
  /** One backdrop alone, seen from somewhere: [name, q, z, camera, what it looks at, lens]. */
  async retrato(ruta: string, L: [string, Puesta['q'], Puesta['q'], [number, number, number], [number, number, number], number][], cols = 3, tw = 640) {
    grabando = true; await listo;
    const th = Math.round((tw * escenario.H) / escenario.W), out = document.createElement('canvas'); out.width = cols * tw; out.height = Math.ceil(L.length / cols) * th; const o = out.getContext('2d')!; o.imageSmoothingQuality = 'high';
    for (const p of pares) if (p) p.pts.visible = false; hilos.malla.visible = false; luces.poner([], 1.7, escenario.H); hoyo.mesh.visible = false; g.clearRect(0, 0, plate.width, plate.height);
    escenario.bloom.strength = 0.42; escenario.bloom.radius = 0.62; escenario.bloom.threshold = 0.34; renderer.toneMappingExposure = 1.06; escenario.acabado.uniforms.uCalor.value = 0;
    for (const [n, [nom, q, z, cam, mira, fov]] of L.entries()) {
      camera.position.set(...cam); camera.up.set(0, 1, 0); camera.fov = fov; camera.lookAt(...mira); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      cielo.poner({ arriba: [0.0016, 0.0022, 0.0052], abajo: [0.0014, 0.0016, 0.0032], nube: 0.8, estrellas: 0.5 }, camera, escenario.H, 50);
      telones.apagar(); telones.poner(nom, { q, z, alfa: 1 }, [0, 0, 0], 10, camera, escenario.H, 50); escenario.render(50);
      o.drawImage(canvas, (n % cols) * tw, Math.floor(n / cols) * th, tw, th); await espera();
    }
    await guardar(ruta, out, 0.9); return [out.width, out.height];
  },
  async hoja(ruta: string, beats: number[], cols = 4, tw = 480, marcas = true) {
    grabando = true;
    await listo;
    const th = Math.round((tw * escenario.H) / escenario.W), out = document.createElement('canvas');
    out.width = cols * tw; out.height = Math.ceil(beats.length / cols) * th;
    const o = out.getContext('2d')!;
    o.imageSmoothingQuality = 'high';
    for (const [n, b] of beats.entries()) {
      const x = (n % cols) * tw, y = Math.floor(n / cols) * th;
      o.drawImage(foto(b, 40 + b, marcas), x, y, tw, th);
      o.font = `500 ${Math.round(tw / 32)}px "Geist Mono Variable"`; o.fillStyle = '#6fe3c1'; o.fillText(b.toFixed(1), x + 8, y + tw / 26);
      await espera();
    }
    await guardar(ruta, out);
    return [out.width, out.height];
  },
};
if (params.has('debug')) Object.assign(window, { viaje: api });
