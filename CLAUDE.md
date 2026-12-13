# Metrorunners (web) — contexto para Claude Code

> **Las reglas están en `ESTANDAR.md`**; el estado, en `ROADMAP.md`. Este archivo solo trae contexto técnico. Para ubicar código: `docs/MAPA.md`.

RPG 3D cyberpunk apocalíptico de Matías, ambientado en **Maipú (Santiago, Chile)**. Juego web en **Three.js r128**, con entrada en `index.html`, estilos en `css/game.css`, lógica en `js/core/`, `js/mundo/` y `js/juego/` (scripts clásicos que comparten el ámbito global; el orden de carga en `index.html` importa) y biblioteca local en `vendor/three.min.js`. Responde siempre en **español**, con honestidad sobre lo que no se probó en su máquina, y termina preguntándole cómo se siente el juego en sus palabras.

(La carpeta `Documents/cyber-vet` es un intento anterior en Godot 4; no se usa.)

## Visión del juego
- Mundo persistente, hasta 4 jugadores (por ahora solo). Profesión al nivel 8 (médico, veterinario, ingeniero, artista). Combate estilo Diablo con mobs en campamentos (estilo MU/WoW).
- Cada jugador tendrá un **departamento ampliable** (Torre Maipú, piso 3, puerta turquesa).
- Movimiento rápido y acrobático, con sensación de "élite": carrera con carga e inclinación tipo rugby, plantadas laterales en los cambios de dirección, agarre al piso (IK de pies).
- Teclado+mouse y mando. Tercera y primera persona (V).
- Estilo visual objetivo: `references/personaje_objetivo_visual.png` (personaje) y `references/render_objetivo_ambiente.png` (ambiente). Noche, lluvia, pavimento mojado con reflejos, focos militares, incendios, humo.
- **Contenido:** sin marcas registradas; el memorial de DDHH de la plaza **no se incluye** (en su lugar: trincheras, barricadas, escombros). No mostrar cosas que aún no están bien hechas (por eso **los autos están desactivados**: `carAt`/`truck`/`tank` hacen `return`).

## Mapa (v0.29)
- Calcado de `references/mapa_maipu_referencia.png`: **1 px = 1,4 m**, origen (0,0) = cruce Av. Los Pajaritos × Av. 5 de Abril (px 737,432). Mundo: x −1045..900, z −610..475 (norte = −z).
- Con **M** se abre el mapa grande; **R** superpone la imagen de referencia para comparar el calce.
- Hitos: Plaza de Maipú (x 16..431, z −230..−20) con búnker de metro (312,−66), base de mando en la glorieta (405,−112), acceso de metro en el cruce (44,−40); Templo Votivo fortificado (≈ −890,15, anillo centrado en −845,20); Municipalidad, Teatro, Bomberos (Chacabuco), Mercado, Piscina; Estadio (571,−472); campus UDLA/instituto al oriente; centro comercial y urgencias en Monumento × 5 de Abril; Torre Maipú (−81.5,−229) con 7 pisos × 4 departamentos.
- Barrios generados por grilla (`gridFill`/`fillBlock`): casas de 1–2 pisos con puertas, blocks de 4–10 pisos, ~25% destruidos.

## Arquitectura del código (buscar por nombre)
- **Render:** resolución interna `RW,RH` (por defecto la del monitor con tope 2560×1440, `ajustarRes`, selector `#res`), post-proceso propio (bloom + grading), reflejo planar `renderReflection` + `wetMat`.
- **Geometría estática en lotes:** `quad/box/rbox/gable/flat/topq/stack/slab` acumulan en `BATCH` y `flushBatches()` crea un mesh por material y por trozo de 500 m. Claves de material:
  - `r|0xRRGGBB` hormigón con textura (`TX_CONC`), `p|` baldosa (`TX_PAVE`), `q|` teja (`TX_TILE`), `g|` pasto/follaje (`TX_GRND`) → color por vértice.
  - `e|` emisivo plano, `x|col|op` brillo aditivo, `w|estilo` fachada con ventanas (`winTex`, 4×4 vanos de 3 m), `t|LETRA|#col` letra chica en chapa. **Sin carteles de texto en el mundo** (pedido de Matías): orientar con marcas chicas pintadas.
  - Los UV se calculan en `quad` según el tamaño real (escala consistente con el personaje: piso = 3 m).
- **Colisiones:** `addBox` → AABB en `boxes` + grilla espacial (`qBoxes`, celdas de 8 m). Física en `physics()`.
- **Efectos dinámicos:** `fire`, humo (`SMOKE`), focos (`beam`/`BEAMS`), parpadeos (`blinker`), cruz del templo (`CROSS`) → se animan en `updFX`.
- **Luces:** `lightAt` registra fuentes; `updLights` usa un pool de 6 PointLights cercanas.
- **Zonas:** `DIS` + `districtAt` (niebla/ambiente por barrio, `updZone`), `inSafe` (zona sin agresión).
- **Mobs:** `CAMPS`/`addCamp`, `updCamps`, `spawnMob`, `updEnemy` (aggro, correa, regreso, respawn).
- **Interiores:** `annex` (locales entrables), `room`, `buildTorre` (ascensor E/Q: `goFloor`), `USE` (interacción con E), `INTR` (sin lluvia adentro).
- **Puertas:** `js/mundo/puertas.js` (número fijo por puerta, estado en `PUE.sala.est`, choque con `b.pu` en `qBoxes`, llaves, daño; también corre en el servidor) y `js/juego/puertas-vista.js` (modelos repetidos, animación, sonido, aviso de E).
- **Personaje:** esqueleto de grupos `crearCuerpo` movido por código (`poseCharacter`, IK de pies `footIK`); la piel es una malla con pesos hecha en Blender (`pielGLB`, `modelos/p_<vocación>.glb`, `tools/blender/personajes.py`), con respaldo por código (`PR.VOC`, `?procedural`). Armas: `ARMAS3D` + `modelos/a_<id>.glb`.
- Para depurar: `window.__cv` expone `st, cam, P, boxes, CAMPS, USE, ANX, FIRES, BEAMS, MR, renderer...`.
