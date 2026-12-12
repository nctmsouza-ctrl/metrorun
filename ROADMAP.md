# METRORUNNERS · BAJO TIERRA — Plan maestro

> Documento vivo. Toda sesión (Claude, otra IA o tú) parte leyendo esto y termina actualizándolo.
> **Siguiente paso exacto:** Matías juega una salida con todo unido y dice, en este orden: si va fluido en 2K (si no, "1080 líneas" en el panel T), cómo se siente la patada de las armas, si hay demasiadas puertas cerradas, qué personaje se ve peor y si queda algo mal puesto en la calle.
> **Pantalla de inicio (Claude 19):** Matías la revisa y decide tono, amenaza visible y música (ver nota).
> **Decisión visual pendiente:** Matías revisa el piloto Blender (6 montones de la trinchera de la plaza; comparar con `index.html?procedural`) y decide: kit completo en Blender o seguir con iluminación por código (ver nota Claude (3)).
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
  - Parcial: chatarra, circuitos, cartuchos y energía salen de enemigos, armarios y 12 cajas (`js/juego/saqueo.js`, `CONFIG.botin`). Faltan los muebles de casas y el aviso del perro. Sin jugarlo a mano.
- [x] C.2 Filtro de aire, baliza de retorno y radio diegético para dar tensión real a cada salida a la superficie. Falta: tormenta, interferencia del minimapa y repetidoras.
- [ ] C.3 (en parte: C.3a, descarga y alijo, listo) Bucle de retorno a Base PM-01: descarga/alijo, crafteo en banco de trabajo, vendedor en la Galería y mejoras visibles de la base (niveles 1 a 3).
- [x] C.4 Muerte con mochila perdida y recuperable en el punto de caída (jugando solo; el rescate entre compañeros llega con la etapa 2 de red).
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

### Etapas de red · coop local y en línea (estudio: https://claude.ai/artifact/BWGgmyfpaCDFoVsMQYuK6b)
Decidido por Matías (2026-12-11): máximo 6 jugadores; partidas privadas con código y, a futuro, emparejamiento; se puede jugar solo sin internet con el mismo servidor en el PC.
- [x] Etapa 0 · Preparar el código sin red: `players[]`, física por jugador, azar con semilla, mapa y física en Node.
- [x] Etapa 1 · Red local: salas, menú, vocación, movimiento predicho y ver a los demás. Falta probarla en dos PC reales.
- [ ] Etapa 2 · Combate y botín en el servidor. Hecho: zombis, jefes, disparos, pulso, perro, XP y daño (js/core/red-enemigos.js, nota Claude (11)). Falta:
  - Aire, desmayo, rescate y peso en red; botín compartido; curar con dardos; perro de los demás.
  - Colisiones del refugio PM-01 en Node (hoy se arman en escenas.js) para poder entrar en red.
  - El servidor no revisa munición, cadencia exacta ni paredes: hace falta antes de las partidas públicas.
  - Ya decidido: botín compartido; sin aire el jugador queda desmayado 1 minuto y muere si nadie lo levanta.
- [ ] Etapa 3 · En línea.
- [ ] Etapa 4 · Vocaciones en coop.

---

## 9. Bugs y pendientes conocidos
- Torre: altura de piso (FH = 5,6) por revisar.
- Rendimiento real: nunca medido en PC.
- Personajes vóxel: FXAA mejorado + filtro lineal HD y balanceo secundario activados por defecto en calidad media (revisar en PC si requiere ajuste fino).
- El juego se llama **Metrorunners** (Matías, 2026-12-12). Quedan por renombrar, cuando no haya ramas abiertas: las cabeceras `/* Cyber-Vet · …` de unos 70 archivos y el nombre técnico `cyber-vet-web` de package.json y sus lockfiles. Las claves de guardado `cv_…` no se cambian: borrarían partidas y ajustes.

## 10. Notas de cierre de sesión (solo las más recientes; las antiguas están en `docs/historial.md`)

