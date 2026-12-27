# Arte y sonido

## Estilo
Cielo cubierto y polvo; materiales mate y gastados, sin neón. La luz viene de cinta reflectante, focos y fuego. Cruz verde, nunca roja. Veredas y calles con relieve, estilizadas, sin hiperrealismo. Colores por vocación y topes de triángulos, texturas y peso: `ESTANDAR.md`, sección 3.

## Interfaz
El HUD y todas las ventanas son un plano de metro sin cajas. Base en `css/estilo.css` y HUD en `css/hud.css`.

**HUD «La línea» (2026-12-25, lo eligió Matías entre tres; por jugar):**
- El nivel es la estación de partida, con el color de la vocación (`--mi`) y la experiencia alrededor. De ahí salen la vida, el aguante y el aire. Vida y aire se ven siempre.
- El aire es un tren que vuelve hacia la estación; el aro ocre «VOLVER» es el punto en que hay que devolverse. La línea se pone ocre al llegar al límite y óxido al pasarlo.
- Las habilidades son tres estaciones: la línea da la vuelta mientras se cargan y queda clara al estar listas.
- El cargador lleva un tramo por bala (hasta 40; con más, un trazo entero). El arma aparece al usarla y se va.
- Al llegar a un lugar sale su letrero arriba al centro. Radio, misiones, votos y sala usan el mismo trazo con su estación.
- Para que se lea sobre un muro claro: `--funda` (borde oscuro de cada trazo) y `--halo` (el de las letras). Lo nuevo del HUD los usa.
- La tecla de «E · Abrir» la separa `pistaPone`; el texto queda entero. Prueba: `linea` en `tests/pantalla.js`.

**Mochila «La línea» (2026-12-25, aprobada por Matías):** va sobre el juego oscurecido, y la vida y el aire siguen a la vista. Lo que llevas puesto son seis estaciones de tu línea; el peso, un tramo con dos paradas (`CONFIG.peso.libre` y `sinDobleSalto`); las casillas, puntos de andén. Al abrir algo al lado, el cuerpo le deja su lugar a la bandeja. Los íconos (`img/objetos/*.webp`) salen de los mismos modelos que se ven en la repisa: `python tools/blender/armas_nuevas/icono.py <id>`. Estilo en `css/inventario.css`. Prueba: `node tests/regresion.js inventario hud`.

**Pantalla de inicio (2026-12-24, por jugar):** detrás del menú está el andén real de PM-01, dibujado con el motor de la partida: llega el tren y la cuadrilla queda a contraluz (`js/juego/inicio-escena.js`, números en `CONFIG.pantalla.inicio`). El menú es una línea de metro sin cajas (`css/inicio.css`; la letra, Barlow Condensed, es la de toda la interfaz: `css/letra/`). Prueba: `node tests/regresion.js inicio vocacion` (`SIN_GPU=1` donde no haya tarjeta de video).

**Trajes, ajustes e invitar «La línea» (2026-12-25, por jugar):** también son hojas. En los trajes (`#oficio`) cada vocación lleva su color y sus habilidades son estaciones, encendidas hasta el nivel del traje; Enter lo pone, y no E, para no elegir de un toque. Ajustes va al costado, sin tapar el juego, para ver lo que cambia; una barra es un tramo con su estación. En Invitar el código es una estación por letra.

**Tablero y libro «La línea» (2026-12-25, aprobados por Matías):** son hojas (`.hoja`, `css/estilo.css`): tapan el HUD y sus botones muestran la tecla, o A y B con el mando. En el tablero las misiones son estaciones y al fondo va el Maipú real con la línea desde PM-01 hasta donde toca (`tabPlano`; los metros son en línea recta). En el libro cada vocación es una línea: sus habilidades van en el nivel del traje en que se ganan (`CONFIG.habilidades.nivel`) y el trazo llega hasta donde va ese traje.

