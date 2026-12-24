import type { Plan } from './horizontes/sonido/motor';
import type { Config, Escena, Lluvia, Toque } from './horizontes/sonido/director';
import { crearSonido as crear } from './horizontes/sonido/obra';
import { hz } from './horizontes/sonido/notas';

/**
 * Destino's score, played on the series' engine (horizontes-sonido: made in the browser, no files;
 * ambient, never music; everything in D). Off until asked for.
 *
 * What is heard is the place and the question on screen:
 *
 * - **Our voice is a radio.** It leaves the Earth in the opening, faint against a whole galaxy, and
 *   it comes back wherever we are heard or we listen: the other side of the world, a message home
 *   that takes four years, the search for someone else.
 * - **«¿Dónde están todos?» is silence.** The one true silence of the piece, and it returns, almost,
 *   at the edge of the galaxy, where the question does.
 * - **Thinking crackles.** A thought is a few sparks; a brain, many; eight thousand million brains,
 *   a swarm of them; a star put to think, a cold glass full of them. At the end the thoughts are
 *   counted: a spark now and then.
 * - **Energy is heat.** Fire where there is more of it than a planet can shed, the Sun's own roar
 *   near it, and cold glass where a mind lives off the last warmth.
 * - **Each place sounds like itself.** The sea where a cell first reacts. Wind on Mars and in the
 *   clouds of Venus. Rock on a rail. A sail in the light. A ship that is a world, with water in it.
 *   A black hole's rumble. And a bubble that grows into a universe: it begins with a flash.
 *
 * - **Your thought is five notes**, A D F# E D: one for each neuron your hand lights, twice over. The
 *   machines repeat it, the sail carries it off, the cold spells it slowly; the last thoughts are its
 *   notes one at a time. At the end somebody else plays it, on an instrument we had not heard.
 *
 * One scene per moment, by its Spanish name. The third number of a layer is its low-pass (Hz).
 */

const PLAN: Plan = {
  sostenidos: {
    calido: [hz('D3'), hz('A3')],
    cuerdas: [hz('D3'), hz('A3')],
    vidrio: [hz('D4'), hz('A4'), hz('D5')],
    brillo: [hz('A5')],
    hondo: [hz('A2')],
  },
  texturas: ['aire', 'radio', 'enjambre', 'burbujas', 'rafaga', 'rumor', 'mar', 'fuego', 'grillos'],
  golpes: {
    'piano-suave': ['D4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5'].map(hz),
    vibrafono: ['D5', 'F#5', 'A5', 'D6', 'E6'].map(hz),
    gota: ['D5', 'E5', 'F#5', 'A5', 'B5', 'D6'].map(hz),
    cristal: [hz('A6'), hz('F#6'), hz('D7')],
    destello: [hz('D5'), hz('A5')],
    chispa: [hz('A5'), hz('D6')],
    golpe: [58],
    soplo: [600],
  },
};

const CFG: Config = {
  plan: PLAN,
  capas: {
    calido: { instr: 'calido', base: 0.5, seco: 0.5, envio: 0.6, deriva: 0.2 },
    cuerdas: { instr: 'cuerdas', base: 0.42, seco: 0.45, envio: 0.7, deriva: 0.25 },
    vidrio: { instr: 'vidrio', base: 0.3, seco: 0.4, envio: 0.7, deriva: 0.15 },
    brillo: { instr: 'brillo', base: 0.2, seco: 0.3, envio: 0.8, deriva: 0.3 },
    // (low: a held bass is felt as a threat, Diego)
    hondo: { instr: 'hondo', base: 0.05, seco: 0.5, envio: 0.5, deriva: 0.1 },
    radio: { instr: 'radio', base: 0.22, seco: 0.7, envio: 0.3, deriva: 0.5, ritmo: 0.12 },
    enjambre: { instr: 'enjambre', base: 0.3, seco: 0.4, envio: 0.7 },
    burbujas: { instr: 'burbujas', base: 0.3, seco: 0.6, envio: 0.5, deriva: 0.2 },
    viento: { instr: 'rafaga', base: 0.4, seco: 0.75, envio: 0.3, deriva: 0.1 },
    rumor: { instr: 'rumor', base: 0.14, seco: 0.8, envio: 0.3, deriva: 0.3 },
    mar: { instr: 'mar', base: 0.45, seco: 0.7, envio: 0.35, deriva: 0.1 },
    fuego: { instr: 'fuego', base: 0.4, seco: 0.75, envio: 0.3, deriva: 0.1 },
    grillos: { instr: 'grillos', base: 0.25, seco: 0.6, envio: 0.4 },
  },
  campana: { instr: 'piano-suave', nivel: 0.16, envio: 0.75, seco: 0.45 },
  tu: { instr: 'vidrio', notas: 'A4 D5', nivel: 0.2 },
  aire: { nivel: 0.12, desde: 250, hasta: 1800 },
};

