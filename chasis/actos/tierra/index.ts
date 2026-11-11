import * as THREE from 'three';
import { EASE, Timeline } from '../../../estudios/timeline';
import { enfocar, materia, materiaBuilder, type Nube } from '../../../estudios/motor/materia';
import { lerp } from '../../../estudios/motor/math';
import { ease, mapaTierra } from '../../../estudios/comun';
import { tierra as tierraHorizontes } from '../../../src/horizontes';
import { TEAL, caraHacia, dirLatLon, potencia, puntoTu, anioEn } from '../../../estudios/remake';
import { angulos } from '../../../estudios/rig';
import { crearChispa, type Chispa } from '../../../estudios/chispa';
import { FIN as FIN_SALTO, salto } from '../despierta/camara';
import { travesia } from './camara';

/** The beats over which the route gives the camera to the last shot (the whole Earth with its ring). */
const MEZCLA_FIN = 2.6;
import type { Rotulo } from '../../../estudios/placa';
import type { Acto, EscenaChasis, FrameActo, PlanoCamara } from '../../tipos';
import { mezclar, toma as plano } from '../../toma';
import { GLSL_RED, GLSL_SALA, ORIGEN_RED, ciudadDatos, redDatos, rutasRed, salaDatos } from '../../../estudios/momentos-tierra';
import { V, CARA, CABLE, TU_EN, SOL, ALTO, rutaTierra, BRILLO, llegada, DC, COPIAS, HALO, HALO_IR, GEO, lpDe, base, luces, GLSL_LUCES, mapaCalor, CALOR, cableDatos, cargaDatos, anilloDatos, marcoSala } from './mundo';

/**
 * Study A of the remake: scenes 6 and 7 of ESCALETA.md, «La Tierra de noche» and «El cable»
 * (GUION.md, moments 15–19).
 *
 * The Earth fills half the frame with its night towards us (Europe, Africa, the Middle East, India).
 * Two hundred years of lights spread over it like a slow fire, first in Europe and North America,
 * then everywhere at once. «Hoy»: the point among the lights. The camera turns towards the day side,
 * enormous next to our lights. A curtain sweeps the frame and the Earth is seen by its heat. From the
 * equator a teal thread rises: the elevator. The camera rides up beside it while factories and data
 * centres climb past, and the Earth cools as its industry leaves. At the top, a ring of industry
 * round the planet: type I.
 *
 * Ways: 1 «Luces», the night as it is photographed (fine, warm, a dust of small towns); 2 «Red», the
 * same cities as knots joined by threads of light, with pulses running along them (the network that
 * the brain becomes in scene 5).
 *
 * Units: Earth radii, the Earth at the origin.
 */

export { CARA, SOL, S_CAIRO, rutaTierra, rutaSuave, montarTierra, VUELO, llegada, rumboTierra, sueloTierra, luces } from './mundo';