**Menús (por jugar):** Continuar, Nueva partida, Unirse, Duelo y Ajustes, con teclado, mouse o mando (`js/juego/menu-mando.js`); Esc siempre vuelve atrás. Ajustes tiene Imagen, Sonido, Cámara y Teclas, cada uno con su Restablecer; las perillas de movimiento solo salen sin servidor. «Distancia de dibujo» cambia hasta dónde se ven interiores y detalles, nunca los edificios. El probador de trajes está en la elección de vocación. Prueba: `node tests/menus.js`. La luz de frente a la cuadrilla es `CONFIG.pantalla.inicioCara`. Con una ventana abierta el HUD esconde la mira, el minimapa y las pistas (clase `ventana`, `hud.js`); al empezar hay una línea de teclas y F1 abre la hoja completa. El tablero lista lo que dice `tableroMuestra` y cuenta lo demás en un renglón. Prueba: `tests/pantalla.js`.

## Modelos
Solo Blender por script. No se pagan servicios de modelos en 3D: `tools/blender/`. Después, `npm run modelos` o `npm run trajes <nombre>`. Comandos en `tecnico.md`.

## Texturas con fotos (la técnica del metro)
A Matías le encantó y la quiere en **todo el mapa** cuando el mapa esté bien hecho.
1. Buscar fotos de **Wikimedia Commons** con licencia CC BY o CC BY-SA. Street View no se puede publicar.
2. `tools/texturas/metro.py` endereza el muro, le quita la luz de la foto, lo vuelve repetible y le suma desgaste propio. Mantiene el color promedio del juego para no mover la luz.
3. Las imágenes van en `img/tex/<lugar>/`, con su `CREDITOS.md` (foto, autor y licencia).
4. `js/mundo/metro-fotos.js` las pone; el relieve y la aspereza salen de la misma imagen (`derivePBR`).

Por mejorar: el piso claro se ve manchado de cerca; los paneles a rayas y los pilares blancos siguen sin foto. `?sinfotos=1` muestra el acabado anterior.

### En los edificios
Todos los edificios llevan fotos en estuco, hormigón, zinc, membrana de techo, ladrillo, pintura interior y cortinas: `js/mundo/edificios-fotos.js`, imágenes de Poly Haven (CC0) en `img/tex/edificios/`, armadas con `tools/texturas/edificios.py`. El desgaste ancho (mugre, chorreos, cascarones, óxido) no va en la imagen: `edificioDesgaste()` lo pinta por posición en el mundo para que no se repita. Las casas, talleres y construcciones cerradas (`maipu-lejos-edificios.js`, `LJ_MAT`) usan esos mismos materiales desde el 2026-12-20; por jugar. Desde el 2026-12-22 también tejas, barandas y marcos (`met`), madera, parquet y cerámica. Calzada, soleras, pastelones de vereda, pasto y tierra de bandejones y patios, en todo el mapa (comparten material): `js/mundo/suelos-fotos.js`, `img/tex/suelos/`, `tools/texturas/suelos.py`. En el Templo: todo menos vitrales y fierros.

## Cielo, luz y niebla
Números en `CONFIG.cielo` y `CONFIG.mundo.nieblaBorde`. Cielo: `js/mundo/cielo.js` (smog gris de día, nubes con volumen hacia el sol o la luna). Hora, luna y bruma: `ciclo-dia.js`. Niebla: `js/core/niebla.js`; la bruma común vela el muro tóxico (`velo`), así que lo verde-amarillo solo se nota cerca del límite, y el horizonte del cielo usa la misma cuenta (`nieVelada`) para que no se vea el borde. Sombras: `updShadow` en `render.js`, corridas 18 m hacia donde se mira y apagadas de a poco en la orilla.

Panderetas (`pand`) y rejas de la calle (`fierro`) tienen material propio en `edificios-fotos.js`.

