# CYBER-VET · BAJO TIERRA — Plan maestro

> Documento vivo. Toda sesión (Claude, otra IA o tú) parte leyendo esto y termina actualizándolo.
> **Siguiente paso exacto:** Matías prueba la red local en dos PC; después, etapa 2 de red: enemigos en el servidor (ver nota Claude (5) y "Etapas de red" en la sección 6).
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

### Etapas de red · coop local y en línea (estudio: https://claude.ai/artifact/BWGgmyfpaCDFoVsMQYuK6b)
Decidido por Matías (2026-12-11): máximo 6 jugadores; partidas privadas con código y, a futuro, emparejamiento; se puede jugar solo sin internet con el mismo servidor en el PC.
- [x] Etapa 0 · Preparar el código sin red: `players[]`, física por jugador, azar con semilla, mapa y física en Node.
- [x] Etapa 1 · Red local: salas, menú, vocación, movimiento predicho y ver a los demás. Falta probarla en dos PC reales.
- [ ] Etapa 2 · Zombis, combate y botín en el servidor: habilidades, disparos y XP todavía son solo del jugador local. Además:
  - `updCombat` corre con el dt de cada cuadro: en el servidor debe ir a paso fijo para que la semilla sirva.
  - `enemies` y `CAMPS` son globales del mapa: con varias salas hace falta un mundo por sala (o un proceso por sala).
  - Colisiones del refugio PM-01 en Node (hoy se arman en escenas.js) para poder entrar en red.
  - Perro propio para los demás jugadores.
  - Ya decidido: botín compartido; sin aire el jugador queda desmayado 1 minuto y muere si nadie lo levanta.
- [ ] Etapa 3 · En línea.
- [ ] Etapa 4 · Vocaciones en coop.

---

## 9. Bugs y pendientes conocidos
- Torre: altura de piso (FH = 5,6) por revisar.
- Rendimiento real: nunca medido en PC.
- Personajes vóxel: FXAA mejorado + filtro lineal HD y balanceo secundario activados por defecto en calidad media (revisar en PC si requiere ajuste fino).

## 10. Notas de cierre de sesión (solo las más recientes; las antiguas están en `docs/historial.md`)

### 2026-12-11 · Claude (3) — Piloto Blender: montón de escombros
Hecho: instalado Blender 5.3.1 (winget, paquete oficial). tools/blender/escombros_piloto.py fabrica sin interfaz un montón (≈7,8 m, 7.170 triángulos): trozos de hormigón fracturados por planos y biselados, 2 losas partidas apoyadas por el extremo bajo con fierros doblados, ladrillos, gravilla y montículo de polvo gris; oclusión propia por rayos (BVHTree) guardada en el color por vértice; UV a 3 m como TX_CONC. tools/empaquetar-modelos.js (`npm run modelos`) lo empaqueta en modelos/modelos.js (base64, en .agentignore) para que funcione con doble clic. escombros.js: lector .glb mínimo y síncrono (glbGeometry, sin GLTFLoader), placeModel/flushModels → un InstancedMesh por modelo, con la textura de hormigón del juego. Los 6 montones de la trinchera de la plaza usan el modelo (CONFIG.mundo.modelosPiloto; `index.html?procedural` o `SHOT_QUERY=?procedural npm run shot` muestran la versión de código). Prueba exploracion más robusta (espera 30 cuadros y mantiene Espacio): fallaba al azar también en la versión anterior con el PC cargado.
Verificado: npm test ✔ (14/14) · exploracion 5/5 · recorrido 0 errores · fotos A/B procedural vs Blender en 3 puntos · huella del mapa intacta (rubbleBurn).
No probado: en tu PC. El montículo no tiene colisión propia (solo una caja en el núcleo): el jugador se hunde un poco en los bordes. +~43k triángulos dibujados (6 copias) en 1 draw call; el .glb pesa 740 KB (se puede comprimir).
Siguiente paso exacto: Matías decide si el salto de calidad vale la pena. Si sí: kit de guerra urbana en Blender (variantes de escombros con otras semillas, barricada de muebles, trinchera con tablones, pileta rota, carpa, poste caído) y usarlo también fuera de la plaza; si no, volver a mejoras por código (iluminación de la plaza y `strip()` iluminado).

