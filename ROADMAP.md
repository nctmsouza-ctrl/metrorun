# CYBER-VET · BAJO TIERRA — Plan maestro

> Documento vivo. Toda sesión (Claude, otra IA o tú) parte leyendo esto y termina actualizándolo.
> **Siguiente paso exacto:** probar en PC (`http://127.0.0.1:3000`) el movimiento en puertas/rampas, el zoom con rueda y suavizado de cámara, el panel de sonido/destrabe (`T`) y el nuevo audio ambiental en superficie, interiores y Refugio PM-01; luego decidir si seguir con mecánicas de exploración (botín/filtro) o integración de modelos `.vox`/3D externos.
> **Alcance actual:** solo Plaza de Maipú + Refugio Metro PM-01 (decidido el 2026-12-08; campaña lineal eliminada en Fase A).
> **Plataforma:** solo PC (decidido el 2026-12-07). **Personajes:** Vóxel HD (decidido el 2026-12-07, ver sección 12).

---

## 1. La visión en una frase

*Santiago colapsó. La gente vive en las líneas de metro. Tú partes en la estación Plaza de Maipú y cada salida a la superficie es una apuesta: llegar lejos, sacar loot y volver antes de que se acabe el filtro.*

### Tres pilares (toda idea nueva debe servir a uno)

1. **El hogar bajo tierra.** La estación es tu base y **cambia a la vista** a medida que la mejoras: de un andén oscuro a un barrio con mercado, huerto y clínica.
2. **La salida arriesgada.** La superficie es hostil y limitada. Cada expedición tiene una tensión clara: *¿sigo o vuelvo?*
3. **La red como progreso.** El mapa de líneas es el menú del juego. Cada estación conquistada es un capítulo nuevo con su propio escenario.

### Tono

Neón sobre oscuridad, lluvia, humo y chatarra reaprovechada. Esperanza comunitaria en la estación y peligro silencioso arriba. Nada de marcas reales: se usan nombres de estaciones, pero la señalética, los logos y los colores de línea son propios. Sin memoriales DDHH. Sin autos.

---

> **Archivos de consulta (leer solo si la tarea lo pide):**
> - `docs/ROADMAP-diseno.md` — diagnóstico, ideas (3.x), estaciones, arquitectura objetivo y riesgos (secciones 2–5 y 7).
> - `docs/PROTOCOLO.md` — protocolo largo para trabajar con varias IA (sección 8).
> - `docs/historial.md` — notas de cierre antiguas (sección 10).
> - `docs/MAPA.md` — mapa de código: qué archivo toca cada tipo de cambio.

---

## 6. Plan por fases

Regla: **cada fase deja el juego jugable**, termina con verificación y se cierra con un commit.

### Fase 0 · Cimientos previos (completada)
- [x] `vendor/three.min.js` local sin internet, separación modular en `js/core/`, `js/mundo/` y `js/juego/`, contratos en `docs/INTERFACES.md`, perillas en `js/config.js`, niveles de calidad y persistencia base `GS` (`cv_gs_v1`).

### Fase A · Limpieza y arquitectura base (completada)
- [x] A.1 Eliminar la campaña lineal heredada (`campaign*.js`), arenas cerradas, selector de 6 personajes y pantallas de fin de campaña.
- [x] A.2 Eliminar código muerto y sobrantes sin uso: funciones vacías de autos (`carAt`/`truck`/`tank`/`parkCars`), controles táctiles (`tactil.js`, `TOUCHDEV`, `TCH`) y láminas crudas en `src/` (~3,7 MB).
- [x] A.3 Independizar el refugio **Metro PM-01** (`js/mundo/metro-base.js`) bajo un **Gestor de Escenas** propio (`js/core/escenas.js`) con fundido suave (`#sceneFade`), colisiones aisladas y preservación total de Plaza de Maipú.
- [x] A.4 Independizar mochila con peso/crafteo (`js/backpack.js`) y tablas de botín (`js/juego/botin.js`), manteniendo intacta la librería de enemigos (`zombis*.js`, `zataques.js`) y retratos (`img/retratos/`).
- **Listo cuando:** el juego arranca directo en Plaza de Maipú, permite bajar a PM-01 y volver sin destruir el mapa, guarda mochila/escena en `GS` y pasa `npm run check` sin restos de campaña ni código táctil.

