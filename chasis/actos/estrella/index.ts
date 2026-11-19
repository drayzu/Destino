import * as THREE from 'three';
import { Timeline } from '../../../estudios/timeline';
import { enfocar, materia, materiaBuilder, type Nube } from '../../../estudios/motor/materia';
import { sol as solHorizontes } from '../../../src/horizontes';
import { TEAL, potencia, puntoTu, anioEn } from '../../../estudios/remake';
import { toma, type Toma } from '../../../estudios/rig';
import { type Camino } from '../../../estudios/chispa';
import type { Rotulo } from '../../../estudios/placa';
import { toma as plano } from '../../toma';
import type { Acto, EscenaChasis, FrameActo } from '../../tipos';
import { V, RADIOS, COLORES, AZUL, capasDatos, redDatos, capaMalla } from './mundo';

/**
 * Study C of the remake: scenes 18 and 19 of ESCALETA.md, «Pensar con una estrella» and «Dejar de
 * ser materia» (GUION.md, moments 43–46).
 *
 * A star is wrapped, shell by shell, in computers: five spheres of points, each the colour of its
 * temperature (white, orange, red, deep red, the false colour of the infrared), and the star goes
 * dim inside them. The camera goes in through the shells to the gap between the third and the
 * fourth: a glowing floor below, a ceiling that sparkles above. The points compute (they blink,
 * faster the colder the shell: cold thinks cheaper). Then the points of the shell leave it and
 * gather, in front of the camera, into a network that thinks: knots and threads with pulses. A teal
 * point lights among them and becomes one more knot. At the end the network spreads out into the
 * dark and cools to blue.
 *
 * Ways: 1 «Puntos», the computers and the bits as points of light; 2 «Cuadros», as small square tiles
 * (the bits of the first studies, 26 Oct).
 *
 * Units: the star's radius.
 */

