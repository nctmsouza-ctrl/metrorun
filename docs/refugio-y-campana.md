# Refugio y campaña

El refugio, los rescates, la intro, las cinco misiones y las cacerías están **hechos y por jugar**. Falta la estación final, el viaje rápido y los jefes del Templo.

## Refugio PM-01
- Alijo común de la sala: con él se paga todo.
- Las zonas suben con piezas con nombre que alguien pide; solo el almacén y la mochila se pagan con materiales. Sin hacer: la **cuota de Rubén** para oxígeno y luz (Matías, 2026-12-19).
- Los sobrevivientes rescatados abren tiendas y piden misiones. Sin moneda: trueque por oficio.

| Sala | Nivel 1 | Nivel 2 | Nivel 3 |
|---|---|---|---|
| Taller (armas, chalecos y herramientas, una sola sala) | reparar | munición con chatarra y pólvora (prensa y generador) | mira, cargador, silenciador (torno y caja de miras) |
| Enfermería (también el filtro: ×1, ×0,95 y ×0,9 de gasto afuera) | curar | vendas y botiquines | revivir a un compañero con poca vida y curar la infección |

**Base por zonas (Matías, 2026-12-21), paso 1 hecho, por jugar:** se entra por la escalera del metro de la avenida, no por la escotilla. Un portón que se corre solo, el cierre de planchas y concertina y la compuerta del fondo la hacen zona protegida: ni Pesadillas ni jefes pasan (`js/mundo/cierre-pm01.js`; prueba `node tests/cierre.js`). Abajo, cinco zonas en nivel 1, con letrero, piso y luz propios (`js/mundo/metro-zonas.js`): esclusa, mando (Rubén), enfermería (Catalina), taller (Nacho) y habitaciones (sin nadie a cargo). Regla acordada: la misión del encargado sube cada nivel, y cada nivel cambia cómo se ve y qué hace. Orden: 2) niveles y la misión de Catalina entera; 3) misiones de los demás; 5) cuerpos propios. Descartado: aire y energía. Pospuesto: comedor.

**Niveles por misión, pasos 2 a 4 hechos, por jugar:** la misión de quien está a cargo sube la zona, que cambia cómo se ve y qué hace. Dos misiones por zona, para los niveles 2 y 3: Catalina (enfermería y habitaciones), Nacho (taller) y don Washington (tren). Se pide hablándole y se traen sus piezas (abajo). Hay una a la vez por sala; lo hecho a medias no se guarda, salvo las piezas ya instaladas. Datos en `js/config-piezas.js`, reglas en `js/juego/zonas.js`, pantalla en `zonas-vista.js`, lo que se agrega por nivel en `js/mundo/metro-niveles.js`. Pruebas: `node tests/zonas.js`, `node tests/red-zonas.js`.

**Misiones de zona, defensa** (2026-12-24, por jugar): las que salen al hacer ruido van a la persona que lo hizo y no la olvidan (`zonaLlama`; 25 s al tomar algo, `CONFIG.zonas.oyen`). `sale` dice por dónde nacen: tiene que ser un lugar con camino. Se acepta, se entrega y se comercia con quien camina aunque no esté en su puesto (`oficioR`). Quien te contesta en persona va antes que la radio (`radioContesta`).

**Lo que hacen las zonas nuevas** (`js/juego/zonas-uso.js`): en una litera se descansa y el filtro se gasta 10, 20 o 30 % más lento por 10, 15 o 20 min afuera; don Washington sale en el tren por un bidón de bencina y vuelve en 6, 5 o 4 min con suministros. Rosa, Elba y el huerto se sacaron (Matías, 2026-12-21). Don Washington abre su lista al terminar «Último turno». Catalina ve también el aire: por una venda limpia el cartucho más gastado del alijo (menos de 2 min) y lo devuelve con 2 min; el que se acaba queda vacío en la mochila. Cada nivel de la enfermería hace rendir más el filtro (`CONFIG.enfermeria.filtro`, `CONFIG.oficios.medica.limpia`). Jugando sin servidor la camilla no atiende, pero su nivel sube y el filtro rinde igual.

**Hecho (2026-12-19), por jugar:** se sale con 10 min de aire (nivel 1 fijo; los minutos de los tres niveles están en `CONFIG.aire.filtro`). PM-01 lo rellena en 8 s. Hay cuatro compresores en la calle (`CONFIG.aire.compresores`): +40 % cada uno, una vez por jugador y por salida. Al 25 % Rubén pide volver. Los 15 y 20 min de los niveles 2 y 3 no se usan: hoy el filtro rinde más con el nivel de la enfermería. Prueba: `node tests/aire.js`.

**Enfermería, hecha (2026-12-19), por jugar:** la camilla con biombo y cruz verde, al sur de la radio de Rubén. E atiende y Q fabrica. Su nivel es de la sala y sube con las piezas que pide Catalina. Nivel 1: cura hasta el 70 % de la vida; 2: cura toda y fabrica un botiquín y dos vendas con chatarra y un circuito del alijo; 3: cura la infección y trae de vuelta a un compañero caído con 20 % de vida, cada 5 min. Reglas en `js/juego/enfermeria.js`. Prueba: `node tests/infeccion.js`.

**Piezas con nombre (Matías, 2026-12-25), por jugar, en todas las zonas:** la mejora no pide montones de material, pide una o dos cosas concretas.

| Zona (quién la pide) | Nivel 2 | Nivel 3 |
|---|---|---|
| Taller (Nacho) | prensa* y generador | torno* y caja de miras |
| Enfermería (Catalina) | lámpara de pabellón* y esterilizador | caja de sueros* y refrigerador |
| Tren (don Washington) | palanca de cambio* y tambor de bencina | radio de largo alcance* y repetidora |
| Habitaciones (Catalina) | estufa* | purificador de aire* |

**Cada mejora se juega distinto** (2026-12-27, por jugar; `CONFIG.zonas.modos`, reglas en `js/juego/zonas-modos.js`, pantalla en `zonas-modos-vista.js`). Solo el generador sigue siendo aguantar a secas:
- **Caja de miras:** se corta manteniendo E. Solo llegan mientras suena; al soltar se les olvida.
- **Esterilizador:** la presión sube sola y hay que botarla antes de que reviente; al botarla se pierde algo de avance.
- **Refrigerador:** se corta la luz dos veces y hay que ir al tablero del pasillo a subirla.
- **Tambor de bencina:** se bombea manteniendo E; si nadie bombea, se devuelve.
- **Repetidora:** se gira la antena hasta que la estática se limpia; el viento la corre.
- **Caja de sueros:** afuera del frío dura 110 s; si llega fría, trae remedios de más. **Radio:** suena mientras se carga y las llama. **Purificador:** quien va a 7 m respira sin gastar filtro.

Atajos, no guardan: `taller-generador`, `taller-caja`, `enfermeria-presion`, `enfermeria-luz`, `tren-bomba`, `tren-antena`. De a dos: `tests/red-modos.js`.

