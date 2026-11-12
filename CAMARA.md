# Destino · la cámara nueva

*10 de noviembre de 2026. Rama `camara-nueva` (sale de `sin-chispa`; `main` y `sin-chispa` no se tocan). Este documento manda sobre la cámara: reemplaza la parte de cámara de DIRECCION.md. Los momentos, su orden, los textos y lo que se ve en cada mundo no cambian.*

**Estado:** el piloto (el sistema solar, 117,5–165,7) está hecho y es el ejemplo a copiar. La **galaxia** (268,3–343,5) también está hecha: es el ejemplo de un viaje que cruza muchas escalas (`decadas`). **Mercurio** está hecho hasta que el río entra al enjambre (165,7–~181; la órbita dentro del enjambre es de la sesión del Sol). **La Tierra con el final de Despierta** (68–117,5) está hecha: es el ejemplo de un viaje que baja hasta metros sobre la Tierra y vuelve a subir (marcas en el suelo, ver su sección). **La Apertura** (12–52,6) y **Mente** (0–12) también: todo 0–117,5 está hecho, lista para la primera revisión de Diego. **La Vela** (217,7–268,3) y **el vuelo entre las galaxias del Cosmos** (389,9–402) se hicieron el 11 nov a pedido de Diego (ver sus secciones). El resto de los actos está **por hacer**, uno por sesión, según el guion de abajo. Las decisiones marcadas **«decide Diego»** no se implementan hasta que él las apruebe.

## Por qué se rehace

Arreglar puntos sueltos nunca funcionó porque el problema no está en un punto: cada momento tiene una cámara propia (un plano, un vuelo, otro plano) y la película las va mezclando. El resultado, medido (`node tools/direccion.mjs --traza`), es una cámara que:

- **va y vuelve** (sale a un plano general, baja, y vuelve a salir al mismo plano general);
- **bombea el lente** (abre, cierra, abre);
- **cabecea** (mira a un lado y vuelve en uno o dos compases) y **zigzaguea** (lo mismo con el rumbo);
- cruza tramos **vacíos**.

La cámara nueva se **compone**: cada acto es **un solo viaje** con un camino propio, un lente y una mirada escrita giro por giro.

## Las reglas de dirección

1. **Un acto, un viaje.** Un solo camino del principio al fin del acto (`chasis/ruta.ts`). Los planos compuestos que quedan (un mapa, un título) son el punto de partida o de llegada del viaje, nunca una interrupción.
2. **Nunca se vuelve a un lugar.** Si se sale a un plano general, se vuelve a entrar por otro lado y hacia otra cosa. Un plano general por acto; si hay dos, son dos imágenes distintas (otro lado, otra escala).
3. **La escala tiene forma simple:** baja una vez, sube una vez (una V, o una rampa). Nada de serruchos.
4. **Un lente.** 48° al viajar. El lente solo cambia una vez y en un sentido, y solo si es el efecto del momento (ejemplo: la vela a un quinto de la luz) o para calzar la costura con el acto vecino.
5. **La mirada va de una cosa a la siguiente, directo.** Nunca pasa por «adelante» entre dos cosas (eso es un cabeceo). Cada giro es una clave escrita; nada atrae la mirada por estar cerca.
6. **Un mundo se rodea una vez y en un solo sentido**, y se sale de él hacia el siguiente, que ya se ve.
7. **Siempre hay algo en el cuadro.** Los cruces vacíos se acortan (el tiempo se le da a los mundos); en los que quedan, algo guía (el destino que crece, las órbitas tenues).
8. **Se parte del reposo y se llega frenando** (`parte`), salvo donde el momento es un disparo (el riel de la Luna).
9. **Las costuras son la misma imagen a los dos lados** (como ya exige CHASIS.md). Cuando un vuelo sigue en el acto siguiente, el acto siguiente lo continúa con la misma ruta y lo va soltando (así entra Mercurio).
10. **Los largos de los actos y de los momentos no cambian** (los textos y todo lo que viene después dependen de ellos).
11. **Pasar junto a un mundo tiene que impactar, sin frenar** (Diego, 10 nov: un planeta del mismo tamaño en el centro durante muchos compases «aburre»). El mundo crece sin parar hasta pasar muy cerca por detrás (el lado de noche, a 1,5–3 radios), con todo su borde en el cuadro mientras se está detrás (si no, queda negro); después se cae hacia el borde por donde sale el Sol y la mirada se suelta del centro hacia ese borde (la pista baja de ~0,85 a ~0,6–0,7). Nunca se pausa. Y nunca tan inmersivo como el Sol: esa escena tiene que seguir siendo la más fuerte. El ejemplo son `marteB` y `venusB` en `chasis/actos/sistema/camara.ts`.

## Cómo se hace un acto (la receta)

El ejemplo completo es el piloto: [chasis/actos/sistema/camara.ts](chasis/actos/sistema/camara.ts) (la ruta), [chasis/actos/sistema/index.ts](chasis/actos/sistema/index.ts) (cómo se conecta) y [chasis/actos/mercurio/index.ts](chasis/actos/mercurio/index.ts) (cómo el acto siguiente recibe el vuelo). Las hojas de antes y después están en `docs/camara-nueva/`.

1. **Leer** la sección del acto en este documento y su `index.ts`. Correr `node tools/direccion.mjs --desde A --hasta B --traza` para ver sus avisos y la forma de su escala.
2. **Hoja de antes** (30 cuadros, uno cada `PASO` compases, desde `A`):
   ```
   node tools/chasis.mjs "viaje.hoja('docs/camara-nueva/<acto>-antes-1.jpg', Array.from({length:30},(_,i)=>+(A+i*PASO).toFixed(2)), 6, 400)"
   ```
   Mirarla (herramienta Read). Las hojas son la única forma de ver la imagen.