### Fase B · Núcleo de mapa y datos de Plaza de Maipú (2 a 3 sesiones)
- [x] B.1 Manifiesto limpio de zonas, edificios icónicos y recintos de Plaza de Maipú (nombre, tipo de botín, nivel de peligro, puertas y puntos de interés).
- [ ] B.2 Revisión de alturas, escaleras y accesos en interiores y Torre (corregir FH = 5,6 y puntos atascados).
- [ ] B.3 Mapa/brújula ligera y señalética coherente entre superficie (Plaza Hundida, Comercio, Urgencias, Teatro, Consistorial) y accesos al Metro PM-01.
- **Listo cuando:** cada sector de Maipú tiene identidad, datos claros y recorrido fluido sin fallos de colisión.

### Fase C · Exploración real, inventario y refugio PM-01 (3 a 4 sesiones)
- [ ] C.1 Puntos de búsqueda (`E: REVISAR`) en muebles de casas, tiendas y Urgencias conectados a `LOOT_TABLES` / `rollLoot`, con aviso del perro olfateador.
- [ ] C.2 Filtro de aire, baliza de retorno y radio diegético para dar tensión real a cada salida a la superficie.
- [ ] C.3 Bucle de retorno a Base PM-01: descarga/alijo, crafteo en banco de trabajo, vendedor en la Galería y mejoras visibles de la base (niveles 1 a 3).
- [ ] C.4 Muerte con mochila perdida y recuperable en el punto de caída.
- **Listo cuando:** salir a Maipú, buscar recursos, decidir si volver antes de agotar el filtro y mejorar PM-01 forman un bucle completo y persistente.

### Fase D · Combate y supervivencia en superficie (2 a 3 sesiones)
- [x] D.1 Conectar la librería de enemigos (`zombis*.js`, `zataques.js`) a encuentros por zonas de peligro en Maipú (no en arenas cerradas).
- [ ] D.2 Ajustar armas, munición, sigilo/alerta del perro y balance de daño desde `js/config.js`.
- [ ] D.3 Eventos dinámicos en superficie (tormenta ácida, hordas nocturnas, encargos del tablón de PM-01).
- **Listo cuando:** una expedición de 20 minutos combina exploración, riesgo real de combate y recompensa clara.

### Fase E · Pulido, sonido y expansión (2 a 3 sesiones)
- [ ] E.1 Audio procedural (Web Audio) diferenciado para superficie y refugio PM-01 + altavoz de estación.
- [ ] E.2 NPCs vivos en PM-01 con rutinas simples y mejoras en animaciones Vóxel HD / lector `.vox`.
- [ ] E.3 Modo foto, tutorial ligero, prueba con jugadores y apertura del Túnel Norte hacia la siguiente estación (Santiago Bueras).
- **Hito: primera versión mostrable del Acto 1 (Plaza de Maipú).**


---

## 9. Bugs y pendientes conocidos
- Torre: altura de piso (FH = 5,6) por revisar.
- Rendimiento real: nunca medido en PC.
- Personajes vóxel: FXAA mejorado + filtro lineal HD y balanceo secundario activados por defecto en calidad media (revisar en PC si requiere ajuste fino).

## 10. Notas de cierre de sesión (solo las más recientes; las antiguas están en `docs/historial.md`)