Las que llevan * están en uno de tres lugares, sorteado por partida; los tres salen en el mapa con «?», y el papel que hay en uno equivocado dice cuál es (dos visitas como mucho). Las otras primero se defienden mientras se prueban. Se cargan con las dos manos: 16 a 38 kg, sin arma, sin correr, sin trepar y sonando al caminar; se sueltan con E o al caer y quedan ahí. Se instalan en su zona (`CONFIG.piezas.donde`), se ven puestas y con la última el nivel sube solo. Una partida que ya tenía el nivel trae sus piezas puestas. Lo instalado se guarda (`alijo.pz`, y el lugar sorteado en `alijo.pzl`). Datos en `js/config-piezas.js` (una pieza nueva es solo datos y un modelo), reglas en `js/juego/piezas.js`, pantalla en `piezas-vista.js`, modelos en `tools/blender/piezas.py`. Atajos, no guardan: `?solo&mision=` con `taller`, `taller-torno`, `enfermeria`, `enfermeria-frio`, `tren`, `tren-radio`, `habitaciones` y `habitaciones-aire`. Pruebas: `tests/zonas.js`, `tests/red-piezas.js` y `tests/red-zonas.js`. El almacén y la mochila siguen con materiales. Las frases van sin voz grabada.

**Taller y trueque, hechos (2026-12-19), por jugar:** el banco de trabajo es el taller; E lo abre al lado de la mochila y lo que se fabrica se paga con el alijo de la sala. Nivel 1: reparar desarmando otra arma del alijo (una igual la deja como nueva; un arma rota arregla la mitad, 75 % con Nacho; si no hay ninguna y la de fuego se rompió o ya avisó, queda a medias gratis: `taller.repara` y `taller.apuro`), chalecos, cuerpo a cuerpo y herramientas; 2: munición con chatarra y pólvora; 3: mira, cargador ampliado y silenciador. El trueque (sin dinero) es de los sobrevivientes, y todos llegan al rescatarlos: al principio en PM-01 solo está Rubén. Lalo, el armero, se sacó (Matías, 2026-12-21) y lo suyo lo cambia Nacho. Todo en `CONFIG.taller` y `CONFIG.oficios`.

**Rescates, hechos (2026-12-19), por jugar:** hablarle trae una oleada; después camina sobre las pisadas de su guía hasta el portón de PM-01 (E le pide esperar o seguir). No muere: con una Pesadilla encima se agacha. Es de toda la sala y se guarda con el alijo; lo que pase en la calle no se guarda.
- **Catalina**, médica, 46, haitiana. La enfermería rinde un nivel más. Desde el 2026-12-22 hay que seguirle el rastro (por jugar): receta en la farmacia de Chacabuco → credencial en los camarines del Teatro → papel en la escala trancada de City Point → INSUMOS, en su último piso. Cada tramo trae algo distinto (2026-12-24, `guardia` en config.js): en las comidas roba el Manoteo, en el piso quemado cae El De Arriba (se lee en pantalla cómo soltarse) y en el último grita la Sirena. Se sube por las comidas y, del quinto al último, por la losa caída. Cada pista sola basta y se puede llegar sin ninguna. El mapa muestra una zona amplia hasta que alguien la ve; si nadie avanza en 4 min, Rubén repite la última pista. Pesadillas en el camino, más juntas arriba. Pistas y zona se guardan. Reglas en `js/juego/rescates-rastro.js`; atajos `?mision=catalina`, `catalina-torre` y `catalina-piso` (no guardan).
- **Nacho** Painemal, mecánico, 24, mapuche de El Carmen: sala de máquinas del subterráneo del Mercado (2026-12-26, por jugar). Se les escapó a Los Topos y lo calla. Con él, un arma rota rinde más al reparar. El generador trae tres tandas de 5, 8 y 10 por las dos rampas; se distraen prendiendo las bombas y se encierran en la cámara de frío (`olas` y `maq` en su ficha de `CONFIG.rescates`, reglas en `js/juego/rescates-maquinas.js`).
- **De dónde salen las oleadas** de rescates y misiones (`js/juego/llegadas.js`): cada lugar trae en `sale` entradas a las que se llega caminando, a 16 m o más de camino y fuera de la vista; no se usa una que alguien mira o tiene cerca. `node tests/llegadas.js` revisa que todas lleguen, también las clases nuevas que se agreguen: la Sirena y el Balón no caben por puertas angostas.

**Los cinco encargos** (2026-12-27, por jugar): ya no se pagan con materiales del alijo; hay que ir, cada uno se juega distinto y se entrega hablándole a quien lo pidió. Catalina: los antibióticos (alguien se los llevó de la farmacia: se siguen las cajas que se le cayeron) y tres fichas de Urgencias (muebles por apellido; el equivocado se traba y chirría). Nacho: el bidón del tío (sin tapa: corriendo se derrama; lleno paga más), cuatro circuitos (los tableros van y vienen de corriente) y tres armas clavadas en criaturas. Lo que va a medias no se guarda. Todo en `js/config-encargos.js`; reglas en `js/juego/encargos.js`, pantalla en `encargos-vista.js`, modelos en `encargos-cosas.js`. Atajos, no guardan: `?solo&mision=encargo-antibioticos`, `-fichas`, `-bencina`, `-tableros`, `-armas`. Pruebas: `tests/encargos.js` y `tests/red-encargos.js`.

Rubén nombra al que falta a los 25 s de salir y Nacho sale en el mapa (M). Catalina, Nacho y don Washington tienen cuerpo propio, sin arma, con el filtro de los runners: telas reales y sin disfraz (`tools/blender/npc/refugio.py`; prueba `node tests/cuerpos-pm.js`). Se mueven por su zona según la hora, igual en todas las pantallas sin mandar nada por la red (`ronda` en CONFIG.oficios, `oficioRonda` en taller-vista.js), y hablan en persona: saludo, un dicho al hablarles, lo que ven en ti (herida, infección, filtro, arma gastada) y algo corto al pasar (`CONFIG.oficiosRonda`). Números en `CONFIG.rescates` y `CONFIG.oficios`; reglas en `js/juego/rescates.js`, pantalla en `rescates-vista.js`. Pruebas: `node tests/rescates.js`, `node tests/red-rescates.js`.