3. **Escribir la ruta** en `chasis/actos/<acto>/camara.ts` con `ruta(tl, {...})`:
   - `puntos`: por dónde pasa, en las unidades del acto. Los que marcan un lugar llevan nombre. Alrededor de un mundo, un punto cada 30–40° a radio parejo. Los puntos se escriben con coordenadas de los mundos del acto (sus constantes), nunca números sueltos.
   - `dura`: los compases entre puntos con nombre. Su suma (más `parte`/2) tiene que dar el largo que el acto ya tenía.
   - `mundos`: los cuerpos que dan la sensación de velocidad (cerca de un mundo se va más lento).
   - `miradas` y sus pistas: a qué se mira. Las claves van después, con `r.en('nombre')` como referencia. Patrón de un giro directo de A a B: la pista de B sube **antes** de que baje la de A (gana la pista que está más abajo en la lista).
   - `suelos`: si vuela rasante sobre un mundo, para que «arriba» sea el de ese suelo.
4. **Conectarla** en `index.ts`: `camara(p, ch, out)` llama a `ruta.camara(p, out)`; `guia` devuelve `ruta.lugar(p + 0.8)`. Si el acto empieza o termina en un plano compuesto (`toma`), se pasa de uno a otro con `mezclar` en no menos de 2,5 compases y **una sola vez**. Todo lo que dependía de tiempos viejos (cuándo se enciende cada cosa) se ata a `r.en(...)`.
5. **Hoja de después**, con el mismo comando y nombre `<acto>-despues-N.jpg`. Mirarla cuadro por cuadro contra las reglas: ¿hay algo en cada cuadro?, ¿se ve a dónde se va?, ¿el mundo queda bien encuadrado al rodearlo?
6. **Revisiones** (todas, siempre con el puerto del servidor que ya está corriendo):
   ```
   npx tsc --noEmit -p .
   PUERTO=5197 node tools/guardias.mjs --desde A --hasta B
   PUERTO=5197 node tools/destellos.mjs --desde A --hasta B
   PUERTO=5197 node tools/direccion.mjs --desde A --hasta B --imagen
   ```
   Revisar también los dos actos vecinos (las costuras) y, al final, `guardias.mjs` y `direccion.mjs` sin rango.
7. **Repetir 3–6** hasta que las cuatro pasen y la hoja se vea bien. Después, reporte a Diego con los enlaces a las hojas. Él mira en http://localhost:5197/ y aprueba.

### Las guardias de dirección (`tools/direccion.mjs`)

Avisa de: `vaivén`, `repetido`, `lente`, `cabeceo`, `zigzag`, `ida-vuelta` y, con `--imagen`, `vacío`. Los umbrales están arriba en el archivo.

- Un aviso se **arregla**, no se calla. Lo normal es que indique un problema real del camino o de las claves de mirada.
- Si de verdad es lo que el momento pide, se propone a Diego con la razón, y solo cuando él acepta se agrega a [tools/direccion-aceptados.json](tools/direccion-aceptados.json). Los cinco del piloto que están ahí son propuestas mías pendientes de su visto bueno.
- No se cambian los umbrales para que algo pase.
- `cabeceo` y `zigzag` solo miden donde la cámara vuela mirando hacia donde va; una cámara que orbita con `toma` no los dispara, pero tampoco queda revisada: hay que mirar la hoja.

### Lo que no se hace

- **No correr prettier** (no hay configuración; el estilo del proyecto es comillas simples y líneas largas, y reformatea todo el archivo).
- **No arrancar otro servidor**: ya hay uno en el puerto 5197. Las herramientas usan 5213 si no se les dice `PUERTO=5197`.
- **No cambiar largos** de actos ni de momentos, ni textos, ni el orden.
- **No tocar el motor** (`chasis/pelicula.ts`, `chasis/toma.ts`, `chasis/ruta.ts`) en la misma sesión que un acto. Si a `ruta.ts` le falta algo, se anota y se le pregunta a Diego. (En la sesión de la galaxia, Fable le agregó `decadas`, `tope` y `escala`, y arregló el giro de la mirada hacia algo justo debajo o detrás; se comprobó que el sistema solar no cambió.)
- **No hacer commits** si Diego no lo pide; nunca en `main` ni `sin-chispa`. Los commits no llevan firmas de Claude.
- **No arreglar con parches**: si un tramo no funciona, se redibuja el camino de ese tramo; no se agregan claves para corregir encima.
- **Un acto por sesión.** Terminar, revisar y reportar antes de empezar otro.
- Falso positivo conocido: `destellos` marca **174,40** (el cruce de la malla de Mercurio; Diego lo miró y está bien), un cambio menor en 117,55, el escalón de la costura Mente → Apertura en **12,00** (ver Mente), y **272,5–272,65** (la sonda toca la primera estrella de la burbuja y estalla en copias: es el momento).

## El guion de cámara, acto por acto

Para cada acto: **hoy** (lo que mide la guardia), **el viaje** (cómo va la cámara nueva) y **entrega** (cómo pasa al siguiente). Los números de momento son los de DIRECCION.md. El orden de trabajo propuesto está al final.

### Mente (0–12) · momentos 1–2 · **hecho**

- **Hecho (11 nov):** una ruta ([mente/camara.ts](chasis/actos/mente/camara.ts), `travesia()`, `decadas`), lente 40 todo el acto (el del primer cuadro de la Apertura). Hojas: `mente-antes.jpg`, `mente-despues.jpg` y `mente-vuelo.jpg` (el vuelo, un cuadro cada 0,27 compases).
  - 0–4: se acerca al punto mientras la red brota (como estaba).
  - 4–9,5: pasa sobre el punto y sigue por la red en una curva de 15° (máximo 24° en 4 compases, con lo que la salida se anticipa en el borde). El ritmo sube parejo, de ~0,6 a ~3 por compás (un punto con nombre por neurona); se mide contra una marca al costado del punto (`ancla`), porque pasando a una décima del punto la ruta casi se detenía dos compases. Las neuronas se encienden al llegar a ellas: la guía va 0,3 compases adelante (no 0,8).
  - El «túnel de puntos coral que te pasa rozando» (DIRECCION.md, 2) ahora es un tubo de puntos alrededor del camino (`index.ts`): una línea justo debajo de la cámara se veía como un gancho de luz quieto en el cuadro. Los axones de la cadena vieja quedan dibujados, como parte de la red.
  - 9–12: sale en una espiral abierta subiendo un poco, y la mirada da la vuelta una vez, en más de 3 compases, **en dos tramos** (primero al flanco de la red a la izquierda, después al centro): mirar de una vez algo que queda casi detrás hace que la mirada cambie su manera de girar a mitad de camino y barra el cuadro (llegó a 209°/compás). El último tramo se aleja en línea recta desde el centro, para que el punto quede exacto en el centro en la costura (con la cámara moviéndose de lado al final, la mirada promediada lo dejaba 1° corrido: 19 px).
