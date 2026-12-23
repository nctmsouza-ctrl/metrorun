# Interfaces explícitas entre sistemas

Los archivos en `index.html` son scripts clásicos con ámbito global compartido. Esta tabla fija el contrato público entre capas (verificado por `tests/check.js`).

| Capa | Archivos clave | Expone (contrato público) | Consume de otras capas |
|---|---|---|---|
| Config y datos | `js/config.js`, `js/juego/botin.js`, `js/backpack.js` | `CONFIG`, `LOOT_TABLES`, `lootTableFor`, `rollLoot`, `createMetroBackpack` | `st`, `hpMax`, `enMax`, `toast` |
| Core y Escenas | `arranque.js`, `render.js`, `contacto.js` (sombra de contacto), `haces.js` (aire con volumen), `rebote.js` (luz que rebota; su cuenta corre aparte en `rebote-obrero.js`), `postproceso.js`, `entrada.js`, `fisica.js`, `camara.js`, `audio.js`, `escenas.js`, `bucle.js`, `red-comun.js`, `red-tiros.js` (qué tiros y golpes valen), `red-bultos.js` (bultos de la sala), `red-enemigos.js` (enemigos en red: servidor y navegador), `red.js` (menú en `js/juego/menu.js`; túnel de internet en `sim/tunel.js`) | `scene`, `camera`, `renderer`, `setRes`, `readInput`, `physics`, `updCamera`, `updAmbient`, `setFP`, `tone`, `renderPost`, `createSceneManager`, `escenas`, `simRnd`, `simRR`, `simSemilla`, `SIN_DIBUJO`, `enRed`, `efectosMudos`, `VOCACIONES`, `redPaso`, `redLeer`, `redPoner`, `red` | `CONFIG`, `st`, `cam`, `P`, `GS`, `boxes`, `qBoxes`, `enemies`, `createMetroBase`, `backpack`, `hud` |
| Mundo | `texturas.js`, `nivel.js`, `cielo.js`, `ciudad*.js`, `maipu-datos.js`, `arquitectura*.js`, `muebles*.js`, `manzanas.js`, `calles.js`, `maipu*.js`, `metro-base.js` | `boxes`, `qBoxes`, `addBox`, `DIS`, `MAIPU_DATA`, `MAIPU_MAP`, `MR`, `ANX`, `USE`, `INTR`, `FIRES`, `BEAMS`, `ALODM`, `DUS`, `inRoad`, `tpTo`, `createMetroBase` | `scene`, `st`, `cam`, `toast`, `CONFIG`, `escenas`, `lootTableFor` |
| Juego y Enemigos | `estado.js`, `personajes*.js`, `enemigos-motor.js`, `pesadillas*.js`, `zataques.js`, `particulas.js`, `avisos.js`, `aire.js`, `infeccion.js`, `enfermeria.js`, `infeccion-vista.js`, `taller.js`, `taller-vista.js`, `combate.js`, `armas.js`, `hud.js`, `ciclo-aire.js`, `ciclo-base.js`, `red-otros.js` | `crearCuerpo`, `animarCuerpo`, `CUERPO`, `otros`, `crearJugador`, `players`, `addPlayer`, `removePlayer`, `prog`, `st`, `cam`, `GS`, `hpMax`, `enMax`, `dmgMul`, `respawnAt`, `zModel`, `zInfo`, `zAnimate`, `zCorpse`, `updCorpses`, `zClearCorpses`, `ZA`, `puff`, `toast`, `popup`, `updCombat`, `AR`, `ARMAS`, `ARMAS3D`, `armasDe`, `vestirArma`, `empunar`, `disparar`, `dispararArma`, `recargar`, `armasEntrada`, `updArmas`, `hitEnemy`, `removeEnemy`, `enemies`, `hud` | `scene`, `camera`, `CONFIG`, `boxes`, `eOverlap`, `backpack`, `escenas` |

## Contrato del Gestor de Escenas (`js/core/escenas.js`)

Toda escena registrada (`escenas.register(id, desc)`) declara su grafo y entorno sin ramificaciones dispersas en el motor:
- `scene`, `background`, `fog` (`{ color, density }`), `envMap` (`ENV_CITY` / `ENV_METRO`), `indoor`, `weather`, `combat`, `persistent`
- `colliders` / `queryBoxes(x0, x1, z0, z1, out)` y `interactables` (`USE`)
- `update(dt)`, `onEnter`, `onExit`, `onRespawn`, `minimap`, `hudLabel`, `dispose`
- Escenas activas integradas: `"superficie"` (Plaza de Maipú) y `"metro-pm01"` (Refugio Metro PM-01). Las escenas persistentes no se destruyen al cambiar; `disposeSceneResources` protege siempre mapas PBR y `envMap` compartidos contra fugas o descargas accidentales de VRAM.

