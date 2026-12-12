# CYBER-VET · BAJO TIERRA — Plan maestro

> Documento vivo. Toda sesión (Claude, otra IA o tú) parte leyendo esto y termina actualizándolo.
> **Siguiente paso exacto:** Matías mira los personajes v4 (hoja `capturas-acabado/personajes-v3/comparacion.jpg`), juega en tercera y primera persona con dos vocaciones y dice si se reconocen de lejos, si le gusta la postura de cada una, si el brillo de la cinta es mucho o poco y si las manos de primera persona tapan demasiado (nota Claude (14)). Matías juega con su amigo por Hamachi contra los zombis (nota Claude (11)). Matías prueba las armas de cada vocación y cuenta cómo se sienten (nota Claude (9)); juega con un amigo por Cloudflare, Hamachi o Tailscale (`docs/JUGAR-CON-AMIGOS.md`). Ciclo de aire: Matías prueba una salida completa; lo siguiente es C.1, puntos de búsqueda, porque hoy no hay dónde encontrar cartuchos (nota Claude (ciclo)). Personajes: Matías decide si se prueba un modelo externo con el veterinario (nota Claude (6)).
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

## 10. Notas de cierre de sesión (solo las más recientes; las antiguas están en `docs/historial.md`)

### 2026-12-12 · Claude (12) — Acabado visual: personajes, perro y armas en Blender; zombis orgánicos; efectos de disparo
**Hecho:** (1) Taller por script, sin abrir Blender: `tools/blender/personaje_lib.py` (formas simples que se funden con remallado y suavizado, pliegues de tela, reducción a pocos triángulos, correas y cintas que siguen la superficie, color por vértice con oclusión y cantos gastados, y escritura del .glb). (2) `tools/blender/personajes.py`: las seis vocaciones y el perro, cada uno UNA malla de 14 a 17 mil triángulos (perro 5,8 mil) con pesos por vértice → `modelos/p_<vocación>.glb` y `p_perro.glb`. (3) `tools/blender/armas.py`: las doce armas con las mismas medidas y punta de cañón que antes → `modelos/a_<id>.glb` (1,2 a 4,8 mil triángulos). (4) El juego las carga con `pielGLB` y `vestirPerro` (js/juego/personajes-redondos.js) y `ARMAS3D.geo` (personajes-armas.js); `glbGeometry` (js/mundo/escombros.js) ahora lee pesos y huesos. (5) Manos y mangas de la primera persona con dedos, puño y arrugas. (6) HUD y mochila: los marcos cian se apagan a acero mate con una regla al final de css/game.css; las barras conservan su color.
**Decisión (cambiable):** no hay animaciones horneadas ni AnimationMixer. La malla va pegada a los mismos huesos de `crearCuerpo`, así que la mueve la animación por código de siempre (carrera inclinada, apoyo de pies, puntería, red) y nada de eso se tocó. Si un modelo falta o falla, queda el personaje o el arma armados por código; `index.html?procedural` los muestra para comparar.
**Regenerar:** `"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P tools/blender/personajes.py -- todas <ruta completa a modelos> [ruta completa para fotos]` (≈25 s), lo mismo con `armas.py`, y después `npm run modelos`. Fotos de estudio con encuadre fijo: `node tests/acabado.js <carpeta> [personajes armas zombis fp juego menu]`; con `ACABADO_QUERY=?procedural` salen las versiones por código.
**Segunda parte (misma noche):** (5) **Zombis y abominaciones sin cubos:** `js/juego/zombis-motor.js` ya no arma cubitos; funde las mismas primitivas de cada diseño en una superficie suave (campo de distancias + "surface nets"), con cuencas y boca talladas, ojos como bultos que brillan, bola en codos y rodillas, sombra en los huecos y manchas de borde irregular. Los diseños (`zombis.js`, `zombis-abom.js`), la animación y el dibujo por lotes no cambiaron; cada zombi cercano quedó en unos 5 mil triángulos (antes 10,5 mil). (6) **Efectos de disparo** en `js/juego/efectos-tiro.js` (solo dibujo, con `Math.random`, sin tocar daño, cadencia ni munición): llamarada cruzada en la boca del cañón, vaina que salta y rebota, humo y chispas contra muros. (7) **Retratos del HUD** renderizados desde los mismos modelos (`personajes.py` con cuarta carpeta `img/retratos`). (8) Segunda pasada a los personajes: hombros caídos en vez de cuadrados, pecho, pañuelos al cuello, ropa algo más apagada con barro abajo. (9) Etiquetas de nivel de los enemigos sin verde neón; HUD con colores apagados. (10) **Mochila con íconos:** `tools/blender/objetos.py` modela 16 objetos (botiquín, bebida, chatarra, circuitos, kit, cartucho de filtro, chalecos y cada munición) y `armas.py` saca el ícono de cada arma → `img/objetos/<id>.png`; `js/backpack.js` muestra el ícono por fila y agrupa en armas, protección, suministros y materiales; marco mate (`img/hud/*-mate.png`). El arma en la mano también sale dibujada sobre el contador de balas. (11) Letrero "Nv" de los enemigos comunes más chico y solo a menos de `CONFIG.mundo.letreroNivel` metros (una horda ya no es un borrón de letras); barra del jefe y avisos rojos sin resplandor; retratos del HUD con luz de relleno (la cara ya no se pierde bajo el sombrero); ojos con blanco y párpado; caras de zombi menos negras. (12) Menú de vocación con el retrato de cada modelo en vez del ícono antiguo (solo CSS).
**Verificado:** `npm test` completo ✔ (73 pruebas, seis corridas en la noche; la última sobre el commit c91950b, el último con cambios de juego). Fotos antes/después revisadas en `capturas-acabado/` (fuera del repo): seis vocaciones de frente, espalda, cerca, caminando, corriendo y saltando; las 12 armas en estudio y en primera persona; zombis, zombis de cerca y abominaciones; disparo en primera persona; menú de vocación; juego con horda; mochila con íconos. Los seis personajes pasaron de 120 a 13 llamadas de dibujo y de 73 a 110 mil triángulos en la foto de estudio.
**No probado:** jugarlo a mano; cómo se ve cada vocación en red con un amigo; fluidez (no se mide en el PC de Matías: solo se contaron triángulos y llamadas de dibujo). `modelos/modelos.js` creció de 1,0 a 5,8 MB: la primera carga por Hamachi o túnel tarda más.
**Sin hacer de lo pedido:** edificios (se revisaron en fotos a nivel de calle: ya tienen antepechos, estanques y fachadas con detalle, y se dejaron igual). Detalles que quedan: el abrigo largo se cruza un poco con las piernas al correr; las caras son simples (casi todas van tapadas); el color es por vértice, sin texturas; en el estudio los colores de los personajes se ven más vivos que en el render de Blender; los miembros de los zombis siguen siendo piezas rígidas (se nota en codos muy doblados); las piezas muy finas de las abominaciones (garras, dientes) salen algo gruesas o cortadas a lo lejos.
**Siguiente paso exacto:** Matías juega una salida y dice cómo se ven los zombis orgánicos, el disparo (llamarada, vainas, humo) y cuál vocación se ve mejor y cuál peor; con eso se pule esa. Si los zombis nuevos no le gustan, se vuelve atrás con `git revert` del commit de zombis (los diseños no cambiaron).