- **Lo que se aprendió:** los puntos intermedios de un tramo recto final van en proporción a donde termina la curva anterior (uno fijo quedó detrás del siguiente y la cámara fue y volvió un poco: un tirón).
- **Escalón en la costura con la Apertura (12,00, `destellos` 2,6):** ya estaba antes (2,62, la luz baja de 33,7 a 31,7 al cambiar de acto); la vieja cámara lo tapaba porque se alejaba de golpe justo antes. No es la cámara ni el brillo de la red (atenuarla baja los dos lados igual): viene de lo que el acto del Sol enciende en su primer cuadro. Anotado como falso positivo conocido (arriba). *Si Diego quiere borrarlo, es una sesión de contenido de esa costura.*
- **Antes:** el vuelo por los axones cambiaba de rumbo y volvía (zigzag de 44° en 5,8): son los movimientos cortos y rápidos que Diego vio en 6,1. El camino pasaba por cada neurona y por eso doblaba en cada una.
- **El viaje:** quieto frente al punto (0–4). Después, una sola curva amplia por dentro de la red: pasa **cerca** de las neuronas que se encienden, no **por** cada una; ningún cambio de rumbo de más de 25° en menos de 4 compases. Las neuronas se encienden cuando el camino pasa a su lado. Sale de la red acelerando, se da vuelta una vez (un giro largo, de 3 compases o más) y la ve entera, alejándose.
- **Entrega:** por semejanza, como hoy (la red es un punto: el Sol en la galaxia).

### Apertura (12–52,6) · momentos 3–10 · **hecho**

- **Hecho (11 nov):** una ruta ([apertura/camara.ts](chasis/actos/apertura/camara.ts), `travesia()`, `decadas`), lente 40 → 48 una vez. Hojas: `apertura-antes-1..2.jpg` y `apertura-despues-1..2.jpg`.
  - 3–4: retrocede desde el Sol mirándolo, un punto por compás a unos dos radios del frente de radio (más cerca, la cámara quedaba dentro de la burbuja, donde sus capas no se dibujan); el primer tramo es recto (ver abajo); rodea y sube hasta la galaxia entera. Se eligió **mirar a casa todo el camino** en vez de «mirando afuera, se da vuelta una vez»: el primer cuadro (la costura con Mente) mira al Sol, y mirar afuera eran dos medias vueltas. *Si Diego prefiere el «mirando afuera», hay que hablarlo.*
  - 5: el único plano general, con el título, girando despacio en un solo sentido.
  - 6–7: una sola curva hacia el vecindario, llegando nivelada por detrás del comienzo de la curva entre los sistemas; el vuelo entre ellos como estaba.
  - 8: frena y retrocede mirando al Sol hasta 1.400 años luz, del lado de afuera de la galaxia y un poco sobre el disco: la gota diminuta junto al Sol, el bulbo en el horizonte detrás. La gota ahora se enciende atada a la ruta (`t.lejos`), cuando la cámara está a ~400 años luz (encendida al pasar a 100 años luz, llenaba el cuadro: así estaba también antes).
  - 9: casi quieta en el disco; la ola cruza la banda (opción A).
  - 10: se zambulle en el Sol, que ya está adelante.
- **Aviso que queda, propuesto a Diego (no agregado a los aceptados):** vaivén en 22,8 (12 → 22,8 → 31,9). Es el arco del acto: del Sol a la galaxia entera y de vuelta al vecindario de los planetas, que está a 114 años luz del Sol (`P`, el borde de la burbuja). Para la guardia, a escala de galaxia eso siempre es «el mismo lugar». La bajada entra por otro lado y hacia otra cosa, como pide la regla 2.
- **Lo que se aprendió:** el primer tramo de una ruta que empieza en el cuadro de una costura tiene que ir **en línea recta desde lo que se mira** (la ruta se mueve un poco antes de partir y la mirada se promedia: si se mueve de lado, lo mirado se corre del centro; aquí el Sol saltaba 18 px en la costura). Las pistas de contenido quedaron idénticas salvo `vaso` (comprobado compás por compás).
- **Pendiente, si Diego lo nota:** 30–31 y 37–39 se ven tenues (dentro de la capa delgada del disco las estrellas vistas de canto se atenúan, por regla del contenido; la guardia de vacío no los marca).
- **Antes:** la galaxia entera de lejos dos veces: en 21–29 (el título) y otra vez en 44–49 (el silencio), con una bajada a los planetas entre medio (vaivén de 3,9 décadas). Es la redundancia que Diego señaló en 23 y 48.
- **El viaje:** una salida y una entrada.
  - 3–4: montado en el frente de radio, mirando afuera; se da vuelta una vez y retrocede sin parar hasta la galaxia entera.
  - 5: **el único plano general de la galaxia**, con el título.
  - 6–7: baja al disco y vuela entre los sistemas planetarios (lo que ya gusta).
  - 8: frena y **sube solo hasta la vecindad** (escala cerca de 0, no la galaxia entera): la gota verde agua junto al Sol frente al mar de estrellas, el disco como horizonte.
  - 9: **se queda dentro del disco**, bajo sobre él: la ola verde agua cruza el horizonte, pasa por encima y se apaga. La galaxia se ve como una banda, de canto, no desde arriba.
  - 10: la estrella amarilla ya está adelante; se zambulle en ella.