export const estrella: EscenaChasis = {
  id: 'estrella',
  montar(stage): Acto {
    const estilo = 1;
    const cuadro = estilo === 1;
    const root = stage.root;
    const { camera } = stage;

    const sol = solHorizontes({ puntos: 260000, corona: 120000, llamaradas: 0 });
    root.add(sol.group);

    const nubes: Nube[] = [];
    const add = (n: Nube, parent: THREE.Object3D = root) => {
      parent.add(n.points);
      nubes.push(n);
      return n;
    };

    // The star as the galaxy's act left it: one point of warm light, the same few pixels (galaxia/index.ts,
    // `una`), on top of the Sun until the Sun's own disc is well bigger; then it gives way to it (Diego,
    // 17 Nov: at 343.5 the point changed kind, from that point to a dim orange disc, almost gone between).
    const lejana = (() => {
      const b = materiaBuilder(5);
      b.push(0, 0, 0, new THREE.Color(1.0, 0.82, 0.6), 1, 2.2);
      const n = materia(b.data());
      n.u.uFuente.value = 1;
      return add(n);
    })();

    const capas = add(
      materia(capasDatos(cuadro), {
        cuadro,
        pre: /* glsl */ `uniform float uCapas, uBits, uPiensa, uSale, uFrio;`,
        move: /* glsl */ `
          float kc = aKind;
          // Each shell is built from three places outwards: fronts that sweep over it, bright where
          // they pass.
          vec3 dd = normalize(p);
          float ang = min(min(acos(clamp(dot(dd, vec3(0.28, 0.93, 0.19)), -1.0, 1.0)), acos(clamp(dot(dd, vec3(-0.83, -0.31, 0.46)), -1.0, 1.0))), acos(clamp(dot(dd, vec3(0.42, -0.59, -0.69)), -1.0, 1.0))) / 2.0;
          ang += 0.05 * fract(seed * 13.7);
          float hecho = (uCapas * 5.0 - kc) * 1.25;
          float on = smoothstep(ang, ang + 0.03, hecho);
          float frente = exp(-pow((hecho - ang) / 0.035, 2.0)) * step(0.0, hecho);
          em += vec3(1.0, 0.92, 0.8) * frente * 2.0;
          // Its computers blink: faster the colder the shell.
          float rate = (1.0 + 1.7 * kc) * uPiensa;
          float cel = floor(uTime * rate + seed * 50.0);
          float bit = step(0.5, fract(sin(cel * 12.9898 + seed * 78.233) * 43758.5453));
          em *= on * mix(1.0, 0.18 + 1.4 * bit, uBits);
          // The third and fourth shells give their points to the network.
          em *= 1.0 - 0.75 * uSale * step(1.5, kc) * step(kc, 3.5);
          em *= 1.0 - uFrio;
        `,
        uniforms: { uCapas: { value: 0 }, uBits: { value: 0 }, uPiensa: { value: 0 }, uSale: { value: 0 }, uFrio: { value: 0 } },
      }),
    );
    capas.u.uSpread.value = 0;
    capas.u.uFuente.value = 0.35;
    // (the shells are surfaces now: capaMalla; the points stay for the way 'Cuadros' alone)
    capas.points.visible = false;
    const mallas = RADIOS.map((_, k) => capaMalla(k));
    for (const m of mallas) root.add(m.mesh);

    const rd = redDatos();
    const redG = new THREE.Group();
    root.add(redG);
    const red = add(
      materia(rd.data, {
        cuadro,
        pre: /* glsl */ `
          attribute vec4 aDat;
          uniform float uRed, uFrioR;
          uniform vec3 uTeal, uAzul;
        `,
        move: /* glsl */ `
          float pulso = aDat.x > 0.5 ? (smoothstep(0.86, 0.944, fract(aDat.y - uTime * 0.55 + aDat.z * 9.0)) * (1.0 - smoothstep(0.944, 1.0, fract(aDat.y - uTime * 0.55 + aDat.z * 9.0)))) * 3.5 : 0.0;
          vec3 tinte = mix(uTeal, uAzul, uFrioR);
          em = tinte * length(em) * 0.6 * (1.0 + pulso);
          em *= uRed;
        `,
        uniforms: { uRed: { value: 0 }, uFrioR: { value: 0 }, uTeal: { value: TEAL.clone() }, uAzul: { value: AZUL.clone() } },
        extra: { aDat: [rd.dat, 4] },
      }),
      redG,
    );
    red.u.uSpread.value = 1.4;
    red.u.uFuente.value = 0.3;
    red.points.renderOrder = 30;

    // The heat each shell gives to the next: a rain of light rising from one to the other, from the
    // colour of the hotter to the colour of the colder.
    const fb = materiaBuilder(71);
    const huecoF: number[] = [];
    const colaF: number[] = [];
    for (let i = 0; i < 30000; i++) {
      const [x, y, z] = fb.onSphere();
      // Most of it in the gap the camera goes into (between the third and the fourth).
      const k = fb.r() < 0.65 ? 2 : Math.floor(fb.r() * 4);
      const fase = fb.r();
      // Each drop a short streak: a head and a fading tail below it.
      for (let j = 0; j < 5; j++) {
        fb.push(x, y, z, COLORES[k].clone().lerp(COLORES[k + 1], 0.5), 0.005, 0.6, { kind: k });
        huecoF.push(fase);
        colaF.push(j);
      }
    }
    const flujo = add(
      materia(fb.data(), {
        pre: /* glsl */ `attribute float aFase, aCola; uniform float uFlujo; uniform float uR[5]; uniform vec3 uC[5];`,
        move: /* glsl */ `
          int kk = int(aKind + 0.5);
          float r0 = kk == 0 ? uR[0] : kk == 1 ? uR[1] : kk == 2 ? uR[2] : uR[3];
          float r1 = kk == 0 ? uR[1] : kk == 1 ? uR[2] : kk == 2 ? uR[3] : uR[4];
          vec3 c0 = kk == 0 ? uC[0] : kk == 1 ? uC[1] : kk == 2 ? uC[2] : uC[3];
          vec3 c1 = kk == 0 ? uC[1] : kk == 1 ? uC[2] : kk == 2 ? uC[3] : uC[4];
          float sube = fract(uTime * 0.12 + aFase) - aCola * 0.03;
          p = normalize(position) * mix(r0, r1, sube);
          em = mix(vec3(1.0, 0.9, 0.75), mix(c0, c1, sube), 0.4) * 1.4 * (1.0 - aCola / 5.0) * smoothstep(0.0, 0.12, sube) * (1.0 - smoothstep(0.82, 1.0, sube)) * uFlujo;
        `,
        uniforms: { uFlujo: { value: 0 }, uR: { value: RADIOS.slice() }, uC: { value: COLORES.map((c) => c.clone()) } },
        extra: { aFase: [new Float32Array(huecoF), 1], aCola: [new Float32Array(colaF), 1] },
      }),
    );
    flujo.u.uSpread.value = 0;
    flujo.u.uFuente.value = 0.4;
    flujo.points.renderOrder = 30;

    const listo = sol.listo;

    // ---------------------------------------------------------------- the moments (GUION.md 43–46)
    const tl = new Timeline();
    const luego = (off: number, dur: number, v: Record<string, number>) => {
      tl.wait(off);
      tl.with(dur, v);
      tl.wait(-off);
    };
    tl.set({ cx: 0, cy: 0, cz: 0, ox: 0, oy: 0, oz: 0, az: 18, el: 16, ld: 2.3, yaw: 90, pitch: -90, roll: 0, fov: 44, capas: 0, bits: 0, piensa: 0, forma: 0, sale: 0, red: 0, tu: 0, expande: 0, frio: 0, flujo: 0 });

    tl.label('estrella').caption(8.0, 'Pensar con una estrella', 'Hacia adentro: envolver una estrella en capas de computadoras, y ponerla a pensar.');
    luego(0.3, 7.0, { capas: 1 });
    luego(4.6, 2.4, { bits: 1, piensa: 1 });
    // Straight in, from the galaxy's last picture (az 82.59, el 4): the shells are spheres, so the side it
    // goes in by is the same picture; az never turns back and el only rises (Diego, 17 Nov: before,
    // az went 82.6 → 32 → 44 → 63 → 80 and el 4 → 22 → 9 → 20, a zigzag in 349.5).
    tl.to(4.0, { az: 82.2, el: 5.5, ld: 1.22 });
    tl.to(4.0, { az: 81.8, el: 7, ld: 1.1 });

    // In through the shells, to the gap between the third and the fourth; then the gaze lifts to the
    // curved walls: the hot floor below, the cold ceiling above.
    tl.label('frio').caption(8.0, 'El frío piensa más', 'Cada capa vive del calor de la anterior. Y cuanto más fría, más barato le sale pensar.');
    luego(0.6, 2.4, { flujo: 1 });
    // (one lens: 44°, the galaxy's, closing once to 40°, the cosmos', as it pulls out at the end; before,
    // 44 → 40 → 50 → 40)
    tl.to(3.2, { az: 81.4, el: 9, ld: 0.63 });
    tl.to(2.2, { az: 81, pitch: -18, yaw: 70 });
    tl.to(2.6, { az: 80.6, pitch: -12, yaw: 76 });

    tl.label('materia').caption(6.0, 'Dejar de ser materia', 'Una mente así ya no necesita cuerpo: es cálculo. De ti quedaría la forma en que piensas.');
    luego(0.2, 3.6, { forma: 1, sale: 1, red: 1 });
    luego(0.4, 2.0, { flujo: 0.25 });
    luego(2.8, 1.0, { tu: 1 });
    tl.to(6.0, { az: 80.3, pitch: -10, yaw: 80 });

    tl.label('fin').caption(5.4, 'El frío', 'Pero pensar cuesta, y todo termina como calor. Nada se enfría más que el fondo del universo.');
    luego(0.4, 4.6, { expande: 1, frio: 1 });
    luego(0.2, 1.4, { tu: 0 });
    tl.to(5.4, { az: 80, el: 20, ld: 1.45, pitch: -90, yaw: 90, fov: 40 });

    // «Tú»: a knot in front of the camera where the network forms.
    const tm = toma(tl, tl.at('materia') + 4);
    const tuPos = tm.pos.clone().addScaledVector(tm.dir, 0.42).addScaledVector(tm.up, -0.05);
    const tu = add(puntoTu(tuPos, 0.02), redG);
    // The spark: a little ahead of the camera on its way in (where the camera will be, nearer the star);
    // in the network it goes to its knot, where «tú» lights.
    tu.points.renderOrder = 31;
    const tmp: Toma = toma(tl, 0);
    // (ahead of it where it looks: towards the star while it looks at the star, and up the walls with
    // the gaze when it lifts, so it never drops out of the frame below)
    const caminoCh: Camino = (sv, out) => {
      const enRed = THREE.MathUtils.smoothstep(sv, tl.at('materia') + 1.0, tl.at('materia') + 3.6);
      const t = toma(tl, Math.max(0, sv), tmp);
      out.copy(t.pos).addScaledVector(t.dir, 0.16 * t.pos.length());
      return out.lerp(tuPos, enRed);
    };
    // The shot comes in from the galaxy's last picture (viaje.entradaDe: that picture in this act's
    // units) and flows from it into the act's own.
    // (the galaxy now ends looking straight at its star, so the picture comes in centred: the old
    // offset, from before that, put the star 1.5 px aside at the seam; Diego, 17 Nov)
    tl.keyAt(0, { az: 82.59, el: 4, ld: 2.301, mx: 0, my: 0, fov: 44, roll: 0 });
    // (it comes in where the galaxy's act left it: the seam's picture, in this act's units)
    const entra = V(-57.1428571427241, 0, 0).sub(caminoCh(0, V()));
    tu.u.uSpread.value = 0;

    return {
      id: 'estrella',
      tl,
      grupo: root as THREE.Group,
      listo,
      costura: 'mundo',
      cerca: 1e-3,
      lejos: 500,
      film: { strength: 0.7, radius: 0.6, threshold: 0.55, exposure: 1.05 },
      entrada: { pos: V(), escala: 1 },
      salida: { pos: V(), escala: 12 },
      // The spark: a little ahead of the camera on its way in; in the network, to its knot.
      guia(p, out) {
        caminoCh(p, out);
        if (p < 1.5) out.addScaledVector(entra, 1 - THREE.MathUtils.smoothstep(p, 0, 1.5));
        return true;
      },
      camara(p, ch, out) {
        plano(tl, p, ch, out);
      },
      escalera: false,
      cuenta() {
        return { ...potencia(37), alcance: 'la galaxia' };
      },
      anio(p) {
        return anioEn(p, [[0, 3e6], [tl.length, 5e6]]);
      },
      rotulo(p): Rotulo | null {
        const c = tl.captionAt(p);
        return c ? { capitulo: 'VI · Hacia adentro', name: c.name, fact: c.fact } : null;
      },
      update(f: FrameActo) {
        const p = f.p;
        const t = f.time;
        const camera = f.camera;
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();

        const cap = tl.get('capas', p);
        const dentro = THREE.MathUtils.smoothstep(camera.position.length(), RADIOS[0], RADIOS[4]);
        sol.u.uBrillo.value = 1.5 * (1 - 0.88 * cap * dentro) * (1 - tl.get('frio', p));
        sol.update({ sol: V(1, 0, 0), camara: camera.position.clone(), focal: f.focal, dpr: f.dpr, tiempo: t, presencia: f.presencia });

        capas.u.uCapas.value = cap;
        capas.u.uBits.value = tl.get('bits', p);
        capas.u.uPiensa.value = tl.get('piensa', p);
        capas.u.uSale.value = tl.get('sale', p);
        capas.u.uFrio.value = tl.get('frio', p);
        for (const m of mallas) {
          m.u.uCapas.value = cap;
          m.u.uBits.value = tl.get('bits', p);
          m.u.uPiensa.value = tl.get('piensa', p);
          m.u.uSale.value = tl.get('sale', p);
          m.u.uFrio.value = tl.get('frio', p);
          m.u.uTime.value = t;
        }
        flujo.u.uFlujo.value = tl.get('flujo', p) * (1 - tl.get('frio', p));
        red.u.uK.value = tl.get('forma', p);
        red.u.uRed.value = tl.get('red', p);
        red.u.uFrioR.value = tl.get('frio', p);
        redG.scale.setScalar(1 + tl.get('expande', p) * 1.8);
        tu.u.uGain.value = tl.get('tu', p) * (1 + 0.25 * Math.sin(t * 1.5));
        for (const n of nubes) enfocar(n, f.focal, f.dpr, t);
        // (the point keeps 7 px, as in the galaxy; the Sun's radius on screen, px: focal / distance)
        const dSol = Math.max(camera.position.length(), 1e-6);
        lejana.u.uSizeUnit.value = (7 * dSol) / f.focal;
        // (it fades in with the act as the galaxy's own fades out: the same point, one light)
        lejana.u.uGain.value = 1 - THREE.MathUtils.smoothstep(f.focal / dSol, 8, 18);
        lejana.points.visible = lejana.u.uGain.value > 0.001;
      },
    };
  },
};
