# Metrorunners · reglas para Cline

Responde a Matías en español, corto y sin jerga: qué cambió, qué falta, cómo probarlo. `AGENTS.md` ya viene cargado.

## Gastar poco crédito
- Una tarea, un tema. Lee solo `docs/INDICE.md`, el doc del tema y las líneas que hagan falta.
- Ubica código con `graphify def NOMBRE` o `graphify callers NOMBRE`, o buscando en `docs/MAPA.md` (nunca entero). Si el mapa quedó viejo: `graphify update .`
- No abras modelos, imágenes, audios, `vendor/` ni `docs/archivo/`, tampoco por consola.
- Prueba solo lo tocado: `node tests/regresion.js <nombre>`. `npm run test:rapido` (unos 3 min) antes de subir; `npm test`, solo si Matías lo pide.
- Si dos intentos no resuelven algo, para y cuéntale qué viste.

## Cuidado
- El juego corre en `localhost:3001` y puede haber un amigo dentro: no lo cierres ni reinicies sin el sí de Matías. Lo del navegador llega con F5; si cambia algo del servidor o `RED_VERSION`, dile que hay que reiniciar.
- `Metrorunners.bat` reinicia el 3001 si hay un commit más nuevo que el servidor: hacer un commit y abrirlo corta a quien esté jugando.
- **Pregunta antes de** borrar algo sin respaldo, gastar dinero, sacar algo del juego o decidir la estación final.
- Commits con archivos por nombre, nunca `git add -A`. Nada de `git stash`, `reset --hard`, `clean` ni `checkout` sobre cambios sin guardar.
- Hay un cambio sin subir (armas de los trajes en los alijos; lista en `docs/para-cline.md`). No lo subas a GitHub hasta que Matías lo diga, ni lo pierdas.
- El repo es público: sin claves, datos privados ni los audios que `.gitignore` deja fuera.

## Gusto de Matías
- Calidad AA. Él juzga jugando y su opinión manda. Nada a medias, y nada que no pidió.
- Todo funciona en red, de 1 a 6 personas. Meta: 100 fps en 2560×1440 (RTX 4060) sin bajar los gráficos.
- Pantalla limpia, colores gastados, sin neón.

Antes de proponer o diseñar algo, o de retomar trabajo pendiente, lee `docs/para-cline.md` (descartados, qué falta y ramas) y `docs/vision.md`.
