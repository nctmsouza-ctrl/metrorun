# METRORUNNERS · BAJO TIERRA — Plan maestro

> Documento vivo. Toda sesión (Claude, otra IA o tú) parte leyendo esto y termina actualizándolo.
> **Siguiente paso exacto:** Matías juega una salida con las armas nuevas (los armarios de Clínica en Urgencias y Retén en la Municipalidad son los más cercanos; G saca los lanzables) y dice cuál se siente débil o exagerada. Sigue pendiente su opinión sobre los personajes v7 (`capturas-acabado/personajes-v7/`).
> **Objetos mal puestos (Claude 22):** Matías recorre las avenidas del centro y dice si queda algo en la calle; prueba `npm run colocacion`.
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

### 2026-12-12 · Claude (20) — Las 13 armas que faltaban: las 25 de la lista están en el juego
**Hecho:** (1) *Golpe:* machete (el más rápido), bastón (empuja), hacha, barra (el Ingeniero golpea 20 % más seguido) y almádena (golpe en área). (2) *Fuego:* revólver .38 (de a una bala), pistola de bengalas (al suelo: luz 30 s que atrae; a un enemigo: lo deja ardiendo), carabina .22 (ruido 15 m) y ballesta (70 % de los virotes se recogen). (3) *Lanzables*, ranura nueva con dos tipos a la vez: molotov, bengala de mano, fuegos artificiales y granada de humo. **G** saca o cambia, mantener clic muestra la curva, soltar lanza, clic derecho se arrepiente; en mando, D-pad derecha pasa también por ellos. (4) *De dónde salen:* siete armarios (`CONFIG.arsenal`, js/juego/arsenal.js) que se abren con E y se reponen a los 5 minutos (Bomberos, Ferretería en el Mercado, Retén en la Municipalidad, Armería en el Estadio, Deportes en la Piscina, Clínica en Urgencias, Bodega en el patio ferroviario: queda lejos y salta el aviso de aire para volver, conviene llevar filtro de repuesto); 7 % de los enemigos comunes y todos los jefes sueltan algo. La Artista arma molotov con 2 de chatarra en cualquier parte. En la mochila hay botón "Dejar". (5) *En red* (`RED_VERSION` 4: todos deben tener la misma versión): las 13 funcionan por `dispararArma`; el fuego, el humo y los ruidos los lleva el servidor (`ZONAS`, js/juego/lanzables.js) y cada PC los dibuja. Cada jugador abre sus propios armarios. (6) Corregido un error anterior: las flechas, clavos y dardos que lanzaba otro jugador contaban el daño también desde tu PC. (7) Modelos en Blender (`tools/blender/armas2.py`), íconos y sonido propio para cada una.
**Verificado:** `npm test` completo ✔ (sintaxis, simulación, servidor, túnel simulado, red con dos navegadores, enemigos en red y regresión). En la primera corrida falló la prueba del servidor porque ella y la del túnel tenían escrita la versión de red 3; se pasaron a 4. Pruebas nuevas: `armasNuevas` (regresión), `molotov` y `trampasLanzables` (red). Fotos en `capturas-acabado/armas-2/`. Ensayo de unión con la rama del agarre: en una rama desechable (ya borrada) con 6dfa4ef hubo 3 conflictos simples: `index.html` (van las dos líneas, armas2 antes de agarre), el `return` de `personajes-armas.js` (van los dos juegos de nombres) y `manoEnElArma` en `tests/regresion.js` (vale la de la rama del agarre). Unidas, `manoEnElArma` pasa con las 25 armas × 6 vocaciones. **Error encontrado en la rama del agarre sola:** pasar de apuntar un arma larga al tubo detiene el dibujo (`poseArmaIK`, lee `ap.off` de un porte sin `ap`); se arregla con `if((w>0.001&&P.ap)||!P0)`. No se tocó esa rama: hay que corregirlo allá antes de unirla. Con ese arreglo, la regresión unida dio 30 ✔ y 1 ✗ (`armas`: el clic no gastó bala); repetida 4 veces sola, pasó las 4: intermitente, causa no encontrada.
**Unión a `main`:** agarre (18, con su arreglo 6df76b8: ya no se cae al pasar de apuntar un arma larga al tubo), portada (19) y estas armas, en una sola versión. `npm test` completo ✔ a la primera sobre esa unión: 80 pruebas, entre ellas `cambioDeArma` (25 armas, 3600 cambios, 0 caídas), `manoEnElArma` (600 casos) e `inicio`. La etiqueta del perro en pantalla pasó de "CYBER-PUPPY" a "PERRO".
**No probado:** jugarlo a mano, la fluidez (no se mide), cómo suenan de verdad (solo se probó que cada una suena), el mando físico y una partida de más de dos jugadores.
**Pendiente (no está en el juego):** romper puertas con el hacha, forzar persianas con la barra y romper barricadas con la almádena (falta el sistema de puertas y barricadas); trabas, mejoras de banco, munición alternativa; el dardo médico no cura a compañeros en red. La luz de las bengalas es roja: es la única excepción a "rojo = peligro", a propósito, porque atrae a la horda. Los números de daño son una primera propuesta.
**Regenerar:** `armas2.py -- todas <modelos> [img/objetos]` y `npm run modelos`.
**Siguiente paso exacto:** Matías juega una salida con las armas nuevas (los armarios de Clínica en Urgencias y Retén en la Municipalidad son los más cercanos; G saca los lanzables) y dice cuál se siente débil o exagerada.