### 2026-12-11 · Claude (4) — Etapa 0 de red: código listo para separar cliente y servidor
Hecho: (1) `players[]` en js/juego/estado.js (máx. `CONFIG.jugador.maxJugadores` = 6); players[0] es el jugador local y envuelve st, cam, prog, player y dog, así que el código viejo sigue igual. `physics(dt, inp, j)` mueve al jugador que reciba. Los enemigos eligen objetivo (`elegirObjetivo`: visible y más cercano, sin cambiar por poco: `campamentos.cambioObjetivo`); golpes, ataques ZA y campamentos consideran a todos. (2) `simRnd()`/`simRR()` con semilla (`CONFIG.simulacion.semilla`, 0 = partida distinta cada vez) para IA, daño, botín y apariciones; Math.random queda solo para lo visual y el sonido. (3) sim/cargar-mundo.js arma el mapa real en Node sin navegador ni mallas (~3 s) leyendo los mismos archivos que index.html; `SIN_DIBUJO` salta texturas y lotes. (4) Arreglado un congelamiento al azar que ya existía: el primer cuadro podía traer dt negativo, las piernas quedaban en 1e27 y footIK no terminaba nunca.
Verificado: npm test ✔ (5 pruebas de simulación en Node + 19 en navegador; nuevas: jugadores, objetivos, semilla, cuadroAtrasado, nodeIgualNavegador). Node y navegador dan las mismas 38.545 cajas y el mismo recorrido de 4 s (diferencia 0).
No probado: jugándolo a mano en el PC de Matías; más de 2 jugadores peleando a la vez.
(5) Después, con el visto bueno de Matías: en monitores de más de 60 Hz se perdían saltos y deslizamientos, porque bucle.js descartaba la tecla si en ese cuadro no tocaba paso de física. Ahora se guarda hasta el siguiente paso (`pendSalto`, `pendDesliza`) y se borra en pausa. Prueba `pulsaciones` con el bucle real: antes respondían 9/12 a 75 Hz y 5/12 a 144 Hz; ahora 12/12 a 60, 75 y 144 Hz. npm test ✔ (5 + 20). No probado en un monitor real de 144 Hz.
Siguiente paso exacto: etapa 1 de red (ver sección 6, "Etapas de red"): conexión entre dos PC y los pendientes de esa lista.

### 2026-12-12 · Claude (5) — Etapa 1 de red: red local
**Hecho:** (1) sim/partidas.js: servidor con salas (código de 4 letras, máx. 6) dentro de `npm start`, WebSocket en `/red` (dependencia nueva: `ws`). El mapa de Node se carga con la primera partida. Física a 60 pasos/s, estado 30 veces/s, nadie avanza más rápido que el reloj del servidor. Carga los interiores cercanos a cada jugador y valida los ascensores. (2) js/core/red-comun.js: vocaciones, formato de mensajes y `redPaso`, el paso de un jugador, idéntico en servidor y navegador. (3) js/core/red.js: menú Jugar solo / Crear partida / Unirse (IP) con vocación; predicción propia y corrección por número de comando. (4) js/juego/red-otros.js: cuerpo, letrero y punto en el minimapa de los demás, dibujados 100 ms en el pasado. (5) `crearCuerpo()`/`animarCuerpo()`: el esqueleto dejó de ser único. Perillas en `CONFIG.red`. De paso: "Restablecer" del panel de ajustes se cortaba a mitad de camino por dashSpeed; arreglado.
**En red todavía no hay:** enemigos, habilidades, refugio PM-01 (el servidor no tiene sus colisiones), perro de los demás, ni cambios de movimiento en el panel T (los fija el servidor). La partida guardada en solitario no se toca. Abrir el mapa, la mochila o los ajustes no detiene la partida.
**Verificado:** npm test ✔ (5 de simulación + 10 de servidor + 15 con dos navegadores + 20 de regresión). Con 100 ms de ida y vuelta y 2 % de pérdida simulada (como reenvío de TCP): el personaje propio responde en 4–18 ms, 0 correcciones en unos 500 estados por jugador, y el recorrido del otro se ve con menos de 2 % de diferencia. Forzando un error de 40 cm, se corrige sin tirón; tras un corte de 1,5 s vuelven a coincidir. Tres páginas a la vez (localhost, IP de la red y archivo) entraron a la misma partida.
**No probado:** dos PC reales, Wi-Fi real, firewall de Windows, mando en red, 6 navegadores a la vez (6 conexiones sí, sin pantalla).
**Siguiente paso exacto:** que Matías la pruebe en dos PC; después, etapa 2 (sección 6): enemigos en el servidor. Decidir ahí cómo separar los enemigos por sala: hoy `enemies` y `CAMPS` son globales del mapa y todas las salas comparten uno.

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
