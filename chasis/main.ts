import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '../estudios/style.css';
import '../viaje/chasis.css';
import * as THREE from 'three';
import { clamp, damp, smoothstep } from '../estudios/motor/math';
import { FONDOS } from '../estudios/motor/pantalla';
import { createStage } from '../estudios/stage';
import { cuenta, escalera, FONT, ink } from '../estudios/placa';
import { ease } from '../estudios/comun';
import { textoAnio } from '../estudios/remake';
import { AJUSTE, Pagina, RES, cambio, ritmoDe, type Ritmo, type Vista } from '../viaje/ritmo';
import { agregar, diccionario, lang, switchLang, tx } from '../src/i18n';
import { tr, usarIdioma } from '../estudios/idioma';
import { lamina } from '../viaje/lamina';
import { dibujarEstelas } from '../estudios/chispa';
import { EXTRA } from '../viaje/textos';
import { crearPelicula, FUNDIDO_MIN } from './pelicula';
import { crearSonido, type Sonando } from './sonido';
import { crearMarco } from '../src/marco/marco';
import { final } from './actos/final';
import { cosmos } from './actos/cosmos';
import { estrella } from './actos/estrella';
import { galaxia } from './actos/galaxia';
import { vela } from './actos/vela';
import { solTrabajado } from './actos/sol';
import { mente } from './actos/mente';
import { apertura } from './actos/apertura';
import { despierta } from './actos/despierta';
import { tierraNoche } from './actos/tierra';
import { sistema } from './actos/sistema';
import { mercurio } from './actos/mercurio';

/**
 * Destino on the new chassis (CHASIS.md): the page. It scrolls the film, draws the plate and the
 * chrome; the film itself (camera, acts) is pelicula.ts, a pure function of the beat.
 *
 * URL: ?p=beat (start there) &ver=beat (freeze) &cap=1600x900 (render at that size) &debug (leaves
 * `viaje` in the console, with the guards' measures) &marca (the beat counter; M toggles it)
 * &sonido (the sound button works: the rest of the series still holds its sound back, «pronto»).
 */

const PX_PER_BEAT = 520;

// ---------------------------------------------------------------- the language
agregar(EXTRA);
usarIdioma(lang === 'en', diccionario());
document.documentElement.lang = lang;
for (const el of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
  const text = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
  if (text) text.textContent = tx(text.textContent!.trim());
}

const params = new URLSearchParams(location.search);
const capMatch = /^(\d+)x(\d+)$/.exec(params.get('cap') ?? '');
const fixed = capMatch ? { w: Number(capMatch[1]), h: Number(capMatch[2]) } : null;
if (fixed) document.body.classList.add('is-cap');

const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
const plate = document.querySelector<HTMLCanvasElement>('#placa')!;
const g = plate.getContext('2d')!;
const stage = createStage(canvas, fixed);
const spacer = document.querySelector<HTMLElement>('#spacer')!;

// ---------------------------------------------------------------- the film
const peli = crearPelicula(stage, [mente, apertura, despierta, tierraNoche, sistema, mercurio, solTrabajado, vela, galaxia, estrella, cosmos, final]);
const { tramos, TOTAL } = peli;
spacer.style.height = `${TOTAL * PX_PER_BEAT + innerHeight}px`;

// Every act's shaders compile once, at the start (otherwise each act stalls the page as it comes on).
async function precompilar() {
  await Promise.all(tramos.map((t) => t.acto.listo));
  const ocultos: THREE.Object3D[] = [];
  stage.scene.traverse((o) => {
    if (!o.visible) {
      ocultos.push(o);
      o.visible = true;
    }
  });
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  const antes = stage.renderer.getRenderTarget();
  stage.renderer.setRenderTarget(rt);
  await stage.renderer.compileAsync(stage.scene, stage.camera);
  stage.renderer.render(stage.scene, stage.camera);
  stage.renderer.setRenderTarget(antes);
  rt.dispose();
  for (const o of ocultos) o.visible = false;
}
const calentado = precompilar();
// Then every part of the film draws once, unseen (the first draw of some things stalls a frame).
const porCalentar: number[] = [];
let calentarListo: () => void = () => {};
const calentadoTodo = new Promise<void>((r) => (calentarListo = r));
void calentado.then(() => {
  for (let b = 0; b < TOTAL; b += 0.5) porCalentar.push(b);
});