## Intro «El filtro» (hecha, por jugar)
Solo en una partida nueva del mapa real. Números en `CONFIG.intro`; reglas en `js/juego/intro.js`, los jefes en `intro-jefes.js`, lo que tiran en `intro-lanza.js`, las tomas en `intro-cine.js` y el resto de la pantalla en `intro-vista.js`.
1. **Cinemática (~87 s; 64 de escena):** despiertas en la explanada del Templo. Cinco runners salieron a buscarte: Elisa Catalán, que los lidera, Manuel Molina, Rubén Marín, Ariel Villanueva y Giuliano Donoso (nombres de Matías), cada uno con su cuerpo y su foto en la credencial (`CONFIG.gente.runners`). A Marín le dicen por el apellido, porque Rubén es el de la radio. Elisa te saca el filtro muerto, te pone el suyo, te clava la adrenalina (sin RCP: Matías la encontró falsa) y te entrega su radio, con su credencial colgando: al otro lado está Rubén Balacera. Los cuatro sostienen la línea (`INT_HACE`), cada jefe mata a uno (`CONFIG.intro.caen`) y Elisa se los lleva con una bengala; La Hora Punta la mata, tapada: no se ve el golpe, pero muere (Matías, 2026-12-25) y Rubén lo sabe desde ahí, así que nunca la llama ni habla de ella como viva. Mientras dura se ve el cuerpo entero, nunca los brazos de primera persona; al final la cámara se funde con la de juego (en primera persona, entra a tus ojos). Los brazos de `cinePosa` no cruzan el tronco: si la mano no alcanza el giro, cede la muñeca. El filtro y la radio que te da Elisa quedan puestos hasta elegir vocación (`introFiltros`).
   - Reloj: todo va por la hora de la escena (`INT.t`), no por segundos: `introHora` la frena donde lo dice `CONFIG.intro.reloj` (los runners llegando, la aguja, los golpes de cada muerte, el silencio, el título), igual en el servidor y en cada PC. El prólogo son horas negativas. `INT.lento` frena también animaciones, polvo y tormenta.
   - Prólogo, aguja congelada, luces del pecho y título: `intro-prologo.js`. Al mundo le falta color hasta que ella te calza el filtro (`introGris`); el rojo queda siempre. Las bengalas del suelo se consumen una con cada muerte; la única que no se apaga del todo es la de Elisa.
   - Todo va en vivo, sin video (Matías, 2026-12-23): tormenta de noche, contraluz, nubes, vitrales y charco de luz de cada runner en `intro-cielo.js` (`CONFIG.intro.cielo`; al correr se va despejando); la tierra que salta en `intro-tierra.js`; el barrido de cámara en `postproceso.js` (`CINE_FX.barre`, no actúa en los cortes).
   - Muertes: `intro-muertes.js`, cada una con su cuerpo, cámara y sonido. Matías las encontró «muy soft» (2026-12-23) y se alargaron 6,5 s. Manuel: el Ariete lo alza, él le dispara a la cara, lo azota dos veces contra el suelo, lo aprieta y lo lanza (acción `azota`, solo de la escena). Marín: el cable lo bota, lo arrastra, lo cuelga y lo electrocuta. Ariel: El Ahogado lo aplasta, se lo lleva arañando, lo levanta y lo revienta; queda el rastro. Giuliano: El Sudario lo alza, lo quiebra y se lo traga; quedan su arma y su luz. Los tiempos de cada golpe son las constantes de arriba del archivo; la sangre de la escena no brilla (`introSangreMate`). Los jefes usan sus propios agarres (`INT_MATA`, `intro-jefes.js`).
   - Tomas, cámara y luz de cada una: `INT_PLANO` en `intro-cine.js`; las 21 de las muertes, `INT_MUERTE_TOMAS` en `intro-muertes.js`. Bengalas, relámpagos, jeringa y radio: `intro-luz.js`; las luces se piden prestadas a `combate.js`, nunca se agregan.
   - Cuerpos: `intro-cuerpos.js`. Las posturas se dan en metros sobre "el escenario" (hacia la huida, al costado, alto) y manos, pies y rodillas llegan a ese punto; las cosas van pegadas a la mano (`cineLleva`), no al revés. Horas de cada gesto en `CT`. `cinePosa` va dos veces por cuadro: la segunda ya conoce su propio pecho.
   - Imagen: foco, destello de lente, arena fría y rojo de bengala (`CINE_FX` en `postproceso.js`). La linterna se apaga.
   - En red la escena sigue el reloj del servidor (`INT.corre`). E salta la escena; mantenida, salta todo. En coop se salta cuando lo piden todos.
2. **Huida:** 780 m hasta PM-01 con el filtro de Elisa (210 s; al trote son 125) y estamina sin límite; no hay bengalas ni recargas de aire. **Te guía el dron de Rubén** (Matías, 2026-12-24; `intro-dron.js`, `CONFIG.intro.dron`, modelo en `tools/blender/dron.py`): llega al final de la cinemática, vuela adelante y alumbra la ruta, vuelve por quien se para o se desvía, espera sobre el portón y baja hasta la compuerta. Es solo dibujo y sonido: cada jugador ve el suyo. Rubén ve por su cámara y habla por la radio de Elisa, con voz y texto (`INT_RADIO`): explica cada ataque, corrige (`introGuia`, `CONFIG.intro.guia`) y avisa de lo que ve (`dronVe`): un jefe pegado atrás, varios adelante, una caída. Cada 39 m se pasa un tramo, que no se ve: devuelve algo de vida. Los cinco jefes van repartidos (el Tendido y el Sudario, por las azoteas de 5 de Abril), persiguen sin meterse uno dentro de otro (cada uno con su tamaño, `r`) y atacan por turnos; al que se detiene o llega a la escotilla lo rodean y le pegan de cerca, y al que se devuelve hacia el Templo lo persiguen igual. Atacan, con marca: onda (saltar), grito alto (deslizarse), rayos, fila de agua con un hueco y puertas de tren. Salen grupos de Pesadillas al paso y otras saltan desde los techos. El que cae o se queda sin aire vuelve al último tramo; desde la tercera caída se puede saltar manteniendo E.
3. **Llegada:** dentro de PM-01 Rubén habla en persona, sin radio ni holograma (`rubenAqui`). Ya sabe lo que pasó, porque los oyó por la radio de Elisa y los vio con el dron: no pregunta por nadie ni se sorprende (Matías, 2026-12-25). Quedas como el único runner (en coop, ustedes) y dice que habrá que encontrar más. Sus credenciales quedan en un tablero de PM-01, con un gancho vacío. Las credenciales llevan una nota con lo que cada uno dejó a medias: se lee con E y queda tachada y con timbre al cumplirse (`INT_RUNNER`, `INT_LISTA`). Se llamaba Elías; cambió a Elisa porque su modelo es de mujer (Matías, 2026-12-22, «de momento»). Elisa no tiene familia esperándola: Matías la sacó por cliché (2026-12-21).

Coop: todos despiertan juntos (empieza cuando el anfitrión aprieta Jugar); quien entra después aparece en PM-01. Probar: `?intro` (no guarda nada); `?intro=no` la quita. Pruebas: `node tests/intro.js`, `node tests/intro-cine.js` (la escena cuadro a cuadro), `node tests/red-intro.js`.
Campaña de corrido: `node tests/campana.js [jugadores]` juega las reglas de las seis misiones y las cacerías en una sola partida, guardando y volviendo a abrir entre una y otra.

