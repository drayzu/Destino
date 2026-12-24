/** Everything the piece says, in both languages. (Its sources are in src/laminas.ts.) */
export type Lang = 'es' | 'en';
type T = [es: string, en: string];

export const UI = {
  es: { sub: '¿Adónde podemos llegar?', lamina: 'Lámina', toca: 'mueve la luz', muro: 'muro', casa: 'luz hasta casa' },
  en: { sub: 'How far?', lamina: 'Plate', toca: 'move the light', muro: 'wall', casa: 'light to home' },
};

export const CAPITULOS: [desde: number, T][] = [
  [0, ['', '']], [36, ['Un pensamiento', 'A thought']], [66, ['0 · Escuchar', '0 · Listening']], [127, ['I · La materia despierta', 'I · Matter wakes up']], [166, ['II · Nosotros, hoy', 'II · Us, today']],
  [232, ['III · El sistema solar trabaja', 'III · The solar system at work']], [430, ['IV · Estrellas vecinas', 'IV · Neighbouring stars']], [490, ['V · La galaxia', 'V · The galaxy']], [574, ['VI · Hacia adentro', 'VI · Inwards']],
  [613, ['VII · El cosmos', 'VII · The cosmos']], [659, ['VIII · El final', 'VIII · The end']], [714, ['', '']],
];

