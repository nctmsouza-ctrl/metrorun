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
Todos los edificios llevan fotos en estuco, hormigón, zinc, membrana de techo, ladrillo, pintura interior y cortinas: `js/mundo/edificios-fotos.js`, imágenes de Poly Haven (CC0) en `img/tex/edificios/`, armadas con `tools/texturas/edificios.py`. El desgaste ancho (mugre, chorreos, cascarones, óxido) no va en la imagen: `edificioDesgaste()` lo pinta por posición en el mundo para que no se repita. Las casas, talleres y construcciones cerradas (`maipu-lejos-edificios.js`, `LJ_MAT`) usan esos mismos materiales desde el 2026-12-20; por jugar. Calzada, soleras y pastelones de vereda sí, en todo el mapa (comparten material): `js/mundo/suelos-fotos.js`, `img/tex/suelos/`, `tools/texturas/suelos.py`. En el Templo: muro exterior y hormigón liso; faltan ladrillo, cobre y pisos.

## Cielo, luz y niebla
Números en `CONFIG.cielo` y `CONFIG.mundo.nieblaBorde`. Cielo: `js/mundo/cielo.js` (smog gris de día, nubes con volumen hacia el sol o la luna). Hora, luna y bruma: `ciclo-dia.js`. Niebla: `js/core/niebla.js`; la bruma común vela el muro tóxico (`velo`), así que lo verde-amarillo solo se nota cerca del límite, y el horizonte del cielo usa la misma cuenta (`nieVelada`) para que no se vea el borde. Sombras: `updShadow` en `render.js`, corridas 18 m hacia donde se mira y apagadas de a poco en la orilla.

Panderetas (`pand`) y rejas de la calle (`fierro`) tienen material propio en `edificios-fotos.js`; las barandas y marcos de los edificios siguen en `met`.

## Imagen
`js/core/postproceso.js`: oclusión ambiental, grano, viñeta, bloom y ajustes en el panel (T): «Tono de película» en 0 % apaga el color gastado y la viñeta. La escena se guarda en 16 bits por canal y una curva ACES suave dobla lo muy claro; los colores siguen en gamma como en la Alfa (pasar todo a sRGB lineal obligaría a rehacer los materiales). **F3** muestra FPS y ms por cuadro.

## Sonido
La base está hecha por código (`js/core/audio.js`; las armas, en `js/core/audio-armas.js`: estampido por cartucho, eco de calle, interior o túnel, silenciador, recarga e impactos). Las voces de Rubén por radio: `personajes.md`. Falta decidir la música del inicio.

Audios grabados (ElevenLabs, 2026-12-21, por escuchar): `sonidos mobs/` son los originales de Matías; `python tools/sonidos.py` los recorta, empareja y deja en `modelos/sonidos/` (ambas carpetas fuera del repositorio, solo en su PC). `js/core/audio-muestras.js` los toca: volúmenes y qué sonido usa cuál en `MUE_SFX`; ambientes en `mueLugar`. Sin la carpeta, suena lo hecho por código. Prueba: `node tests/audios.js`. Para sumar uno: déjalo en `sonidos mobs/` y agrégalo en la tabla `FX` del script.

Música de fondo: suena en loop al jugar si existe `modelos/radio/musica.mp3` (o m4a, ogg, webm, wav), con su volumen en Ajustes, Sonido. El archivo no va en el repositorio. Placeholder elegido por Matías: «doomscroll» (prod. borgiolini, https://www.youtube.com/watch?v=l33c43oXe_k), gratis solo sin fines de lucro y con crédito: cambiarlo o comprar licencia antes de vender el juego.

## Cuidado
Fotos y capturas, solo si Matías las pide. Él juzga jugando.