**Ganchos, sin hacer:** reclutar runners de a poco, porque no queda ninguno más.

## Misiones
1. Las primeras las asigna **Rubén por radio** y sirven de tutorial. Hecho, por jugar: primero pide a Catalina y, cuando ella llega, la torre médica; quien va directo a la torre no se devuelve. Al ganarla, manda a ver la enfermería con luz y después «Agua». La misión de La Hora Punta se sacó (Matías, 2026-12-21): ella queda solo como jefa que sale a la hora punta.
2. Después, un **tablero en el refugio**: elige el equipo. Hecho el 2026-12-21, por jugar: está en el mando de PM-01, dice cuál toca, en qué va cada una y qué falta para las demás; la elegida la sigue toda la sala y sale en el mapa (`js/juego/tablero.js`). Algunas las piden sobrevivientes.

### La primera hora (2026-12-22, por jugar)
- **Subir de nivel cuesta más en cada nivel** (`CONFIG.jugador.xpPeso`): 57 criaturas para llegar al nivel 10, 300 al 30 y 1.585 al 80. Jugando con el bot se encuentra a Catalina en nivel 5 y se termina su oleada en 6 (antes, 10).
- **La primera orden de Rubén** es buscar a Catalina (espera a que termine de preguntar por la cuadrilla y a que nadie hable: `updTablero`); lo de los filtros lo dice desde que ella está en la base.
- **Catalina** subió a City Point por vendas y encontró a **Hernán**, malherido: tiene la pierna quebrada y respira de un cilindro. Ella sola no lo puede bajar. En PM-01 atiende con linterna hasta que hay corriente.
- **Hernán** (2026-12-26, por jugar; reglas en `js/juego/hernan.js`, pantalla en `hernan-vista.js` y `rescates-escena.js`, números y textos en `CONFIG.rescates.quienes.medica.hernan` y `.adios`): al hablarle, Catalina pide cuidar la entrada, cuenta y le endereza la pierna. Él grita y **el grito trae la oleada**; dura al menos lo que ella tarda en amarrar las tablas (`ata`). Después muestra la aguja del cilindro, casi en cero, y la sala decide al lado de ella con E o Q:
  - **Llevarlo en brazos:** uno lo carga sin arma y sin correr (vale lo mismo que una pieza: `pzLleva`). Con E lo deja en el suelo para pelear, y otro lo puede tomar. Catalina va con él. El aire (`aire`, en segundos) corre desde que se decide, se ve en pantalla y se detiene en PM-01; ahí se acuesta en la segunda camilla y desde entonces se puede hablar con él. Si se acaba en el camino, muere (`tarde`).
  - **Dejarlo:** ella lo duerme, lo tapa y se despide (13 s). Se baja livianos y con sus insumos al alijo, y ella aguanta menos con una Pesadilla encima.
  - Su cuerpo pasa de ir en brazos (`herEnBrazos`) a estar tendido (`herTendido`): lo que `animarCuerpo` no repone se borra ahí, o la pierna gira y él queda atravesado. Las manos de quien lo carga (`herSujeta`) van a su espalda y a sus corvas, y se ponen cuando él ya está en su lugar. Prueba: `node tests/hernan.js`.
  - Catalina se acuerda: una vez por sesión, en la enfermería, habla de Elisa según lo que se decidió. Se guarda en `resc.medica.trato`; las partidas de antes no saben de Hernán.
  - La cámara se acerca si no hay nadie encima y se suelta apenas te mueves. Mientras dura, la radio ajena espera. Atajos: `?mision=catalina-piso`, `catalina-adios`, `catalina-carga` y `catalina-camilla`. Pruebas: `node tests/rescates.js` y `node tests/red-rescates.js`.
- **La vuelta con Catalina** (2026-12-24, por jugar): el grito atrajo a otras criaturas, que esperan en la bajada y en la calle (`rescates.quienes.medica.vuelta`; salen una sola vez y solo si ella viene). Catalina se agacha cuando están cerca; si queda lejos, la pantalla lo dice. Al llegar, El Tendido y El Sudario esperan a que todos entren con ella, o `rescates.jefesTras` segundos. Pruebas: `node tests/rescates.js`.
- **Radio cortada:** si un aviso urgente corta a alguien antes de que se alcance a leer, la frase se repite después (`js/juego/radio.js`; prueba en `tests/primera-salida.js`).
- **Las notas del rastro** se leen en la hoja: al usar E la cámara se acerca (`papel` en cada pista). El rastro de sangre va por `sangre`.
- **Torre médica:** muebles apilados y marcas de manos y hombros por dentro de los tres accesos (`js/mundo/maipu-pajaritos-marcas.js`). Nadie lo explica.
- **El ascensor de la torre médica** (2026-12-24, por jugar; `avzAscPaso` en `avanzadas.js`, `avanzadas-ascensor.js`, `CONFIG.avanzadas.ascensor`): a los 8 s de volver la corriente baja solo, un piso cada 3 s, lleno. Se tranca la puerta antes de que llegue (nadie sale, pero de ahí en adelante se trepa por el hueco) o se abre y salen (queda sirviendo y hay botín en la cabina). La primera vez que se saca cada batería de su lugar se levantan dos o tres en ese piso y, con la segunda, un Manoteo sube por la escala (`despierta`). Mientras vuelve la corriente la horda llega más seguido y los accesos ceden antes (`arranqueOla`, `arranqueGolpe`), y con la luz ya puesta sigue entrando hasta que cae el Ariete. Al ganar, la sala del generador queda iluminada (`luzGana`), salvo que la luz se vaya a la avenida.
- **El tablero** muestra lo que se puede hacer y una sola de las que faltan (`tableroMuestra`).
- **Voto de la luz:** al ganarla, la sala vota una vez en el tablero de la torre, E torre (con luz, aire limpio y recarga del filtro) o Q avenida Pajaritos (focos de noche y 40 % de las Pesadillas cerca; la torre queda a media luz). Mayoría; en empate o a los 90 s decide el anfitrión. Se guarda. Las partidas con la torre ya ganada también votan.
- **Las cortinas de la torre** (2026-12-27, por jugar; reglas en `js/juego/torre-cortina.js`, pantalla en `torre-cortina-vista.js`, `CONFIG.avanzadas.cortina`): cada una de las tres entradas se cierra bajando su cortina metálica con las letras. Baja a tirones con cada letra y vuelve a subir si se suelta. Se toma del tirador, se le cuelga el peso, se pasan las manos a la barra y se empuja hasta el suelo. La mitad de arriba es calada: se ve y se dispara a través. Cerrada choca para todos y se levanta con E desde cualquier lado. Cada golpe es una criatura que carga contra ella (solo dibujo): sin criaturas no suena nada. La torre se gana con la corriente dada y El Ariete echado; ya no hay cortina que afirmar ni barricadas (Matías las rechazó). En la esquina queda su **radio rota**, para quien quiera escucharla. `?mision=cortina` parte frente a la esquina con lo demás listo. Pruebas: `node tests/avanzadas.js`, `node tests/avanzadas-vista.js`, `node tests/red-misiones.js`.
- **Enfermería:** se enciende la primera vez que alguien vuelve a PM-01 con la torre ganada, y queda así.

