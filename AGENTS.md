# Metrorunners · para agentes de IA (Claude, Gemini, Codex…)

Lee `ESTANDAR.md` (las reglas) y `ROADMAP.md` (estado y siguiente paso). Haz lo pedido y nada más.

## Leer poco
- Para ubicar código usa `docs/MAPA.md` y abre por rango de líneas.
- No leas `vendor/`, `modelos/`, `node_modules/`, `tests/out/`, `docs/archivo/`, `prototipos/`, imágenes ni `package-lock.json`.
- `CLAUDE.md` solo si necesitas contexto técnico.

## Comandos
- `npm i` y `npx playwright install chromium`, una vez.
- `npm start` → http://127.0.0.1:3000 (en "localhost" puede quedar una versión vieja en caché).
- `npm run test:rapido`: la de todos los días (~3 min): reglas en Node más el navegador en la escena chica.
- `node tests/regresion.js <nombre>`: una sola prueba de navegador (2 a 10 s). Las nuevas van en `PRUEBAS` y usan solas la **escena chica**: `?prueba`, suelo plano con las coordenadas de siempre, un muro en (50,24), sin Maipú, sin modelos y a 180p.
  - Si necesita algo más se pide solo eso: `ZONAS` (`modelos`, `torre`, `plaza`, `feria`, `centro`, `barrios`). `COMPLETAS` es solo para lo que revisa Maipú entero o la escena del menú.
  - En red: `escenaChica('torre,plaza')` (`tests/puertos.js`) antes de cargar el servidor; los dos navegadores van al mismo mapa.
- `npm run red`: servidor y dos navegadores (varios minutos; mejor `node tests/red-<tema>.js`, la de lo tocado). Al tocar física, entrada, `sim/`, `js/core/red*.js` o `js/juego/red-otros.js`. El movimiento va en `physics` o `redPaso`: corren igual en servidor y navegador.
- `npm test`: todo, con Maipú entero donde hace falta. Solo en versiones grandes.
- `npm run mapa`: regenera `docs/MAPA.md`.
- `npm run recorrido` y `npm run shot`: fotos, solo si Matías las pide.

## Modelos (Blender, sin servicios pagados)
`"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P tools/blender/<guion>.py -- …` y luego `npm run modelos`.
Guiones: `personajes.py` (cuarta carpeta `img/retratos`), `armas.py` + `armas2.py` (`-- todas <ruta completa a modelos>`, tercera carpeta `img/objetos`), `objetos.py`, `escombros_piloto.py`. `CV_TEXTURA=1024` para probar rápido. Las Pesadillas: `tools/blender/pesadillas/todas.sh` y luego `npm run trajes t_p_`.

## Al terminar
Actualiza `ROADMAP.md`, haz commit diciendo qué IA fue ("Claude (25): …") y pregúntale a Matías cómo se siente el juego.