## Acabado general (2026-12-22, por jugar)
- **Sin foto no es liso:** todo material sin textura lleva grano, polvo que escurre hacia abajo, gastado de borde suave (con borde duro parecía camuflaje) y aspereza dispareja solo (`js/core/acabado.js`); `m.userData.liso=true` lo evita. Cajas hechas por código: `cajaBisel(w,h,d)`, no `BoxGeometry`; hormigón roto: `rocaGeo`.
- **Suelo mojado y reflejos (2026-12-27, por jugar):** calzada, veredas y pisos de la plaza tienen agua empozada por posición en el mundo (`vrAg` en `veredas-acabado.js`), con ruedo húmedo y sin agua en pendientes. Un suelo con agua escribe en el alfa de la escena 1 menos cuánta agua tiene; `js/core/reflejo.js` busca ahí qué se refleja y `matFinal` lo pone. Lo que no está en pantalla no se refleja. No va en calidad baja ni en el metro. Perillas en `CONFIG.mundo.reflejo`. Un material opaco nuevo no debe escribir alfa menor que 1 si no es agua.
- **Pasto con altura (2026-12-27, por jugar):** `js/mundo/pasto.js` planta matas alrededor de la cámara sobre todo suelo pintado de pasto (`G`, `VR_PAS`) y, ralas, en la tierra (`VR_TIE`). No hay que anotar nada. No crece sobre senderos, bajo techo ni dentro de cajas. Perillas en `CONFIG.mundo.pasto`. Prueba: `tests/pasto.js`.
- **Óxido (2026-12-27, por jugar):** sale de una foto (`img/tex/edificios/oxido.jpg`, `tools/texturas/oxido.py`) en zinc, rejas, marcos y metal de calle: `oxido()` en `edificios-fotos.js`.
- **De noche adentro (2026-12-24, por jugar):** lo que entra por ventanales es `CONFIG.cielo.luz.nocheAdentro`. Una luz de `alit` con `.noche=1` alumbra solo a esa hora (pisos quemados de la torre médica). Un color bajo 0x484440 se ve negro aun con linterna.
- **Reflector de PM-01** (`BALIZA` en `ciclo-aire.js`, `CONFIG.mundo.foco`): marca la base desde todo Maipú; de día casi no se ve.
- **Suelos encimados:** `ACAB_CAPA` dice cuál queda debajo; un suelo nuevo se agrega ahí.
- **Sombras:** la fina (personas y objetos) llega a unos 60 m; la de la ciudad sigue hasta 340 m (`CONFIG.mundo.sombraLejos`, luz negra `sunF`, `sombras.js`).
- **Reflejos:** `js/core/entorno.js` rehace el cielo reflejado cada cuarto de hora del juego.
- **Bordes:** 4 muestras por punto en calidad alta (`calidades.muestras`).
- **Partículas:** `puff()` elige polvo, chispa o gota según el color, o con su último dato. Llamas en `js/mundo/fuego.js`; humo con `TX_HUMO`.
- **Metal de calle:** `metalViejo(m, veces)` (`edificios-fotos.js`) da foto de fierro y óxido por posición; lo llevan `PZ_MET`, las rejas del Templo y las armerías.
- **Basura y charcos:** los montones se arman en `js/mundo/menudencias.js` (`MND_MONTON`) y se repiten en la calle (`calle-detalle.js`) y sobre pisos y mesas de todo interior (`interior-detalle.js`, último paso de `duGen`). No chocan ni existen en el servidor. Cantidades en `CONFIG.mundo.calle` y `CONFIG.mundo.interior`. Sin autos abandonados (Matías, 2026-12-22).
- **Cielo y luz de día (2026-12-27, por jugar):** las nubes son una foto vista desde abajo (`img/tex/nubes.jpg`, `tools/texturas/nubes.py`, `cielo.js`); el color y la hora los pone el juego, y `entorno.js` lleva los mismos colores. Fuerza del sol y de la sombra en `CONFIG.cielo.luz`; `CONFIG.mundo.destelloSol` frena el brillo del sol en lo mojado (`render.js`). De día, afuera, el tono no tiñe de ocre (`dia` en `postproceso.js`).
- **Estuco caído (2026-12-27, por jugar):** cae por placas de unos 30 cm que se quiebran en sus trizaduras: `img/tex/edificios/cascaron.jpg` (`tools/texturas/cascaron.py`); `cascaron()` en `edificios-fotos.js`.
- **Fachadas y techos (2026-12-27, por jugar):** `js/mundo/fachadas.js` pone bajadas de agua, equipos de aire, tableros, cables, estanques y antenas en una sola malla. Los lugares los busca `tools/fachadas-lugares.js` en el mapa armado: repetirlo si cambia un edificio. Hasta dónde se ven: `CONFIG.mundo.fachadas`.
- **Letreros (2026-12-27, por jugar):** `letrasPone` (`maipu-citypoint.js`) escribe solo el rubro, nunca una marca. Listas: `CP_RUBROS` y `CP_SALUD`.
- **Troncos (2026-12-27, por jugar):** `arbTronco` (`arbol-formas.js`) hace raíces y nudos; musgo, vetas y tierra, en `folMadera` (`follaje.js`).
- **Escenas de calle (2026-12-27, por jugar):** `js/mundo/escenas-calle.js` repite diez grupos de muebles (`ECA_T`) por calles y avenidas, con choque igual en el servidor. No tapan la huida ni ningún lugar nombrado en CONFIG. Si se agrega o mueve una huella, guarida o salida en `js/juego`: `node tools/calle-libres.js`. Cantidad en `CONFIG.mundo.escenas`. Prueba: `tests/escenas-calle.js`.
- **Árboles (2026-12-27, por jugar):** los lugares los piden con `pzArbol`, `pzConifera`, `pzPalma`, `tvArbol` o `arbolPone` (`js/mundo/arboles.js`), que ponen el choque y anotan el dibujo; al final `arbolesPlanta` los junta en una sola malla y `arbolesPaso` les cambia el detalle a 32 y 85 m (`CONFIG.mundo.arboles`). La forma de cada especie está en `arbol-formas.js` (`ARB_CAT`) y el material de hojas y cortezas, con viento y luz a contraluz, en `follaje.js`. Láminas de foto: `tools/texturas/follaje.py`. Prueba: `tests/arboles.js`.
- **Hojas secas, maleza y suelo de la calle (2026-12-27, por jugar):** `hojarasca.js` pone hojas bajo los árboles y contra las soleras (`CONFIG.mundo.hojarasca`); `pzMata` usa la misma lámina que los árboles. Las grietas de la calzada salen de una foto (`img/tex/suelos/trizaduras.jpg`) y las juntas de las veredas llevan tierra y musgo, en `veredas-acabado.js`.
- **Pasillos (2026-12-24, por jugar):** `js/mundo/pasillo-acabado.js` les pone zócalo, franja, cielo de placas con las que faltan o cañerías a la vista, cosas de muro y luces de emergencia a batería. El edificio solo anota el rectángulo con `pasilloPY(e0,n0,e1,n1,y,alto,{tipo,franja,luz,muros})` mientras se arma; si los tabiques son de otra unidad, van en `muros` (`cpMuros`). Hechos: City Point (pisos 3 a 6 y su escala) y la torre médica, con sus salas; `escalaViste` viste toda escala hecha con `cpEscala`. Nada choca. Perillas en `CONFIG.mundo.pasillo`. Prueba: `node tests/pasillos.js`.
- **Comienzo de la huida (2026-12-24, por jugar):** `js/mundo/huida-explanada.js` pone en la explanada del Templo una misa al aire libre abandonada: sillas volcadas, lenguas de arena y pañuelos. Nada choca y el camino queda libre a 5,5 m por lado. Perillas en `CONFIG.mundo.explanada`. Para mirarla: `?intro` (sin `prueba=real` sale el mapa viejo).
- **Cruce y hall del mall (2026-12-24, por jugar):** `js/mundo/cruce-control.js` pone en el medio del cruce un puesto de control abandonado, con sacos y barreras que chocan (sirven de cobertura) y dos tambores ardiendo (`CONFIG.mundo.cruce`). El hall del mall tiene cielo de placas (`pasilloPY` con `cielo:true`) y luces de emergencia en los pilares (`pilarLuz`, `CONFIG.mundo.pasillo.hall`).
- **Fuego sin mover el mapa:** `fire()` gasta `rng()`; para sumar uno después, copiar lo de las barricadas en `avDerrumbe`.
- `node tests/visual.js` audita todo esto con números, sin fotos (1 min).

