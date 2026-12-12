# Metrorunners · instrucciones para agentes de IA (Claude, Gemini, Codex, Cursor, Copilot, Jules…)

Este proyecto se trabaja por turnos con varias IA. Nadie recuerda conversaciones anteriores: todo está escrito en el repositorio. **Este archivo es la única fuente de reglas** (`CLAUDE.md` solo agrega contexto técnico; `GEMINI.md` apunta aquí).

## Antes de empezar (lectura mínima, en este orden)
1. Este archivo.
2. `ROADMAP.md` (corto): cabecera con el **siguiente paso exacto**, la fase actual y las últimas notas de cierre. Haz ese paso, o lo que el usuario pida, y nada más.
3. `CLAUDE.md` solo si necesitas contexto técnico (mapa, arquitectura, cómo depurar).
4. Para encontrar código: **`docs/MAPA.md`** (archivo → funciones con número de línea). Abre los archivos **por rango de líneas**, no enteros.
5. No reabras decisiones de la sección 12 del ROADMAP (solo PC, personajes Vóxel HD, cámara tipo WoW…) sin preguntar.

## Ahorro de tokens (importante)
- **No leas** (ni hagas grep sin excluir): `vendor/`, `modelos/` (modelos .glb y su paquete base64), `package-lock.json`, `bun.lock`, `node_modules/`, `tests/out/`, `tests/fotos/`, `tests/antes/`, `prototipos/`, `references/`, imágenes y videos. Están en `.agentignore`.
- Archivos de consulta, **solo si la tarea lo pide**: `docs/ROADMAP-diseno.md` (diseño e ideas), `docs/PROTOCOLO.md`, `docs/historial.md` (notas de cierre antiguas).
- Nunca pegues datos binarios o base64 dentro de un `.js`: las imágenes van en `img/`. (Una sola línea base64 en `hud.js` costaba ~50k tokens por lectura.)
- Delega las exploraciones grandes a un subagente ligero que devuelva solo rutas y líneas.
- Tras cambiar la estructura de archivos o funciones: `npm run mapa` regenera `docs/MAPA.md`.

## Reglas que no se negocian
- Responde al usuario en **español**, simple y sin jerga.
- **Sin marcas registradas.** Los **autos siguen desactivados** (`carAt`/`truck`/`tank` hacen `return`). El memorial de DDHH de la plaza no se incluye.
- **No midas el rendimiento en la PC del usuario** (nada de benchmarks ni contadores de FPS): optimiza leyendo el código.
- Solo PC: no pulas la versión de celular.
- **No hagas push a GitHub sin que el usuario lo pida** en ese momento. Commits locales sí.
- Scripts clásicos que comparten el ámbito global: si agregas un archivo .js, agrégalo en `index.html` en el orden correcto (y `tests/check.js` lo revisará).
- Números de juego (vida, oleadas, daño): en `js/config.js`, no repartidos por el código.

## Cómo probar (obligatorio antes de decir "listo")
- `npm i` y `npx playwright install chromium` una sola vez.
- `npm start` abre el servidor en http://127.0.0.1:3000 (usa 127.0.0.1: en "localhost" puede quedar una versión vieja guardada en caché). Para jugar con otros: `docs/JUGAR-CON-AMIGOS.md`.
- `npm run check`: solo sintaxis (rápido; úsalo en cada cambio pequeño).
- `npm run simulacion`: mapa, física y enemigos en Node, sin navegador (unos segundos; úsalo al tocar física, colisiones o IA).
- `npm run red`: servidor de partidas, dos navegadores con mala conexión simulada y zombis en red (~2 min; úsalo al tocar física, entrada, `sim/`, `js/core/red*.js` o `js/juego/red-otros.js`). Todo lo que cambie el movimiento va en `physics` o `redPaso` (corren igual en servidor y navegador): si se hace en el dibujo, el servidor lo corregirá.
- Azar: en reglas del juego usa `simRnd()`/`simRR()` (con semilla); `Math.random()`/`rr()` solo para lo visual y el sonido; `rng()` solo al construir el mapa.
- `npm test`: sintaxis + simulación + red + `tests/regresion.js` (abrir por archivo, exploración, campaña hasta la estación 2 y HUD con jefes). Levanta su propio servidor. **Mira las fotos** de `tests/out/regresion/` solo cuando el cambio sea visual. Cada corrida toma puertos libres, así que dos carpetas pueden probar a la vez (`PUERTO_PRUEBAS=3900` los fija a mano).
- `npm run recorrido`: foto frente a cada uno de los 17 hitos (tests/out/recorrido/), errores de consola y accesos tapados. Útil tras cambios de mapa o visuales.
- Modelos 3D con Blender (piloto): `tools/blender/*.py` fabrica el modelo sin abrir la interfaz →
  `"C:\Program Files\Blender Foundation\Blender 5.3lender.exe" -b -P tools/blender/escombros_piloto.py -- modelos/escombro_piloto.glb [foto.png] [semilla]`,
  luego `npm run modelos` (empaqueta en `modelos/modelos.js` para que funcione con doble clic). Comparar con `index.html?procedural` o `SHOT_QUERY=?procedural npm run shot`.
  Personajes, perro y armas: `tools/blender/personajes.py` y `tools/blender/armas.py` + `armas2.py` (`-- todas <ruta completa a modelos>`), con el taller `personaje_lib.py` (los personajes llevan textura horneada dentro del .glb: color, relieve y material; `CV_TEXTURA=1024` para probar más rápido); íconos de la mochila: `tools/blender/objetos.py` (y `armas.py` con tercera carpeta `img/objetos`); retratos del HUD: `personajes.py` con cuarta carpeta `img/retratos`. Fotos de estudio para comparar: `node tests/acabado.js <carpeta>`. Los zombis no usan Blender: `js/juego/zombis-motor.js` funde sus diseños en piel suave.
- Si cambias algo que esas pruebas no cubren, agrega una prueba nueva en `tests/regresion.js` (una función por prueba en `PRUEBAS`).
- Sé honesto: di qué probaste y qué no.

## Al terminar
1. Escribe la nota de cierre al final de la sección 10 del `ROADMAP.md`: `### fecha · autor · título` y **Hecho**, **Verificado**, **No probado**, **Siguiente paso exacto** (usa las notas anteriores como modelo). Si ya hay más de 3 notas en el ROADMAP, **mueve la más antigua a `docs/historial.md`**.
2. Actualiza "Siguiente paso exacto" en la cabecera del ROADMAP.
3. Haz commit indicando qué IA lo hizo, por ejemplo "Codex (1): …".
4. Pregúntale al usuario cómo se siente el juego.