- **Decidido (Diego, 10 nov: «opción a de silencio está bien»):** el momento 9 cambia de imagen: la ola se ve **desde dentro del disco**, con la galaxia de canto como horizonte. El título (5) conserva la galaxia vista desde arriba, que queda como el único plano desde arriba del acto.
- **Cómo hacerlo:** es un viaje que cruza muchas escalas (del frente de radio a la galaxia entera y de vuelta a la vecindad): usar `decadas: true` como la galaxia (ver su sección).
- **Entrega:** por la luz, como hoy.

### Despierta (52,6–74) · momentos 11–14 · **salida hecha (68–74)**

- **Antes:** en la salida (70–74) la cámara iba y volvía (71,1: salía a casi 4 radios y bajaba a 0,3) y cabeceaba 45° en un compás (73,5).
- **El viaje (hecho, 11 nov):** 11–13 como están (el vuelo por la célula, la medusa y el cerebro no se tocó). 14 es una ruta ([despierta/camara.ts](chasis/actos/despierta/camara.ts), `salto()`): desde el punto, donde el vuelo queda quieto, **hacia atrás una sola vez** (en diagonal, no por la misma línea por la que llegó el vuelo: si no, la guardia ve una ida y vuelta); la red se vuelve las luces mientras cruza el suelo sobre Irán; sube hasta ~1,65 radios sobre Arabia mirando la cara de noche, y sin detenerse baja **rodeando el mar Rojo una vez** (siempre girando a la izquierda) hasta el golfo de Adén. La mirada va del punto a la Tierra entera y de ahí directo a las luces de Omán en el horizonte (`HORIZONTE`). Lente 40 (el del vuelo) → 48 una vez al salir.
  - (No es «hacia el horizonte de Londres» como decía esta sección: la llegada ya era sobre el golfo de Adén, porque el momento 15 sigue el cable de Adén a Bombay.)
- **Aviso que queda:** zigzag de 27° en 55,2, dentro del vuelo por la célula (11), que no se tocó (su código es idéntico al de antes).
- **Entrega:** por un mundo (la Tierra), con el vuelo en marcha: la ruta de la Tierra toma los puntos del salto 2 compases antes de la costura y lo va soltando (0,4–3,4), como Mercurio con el sistema.

### Tierra (74–117,5) · momentos 15–21 · **hecho**

- **Antes:** el yoyó que Diego vio cerca de 70–90: Tierra entera (71), rasante (73–82), centro de datos (84), rasante (86–96), Tierra entera otra vez (98). El lente hacía 50→40→54→40→56→34. La mirada giraba 73° y volvía (79,4). Dos cámaras que se pasaban el control (la del acto y la de la sala, `tl2`). Hoja: `docs/camara-nueva/antes-tierra.jpg`.
- **El viaje (hecho, 11 nov):** una ruta ([tierra/camara.ts](chasis/actos/tierra/camara.ts), `travesia()`), lente 48 hasta el final. Una V: baja una vez (de 0,3 radios a 1,6 m del suelo de la sala) y sube una vez (hasta 23 radios).
  - 15: sigue bajando del salto al mar frente a Adén y va **sobre el cable** tras el pulso, mirando las luces del horizonte y después Bombay, que crece adelante.
  - 16: baja **derecho por la línea del cable** hasta el pasillo de la sala, lo recorre (la ola de luz parte del medio cuando entra) y sale **hacia adelante**, tendido y bajo sobre la ciudad.
  - 17–18: vira a la izquierda sobre las luces de la India, una vez y amplio, y sigue por Ahmedabad, Karachi, Dubái y Riad (la mirada va de una ciudad a la siguiente mientras está adelante) hasta el punto del mar Rojo: la pausa (*Hoy*) en línea recta, despacio, a ~260 km.
  - 19–20: sube y **no vuelve a bajar**: primero al oeste, mirando el suelo de noche con el día asomando por el borde; después, ya alto, curva al sur (siempre a la izquierda, desde la sala hasta aquí); la cortina de infrarrojo en el camino.
  - 21: junto al cable, **mirando la Tierra**, que se achica y se enfría mientras las fábricas suben hacia nosotros; el anillo pasa de canto y se abre; el único alejamiento hasta la Tierra con su anillo, que es la última toma (fija, 34°): la ruta le pasa la cámara una vez en 2,6 compases.
- **Lo que se aprendió (para Apertura y Final, que también bajan a una superficie):**
  - Con `decadas`, la Tierra es un solo mundo y la distancia a su centro no dice nada cuando se vuela bajo. Se ponen **marcas en el suelo** bajo el camino (`marcasSuelo`, en despierta/camara.ts): a r(2 − r) del centro, así su distancia es la altura abajo y la distancia al centro desde dos radios, sin saltos. Con eso la cámara va lenta abajo y rápida arriba, en todas las escalas.
  - Los puntos tienen que ir en **pasos de ×3** hacia lo que se acerca (también en metros): un paso 15 veces más corto que el anterior quebró la curva y la cámara cayó en picada.
  - Ojo con dos puntos de un mismo camino con escalas distintas: `rutaSuave(s)` no es lineal en `s` (s = 7,9 queda a 0,8° de Bombay, no a 2°). Medir dónde cae cada punto.
  - **Nunca mezclar a medias dos miradas casi opuestas** (retrocediendo, «adelante» queda justo detrás del punto que se mira): la mezcla no sabe por dónde girar y la imagen da vueltas. Se pasa entero de una a otra.
  - **El «arriba» del suelo (`suelos`) no puede coincidir con la mirada**: mirando el centro de la Tierra, el «arriba» tiene que ser el del mundo, y se cambia a mitad del giro de la mirada.
  - Mirar un punto fijo mientras el camino gira lo marca `direccion` como cabeceo: los giros del camino van cuando la mirada ya va hacia donde se gira, y las pausas van en línea recta.
  - Un objetivo de mirada sobre el suelo a 30° de distancia, visto desde 1,5 radios, cae en el borde: para mirar el suelo hay que elegir un punto cerca de la vertical.
