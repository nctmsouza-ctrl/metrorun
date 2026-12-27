# Técnico

Juego web en **Three.js r187** (`vendor/three.min.js`, un solo archivo clásico con el global `THREE`). Scripts clásicos que comparten el ámbito global: **el orden en `index.html` importa**. Entrada `index.html`, estilos en `css/`, lógica en `js/core/`, `js/mundo/` y `js/juego/`, números en `js/config.js`. Contratos entre archivos: `INTERFACES.md`.

**Three.js:** `npm run three` arma `vendor/three.min.js` desde `node_modules/three`. `tools/three/entrada.js` guarda lo que mantiene la imagen de la Alfa (fuerza y caída de las luces, una sola UV por material) y la luz en espacio lineal (`luz.js`, ver `arte-y-sonido.md`) y `tools/empaquetar-three.js` los parches al código de Three. Si una versión nueva mueve algo de eso, el armado falla y dice qué línea. En `onBeforeCompile`: `vUv` sigue valiendo en el fragmento; el color difuso es `material.diffuseContribution` y la salida, `#include <opaque_fragment>`.

**Herramientas libres:** N8AO (CC0) va dentro de `vendor/three.min.js` y es una opción de la oclusión en el panel (T); la de fábrica sigue siendo la propia. No se sumaron: three-mesh-bvh (el juego no usa `Raycaster`; los choques van por cajas y grilla), KTX2 (pesa más que AVIF y `modelos.js` ya está casi en su tope de 22 MB), Rapier (medido en dic. 2026: las 310 mil cajas del mapa real pesan unos 430 MB, 2 s de armado y 40 ms por cuadro) ni gltf-transform (`npm run modelos` ya comprime y arma versiones livianas). recast-navigation tampoco: se midió (dic. 2026) y el buscador propio (`pesadillas-ruta.js`) llega casi igual en los mobs chicos (2 a 3 puntos menos) y mejor en los grandes y jefes, sin los ~2 s de armado por cada ancho de cuerpo en solo un sector de 460 m. Para volver a medir: `node tests/navegacion.js 40 centro`.

## Comandos
- `npm i` y `npx playwright install chromium`, una vez.
- `npm start` → http://127.0.0.1:3000 (el de Matías: `PORT=3001`).
- `npm run test:rapido` en cada cambio; `node tests/regresion.js <nombre>` para una prueba de navegador; `npm run red` para la red; `npm test` solo en versiones grandes.
- `node tests/dibujos.js [plaza|calle|templo|pm01]` cuenta llamadas, triángulos y memoria, y compara la imagen con la sombra completa; no mide tiempo. Plaza al 2026-12-20: 658 llamadas (antes 1.473).
- `node tests/tiempos.js [plaza|calle|templo|noche|pm01] [--pruebas] [--prof] [--perfil]`: milisegundos de cada parte del cuadro a 2K, en la tarjeta y en el procesador. Solo sirve en el PC y con nadie jugando.
- `node tests/tirones.js [--sincine] [--menu]`: abre una partida nueva y anota cada cuadro lento del menú, la cinemática y la huida, con su causa. Los milisegundos, solo en el PC; `node tests/preparar.js` cuida que los arreglos no se echen atrás.
- `node tests/caminata.js [--dir copia] [--modesto]`: tirones en la calle y al entrar y salir del metro, siempre por el mismo camino; `--modesto` frena el procesador 2,5 veces y dibuja a 1080p.
- **Al abrir el juego:** un mueble de Blender que se repite se pide con `muebleGLB` (una malla y un material para todos). Los programas de una escena entera van con `compilaTramos`, y mientras el menú o el negro la tapan se dibuja con `puertaDeAPocos` (`CONFIG.mundo.estrenoMs`).
- **Si algo se cae jugando** la partida sigue y queda anotado en `fallas.log`, en la carpeta del juego del PC que hace de servidor (no va a GitHub). Al revisar un error de Matías, leerlo primero. Cada parte del cuadro (`CUADRO_MUNDO` y `CUADRO_VISTA`, `js/core/bucle.js`) y del paso del servidor corre con `cuida()`; lo nuevo que se sume ahí va igual. En las pruebas de escena chica el servidor no perdona la falla. `sim/registro.js`, `js/core/fallas.js`, `node tests/fallas.js`
- **Lo que aparece a media partida** (criatura, jefe, traje, efecto) se pide con `_trajeArchivo`, se deja listo con `await prepara(o)` (`js/core/preparar.js`) y recién entonces se muestra. Así la malla y las imágenes se abren en otro hilo y la tarjeta arma sus programas sin detener el juego. Lo de la intro va en `introPrecarga` (`intro-cuadrilla.js`). Sus jefes nacen ya en la espera en negro, y `introEnsaya` dibuja ahí una vez todo lo que hay a `CONFIG.intro.ensayo` metros, aunque esté escondido o a la espalda: nada sube a la tarjeta en el primer cuadro de la escena. Lo que nadie previó lo atrapa `js/core/puerta.js`: una pieza que la tarjeta aún no sabe dibujar no se dibuja hasta estar armada, en vez de pegar el cuadro.
- **Lo quieto no se visita**: un lote de la ciudad va directo en `scene`, sin hijos y con `matrixAutoUpdate=false`; `escena-lista.js` le pasa a Three solo lo que se mueve y lo quieto que cabe en la imagen. Si se mueve, `updateMatrix()` o `matrixWorldNeedsUpdate=true`. Las armas se abren desde el menú (`vistaPrevia.montar`) y los ecos de a uno (`_armSalida`).
- `node tests/bots.js [calle|grupos|techos|intro|trepan|jefes|jugador]`: criaturas, jefes y un jugador a lo loco que recorren el mapa real; falla si alguna queda trabada, flotando, metida en un muro, encima de otra o da un tirón (10 s, en `test:rapido`).
- `npm run mapa` regenera `docs/MAPA.md`. `npm run check` revisa sintaxis y nombres repetidos.
- Blender: `"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P tools/blender/<guion>.py -- …` y luego `npm run modelos` (piden ffmpeg) o `npm run trajes <nombre>`. `CV_TEXTURA=1024` para probar rápido.