const gotas = (notas: string, ritmo: number, nivel = 0.045, arpegio = false): Lluvia => ({ instr: 'gota', notas, ritmo, nivel, arpegio });
const piano = (notas: string, ritmo: number, nivel = 0.14): Lluvia => ({ instr: 'piano-suave', notas, ritmo, nivel });
const vibra = (notas: string, ritmo: number, nivel = 0.045, arpegio = false): Lluvia => ({ instr: 'vibrafono', notas, ritmo, nivel, arpegio });
/** Thinking: sparks, as many as there are thoughts. */
const chispas = (ritmo: number, nivel = 0.045): Lluvia => ({ instr: 'chispa', notas: 'A5 D6 F#6', ritmo, nivel, envio: 0.6 });
const destello = (nota: string, nivel = 0.2, tras = 0): Toque => ({ instr: 'destello', nota, nivel, envio: 0.85, tras });
const golpe = (nivel: number, tras = 0): Toque => ({ instr: 'golpe', nota: 'Bb1', nivel, envio: 0.5, tras });
const soplo = (nivel: number, tras = 0): Toque => ({ instr: 'soplo', nota: 'G4', nivel, envio: 0.5, tras });

const ESCENAS: Record<string, Escena> = {
  // ---- a thought: you, and a few sparks; it goes out with you
  'Un pensamiento': { capas: { calido: ['D3 A3', 0.25, 1200] }, tu: true, lluvia: chispas(3, 0.04), fundido: 3 },
  'Se apaga contigo': { capas: { calido: ['D3 A3', 0.2, 900] }, tu: true, lluvia: chispas(0.6, 0.03), fundido: 5 },

  // ---- the opening: our voice, a galaxy, and nobody
  // a century of radio, leaving
  'Nuestra voz': { capas: { radio: ['', 0.7, 3000], calido: ['D3 A3 E4', 0.35, 2000] }, campana: 'A4', fundido: 4 },
  // all of it fits in a point
  'Cien mil años luz': { capas: { radio: ['', 0.12, 1500], cuerdas: ['D3 A3 F#4 E5', 0.5], calido: ['D3 A3 E4 F#4', 0.45, 3000], brillo: ['A5 E6', 0.3] }, fundido: 5 },
  'Toda esa luz': { capas: { cuerdas: ['D3 A3 F#4 E5', 0.55], calido: ['D3 A3 E4 F#4', 0.5, 3400], brillo: ['A5 E6', 0.4], enjambre: ['', 0.25] }, lluvia: vibra('A5 D6 E6 F#5', 1.2, 0.035), campana: 'F#4' },
  '¿Hay alguien más?': { capas: { cuerdas: ['B2 F#3 D4', 0.4], brillo: ['F#5', 0.2] }, fundido: 5 },
  // one for every star, many with water
  'Planetas por todas partes': { capas: { calido: ['G3 D4 B4', 0.45, 2800], cuerdas: ['G3 D4', 0.3], brillo: ['B5', 0.2] }, lluvia: gotas('D5 E5 A5 B5 D6', 2.5, 0.045), campana: 'B4' },
  // decades listening: static, and nothing in it
  'Lo que hemos escuchado': { capas: { radio: ['', 0.5, 2200], mar: ['', 0.2, 1200], calido: ['B2 F#3', 0.25, 1200] }, fundido: 5 },
  // where is everybody?
  'El silencio': { silencio: true, fundido: 3 },
  'Una estrella amarilla': { capas: { calido: ['D3 A3 F#4', 0.45, 2600], cuerdas: ['D3 A3', 0.3], fuego: ['', 0.12, 1200] }, tu: true, llegada: destello('D5', 0.14), campana: 'F#4', fundido: 5 },

  // ---- I · matter awakens
  // in the sea, a cell
  'Una célula que reacciona': { capas: { mar: ['', 0.35, 1400], burbujas: ['', 0.3, 1300], calido: ['D3 A3 F#4', 0.42, 1800] }, lluvia: gotas('A5', 0.5, 0.05), campana: 'A4', fundido: 5 },
  // cells passing sparks to one another
  Nervios: { capas: { burbujas: ['', 0.15, 1000], calido: ['G3 D4 B4', 0.4, 2000] }, lluvia: [chispas(4, 0.045), gotas('D5 F#5 A5 D6', 0.6, 0.06, true)], campana: 'B4' },
  'Un cerebro': { capas: { calido: ['D3 A3 E4 F#4', 0.5, 2800], cuerdas: ['D3 A3', 0.3] }, tu: true, lluvia: [chispas(12, 0.05), gotas('D5 E5 F#5 A5 B5', 3, 0.04)], campana: 'D5' },
  // there, where there is light at night
  'Ocho mil millones de cerebros': { capas: { enjambre: ['', 0.6], grillos: ['', 0.18, 4000], cuerdas: ['D3 A3 F#4 E5', 0.5], calido: ['D3 A3 F#4', 0.4, 2800] }, lluvia: chispas(16, 0.035), campana: 'A4', fundido: 5 },

  // ---- II · us, today
  // what one thinks, the other side knows at once
  'Al otro lado del mundo': {
    capas: { radio: ['', 0.3, 2800], cuerdas: ['D3 A3 F#4', 0.42], calido: ['D3 A3 E4', 0.4, 2600] },
    llegada: [
      { instr: 'vibrafono', nota: 'A5', nivel: 0.1, pan: -0.7, envio: 0.7 },
      { instr: 'vibrafono', nota: 'A5', nivel: 0.1, pan: 0.7, envio: 0.7, tras: 0.25 },
    ],
    lluvia: vibra('A5 D6', 0.5, 0.035),
  },
  // thinking outside the head: colder sparks, in step
  'Las máquinas que piensan': { capas: { enjambre: ['', 0.45], vidrio: ['D4 A4 E5', 0.38], calido: ['D3 A3', 0.25, 1600] }, lluvia: [chispas(9, 0.04), gotas('D5 A5 D6', 4, 0.035)], campana: 'E5' },
  // first a few, then all at once
  'Doscientos años de luces': { capas: { cuerdas: ['G3 D4 B4', 0.45], calido: ['G3 D4 A4 B4', 0.45, 2800], brillo: ['B5', 0.25] }, lluvia: vibra('B5 D6 E6 A5 F#5', 2.5, 0.04), campana: 'B4' },
  'Diecinueve billones': { capas: { cuerdas: ['D3 A3 F#4', 0.45], calido: ['D3 A3 F#4', 0.42, 2600], grillos: ['', 0.2, 4500] }, tu: true, fundido: 4 },
  'Más energía, más calor': { capas: { fuego: ['', 0.4, 2400], cuerdas: ['B2 F#3 D4', 0.42], calido: ['B2 F#3 D4', 0.4, 2000] }, campana: 'F#4' },
  'El calor nos echa': { capas: { fuego: ['', 0.48, 2400], rumor: ['', 0.2], cuerdas: ['B2 F#3 C#4', 0.45, 1800], calido: ['B2 F#3', 0.3, 1400] }, fundido: 3 },
  // up the cable, out of the air: the heat goes into the void
  'La industria sale al espacio': { capas: { viento: ['', 0.3, 900], calido: ['G3 D4 B4', 0.42, 2600], cuerdas: ['G3 D4 A4', 0.4], brillo: ['B5 F#6', 0.25] }, lluvia: gotas('D5 A5 B5', 0.6, 0.04, true), campana: 'D5', fundido: 6 },

  // ---- III · the solar system at work
  'Mundos que giran': { capas: { calido: ['G3 D4 A4', 0.45, 2600], cuerdas: ['D3 A3 F#4', 0.4], brillo: ['A5 E6', 0.25], vidrio: ['D5', 0.14] }, lluvia: vibra('G5 D5 A5 F#5', 0.4, 0.04), campana: 'A4', fundido: 5 },
  'El sistema solar': { capas: { calido: ['D3 A3 E4', 0.45, 2800], cuerdas: ['D3 A3', 0.3], brillo: ['A5 E6', 0.3], vidrio: ['E5', 0.15] }, lluvia: vibra('D5 A5 E6 F#5 D6', 0.35, 0.04), campana: 'E5', fundido: 5 },
  // no air: rock, and nothing else
  'La Luna, cantera': { capas: { vidrio: ['A4 E5', 0.25], calido: ['A3 E4', 0.3, 1600] }, lluvia: [gotas('E5 A5', 0.8, 0.035), chispas(1.5, 0.03)], llegada: golpe(0.18), campana: 'A4' },
  // a thin wind
  'Calentar Marte': { capas: { viento: ['', 0.22, 1100], calido: ['B2 F#3 D4', 0.48, 2200], cuerdas: ['B2 F#3 D4', 0.4], brillo: ['F#5', 0.18] }, llegada: destello('A5', 0.12), campana: 'F#4' },
  // a furnace below, mild air among the clouds
  'Venus, a la sombra': { capas: { viento: ['', 0.2, 1400], fuego: ['', 0.14, 800], rumor: ['', 0.15], calido: ['G3 D4 B4', 0.48, 2400], cuerdas: ['G3 D4 B4', 0.4], vidrio: ['D5', 0.15] }, campana: 'B4', fundido: 5 },
  // machines that copy themselves take a planet apart
  'Desarmar Mercurio': { capas: { enjambre: ['', 0.5], rumor: ['', 0.24], calido: ['E3 B3 G4', 0.38, 1800] }, lluvia: chispas(8, 0.045), fundido: 3 },
  // a rail throws the rock out; we ride a load
  'La catapulta': { capas: { rumor: ['', 0.4], enjambre: ['', 0.3], calido: ['E3 B3 G4', 0.38, 2000] }, llegada: [soplo(0.3), golpe(0.3, 0.1)], lluvia: chispas(4, 0.04), fundido: 2 },
  // a swarm of collectors; from outside, the Sun goes out
  'La pared que tapa el Sol': { capas: { enjambre: ['', 0.75], fuego: ['', 0.35, 1800], cuerdas: ['D3 A3 F#4', 0.45], hondo: ['D2 A2', 0.3] }, lluvia: vibra('D5 A5 D6', 1.5, 0.03), fundido: 5 },
  // dim and lukewarm: that is how we look for others
  'Visto desde lejos': { capas: { radio: ['', 0.3, 1800], calido: ['B2 F#3 D4', 0.35, 1400], brillo: ['F#5', 0.15] }, fundido: 6 },
  // the Sun, near: its own roar
  'Alargar la vida del Sol': { capas: { fuego: ['', 0.5, 2600], rumor: ['', 0.28], hondo: ['D2 A2', 0.4], calido: ['D3 A3 F#4', 0.4, 2000] }, fundido: 4 },
  'Mover el Sol': { capas: { fuego: ['', 0.42, 2400], rumor: ['', 0.32], hondo: ['D2 A2', 0.45], cuerdas: ['D3 A3 E4', 0.4] }, llegada: soplo(0.2), fundido: 4 },
  'Tipo II': { capas: { cuerdas: ['D3 A3 F#4 E5', 0.58], calido: ['D3 A3 E4 F#4', 0.5, 3400], brillo: ['A5 E6', 0.35], fuego: ['', 0.2, 1500] }, llegada: destello('D5', 0.2), fundido: 4 },

  // ---- IV · neighbouring stars
  // a few grams, pushed by light
  'Velas de luz': { capas: { vidrio: ['A4 E5 A5', 0.35], brillo: ['E6', 0.25] }, llegada: [destello('A5', 0.18), soplo(0.2, 0.2)], fundido: 2 },
  // the sky ahead turns blue, behind it red: wind, and the pitch pulled apart
  'A un quinto de la luz': { capas: { viento: ['', 0.36, 2000], vidrio: ['A4 E5', 0.36], brillo: ['E6 B6', 0.3], hondo: ['A2', 0.3], cuerdas: ['A3 E4', 0.3] }, fundido: 3 },
  // a message home takes four years: the radio, and its answer late
  'La luz es lenta': { capas: { radio: ['', 0.5, 2400], calido: ['B2 F#3 D4', 0.38, 1800], cuerdas: ['B2 F#3', 0.3] }, lluvia: piano('F#4 B4', 0.15, 0.12), fundido: 5 },
  'Frenar con su luz': { capas: { fuego: ['', 0.3, 2000], viento: ['', 0.35, 1400], calido: ['G3 D4 B4', 0.42, 2600], brillo: ['B5', 0.25] }, llegada: destello('D5', 0.18), campana: 'B4', fundido: 4 },
  // a world that travels: water, air, people who never saw the Earth
  'Naves que son mundos': { capas: { mar: ['', 0.22, 1600], grillos: ['', 0.2, 4500], cuerdas: ['D3 A3 F#4', 0.48], calido: ['D3 A3 F#4', 0.45, 2600], hondo: ['D2', 0.2] }, tu: true, lluvia: piano('D4 A4 F#5 E5', 0.18), fundido: 6 },

  // ---- V · the galaxy
  // probes that copy themselves at every star they touch
  'La burbuja': { capas: { enjambre: ['', 0.5], burbujas: ['', 0.2, 1500], cuerdas: ['G3 D4 B4', 0.45], calido: ['G3 D4 A4 B4', 0.45, 3000] }, lluvia: vibra('D5 D6 A5 E6', 1.4, 0.04), campana: 'D5', fundido: 5 },
  'La luz pone el freno': { capas: { cuerdas: ['B2 F#3 D4 A4', 0.48], calido: ['B2 F#3 D4', 0.4, 2400], brillo: ['F#5', 0.2] }, lluvia: piano('F#4 B4', 0.12, 0.11), fundido: 6 },
  // dark and lukewarm
  'Tipo III': { capas: { hondo: ['D2 A2', 0.45], cuerdas: ['D3 A3 F#4', 0.45, 1600], calido: ['D3 A3', 0.35, 1000], rumor: ['', 0.25] }, llegada: destello('D5', 0.12), fundido: 5 },
  // a living world, left in peace
  'El zoológico': { capas: { mar: ['', 0.3, 1800], grillos: ['', 0.16, 4000], calido: ['G3 D4 B4', 0.46, 2600], cuerdas: ['G3 D4 B4', 0.35] }, lluvia: { instr: 'cristal', notas: 'A6 F#6 D7', ritmo: 0.25, nivel: 0.028, arpegio: true }, campana: 'B4', fundido: 5 },
  // on purpose: hardly anything
  'Los que callan': { capas: { calido: ['B2 F#3', 0.18, 600] }, fundido: 4 },
  // a dead swarm
  'El Gran Filtro': { capas: { viento: ['', 0.15, 600], rumor: ['', 0.18], cuerdas: ['B2 F#3 C#4', 0.42, 1500], calido: ['B2 F#3', 0.32, 1000] }, lluvia: gotas('F#5', 0.15, 0.03), fundido: 5 },
  // the question comes back, and almost the silence
  'El borde y el silencio': { capas: { brillo: ['A5', 0.1], calido: ['D3', 0.1, 500] }, tu: true, fundido: 6 },

  // ---- VI · inwards
  // a star put to think
  'Pensar con una estrella': { capas: { fuego: ['', 0.3, 1800], enjambre: ['', 0.6], vidrio: ['D4 A4 E5', 0.4], hondo: ['D2 A2', 0.3] }, lluvia: [chispas(14, 0.045), gotas('D5 E5 A5 B5 D6', 6, 0.035)], campana: 'E5', fundido: 4 },
  // the colder, the cheaper the thought
  'El frío piensa más': { capas: { vidrio: ['D4 A4 E5 B5', 0.42], brillo: ['E6', 0.25], enjambre: ['', 0.35] }, lluvia: [chispas(9, 0.04), gotas('D6 E6 A5 B5', 4, 0.03)], fundido: 5 },
  // what is left of you is the way you think
  'Dejar de ser materia': { capas: { vidrio: ['D4 A4 D5 A5', 0.42], brillo: ['A5 E6', 0.25] }, tu: true, lluvia: vibra('D5 A5 D6', 0.35, 0.04, true), fundido: 5 },
  'El frío': { capas: { viento: ['', 0.2, 500], vidrio: ['D4', 0.15], brillo: ['A5', 0.12] }, lluvia: chispas(1, 0.03), fundido: 6 },

  // ---- VII · the cosmos
  // probes to every galaxy within reach
  'La eternidad en seis horas': { capas: { fuego: ['', 0.3, 2400], cuerdas: ['D3 A3 F#4 E5', 0.5], brillo: ['A5 E6', 0.35] }, llegada: [destello('D5', 0.22), soplo(0.25, 0.15)], lluvia: vibra('A5 D6 E6 F#5', 3, 0.035), fundido: 2 },
  // they recede faster and faster
  'La prisa': { capas: { viento: ['', 0.32, 1800], cuerdas: ['A3 E4 C#5', 0.48], calido: ['A3 E4', 0.35, 2600], brillo: ['E6', 0.25] }, lluvia: vibra('A5 C#6 E6', 2.2, 0.035) },
  'Las expansivas se tocan': { capas: { burbujas: ['', 0.3, 1500], cuerdas: ['A3 E4 C#5 B4', 0.5], calido: ['A3 E4', 0.4, 3000] }, llegada: [destello('A5', 0.12), destello('D5', 0.12, 0.8)], campana: 'E5' },
  // everything that can be reached
  'Tipo IV': { capas: { cuerdas: ['D3 A3 F#4 E5', 0.62], calido: ['D3 A3 E4 F#4 B4', 0.55, 3600], brillo: ['F#5 A5 E6', 0.4], hondo: ['D2 A2', 0.3] }, llegada: destello('D5', 0.22), lluvia: vibra('A5 D6 E6 F#6', 1, 0.03), fundido: 5 },
  // what dark energy takes does not come back
  'Se vacía': { capas: { viento: ['', 0.3, 600], cuerdas: ['B2 F#3 C#4', 0.4, 1600], brillo: ['F#5', 0.12] }, fundido: 6 },

  // ---- VIII · the end
  // the stars are out; the black holes still turn
  'Las últimas centrales': { capas: { rumor: ['', 0.4], hondo: ['D2 A2', 0.38], calido: ['D3 A3', 0.36, 1000], cuerdas: ['D3 A3', 0.25, 1200], brillo: ['A5', 0.15] }, fundido: 5 },
  // a spark now and then; this one is yours
  'Pensamientos contados': { capas: { calido: ['D3 A3', 0.2, 800] }, tu: true, lluvia: chispas(0.5, 0.035), fundido: 5 },
  // a bubble that grows
  'Crear un universo': { capas: { burbujas: ['', 0.5, 2500], rumor: ['', 0.3], vidrio: ['D4 A4', 0.25], calido: ['D3 A3 E4', 0.3, 1600] }, fundido: 4 },
  // inside, a universe begins
  'Un universo empieza': { capas: { fuego: ['', 0.5, 3500], calido: ['D3 A3 F#4', 0.5, 3000], cuerdas: ['D3 A3 F#4', 0.4], brillo: ['A5 E6', 0.35] }, llegada: [destello('D5', 0.28), golpe(0.25)], fundido: 2 },
  // something will think for the first time: a few sparks, as at the start
  Alguien: { capas: { calido: ['D3 A3 F#4', 0.4, 2400], cuerdas: ['D3 A3', 0.3], mar: ['', 0.15, 1200] }, tu: true, lluvia: chispas(3, 0.04), campana: 'F#4', fundido: 5 },
  '¿Y el nuestro?': { capas: { calido: ['D3 A3', 0.18, 900] }, tu: true, llegada: { instr: 'piano-suave', nota: 'D4', nivel: 0.16, envio: 0.85, tras: 1 }, fundido: 6 },
};