Números en `CONFIG.avanzadas.luz`; reglas en `js/juego/avanzadas.js`, pantalla en `js/juego/luz-vista.js`. Probar directo, solo: `?mision=voto` (parte en el tablero con la torre ganada; no toca la partida guardada). Pruebas: `node tests/primera-hora.js`, `node tests/red-primera-hora.js`.

**Orden de la campaña (Matías, 2026-12-25):** Corriente, Agua, La línea, El filtro prestado, Último turno, La señal. Nadie habla del tren ni de irse antes de «Último turno». Guion aprobado: https://claude.ai/artifact/3J7xhZxpTRtxHg9qbD2ytL

### «Último turno» (rehecha 2026-12-25, por jugar)
Es la **quinta**: se abre al cerrar «El filtro prestado». Todo lo nuevo está solo escrito, sin voz.
- **Antes del túnel** (`conductor-boca.js`, `conductor-boca-vista.js`, `CONFIG.boca`; se guarda en `bo`): el aire de PM-01 entra por la boca sur del metro, en la plaza, y La Hora Punta la tapa. La misión pone la hora. Un timbre de cierre de puertas junto a la entrada le abre el pecho 5,5 s, cada 26 s: uno toca y los demás le dan a las luces. No muere: al 8 % vuelve a la entrada y la sujeta con las dos manos; el mismo timbre le dice que ya puede soltar. Vuelve el aire, hay silencio (tampoco entra la radio) y recién ahí se oyen los golpes en los rieles. Antes de la misión solo se la ve de lejos; después sigue saliendo a las horas punta.
- **Don Washington cuenta** mientras camina (`BTV_CUENTA`): es rehén de Los Topos, que vienen de San Pablo y lo tenían para echar a andar el tren. Antes tenían a Nacho, que se les arrancó.
- **Quién era cada jefe** lo cuenta Rubén al terminar su misión (`bo_fin`, `li_fin`, `el_lista`, `bt_sujeta`). La historia completa: https://claude.ai/artifact/Bt4t8uM2kcgKceudB3gKpp
- **La verdad** (`ver`): con la vía libre y la zapata puesta, el tren no se prueba hasta escuchar a Rubén. Confiesa que sabía que era tarde para Kim, que quería darle un descanso y que mintió sobre el riesgo. Abre el casillero de ella: adentro están los papeles en que ella le pedía salir, cada uno con su NO, y el último sin contestar. Queda abierto. Él no sabe que está viva: no decirlo.

Atajos: `?mision=turno-aire`, `turno-porton`, `turno-verdad`. Prueba en red: `tests/red-boca.js`.

**El túnel.** Se entra por el final del andén poniente de PM-01 o caminando por la vía hacia esa boca (`conBoca`). Números en `CONFIG.conductor`; reglas en `js/juego/conductor.js`, pantalla en `conductor-vista.js`, túnel en `js/mundo/tunel-l5.js` (lejos del mapa, a ras de suelo: en la escena del refugio no puede haber enemigos).
1. **Túnel y sitio:** 150 m hasta el tren varado, cercado por Los Topos (6); con la mitad abajo llegan Pesadillas. Después se abre la cabina.
2. **Escolta:** don Washington camina a PM-01 si hay alguien cerca. Si cae, se levanta con E; si muere, se repite desde la cabina.
3. **En el refugio pide:** despejar el derrumbe pegado al andén (uno solo; mantener E, llama una ola; jugando solo ayuda una cuadrilla del refugio) y después traer la zapata colectora del campamento de Los Topos (7), al fondo.
   - **La pelea por el andén** (`anden.js`, `anden-vista.js`, `CONFIG.conductor.pelea`; 2026-12-26, por jugar): al 60 % se abre un hueco y se ven Los Topos (6, más uno por compañero) esperando. Cuando cae entran a tomarse PM-01 detrás de un carro blindado. Con el **cambio de vía** (E, 7 s, antes de que pase) el carro se va a la otra vía y se vuelca; si llega al andén, se bajan 3 más. Con 2 en pie se rinden: si los dejan ir, la zapata sale después a mitad de precio; si les disparan, cuesta lo de siempre. Si todos dejan el túnel 40 s, vuelve a empezar. Hasta terminarla, el campamento está vacío. Se pelea en la punta del andén que se mete en el túnel, porque en la escena del refugio no puede haber enemigos.
4. **Cierre:** prueba el tren y queda en PM-01. Se guarda `conductor.fase = 7`, que es lo que mirará el viaje rápido.

**Los Topos (2026-12-22, por jugar):** la zapata es la luz de su campamento. Antes de decidir no atacan hasta que alguien pasa la entrada. Ahí la sala vota: E cambiarla (`CONFIG.conductor.trato.pide`, sale del alijo; el túnel queda con luz y no atacan) o Q quitársela (campamento y túnel a oscuras, y hostiles al volver). Tomarla a escondidas o dispararles cuenta como quitársela; dispararles después rompe el trato. Se guarda con la partida (`conductor.trato`); las partidas que ya tenían la zapata no deciden. Es solo de esta misión, no una alianza. La pista del runner con bengalas la dice un Topo si hay trato, y está dibujada en el muro. Al terminar, el tren queda prendido en el andén, y el tablero y Rubén apuntan a «La señal». Reglas en `js/juego/topos.js`, pantalla en `topos-vista.js`. Al llegar, el tren frena antes del muro y tiene choque.

Probar directo: `?mision=conductor` (boca del túnel), `conductor-refugio` (con él ya a salvo), `conductor-anden` (con el derrumbe recién sacado), `conductor-tren` (en el andén, todo listo para probar el tren y verlo llegar), `conductor-topos` (cerca del campamento, con lo del trato en el alijo), `conductor-quita` y `conductor-cambio` (el túnel después de cada decisión); no tocan la partida guardada. Pruebas: `node tests/conductor.js`, `node tests/red-conductor.js`.

### «Agua», la Cámara de Bombeo (rehecha de nuevo 2026-12-26, por jugar)