### 2026-12-12 · Claude (22) — Puertas: se abren, se cierran, tienen llave y se rompen
**Hecho:** (1) Las 17.779 puertas de casas, departamentos y locales dejaron de ser parte del muro: hoja con modelo propio (casa de tableros, interior, vidrio de local), resorte al abrir, golpe al cerrar, sonido y choque. **E** abre y cierra. (2) *Cerraduras* (solo el frente de algunas casas y locales): 157 con llave, 75 tapiadas con tablones y 65 persianas. La llave de repuesto puede estar en el buzón del lado; la principal la puede llevar un zombi que muera a menos de 45 m. La llave sirve para todo el equipo. Desde adentro siempre se sale, y cualquier arma de golpe termina rompiéndola. (3) *Herramientas:* el hacha rompe la hoja en 2 golpes, la barra levanta la persiana en 1 y hace saltar la cerradura en 2, la almádena bota los tablones en 1. (4) Un zombi enojado frenado por una puerta la echa abajo en unos 16 s. (5) *Red:* manda el servidor, cada sala tiene sus puertas, y quien entra tarde las recibe como están (`RED_VERSION` 5). (6) De paso: el farol de los locales flotaba sobre la puerta de vidrio; ahora va al lado.
**Archivos:** `js/mundo/puertas.js` (reglas, también en el servidor), `js/juego/puertas-vista.js` (dibujo, sonido y aviso de E), números en `CONFIG.puertas`.
**Verificado:** pruebas nuevas `puertas` (regresión), `red.puertas` (servidor) y `tests/red-puertas.js` (dos navegadores: uno abre, el otro la ve y la cierra), las tres ✔. El resto de la batería pasó, pero no en una sola corrida: con el procesador al 100 % por otros trabajos, varias fallaron por tiempo y pasaron al repetirlas. `red.mueve` sigue fallando a ratos en ese estado, también en la versión sin puertas (5001693). Falta una batería completa con el PC libre antes de unir a `main`. `recorrido`: 17 hitos, solo el estadio con acceso tapado, que ya estaba anotado. Fotos a 2560×1440 revisadas.
**No probado:** jugarlo a mano, la fluidez (no se mide), cómo suenan de verdad (solo que no dan error) y más de dos jugadores.
**Pendiente:** barricadas sueltas en la calle para la almádena (hoy rompe las tapiadas); las puertas no se guardan al cerrar el juego; las de la Torre Maipú y del refugio siguen fijas; de lejos (más de 40 m) se ven cerradas aunque estén abiertas.
**Siguiente paso exacto:** Matías prueba las puertas de las casas al poniente de la plaza y dice si hay demasiadas cerradas (`CONFIG.puertas.inicio`).

### 2026-12-12 · Claude (22) — Personajes v8: caras tapadas con máscaras y gafas detalladas, cabeza real, guantes y ropa con avíos
**Hecho:** (1) *Caras:* las 6 vocaciones llevan **máscara/respirador y gafas propios** (`tools/blender/mascaras.py`, `gafas.py`): médica media máscara de silicona con discos rosados y antiparras clínicas; ingeniero máscara industrial de doble cartucho roscado y antiparras de soldar; atleta respirador bajo y visor naranja envolvente; grafitera respirador de pintor salpicado y antiparras de nieve; cantante máscara con bola de micrófono de malla y visor rosado; veterinario media máscara bajo el pañuelo de arriero y gafas de cuero y latón. Ya no hay ojos pintados (`CV_OJOS` se eliminó). (2) *Vidrio real:* los lentes son piezas `cristal` que el juego dibuja aparte con transparencia, tinte y reflejo del entorno (`matCristal` en `personajes-redondos.js`, valores en `PGLB.cristal`). (3) *Taller:* `rigido()` en `personaje_lib.py` (pieza modelada con todo el detalle → relieve y desgaste horneados, malla de juego reducida), `MAT_FX` (efectos de material por módulo), cartas UV grandes (la tela ya no sale facetada), textura de color y relieve a 2048. (4) *Cabeza real:* `cabeza()` usa la malla base humana de MakeHuman (CC0; `tools/blender/base/`, licencia en `LICENCIA.txt`; solo datos, no se instaló nada): orejas, mandíbula, nuca y cuello reales; los brazos desnudos de la atleta también. (5) *Guantes* distintos por vocación (`guantes.py`) sin cambiar el agarre. (6) *Ropa* (`ropa.py`): costuras con relieve, cremalleras con dientes, bolsillos con solapa y broche, hebillas con hebijón, botones, suela con tacos.
**Verificado (solo lo tocado, por la regla nueva de Matías):** `npm run check` ✔; regresión `manoEnElArma` ✔ (600 casos, palma 2,19 cm, muñeca 1,43 rad) y `cambioDeArma` ✔ (3600 casos); fotos de estudio y dentro del juego sin errores de consola. **No se corrió `npm test` completo ni la red** (queda para antes de unir a main). Triángulos por personaje: 21,9 a 24,6 mil (tope 25 mil). Fotos en `capturas-acabado/personajes-v8/` (carpeta local, no va a git): `comparacion.jpg`, `accesorios.jpg`, `cuerpo-entero.jpg`, `en-el-juego.jpg` (3, 8 y 15 m; guion nuevo `tests/distancias.js`).
**No probado:** jugarlo a mano; primera persona (solo se regeneraron las manos, se miró una foto); red con varios jugadores; el peso: `modelos/modelos.js` pasó de 23 a 37 MB (cada personaje ~2,8 MB por la textura a 2048), no se midió cuánto alarga la carga.
**Autocrítica / límites:** el pelo sigue con bordes dentados y es lo más débil que queda a la vista; la cinta reflectante de puños y tobillos se ve como bloque blanco; los lentes reflejan poco en la luz de estudio; el índice derecho sigue recto; el puño del guante asoma dentado bajo la manga; no hay grosor real en ruedos y cuellos (las capas se sugieren con relieve); el cuerpo bajo la ropa sigue armado por fórmulas (el cuerpo real sirve de molde para tronco, brazos y piernas, pero los hombros piden ajuste a mano: queda `BH.cuerpo_bm()` listo para la próxima ronda); la nariz y boca bajo la máscara no se pulieron; las fotos a 8 y 15 m son recortes ampliados (se ven borrosas por eso).
**Siguiente paso exacto:** Matías mira `comparacion.jpg` y `accesorios.jpg`, juega con dos vocaciones y dice qué personaje sigue viéndose peor. Después: pelo, cinta reflectante, grosor real de prendas y cuerpo real bajo la ropa.