- **Lo que cambió fuera de la cámara:** la sala ahora está girada +13° (sus pasillos a lo largo del cable) en vez de −7°: ese giro estaba puesto para la cámara («para que entre en el sentido en que viene girando»), y con −7° entrar al pasillo exigía una S. `marcoSala` (tierra/mundo.ts) da su marco a la sala y a la ruta. La ola de la sala (`ola`) quedó atada a la ruta (`t.sala0`), y cae en el mismo compás que antes. Las demás pistas de contenido quedaron idénticas (se comprobó compás por compás).
- **Revisado:** `tsc`, `guardias` (y toda la obra), `destellos` y `direccion --imagen` en 52–120: sin avisos salvo el de 55,2 (arriba) y el falso positivo conocido de 117,55. Hojas: `tierra-despues-1..3.jpg` (66–117,4).
- **Pendiente, si Diego lo nota:** ~1 compás oscuro al salir de la sala (85–85,5: la ciudad no se dibuja bajo 3,5 m, por regla del contenido); «Doscientos años de luces» pasa por zonas de pocas luces mientras los años retroceden (89,5–91,5 se ve tenue); la cara de día en 98–100 es el borde con su luz, no «enorme» (para verla enorme habría que ir al Atlántico y volver, y eso es un vaivén).
- **Entrega:** por un mundo (la Tierra con su anillo), como antes: la última toma es la misma.

### Dos cosas del motor para preguntarle a Diego (no se tocaron)

- **`ruta.ts`, antes de partir:** con `parte`, el reloj de una ruta corre a velocidad normal antes de su compás de partida y cae a cero al partir; como el ritmo se suaviza (~0,45 compases), la ruta ya se mueve un poco antes de partir. En Despierta eso dio un tirón: se evitó desde el acto, dejando la cámara del salto quieta hasta su partida (`t.sale`). Arreglarlo en `ruta.ts` (reloj quieto antes de `desde`) puede cambiar levemente el arranque del sistema solar y de Despierta.
- **`ruta.ts`, `escala`:** la distancia a cada mundo tiene un piso de 1e-4 (en la Tierra, ~640 m), así que en la sala la «escala» que leen las guardias marca ~100 m en vez de 1,6 m. No cambia la imagen; solo la traza de `direccion`.

### Sistema solar (117,5–165,7) · momentos 22–25 · **hecho (piloto)**

- **El viaje:** de la Tierra al mapa; desde el mapa se zambulle hacia la Tierra, la rodea por el lado del atardecer con la Luna adelante; baja al riel de la Luna y sale disparado hacia Marte; una vuelta a Marte por detrás, muy cerca (el Sol se esconde y sale por el borde; los espejos); cruza a Venus y lo rodea por el lado de noche en el otro sentido, pegado a él, hasta que el Sol sale junto al parasol (regla 11); sigue hacia Mercurio.
- **Entrega:** el vuelo sigue en Mercurio (la misma imagen).
- **Pendiente menor:** en 138–140 y 163–165 el destino es todavía un punto chico; si Diego lo nota, se acorta un poco más el cruce.

### Mercurio (165,7–197,1) · momentos 26–29 · **hecho hasta el enjambre**

- **Antes:** recibía bien el vuelo, pero después usaba la cámara vieja: cabeceo de 44° y zigzag de 48° en 170–171, cabeceo de 41° en 179; lente 48→52→45→54; en el riel el suelo quedaba de lado (una «V» de luz), y en 174–178 la imagen se quedaba quieta (el Sol chico a la izquierda, el brillo del río a la derecha). Hojas: `docs/camara-nueva/mercurio-antes-1.jpg` (165,7–180,2) y `mercurio-antes-2.jpg` (el enjambre, 180,7–196,7).
- **El viaje (hecho, 11 nov):** una ruta ([camara.ts](chasis/actos/mercurio/camara.ts), `travesia()`), lente 48 todo el tramo:
  - toma el vuelo del sistema solar 2 compases antes del corte (sus puntos salen de la ruta del sistema, `llega.ruta.lugar`) y lo va soltando como antes (0,4–3,4);
  - Mercurio a media luz crece sin parar; entra por su costado y lo **rodea una vez, en el sentido del riel**, mientras baja (`enMerc`: los ángulos son los del riel); se inclina en la vuelta y su suelo pasa a ser «abajo» (`sM`: el riel va por el ecuador, así que el horizonte gira 90° al aterrizar, en 2,3 compases);
  - por el riel con el horizonte derecho (`acelera`), lo dispara; al salir del riel el horizonte vuelve despacio (3,3 compases) y el Sol entra;
  - baja por dentro del río de roca y la mirada va girando sin pausa hacia el Sol, que crece hasta llenar el cuadro;
  - entra al enjambre **por el mismo camino que la órbita**: sus últimos puntos son la posición de la cámara de la órbita (`orbita(P_ORB + …)`, con `P_ORB` = pared + 4), y se mezcla con ella una sola vez en 180,3–182,8.
- **La mirada:** Mercurio mientras llega; cuando el camino empieza a rodearlo, adelante (al borde y al riel). Mirar su centro mientras se lo rodea hacía girar la mirada 33° y volver (cabeceo).
- **La órbita dentro del enjambre y la salida (180–197,1)** se rehicieron en la sesión del Sol (abajo). Si esa sesión cambia la órbita, la ruta de Mercurio la sigue sola (sus últimos puntos se leen de la órbita); revisar igual la mezcla de 180,3–182,8. Los tiempos de los momentos siguen saliendo del vuelo viejo (`vueloInterior`: `T_M0`, `T_RIO`); la cámara ya no lo usa.
- **Revisado:** `tsc`, `guardias`, `destellos` y `direccion --imagen` en 160–200 sin avisos; `guardias` y `direccion` de toda la obra sin avisos nuevos. Hojas: `mercurio-despues-1.jpg` (165,7–180,2) y `mercurio-despues-2.jpg` (la entrada al enjambre, 179,2–183,6).
- **Pendiente, si Diego lo nota:** 165,7–167,7 Mercurio todavía es chico (es la velocidad que trae el sistema solar en la costura). `primera.ts` tiene la opción `tele` que solo usaba Mercurio y ya no usa nadie: se puede quitar en una sesión de motor.
- **Entrega:** por un mundo (el Sol), como hoy.