// ---------------------------------------------------------------- scroll and autoplay
let P = clamp(Number(params.get('p') ?? 0), 0, TOTAL);
/** How fast the film follows the scroll (beats/s, the spring's speed) and its rate. */
let V = 0;
const RESORTE = 12;
let target = P;
let autoplay = false;
const frozen: number | null = params.has('ver') ? Number(params.get('ver')) : null;
scrollTo(0, P * PX_PER_BEAT);
let reubicando = 0;
addEventListener('scroll', () => {
  if (reubicando > 0) return;
  target = clamp(pagina ? pagina.pDe(scrollY) : scrollY / PX_PER_BEAT, 0, TOTAL);
});
addEventListener('wheel', () => setAutoplay(false), { passive: true });
// A tap on the frame's buttons is not a scroll (or tapping ▷ could never pause).
addEventListener('touchstart', (ev) => !(ev.target as Element | null)?.closest?.('.marco-barra, .marco-fin, .marco-mapa') && setAutoplay(false), { passive: true });

// ---------------------------------------------------------------- the chrome
// The brand, the buttons (A, S, I, F, L), the cue, the closing card and the map are the series' frame
// (src/marco/, a copy of Horizontes/marco/src). The sound is not out yet in the rest of the series: its
// button says «pronto» unless the URL asks for it (`&sonido`).
const leer = document.querySelector<HTMLElement>('#leer')!;
function setAutoplay(on: boolean) {
  autoplay = on;
}
let plateOn = params.has('lamina');
const sound = crearSonido();
const conSonido = params.has('sonido');
const marco = crearMarco({
  obra: 'destino',
  lang,
  acciones: {
    play: () => {
      // (at the very end, ▷ starts the journey over)
      if (!autoplay && target >= TOTAL - 0.05) irA(0);
      setAutoplay(!autoplay);
    },
    lamina: () => (plateOn = !plateOn),
    sonido: conSonido ? () => sound.toggle() : undefined,
    idioma: switchLang,
  },
});
marco.lamina(plateOn);
/** The frame steps aside while the title is on (the opening draws it over the whole galaxy, the way it fades). */
const tramoTitulo = tramos.find((t) => t.acto.id === 'apertura');
function cromoEn(b: number) {
  if (!tramoTitulo || b < tramoTitulo.inicio || b > tramoTitulo.inicio + tramoTitulo.largo) return 1;
  const ti = tramoTitulo.acto.tl.get('titulo', b - tramoTitulo.inicio);
  return 1 - ease(0, 0.6, ti) * (1 - ease(1.2, 1.9, ti));
}
let marcaOn = params.has('marca');
addEventListener('keydown', (ev) => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey || ev.target instanceof HTMLInputElement) return;
  if (ev.key.toLowerCase() === 'm') marcaOn = !marcaOn;
});
// The beat counter is a field: click it, type a beat, Enter goes there.
const marcaEl = document.createElement('input');
marcaEl.type = 'text';
marcaEl.inputMode = 'decimal';
marcaEl.spellcheck = false;
marcaEl.setAttribute('aria-label', 'Compás');
Object.assign(marcaEl.style, { position: 'fixed', zIndex: '20', display: 'none', width: '6ch', padding: '2px 4px', textAlign: 'right', background: 'transparent', border: '0', outline: 'none', color: ink(0.5), textShadow: '0 0 8px rgba(0,0,0,0.9)', cursor: 'text' });
marcaEl.addEventListener('focus', () => marcaEl.select());
marcaEl.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') marcaEl.blur();
  if (ev.key !== 'Enter') return;
  const b = Number(marcaEl.value.replace(',', '.'));
  if (Number.isFinite(b)) irA(b);
  marcaEl.blur();
});
document.body.appendChild(marcaEl);
function irA(b: number) {
  const x = clamp(b, 0, TOTAL);
  setAutoplay(false);
  P = x;
  V = 0;
  target = x;
  scrollTo(0, pagina ? pagina.yDe(x) : x * PX_PER_BEAT);
}
const mouse = new THREE.Vector2();
const mouseTarget = new THREE.Vector2();
addEventListener('pointermove', (ev) => mouseTarget.set((ev.clientX / innerWidth) * 2 - 1, -((ev.clientY / innerHeight) * 2 - 1)));
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// ---------------------------------------------------------------- a frame
let leido = '';
/** The closing card is up (the last act's `outro`). */
let finAhora = false;
/** One frame at film beat `at`, ambient time `now` (ms), step `dt` (s). */
function step(now: number, dt: number, at: number) {
  const W = stage.W;
  const H = stage.H;
  const time = calm.matches ? 0 : now / 1000;
  const u = Math.min(H / 860, W / 540);
  const { pose, frame } = peli.poner(at, { time, dt, W, H, u, dpr: stage.dpr, chasis: !fixed });
  const f = frame!;
  const acto = tramos[pose.i].acto;
  const p = pose.p;
  const camera = stage.camera;
  const ef = acto.efectos?.(p) ?? {};
  stage.finish.uniforms.uCalor.value = ef.calor ?? 0;
  stage.finish.uniforms.uVel.value = ef.vel ?? 0;
  // (the hand's small parallax: the only thing on top of the film's camera, and only on screen)
  if (!fixed && !calm.matches) {
    mouse.x = damp(mouse.x, mouseTarget.x, 3, dt);
    mouse.y = damp(mouse.y, mouseTarget.y, 3, dt);
    camera.rotateY(-mouse.x * 0.025);
    camera.rotateX(mouse.y * 0.018);
    camera.updateMatrixWorld();
  }
  for (const s of FONDOS) {
    s.seguir(camera);
    s.u.uTime.value = time;
    (s.u.uRes.value as THREE.Vector2).set(W, H);
  }
  stage.render(time);

  // ---- The plate.
  if (plate.width !== W || plate.height !== H) {
    plate.width = W;
    plate.height = H;
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);
  dibujarEstelas(g, camera, W, H);
  g.save();
  acto.placa?.(g, f);
  g.restore();
  // (The brand, top left, is the frame's.) At the end the closing card is left alone.
  const c = acto.cuenta(p);
  const anio = acto.anio?.(p);
  if (c && anio != null) c.anio = textoAnio(anio);
  const rot = acto.rotulo(p);
  const kf = fixed ? 1 : 1 - marco.final;
  cuenta(g, u, H, c && { ...c, a: (c.a ?? 1) * kf }, rot, kf);
  if (plateOn && rot) lamina(g, u, W, H, rot.name, 1);
  const dicho = rot ? `${tr(rot.name)}. ${tr(rot.fact)}` : '';
  if (dicho !== leido) {
    leido = dicho;
    leer.textContent = dicho;
  }
  finAhora = !fixed && (acto.outro?.(p) ?? 0) > 0.5;
  const verMarca = marcaOn && !fixed;
  marcaEl.style.display = verMarca ? 'block' : 'none';
  if (verMarca) {
    marcaEl.style.font = FONT.mono(11 * u);
    marcaEl.style.right = `${30 * u - 4}px`;
    marcaEl.style.bottom = `${24 * u - 6}px`;
    if (document.activeElement !== marcaEl) marcaEl.value = at.toFixed(1);
  }
  if (c && acto.escalera !== false) escalera(g, u, W, H, c.h, (c.a ?? 1) * kf * (fixed ? 1 : 1 - marco.reposo));
}