### 2026-12-12 · Claude (24) — Siete ramas en una sola versión
**Hecho:** unidas imagen 2K (2d8c380), techos (2983a0a), objetos mal puestos (ec5355e), detalle de edificios (739bb58), puertas (51c8d1e), retroceso (0234929) y personajes v8 (ef71b46). Choques de código: orden de carga en `index.html`, lista de pruebas en `package.json` y el golpe cuerpo a cuerpo en `armas.js` (golpear una puerta usa ahora la sacudida nueva). Las notas de imagen, techos, objetos, edificios, retroceso y 13 armas están en `docs/historial.md`.
**Verificado:** batería completa una vez sobre la unión: 95 ✔ (todas las de red a la primera) y 1 ✗, `acabadoPersonajes`. Al seguirla apareció una falla real: los personajes v8 traen dos materiales (cuerpo y vidrio de las gafas) y en primera persona los brazos no se dibujaban. Arreglado en `personajes-agarre.js`, con la comprobación dentro de la prueba `retroceso`; `acabadoPersonajes` ahora revisa los dos materiales. Después se repitieron solo `acabadoPersonajes`, `manoEnElArma`, `cambioDeArma`, `retroceso` y `vocacion`: ✔.
**No probado:** jugarlo a mano y la fluidez (no se mide); los modelos pasaron de 23 a 37 MB y se dibuja en 2K.
**Siguiente paso exacto:** Matías juega una salida con todo unido y dice, en este orden: si va fluido en 2K (si no, "1080 líneas" en el panel T), cómo se siente la patada de las armas, si hay demasiadas puertas cerradas, qué personaje se ve peor y si queda algo mal puesto en la calle.


## 11. Decisiones abiertas (para ti)
1. **¿Quién es el protagonista?** ¿El veterinario de la estación (encaja con el perro) u otra cosa?
2. **¿Cuánto combate?** Mínimo (esquivar, sigilo, el perro avisa) o disparos como mecánica central.
3. **¿Muerte con castigo?** Mochila recuperable (propuesto) o algo más duro o más suave.
4. **¿Estaciones del Acto 2 en adelante?** El borrador de la sección 4 se puede cambiar por las que te parezcan más icónicas.

## Ideas en espera
Facciones con reputación · ratas de carga cibernéticas · semilla diaria · huerto con cultivos · trueque entre estaciones por radio · eventos de tren fantasma.

---

## 12. Dirección de arte (decisiones tomadas)

### Plataforma: solo PC (2026-12-07)
Sin límite de celular: sombras, muchas luces, reflejos en piso mojado, bloom HDR, corrección de color de cine. Referencia: `prototipos/metro-vision.html` y `prototipos/fotos/vision-*.png`.

### Personajes: Vóxel HD (2026-12-07) — REEMPLAZADO el 2026-12-12
> **Desde el 2026-12-12 (Claude (12)) los personajes, el perro y las armas se modelan en Blender por script** (`tools/blender/`, sin servicios pagados): orgánicos, con ropa en capas, pliegues y correas; el personaje por código queda de respaldo. Los zombis y abominaciones tampoco son de cubos: sus diseños se funden en piel suave (`zombis-motor.js`).
> Matías cambió la dirección: personajes de **formas redondeadas, sin cubos y sin neón**, armados por código (personajes-redondos.js y personajes-vocaciones.js). Colores mate de tela, cinta reflectante y luz blanca en vez de franjas de neón. Lo de abajo queda como historia; siguen vigentes la cámara, las siluetas únicas, las caras cubiertas y la cruz verde.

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