### Sol (≈180–217,7) · la órbita en el enjambre (Mercurio) y momentos 30–32 · **hecho (11 nov, falta que Diego lo vea)**

- **Pedido de Diego (10 y 11 nov):** «una de las más potentes, una de las principales de la obra: ahí debes dar lo máximo». Antes el Sol quedaba escondido a la izquierda: la órbita en el enjambre giraba alrededor del punto donde iba la chispa (con el Sol a 50° del centro), y el acto del Sol se quedaba todo el tiempo **fuera** del enjambre, donde el Sol se ve apagado detrás de sus colectores.
- **La órbita dentro del enjambre** (Mercurio, `pared` + 3,6 … el final del acto; [mercurio/camara.ts](chasis/actos/mercurio/camara.ts), `ORBITA_ENJAMBRE`): ahora es una toma **alrededor del Sol mismo**, mirando su centro corrido a la izquierda (`mx` −22…−26): el Sol llena la izquierda del cuadro, su borde cerca del medio y los colectores cruzando su cara. Una vuelta en un solo sentido (el que traía el río), a ~3,1 radios (no dentro de la banda de colectores, donde la cara del Sol queda limpia), y después sale por la pared mientras se cierra. El último cuadro es exactamente el primero del acto del Sol (`CAMARA_SOL[0]`). Giro 25–39°/compás, parejo.
- **El acto del Sol** ([sol/camara.ts](chasis/actos/sol/camara.ts), `CAMARA_SOL`, escrita con `escribirCamara`: filas con `pitch` y `yaw` de la toma): desde lejos **entra** al enjambre; adentro la mirada sube del centro del Sol a su horizonte (el Sol es el suelo) y vuela bajo hacia la **columna del chorro del polo**; rodea el polo al costado de la columna (desde arriba, cerca de su base, se quema en blanco), sube y sale cruzando la pared **antes** de que se encienda el espejo, para que aparezca como cúpula detrás del Sol entero; se aleja mientras el Sol se mueve con su hilo; y termina en el último cuadro de siempre (la costura con la Vela no cambió). El norte siempre arriba (`yaw` 90: girar el rumbo con la mirada a medio camino entre el centro y el horizonte inclinaba la imagen 30°). Giro máximo 23°/compás.
- **Fuera de la cámara:** el río de roca se oculta detrás del mundo que se ve más grande (antes solo detrás de Mercurio: su extremo dibujaba una línea sobre la cara del Sol).
- **Revisado:** `tsc`, `guardias` (toda la obra), `ida-vuelta`, `destellos` y `direccion --imagen` en 160–225. Queda un aviso: cabeceo de 54° en 202,3, que es la mirada subiendo del centro del Sol a su horizonte al nivelarse sobre él (como en la Tierra); propuesto, no agregado a los aceptados. Hojas: `sol-antes-1..2.jpg`, `sol-despues-1..2.jpg`, cuadros grandes `sol-cerca-1..3.jpg`.
- **Pendiente, si Diego lo nota:** 205,8–206,4 cruza la pared con los colectores oscuros delante del espejo (un compás cargado); 201,4–204,9 es un acercamiento lento a la columna, casi igual cuadro a cuadro (es el momento «Alargar la vida del Sol»).

### Vela (217,7–268,3) · momentos 33–37 · **hecho (11 nov, falta que Diego lo vea)**

- **Pedido de Diego (11 nov):** «en general la vela funciona», pero «da muchas vueltas»; que quede bien, sin rehacerla. Daba dos vueltas y media (media al llegar, una entera alrededor de la vela, y casi otra entre el mapa y la nave, cruzando su proa).
- **Hecho:** sigue siendo una toma escrita ([vela/camara.ts](chasis/actos/vela/camara.ts), ahora con lo que mira en cada fila), sin `ruta`. Gira en un solo sentido todo el acto y **da una sola vuelta**:
  - 0–5: desde el cuadro del Sol pasa junto al Sol y llega directo a **detrás de la vela**, junto al láser (el láser se enciende antes, en 0,6–1,6, para que sea la línea que se sigue). El lente va una vez de 34 a 48.
  - 5–12: detrás de la vela, acercándose, mientras toma velocidad (el lente abre a 64: el efecto).
  - 12–23: la vuelta alrededor de la vela (mirar a casa, y de nuevo adelante con Alfa Centauri). Es la misma de antes **en espejo** (az → −az, mx → −mx), para que termine del lado desde donde se ve la nave.
  - 23–31,6: el mapa, del otro lado que el primer cuadro del acto (el Sol a la izquierda, Alfa Centauri a la derecha): ya no lo marca `repetido`.
  - 31,6–50,6: baja del mapa **directo a la nave** que llega (su proa, de tres cuartos), la recorre por el costado de proa a popa, de cerca (ruedas, radiadores, motor), y se aleja una vez al último cuadro, que es el mismo de antes (la costura con la galaxia no cambió). Antes iba popa → proa → popa y cruzaba la proa.
- **Revisado:** `tsc`, `guardias` (toda la obra), `destellos`, `ida-vuelta`, `direccion --imagen`: de 5 avisos queda 1 (cabeceo de 15° en 3 compases en 227,2: la deriva lenta detrás de la vela; no se ve como un cabeceo). Hojas: `vela-antes-1..2.jpg`, `vela-despues-1..2.jpg`.
- **Pendiente, si Diego lo nota:** 243–244 casi vacío al salir al mapa y la nave como un punto en 250,5–252 (los dos ya estaban).