### 2026-12-11 · Gemini (20) — exploración sin avisos de ubicación, carteles comerciales/mall orgánicos y auditoría de estándar de props
Hecho: (1) **Exploración libre sin carteles emergentes que revelen dónde estás** (`js/juego/combate.js`, `js/core/camara.js`, `js/core/escenas.js`, `js/mundo/metro-base.js`, `js/mundo/maipu-torre.js`, `js/juego/hud.js`): eliminados todos los `toast` automáticos al cruzar barrios o hitos (`updZone`), el aviso inicial de bienvenida, los carteles al entrar/salir del Refugio/Galería/Andén/Superficie y los pisos de Torre Maipú, y el reemplazo del rol en el HUD por el nombre de la zona subterránea. (2) **Erradicación de carteles de locales falsos/IA y rediseño orgánico de locales y Centro Comercial** (`js/mundo/arquitectura-partes.js`, `js/mundo/ciudad.js`, `js/mundo/maipu.js`, `js/mundo/maipu-plaza.js`, `js/mundo/maipu-lugares.js`, `js/mundo/maipu-torre.js`): eliminadas de las fachadas las láminas AI de `props.webp`/`props2.webp` (`+ FARMACIA`, `FERRETERÍA`, `ALMACÉN`, `24H MART`, `REFUGIO ↑` y grafiti `BANGER/BENZ`), reemplazadas por cenefas metálicas 3D, soportes de toldo, cajas de letrero apagadas y Cruces Verdes físicas en 3D (`#38ff80`); eliminados los 6 carteles planos gigantes frente a la Plaza y los 5 carteles de locales + `CENTRO COMERCIAL` gigante del mall, reconstruidos con `storeBay()` y `bladeCross()` (cortinas metálicas trabadas, toldos con tensores, tablas sobre vidrios rotos, Cruz Verde 3D en farmacias, mesas/sillas en cafés, bastidor de 5 casetes luminosos dañados/rotos en el coronamiento del mall, pendón rasgado, bolardos doblados y directorio volcado); actualizados los letreros arquitectónicos restantes (`txtTex` 512×128 en metal/esmalte envejecido con remaches y chorreos bajo iluminación real, sin bordes neón ni avisos literales redundantes). (3) **Auditoría de estándar de props** documentada y presentada al usuario con la diferencia entre props elaborados y figuras geométricas básicas candidatas a depuración/reemplazo.
Verificado: `npm run mapa` ✔ (`53` archivos) · `node tests/check.js` ✔ (`0` avisos, todos ≤ 40 KB) · auditoría en Node `vm` con `vendor/three.min.js` real ✔ (`introToasts: []`, `walkToasts: []` en 7 barrios y 9 hitos, `sceneToasts: []`, `floorToasts: []`, `foundBanned: []`, `1.908` mallas con `0` NaN) · `compile_applet` + `lint_applet` ✔.
No probado: recorrido visual WebGL en navegador/Playwright Chromium dentro de este contenedor; queda para revisar visualmente en tu PC las fachadas comerciales, las Cruces Verdes 3D y el nuevo Centro Comercial.
Siguiente paso exacto: confirmar qué props geométricos básicos de la lista depurar o reconstruir primero, y probar en PC (`http://127.0.0.1:3000`) la exploración sin letreros intrusivos, los locales callejeros orgánicos y el Centro Comercial renovado.

