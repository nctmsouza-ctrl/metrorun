# Arte y sonido

## Estilo
Noche lluviosa, materiales mate y gastados, sin neón. La luz viene de cinta reflectante, focos y fuego. Cruz verde, nunca roja. Veredas y calles con relieve, estilizadas, sin hiperrealismo. Colores por vocación y topes de triángulos, texturas y peso: `ESTANDAR.md`, sección 3.

## Interfaz
Letrero de metro para lo que se lee; lona y cinta para lo que se toca. Cada pieza aparece solo cuando importa (`CONFIG.pantalla`). Base en `css/estilo.css` y HUD en `css/hud.css`.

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
Los edificios desarrollados (interior o detalle propio) llevan fotos en estuco, hormigón, zinc, membrana de techo, ladrillo, pintura interior y cortinas: `js/mundo/edificios-fotos.js`, imágenes de Poly Haven (CC0) en `img/tex/edificios/`, armadas con `tools/texturas/edificios.py`. El desgaste ancho (mugre, chorreos, cascarones, óxido) no va en la imagen: `edificioDesgaste()` lo pinta por posición en el mundo para que no se repita. Las casas y talleres de barrio (`ASIMPLE`, números desde 10000) **todavía no**: lo pidió Matías el 2026-12-19. Calzada, soleras y pastelones de vereda sí, en todo el mapa (comparten material): `js/mundo/suelos-fotos.js`, `img/tex/suelos/`, `tools/texturas/suelos.py`. En el Templo: muro exterior y hormigón liso; faltan ladrillo, cobre y pisos.

## Imagen
`js/core/postproceso.js`: oclusión ambiental, grano, bloom y ajustes en el panel (T). **F3** muestra FPS y ms por cuadro.

## Sonido
Hecho por código, sin archivos (`js/core/audio.js`). Las voces de Rubén por radio están en pausa (`personajes.md`). Falta decidir la música del inicio.

## Cuidado
Fotos y capturas, solo si Matías las pide. Él juzga jugando.