Lo que decía esta sección antes (el plan original, más ambicioso; no se hizo así porque Diego pidió no rehacerla):

- **Hoy:** el lente hace 34→60→46→65→50→34→40; cabeceo de 55° y zigzag de 61° en 221–222; en 247 vuelve al mismo plano general del principio (repetido).
- **El viaje:** entra al haz y viaja en él hasta la vela; detrás de la vela a un quinto de la luz (aquí el lente abre **una vez**, es el efecto, y vuelve a 48° una vez); el eco lento; Alfa Centauri y la vela que se abre. La nave-mundo **llega a donde estamos**: no se sale al plano general para ir a buscarla. Se recorren sus ruedas, la pausa entre sus luces, y recién entonces el único alejamiento: la nave es un punto en la galaxia.
- **Entrega:** por un mundo (la galaxia).

### Galaxia (268,3–343,5) · momentos 38–44 · **hecho**

- **Antes:** entre cada encuentro la cámara salía y volvía a entrar (escala −2,8 → +0,4 → −2,4 → +0,3 → −2,8); cabeceos de hasta 79°; el plano general de 334 repetía el de 296. Hojas: `docs/camara-nueva/galaxia-antes-1..3.jpg`.
- **El viaje (hecho):** la burbuja y Tipo III quedan como estaban (el plano compuesto, hasta 294,7: `TOMA_GALAXIA` en [camara.ts](chasis/actos/galaxia/camara.ts)). Desde ahí, **un solo vuelo** (`travesia()`), mezclado una vez en 2,8 compases:
  - se zambulle desde la galaxia vista desde arriba hasta el lado de noche del mundo vivo, con su estrella justo detrás: un disco oscuro con su aire que crece sin parar; pasa por encima y la estrella sale por el borde (el amanecer), entre la red de sondas;
  - sigue, nivelado, hacia el cúmulo, lo atraviesa mientras la llamada lo barre y sus estrellas se apagan alrededor;
  - entra por la cáscara rota del enjambre muerto, pasa junto a la estrella roja entre los restos y sale;
  - sigue hacia afuera: las estrellas del disco se ralean y se acaban; negro, y una sola estrella adelante. Nunca mira atrás a la galaxia.
  - Lente 40 → 44 una vez (44 es el del primer cuadro del acto de la estrella).
- **Los encuentros se movieron** ([mundo.ts](chasis/actos/galaxia/mundo.ts)): ahora están uno detrás de otro en un mismo camino que cruza el disco (`CALLAN`, `FILTRO` y `UNA` a partir de `ZOO`), para que el cruce sea uno solo. Lo que se enciende y se apaga (`zoo`, `callan`, `llama`, `filtro`, `una`) va atado a los tiempos de la ruta (`T.zooA`…), no a los momentos.
- **La costura con la estrella:** el acto de la estrella empieza mirando la estrella desde az 82,59°, el 4° y a 0,0021 unidades. La galaxia termina exactamente ahí (`DESDE_UNA`, `D_FIN`), y la guía llega al punto que ese acto espera (`GUIA_FIN`). La vuelta alrededor de la estrella que eso exige (~90°) se reparte **pareja en el tiempo** a lo largo de toda la salida, como un plano en arco (332–340,5, máx. ~18°/compás), con la estrella siempre en el centro: la ruta se arma dos veces, la primera para medir cuándo pasa por cada distancia. Dos intentos que **no** sirvieron: hacerla pegada a la estrella (2 compases, 45°/compás: Diego vio temblores en 336–340) y repartirla por distancia (se amontonaba donde el camino va más rápido). Además: la salida del Filtro es breve (`salF`), porque cerca del enjambre no se puede rodear una estrella que está a 13 unidades; el arco entra y sale con curva suave (si empieza de golpe, el camino se quiebra y la mirada da saltitos cada 0,15 compás, el paso con que se promedia); y las estrellas sueltas se apagan a menos de 5 unidades de ella. El zigzag de 333,4 que marca `direccion` es esa espiral (el rumbo se abre y vuelve mientras la mirada sigue en la estrella). Si se mueve `UNA` o se cambia ese primer cuadro, hay que cambiar los dos lados.
- **Lo que se aprendió (para Apertura, Vela y Cosmos, que también cruzan escalas):**
  - Con `decadas: true` la rapidez va en proporción a la distancia al mundo más cercano: cada década de acercamiento dura lo mismo. Los puntos se ponen en pasos geométricos (×3) de distancia hacia cada mundo y al salir de él.
  - `tope` limita esa rapidez lejos de todo (aquí 10 unidades): sin él, la bajada desde la galaxia entera pasaba en un instante y después se arrastraba.
  - Un mundo que queda justo debajo o justo detrás hacía girar la mirada de un cuadro a otro (no sabía si girar por la izquierda o por la derecha). `ruta.ts` ahora gira directo hacia él en esos casos; si alguna vez la mirada tiembla, mirar eso primero (`guardias` lo marca como «giro muy rápido» con valores de cientos o miles).
  - Pasando por encima de un mundo, la pista de mirada baja menos que en una pasada de lado (0,72 → 0,5 en vez de 0,85 → 0,6): si no, mira en vertical y el borde con el amanecer queda fuera del cuadro.
  - Para medir la ruta con precisión sin hojas, se puede importar el módulo en la página: `node tools/chasis.mjs "(async()=>{const m=await import('/chasis/actos/galaxia/camara.ts'); ...})()"`.
- **Avisos que quedan** (`direccion.mjs`), propuestos a Diego como parte del momento, **no** agregados a los aceptados hasta que él diga: zigzag 27° en 302,5 y cabeceo 32° en 303,8 (la pasada por encima del mundo vivo), cabeceo 31° en 327,3 (la pasada junto a la estrella roja) y zigzag 46° en 333,4 (el arco final). Los de 270–274 son del paseo de la burbuja, que no se rehízo.
- **Pendiente, si Diego lo nota:** los últimos ~5 compases (338–343) son una estrella quieta en lo negro (es *el silencio*, pero se siente como una pausa); y la cáscara del enjambre se ve como un disco rojo plano en 325–326.
- **Entrega:** por un mundo (la estrella).