### 2026-12-11 · Gemini (21) — controles, física sin atascos, motor de sonido procedural y limpieza de interfaz
Hecho: (1) **Motor de sonido procedural dinámico** (`js/core/audio.js`, `js/core/bucle.js`, `js/core/camara.js`, `js/core/fisica.js`, `js/juego/combate.js`): paisaje sonoro continuo en 3 entornos (lluvia y viento en superficie con truenos lejanos, lluvia amortiguada dentro de edificios, y zumbido de generador diésel + túnel + goteos bajo tierra en Metro PM-01), efectos táctiles diferenciados (`sfx` para pisadas en asfalto/interior/metal, caídas, saltos, deslizamientos, disparos, pulso, perro, impactos, explosiones e interacciones), compresor de salida y persistencia de volumen/silencio (`cv_vol`, `cv_mute`). (2) **Controles y cámara pulidos** (`js/core/entrada.js`, `js/core/camara.js`): tope a picos de movimiento de mouse (`[-120, 120]`) para eliminar giros bruscos de 180°, zoom suave con la rueda del mouse que entra/sale de primera persona en corto alcance y sincroniza el panel `T`, eliminación del teletransporte accidental con la tecla `R` (pasado a botón explícito "Destrabar jugador" en `T`), cierre de ajustes y mapa con `Escape`, y resorte asimétrico de colisión de cámara (`cam.curDist`: entra rápido ante muros/postes y sale suave al despejarse) con piso seguro tanto en superficie como en el andén del Metro (`y = -21`). (3) **Física y colisiones sin atascos** (`js/core/fisica.js`): desatasco automático si una geometría solapa al jugador, deslizamiento suave alrededor de marcos de puerta y esquinas angostas (`NUDGES`), bajada continua de escaleras/soleras/rampas sin "rebotar" en el aire (`stepDown` de `0,38 m`) y umbral de caída profunda bajado a `-45 m`. (4) **Interfaz ordenada y prueba automática** (`index.html`, `js/juego/hud.js`, `tests/regresion.js`): controles de volumen, silencio y botón "Destrabar jugador" en `#panel`, pausa automática limpia al abrir ajustes (`T`) o mapa (`M`), eliminación de escrituras DOM desperdiciadas en `#spd`/`#st` ocultos, y nueva prueba `audioYControles` en `tests/regresion.js`.
Verificado: `npm run mapa` ✔ (`53` archivos) · `node tests/check.js` ✔ (`0` avisos, todos los archivos ≤ 40 KB) · simulación completa en Node `vm` con `vendor/three.min.js` real ✔ (persistencia de volumen/silencio, `17` efectos `sfx` y transición de audio superficie/base/andén, tope de picos de mouse `dYaw = 0,336`, zoom con rueda, `KeyR` sin reinicio, `KeyT` pausa y `Escape` cierra, botón "Destrabar jugador" devuelve a `(24, 12)`, bajada de rampa con `0` cuadros en el aire, deslizamiento en marcos de puerta, desatasco desde solape, corrida diagonal contra muros sin subir al techo `maxY = 0,15`, y cámara segura sobre el piso del andén del Metro) · `compile_applet` + `lint_applet` ✔.
No probado: audición real en parlantes/audífonos y recorrido interactivo en navegador con WebGL/Playwright Chromium dentro de este contenedor; queda para sentir controles, cámara y mezcla de audio directamente en tu PC.
Siguiente paso exacto: probar en PC (`http://127.0.0.1:3000`) el movimiento en puertas/rampas, el zoom con rueda y suavizado de cámara, el panel de sonido/destrabe (`T`) y el nuevo audio ambiental en superficie, interiores y Refugio PM-01; luego decidir si seguir con mecánicas de exploración (botín/filtro) o integración de modelos `.vox`/3D externos.

### 2026-12-11 · Codex (1) — mapas PBR dedicados para asfalto y baldosa del Metro
Hecho: generados `img/tex/asfalto-rough.webp` y `img/tex/baldosa-metro-rough.webp` en WebP de 512×512. El asfalto conserva variación de pavimento seco y zonas lisas para charcos; la baldosa separa caras cerámicas y juntas/suciedad. Se conectaron al PBR existente en `js/mundo/texturas.js` y `js/mundo/metro-base.js`, con fallback procedural también a 512×512 y sin añadir polígonos.
Verificado: `npm run check` ✔ (53 archivos) · `npm test` ✔ (archivo, exploración, refugio PM-01, HUD, movilidad, calidad, manifiesto de Plaza de Maipú, campamentos y audio/controles) · captura/regresión visual sin errores.
No probado: rendimiento y comparación visual en tu PC.
Siguiente paso exacto: probar en PC (`http://127.0.0.1:3000`) el movimiento en puertas/rampas, el zoom con rueda y suavizado de cámara, el panel de sonido/destrabe (`T`) y el nuevo audio ambiental; luego decidir si seguir con botín/filtro o integración de modelos `.vox`/3D externos.