// ---------------------------------------------------------------- the pace (ritmo.ts)
let ritmo: Ritmo | null = null;
let pagina: Pagina | null = null;
const crudo = new Float32Array(Math.ceil(TOTAL / RES) + 1);
let medido = 0;
let vistaAnt: Vista | null = null;
const dirV = new THREE.Vector3();
/** Where the camera looks at film beat `at`, and how far it is from what it frames: the camera alone, no drawing. */
function vistaEn(at: number): Vista {
  const pose = peli.camara(at);
  // (the gaze in the units of the first act of its chain: across a seam through the frame they turn)
  dirV.set(0, 0, -1).applyQuaternion(pose.quat).applyQuaternion(aCadena[pose.i].q);
  // (the distance in a unit the whole film shares: across a seam the units change, the picture not)
  return { dir: { x: dirV.x, y: dirV.y, z: dirV.z }, lz: Math.log(Math.max(pose.dist, 1e-300)) + escalaLog[pose.i], fov: pose.fov };
}
/** Each act's units in the first act's of its shot, as a log (so distances compare across seams). */
const aCadena = tramos.map((_, i) => peli.sims[i][tramos.findIndex((t) => t.cadena === tramos[i].cadena)]);
const escalaLog = aCadena.map((m) => Math.log(m.s));
function momentos() {
  return tramos.flatMap((t) => t.acto.tl.momentos.map((c) => ({ ...c, from: c.from + t.inicio, to: c.to + t.inicio })));
}
function medir(presupuesto: number) {
  const t0 = performance.now();
  const n = crudo.length;
  while (medido < n && performance.now() - t0 < presupuesto) {
    const v = vistaEn(Math.min(TOTAL, medido * RES));
    if (vistaAnt) crudo[medido - 1] = cambio(vistaAnt, v) / RES;
    vistaAnt = v;
    medido++;
  }
  if (medido < n || ritmo) return;
  crudo[n - 1] = crudo[n - 2];
  ritmo = ritmoDe(crudo, momentos(), AJUSTE);
  pagina = new Pagina(ritmo);
  reubicando = 3;
  spacer.style.height = `${pagina.alto + innerHeight}px`;
  scrollTo(0, pagina.yDe(target));
}

/** The scene the sound plays at film beat b: the moment there, or the one that just ended (the score names them in Spanish). */
let losMomentos: ReturnType<typeof momentos> | null = null;
function escenaEn(b: number) {
  losMomentos ??= momentos().sort((x, y) => x.from - y.from);
  let c: string | null = null;
  for (const m of losMomentos) if (m.from <= b) c = m.name;
  return c;
}
let sonoP = P;
let paso = 0;