## Sombra de contacto y aire con volumen (2026-12-23, por jugar)
- **Sombra de contacto** (`js/core/contacto.js`): oscurece rincones y bases de objetos (GTAO a media resolución) y el piso bajo cada persona con cuerpo de huesos (`crearCuerpo` la anota sola), que además le hace sombra a la lámpara más fuerte. Las Pesadillas siguen con su mancha propia (`pesSombras`). Números en `CONFIG.mundo.contacto`.
- **Aire con volumen** (`js/core/haces.js`): sol y luna entre edificios y por las ventanas (leen los mapas de sombra), el haz de la linterna cortado en los muros y el halo de las 8 luces de punto más cercanas. Una luz nueva (`PointLight` o `lightAt`) entra sola. Se espesa con la bruma, la tormenta y la niebla del Sudario. Números en `CONFIG.mundo.aire`; el jugador lo regula en Ajustes, Imagen, «Aire con volumen» (0 % lo apaga). En calidad media es más liviano y en baja no va.
- Meta medida: el aire no debe lavar la imagen (la claridad media sube menos de un cuarto, salvo mirando al sol o a la luna). `node tests/haces.js` revisa las dos cosas con números, sin fotos (1 min).

## Luz que rebota (2026-12-23, por jugar)
- **Qué hace** (`js/core/rebote.js` y su hilo aparte, `js/core/rebote-obrero.js`): en interiores, la luz pareja se reemplaza por la que de verdad llega a cada punto. Lo lejano a ventanas y ampolletas queda oscuro, el muro tiñe lo que tiene al lado, ninguna ampolleta atraviesa paredes, el sol que entra por la ventana alumbra la pieza y la linterna rebota donde pega. Al aire libre no cambia.
- **Cómo:** se calcula en vivo en los 64 × 12 × 64 m que rodean a la cámara: triángulos a bloques de 25 cm con su color, una sonda por metro y el resultado cada 50 cm en dos texturas 3D que leen todos los materiales con luz (trozos de sombreado de Three; uniformes `CV_REBOTE`). Tarda 1 a 3 s en aparecer en un lugar nuevo; mientras, vale la luz de antes. Más lejos, solo se distingue adentro de afuera (`INTR`).
- **Linterna y cámara adentro (2026-12-24, por jugar):** la linterna se modera de cerca (`CONFIG.linterna.cerca`) y así no quema el muro de al lado; el muro alumbrado reparte más luz (`rebote.linterna`). De espaldas a un muro, la cámara se acerca en vez de cruzarlo y a menos de 75 cm se deja de dibujar el cuerpo propio (`CONFIG.mundo.camPegada`). Prueba: `node tests/primera-salida.js`.
- **Entra solo:** un interior, puerta o luz nueva (`PointLight` en PM-01, `lightAt` en la ciudad) no necesita nada. No tapan la luz: vidrios, hojas, rejas, personas ni objetos repetidos (`InstancedMesh`). Una luz que se mueve alumbra sin sombra.
- Números en `CONFIG.mundo.rebote`: `piso` (rincón más hondo), `curva` (qué tan rápido oscurece), `fuerza` (rebote) y `claridad` (de día, con ventanales). No va en calidad baja.
- Prueba: `node tests/rebote.js` (1 min, con números).