### 2026-12-11 · Codex (2) — soporte para mando Xbox 360 cableado
Hecho: ampliado js/core/entrada.js con Gamepad API robusta para el mando Xbox 360: LS mueve, RS controla cámara, A salta, B desliza, X/RB sprint, D-pad arriba usa, abajo mochila, izquierda mapa, Start ajustes; RT/LT/Y/LB activan las cuatro habilidades. Se añadieron detección de conexión/desconexión y mensajes HUD. js/core/bucle.js ejecuta las acciones del mando y index.html muestra el esquema.
Verificado: npm run check ✔ (53 archivos) · npm test ✔ (incluye la nueva prueba gamepad, además de exploración, refugio PM-01, HUD, movilidad, calidad, manifiesto, campamentos y audio/controles).
No probado: el mando físico en tu PC; se probó la asignación completa con un gamepad emulado en Chromium.
Siguiente paso exacto: probar el mando Xbox 360 conectado por USB en http://127.0.0.1:3000; si el eje de cámara queda muy rápido o lento, ajustar la sensibilidad del stick derecho.

## 11. Decisiones abiertas (para ti)
1. **¿Quién es el protagonista?** ¿El veterinario de la estación (encaja con Cyber-Vet y el perro) u otra cosa?
2. **¿Cuánto combate?** Mínimo (esquivar, sigilo, el perro avisa) o disparos como mecánica central.
3. **¿Muerte con castigo?** Mochila recuperable (propuesto) o algo más duro o más suave.
4. **¿Estaciones del Acto 2 en adelante?** El borrador de la sección 4 se puede cambiar por las que te parezcan más icónicas.

## Ideas en espera
Facciones con reputación · ratas de carga cibernéticas · semilla diaria · huerto con cultivos · trueque entre estaciones por radio · eventos de tren fantasma.

---

## 12. Dirección de arte (decisiones tomadas)

### Plataforma: solo PC (2026-12-07)
Sin límite de celular: sombras, muchas luces, reflejos en piso mojado, bloom HDR, corrección de color de cine. Referencia: `prototipos/metro-vision.html` y `prototipos/fotos/vision-*.png`.

### Personajes: Vóxel HD (2026-12-07)
Elegido frente a low-poly y suave (comparación: `prototipos/fotos/comparacion-estilos.png`, código: `prototipos/estilos.js`).
- **Cámara tipo WoW:** tercera persona detrás y arriba, a 5–7 m. Se ven espalda, mochila, casco y cara.
- **Vóxel de ~3 cm** (unos 60 de alto). Cabeza y manos pueden ir a 2 cm si hace falta detalle.
- **Proporciones robustas:** cabeza +13 %, hombros, manos y botas gruesos.
- **Silueta única por profesión**, reconocible en negro:

| Profesión | Silueta | Color de luz |
|---|---|---|
| Veterinario | Visor ancho, perro al lado, bolso cruzado | Cian |
| Médica | Máscara de gas con filtros, mochila médica con cruz verde | Verde |
| Ingeniero | Casco con foco (luz real), mochila con antena, llave grande | Ámbar |
| Artista | Gorro, audífonos de neón, abrigo largo manchado de pintura, spray | Magenta |

- **Caras casi siempre cubiertas** (visor, máscara, bandana, barba): encaja con el mundo y esconde lo más difícil.
- **Franjas de neón** en puños, botas, cierre y hombros: identifican al jugador en la oscuridad.
- **Cruz verde, nunca roja** (la cruz roja es un emblema protegido).

### Próximos pasos de personajes (después de la Fase 1)
1. Lector de archivos `.vox` (MagicaVoxel) → los personajes se diseñan en MagicaVoxel, a mano o con ayuda de cualquier IA.
2. Esqueleto con más articulaciones (columna, cuello, muñecas) y movimiento secundario (mochila, abrigo, antena).
3. Animaciones: caminar, correr, reposo con respiración, interactuar, golpe.
4. Suavizado de bordes para que los cubitos no parpadeen.
