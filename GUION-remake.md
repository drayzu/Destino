# Destino · «¿Hay alguien más?» · el remake

*23 de diciembre de 2026. Reemplaza a `GUION.md`, que se conserva como historia.*

**La vara de este remake: ningún cuadro chico en medio de lo negro.** En la versión anterior, más de un tercio de los cuadros son un objeto pequeño sobre fondo vacío. Aquí cada momento llena la pantalla o la vacía a propósito (solo el silencio, el frío y la despedida). Lo que no dé una imagen enorme se funde con otro momento o se va.

## El punto, en una frase

**Tu pensamiento, solo, no llega más lejos que tú. Una civilización es lo que lo lleva.**

## Lo que la une: tu pensamiento es una figura

Un pensamiento es, de verdad, unas cuantas neuronas que se encienden juntas. En la apertura **tu mano enciende nueve**, y forman una figura de luz que nadie más tiene. Esa figura es la protagonista:

la llevan la radio, las luces de las ciudades, la vela que va a otra estrella, las sondas que llenan la galaxia, una mente hecha con una estrella, las galaxias. Es el último pensamiento del universo. Y al final, en un universo nuevo, a alguien se le encienden, por primera vez, **las mismas nueve**.

No sale de la página ni se guarda en ninguna parte, salvo en el propio navegador, para Vida.

## Lo que está en juego: una pregunta

**«¿Hay alguien más?»** se dice al principio, a toda la galaxia. Nadie contesta. Se dice otra vez en el borde de la galaxia, cuando ya la llenamos: nadie contesta. Se dice por tercera vez al final, pero no la decimos nosotros: la piensa alguien, en el universo que hicimos. Y la respuesta es sí, y no hay manera de decírselo.

Y entonces: «¿Y si alguien hizo también el nuestro?»

## La ley de su luz: **construye**

Un solo enjambre, sin cortes. Los puntos se ordenan: red, ciudad, anillo, mundo, enjambre, vela, galaxia. Lo que se construye tiene gente adentro. Cuando algo se pierde, vuelve a ser puntos sueltos.

## La escala, siempre a la vista

A la derecha, una regla fina con los vatios en potencias de diez, de una célula (10⁻¹²) a todo lo alcanzable. Una luz sube por ella. Los tipos I, II, III y IV son peldaños que se encienden al alcanzarlos. Abajo, la cifra. Los **muros** son lo que frena la luz: el silencio, el calor, el Sol que no alcanza, la luz lenta, el filtro, el frío, la prisa.

## El viaje de verdad

Lo que le faltaba a la primera versión del remake: la sensación de viaje, planetas creíbles y que cada mundo con gente fuera distinto. De ahí salen estas reglas:

- **Un solo sistema solar.** Los actos III y IV pasan en un mismo espacio (`src/mundo.ts`), no en escenas sueltas. La cámara vuela de un mundo al otro sin cortes: el destino se ve primero como un punto de luz, crece y se vuelve un lugar. Nunca atraviesa un planeta: lo rodea.
- **Lo que se construye se queda.** Desde cada mundo se ven, encendidas, las obras de los anteriores. Así se entiende que nos vamos expandiendo.
- **El orden es el de alejarse de casa:** la Tierra, la Luna, los mundos que giran, Marte, otra vez la Tierra de paso (ahora con todo lo que le pusimos alrededor), Venus, Mercurio, el Sol, Júpiter de paso, Saturno, otra estrella.
- **«Luz hasta casa».** Bajo la regla de los vatios, cuánto tarda la luz en llegar a la Tierra: segundos, minutos, horas, años. Las distancias de la pantalla están acortadas; ese número es de verdad.
- **Planetas con la luz de su Sol:** un solo Sol que alumbra todo desde donde está, relieve que da sombra, nubes, aire en el borde.
- **Un vuelo que no se detiene** (tercera vuelta). La cámara no para a mirar: rodea lo que mira y sigue. El vuelo es uno solo, de la Tierra a la vela (`src/ruta.ts`), y su momento más fuerte es la vuelta al Sol, rasante, con el Sol como suelo.
- **Dos mundos con gente, y no se parecen.** El mundo que gira es una flor de vidrio y, por dentro, una tierra que se cierra sobre la cabeza: se entra de día por una boca, anochece adentro y se sale por la otra. La nave es una esfera de vidrio, de noche: un jardín de luz, un lago, dos personas con un farol, y una estrella que cuentan que era la casa.