// ---- The remake's own scenes.
/** Notes one after another: `paso` seconds apart, starting `tras` seconds after the moment does. */
const frase = (notas: string, o: { paso?: number; tras?: number; nivel?: number; pan?: number; instr?: string } = {}): Toque[] =>
  notas.split(' ').map((nota, i) => ({ instr: (o.instr ?? 'piano-suave') as Toque['instr'], nota, nivel: (o.nivel ?? 0.13) * (1 - 0.05 * i), pan: o.pan ?? 0, envio: 0.8, seco: 0.45, tras: (o.tras ?? 0.8) + i * (o.paso ?? 0.75) }));
const TUYO = 'A4 D5 F#5 E5 D5', TUYO_ALTO = 'A5 D6 F#6 D6';
Object.assign(ESCENAS, {
  // The series' one note: every piece ends on it and the next one starts with it.
  la: { capas: { vidrio: ['A4', 0.42], calido: ['A3', 0.16, 1100] }, fundido: 4 },
  'Las tuyas': { capas: { calido: ['D3 A3', 0.3, 1500], vidrio: ['D4', 0.14] }, tu: true, llegada: frase('A4 D5 F#5 E5 D5 A4 D5 F#5 A5', { paso: 1.68, nivel: 0.14, tras: 0.6 }), lluvia: chispas(4, 0.03), fundido: 3 },
  'La pregunta': { capas: { cuerdas: ['B2 F#3 D4', 0.4], brillo: ['F#5', 0.2] }, llegada: frase('A4 B4 D5', { paso: 0.55, nivel: 0.15, tras: 0.5 }), fundido: 4 },
  // What there should be: more and more, and then not even the air.
  'Deberían estar': { capas: { enjambre: ['', 0.5], cuerdas: ['D3 A3 F#4 E5', 0.5], calido: ['D3 A3 E4', 0.42, 2800], brillo: ['A5 E6', 0.3] }, lluvia: vibra('A5 D6 E6 F#5', 3, 0.035), fundido: 4 },
  'Lo digital': { capas: { enjambre: ['', 0.5], vidrio: ['D4 A4 E5', 0.38], calido: ['D3 A3', 0.25, 1600] }, llegada: [...frase(TUYO, { instr: 'gota', paso: 0.25, nivel: 0.11 }), ...frase(TUYO, { instr: 'gota', paso: 0.25, tras: 3, nivel: 0.09, pan: -0.6 }), ...frase(TUYO, { instr: 'gota', paso: 0.25, tras: 3.12, nivel: 0.09, pan: 0.6 })], lluvia: [chispas(9, 0.035), gotas('D5 A5 D6', 4, 0.03)], fundido: 3 },
  // It closes, and its roar with it.
  'Casi cerrado': { capas: { enjambre: ['', 0.6], fuego: ['', 0.12, 900], cuerdas: ['D3 A3 F#4 E5', 0.5, 2200], vidrio: ['A4', 0.2] }, llegada: destello('D5', 0.16), fundido: 6 },
  'El último puerto': { capas: { vidrio: ['A4 E5', 0.2], cuerdas: ['A2 E3 C#4', 0.4], calido: ['A3 E4 B4', 0.4, 2000], brillo: ['E6 A6', 0.2] }, lluvia: gotas('E6 B5 A5 C#6', 1.6, 0.03), campana: 'A4', fundido: 5 },
  'De noche, adentro': { capas: { mar: ['', 0.2, 1400], grillos: ['', 0.26, 4500], cuerdas: ['D3 A3 F#4', 0.42], calido: ['D3 A3 F#4', 0.42, 2300] }, tu: true, llegada: frase(TUYO, { nivel: 0.13, paso: 1.1, tras: 2 }), fundido: 5 },
  'De ti quedaría': { capas: { vidrio: ['D4 A4 D5', 0.4], brillo: ['A5', 0.2] }, tu: true, llegada: frase(TUYO, { nivel: 0.14, paso: 1.5, tras: 1.5 }), fundido: 5 },
  // Each of the last thoughts is one note of yours.
  'Quedan pocos': { capas: { calido: ['D3', 0.10, 500] }, fundido: 4 },
  ...Object.fromEntries('A4 D5 F#5 E5 D5 F#5 A4'.split(' ').map((n, i) => [`pensamiento ${i}`, { capas: { calido: ['D3', 0.10 - 0.012 * i, 500] as [string, number, number] }, llegada: frase(n, { tras: 0, nivel: 0.19 }), fundido: 2 }])),
  'uno menos': { silencio: true, fundido: 5 },
  'La orilla de otro': { capas: { mar: ['', 0.5, 2000], vidrio: ['G4 D5', 0.26], calido: ['G3 D4 B4', 0.34, 2200], brillo: ['B5', 0.2] }, fundido: 5 },
  // The same five notes, by somebody else.
  'Por primera vez': { capas: { vidrio: ['G4 D5', 0.24], calido: ['D3 A3', 0.34, 1900], cuerdas: ['D3 A3', 0.26] }, llegada: frase('A4 D5 F#5 E5 D5 A4 D5 F#5 A5', { instr: 'vibrafono', paso: 1.24, nivel: 0.095, tras: 6.0 }), lluvia: chispas(4, 0.03), fundido: 4 },
  'Su pregunta': { capas: { cuerdas: ['B2 F#3 D4', 0.36], vidrio: ['F#4', 0.2] }, llegada: frase('A5 B5 D6', { instr: 'vibrafono', paso: 0.55, nivel: 0.10, tras: 0.6 }), fundido: 4 },
  'Las dos': { capas: { cuerdas: ['D3 A3 F#4 E5', 0.5], calido: ['D3 A3 E4', 0.44, 2900], brillo: ['A5 E6', 0.28] }, tu: true, llegada: [...frase(TUYO, { nivel: 0.13, pan: -0.5, paso: 0.95 }), ...frase(TUYO_ALTO, { instr: 'cristal', nivel: 0.028, pan: 0.6, paso: 0.95, tras: 1.3 })], fundido: 5 },
} satisfies Record<string, Escena>);