## Ambiente vivo (2026-12-23, por jugar)
- **Viento** (`js/mundo/viento.js`): ráfagas que recorren el mapa, la misma cuenta en JS (`vientoEn`) y en el sombreado. Mueve cables, papeles y ceniza; en la tormenta del Templo sopla más.
- **Cables:** todo cable colgante nuevo va con `cableVivo(a,b,comba,radio)`. Las puntas no se mueven. Los barrios tienen tendido entre postes, sin cruzar casas (`ljCables`).
- **Ceniza y papeles** (`js/juego/ceniza-papeles.js`): siguen a la cámara y no entran bajo techo (`TECHO`, repasado de a poco). Los papeles se arrastran, vuelan, chocan, se pegan al agua y se levantan si alguien pasa corriendo.
- **Charcos** (`js/mundo/agua.js`, `js/juego/charcos.js`): los nuevos van con `aguaCharco`, que los dibuja y los anota. Salpican, ondean y suenan con jugadores, gente armada, perro, Pesadillas, jefes y balas. Los del bache y la ruina de la plaza (leyendo el código, antes no se veían) ahora usan esto.
- Perillas en `js/config-ambiente.js`. Solo dibujo: no cambia la red ni el mapa. Prueba: `node tests/ambiente.js` (1 min, sin fotos).
- Límites: en el metro no hay viento, ceniza ni papeles.

## Imagen
`js/core/postproceso.js`: sombra de contacto, aire, grano, viñeta, bloom y ajustes en el panel (T): «Tono de película» en 0 % apaga el color gastado y la viñeta. La escena se guarda en 16 bits por canal y una curva ACES suave dobla lo muy claro; de ahí en adelante trabaja con colores de pantalla, así que el tono gastado es el de siempre. **F3** muestra FPS y ms por cuadro.