## Los momentos supremos

1. **Tu mano enciende tu pensamiento.** Nueve neuronas entre miles.
2. **La galaxia se vuelve mar.** Lo que hemos escuchado es una gota que cae en él.
3. **El silencio.** Una ola llena la galaxia, lo que debería haber, y se apaga. Se corta el sonido.
4. **El cerebro se vuelve la Tierra de noche.** Sus pliegues son las ciudades.
5. **El calor nos echa.** Se calienta la página: tiembla la imagen y tiemblan las letras.
6. **La cantera de la Luna,** con la Tierra y su anillo sobre el horizonte.
7. **Un mundo por dentro.** Se entra volando por la boca de una flor de vidrio, con ríos y pueblos sobre la cabeza.
8. **Pasar por casa.** Camino a Venus, la Tierra entera, con todo lo que le pusimos alrededor.
9. **Tapamos el Sol.** El Sol llena la pantalla, y el scroll lo cierra colector por colector hasta la brasa.
10. **El último puerto.** Se cruza por debajo de los anillos de Saturno, y el Sol asoma por su borde.
11. **La nave.** Una noche de verano dentro de una bola de vidrio; y al alejarse, la galaxia entera.
12. **Los que callan.** Las estrellas se apagan donde pones la mano.
13. **Pensamientos contados.** Tu figura destella cada vez más lento, y cada destello descuenta: siete, seis, cinco. Cero.
14. **Alguien.** Las mismas nueve luces.

## El texto

- Las frases que Diego aprobó se quedan casi todas como están.
- Le pasa lo que dice: **la pregunta** se aleja hasta ser un punto; **el calor** la hace temblar; **la luz lenta** la entrega letra por letra; **los que callan** se apagan bajo la mano; al **vaciarse** el universo las letras se separan y enrojecen; en el universo nuevo, la pregunta llega en signos de otro y se vuelve nuestra.

## El viaje

787 tiempos; con `A`, a 0,85 por segundo, unos quince minutos y medio (la versión anterior: 449, unos doce).

| Acto | Desde | Lo que se siente |
|---|---|---|
| Apertura · Un pensamiento | 0 | intimidad, y miedo a que se apague |
| Escuchar | 73 | asombro, y soledad |
| I · La materia despierta | 127 | ternura |
| II · Nosotros, hoy | 166 | orgullo, y calor |
| III · El sistema solar trabaja | 232 | la escala de lo que podríamos hacer |
| IV · Estrellas vecinas | 430 | velocidad, y lejanía |
| V · La galaxia | 490 | triunfo, y sospecha |
| VI · Hacia adentro | 574 | hipnosis |
| VII · El cosmos | 613 | prisa, y pérdida |
| VIII · El final | 659 | despedida |
| Cierre · Alguien | 714 | un nudo en la garganta |

Los tiempos de cada momento están en `src/guion.ts` y `src/textos.ts`.

## Reglas

- Sin mano también funciona: la luz pasea sola y enciende las suyas.
- Los hilos y las redes son líneas finas de luz y rectas, nunca tubos que se retuercen.
- «Quizá» y «podría» en todo lo hipotético. Las láminas dicen qué está medido, quién lo propuso y qué es dibujo.
- **Entra** con el último cuadro de Tiempo (el punto que respira) y **sale** con tu luz sola en lo negro, el primer cuadro de Infinito, sobre el la.
- La última frase es la de Diego: «¿Y si alguien hizo también el nuestro?». Lo nuevo del cierre queda a su juicio.