Es la **segunda** misión: se abre al ganar la torre. Antes de ir, la llave de la enfermería está seca y hay una fila de baldes hasta el pozo (`agua-vista.js`). El agua se va por el desagüe del muro sur, y El Ahogado está metido ahí de espaldas: él es el tapón. **Nadie queda nunca bajo el agua** (`estanqueNada`, regla de Matías): donde se pisa llega a la cintura, y en lo hondo la corriente lo lleva a uno a una escalera en unos segundos, golpeado.
1. **Silencio:** con la bomba armada, él oye: correr, disparar o pegarle lo despierta (`oye`). Si despierta antes de la palanca, la cámara se vacía más lento (`bomba`).
2. **La pelea (fase 2, `estanque-camara.js` y `jefe-ahogado-camara.js`):** con el agua alta nada por abajo (se ve la sombra), se cuelga del borde, salta por encima de la sala central y manda olas. Suelto, el agua se va: al secarse queda tirado, con la cara abierta, y se arrastra a tapar de nuevo. Sostener un volante la vacía más rápido. Pierde como mucho 21 % de la vida por vuelta (`aguanta`).
3. **Escapa herido:** al 40 % (`rinde`) el agua se lo lleva. Se agarra del pilar, se le suelta la tapa y se oye el silbido con que don Mario llamaba a su perro.
4. **El desagüe (fase 4):** su tapa es más ancha que la boca. Botonera (sala central) para traer la grúa, enganchar en el pilar, llevarla al muro, calmar la corriente con un volante y sostenerla abajo hasta que la presión la pega. El agua que queda es el tiempo; si se vacía, la bomba ceba de nuevo. Uno solo alcanza; en grupo es más rápido.

Después la radio de él queda en el pilar, PM-01 tiene agua y Catalina limpia cartuchos con 240 s. No hay voto: se guarda siempre `destino` `grieta`; `cierra` queda solo en partidas viejas.

En la base la llave corre, Catalina se lava las manos y se oye un motor lejos. Números en `CONFIG.estanque`; reglas en los archivos de arriba y `estanque.js`; lo que se ve, en `estanque-camara-vista.js`.

**Dónde quedó el pozo:** en el Maipú real va en la explanada de La Colonia (x 36–80, z 190–214), porque donde estaba lo tapaban la vereda y las casas. Para moverlo basta `CONFIG.estanque.real` (hoyo, y zona y tapas del Ahogado durante la misión); el cambio va solo en el commit d214070. `node tests/estanque.js` comprueba que se baja y se sube.

Atajos, no guardan: `?mision=bombeo`, `bombeo-palanca`, `bombeo-pelea`, `bombeo-desague`, `bombeo-tunel` (el túnel ya seco) y `bombeo-cierra` (una partida vieja).

### «La línea», El Tendido (nueva, 2026-12-25, por jugar)

Es la **tercera**: se abre con «Agua» hecha y pide a Nacho en la base. La misión pone la noche y la hora; al terminar, el reloj sigue. Uno corta y otro une arriba; a solas corta Nacho.
1. **El interruptor:** quien corta mantiene E. El foco rojo de los empalmes dice que el cable está vivo: unir así da la corriente. Se sube por la escala de la fachada de enfrente y se unen dos empalmes; el tercero es el tramo roto, después de la pelea.
2. **La pelea:** El Tendido viene por los techos. En los techos se queda, salvo que baje por quien corta.
3. **El hueco:** no muere. Vuelve a sostener las dos puntas del cable. Con la línea cortada se le saca cada una y se amarra a su poste (7 s, en cualquier orden, o entre dos a la vez), y al medio se empalman con las manos (10 s). Si se suelta, se pierde solo lo que iba a medias. Queda el nudo, y él se suelta porque ya no hace falta. Rubén dice «Aguanta un poco más». Al lado está su radio; abajo, Nacho confirma que esa voz es la de Rubén.
4. **La decisión:** **E dar la corriente** con él en la línea (en el taller, un arma rota arregla más; sigue rondando y se abre su cacería) o **Q bajarlo** (deja cobre; a los pocos segundos se levanta y se va). Con cualquiera, Maipú entero se enciende once segundos.

En la base queda legible el horario de trenes, con una hora encerrada a mano: nadie lo comenta. Números en `LIN_` (`linea.js`, las reglas); se ve en `linea-vista.js` y `linea-piezas.js`; las luces de la ciudad, `linMaipu`. Se guarda en `linea`. Sus frases están solo escritas, sin voz. Atajos, no guardan: `?mision=linea`, `linea-techo`, `linea-pelea`, `linea-aguanta`, `linea-radio`, `linea-luz`. Pruebas: `tests/linea.js` y `tests/red-linea.js`.

**Kim (Matías, 2026-12-25):** la hija de Rubén, runner contra su voluntad; salió a una misión y no volvió, y no se sabe qué le pasó hasta el final de «Señal». Él inventó misiones para que sus runners recorrieran la zona, y murieron. Lo que te pide a ti es real y sirve por sí solo («no quiero que te mande a misiones basura»). Su casillero está detrás de Rubén desde el principio (`kim-vista.js`).

### «El filtro prestado», El Sudario y Elisa (por jugar)

Es la **cuarta** (rehecha 2026-12-25): se abre al terminar «La línea», y la misión pone la noche.
1. **El portón:** tres bengalas prendidas frente a PM-01 traen criaturas. Se pisan con E y dejan de llegar. Rubén pide seguir las otras y mirar bien alrededor.
2. **La plaza de El Sudario:** a 5,5 m de una bengala encendida no hay niebla ni agarra, y cerca de ellas se le ve el cuerpo y le duele más del doble. Él las apaga al pasar; cualquiera las prende con E. Antes de esta misión se lo ve solo de lejos, y su cacería se abre después.
3. **La lista:** no muere. Al 8 % se queda quieto leyendo un papel, y se le recibe. Es de Rubén: dónde buscar, qué decirles a los suyos y «no» en cada lugar, menos el Templo. Que buscaba a Kim no se dice todavía.
4. **Elisa,** abajo del Mercado: las Pesadillas ven poco y van donde hay ruido; caminar (Z) no se oye. **No se mantiene nada:** basta acercarse de a poco (`FIL_.calma`); de golpe se echa atrás, y al final estira la mano a tu máscara. En grupo llegan dos tandas. Tres tiros cerca, o herirla, y se defiende; si muere así, cuenta como detenerla.
5. **Su radio** guarda la orden: el rescate del Templo, y «si es una cabra, me avisas a mí primero». La sala vota: **E dejarla ir** (algunas noches se ve lejos una bengala) o **Q detenerla**. Rubén pregunta, se le contesta con E (Q cambia la respuesta), guarda la llave y cambia de tema.

Lo de antes de bajar está en `filtro-plaza.js` (`CONFIG.filtroPlaza`) y `filtro-plaza-vista.js`, y se guarda en `pl`. Atajos propios: `?mision=elisa-porton`, `elisa-plaza`, `elisa-lista`. Las frases nuevas están solo escritas.

Reglas en `filtro.js`, lo que se ve en `filtro-vista.js`, números en `CONFIG.filtro`. Se guarda `filtro: {fase, vista, destino, dijo, pl}`; la misión 5 puede leer `destino`. Su cuerpo es el de la intro, apagado y encorvado: el aspecto lo decide Matías. Atajos, no guardan: `?mision=elisa` (la rampa), `elisa-rastro`, `elisa-calma`, `elisa-voto`, `elisa-ruben`. Pruebas: `tests/filtro.js` y `tests/red-filtro.js`.

