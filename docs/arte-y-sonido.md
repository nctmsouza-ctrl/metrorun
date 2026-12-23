# Arte y sonido

## Estilo
Noche lluviosa, materiales mate y gastados, sin neón. La luz viene de cinta reflectante, focos y fuego. Cruz verde, nunca roja. Veredas y calles con relieve, estilizadas, sin hiperrealismo. Colores por vocación y topes de triángulos, texturas y peso: `ESTANDAR.md`, sección 3.

## Interfaz
Letrero de metro para lo que se lee; lona y cinta para lo que se toca. Cada pieza aparece solo cuando importa (`CONFIG.pantalla`). Base en `css/estilo.css` y HUD en `css/hud.css`.

**Menús (por jugar):** Continuar, Nueva partida, Unirse, Duelo y Ajustes, con teclado, mouse o mando (`js/juego/menu-mando.js`); Esc siempre vuelve atrás. Ajustes tiene Imagen, Sonido, Cámara y Teclas, cada uno con su Restablecer; las perillas de movimiento solo salen sin servidor. «Distancia de dibujo» cambia hasta dónde se ven interiores y detalles, nunca los edificios. El probador de trajes está en la elección de vocación. Prueba: `node tests/menus.js`.

## Modelos
Solo Blender por script, sin servicios pagados: `tools/blender/`. Después, `npm run modelos` o `npm run trajes <nombre>`. Comandos en `tecnico.md`.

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
- **Sin foto no es liso:** todo material sin textura lleva grano, manchas y aspereza dispareja solo (`js/core/acabado.js`); `m.userData.liso=true` lo evita. Cajas hechas por código: `cajaBisel(w,h,d)`, no `BoxGeometry`; hormigón roto: `rocaGeo`.
- **Suelos encimados:** `ACAB_CAPA` dice cuál queda debajo; un suelo nuevo se agrega ahí.
- **Sombras:** la fina (personas y objetos) llega a unos 60 m; la de la ciudad sigue hasta 340 m (`CONFIG.mundo.sombraLejos`, luz negra `sunF`, `sombras.js`).
- **Reflejos:** `js/core/entorno.js` rehace el cielo reflejado cada cuarto de hora del juego.
- **Bordes:** 4 muestras por punto en calidad alta (`calidades.muestras`).
- **Partículas:** `puff()` elige polvo, chispa o gota según el color, o con su último dato. Llamas en `js/mundo/fuego.js`; humo con `TX_HUMO`.
- **Metal de calle:** `metalViejo(m, veces)` (`edificios-fotos.js`) da foto de fierro y óxido por posición; lo llevan `PZ_MET`, las rejas del Templo y las armerías.
- **Basura y charcos:** los montones se arman en `js/mundo/menudencias.js` (`MND_MONTON`) y se repiten en la calle (`calle-detalle.js`) y sobre pisos y mesas de todo interior (`interior-detalle.js`, último paso de `duGen`). No chocan ni existen en el servidor. Cantidades en `CONFIG.mundo.calle` y `CONFIG.mundo.interior`. Sin autos abandonados (Matías, 2026-12-22).
- `node tests/visual.js` audita todo esto con números, sin fotos (1 min).

## Sombra de contacto y aire con volumen (2026-12-23, por jugar)
- **Sombra de contacto** (`js/core/contacto.js`): oscurece rincones y bases de objetos (GTAO a media resolución) y el piso bajo cada persona con cuerpo de huesos (`crearCuerpo` la anota sola), que además le hace sombra a la lámpara más fuerte. Las Pesadillas siguen con su mancha propia (`pesSombras`). Números en `CONFIG.mundo.contacto`.
- **Aire con volumen** (`js/core/haces.js`): sol y luna entre edificios y por las ventanas (leen los mapas de sombra), el haz de la linterna cortado en los muros y el halo de las 8 luces de punto más cercanas. Una luz nueva (`PointLight` o `lightAt`) entra sola. Se espesa con la bruma, la tormenta y la niebla del Sudario. Números en `CONFIG.mundo.aire`; el jugador lo regula en Ajustes, Imagen, «Aire con volumen» (0 % lo apaga). En calidad media es más liviano y en baja no va.
- Meta medida: el aire no debe lavar la imagen (la claridad media sube menos de un cuarto, salvo mirando al sol o a la luna). `node tests/haces.js` revisa las dos cosas con números, sin fotos (1 min).

## Imagen
`js/core/postproceso.js`: sombra de contacto, aire, grano, viñeta, bloom y ajustes en el panel (T): «Tono de película» en 0 % apaga el color gastado y la viñeta. La escena se guarda en 16 bits por canal y una curva ACES suave dobla lo muy claro; de ahí en adelante trabaja con colores de pantalla, así que el tono gastado es el de siempre. **F3** muestra FPS y ms por cuadro.

## Luz en espacio lineal (2026-12-22, por jugar)
La luz, la sombra, la niebla y lo transparente se suman como luz real (`tools/three/luz.js`, dentro de `vendor/three.min.js`). **Los colores se siguen escribiendo como se ven en pantalla** (código, vértices y fotos): el sombreado los convierte justo antes de alumbrar, y lo que pinta desgaste va antes de esa conversión. No poner `colorSpace` en las texturas: quedarían convertidas dos veces. Un `ShaderMaterial` propio debe terminar en `cvLin(color)` (y `cvAlfa` si es transparente) con `THREE.LUZ_GLSL`. Perillas en `CONFIG.mundo.luzLineal`: `relleno` más bajo da sombras más hondas. `node tests/luz.js` mide claros y oscuros por lugar y hora, sin fotos.

## Sonido
La base está hecha por código (`js/core/audio.js`; las armas, en `js/core/audio-armas.js`: estampido por cartucho, eco de calle, interior o túnel, silenciador, recarga e impactos). Las voces de Rubén por radio: `personajes.md`. Falta decidir la música del inicio.

Audios grabados (ElevenLabs, 2026-12-21, por escuchar): `sonidos mobs/` son los originales de Matías; `python tools/sonidos.py` los recorta, empareja y deja en `modelos/sonidos/` (ambas carpetas fuera del repositorio, solo en su PC). `js/core/audio-muestras.js` los toca: volúmenes y qué sonido usa cuál en `MUE_SFX`; ambientes en `mueLugar`. Sin la carpeta, suena lo hecho por código. Prueba: `node tests/audios.js`. Para sumar uno: déjalo en `sonidos mobs/` y agrégalo en la tabla `FX` del script.

Sonidos libres (CC0, 2026-12-22, por escuchar): el quejido del jugador al recibir un golpe (voz de mujer u hombre según el personaje, desde 4 de daño), machete, hacha y rifle .308. Van en el repositorio, en `modelos/sonidos-libres/` con su `CREDITOS.md`; los arma `python tools/sonidos_libres.py`. Si `sonidos mobs/` trae uno del mismo nombre, manda el de Matías.

Música de fondo: suena en loop al jugar si existe `modelos/radio/musica.mp3` (o m4a, ogg, webm, wav), con su volumen en Ajustes, Sonido. El archivo no va en el repositorio. Placeholder elegido por Matías: «doomscroll» (prod. borgiolini, https://www.youtube.com/watch?v=l33c43oXe_k), gratis solo sin fines de lucro y con crédito: cambiarlo o comprar licencia antes de vender el juego.

## Cuidado
Fotos y capturas, solo si Matías las pide. Él juzga jugando.