let last = performance.now();
let grabando = false;
let medio: HTMLCanvasElement | undefined;
function frame(now: number) {
  if (grabando) return;
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (reubicando > 0) reubicando--;
  if (autoplay) {
    const v = ritmo && pagina ? pagina.en(ritmo.auto, target) : 0.45;
    const next = Math.min(TOTAL, target + dt * v);
    scrollTo(0, pagina ? pagina.yDe(next) : next * PX_PER_BEAT);
    target = next;
    if (next >= TOTAL) setAutoplay(false);
  }
  if (frozen !== null) P = frozen;
  else {
    // A critically damped spring, not a plain glide: a glide's speed jumps at every notch of the
    // wheel, and a small light moving across the frame showed each jump as a tremor. The spring's
    // speed never jumps; it settles as fast as the glide did.
    const x = P - target;
    const e = Math.exp(-RESORTE * dt);
    const k = (V + RESORTE * x) * dt;
    V = (V - RESORTE * k) * e;
    let siguiente = target + (x + k) * e;
    if (ritmo && pagina && !autoplay) {
      const lejos = Math.max(0, Math.abs(target - P) - 1.5);
      // (catching up when far behind: evenly, and at most twice as fast; it used to grow with the
      // square of the distance, and a fast hand made the film surge, Diego, 18 Nov: «tambaleante»)
      const tope = pagina.en(ritmo.tope, P) * Math.min(2, 1 + 0.3 * lejos);
      V = clamp(V, -tope, tope);
      siguiente = P + clamp(siguiente - P, -tope * dt, tope * dt);
    }
    P = siguiente;
  }
  if (porCalentar.length) {
    for (let k = 0; k < 3 && porCalentar.length; k++) step(now, dt, porCalentar.shift()!);
    if (!porCalentar.length) calentarListo();
  } else if (!ritmo && !grabando) medir(6);
  step(now, dt, P);
  marco.update({ p: P / TOTAL, playing: autoplay, cromo: cromoEn(P), inicio: 1 - smoothstep(0.05, 0.6, P), fin: finAhora ? 1 : 0 });
  // The sound: the moment on screen and how fast the journey goes (a jump is not a push).
  if (sound.on) {
    const salto = Math.abs(P - sonoP) > 3;
    paso = salto ? 0 : damp(paso, (P - sonoP) / Math.max(dt, 1e-3), 7, dt);
    sound.update({ escena: escenaEn(P), ritmo: paso, salto, tiempo: now / 1000 });
  }
  sonoP = P;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------------------------------------------------------------- measures and captures (?debug)
async function save(path: string, c: HTMLCanvasElement, q = 0.88) {
  const blob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), 'image/jpeg', q));
  await fetch(`/__guardar?f=${encodeURIComponent(path)}`, { method: 'POST', body: blob });
}
function shot(b: number, warm = 3) {
  for (let k = 0; k < warm; k++) step(0, 1 / 60, b);
  const out = document.createElement('canvas');
  out.width = stage.W;
  out.height = stage.H;
  const o = out.getContext('2d')!;
  o.drawImage(canvas, 0, 0);
  o.drawImage(plate, 0, 0);
  return out;
}
const api = {
  grabar() {
    grabando = true;
  },
  dibujar(b: number, now: number) {
    step(now, 1 / 30, b);
  },
  cuadro(b: number, now: number, q = 0.95) {
    step(now, 1 / 30, b);
    return canvas.toDataURL('image/jpeg', q);
  },
  /** The same with motion blur: the film drawn at each beat `bs[k]`, time `ts[k]`, and averaged. */
  cuadroMedio(bs: number[], ts: number[], q = 0.95) {
    const out = (medio ??= document.createElement('canvas'));
    if (out.width !== canvas.width || out.height !== canvas.height) {
      out.width = canvas.width;
      out.height = canvas.height;
    }
    const o = out.getContext('2d')!;
    bs.forEach((b, k) => {
      step(ts[k], 1 / 30 / bs.length, b);
      o.globalAlpha = 1 / (k + 1);
      o.drawImage(canvas, 0, 0);
    });
    return out.toDataURL('image/jpeg', q);
  },
  /** The camera from beat a to b every `res` beats (no drawing): beat, position, gaze, up, fov and its
   * distance to what it frames, flat (each in the units of the act that holds that beat). */
  trayecto(a: number, b: number, res = 0.02) {
    const out: number[] = [];
    const d = new THREE.Vector3();
    const u = new THREE.Vector3();
    for (let at = a; at <= b + 1e-9; at += res) {
      const pose = peli.camara(at);
      d.set(0, 0, -1).applyQuaternion(pose.quat);
      u.set(0, 1, 0).applyQuaternion(pose.quat);
      out.push(at, pose.pos.x, pose.pos.y, pose.pos.z, d.x, d.y, d.z, u.x, u.y, u.z, pose.fov, pose.dist);
    }
    return out;
  },
  /**
   * The camera as the film has it now, every `h` beats of each act (for the guards and studies):
   * per act its name, where it starts, how long it is, its chain (acts that map into each
   * other) and, flat, p, position (3), gaze (3), up (3), fov, distance to what it frames, how much it
   * rides the guide.
   */
  muestras(h = 0.02) {
    const f = new THREE.Vector3();
    const u = new THREE.Vector3();
    return tramos.map((t) => {
      const out: number[] = [];
      for (let p = 0; p < t.largo - 1e-9; p += h) {
        const pose = peli.camara(t.inicio + p);
        f.set(0, 0, -1).applyQuaternion(pose.quat);
        u.set(0, 1, 0).applyQuaternion(pose.quat);
        out.push(p, pose.pos.x, pose.pos.y, pose.pos.z, f.x, f.y, f.z, u.x, u.y, u.z, pose.fov, pose.dist, pose.lw);
      }
      // (and its very end, just before the next act takes over)
      const pose = peli.camara(t.inicio + t.largo - 1e-7);
      f.set(0, 0, -1).applyQuaternion(pose.quat);
      u.set(0, 1, 0).applyQuaternion(pose.quat);
      out.push(t.largo, pose.pos.x, pose.pos.y, pose.pos.z, f.x, f.y, f.z, u.x, u.y, u.z, pose.fov, pose.dist, pose.lw);
      return { id: t.acto.id, inicio: t.inicio, largo: t.largo, cadena: t.cadena, costura: t.costura, s: out };
    });
  },
  /**
   * The picture over [a, b] every `res` beats, small (48 × 27, luminance): for each beat, how much it
   * changed from the one before (mean, 0..255) and how bright it is. The guard looks for a change
   * much bigger than its neighbours' (something that pops in or out, a flash). Flat: beat, change, light.
   */
  imagen(a: number, b: number, res = 0.05) {
    const w = 48;
    const h = 27;
    const c = (medio ??= document.createElement('canvas'));
    c.width = w;
    c.height = h;
    const o = c.getContext('2d', { willReadFrequently: true })!;
    const out: number[] = [];
    let prev: Float32Array | null = null;
    for (let at = a; at <= b + 1e-9; at += res) {
      step(0, 1 / 60, at);
      // (as the viewer sees it: the film and the plate over it, its light that covers a cut included)
      o.drawImage(canvas, 0, 0, w, h);
      o.drawImage(plate, 0, 0, w, h);
      const d = o.getImageData(0, 0, w, h).data;
      const l = new Float32Array(w * h);
      let luz = 0;
      for (let i = 0; i < w * h; i++) {
        l[i] = 0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2];
        luz += l[i];
      }
      let dif = 0;
      if (prev) for (let i = 0; i < w * h; i++) dif += Math.abs(l[i] - prev[i]);
      out.push(+at.toFixed(3), prev ? +(dif / (w * h)).toFixed(3) : 0, +(luz / (w * h)).toFixed(2));
      prev = l;
    }
    return out;
  },
  /** The film with the plate, as the page shows it (JPEG data URL). */
  cuadroPlaca(b: number, now: number, q = 0.9) {
    return shot(b).toDataURL('image/jpeg', q);
  },
  get total() {
    return TOTAL;
  },
  get P() {
    return { P, target };
  },
  /** The pace by hand, sampled every RES beats from `desde` to `hasta`: [beat, flujo, tope, px] each. */
  pasoMano(desde = 0, hasta = TOTAL) {
    while (!ritmo) medir(1000);
    const out: number[][] = [];
    for (let i = Math.round(desde / RES); i <= Math.min(ritmo.tope.length - 1, Math.round(hasta / RES)); i++) out.push([+(i * RES).toFixed(2), +ritmo.flujo[i].toFixed(3), +ritmo.tope[i].toFixed(3), +ritmo.px[i].toFixed(1)]);
    return out;
  },
  ritmo() {
    while (!ritmo) medir(1000);
    let s = 0;
    for (const a of ritmo.auto) s += RES / a;
    return { px: Math.round(pagina!.alto), minutosAuto: +(s / 60).toFixed(1) };
  },
  /** Each act: its name, 1 (the way, as the studies had it), where it starts and how long it is, in beats. */
  /** The moments the sound's score has no scene for. */
  sinEscena: () => momentos().map((c) => c.name).filter((n) => !sound.tiene(n)),
  /** The sound of a stretch at autoplay's pace, rendered offline into docs/sonido/<nombre>.wav. */
  async sonar(desde = 0, hasta = TOTAL, nombre = 'viaje', v = 0.45) {
    const fps = 15;
    const cuadros: Sonando[] = [];
    for (let b = desde, k = 0; b < hasta; b += v / fps, k++) cuadros.push({ escena: escenaEn(b), ritmo: v, salto: false, tiempo: k / fps });
    await fetch(`/__guardar?f=docs/sonido/${nombre}.wav`, { method: 'POST', body: await sound.renderizar(cuadros, fps) });
    return { segundos: cuadros.length / fps, archivo: `docs/sonido/${nombre}.wav` };
  },
  /** Every moment of the film: [act, beat it begins, beat it ends, name]. */
  momentos: () => tramos.flatMap((t) => t.acto.tl.momentos.map((c) => [t.acto.id, +(c.from + t.inicio).toFixed(1), +(c.to + t.inicio).toFixed(1), c.name])),
  tramos: () => tramos.map((t) => [t.acto.id, 1, +t.inicio.toFixed(2), +t.largo.toFixed(2)]),
  etiquetas: () => tramos.map((t) => [t.acto.id, Object.fromEntries([...(t.acto.tl as unknown as { labels: Map<string, number> }).labels].map(([k, v]) => [k, +(v + t.inicio).toFixed(2)]))]),
  /**
   * The guards' measure of the camera (no drawing): every `res` beats, how far it moved relative to
   * its distance from what it frames, how much its gaze turned and its horizon rolled (degrees), all
   * in one act's units across a seam. Flat: beat, move, turn, roll, lw.
   */
  movimiento(a: number, b: number, res = 0.02) {
    const out: number[] = [];
    let prev: ReturnType<typeof peli.camara> | null = null;
    const f0 = new THREE.Vector3();
    const f1 = new THREE.Vector3();
    const u0 = new THREE.Vector3();
    const u1 = new THREE.Vector3();
    for (let at = a; at <= b + 1e-9; at += res) {
      const pose = peli.camara(at);
      if (prev) {
        // (the last pose in this act's units)
        const m = peli.sims[prev.i][pose.i];
        const pp = m.aplicar(prev.pos, new THREE.Vector3());
        const mov = pp.distanceTo(pose.pos) / Math.max(pose.dist, 1e-300);
        const qp = m.girar(prev.quat);
        f0.set(0, 0, -1).applyQuaternion(qp);
        f1.set(0, 0, -1).applyQuaternion(pose.quat);
        u0.set(0, 1, 0).applyQuaternion(qp);
        u1.set(0, 1, 0).applyQuaternion(pose.quat);
        const giro = THREE.MathUtils.radToDeg(f0.angleTo(f1));
        u0.addScaledVector(f1, -u0.dot(f1)).normalize();
        const alabeo = THREE.MathUtils.radToDeg(u0.angleTo(u1));
        out.push(+at.toFixed(3), mov, giro, alabeo, pose.lw);
      }
      prev = pose;
    }
    return out;
  },
  /**
   * The contract at every seam (CHASIS.md): the picture on either side, a hair before and after. Per
   * seam: where it is, its kind, and for a seam through a shared world, how far apart that world's
   * centre falls on the screen (px of 1600 × 900).
   */
  contratos() {
    const cam = new THREE.PerspectiveCamera(40, 16 / 9, 1e-9, 1e9);
    const v = new THREE.Vector3();
    const ver = (pose: ReturnType<typeof peli.camara>, punto: THREE.Vector3) => {
      cam.position.copy(pose.pos);
      cam.quaternion.copy(pose.quat);
      cam.fov = pose.fov;
      cam.near = pose.dist * 1e-6;
      cam.far = pose.dist * 1e6;
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      const q = punto.clone().project(cam);
      return q.z < 1 ? [(q.x * 0.5 + 0.5) * 1600, (0.5 - q.y * 0.5) * 900] : [NaN, NaN];
    };
    return tramos.slice(1).map((t, k) => {
      const A = tramos[k].acto;
      const B = t.acto;
      const antes = peli.camara(t.inicio - 1e-6);
      const despues = peli.camara(t.inicio + 1e-6);
      let mundo = NaN;
      if (A.salida && B.entrada && t.costura !== 'corte') {
        const a = ver(antes, A.salida.pos.clone());
        const b = ver(despues, peli.sims[k + 1][k + 1].aplicar(B.entrada.pos, v.clone()));
        mundo = Math.hypot(a[0] - b[0], a[1] - b[1]);
      }
      return { de: A.id, a: B.id, en: +t.inicio.toFixed(2), tipo: t.costura, mundo: +mundo.toFixed(1), tapa: +(A.tapa?.(tramos[k].largo) ?? 0).toFixed(2) };
    });
  },
  /**
   * The camera of act i over [desde, hasta] (beats in the act) written as a shot (chasis/toma.ts), for
   * moving a stretch of baked camera onto written keys: every `cada` beats, averaged over the stretch
   * round it (its jitter out), what it looks at being the act's centre (`cx…`) drawn to the guide as
   * much as the camera rode it (`lw`): p, az, el, ld, lw, mx, my, fov, roll.
   */
  transcribir(i: number, desde: number, hasta: number, cada = 1.2, mirada = false) {
    const t = tramos[i];
    const tl = t.acto.tl;
    const h = 0.05;
    const filas: number[][] = [];
    const f = new THREE.Vector3();
    const u = new THREE.Vector3();
    const c = new THREE.Vector3();
    const v = new THREE.Vector3();
    const q = new THREE.Quaternion();
    let azAnt = NaN;
    for (let p = Math.max(0, desde - cada); p <= Math.min(t.largo, hasta + cada) + 1e-9; p += h) {
      const pose = peli.camara(t.inicio + Math.min(p, t.largo - 1e-6));
      // (`mirada`: what it looks at is the point straight ahead at its distance, written as the centre)
      const lw = pose.guia && !mirada ? pose.lw : 0;
      if (mirada) c.set(0, 0, -pose.dist).applyQuaternion(pose.quat).add(pose.pos);
      else c.set(tl.get('cx', p), tl.get('cy', p), tl.get('cz', p));
      if (pose.guia && !mirada) c.lerp(pose.guia, lw);
      v.copy(pose.pos).sub(c);
      const d = v.length();
      v.divideScalar(d);
      let az = THREE.MathUtils.radToDeg(Math.atan2(v.x, v.z));
      if (Number.isFinite(azAnt)) az += 360 * Math.round((azAnt - az) / 360);
      azAnt = az;
      const el = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(v.y, -1, 1)));
      // (where that centre sits on the screen, and the roll against a level horizon)
      q.copy(pose.quat).invert();
      const enCam = c.clone().sub(pose.pos).applyQuaternion(q);
      const mx = THREE.MathUtils.radToDeg(Math.atan2(enCam.x, -enCam.z));
      const my = THREE.MathUtils.radToDeg(Math.atan2(enCam.y, Math.hypot(enCam.x, enCam.z)));
      f.set(0, 0, -1).applyQuaternion(pose.quat);
      u.set(0, 1, 0).applyQuaternion(pose.quat);
      const nivel = new THREE.Vector3(0, 1, 0).addScaledVector(f, -f.y).normalize();
      const roll = THREE.MathUtils.radToDeg(Math.atan2(nivel.clone().cross(u).dot(f), nivel.dot(u)));
      filas.push([p, az, el, Math.log10(d), lw, mx, my, pose.fov, roll, ...(mirada ? [c.x, c.y, c.z] : [])]);
    }
    const out: number[][] = [];
    for (let p = desde; p <= hasta + 1e-9; p += cada) {
      const s = cada * 0.45;
      const ncol = filas[0].length;
      const k = new Array(ncol).fill(0);
      let w = 0;
      for (const r of filas) {
        const x = Math.exp(-0.5 * ((r[0] - p) / s) ** 2);
        if (x < 1e-4) continue;
        for (let j = 1; j < ncol; j++) k[j] += r[j] * x;
        w += x;
      }
      out.push([+p.toFixed(3), ...k.slice(1).map((x, j) => +(x / w).toFixed(j >= 8 ? 5 : j === 2 || j === 3 ? 3 : 2))]);
    }
    return out;
  },
  /**
   * The first row of act i's written shot (see `transcribir`) that is the last act's last picture, in
   * act i's units: for a seam through a shared world, so the two cameras are one. Looks at act i's own
   * centre (`lw` 0).
   */
  entradaDe(i: number) {
    const pose = peli.camara(tramos[i].inicio - 1e-6);
    const m = peli.sims[i - 1][i];
    const pos = m.aplicar(pose.pos, new THREE.Vector3());
    const quat = m.girar(pose.quat, new THREE.Quaternion());
    const tl = tramos[i].acto.tl;
    const c = new THREE.Vector3(tl.get('cx', 0), tl.get('cy', 0), tl.get('cz', 0));
    const v = pos.clone().sub(c);
    const d = v.length();
    v.divideScalar(d);
    const G = THREE.MathUtils.radToDeg;
    const enCam = c.clone().sub(pos).applyQuaternion(quat.clone().invert());
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(quat);
    const u = new THREE.Vector3(0, 1, 0).applyQuaternion(quat);
    const nivel = new THREE.Vector3(0, 1, 0).addScaledVector(f, -f.y).normalize();
    return [0, G(Math.atan2(v.x, v.z)), G(Math.asin(v.y)), Math.log10(d), 0, G(Math.atan2(enCam.x, -enCam.z)), G(Math.atan2(enCam.y, Math.hypot(enCam.x, enCam.z))), pose.fov, G(Math.atan2(nivel.clone().cross(u).dot(f), nivel.dot(u)))].map((x) => +x.toFixed(4));
  },
  /**
   * The camera's jolts (the guards): every `h` beats, how much its velocity changes, against its
   * distance from what it frames (distances per beat²). A sudden change of pace or of the way it moves,
   * a corner taken at once, is a spike over its neighbours; a huge one is a jolt however smooth. Flat
   * per jolt: beat, size, against its neighbours.
   */
  tirones(a: number, b: number, h = 0.02) {
    const P: [THREE.Vector3, number, number, number][] = [];
    for (let at = a; at <= b + 1e-9; at += h) {
      const ps = peli.camara(at);
      P.push([ps.pos.clone(), ps.dist, ps.i, at]);
    }
    const A: [number, number][] = [];
    for (let k = 2; k < P.length; k++) {
      if (P[k][2] !== P[k - 1][2] || P[k - 1][2] !== P[k - 2][2]) {
        A.push([P[k - 1][3], 0]);
        continue;
      }
      const v1 = P[k - 1][0].clone().sub(P[k - 2][0]).divideScalar(h);
      const v2 = P[k][0].clone().sub(P[k - 1][0]).divideScalar(h);
      A.push([P[k - 1][3], v2.sub(v1).length() / h / Math.max(P[k - 1][1], 1e-300)]);
    }
    const out: number[] = [];
    for (let k = 3; k < A.length - 3; k++) {
      const vec = Math.max(A[k - 3][1], A[k - 2][1], A[k + 2][1], A[k + 3][1]);
      const pico = A[k][1] > 20 && A[k][1] > 2.5 * vec;
      if ((pico || A[k][1] > 400) && A[k][1] >= A[k - 1][1] && A[k][1] >= A[k + 1][1]) out.push(+A[k][0].toFixed(2), +A[k][1].toFixed(0), +(A[k][1] / Math.max(vec, 1e-9)).toFixed(1));
    }
    return out;
  },
  /** The fastest each act's own lights come and go (their `presencias`), against FUNDIDO_MIN. */
  presencias(res = 0.01) {
    const out: [string, string, number, number][] = [];
    for (const t of tramos) {
      for (const n of t.acto.presencias ?? []) {
        let peor = 0;
        let donde = 0;
        for (let p = 0; p < t.largo; p += res) {
          const d = Math.abs(t.acto.tl.get(n, p + res) - t.acto.tl.get(n, p)) / res;
          if (d > peor) {
            peor = d;
            donde = p;
          }
        }
        // (a full change in FUNDIDO_MIN beats is the fastest allowed: a slope of 1 / FUNDIDO_MIN, eased ×1.5)
        if (peor > 1.5 / FUNDIDO_MIN) out.push([t.acto.id, n, +(donde + t.inicio).toFixed(2), +peor.toFixed(2)]);
      }
    }
    return out;
  },
  /** Each seam: what the camera's ride does across it (the camera's own move there, no drawing). */
  costuras() {
    return tramos.slice(1).map((t, k) => ({ de: tramos[k].acto.id, a: t.acto.id, en: t.inicio, tipo: t.costura, tapa: +(tramos[k].acto.tapa?.(tramos[k].largo) ?? 0).toFixed(2) }));
  },
  async listo() {
    await Promise.all(tramos.map((t) => t.acto.listo));
    await calentado;
    await calentadoTodo;
    await document.fonts.ready;
  },
  async hoja(path: string, beats: number[], cols = 5, tw = 384) {
    await api.listo();
    const th = Math.round((tw * stage.H) / stage.W);
    const out = document.createElement('canvas');
    out.width = cols * tw;
    out.height = Math.ceil(beats.length / cols) * th;
    const o = out.getContext('2d')!;
    for (const [k, b] of beats.entries()) {
      o.drawImage(shot(b), (k % cols) * tw, Math.floor(k / cols) * th, tw, th);
      o.font = `500 ${Math.round(12 * (tw / 640))}px "Geist Mono Variable"`;
      o.fillStyle = 'rgba(0,0,0,0.6)';
      o.fillRect((k % cols) * tw + 6, Math.floor(k / cols) * th + 6, 54 * (tw / 384), 18 * (tw / 384));
      o.fillStyle = '#ece7db';
      o.fillText(b.toFixed(1), (k % cols) * tw + 10, Math.floor(k / cols) * th + 19 * (tw / 384));
    }
    await save(path, out);
    return [out.width, out.height];
  },
};
if (params.has('debug')) Object.assign(window, { viaje: api, peli, escena: stage.scene, stage });
