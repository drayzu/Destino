import type { Lang } from './textos';

/** The sheets (key I): what has been measured, who proposed what has not, and what is only drawn. */
interface Lamina { titulo: string; parrafos: string[]; fuentes: string }
type L = [titulo: string, parrafos: string[], fuentes: string];
const dos = (desde: number, es: L, en: L): [number, Record<Lang, Lamina>] => [desde, { es: { titulo: es[0], parrafos: es[1], fuentes: es[2] }, en: { titulo: en[0], parrafos: en[1], fuentes: en[2] } }];

export const LAMINAS: [desde: number, Record<Lang, Lamina>][] = [
  dos(0, ['Veinte vatios', [
    'Medido: el cerebro humano usa unos 20 vatios, una quinta parte de lo que gasta el cuerpo en reposo. Un pensamiento es, hasta donde se sabe, un grupo de neuronas que se activan juntas.',
    'Nueve son muy pocas: en un pensamiento de verdad participan millones. Aquí son las que alcanzas a encender con la mano, y su forma es solo tuya.',
    'La escala de la derecha va en potencias de diez, desde lo que gasta una célula hasta todo lo que se podría alcanzar.',
  ], 'Raichle y Gusnard, PNAS, 2002. Azevedo et al., 2009.'], ['Twenty watts', [
    'Measured: the human brain runs on about 20 watts, a fifth of what the body uses at rest. A thought is, as far as we know, a group of neurons active together.',
    'Nine is very few: a real thought takes millions. Here they are the ones your hand can light, and their shape is yours alone.',
    'The ladder on the right goes in powers of ten, from what a cell lives on to all that could ever be reached.',
  ], 'Raichle & Gusnard, PNAS, 2002. Azevedo et al., 2009.']),
  dos(38, ['Nuestra voz', [
    'Las primeras emisoras de radio son de 1920: hoy sus ondas van a unos 100 años luz. La Vía Láctea mide unos 100 000 de lado a lado, y brilla con unos 10³⁷ vatios.',
    'En 1964 Nikolái Kardashev propuso medir a una civilización por la energía que usa: tipo I, la de un planeta; tipo II, la de una estrella; tipo III, la de una galaxia. El tipo IV es una extensión posterior.',
    'Con la fórmula de Carl Sagan, hoy vamos en el 0,73.',
  ], 'Kardashev, 1964. Sagan, 1973.'], ['Our voice', [
    'The first radio stations date from 1920: their waves are now about 100 light years out. The Milky Way is about 100,000 across, and shines with some 10³⁷ watts.',
    'In 1964 Nikolai Kardashev proposed to measure a civilization by the energy it uses: type I, a planet’s; type II, a star’s; type III, a galaxy’s. Type IV is a later addition.',
    'By Carl Sagan’s formula, we are at 0.73 today.',
  ], 'Kardashev, 1964. Sagan, 1973.']),
  dos(73, ['¿Hay alguien más?', [
    'Medido: hay 6 451 planetas confirmados (15 de octubre de 2026) y, en promedio, al menos uno por estrella.',
    'El vaso de agua es de Jill Tarter (2010). Con más datos, en 2018 la comparación subió a una tina de baño entre todos los océanos.',
    'A una décima de la velocidad de la luz, una civilización llenaría la galaxia en unos 650 000 años. La galaxia tiene unos 13 000 millones. Esa es la paradoja de Fermi. La ola verde es lo que debería haber, no algo que se haya visto.',
  ], 'Cassan et al., Nature, 2012. NASA Exoplanet Archive. Wright et al., 2018. Hart, 1975. Newman y Sagan, 1981.'], ['Is anyone out there?', [
    'Measured: there are 6,451 confirmed planets (15 October 2026) and, on average, at least one per star.',
    'The glass of water is Jill Tarter’s (2010). With more data, in 2018 the comparison grew to a hot tub out of all the oceans.',
    'At a tenth of the speed of light, a civilization would fill the galaxy in about 650,000 years. The galaxy is some 13 billion years old. That is the Fermi paradox. The green wave is what there should be, not something anyone has seen.',
  ], 'Cassan et al., Nature, 2012. NASA Exoplanet Archive. Wright et al., 2018. Hart, 1975. Newman & Sagan, 1981.']),
  dos(127, ['La materia despierta', [
    'Hay vida en la Tierra desde hace al menos 3 500 millones de años. Una célula vive con cerca de un picovatio: una billonésima de vatio.',
    'Los primeros nervios aparecieron hace unos 600 millones de años. Las medusas conservan algo parecido: una red sin centro, repartida por todo el cuerpo.',
    'Un cerebro humano tiene unos 86 000 millones de neuronas.',
  ], 'Azevedo et al., 2009.'], ['Matter wakes up', [
    'There has been life on Earth for at least 3.5 billion years. A cell lives on about a picowatt: a trillionth of a watt.',
    'The first nerves appeared some 600 million years ago. Jellyfish keep something like them: a net with no centre, spread through the whole body.',
    'A human brain has about 86 billion neurons.',
  ], 'Azevedo et al., 2009.']),
  dos(166, ['Nosotros, hoy', [
    'Medido: 8 200 millones de cerebros a 20 vatios son 1,6 × 10¹¹ vatios, el 0,9 % de los 19 billones que usamos. Los centros de datos gastaban unos 47 000 millones de vatios en 2024.',
    'Casi todos los datos entre continentes van por cables bajo el mar; aquí van por el aire para que se vean. Las ciudades están en su lugar; los pueblos entre ellas son un dibujo.',
    'Si usáramos 10¹⁶ vatios en la superficie, solo ese calor subiría la temperatura al menos 6 grados. Creciendo un 2,3 % al año, el tipo I llegaría hacia 2370. El ascensor espacial necesita un material el doble de fuerte que el mejor de hoy.',
  ], 'Energy Institute, 2024. IEA, 2025. Smil. Murphy, 2011.'], ['Us, today', [
    'Measured: 8.2 billion brains at 20 watts make 1.6 × 10¹¹ watts, 0.9% of the 19 trillion we use. Data centres drew about 47 billion watts in 2024.',
    'Almost all data between continents goes through cables under the sea; here it goes through the air so it can be seen. The cities are in their places; the towns between them are drawn.',
    'If we used 10¹⁶ watts on the surface, that heat alone would raise the temperature by at least 6 degrees. Growing 2.3% a year, type I would come around 2370. The space elevator needs a material twice as strong as today’s best.',
  ], 'Energy Institute, 2024. IEA, 2025. Smil. Murphy, 2011.']),
  dos(246, ['Mundos nuevos', [
    'La Luna: ahí todo pesa un sexto, y para escapar bastan 2,4 km/s (desde la Tierra, 11,2). Por eso un riel eléctrico podría lanzar roca sin cohetes. Se estudia desde los años setenta.',
    'La idea es de Gerard O’Neill (1974): un cilindro de 8 km de ancho y 32 de largo, una vuelta cada dos minutos, tres ventanas y tres espejos. La forma de semilla y los pétalos los dibujamos nosotros.',
    'Marte: su CO₂ daría como mucho unos 20 milibares de aire (aquí hay 1 013). Por eso las cúpulas.',
    'Venus: a unos 50 km de altura hay la misma presión que aquí, y entre 0 y 50 °C. El parasol iría a un millón de kilómetros. En la pantalla el camino entre los planetas está muy acortado, y los tamaños, cambiados: con las distancias reales casi todo sería negro. Lo que tarda la luz, abajo a la derecha, sí es de verdad.',
  ], 'O’Neill, 1974. Zubrin y McKay, 1993. Jakosky y Edwards, 2018. Landis, 2003. Birch, 1991.'], ['New worlds', [
    'The Moon: everything there weighs a sixth, and 2.4 km/s is enough to escape (from the Earth, 11.2). That is why an electric rail could throw rock with no rockets. It has been studied since the seventies.',
    'The idea is Gerard O’Neill’s (1974): a cylinder 8 km wide and 32 long, one turn every two minutes, three windows and three mirrors. The seed shape and the petals are our drawing.',
    'Mars: its CO₂ would give at most about 20 millibars of air (here there are 1,013). Hence the domes.',
    'Venus: some 50 km up the pressure is the same as here, and it is between 0 and 50 °C. The sunshade would sit a million kilometres away. On screen the way between the planets is much shortened, and sizes are changed: with the real distances nearly everything would be black. How long light takes, at the lower right, is real.',
  ], 'O’Neill, 1974. Zubrin & McKay, 1993. Jakosky & Edwards, 2018. Landis, 2003. Birch, 1991.']),
  dos(326, ['El enjambre', [
    'Freeman Dyson propuso en 1960 que una civilización podría rodear su estrella de colectores para usar toda su luz: unos 3,8 × 10²⁶ vatios. Desmontar Mercurio con máquinas que se copian tomaría unos 31 años, casi todo en los últimos cuatro, según una estimación de 2013.',
    'Una estrella así se vería tenue en luz visible y brillante en infrarrojo. Se ha buscado en millones de estrellas. Quedaron siete candidatas, y varias resultaron ser galaxias lejanas.',
    'Los colectores de la pantalla son enormes para que se vean. De verdad serían miles de millones, muy pequeños.',
  ], 'Dyson, Science, 1960. Armstrong y Sandberg, 2013. Suazo et al., 2024.'], ['The swarm', [
    'In 1960 Freeman Dyson proposed that a civilization could surround its star with collectors and use all of its light: about 3.8 × 10²⁶ watts. Taking Mercury apart with self-copying machines would take about 31 years, almost all of it in the last four, by an estimate from 2013.',
    'A star like that would look dim in visible light and bright in infrared. Millions of stars have been searched. Seven candidates were left, and several turned out to be distant galaxies.',
    'The collectors on screen are huge so they can be seen. Real ones would be billions, and very small.',
  ], 'Dyson, Science, 1960. Armstrong & Sandberg, 2013. Suazo et al., 2024.']),
  dos(385, ['Cuidar una estrella', [
    'Con campos magnéticos se le podría sacar materia por los polos. Con menos masa ardería más lento: hasta unos 3 000 millones de años más.',
    'Un espejo enorme a un lado del Sol lo empujaría con su propia luz: 34 000 años luz en mil millones de años. Con chorros de su propia materia, unas mil veces más rápido.',
    'Nadie ha hecho nada de esto. Son ideas que no rompen ninguna ley conocida.',
  ], 'Criswell, 1985. Shkadov, 1987. Caplan, 2019.'], ['Caring for a star', [
    'Magnetic fields could draw matter off its poles. With less mass it would burn more slowly: up to about 3 billion more years.',
    'A huge mirror on one side of the Sun would push it with its own light: 34,000 light years in a billion years. With jets of its own matter, about a thousand times faster.',
    'Nobody has done any of this. They are ideas that break no known law.',
  ], 'Criswell, 1985. Shkadov, 1987. Caplan, 2019.']),
  dos(412, ['El último puerto', [
    'Los anillos de Saturno son en más de un 90 % hielo de agua: pedazos desde un grano de polvo hasta una casa. Miden unos 28000a0000 km de lado a lado, y en general unos diez metros de grosor.',
    'La luz del Sol tarda unos 80 minutos en llegar aquí. Para verlo de cerca, el Sol y lo construido están dibujados mucho más juntos y brillantes de lo que se verían.',
    'Usar ese hielo como agua, aire y combustible es una idea antigua. Nadie lo ha hecho.',
  ], 'Cassini, NASA/ESA/ASI, 2004–2017. Iess et al., Science, 2019.'], ['The last port', [
    'Saturn’s rings are more than 90% water ice: pieces from a grain of dust to a house. They are some 280,000 km from side to side and, in general, about ten metres thick.',
    'Sunlight takes some 80 minutes to get here. So that they can be seen, the Sun and what was built are drawn much closer together and brighter than they would look.',
    'Using that ice for water, air and fuel is an old idea. Nobody has done it.',
  ], 'Cassini, NASA/ESA/ASI, 2004–2017. Iess et al., Science, 2019.']),
  dos(430, ['Otra estrella', [
    'Breakthrough Starshot (2016) propuso velas de pocos gramos, empujadas por láser a un quinto de la velocidad de la luz. Alfa Centauri está a 4,37 años luz: un viaje de unos veinte años, y un mensaje que tarda más de cuatro.',
    'El láser es infrarrojo y en el espacio no se vería. Aquí está dibujado. A esa velocidad las estrellas de adelante se juntan y se ven más azules; el efecto está exagerado.',
    'Para frenar con la luz de la estrella habría que llegar a lo más al 4,6 % de la velocidad de la luz, con una vela mucho más grande.',
  ], 'Breakthrough Starshot, 2016. Heller y Hippke, ApJL, 2017.'], ['Another star', [
    'Breakthrough Starshot (2016) proposed sails of a few grams, pushed by lasers to a fifth of the speed of light. Alpha Centauri is 4.37 light years away: a journey of about twenty years, and a message that takes over four.',
    'The laser is infrared, and in space it would not be seen. Here it is drawn. At that speed the stars ahead bunch up and look bluer; the effect is exaggerated.',
    'To brake on the star’s light you would have to arrive at 4.6% of the speed of light at most, with a much larger sail.',
  ], 'Breakthrough Starshot, 2016. Heller & Hippke, ApJL, 2017.']),
  dos(470, ['Una nave que es un mundo', [
    'Con la velocidad de las sondas más rápidas, llegar a la estrella más cercana tomaría miles de años. Nadie que saliera llegaría: llegarían sus descendientes.',
    'Un cálculo de 2018 dice que bastarían unas cien personas al partir, bien elegidas, para que el grupo siga sano durante 600a0300 años de viaje.',
    'Esta nave es un dibujo: un bosque, un lago y una esfera de vidrio. De verdad haría falta un escudo grueso contra la radiación, y girar para tener peso.',
  ], 'Marin y Beluffi, JBIS, 2018.'], ['A ship that is a world', [
    'At the speed of our fastest probes, reaching the nearest star would take thousands of years. Nobody who left would arrive: their descendants would.',
    'A calculation from 2018 says about a hundred people at departure, well chosen, would be enough to keep the group healthy through a journey of 6,300 years.',
    'This ship is a drawing: a wood, a lake and a sphere of glass. A real one would need a thick shield against radiation, and to spin so as to have weight.',
  ], 'Marin & Beluffi, JBIS, 2018.']),
  dos(490, ['La galaxia, y el silencio', [
    'Con sondas que se copian, y ayudada por el movimiento de las estrellas, una civilización lenta llenaría la galaxia en menos de unos 300 millones de años. Se han revisado unas 100 000 galaxias: ninguna es claramente de tipo III.',
    'Las respuestas de la pantalla son hipótesis, y ninguna está probada: el zoológico (Ball, 1973), el silencio por miedo, el Gran Filtro (Hanson, 1998), irse hacia adentro (Smart, 2012).',
    'También puede ser que no haya nadie, o que estén demasiado lejos.',
  ], 'Carroll-Nellenback et al., 2019. Griffith et al., ApJS, 2015.'], ['The galaxy, and the silence', [
    'With self-copying probes, and helped by the motion of the stars, a slow civilization would fill the galaxy in less than about 300 million years. Some 100,000 galaxies have been checked: none is clearly type III.',
    'The answers on screen are hypotheses, and none is proven: the zoo (Ball, 1973), silence out of fear, the Great Filter (Hanson, 1998), turning inwards (Smart, 2012).',
    'It may also be that there is no one, or that they are too far away.',
  ], 'Carroll-Nellenback et al., 2019. Griffith et al., ApJS, 2015.']),
  dos(574, ['Pensar con una estrella', [
    'Robert Bradbury imaginó en 1997 una estrella envuelta en capas de computadoras, una dentro de otra. Cada capa funcionaría con el calor de la anterior.',
    'Borrar un bit de información cuesta un mínimo de energía, y ese mínimo baja con la temperatura (Landauer, 1961). Cerca de los 2,7 grados del fondo del universo, pensar costaría unas 110 veces menos que aquí. Pero nunca cero.',
    'Que una mente se pueda copiar a una máquina, y que siga siendo la misma, nadie lo sabe.',
  ], 'Bradbury, 1997. Landauer, 1961. Sandberg, Armstrong y Ćirković, 2017.'], ['Thinking with a star', [
    'In 1997 Robert Bradbury imagined a star wrapped in layers of computers, one inside another. Each layer would run on the heat of the one before.',
    'Erasing one bit of information costs a minimum of energy, and that minimum falls with temperature (Landauer, 1961). Near the 2.7 degrees of the background of the universe, thinking would cost about 110 times less than here. But never zero.',
    'Whether a mind can be copied into a machine, and still be the same one, nobody knows.',
  ], 'Bradbury, 1997. Landauer, 1961. Sandberg, Armstrong & Ćirković, 2017.']),
  dos(613, ['Todo lo alcanzable', [
    'Según una estimación de 2013, seis horas de la luz de un sol bastarían para lanzar sondas a todas las galaxias alcanzables: entre 100 y 4 000 millones, según su velocidad.',
    'Medido: la expansión del universo se acelera. Lo que hoy está a más de unos 16 000 millones de años luz ya no se puede alcanzar. En unos cien mil millones de años, desde aquí solo se verá nuestro pequeño grupo de galaxias.',
    'Que haya otros expandiéndose es una hipótesis (Hanson, 2021).',
  ], 'Armstrong y Sandberg, Acta Astronautica, 2013. Hanson et al., 2021.'], ['All within reach', [
    'By an estimate from 2013, six hours of one sun’s light would be enough to launch probes to every galaxy within reach: between 100 million and 4 billion, depending on their speed.',
    'Measured: the expansion of the universe is speeding up. Whatever is now beyond about 16 billion light years can no longer be reached. In about a hundred billion years, only our small group of galaxies will be visible from here.',
    'That there are others expanding is a hypothesis (Hanson, 2021).',
  ], 'Armstrong & Sandberg, Acta Astronautica, 2013. Hanson et al., 2021.']),
  dos(659, ['Los últimos pensamientos', [
    'De un agujero negro que gira se podría sacar hasta el 29 % de su masa como energía (Penrose, 1969). Después quedaría su débil radiación.',
    'Freeman Dyson calculó en 1979 que la vida podría pensar para siempre, cada vez más lento. Con un universo que se acelera, eso ya no parece posible: los pensamientos que quedan son un número finito. Aquí se cuentan siete.',
    'Crear un universo en un laboratorio se ha estudiado en serio, en papel (Farhi y Guth, 1987; Linde, 1992). Nadie sabe hacerlo ni si se puede. Desde afuera no se vería lo que pasa adentro.',
  ], 'Penrose, 1969. Dyson, 1979. Krauss y Starkman, 2000. Farhi y Guth, 1987.'], ['The last thoughts', [
    'Up to 29% of the mass of a spinning black hole could be drawn out as energy (Penrose, 1969). After that, its faint radiation would be left.',
    'In 1979 Freeman Dyson worked out that life could think for ever, more and more slowly. In a universe that speeds up that no longer seems possible: the thoughts left are a finite number. Here we count seven.',
    'Making a universe in a laboratory has been studied in earnest, on paper (Farhi & Guth, 1987; Linde, 1992). Nobody knows how to do it, or whether it can be done. From outside, what happens inside would not be seen.',
  ], 'Penrose, 1969. Dyson, 1979. Krauss & Starkman, 2000. Farhi & Guth, 1987.']),
  dos(714, ['Alguien', [
    'Todo esto es imaginado. Si algún día alguien piensa en un universo que no es este, no hay ninguna razón para que tenga neuronas, ni un mar, ni nueve luces.',
    'Son las tuyas porque así empezó esta obra: el pensamiento que encendiste llega hasta ahí.',
    'Que nuestro universo lo haya hecho alguien es una pregunta, no una idea con pruebas.',
  ], 'La siguiente obra, Infinito, sigue desde aquí.'], ['Somebody', [
    'All of this is imagined. If one day someone thinks in a universe that is not this one, there is no reason for them to have neurons, or a sea, or nine lights.',
    'They are yours because that is how this piece began: the thought you lit gets that far.',
    'That someone made our universe is a question, not an idea with evidence.',
  ], 'The next piece, Infinito, goes on from here.']),
];