### Estrella (343,5–370,9) · momentos 45–48

- **Hoy:** un zigzag menor (349,5).
- **El viaje:** hacia adentro en línea: atraviesa las cáscaras una por una sin desviarse, se queda entre dos, y la pausa en la red. Solo redibujar el tramo de 348–351.
- **Entrega:** por semejanza.

### Cosmos (370,9–410,9) · momentos 49–53 · **el vuelo de Tipo IV hecho (389,9–402)**

- **Pedido de Diego (11 nov):** «desde el 391 hay mucho temblor de cámara al ver las galaxias». Eran claves copiadas cada 0,3 compases de la vieja persecución (`TOMA_COSMOS_MIRA`): el camino pasaba dos veces por las mismas galaxias (de las 6 «elegidas» solo 4 eran distintas), el horizonte rodaba hasta 140°/compás y había cuadros vacíos (394, 399,5).
- **Hecho:** una ruta ([cosmos/camara.ts](chasis/actos/cosmos/camara.ts), `travesia()`, `decadas`, lente 40): desde el plano del muro, pasa bajo la primera galaxia (la 10 de `candidatas`), **rodea una vez el cúmulo** de ocho galaxias de nuestro filamento por su lado lejano, mirándolo, y sale por el mismo sentido hasta el plano de la isla entera. Al salir la mirada **se queda en el cúmulo** mientras queda atrás (las galaxias se achican hasta ser parte de la isla) y solo lejos pasa al centro de la isla. Las dos galaxias de abajo (5 y 7) ya no se visitan: quedaban 0,25 más abajo y exigían picar casi en vertical.
- **Lo que se aprendió:** girar la mirada **a medias** hacia algo que queda casi detrás la hace temblar (no sabe por qué lado ir): la pista tiene que estar en 1 antes de que eso quede atrás. Un camino que dobla 130° dentro de 0,1 unidades da un tirón de alabeo aunque la mirada se promedie: se rodea por fuera.
- **Ojo:** las filas desde 31,2 tienen el azimut 360° menos (los mismos lugares) y lo que mira la cámara hasta el final del acto queda una pizca corrido del centro, como estaba: la costura con el Final calza con ese valor exacto.
- **Revisado:** `guardias` (giro máximo del tramo 135 → 85°/compás, parejo), `destellos`, `ida-vuelta`. `direccion` marca en el tramo: zigzag en 390,3 y 393,7 (es la vuelta al cúmulo: un mundo rodeado una vez) y un cabeceo de 15° en 389 que es de la medida (la cámara ahí está quieta). Propuestos, no agregados a los aceptados. Hojas: `cosmos-antes-2.jpg`, `cosmos-despues-2.jpg`.
- **«La prisa» (379,8–384,6), hecho el 11 nov:** al perder la galaxia, las claves copiadas daban un latigazo (la mirada giraba 165°/compás, paraba y volvía, por cuadros casi negros). Ahora la cámara suelta su montura y **cae derecho hacia atrás, por donde mira** (lo que el comentario del acto ya decía): en `camara()` de [cosmos/index.ts](chasis/actos/cosmos/index.ts) se pasa una vez (`PR0`–`PR1`) de la montura, que se va frenando, al plano donde queda en reposo. La galaxia perdida sigue en el cuadro como un punto rojo. Giro máximo 21°/compás. Hoja: `cosmos-antes-1.jpg`, `cosmos-despues-1.jpg`. Queda un aviso de cabeceo (24° en 380,3: el momento en que suelta).
- **Estrella y Final (medidos el 11 nov, no se tocaron):** los dos se mueven parejo (giros lentos y en campana; nada tiembla). Lo que marca `direccion` ahí es el lente del Final (40→31→58→45→52→40) y cabeceos que son de la medida. Diego pidió arreglar lo que se mueve mal, no rehacer lo que funciona.
- **Sigue por hacer, solo si Diego lo pide** (lo de abajo era el plan de rehacerlo entero):

- **Hoy:** en *La prisa* la cámara va 3,2 veces su distancia y vuelve (380,2); zigzag de 58° (389,8); cabeceos en 381,7 y 397,5.
- **El viaje:** sale disparado y **sigue siempre adelante**. En *La prisa* la cámara no retrocede: la galaxia de destino se aleja y enrojece sola mientras seguimos yendo. Las burbujas que chocan se ven al pasar. En Tipo IV, un vuelo largo entre las galaxias de la red. La isla se vacía alrededor.
- **Entrega:** por un mundo (el punto dorado).

### Final (410,9–449,1) · momentos 54–59

- **Hoy:** el lente hace 40→31→58→45→52; cabeceos en 422,9, 435,7 y 442,1 (69°).
- **El viaje:** rasante sobre el disco del agujero negro; se queda junto a la última mente (quieto de verdad); en lo negro, el punto blanco crece y se entra en él; la luz se junta en una red; se baja a un rincón; queda el punto, centrado. Un lente todo el acto. Los tres últimos momentos son un solo acercamiento lento, sin giros.
- **Entrega:** el último cuadro es el primero de Infinito: no se toca.

## Orden de trabajo propuesto

1. ~~**Mercurio**~~ (hecho hasta el enjambre; la órbita queda para la sesión del Sol).
2. ~~**Tierra**, con el final de **Despierta** (70–74)~~ (hecho).
3. ~~**Apertura**~~ (hecho; el momento 9 con la opción A).
4. ~~**Mente**~~ (hecho).
5. ~~**Galaxia**~~ (hecho por Fable).
6. **Vela**.
7. **Final**, **Cosmos**, **Estrella**; **Sol** solo se mira.

Tres revisiones de Diego, como en DIRECCION.md: después de 0–117,5, después de 117,5–268,3 y al final.