/** At the lower left: its name, and what it says. */
export const ROTULOS: [desde: number, hasta: number, nombre: T, texto: T][] = [
  [39.4, 47.6, ['Nuestra voz', 'Our voice'], ['Lo que pensamos, lo decimos. Hace un siglo que nuestra radio sale de aquí, a la velocidad de la luz.', 'What we think, we say. For a century now our radio has been leaving from here, at the speed of light.']],
  [51.4, 58.4, ['Cien mil años luz', 'A hundred thousand light years'], ['Pero la galaxia mide cien mil años luz. Toda nuestra voz cabe en un punto.', 'But the galaxy is a hundred thousand light years across. All of our voice fits in a dot.']],
  [76.4, 85, ['Planetas por todas partes', 'Planets everywhere'], ['Lugares no faltan: al menos un planeta por estrella. En muchos podría haber agua.', 'There is no shortage of places: at least one planet per star. On many there could be water.']],
  [89.4, 98.4, ['Lo que hemos escuchado', 'What we have heard'], ['Llevamos décadas escuchando. Es como sacar un vaso de agua del mar y decir que no hay peces.', 'We have been listening for decades. It is like taking a glass of water from the sea and saying there are no fish.']],
  [103, 110.4, ['El silencio', 'The silence'], ['Una sola civilización habría tenido tiempo de llenar la galaxia miles de veces.', 'A single civilization would have had time to fill the galaxy thousands of times over.']],
  [120, 127.4, ['Una estrella amarilla', 'A yellow star'], ['No lo sabemos. Pero podemos imaginar cómo crecería una, empezando por la nuestra.', 'We do not know. But we can imagine how one would grow, starting with ours.']],

  [130.4, 139, ['Una célula que reacciona', 'A cell that reacts'], ['Antes de pensar, la materia aprendió a reaccionar. Empezó en el mar, con una célula.', 'Before thinking, matter learned to react. It began in the sea, with a cell.']],
  [143.4, 152, ['Nervios', 'Nerves'], ['Después, unas células empezaron a pasarse chispas. Con ellas, un cuerpo entero reacciona a la vez.', 'Then some cells began passing sparks to each other. With them, a whole body reacts at once.']],
  [156.4, 164.8, ['Un cerebro', 'A brain'], ['Lo más complejo que conocemos, y funciona con veinte vatios. Como el tuyo.', 'The most complex thing we know, and it runs on twenty watts. Like yours.']],

  [169.6, 176.4, ['Ocho mil millones de cerebros', 'Eight billion brains'], ['Están ahí, donde de noche hay luz.', 'They are there, where there is light at night.']],
  [177.4, 184.8, ['Al otro lado del mundo', 'On the other side of the world'], ['Lo que uno piensa aquí, otro lo sabe allá en menos de un segundo.', 'What one thinks here, another knows over there in less than a second.']],
  [187.8, 196.6, ['Las máquinas que piensan', 'The machines that think'], ['Y ahora pensamos también fuera de la cabeza. Las máquinas que piensan crecen cada año.', 'And now we also think outside our heads. The machines that think grow every year.']],
  [200.4, 208, ['Doscientos años de luces', 'Two hundred years of lights'], ['En doscientos años encendimos el planeta: primero de a poco, después de golpe.', 'In two hundred years we lit up the planet: slowly at first, then all at once.']],
  [209, 216.4, ['Diecinueve billones', 'Nineteen trillion'], ['Hoy usamos diecinueve billones de vatios. Unos pocos encienden la pantalla en que miras esto.', 'Today we use nineteen trillion watts. A few of them light the screen you are watching this on.']],
  [217.6, 224, ['Más energía, más calor', 'More energy, more heat'], ['Hay espacio para crecer: el Sol le da a la Tierra casi diez mil veces más. Pero lo que usamos termina como calor.', 'There is room to grow: the Sun gives the Earth almost ten thousand times as much. But what we use ends up as heat.']],
  [224.8, 231.6, ['El calor nos echa', 'The heat drives us out'], ['Un planeta solo se enfría brillando hacia el espacio. Si seguimos creciendo aquí, se recalienta: hay que salir.', 'A planet only cools by shining into space. If we keep growing here, it overheats: we have to leave.']],
  [235.6, 245, ['La industria sale al espacio', 'Industry leaves for space'], ['Las fábricas suben por el cable. Allá arriba su calor se va al vacío, y podemos seguir creciendo: tipo I, toda la energía de un planeta.', 'The factories climb the cable. Up there their heat goes off into the void, and we can keep growing: type I, all the energy of a planet.']],

  [251.6, 261.6, ['La primera cantera', 'The first quarry'], ['En la Luna todo pesa seis veces menos. Un riel lanza la roca al espacio, sin cohetes: con ella se construye lo demás.', 'On the Moon everything weighs six times less. A rail throws rock into space, with no rockets: the rest is built with it.']],
  [267, 274.6, ['Mundos que giran', 'Worlds that turn'], ['Para vivir lejos de la Tierra hacen falta mundos que giren: el giro hace de gravedad.', 'To live far from the Earth we need worlds that spin: the spin stands in for gravity.']],
  [280, 290.6, ['Un mundo por dentro', 'A world from the inside'], ['Adentro, el paisaje sube por los lados y pasa por arriba. Hay ríos, y pueblos, y gente que duerme cabeza abajo sobre ti.', 'Inside, the land climbs up the sides and passes overhead. There are rivers, and towns, and people asleep upside down above you.']],
  [299.4, 307.6, ['Calentar Marte', 'Warming Mars'], ['Unos espejos pueden calentar Marte, pero su aire nunca será como el nuestro: viviríamos bajo cúpulas.', 'Mirrors can warm Mars, but its air will never be like ours: we would live under domes.']],
  [317.6, 325, ['Venus, a la sombra', 'Venus, in the shade'], ['Venus es un horno, pero en lo alto de sus nubes el aire es templado: ahí pueden flotar ciudades.', 'Venus is an oven, but high in its clouds the air is mild: cities can float there.']],
  [330.4, 337.6, ['Todo a la vez', 'All at once'], ['Se minan los asteroides, van y vienen naves y, cerca del Sol, empieza a crecer un enjambre.', 'The asteroids are mined, ships come and go and, near the Sun, a swarm begins to grow.']],
  [341.4, 351, ['Desarmar Mercurio', 'Taking Mercury apart'], ['Para el enjambre hace falta materia. Máquinas que se copian deshacen Mercurio en menos de una vida.', 'The swarm needs matter. Machines that copy themselves take Mercury apart in less than a lifetime.']],
  [358, 366.6, ['La pared que tapa el Sol', 'The wall that covers the Sun'], ['No es una cáscara: es un enjambre, cada colector en su órbita. Y mientras crece, el Sol se va apagando.', 'It is not a shell: it is a swarm, each collector in its own orbit. And as it grows, the Sun slowly goes dark.']],
  [377.4, 385.4, ['Visto desde lejos', 'Seen from afar'], ['Desde otra estrella, un Sol así se vería débil y tibio. Así buscamos a otros. Hasta ahora, nadie.', 'From another star, a Sun like this would look faint and warm. That is how we look for others. So far, no one.']],
  [388.6, 396, ['Alargar la vida del Sol', 'Lengthening the Sun’s life'], ['Una estrella también se cuida: con menos masa arde más despacio, y vive más.', 'A star can be cared for too: with less mass it burns more slowly, and lives longer.']],
  [398, 406.4, ['Mover el Sol', 'Moving the Sun'], ['Y se puede mover: un espejo le devuelve parte de su luz y lo empuja, despacio. Nadie que lo empiece lo verá terminar.', 'And it can be moved: a mirror sends part of its light back and pushes it, slowly. No one who starts it will see it end.']],

  [420.6, 427.4, ['El último puerto', 'The last port'], ['Los anillos de Saturno son casi todo hielo: agua para el viaje. Después de aquí no hay dónde parar.', 'Saturn’s rings are almost all ice: water for the journey. After this there is nowhere to stop.']],

  [434, 440.6, ['Velas de luz', 'Sails of light'], ['Para ir a otra estrella, un láser empuja una vela de pocos gramos. En minutos va a un quinto de la luz.', 'To reach another star, a laser pushes a sail of a few grams. In minutes it is at a fifth of the speed of light.']],
  [441.8, 449, ['A un quinto de la luz', 'At a fifth of light speed'], ['Veinte años hasta Alfa Centauri. A esta velocidad el cielo se deforma: adelante, azul; atrás, rojo.', 'Twenty years to Alpha Centauri. At this speed the sky warps: blue ahead, red behind.']],
  [460.4, 468, ['Frenar con su luz', 'Braking on its light'], ['Al llegar no hay con qué frenar. Una vela más grande usa la luz de la estrella como freno.', 'On arrival there is nothing to brake with. A larger sail uses the star’s light as a brake.']],
  [473, 483.6, ['Naves que son mundos', 'Ships that are worlds'], ['El viaje dura siglos. Quien llega es nieto de los nietos de quien salió: alguien como tú, que nunca vio la Tierra.', 'The journey takes centuries. Whoever arrives is a grandchild of the grandchildren of those who left: someone like you, who never saw the Earth.']],

  [493.4, 501.4, ['La burbuja', 'The bubble'], ['Sondas que se copian en cada estrella que tocan. Aunque vayan lento, el movimiento de las estrellas las reparte.', 'Probes that copy themselves at every star they reach. Even if they go slowly, the stars’ own motion spreads them.']],
  [502.6, 510, ['La luz pone el freno', 'Light puts on the brakes'], ['La luz tarda cien mil años en cruzar la galaxia. Desde aquí, el tiempo se mide en millones de años.', 'Light takes a hundred thousand years to cross the galaxy. From here on, time is measured in millions of years.']],
  [512.4, 520.4, ['Tipo III', 'Type III'], ['Toda la luz de una galaxia. Se vería oscura y tibia. Ninguna de las que revisamos es así.', 'All of a galaxy’s light. It would look dark and warm. None of those we have checked is like that.']],
  [524.4, 533.6, ['El zoológico', 'The zoo'], ['¿Por qué no vemos a nadie? Quizá alguien nos vio y nos dejó tranquilos. Al pasar, nosotros también dejamos un mundo vivo en paz.', 'Why do we see no one? Perhaps someone saw us and left us alone. Passing by, we too leave a living world in peace.']],
  [537.6, 545.2, ['Los que callan', 'The silent ones'], ['O callan a propósito, porque hacerse oír puede ser peligroso.', 'Or they keep quiet on purpose, because being heard can be dangerous.']],
  [549, 557.8, ['El Gran Filtro', 'The Great Filter'], ['O casi todas se apagan antes de llegar tan lejos, como este enjambre muerto. ¿Ese filtro quedó atrás, o nos espera?', 'Or nearly all of them go out before getting this far, like this dead swarm. Is that filter behind us, or ahead?']],
  [561.6, 567.6, ['El borde', 'The edge'], ['Llegamos al borde de la galaxia. Y vuelve la pregunta del principio.', 'We reach the edge of the galaxy. And the first question comes back.']],

  [577.6, 586, ['Pensar con una estrella', 'Thinking with a star'], ['Quizá se fueron hacia adentro: envolver una estrella en capas de computadoras, y ponerla a pensar.', 'Perhaps they went inwards: wrap a star in layers of computers, and set it thinking.']],
  [587.4, 596, ['El frío piensa más', 'The cold thinks more'], ['Cada capa vive del calor de la anterior. Y cuanto más fría, más barato le sale pensar.', 'Each layer lives on the heat of the one before. And the colder it is, the cheaper it is to think.']],
  [601, 612, ['Dejar de ser materia', 'No longer matter'], ['Una mente así ya no necesita cuerpo. De ti quedaría la forma en que piensas.', 'A mind like that no longer needs a body. What would be left of you is the way you think.']],

  [616, 623, ['La eternidad en seis horas', 'Eternity in six hours'], ['O hacia afuera: con la luz de una estrella, en seis horas salen sondas a todas las galaxias alcanzables.', 'Or outwards: with one star’s light, in six hours probes leave for every galaxy within reach.']],
  [624, 631, ['La prisa', 'The hurry'], ['Hay que apurarse: las galaxias se alejan cada vez más rápido, y las que cruzan el horizonte ya no se alcanzan.', 'We must hurry: the galaxies move away ever faster, and those that cross the horizon can never be reached.']],
  [632.4, 639.4, ['Las burbujas se tocan', 'The bubbles touch'], ['Quizá otros se expanden igual. Entonces las burbujas se tocan, y cada una se queda con su parte del cielo.', 'Perhaps others expand the same way. Then the bubbles touch, and each keeps its share of the sky.']],
  [641.4, 648, ['Tipo IV', 'Type IV'], ['Todo lo que se puede alcanzar. Más allá no hay adónde ir.', 'Everything within reach. Beyond it there is nowhere to go.']],

  [662.6, 672, ['Las últimas centrales', 'The last power stations'], ['Cuando las estrellas se apagan, quedan los agujeros negros. Todavía se puede sacar energía de su giro.', 'When the stars go out, black holes remain. Energy can still be drawn from their spin.']],
  [703.4, 711.6, ['Crear un universo', 'Making a universe'], ['La última obra posible: una burbuja que crece hasta ser un universo propio. Hoy no sabemos hacerlo.', 'The last possible work: a bubble that grows into a universe of its own. Today we do not know how.']],

  [729.6, 737.6, ['Alguien', 'Somebody'], ['En miles de millones de años, en algún rincón de ahí adentro, algo va a pensar por primera vez.', 'In billions of years, in some corner in there, something will think for the first time.']],
];