### 2026-12-12 · Claude (13) — Personajes v3: textura horneada en Blender, cuerpo y caras nuevos
**Hecho:** (1) **Textura horneada por script** (`tools/blender/personaje_lib.py`, `_desenvuelve` y `_hornea`): cada personaje se desenvuelve solo y se pinta texel a texel desde la malla fina de cada prenda → tres imágenes dentro del mismo .glb: color (2048 px), relieve (mapa de normales, 1024) y material (rugosidad y metal, 512). El color sale de las mismas funciones de antes, pero evaluadas por píxel: límites nítidos, costuras, pespuntes, cierres con dientes, remaches, franjas de peligro, manchas de pintura. Cuero con roce claro en los cantos, metal que refleja y se oxida en los rincones, tela mate con trama, barro hacia las botas. (2) El juego la usa en `matPiel(g)` (js/juego/personajes-redondos.js): parte con el color por vértice y cambia a la textura cuando las tres imágenes cargan; `glbGeometry` (js/mundo/escombros.js) entrega las imágenes. Sigue siendo 1 llamada de dibujo por personaje. (3) **Cuerpo común nuevo** (`tools/blender/personajes.py`): cara con nariz, labios, pómulos, mandíbula, orejas, cejas, párpados y ojos con iris, pupila y brillo; pelo en mechones (`melena`); manos en agarre con dedos y nudillos; brazos con deltoides, codo y antebrazo; piernas con rodilla y pantorrilla; botas con suela, taco, lengüeta, costura de puntera y cordones cruzados; pretina, ruedos y puños; pliegues de crestas largas y tela apilada en codos, rodillas, tobillos y cintura. Cabeza 8 % más chica. (4) **Por vocación:** veterinario con esclavina, cuello vuelto y bolso con pespunte y hebillas; atleta con cierre, botellas en el pecho, venda en una muñeca y manga de compresión en el otro brazo; médica con brazalete de cruz y mochila con cierre; ingeniero con cajón de franjas amarillas y negras y remaches; grafitera con pintura en guantes, botas y chorreo en el tanque; cantante con rejilla en el parlante. (5) **Abrigo largo:** `r_abrigo` reparte cada mitad del faldón a su muslo y el faldón tiene tajo atrás; en la foto corriendo las piernas ya no lo atraviesan. (6) Retratos del HUD y del menú regenerados desde los modelos nuevos. `tests/acabado.js` suma la foto `detalle` (cámara a 2,5 m).
**Regenerar:** igual que antes (`personajes.py -- todas <modelos> [fotos] [img/retratos]`, ≈70 s con las 7 a la vez) y `npm run modelos`. `CV_TEXTURA=1024` hornea más rápido para probar. Las armas y los íconos (`armas.py`, `objetos.py`) siguen con color por vértice, sin textura.
**Verificado:** `npm test` completo ✔ tres veces (la última sobre los modelos finales). Fotos en `capturas-acabado/personajes-v3/` (`antes/`, `despues/` y la hoja `comparacion.jpg`): frente, espalda, corriendo, caminando, salto, cerca, detalle, menú y juego. Triángulos por personaje: de 14–17 mil a 19–20,5 mil (perro 5,8 mil, igual); la foto de estudio de los seis pasó de 112 a 131 mil triángulos y sigue en 13 llamadas de dibujo.
**No probado:** jugarlo a mano; fluidez (no se mide); cómo se ven en red. `modelos/modelos.js` creció de 6 a 18 MB (texturas y más vértices): la primera carga por Hamachi o túnel tarda más, y cada vocación en pantalla ocupa más memoria de video.
**Sin hacer:** la postura propia por vocación (la postura viene de la animación por código, que no se tocó); las manos y mangas de la primera persona son otro modelo (`ARMAS3D.manos`) y siguen sin textura; el render de control de Blender no muestra el relieve (está horneado para el marco tangente de three.js); las luces blancas no emiten, solo son claras.
**Siguiente paso exacto:** Matías mira `capturas-acabado/personajes-v3/comparacion.jpg` y el menú de vocación, juega una salida y dice qué vocación se ve mejor y cuál peor. Si la carga se siente pesada, bajar el color a 1024 (`CV_TEXTURA=1024`) y regenerar. Después: llevar la misma textura a las manos de primera persona.