/** The score: from which beat, and what sounds. */
const PARTITURA: [desde: number, escena: string][] = [
  [0, 'la'], [4, 'Un pensamiento'], [13.4, 'Las tuyas'], [27.6, 'Se apaga contigo'], [38, 'Nuestra voz'], [50.4, 'Cien mil años luz'], [59, 'Toda esa luz'], [65.6, 'La pregunta'],
  [75, 'Planetas por todas partes'], [88.6, 'Lo que hemos escuchado'], [102.4, 'Deberían estar'], [111, 'El silencio'], [119.6, 'Una estrella amarilla'],
  [130, 'Una célula que reacciona'], [143, 'Nervios'], [156, 'Un cerebro'], [168.6, 'Ocho mil millones de cerebros'], [177, 'Al otro lado del mundo'], [187.4, 'Lo digital'],
  [200, 'Doscientos años de luces'], [208.6, 'Diecinueve billones'], [217.2, 'Más energía, más calor'], [224.4, 'El calor nos echa'], [234.6, 'La industria sale al espacio'],
  [250, 'La Luna, cantera'], [265.6, 'Mundos que giran'], [277.6, 'Naves que son mundos'], [296.6, 'Calentar Marte'], [316.6, 'Venus, a la sombra'], [329, 'El sistema solar'], [341, 'Desarmar Mercurio'], [357.6, 'La pared que tapa el Sol'], [369, 'Casi cerrado'], [377, 'Visto desde lejos'],
  [388.2, 'Alargar la vida del Sol'], [397.6, 'Mover el Sol'], [407, 'Tipo II'], [419, 'El último puerto'], [433.4, 'Velas de luz'], [441.4, 'A un quinto de la luz'], [449.8, 'La luz es lenta'], [460, 'Frenar con su luz'], [472, 'De noche, adentro'],
  [493, 'La burbuja'], [502.2, 'La luz pone el freno'], [512, 'Tipo III'], [524, 'El zoológico'], [537, 'Los que callan'], [548.6, 'El Gran Filtro'], [561, 'El borde y el silencio'], [568, 'La pregunta'],
  [577, 'Pensar con una estrella'], [587, 'El frío piensa más'], [600.6, 'De ti quedaría'], [609, 'El frío'], [615.4, 'La eternidad en seis horas'], [623.8, 'La prisa'], [632.2, 'Las expansivas se tocan'], [641, 'Tipo IV'], [649.4, 'Se vacía'],
  [662, 'Las últimas centrales'], [677, 'Quedan pocos'], [681, 'pensamiento 0'], [682.5, 'pensamiento 1'], [684.3, 'pensamiento 2'], [686.5, 'pensamiento 3'], [689.2, 'pensamiento 4'], [692.4, 'pensamiento 5'], [696.2, 'pensamiento 6'], [702.4, 'Crear un universo'], [714.4, 'Un universo empieza'], [729, 'La orilla de otro'], [740.6, 'Por primera vez'], [753.4, 'Su pregunta'], [763, 'Las dos'], [770.4, '¿Y el nuestro?'], [779.6, 'la'],
];
/** The scene at beat P. */
export function escenaEn(P: number) {
  let n = PARTITURA[0][1];
  for (const [d, m] of PARTITURA) { if (d > P) break; n = m; }
  return n;
}
/** Names in the score with no scene: there must be none (tools/pruebas.mjs). */
export const sinEscena = () => PARTITURA.filter(([, n]) => !(n in ESCENAS)).map(([, n]) => n);
export const sonido = crear(CFG, ESCENAS, { nivel: 1.15 });