/** Alone on the film. `modo`: what happens to it (src/placa.ts). y: share of the height; tam: size. */
export type Modo = 'solo' | 'lejos' | 'calor' | 'lenta' | 'vacia' | 'ajena';
export const FRASES: [desde: number, hasta: number, T, y: number, tam: number, modo?: Modo][] = [
  [5, 9.6, ['Estás pensando.', 'You are thinking.'], 0.24, 50],
  [10.8, 17.2, ['Unas cuantas neuronas se encienden juntas. Estas son las tuyas.', 'A few neurons light up together. These are yours.'], 0.15, 36],
  [18.4, 24.4, ['Eso cuesta unos veinte vatios.', 'It takes about twenty watts.'], 0.15, 38],
  [28, 35.6, ['Y se apaga contigo, si nada lo lleva más lejos.', 'And it goes out with you, if nothing carries it further.'], 0.76, 42],
  [65.8, 73.4, ['¿Hay alguien más?', 'Is anyone out there?'], 0.40, 92, 'lejos'],
  [112.4, 117.6, ['¿Dónde están todos?', 'Where is everybody?'], 0.40, 46],
  [368.6, 375, ['Toda la luz del Sol. Tipo II.', 'All of the Sun’s light. Type II.'], 0.18, 46],
  [312.8, 316.8, ['Casa ya es más de un lugar.', 'Home is now more than one place.'], 0.20, 40],
  [407.4, 413.4, ['Y una estrella ya no alcanza.', 'And one star is no longer enough.'], 0.20, 42],
  [427.8, 431.9, ['Todo lo que construimos cabe en ese brillo.', 'Everything we built fits in that glow.'], 0.82, 40],
  [450, 459.6, ['Cada mensaje a casa tarda años. Y la respuesta, otros tantos.', 'Every message home takes years. And the answer, as many again.'], 0.13, 40, 'lenta'],
  [484.8, 490.2, ['Esa estrella, cuentan, era la casa.', 'That star, they say, was home.'], 0.13, 42],
  [568, 574.4, ['¿Hay alguien más?', 'Is anyone out there?'], 0.40, 92, 'lejos'],
  [649.6, 658.6, ['Lo que se aleja no vuelve. Todo se vacía.', 'What moves away does not come back. Everything empties.'], 0.42, 44, 'vacia'],
  [683.2, 688.4, ['Al universo le quedan pensamientos contados.', 'The universe’s thoughts are numbered.'], 0.82, 38],
  [689.8, 695.4, ['Este que tienes ahora es uno de ellos.', 'The one you are having now is one of them.'], 0.82, 38],
  [720.4, 725.8, ['Un universo empieza.', 'A universe begins.'], 0.42, 48],
  [745.6, 751.2, ['Como tú.', 'Like you.'], 0.14, 44],
  [753.6, 761.4, ['¿Hay alguien más?', 'Is anyone out there?'], 0.80, 62, 'ajena'],
  [763.4, 768.4, ['Sí. Y no hay cómo decírselo.', 'Yes. And there is no way to tell them.'], 0.80, 42],
  [770.4, 778.6, ['¿Y si alguien hizo también el nuestro?', 'And what if someone made ours too?'], 0.80, 46],
];
/** The thoughts left, as each of the last ones goes. */
export const CUENTA: T[] = [['siete', 'seven'], ['seis', 'six'], ['cinco', 'five'], ['cuatro', 'four'], ['tres', 'three'], ['dos', 'two'], ['uno', 'one']];