### 2026-12-12 · Claude (14) — Personajes v4: se leen de lejos, postura propia, manos de primera persona y menos peso
**Hecho:** (1) **Lectura a distancia de juego:** la cinta reflectante (más ancha, también en piernas del ingeniero y la médica, tapa del bolso del veterinario y mochila de la atleta) y las luces blancas ahora **brillan solas** en la noche: el canal rojo de la textura de material marca qué brilla (`BRILLO` en `personaje_lib.py`, material nuevo `reflejo`) y `matPiel` lo suma en el sombreador junto a un **borde de luz fría** que separa la silueta del fondo (`PGLB.brillo`, `PGLB.borde` en personajes-redondos.js). Grafitera con manchones grandes de pintura en todo el abrigo (ya no se confunde con la cantante); cantante con rosa más vivo y franjas claras en las mangas; atleta con dorsal 07 en la espalda, medias de compresión naranjas y cola larga; cruz de la médica más grande. (2) **Postura por vocación** (`ACTITUD` y `actitud()` en personajes-anim.js, solo dibujo: no toca física ni red): atleta inclinada y ligera, ingeniero pesado y de piernas abiertas, médica baja y cuidadosa, veterinario relajado con el peso en una pierna, grafitera encorvada, cantante con vaivén de cadera. (3) **Manos y mangas de primera persona modeladas** (`personajes.py -- manos <modelos>` → `modelos/m_<vocación>.glb`): son los mismos antebrazos y guantes del personaje, con su textura horneada, puestos en postura de agarre; `ARMAS3D.manos` los usa y deja las de código como respaldo (`?procedural`). (4) **Menos peso de carga:** el color se hornea a 2048 y se guarda a 1024 (`CV_COLOR=2048` para volver), normales en 1 byte y coordenadas de textura en 2 bytes; `glbGeometry` las vuelve a decimales. `modelos/modelos.js`: de 18,7 MB a 14,2 MB **incluyendo** los seis modelos de manos nuevos (cada personaje de ~1,9 a ~1,2 MB; perro de 1,0 a 0,6). (5) `tests/acabado.js`: fotos `distancia` (las seis vocaciones dentro del juego a 15, 8 y 5 m) y `ACABADO_VOC` para sacar la primera persona con otra vocación. Prueba nueva `acabadoPersonajes` en regresión.
**Regenerar:** `personajes.py -- todas <modelos> [fotos] [img/retratos]`, `personajes.py -- manos <modelos>` y `npm run modelos`. Las imágenes sueltas ya no quedan en `modelos/` (van dentro del .glb; `CV_GUARDA_TEXTURAS=1` las deja).
**Verificado:** `npm test` completo ✔ dos veces (73 pruebas tras la primera parte y 74, con la nueva, sobre los modelos finales). Fotos en `capturas-acabado/personajes-v4/` (`antes/`, `despues/`) y hoja `capturas-acabado/personajes-v3/comparacion.jpg` (original contra final, más filas a 15, 8 y 5 m y primera persona; la hoja anterior quedó como `comparacion-2026-12-12-ronda13.jpg`). Color a 1024 contra 2048 comparado en fotos: a 2,5 m se nota apenas en rayas finas; a distancia de juego no se nota.
**No probado:** jugarlo a mano; fluidez (no se mide); cómo se ve en red; las manos nuevas con cada una de las 12 armas y 6 vocaciones (se miraron veterinario, ingeniero y médica con fusil, escopeta, subfusil y pistola); la foto de primera persona de la cantante no salió (el script no pudo hacer clic en su tarjeta del menú; la prueba de regresión sí la elige).
**Sin hacer / detalles:** los retratos del HUD no se regeneraron (la atleta cambió de cola y espalda, no de cara); la mano izquierda apoya de lado en el guardamano, no lo envuelve del todo; la manga de mordida del veterinario ocupa bastante pantalla en primera persona con armas largas; las armas siguen sin textura.
**Siguiente paso exacto:** Matías mira `capturas-acabado/personajes-v3/comparacion.jpg`, juega una salida en tercera y primera persona (V) con dos vocaciones y dice: ¿se reconoce cada una de lejos?, ¿le gusta la postura de cada una?, ¿el brillo de la cinta es mucho o poco (`PGLB.brillo`)?, ¿las manos de primera persona tapan demasiado?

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
