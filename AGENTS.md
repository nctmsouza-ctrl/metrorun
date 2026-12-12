# Metrorunners · para agentes de IA (Claude, Gemini, Codex…)

Lee `ESTANDAR.md` (las reglas) y `ROADMAP.md` (estado y siguiente paso). Haz lo pedido y nada más.

## Leer poco
- Para ubicar código usa `docs/MAPA.md` y abre por rango de líneas.
- No leas `vendor/`, `modelos/`, `node_modules/`, `tests/out/`, `docs/archivo/`, `prototipos/`, imágenes ni `package-lock.json`.
- `CLAUDE.md` solo si necesitas contexto técnico.

## Comandos
- `npm i` y `npx playwright install chromium`, una vez.
- `npm start` → http://127.0.0.1:3000 (en "localhost" puede quedar una versión vieja en caché).
- `npm run test:rapido`: sintaxis, simulación y colocación (segundos).
- `node tests/regresion.js <nombre>`: una sola prueba de navegador. Las nuevas van en `PRUEBAS`.
- `npm run red`: servidor y dos navegadores (~2 min). Al tocar física, entrada, `sim/`, `js/core/red*.js` o `js/juego/red-otros.js`. El movimiento va en `physics` o `redPaso`: corren igual en servidor y navegador.
- `npm test`: todo. Una vez antes de unir a main.
- `npm run mapa`: regenera `docs/MAPA.md`.
- `npm run recorrido` y `npm run shot`: fotos, solo si Matías las pide.

## Modelos (Blender, sin servicios pagados)
`"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P tools/blender/<guion>.py -- …` y luego `npm run modelos`.
Guiones: `personajes.py` (cuarta carpeta `img/retratos`), `armas.py` + `armas2.py` (`-- todas <ruta completa a modelos>`, tercera carpeta `img/objetos`), `objetos.py`, `escombros_piloto.py`. `CV_TEXTURA=1024` para probar rápido. Los zombis no usan Blender.

## Al terminar
Actualiza `ROADMAP.md`, haz commit diciendo qué IA fue ("Claude (25): …") y pregúntale a Matías cómo se siente el juego.