### 2026-12-12 · Claude (22) — Objetos mal puestos: nada del mobiliario en la calzada ni dentro de edificios
**Hecho:** (1) *Causa principal:* los lotes especiales (centro comercial, urgencias, Torre, barrio cívico, campus) están retirados 6 a 10 m de las avenidas y esa franja era asfalto; los postes, kioscos, paraderos y tambores que siguen la solera quedaban "en plena calle". `js/mundo/veredas.js` (nuevo) pavimenta esa franja hasta la solera (`veredasDeBorde`) y la explanada del estadio, que era más grande que su losa (Chacabuco ahora termina en ella). (2) *Regla única:* postes, faroles, semáforos, paraderos, kioscos, bancas, grifos y tambores solo se ponen sobre vereda (`enVereda`); en una bocacalle el poste se corre unos metros en vez de quedar en medio. Los faroles ya no quedan dentro de fachadas a 1 m de la solera. (3) *Vegetación:* árboles, arbustos y maleza no nacen dentro de sacos, carpas ni pegados a un muro, y dejan libre lo colocado a mano (`reservado`: puestos de control, marcas, kioscos y carteles, que ahora son listas arriba de `calles.js`). (4) *Casos sueltos:* carteles de Monumento (estaba dentro de su calzada) y Chacabuco (estaba a 240 m de su calle); puesto y marca del Consistorial; mesa del café; farol de la plaza dentro de una fila de sacos; kioscos y puestos de la plaza flotaban 12 cm sobre el pasto; la señal de cada campamento (cajón y brasero) va en la vereda más cercana (había cajones en medio de los cruces y uno dentro de una casa).
**Verificado:** prueba nueva `npm run colocacion` (`tests/colocacion.js`, dentro de `npm test`): arma el mapa real en Node anotando quién pone cada pieza y hace 6 revisiones (nada en la calzada, postes, nada dentro de edificios, árboles con espacio, nada flotando, avenidas con vereda). Con el mapa anterior fallan las 6 (771 piezas en el asfalto, 139 postes mal, 15 franjas sin vereda); ahora pasan. `npm test` completo: sintaxis, simulación, colocación, servidor, túnel, zombis en red y regresión pasan (primera corrida: solo falló `armasNuevas` porque el cajón de un campamento quedó en su centro y tapaba un golpe; corregido y repetida completa ✔). `red-navegadores` pasó en la primera corrida; en 4 repeticiones posteriores falló por tiempos (carga de página de 30 s y saltos de cuadros) con otros 5 hilos usando el mismo PC: hay que repetirla con el PC libre. Capturas del antes y el después en `capturas-acabado/objetos-mal-puestos/antes-despues.jpg`.
**No probado:** jugarlo a mano; cómo se ve en 2K (las capturas son a 1280×720); fluidez (se agregan unas 20 losas y se quitan unos 140 árboles, no debería notarse). El orden del azar del mapa cambió desde la plaza en adelante: casas y bloques tienen otros colores y daños que en main (mismo mapa en Node y navegador; `nodeIgualNavegador` pasa).
**Límites:** la prueba revisa lo que apoya en el suelo y lo que tiene caja de colisión; no ve copas de árboles contra cables ni objetos de interiores. Las barricadas, sacos y escombros sí pueden estar en la calzada (es a propósito). Quedan explanadas grandes de asfalto junto a las dos diagonales (Rinconada y Esquina Blanca): no hay objetos mal puestos ahí, pero se ven vacías.
**Siguiente paso exacto:** Matías recorre Pajaritos y 5 de Abril frente al centro comercial, la Torre y la plaza y dice si queda algo mal puesto (con M ve dónde está; sirve la coordenada o una captura). Si agrega mobiliario nuevo, usar `enVereda`/`ocupado` y correr `npm run colocacion`.

### 2026-12-12 · Claude (23) — Detalle de edificios: desgaste, azoteas, pie de muro y patios (rama `claude/detalle-edificios`, sin unir)
**Hecho:** archivo nuevo `js/mundo/arquitectura-detalle.js` (se carga después de `arquitectura-partes.js`; `staticParts` llama a `detalleEdificio`). Atlas propio de manchas de muro (material `mugre`): chorreos bajo ventanas y coronamiento, humedad y musgo al pie, grietas, desconchones. Bajadas de agua con abrazaderas y óxido, rejas en ventanas de primer piso, balcones angostos lejos de la plaza, hiedra seca, y en azoteas condensadores, ventilaciones, antenas y agua estancada. Rótulos genéricos sin marcas sobre las cenefas de locales (`letreroLocal`, 8 palabras, placa gastada sin luz). Al pie de los muros maleza, papeles, manchas y cascotes, y los patios interiores de las manzanas de casas pasan de baldosa limpia a tierra con barro, pasto ralo y maleza (`pieDeEdificios`, al final de `maipu-ensamblado.js`). Todo con azar propio: el mapa no se mueve (misma huella de simulación). `tests/shot.js` acepta `SHOT_W/H`, `SHOT_DIR`, `SHOT_SIN_HUD`, `SHOT_PRE` y `SHOT_EVAL`.
**Verificado:** `npm run check`, `simulacion` y `colocacion` pasan; fotos 2K antes/después en `capturas-acabado/detalle-edificios/` (bloques frente a la Torre y patio de casas), cero errores de consola.
**No probado:** rendimiento en el PC de Matías (se cuidó por lectura: las manchas son 1 quad y van en lotes de 160 m; no se midió). No miré de cerca los rótulos ni los equipos de azotea, solo confirmé que se crean. No se pasó la batería completa (regla nueva: una sola vez antes de unir a main).
**Siguiente paso exacto:** Matías mira la lámina y recorre un barrio de casas y los bloques frente a la Torre; si le gusta el tono, seguir con marcos y cornisas en relieve en la versión cercana (`detShell`) y cierros entre patios.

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
