# Cyber-Vet · instrucciones para agentes de IA (Codex, Cursor, Copilot, Jules y otros)

Este proyecto se trabaja por turnos con varias IA (Claude, Gemini, Codex…). Nadie recuerda conversaciones anteriores: todo está escrito en el repositorio.

## Antes de empezar
1. **Lee `CLAUDE.md` completo.** Es la fuente de verdad de reglas y contexto técnico (vale para cualquier IA, no solo Claude).
2. **Lee `ROADMAP.md`**, sobre todo las últimas notas de la sección 10. Haz el **siguiente paso exacto** que indica, o lo que el usuario te pida, y nada más.
3. **No reabras decisiones** de la sección 12 del ROADMAP (solo PC, personajes Vóxel HD, cámara tipo WoW…) sin preguntarle al usuario.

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
- `npm start` abre el servidor en http://127.0.0.1:3000 (usa 127.0.0.1: en "localhost" puede quedar una versión vieja guardada en caché).
- `npm test`: revisa la sintaxis y luego corre las pruebas de `tests/regresion.js` (abrir por archivo, exploración, campaña hasta la estación 2 y HUD con jefes). Levanta su propio servidor; no hace falta tener nada abierto. **Mira las fotos** en `tests/out/regresion/`.
- Si cambias algo que esas pruebas no cubren, agrega una prueba nueva en `tests/regresion.js` (es una función por prueba en `PRUEBAS`).
- Sé honesto: di qué probaste y qué no.

## Al terminar
1. Escribe la nota de cierre al final de la sección 10 del ROADMAP: fecha, autor y título; **Hecho**, **Verificado**, **No probado** y **Siguiente paso exacto** (mira las notas anteriores como modelo).
2. Haz commit indicando qué IA lo hizo, por ejemplo "Codex (1): …".
3. Pregúntale al usuario cómo se siente el juego.