## Pruebas nuevas
Van en `PRUEBAS` de `tests/regresion.js` y usan la **escena chica** (`?prueba`: suelo plano, sin Maipú ni modelos). Lo que falte se pide en `ZONAS` (`modelos`, `tunel`, `puertas`). Las de `COMPLETAS` abren el Maipú real. En red: `escenaChica('modelos')` (`tests/puertos.js`) antes de cargar el servidor.

## Cómo está armado
- **Imagen:** resolución interna `RW,RH` (tope 2560×1440, `ajustarRes`), postproceso propio y reflejo plano (`renderReflection`, `wetMat`).
- **Sombra del sol:** `js/core/sombras.js` guarda la de la ciudad quieta y en cada cuadro solo dibuja la de lo que se mueve; se rehace cada 1° de sol o 2 m. Un lote de `BATM`/`ALODM` que se mueva o se apague de cerca debe quedar fuera de `sombrasFijas`.
- **Nunca stencil en la imagen de la escena (`rtS`):** con suavizado de bordes, en Windows esa parte baja al procesador y vuelve en cada cuadro. Quitarla (2026-12-23) llevó la plaza a 2K de 38 a 104 fps con la misma imagen.
- **Lotes quietos en una sola orden** (2026-12-24, calle a 2K de unos 42 a 51 fps junto con el alivio de rutas y animación): `juntarBufer` (`js/mundo/lotes-juntos.js`) guarda en los mismos búferes los lotes de ciudad y edificios que comparten material, y el parche de `renderObjects` (`tools/empaquetar-three.js`) manda los seguidos en un `multiDraw`. Cada lote sigue siendo su malla: ocultar, sombra y orden no cambian. No llamar `dispose()` a la geometría de uno: comparte búferes con los demás.
- **Nunca `transmission` en un material:** Three dibuja toda la ciudad otra vez por cada cuadro. El vidrio de las gafas (`matCristal`) hace la misma cuenta con mezcla normal.
- **Geometría en lotes:** `quad/box/rbox/gable/flat/topq/stack/slab` acumulan en `BATCH`; `flushBatches()` crea una malla por material y trozo de 500 m. Claves: `r|` hormigón, `p|` baldosa, `q|` teja, `g|` pasto, `e|` emisivo, `x|col|op` brillo, `w|estilo` fachada, `t|LETRA|#col` letra chica.
- **Choques:** `addBox` → `boxes` más una grilla de 8 m (`qBoxes`). Física del jugador en `physics()`; resbala solo en dientes de hasta 28 cm, así que un muro en curva o diagonal va en dientes de 25 como máximo. Las criaturas: `js/juego/cuerpos.js` (gravedad, techos, escalones, saltos y esquive; números por tamaño en `CONFIG.cuerpos`), llamado desde `moveEnemy`. Los cuatro jefes de `jefe-*.js` siguen con `ariTopa`.
- **Efectos:** `fire`, humo, focos (`beam`) y parpadeos se animan en `updFX`. `updLights` reparte 6 luces cercanas.
- **Interiores:** `annex`, `room`; interacción con E en `USE`; sin lluvia adentro en `INTR`.
- **Puertas:** `js/mundo/puertas.js` (número fijo, estado en `PUE.sala.est`, también en el servidor) y `js/juego/puertas-vista.js`.
- **Personajes:** huesos movidos por código (`poseCharacter`, `footIK`) y malla con pesos hecha en Blender. Armas: `ARMAS3D`.
- **Modelos en el juego:** `npm run modelos` los comprime dentro de `modelos/modelos.js`; los `.glb` no se achican a mano. Los `.glb` del juego traen posiciones comprimidas: importados tal cual en Blender salen aplastados.
- **Depurar:** `window.__cv` expone `st, cam, P, boxes, USE, renderer…`. **F4** dibuja cajas de choque, cuerpos, rutas y la grilla pisable de la criatura más cercana (`js/juego/depurar-fisica.js`).

## Medidas
1 unidad = 1 m. Norte = −z. Origen = cruce de Pajaritos con 5 de Abril. Un piso = 3 m.