export const tierraNoche: EscenaChasis = {
  id: 'tierra',
  montar(stage): Acto {
    // (the way Diego chose: «Luces»)
    const red = false;
    const root = stage.root;
    const { camera } = stage;

    const earth = new THREE.Group();
    earth.quaternion.copy(caraHacia(CARA.lat, CARA.lon));
    root.add(earth);
    const base = `${import.meta.env.BASE_URL}texturas/`;
    const calorU = { uCalor: { value: null as THREE.Texture | null }, uIR: { value: 0 }, uWarm: { value: 0 }, uWipe: { value: -2 }, uWipeAx: { value: V(1, 0, 0) } };
    const planeta = tierraHorizontes(base, { giro: 0, superficie: { ...CALOR, uniforms: calorU } });
    earth.add(planeta.group);

    const cDir = dirLatLon(CABLE.lat, CABLE.lon);
    const cW = cDir.clone().applyQuaternion(earth.quaternion);
    /** The last view: 48° above the equator and turned from the cable, so the ring opens and the cable shows in profile. */
    const norte = V(0, 1, 0).applyQuaternion(earth.quaternion);
    const fin = angulos(cW.clone().applyAxisAngle(norte, THREE.MathUtils.degToRad(-75)).multiplyScalar(Math.cos(0.84)).addScaledVector(norte, Math.sin(0.84)));
    const tuPos = dirLatLon(TU_EN.lat, TU_EN.lon).multiplyScalar(1.004);

    const nubes: Nube[] = [];
    const add = (n: Nube) => {
      n.u.uSpread.value = 0;
      earth.add(n.points);
      nubes.push(n);
      return n;
    };
    const comunes = () => ({ uCamL: { value: V() }, uSunL: { value: V() }, uWipe: { value: -2 }, uWipeAx: { value: V(1, 0, 0) } });

    const cable = add(
      materia(cableDatos(cDir), {
        pre: /* glsl */ `uniform float uAlto;`,
        move: /* glsl */ `
          em *= 1.0 - smoothstep(uAlto - 0.25, uAlto, aKind);
          em *= 1.0 - 0.9 * smoothstep(${GEO.toFixed(1)}, ${ALTO.toFixed(1)}, aKind);
          float dz = (aKind - uAlto) / 0.12;
          em *= 1.0 + 3.0 * exp(-dz * dz);
        `,
        uniforms: { uAlto: { value: 1 } },
      }),
    );
    cable.u.uFuente.value = 0.3;
    const carga = add(
      materia(cargaDatos(cDir), {
        pre: /* glsl */ `uniform vec3 uC; uniform float uInd, uAlto;`,
        move: /* glsl */ `
          float h = 1.03 * pow(${ALTO.toFixed(1)} / 1.03, fract(aKind + uTime * 0.0045));
          p = position + uC * h;
          em *= step(aDelay, uInd) * smoothstep(1.03, 1.08, h) * (1.0 - smoothstep(uAlto - 0.3, uAlto, h));
          em *= 1.0 - 0.8 * smoothstep(${GEO.toFixed(1)}, ${ALTO.toFixed(1)}, h);
        `,
        uniforms: { uC: { value: cDir.clone() }, uInd: { value: 0 }, uAlto: { value: 1 } },
      }),
    );
    carga.u.uFuente.value = 0.15;
    const anillo = add(
      materia(anilloDatos(CABLE.lon), {
        pre: /* glsl */ `uniform float uAni;`,
        move: /* glsl */ `em *= smoothstep(aKind - 0.08, aKind, uAni * 1.08);`,
        uniforms: { uAni: { value: 0 } },
      }),
    );
    anillo.u.uFuente.value = 0.35;
    // (small: seen close in «Hoy», a bigger one fell apart into its halo of points)
    const tu = add(puntoTu(tuPos, 0.0028));

    // The spark, the submarine cable it takes, and the copies that leave the data centre.
    const cableB = materiaBuilder(311);
    // A fine line on the sea floor, not a tube: many small points.
    for (let i = 0; i < 40000; i++) {
      const sv = 5 + cableB.r() * 3;
      const q = rutaTierra(sv).normalize().multiplyScalar(0.9994);
      cableB.push(q.x, q.y, q.z, TEAL, 0.00012, 0.28, { delay: (sv - 5) / 3 });
    }
    // (a pulse runs along it to Mumbai: a bright head, the cable lit behind it, faint ahead)
    const cableMar = add(
      materia(cableB.data(), {
        pre: `uniform float uOn, uPulso;`,
        move: /* glsl */ `
          float detras = 1.0 - smoothstep(uPulso - 0.004, uPulso + 0.004, aDelay);
          float cabeza = exp(-pow((aDelay - uPulso) * 70.0, 2.0));
          em *= uOn * (0.22 + 0.78 * detras + 7.0 * cabeza);
          sz *= 1.0 + 2.5 * cabeza;
        `,
        uniforms: { uOn: { value: 0 }, uPulso: { value: 0 } },
      }),
    );
    cableMar.u.uFuente.value = 0.5;
    const copias: { ch: Chispa; a: THREE.Vector3; b: THREE.Vector3 }[] = COPIAS.map(([la, lo]) => {
      const ch = crearChispa();
      earth.add(ch.nube.points);
      return { ch, a: dirLatLon(DC[0], DC[1]), b: dirLatLon(la, lo) };
    });
    const arcoCopia = (c: { a: THREE.Vector3; b: THREE.Vector3 }) => (sv: number, out: THREE.Vector3) => {
      const t = THREE.MathUtils.clamp(sv, 0, 1);
      const w = c.a.angleTo(c.b);
      const sw = Math.sin(w) || 1;
      out.copy(c.a).multiplyScalar(Math.sin((1 - t) * w) / sw).addScaledVector(c.b, Math.sin(t * w) / sw);
      return out.normalize().multiplyScalar(1.006 + 0.02 * Math.sin(Math.PI * t));
    };

    // The world's undersea cables, that the pulse lights from Mumbai.
    const cables = add(materia(redDatos(), { ...GLSL_RED, uniforms: { uFrente: { value: -1 }, uRed: { value: 0 }, uResto: { value: 1 }, uCamL: { value: V() } } }));
    cables.u.uFuente.value = 0.7;
    // And the pulse's heads: sparks, copies of ours, one down each cable as the pulse reaches it.
    const corredores = rutasRed().map((r) => {
      const ch = crearChispa();
      earth.add(ch.nube.points);
      return { ...r, ch };
    });

    // The data centre's hall, in metres, standing on the ground at DC (its own frame: east, up, south).
    const { M, dcW, qL, qSala } = marcoSala(earth.quaternion);
    const salaG = new THREE.Group();
    salaG.position.copy(dcW);
    salaG.quaternion.copy(qL).multiply(qSala);
    salaG.scale.setScalar(M);
    root.add(salaG);
    const sala = materia(salaDatos(), { ...GLSL_SALA, uniforms: { uSala: { value: 0 }, uOla: { value: -1 }, uXOla: { value: 0 }, uTealS: { value: TEAL.clone() } } });
    sala.u.uSpread.value = 0;
    sala.u.uFuente.value = 1;
    // (its sizes are metres, like its places)
    sala.u.uSizeUnit.value = M;
    salaG.add(sala.points);
    nubes.push(sala);
    const ciudad = materia(ciudadDatos(), { pre: `uniform float uCiudad;`, move: `em *= uCiudad;`, uniforms: { uCiudad: { value: 0 } } });
    ciudad.u.uSpread.value = 0;
    ciudad.u.uFuente.value = 1;
    ciudad.u.uSizeUnit.value = M;
    salaG.add(ciudad.points);
    nubes.push(ciudad);

    let lucesN: Nube | null = null;
    const listo = (async () => {
      const img = await mapaTierra();
      const l = luces(img, red);
      lucesN = materia(l.data, { ...GLSL_LUCES, uniforms: { ...comunes(), uAnio: { value: 1800 }, uIR: { value: 0 }, uRed: { value: red ? 1 : 0 }, uLuz: { value: 1 }, uOlaL: { value: 0 }, uBaja: { value: 1 }, uOlaC: { value: dirLatLon(ORIGEN_RED[0], ORIGEN_RED[1]) }, uTealL: { value: TEAL.clone() } }, extra: { aDat: [l.dat, 4] } });
      lucesN.u.uFuente.value = 0.5;
      add(lucesN);
      calorU.uCalor.value = mapaCalor(img);
      await planeta.listo;
    })();

    // ---------------------------------------------------------------- the moments (GUION.md 15–19)
    const tl = new Timeline();
    /** A tween that starts `off` beats after the cursor (the cursor stays). */
    const luego = (off: number, dur: number, v: Record<string, number>, e: ((t: number) => number) | null = null) => {
      tl.wait(off);
      tl.with(dur, v, e);
      tl.wait(-off);
    };
    tl.set({ cx: 0, cy: 0, cz: 0, ox: 0, oy: 0, oz: 0, ...llegada(0), roll: 0, mx: 0, my: 0, anio: 2026, tu: 0, wipe: -1.4, warm: 0, ir: 0, presencia: 1, alto: 1, ind: 0, ani: 0, lh: 1, lp2: 13.28, lw: 0, on: 1, cable: 0, dc: 0, copias: 0, vel: 0, frente: -0.05, cables: 0, resto: 1, ola: -1, brillo: BRILLO, pulso: -0.02 });
    // (the lights as bright as the brain's network that became them, at the seam; their own by the hall)
    luego(3.0, 2.6, { brillo: 1 });
    // (and again on the way down onto Mumbai, where they are few and small)
    tl.keyAt(7.2, { brillo: 1 }).keyAt(8.4, { brillo: 2.2 }).keyAt(9.8, { brillo: 1 });

    // Under the Red Sea and the Arabian Sea in a cable to Mumbai; as the pulse lands, it runs on along
    // every cable of the world, coast to coast and over the curve of the Earth to its other side.
    tl.label('otroLado').caption(6.4, 'Al otro lado del mundo', 'Lo que piensa uno, en un instante lo sabe el otro lado del mundo.');
    tl.with(0.8, { cable: 1 });
    luego(0.6, 3.6, { pulso: 1.02 });
    tl.wait(4.2);
    luego(-0.3, 0.4, { cables: 1 });
    tl.keyAt(tl.at('otroLado') + 3.9, { frente: -0.12 });
    tl.keyAt(tl.at('otroLado') + 4.2, { frente: 0 });
    tl.keyAt(tl.at('otroLado') + 5.3, { frente: 0.55 });
    tl.keyAt(tl.at('otroLado') + 7.2, { frente: 3.5 });
    tl.wait(2.2);

    // Down into the data centre: along an aisle of racks whose lights take our teal (its wave is tied to
    // the camera, below); then out, its copies leaving.
    tl.label('maquinas').caption(7.6, 'Las máquinas que piensan', 'Y ahora pensamos también fuera de la cabeza. Las máquinas que piensan crecen cada año.');
    luego(0, 1.6, { cable: 0 });
    luego(0.4, 2.4, { resto: 0 });
    luego(0, 2.0, { dc: 1 });
    luego(2.8, 0.4, { on: 0 });
    luego(5.0, 2.6, { copias: 1 });
    luego(3.3, 0.4, { cables: 0 });
    tl.wait(7.6);

    tl.label('luces').caption(4.4, 'Doscientos años de luces', 'En doscientos años encendimos el planeta: primero de a poco, después de golpe.');
    tl.with(1.8, { dc: 0, on: 0 });
    // (the moment: down low over the night side as the lights come on, the horizon curving away and
    // the towns igniting beneath, first a few, then all at once; then back up for «today»)
    // (gliding low from India to Arabia towards the horizon over Europe as the years go back to 1800,
    // the lights going out, and on again, first a few, then all at once)
    // (never all dark: back a generation, the lights here fading to their first towns, and on again)
    tl.to(0.7, { anio: 1994, brillo: 1.8 });
    tl.to(3.7, { anio: 2026 });
    tl.keyAt(tl.at('luces') + 5.6, { brillo: 1 });

    tl.label('hoy').caption(3.6, 'Hoy', 'Hoy usamos diecinueve billones de vatios: tipo 0,73 en la escala de Kardashev. Unos pocos encienden la pantalla en que miras esto.');
    luego(0.4, 0.9, { tu: 1 });
    tl.wait(3.6);

    tl.label('energia').caption(3.6, 'Más energía, más calor', 'Hay espacio para crecer: el Sol le da a la Tierra casi diez mil veces más. Pero lo que usamos termina como calor.');
    tl.with(1.0, { tu: 0 });
    tl.wait(3.6);

    tl.label('calor').caption(3.9, 'El calor nos echa', 'Un planeta solo se enfría brillando hacia el espacio. Si seguimos creciendo aquí, se recalienta: hay que salir.');
    tl.with(0.01, { ir: 1 });
    luego(0.3, 1.8, { wipe: 1.4 }, EASE.sine);
    luego(1.4, 2.4, { warm: 1, lp2: 16 });
    luego(1.6, 1.6, { presencia: 0.45 });
    tl.wait(3.9);

    // The thread rises from the equator, seen from the side, and the Earth cools as the industry
    // climbs it, the camera beside it.
    tl.label('cable').caption(10.4, 'La industria sale al espacio', 'Las fábricas suben por el cable. Allá arriba su calor se va al vacío, y podemos seguir creciendo hasta el tipo I.');
    tl.with(1.8, { alto: ALTO });
    luego(0.6, 2.4, { ind: 1 });
    luego(0.5, 2.4, { warm: 0 });
    luego(1.3, 1.9, { ir: 0, presencia: 1 });
    tl.wait(10.4);
    luego(-2.2, 3.0, { ani: 1 });
    // The last shot: the whole Earth with its ring (where the system's act begins), still; the route
    // comes to it and gives it the camera (camara.ts).
    tl.wait(3.0);
    const P_FIN = tl.at('cable') + 13.4;
    {
      const finToma = { cx: 0, cy: 0, cz: 0, az: fin.az, el: fin.el, ld: 1.36, ox: 0, oy: 0, oz: 0, pitch: -90, yaw: 90, roll: 0, mx: 0, my: 0, lw: 0, fov: 34 };
      tl.keyAt(P_FIN - MEZCLA_FIN, finToma).keyAt(P_FIN, finToma);
    }
    tl.label('fin').wait(0.6);

    // ---- The camera (camara.ts): one route from the leap out of the brain, which it takes over over
    // the first beats, to the whole Earth with its ring, which it gives the camera to over the last.
    const elSalto = salto();
    const mia = travesia(plano(tl, P_FIN, null, { pos: V(), quat: new THREE.Quaternion(), fov: 40, dist: 1, lw: 0 }).pos.clone());
    const laRuta = mia.ruta;
    const enSalto: PlanoCamara = { pos: V(), quat: new THREE.Quaternion(), fov: 40, dist: 1, lw: 0 };
    const enFin: PlanoCamara = { pos: V(), quat: new THREE.Quaternion(), fov: 40, dist: 1, lw: 0 };
    // The racks take our teal as the camera comes into the aisle: the wave runs from the hall's middle,
    // ahead of it, and both ways.
    tl.keyAt(mia.t.sala0, { ola: -1 }).keyAt(mia.t.sala0 + 2.6, { ola: 34 });
    const solL = V();
    const camL = V();
    const inv = new THREE.Quaternion();
    const centroV = V();

    return {
      id: 'tierra',
      tl,
      grupo: root as THREE.Group,
      listo,
      cerca: 2e-9,
      lejos: 400,
      // (sistema takes over round the Earth: its centre, a radius)
      salida: { pos: V(), escala: 1 },
      film: { strength: 0.7, radius: 0.5, threshold: 0.42, exposure: 1.15 },
      // (`ir` switches at once, but under its curtain: what shows is `wipe`)
      presencias: ['cable', 'dc', 'copias', 'cables', 'resto', 'tu', 'presencia', 'ind', 'ani', 'on'],
      // (despierta lands on the same Earth, at the same place: its glide goes on here)
      entrada: { pos: V(), escala: 1 },
      costura: 'mundo',
      guia(p, out) {
        laRuta.lugar(p + 0.8, out);
        return true;
      },
      camara(p, _ch, out) {
        laRuta.camara(p, out);
        const k = 1 - THREE.MathUtils.smootherstep(p, 0.4, 3.4);
        if (k > 0) mezclar(out, elSalto.ruta.camara(FIN_SALTO + p, enSalto), k, out);
        const w = THREE.MathUtils.smootherstep(p, P_FIN - MEZCLA_FIN, P_FIN);
        if (w > 0) mezclar(out, plano(tl, p, null, enFin), w, out);
      },
      escalera: false,
      cuenta(p) {
        const anio = tl.get('anio', p);
        const c = p < tl.at('luces') ? potencia(13.28) : p < tl.at('hoy') ? potencia(lpDe(anio)) : p < tl.at('calor') ? potencia(13.28, 'hoy · ') : potencia(tl.get('lp2', p));
        // How far we reach: one world, ours.
        return { ...c, alcance: '1 mundo' };
      },
      // The years: the two hundred years of lights, today, and the first steps out (soon: the
      // machines that think make everything go faster).
      anio(p) {
        if (p >= tl.at('luces') && p < tl.at('hoy')) return tl.get('anio', p);
        const a = (l: string) => tl.at(l);
        return anioEn(p, [[0, 2026], [a('energia'), 2026], [a('calor'), 2030], [a('cable'), 2034], [a('fin'), 2045]]);
      },
      rotulo(p): Rotulo | null {
        const c = tl.captionAt(p);
        return c ? { capitulo: 'II · Nosotros, hoy', name: c.name, fact: c.fact } : null;
      },
      update(f: FrameActo) {
        const p = f.p;
        const t = f.time;
        const camera = f.camera;
        earth.updateMatrixWorld();

        inv.copy(earth.quaternion).invert();
        solL.copy(SOL).applyQuaternion(inv);
        camL.copy(camera.position).applyQuaternion(inv);
        planeta.update({ sol: solL, camara: camL, focal: f.focal, dpr: f.dpr, tiempo: t, presencia: tl.get('presencia', p) * THREE.MathUtils.smoothstep(camera.position.length() - 1, 0.00004, 0.0008) });
        cableMar.u.uOn.value = tl.get('cable', p);
        cableMar.u.uPulso.value = tl.get('pulso', p);
        // The pulse along the world's cables, and the ring it runs over the lights; how high the camera
        // is (lights, cables and ground fade as it goes down below them, into the hall).
        const alt = camera.position.length() - 1;
        const frente = tl.get('frente', p);
        cables.u.uFrente.value = frente;
        cables.u.uRed.value = tl.get('cables', p) * THREE.MathUtils.smoothstep(alt, 0.003, 0.008);
        cables.u.uResto.value = tl.get('resto', p);
        cables.u.uCamL.value.copy(camL);
        const enRed = tl.get('cables', p);
        for (const c of corredores) {
          // (lit as the pulse reaches its cable, gone a little after it reaches the end)
          const on = enRed * THREE.MathUtils.smoothstep(frente, c.d0 - 0.005, c.d0 + 0.03) * (1 - THREE.MathUtils.smoothstep(frente, c.d0 + c.largo, c.d0 + c.largo + 0.25)) * THREE.MathUtils.smoothstep(alt, 0.003, 0.008);
          c.ch.update(c.camino, frente, 0.0016, on, 0, camL, f.focal, f.dpr, t);
        }
        // (from afar the hall is a glow, its light spread over all it covers: dimmer with the square of
        // the distance past a few tens of metres, so it never burns as one point)
        const dSala = Math.max(1e-9, camera.position.distanceTo(salaG.position)) / M;
        sala.u.uSala.value = tl.get('dc', p) * Math.min(1, (30 / dSala) ** 2);
        // (the city round it only on the way down and up: gone from afar, and from inside the hall; down
        // to a few metres over it, so the hall is never alone in the black)
        const altM = alt / M;
        ciudad.u.uCiudad.value = tl.get('dc', p) * Math.min(1, (20000 / Math.max(altM, 1)) ** 2) * THREE.MathUtils.smoothstep(altM, 3.5, 14);
        sala.u.uOla.value = tl.get('ola', p);
        const cp = tl.get('copias', p);
        // (each copy stays lit where it arrives, and they all fade together with the data centre)
        const enc = THREE.MathUtils.smoothstep(cp, 0.0, 0.04) * tl.get('dc', p);
        for (const c of copias) c.ch.update(arcoCopia(c), cp, 0.012, enc, 0, camL, f.focal, f.dpr, t);

        const ir = tl.get('ir', p);
        const wipe = ir > 0 ? tl.get('wipe', p) : -2;
        // The curtain sweeps from the left of the frame to its right: the camera's right, planet frame.
        const eje = V(1, 0, 0).applyQuaternion(camera.quaternion).applyQuaternion(inv);
        calorU.uIR.value = ir;
        calorU.uWipe.value = wipe;
        calorU.uWipeAx.value.copy(eje);
        calorU.uWarm.value = tl.get('warm', p);
        if (planeta.halo) planeta.halo.uColor.value.copy(HALO).lerp(HALO_IR, ir * ease(-1, 1, wipe));
        if (lucesN) {
          lucesN.u.uCamL.value.copy(camL);
          lucesN.u.uSunL.value.copy(solL);
          lucesN.u.uAnio.value = tl.get('anio', p);
          lucesN.u.uWipe.value = wipe;
          lucesN.u.uWipeAx.value.copy(eje);
          lucesN.u.uIR.value = ir;
          lucesN.u.uOlaL.value = tl.get('resto', p) > 0.001 ? Math.max(0, frente) * tl.get('cables', p) : 0;
          lucesN.u.uBaja.value = Math.min(1, alt / 0.006);
          lucesN.u.uLuz.value = THREE.MathUtils.smoothstep(alt, 0.000012, 0.00008) * Math.sqrt(tl.get('brillo', p));
          lucesN.u.uSizeUnit.value = tl.get('brillo', p);
        }
        const alto = tl.get('alto', p);
        cable.u.uAlto.value = alto;
        carga.u.uAlto.value = alto;
        carga.u.uInd.value = tl.get('ind', p);
        anillo.u.uAni.value = tl.get('ani', p);
        tu.u.uGain.value = tl.get('tu', p) * (1 + 0.25 * Math.sin(t * 1.5));

        // The planet hides what is behind it (the cable's far side, the ring behind the Earth).
        centroV.set(0, 0, 0).applyMatrix4(camera.matrixWorldInverse);
        for (const n of [cable, carga, anillo]) n.u.uOcc.value.set(centroV.x, centroV.y, centroV.z, 1.0);
        for (const c of corredores) c.ch.nube.u.uOcc.value.set(centroV.x, centroV.y, centroV.z, 1.0);
        for (const n of nubes) enfocar(n, f.focal, f.dpr, t);
        // Close up, the cable and the racks stay fine points.
        cableMar.u.uMaxPx.value = 3 * f.dpr;
        cables.u.uMaxPx.value = 4 * f.dpr;
        sala.u.uMaxPx.value = 5 * f.dpr;
        ciudad.u.uMaxPx.value = 3 * f.dpr;
        // Flying low over the towns: their lights stay points, not blurred discs.
        if (lucesN) lucesN.u.uMaxPx.value = lerp(2.5, 7, THREE.MathUtils.smoothstep(alt, 0.0002, 0.003)) * (1 + 0.4 * (tl.get('brillo', p) - 1)) * f.dpr;
      },
      efectos(p) {
        return { vel: tl.get('vel', p), calor: tl.get('warm', p) * tl.get('ir', p) * 0.9 };
      },
      placa(g, f) {
        // The curtain's edge while it sweeps.
        const ir = tl.get('ir', f.p);
        const w = tl.get('wipe', f.p);
        if (ir > 0.5 && w > -1 && w < 1) {
          const q = V(1, 0, 0).applyQuaternion(camera.quaternion).multiplyScalar(w).project(camera);
          const x = ((q.x + 1) / 2) * f.W;
          const grad = g.createLinearGradient(0, 0, 0, f.H);
          grad.addColorStop(0, 'rgba(255,140,80,0)');
          grad.addColorStop(0.5, 'rgba(255,140,80,0.55)');
          grad.addColorStop(1, 'rgba(255,140,80,0)');
          g.fillStyle = grad;
          g.fillRect(x - 0.75 * f.dpr, 0, 1.5 * f.dpr, f.H);
        }
      },
    };
  },
};