## Luz en espacio lineal (2026-12-22, por jugar)
La luz, la sombra, la niebla y lo transparente se suman como luz real (`tools/three/luz.js`, dentro de `vendor/three.min.js`). **Los colores se siguen escribiendo como se ven en pantalla** (código, vértices y fotos): el sombreado los convierte justo antes de alumbrar, y lo que pinta desgaste va antes de esa conversión. No poner `colorSpace` en las texturas: quedarían convertidas dos veces. Un `ShaderMaterial` propio debe terminar en `cvLin(color)` (y `cvAlfa` si es transparente) con `THREE.LUZ_GLSL`. Perillas en `CONFIG.mundo.luzLineal`: `relleno` más bajo da sombras más hondas. `node tests/luz.js` mide claros y oscuros por lugar y hora, sin fotos.

## Sonido
La base está hecha por código (`js/core/audio.js`; las armas, en `js/core/audio-armas.js`: estampido por cartucho, eco de calle, interior o túnel, silenciador, recarga e impactos). Las voces de Rubén por radio: `personajes.md`.

Audios grabados (ElevenLabs, 2026-12-21, por escuchar): `sonidos mobs/` son los originales de Matías; `python tools/sonidos.py` los recorta, empareja y deja en `modelos/sonidos/` (ambas carpetas fuera del repositorio, solo en su PC). `js/core/audio-muestras.js` los toca: volúmenes y qué sonido usa cuál en `MUE_SFX`; ambientes en `mueLugar`. Los ambientes son solo fondo: `parejo()` les quita lo que sobresale (golpes, una sirena), que no tendría dueño en el mapa y volvería en cada vuelta; `python tools/sonidos.py ambientes` rehace solo esos siete. Sin la carpeta, suena lo hecho por código. Prueba: `node tests/audios.js`. Para sumar uno: déjalo en `sonidos mobs/` y agrégalo en la tabla `FX` del script.

Sonidos libres (CC0, 2026-12-22, por escuchar): el quejido del jugador al recibir un golpe (voz de mujer u hombre según el personaje, desde 4 de daño), machete, hacha y rifle .308. Van en el repositorio, en `modelos/sonidos-libres/` con su `CREDITOS.md`; los arma `python tools/sonidos_libres.py`. Si `sonidos mobs/` trae uno del mismo nombre, manda el de Matías.

De dónde viene cada sonido (2026-12-24, por escuchar, mejor con audífonos): `js/core/audio-lugar.js`. `sfx(k,{v,en:criatura})` o `audDesde(lugar,f)` lo ponen a la izquierda o a la derecha, más opaco si está atrás o tras un muro; un sonido en varios tiempos usa `audLuego` y no `setTimeout`. Los ambientes van a `AUD_FONDO`, que baja solo con cada aviso de ataque y cada tiro propio (`audBaja`). Todo sonido nuevo de una criatura lleva `en`. Números en `CONFIG.oido`. Medir: `node tools/tester/oido.js <carpeta>` graba las peleas en .wav y entrega decibeles; la prueba es `tests/sensacion.js`.

Ningún sonido sin origen (2026-12-27, por escuchar; prueba: `node tests/sonido-origen.js`): lo que pasa en un punto del mapa va con `sfxEn(k,lugar,r,v)` o `audEn(lugar,r,f)`, que bajan con la distancia. Solo suenan sin lugar los de uno mismo y los del menú. Un nombre que no existe se calla y avisa en la consola, ya no pita. El trueno sale del lado del relámpago que se vio antes (`CONFIG.cielo.rayo`); trancado el ascensor, los de adentro golpean cinco veces y se rinden (`CONFIG.avanzadas.ascensor.golpes`).