### «Señal», la última misión (rehecha 2026-12-26, por jugar)

Se abre al terminar «Último turno». Fases en `SEN_F` (`senal.js`):

1. **La Prometida** sale a buscarlos a la explanada; al 50 % se le nota el anillo. Al caer descansa y deja en el suelo el anillo de Millaray, siempre al alcance.
2. **Subir** por el cable naranjo de Ariel. El Portón duerme en el techo, afirmado detrás del mirador (`BES_ALTO`, `bestia-techo.js`); dormido no recibe daño y se le puede mirar.
3. **El Portón** despierta 5 s después de que alguien llega arriba. No camina: ataca las terrazas (zarpazo, asoma, abrazo, soplido, rezo). La sala es refugio de casi todo. Si todos bajan 25 s, se vuelve a echar con la vida que tenía.
4. **La antena:** se mantiene E 18 s y después Rubén pide aguantar más. **Nadie avisa que se puede soltar.** Termina en `fin`: `suelta` o `agota` (58 s, se quema); cambia lo que se dice, no el premio.
5. **Kim por la radio** (`senKim`), con la de Rubén apagada: se reporta, dice su nombre y se corta antes del lugar. **La estación no está decidida y no se nombra.** Antes de esta escena nada dice que está viva.
6. **La vuelta** es a pie y tranquila. La carrera anterior quedó guardada en `CONFIG.senal.vuelta.corre`.
7. **El andén y las credenciales**, como abajo.
8. **¿Se lo cuentas a Rubén?** (`senal-final.js`): E contárselo, Q no decir nada; en grupo se vota. `cuenta`: queda para siempre pegado a la radio, llamándola. `calla`: guarda las cosas de Kim y cierra su casillero. Se guarda en `dice`.

Caer no reinicia: se vuelve al punto de esa parte y la bestia recupera 4 % (`rehace`). Mientras dura la misión, los focos de la explanada no sueltan a nadie (`senCalla`). Vencidas, las dos no vuelven al Templo en esa partida.

En el andén la sala vota qué se sube al tren, **E los remedios** o **Q las herramientas**; no quita nada del alijo. Remedios: la enfermería cura 15 % más de la vida (tope 100 %), atenderse frena 120 s la infección que todavía no puede curar, fabrica 3 vendas en vez de 2 y trae al caído con 40 % de vida cada 200 s (antes 20 % cada 300 s). Herramientas: reparar cuesta la mitad, y se multiplica con lo de Nacho (de 8 a 4, con él de 4 a 2). Vale también para partidas que ya votaron (`senalDon`; `CONFIG.enfermeria.remedios`, `CONFIG.taller.reparaTren`). Cada uno cuelga su credencial en el gancho vacío; caben las 6 de una sala llena (`CONFIG.senal.credenciales`). El tren queda listo y **no parte**.

Reglas en `senal.js`, lo que se ve en `senal-vista.js`, números en `CONFIG.senal`. Atajos, no guardan: `?mision=senal`, `senal-techo`, `senal-antena`, `senal-vuelta`, `senal-vuelta-dura` (la carrera guardada), `senal-voto`, `senal-credencial`, `senal-cuenta`. Pruebas: `tests/senal.js` y `tests/red-senal.js`.

### Escapa en la misión, cae en la cacería (2026-12-26, por jugar)

Los cinco jefes caen una sola vez por partida (`A.caidos`, se guarda), y siempre en su cacería. En su misión, o si andan sueltos, al 6 % de vida se van heridos (`CAZ_.hiere`, `cazTope` y `seVaEnemigo`): pagan igual y sale «SE FUE, HERIDO». En `?jefe=` y en la intro mueren como cualquiera.

En la guarida, al quedar sin vida, parte su final (`caceria-final.js`, `CFN`; en pantalla, `caceria-final-vista.js`). Si los dejan solos, termina igual. Se puede hacer solo.
- **El Ariete:** nunca deja de ser enemigo. Embiste tres veces la puerta de un refugio, arrolla al que se cruce y las balas no lo paran. Adentro no queda nadie: se queda quieto, y ahí se le da el último golpe. Si nadie se lo da, embiste otra vez.
Los otros cuatro siguen peleando con sus ataques de siempre, las balas no les entran, y cada tanto repiten lo suyo. Ahí está el hueco. Al final quedan quietos y se les da el último golpe; si nadie se lo da en 14 s, vuelven a pelear.
- **El Ahogado:** para de pelear y le silba a su perro. Con **E** desde el plato se le imita: se engaña y va al plato, botando al que se cruce. A la tercera se queda buscándolo. El perro llega recién cuando cae.
- **El Tendido:** se agarra del tablero y cuenta; al tres electrifica el suelo (8,5 m). La palanca justo en el tres le devuelve la descarga. Tres veces.
- **El Sudario:** decirle un nombre (**E**, a menos de 10 m) mientras ataca le corta el ataque y suelta al que tenga envuelto. Son seis; el último es el suyo.
- **La Hora Punta** (`caceria-horapunta.js`): sale en la entrada del metro. Canta 8 s y arrastra a todos hacia ella; el que mantiene **E** en la guitarra no se mueve y se la corta en 3 s. Sin ritmo. Tres veces, y se queda sin gente. Mientras dura, la plaza no es zona segura (`cfhAhi`).

### Cacería del Ahogado (2026-12-22, por jugar)

Una a la vez y de toda la sala; terminada, no se repite. Se abre en el tablero al terminar la Cámara de Bombeo y no toca sola: hay que elegirla. Tres huellas alrededor de la oficina del agua, SMAPA, a unos 145 m de PM-01 (**E**), que cambian de lugar; cada una achica el círculo del mapa y el Rastro del perro lleva a la que sigue. Con la tercera sale el jefe; al 33 % de vida huye y deja agua hasta una de tres guaridas, y ahí muere. Si nadie queda cerca o todos vuelven a PM-01, se recupera y la cacería vuelve al tablero.

**Piezas**, en un solo bulto para todos: 2 gomas por cazador, y 1 válvula por cazador si le rompieron la bomba. Con el taller en nivel 2: **sellos de goma** (el arma se gasta la mitad) y **tela encerada** (el filtro dura 10 % más, y un trofeo en el cinturón que ven los demás). Van con el personaje (`arm.m` y `arm.t`).

Reglas y números en `caceria.js` (`CONFIG.caceria`), lo que se ve en `caceria-vista.js`. La cacería en curso no se guarda. Atajos, no guardan: `?mision=caceria`, `caceria-pelea`, `caceria-guarida`, `caceria-taller`. Pruebas: `tests/caceria.js` y `tests/red-caceria.js`.

### Cacerías de los demás jefes (2026-12-23, por jugar)