El lugar, las criaturas y el peligro (2026-12-24, por escuchar; prueba: `node tests/sonido-lugar.js`, y con `SIN_ELEVEN=1` se prueba el respaldo libre):
- **Grabaciones** (ElevenLabs): `js/core/audio-eleven.js` lee `modelos/sonidos-eleven/` (fuera del repositorio, solo en el PC de Matías): 24 pisadas por piso, unas 25 voces por criatura y nueve temas de música. Se arma con `python tools/sonidos_eleven.py <originales> <originales de armas>`; un archivo más es una variante más. Sin la carpeta suenan los libres de `tools/sonidos_lugar.py`. `mueTurno()` reparte las variantes de todo sonido: ninguna vuelve hasta que sonaron todas.
- **Armas y golpes** (2026-12-25, por escuchar; prueba: `node tests/sonido-armas.js`): unas 290 tomas en el mismo paquete. Qué toma usa cada arma, su volumen y su tono: tablas `ELE_TIRO`, `ELE_CARGA`, `ELE_FIERRO` y `ELE_CAE` de `js/core/audio-eleven.js`; `ELE_BAJO` es el golpe grave bajo cada tiro. Largo, corte de agudos y nivel de cada toma: `ARMA` en `tools/sonidos_eleven.py`, que también bota las casi mudas y los disparos dobles. Si hay toma nueva no suenan ni la libre ni la grabada por Matías del mismo nombre. Tensar la ballesta sigue por código.
- **Pasos** (`js/core/audio-pasos.js`): el piso sale del material dibujado bajo los pies, que se anota mientras la luz que rebota lee el lugar. Material nuevo: agregarlo en `PISO_DE`. En calidad baja no hay esa lectura y se decide por el sitio (interior, vereda, calle). Sin las de ElevenLabs manda el paso que grabó Matías (concreto, baldosa, tierra).
- **Eco** (`js/core/audio-eco.js`): nueve rayos desde la cabeza dicen si es pieza, pasillo, sala, túnel, calle o campo abierto. Pasos, criaturas y armas mandan ahí una parte; un sonido propio nuevo usa `ecoSale(k)`.
- **Voz de cada criatura** (`pesVoz`, `pesVoces` en `pesadillas-vista.js`): `voz_<tipo>` cuando ronda, `caza_` cuando te ve, `ataca_`, `dolor_` y `muere_`. Cada individuo tiene su tono, y lo urgente le corta lo que venía diciendo. Graves a propósito. Una criatura sin las suyas usa el gruñido común.
- **Música del peligro** (`js/core/musica.js`): tres niveles (acecho, pulso, choque) con tres temas cada uno que se turnan y se funden, según quién te caza, a qué distancia, los golpes y la vida. La canción de fondo se agacha mientras tanto. Números en `CONFIG.musica`.

Voces (ElevenLabs, 2026-12-24, por escuchar): Rubén, Catalina y Nacho, en `modelos/voces/` (fuera del repositorio, solo en el PC de Matías). Mientras alguien habla el ambiente baja (`CONFIG.habla.fondo`) y `vozSuena()` lo dice. Cómo funciona y cómo regrabar: `personajes.md`.

Música de fondo: suena en loop al jugar si existe `modelos/radio/musica.mp3` (o m4a, ogg, webm, wav), con su volumen en Ajustes, Sonido. El archivo no va en el repositorio. Placeholder elegido por Matías: «doomscroll» (prod. borgiolini, https://www.youtube.com/watch?v=l33c43oXe_k), gratis solo sin fines de lucro y con crédito: cambiarlo o comprar licencia antes de vender el juego.

## Cuidado
Mira lo que hiciste con capturas del mapa que se juega. La última palabra la tiene Matías jugando.
- **Letreros** (`letreros.js`): `letLista` elige la palabra según el rubro del local; si no lo trae, según lo que hay de verdad en ese punto de Maipú (`letreros-datos.js`, generado por `tools/letreros-reales.js` con Overture y OpenStreetMap, sin nombres ni marcas) o a la vuelta, y evita repetir la del vecino; `avisoPone` arma avisos rajados y afiches. `letrasPone` usa ocho letras de fuentes libres (`letras-formas.js`, generado por `tools/letras-fuentes.py`); cada local mantiene la suya.
- **Cosas repetidas** (`repetidosArma`, fachadas.js): una malla por material para muebles y basura de la calle. Su material va aparte del de las mallas sueltas (`loteMaterial`).
- **Ventanas que no se abren** (`GFAKE`, arquitectura.js): cortinas, persianas, cartón, polvo y piedrazos por hoja. La semilla se redondea antes de usarla: interpolada, llena el vidrio de puntos.
- **Vereda** (`VR_GL_BAL`): parches de cemento, pastelones que faltan y juntas rellenas.
- **Luz de día (2026-12-27):** el sol pesa más que la luz pareja (`CONFIG.cielo.luz`) y la bruma aclara menos. Sombras de nubes que cruzan la calle: `NUBES` en `render.js`, perilla `CONFIG.cielo.nubes` (`tapa: 0` las apaga). El Templo se oscurece con la distancia (`tvNiebla`) para no borrarse contra la bruma.
- **Tierra contra los muros** (`pie-muros.js`): cordón de tierra, piedras, hojas y maleza en los tramos «z» de los remates y en el frente de los locales (`pieLocal`); se corta en las entradas. Perilla `CONFIG.mundo.pieMuros`. La junta de los pastelones se calcula por posición, no por lo oscuro de la foto.
- **Pastelones levantados** (`veredas-rotas.js`): piezas con relieve sobre la misma cuadrícula de 50 cm, por raíces o en grupos que cedieron. `pzP` avisa dónde hay vereda (`vrotAnota`). Perilla `CONFIG.mundo.veredasRotas`.
- **Locales vistos desde la calle** (`interior-fondo.js`): la luz entra por el frente y se pierde hacia el fondo, pintada en los vértices (`fondoMarca` antes de armar, `fondoPinta` después). `fondoAnota` deja el local anotado y `interiorDetalle` reparte su mercadería cerca de la entrada, según el rubro (`FONDO_MERCA`, montones `merca*` de `menudencias.js`). `fondoSaqueado` arma los locales vacíos y `fondoGaleria` el paso de una galería, sin choque. Perilla `CONFIG.mundo.fondo`.
- **El negocio que hay de verdad** (`rubros-reales.js`): 52 locales cuyo interior no calzaba con el rubro real de ese lugar (`RUB_REAL`: x, z, el que tenía, el que va). Letrero, muebles y cajas de botín dicen lo mismo. Trae taller, óptica, consulta, bar, botillería, celulares, joyería y florería. Nunca nombres ni marcas. Prueba: `tests/letreros-reales.js`.
- **Piezas gastadas** (`piezas-gastadas.js`): trozos de losa quebrados y cascajo (los pone `orEscombro`), toldos de tela con faldón y bastidor (`suAlero` con "fab"), puestos tapados con lona (`gasLona`) el quiosco de fierro (`gasQuiosco`) y el pie de todo poste o pilar que ponga `orBC` (`gasPoste`: dado, placa, óxido o zócalo). Solo dibujo y con azar propio: el choque lo pone quien llama.
- **Lo que se vino abajo** (`calle-caidos.js`): derrumbes al pie de fachadas altas, postes con cables y ramas, repartidos después de las escenas de calle con sus mismas reglas. Perilla `CONFIG.mundo.escenas.caidos`.
- **Vitrinas** (`vitrinas.js`): `vidrioViejo` ensucia el vidrio y le suma el reflejo aparte de la transparencia (multiplicado por ella no se veía); `viniloMaterial` es el esmerilado de abajo; `aficPone` pega afiches de una lámina de ocho y `envases.js` pone 16 envases impresos, todo sin marcas. Vidrio roto en dientes y astillas: `pjVidrioCalle`; el dibujo del quiebre sale de `pjQuiebres`, y lo que va pegado al vidrio pregunta `pjVidrioAlto` para no flotar donde ya no hay.
- **Material con sombreado propio en edificios:** `hideify` (arquitectura.js) encadena el `onBeforeCompile` que ya traía; antes lo borraba y el vidrio viejo no salía.
- **Calzada:** la cuneta (`VR_GL_SOL`) se come la orilla y junta tierra; los sumideros se arriman a su solera al final (`vrSumideros`). El charco chico (`aguaSombrea`) tiene ruedo mojado y refleja según el ángulo.
- **Muros** (`edificios-fotos.js`): juntas cada 3,1 x 2,9 m en estuco y 1,22 x 2,44 m en hormigón, y halo alrededor de lo descascarado.
- **Apoyar cosas en la calle:** `comSuelo` da el alto justo en el punto. `qBoxes` trae el cuadro entero: hay que mirar los bordes de cada caja.
- **alphaMap con normalMap:** el three empaquetado usa una sola escala de UV por material; mezclarlas rompe la silueta (así salían los charcos rectangulares).
- Las escenas de calle también esquivan `CALLE_LUGARES`, donde aparece la gente de los eventos.
- **Remates** (`remates.js`): tapa de muro, zócalo con mugre, pilares, cadenas y ventanas con alféizar, dintel y costados. Los lugares salen de `tools/remates-lugares.js`; repetir si cambian edificios.