Mismas reglas, por datos en `CONFIG.caceria.jefes`. Se abren con la torre médica ganada; nunca hay dos jefes a la vez. Lo de cada uno (lugares, cuerpo, huida) en `caceria-jefes.js`, lo que se ve en `caceria-jefes-vista.js`. Atajos, no guardan: `?mision=caceria-<jefe>`, `-pelea`, `-guarida`, `-final`. Pruebas: `tests/caceria-jefes.js` y `tests/red-caceria-jefes.js`.

- **El Ariete**: Pajaritos, al poniente de la torre. Cornadas, rejas dobladas y pavimento roto. Escapa corriendo y se hunde. Piezas: placa de hueso y cuero de saco (si le rompen los dos). **Refuerzo de hueso** (cuerpo a cuerpo: empuja y aturde 40 % más) y **hombreras** (las embestidas de los jefes botan la mitad).
- **El Tendido** (de noche): entre la torre médica y la plaza. Cables cortados, manos quemadas en las fachadas y aisladores rotos. Escapa de techo en techo y se apaga; en la guarida no hay techos y pelea en la calle. Piezas: rollo de cobre y aislador (si le revientan los tres; en la cacería no los recupera). **Resorte de cobre** (recarga 20 % más rápido, también con la Canción de guerra) y **suela aislante** (el piso peligroso de los jefes, la mitad).
- **La Hora Punta**: por la avenida Pajaritos; se abre al terminar «Último turno». Zapatos, boletos y mochilas botadas. Si se traba, se hunde y sale cerca de ustedes. Piezas: repuestos y radio militar.
- **El Sudario** (de noche): por la plaza. Jirones de plástico, máscaras botadas y grasa. Escapa deshaciéndose en su niebla. Piezas: tira de plástico y máscara (si le quitan todas). **Culata forrada** (patea 30 % menos) y **velo** (las Pesadillas ven recién a 7 de cada 10 metros).

Los nocturnos solo se empiezan de noche; si amanece a medio camino no se van. Un trofeo por cada mejora de traje, repartidos en el cinturón (`cazSitio`).

## Ganas de volver (2026-12-24, por jugar)
Cada salida deja algo y da una razón para la siguiente. Números y textos en `js/config-volver.js` (`CONFIG.volver`).
- **Cierre de salida** (`js/juego/salida.js`): al volver, primero lo ganado, grande y cargado a la derecha (nivel, XP y botín con sus dibujos); a los `cierre.dato` segundos deja su lugar a un panel a la derecha con el dato de Rubén, que él mismo cuenta, la mejora más cercana y la racha. Dura 24 s en total y no tapa los votos.
- **Te esperan** (`js/juego/recibe-vista.js`, `CONFIG.volver.recibe`): al volver de una salida que cuenta, Catalina o Nacho, por turno, están en la compuerta junto a un farol, dicen algo de cómo llegaste (herido, racha, lo que traes) y a los 13 s se van caminando a su puesto. Cada pantalla ve su propia vuelta. Antes de Catalina solo está el farol.
- **Racha:** salidas seguidas en que se vuelve con algo (1 min y 40 XP o 2 kg). Cada una suma 8 % de XP al volver y mejor botín en los muebles; tope 3, y uno más por cada 3 pendientes cerrados (hasta 7). Al morir queda en la mochila perdida: quien la recupera, la recupera. Es de cada personaje (`prog.sal`). Al volver a salir, Rubén deja algo según la racha (`racha.compuerta`) en un baúl abierto al pie de la escalera (se cierra al tomarlo), con un palote a tiza en el muro por cada salida seguida; se toma con E, una vez por salida que contó (`js/juego/racha-vista.js`).
- **El dato de Rubén** (reglas `js/juego/dato.js`, pantalla `dato-vista.js`): con Catalina en la base, Rubén marca un mueble de verdad con un premio que se nombra al volver (revólver, escopeta, pieza de refuerzo, carabina, fusil, chaleco…); con racha 2 trae más. Un farol con un cartón lo señala en el suelo, delante, y lo suyo va junto en la repisa que más se ve, a contraluz. Uno a la vez para toda la sala; al tomarlo sale otro, más lejos y de otra clase (ocho, `CONFIG.volver.dato`). Algunos los cuidan. Va en `alijo.dat`. Atajo: `?solo&mision=racha`.
- **Lo que falta:** al recoger algo que sirve para la meta más cercana, la línea dice cuánto falta; el mapa grande marca hasta tres muebles sin revisar donde suele salir.
- **«Lo pendiente»** (datos `js/config-pendientes.js`, reglas `js/juego/pendientes.js` y `pendientes-modos.js`, pantalla `pendientes-vista.js` y `pendientes-modos-vista.js`, modelos `pendientes-cosas.js`): desde que Catalina está en la base, doce historias en orden de gente que murió con algo a medias. Se toma lo que dejó y se lleva a su lugar, donde queda puesto; al cerrar, las que salieron por eso descansan. Ninguna se juega como otra (2026-12-27, por jugar):
  - Luis marca tres puntos y vuelve al segundo · Iván: el teléfono suena, quieto se corta · Rosa cuenta de espaldas y se da vuelta · Elena: entrar agachado al velorio · Jorge: un cajón a dos manos · Marta: tres golpes ensucian el vestido · Camilo: tres espejos y una marca · Raúl: hallar la puerta por los golpes · Gladys: juntar cuatro fajos · Patricio: armar la cuna manteniendo E · Adela: la cinta las calma si nadie dispara · Teresa: contra el reloj, con premio si se llega.
  - Quien entiende la historia puede cerrarla casi sin pelear. El panel de la derecha dice siempre qué hacer ahora. Regalo al alijo en cada una y otro mayor cada tres. Es de la sala (`alijo.pend`) y los nombres quedan con tiza en la pizarra. Atajos que no guardan: `?solo&mision=pendiente-luis` (o el nombre que sea, sin tilde).

Pruebas: `node tests/pendientes.js`, `node tests/salida.js`, `node tests/red-pendientes.js`, `node tests/red-modos.js`; los lugares, `node tests/zonas.js`.

## Campaña
- **5 misiones largas**, modo libre nocturno y una meta larga (nivel 80, trajes, refugio).
- **Historia:** habilitar el metro para **un viaje** y salir de Maipú.
- Se rescata a un **conductor** que sabe manejar el tren. Pide cosas: sacar los escombros de las vías con la comunidad, conseguir una pieza.
- Una vez en el refugio, da **viaje rápido gratis** entre estaciones conocidas (sin hacer). Al final lleva al grupo al destino.

## Por decidir (Matías)
- A qué estación se llega.
- Los jefes del Templo.

## Dónde
- `js/mundo/metro-real.js`, `js/juego/ciclo-base.js`, `ciclo-aire.js`, `saqueo-bandeja.js`, `avanzadas*.js`, `js/mundo/maipu-pajaritos-mision.js`.
- Números: `CONFIG.base`, `CONFIG.inventario`, `CONFIG.avanzadas`.
- Pruebas: `node tests/mision-mall.js`, `node tests/avanzadas.js`, `node tests/red-ciclo.js`.
