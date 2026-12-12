# CYBER-VET · BAJO TIERRA — Plan maestro

> Documento vivo. Toda sesión (Claude, otra IA o tú) parte leyendo esto y termina actualizándolo.
> **Siguiente paso exacto:** Matías mira los personajes v7 (hojas `capturas-acabado/personajes-v7/comparacion.jpg` y `caras-y-manos.jpg`), apunta con arma larga y con pistola y dice si prefiere ojos pintados o gafas, si el arma se ve tomada y qué personaje sigue viéndose peor (nota Claude (17)). Matías mira los personajes v6 (hoja `capturas-acabado/personajes-v6/comparacion.jpg`), apunta con un arma larga y dice si la mano izquierda se ve bien tomada y si le gustan el pañuelo del veterinario y la máscara de la cantante (nota Claude (16)). Matías mira los personajes v5 (hoja `capturas-acabado/personajes-v5/comparacion.jpg`), Matías mira los personajes v4 (hoja `capturas-acabado/personajes-v3/comparacion.jpg`), juega en tercera y primera persona con dos vocaciones y dice si se reconocen de lejos, si le gusta la postura de cada una, si el brillo de la cinta es mucho o poco y si las manos de primera persona tapan demasiado (nota Claude (14)). Matías juega con su amigo por Hamachi contra los zombis (nota Claude (11)). Matías prueba las armas de cada vocación y cuenta cómo se sienten (nota Claude (9)); juega con un amigo por Cloudflare, Hamachi o Tailscale (`docs/JUGAR-CON-AMIGOS.md`). Ciclo de aire: Matías prueba una salida completa; lo siguiente es C.1, puntos de búsqueda, porque hoy no hay dónde encontrar cartuchos (nota Claude (ciclo)). Personajes: Matías decide si se prueba un modelo externo con el veterinario (nota Claude (6)).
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

### 2026-12-12 · Claude (15) — Personajes v5: ronda de crítica (postura, anatomía, ropa, caras, manos, botas, materiales)
**Hecho:** Matías pidió criticar los personajes y corregirlos según la crítica. (1) **Postura:** en reposo todos cargan el peso en una pierna, con la otra suelta y adelantada, hombros contrarios a la cadera y cabeza girada (`ACTITUD.peso` y `mira` en `personajes-anim.js`, solo dibujo). El render de control de Blender ya no sale en postura de armado: `personaje_lib.py` mueve la malla con sus pesos (`POSE`, `_posa`) y saca además una foto de cerca (`blender-<vocación>-cara.png`). (2) **Anatomía** (`mangas`, `pantalon`, `torso` en `personajes.py`): brazo con deltoides, bíceps, tríceps, antebrazo y muñeca fina; pierna con cuádriceps, rodilla, pantorrilla y tobillo; cintura marcada, dorsales y trapecio hasta el hombro. (3) **Ropa:** pliegues más finos y con dirección (espiral en el codo, tirones desde la entrepierna y la axila, tela apilada en el tobillo), ruedos irregulares (`falda(irreg=)`), faldones más delgados, chaqueta de la cantante con menos globo y capa de la médica corta que deja ver la cintura. (4) **Caras:** ojos más chicos y hundidos con párpado pesado, piel con mejillas, nariz, orejas y ojeras, pelo en tres capas de mechones finos; **veterinario y cantante van con la cara a la vista** (pañuelo al cuello; micrófono de diadema en vez de máscara). (5) **Manos y botas:** dedos más finos y separados con nudillos, puño más angosto; bota con empeine y punta baja en vez de bola, tobillo más fino. (6) **Materiales:** más contraste (hendiduras oscuras, cantos gastados), cuero, metal, goma y plástico más satinados, material nuevo `nailon` para la chaqueta acolchada. (7) **En el juego:** borde de luz de la silueta de 0,22 a 0,3 (`PGLB.borde`). Retratos del HUD y manos de primera persona regenerados.
**Verificado:** `npm test` completo ✔ tras la ronda 1 y otra vez sobre los modelos finales. Fotos en `capturas-acabado/personajes-v5/` (`antes/`, `despues/`, hoja `comparacion.jpg`; la carpeta no entra a git).
**No probado:** jugarlo a mano; fluidez (no se mide); primera persona con las manos nuevas (se regeneraron, no se miraron fotos); en red.
**Autocrítica (lo que todavía falla):** las dos caras a la vista se ven de muñeco tallado dentro del juego (sombras a manchones, mirada fija); la mano izquierda sigue flotando al lado del arma larga en reposo (se calculó: con la forma en que se lleva el arma, el guardamano queda ~10 cm fuera del alcance del brazo; hay que acercar el arma al pecho); los hombros todavía se leen como hombreras en la grafitera y la cantante; la capa de la médica tiene dos marcas de desgarro abajo; la esclavina del veterinario tiene un bulto en el hombro; las rodilleras de la médica parecen pompones; las armas siguen facetadas y sin textura al lado de cuerpos blandos; sigue lejos de un modelo esculpido a mano (pliegues por fórmula, sin costuras reales ni asimetría de uso). Las rondas 2 a 6 se fabricaron juntas, así que van en un solo commit.
**Siguiente paso exacto:** Matías mira `capturas-acabado/personajes-v5/comparacion.jpg`, juega con el veterinario y la cantante y dice si prefiere las caras a la vista o tapadas como antes; después: acercar el arma larga al pecho para que la mano izquierda la tome, y rehacer las caras.

### 2026-12-12 · Claude (16) — Personajes v6: caras tapadas, la mano toma el arma, armas con textura, desgaste propio
**Hecho:** Matías decidió **caras tapadas** y pidió seguir con las rondas. (1) **Caras:** el veterinario vuelve a ir tapado con un pañuelo de arriero crema con listas turquesa (hace carpa de la nariz al mentón, cae en punta, nudo con dos puntas en la nuca; material nuevo `pano`); la cantante lleva una máscara de escenario rígida con hocico corto, rejilla de micrófono, marco rosado y dos correas (cada vocación tiene una máscara distinta). Ojos más apagados (blanco en sombra, sin brillo de vidrio: material `ojo`), párpado más bajo y piel sin manchones. (2) **Mano izquierda en el arma larga** (`personajes-anim.js`, solo dibujo): `manoIzqIK` busca los ángulos del hombro y el codo izquierdos que dejan la palma bajo el guardamano (`ARMAS3D.IZQ`); si no alcanza, la mano toma el arma más atrás y, lo que falte, el arma se acerca al pecho. La pose de llevar y de apuntar quedó en `SOSTEN` (codo derecho más doblado, arma más cruzada y pegada al cuerpo). No toca el disparo ni la puntería. Al correr fuerte, recargar o hacer acrobacias la mano se suelta. (3) **Formas:** hombros sin bola en grafitera y cantante, esclavina del veterinario apoyada en el hombro (sin bulto), rodilleras de la médica como concha dura con correas (ya no pompones), capa de la médica sin las dos marcas de desgarro. (4) **Armas** (`armas.py`, `personaje_lib.py`): las 12 llevan ahora textura horneada como los personajes (color 512, relieve 512, material 256): madera con veta, acero pavonado con el canto pelado y rayas, polímero mate, goma; el canto vivo de las piezas rígidas lleva un **bisel pintado en el relieve** y desgaste irregular a lo largo de la arista (también en cascos, cajones y parlante de los personajes). El juego las pinta con `matPiel` (`personajes-armas.js`). (5) **Desgaste propio** (`uso`, `suciedad`, `remiendo`, `rotura` en `personajes.py`): cada personaje tiene marcas puestas a mano y no simétricas: remiendos cosidos con puntadas desparejas, desgarros con hilachas, manchas de barro, grasa o sangre seca, cinta pegada; el barro general cambia de semilla y de lado por personaje (`L.SEM`, `L.LADO`). (6) **Lectura de lejos sin neón:** bloques de claro y oscuro: canesú claro en la cantante, esclavina oscura y pañuelo claro en el veterinario, pasada de rodillo clara en el abrigo de la grafitera. Retratos del HUD y manos de primera persona regenerados. Prueba nueva `manoEnElArma` en `tests/regresion.js` (192 casos).
**Verificado:** `npm test` completo ✔ sobre los modelos finales (sintaxis, simulación, red, regresión con la prueba nueva). Medido: en reposo, caminando y apuntando la palma queda a menos de 1,5 cm del agarre en las 8 armas largas × 6 vocaciones y el arma se corre como máximo ~1,6 cm de la mano derecha. Fotos en `capturas-acabado/personajes-v6/` (`antes/`, `despues/`, hoja `comparacion.jpg`, `despues/primera-persona-12-armas.jpg`; la carpeta no entra a git).
**No probado:** jugarlo a mano; fluidez (no se mide); en red (los demás jugadores usan el mismo dibujo, no se miró con dos navegadores); los íconos de la mochila (`img/objetos`) no se regeneraron.
**Autocrítica (lo que todavía falla):** al apuntar con la escopeta de bombeo, el fusil y el rifle de cerrojo la mano izquierda queda 13 a 19 cm más atrás del guardamano real (el brazo del modelo es corto para esas armas); la mano agarra con el puño cerrado de siempre, no gira la muñeca para envolver; el canesú claro de la cantante vuelve a marcar el hombro como hombrera en el render de cerca; el pañuelo del veterinario se lee bien a media distancia pero de muy cerca es una forma lisa con pocas arrugas; los ojos casi no se ven bajo el sombrero (mejor que de muñeco, pero sin vida); las armas ganaron material pero la forma es la misma (bloques simples) y pesan 2,6 MB en vez de 1 MB (`modelos.js` pasó de 17,3 a 19,8 MB); el desgaste de cantos mide 1 o 2 píxeles de textura y a distancia de juego no se nota; las costuras de la ropa siguen siendo las de fórmula (solo los remiendos tienen puntadas propias); la lectura a 15 m sigue dependiendo sobre todo del color, los bloques de valor ayudan poco en la noche con lluvia.
**Siguiente paso exacto:** Matías mira `capturas-acabado/personajes-v6/comparacion.jpg`, juega con el veterinario y la cantante en tercera y primera persona, apunta con un arma larga y dice si la mano izquierda se ve bien tomada y si las máscaras le gustan; después: alargar el alcance del brazo al apuntar (o adelantar el hombro izquierdo) y girar la muñeca izquierda.

### 2026-12-12 · Claude (17) — Personajes v7: rostro y ojos nuevos, armas calzadas en la mano
**Hecho:** (1) *Rostro y ojos:* cabeza nueva (cráneo más redondo, mejillas, nariz corta, cuello más grueso y corto, cabeza 5 % más grande); los ojos dejaron de ser esferas: van **pintados en la textura** (médica, cantante) o tapados con **gafas/visor** propios del oficio (veterinario, atleta, grafitera, ingeniero). Se cambia con `CV_OJOS=mixto|gafas|pintados` al generar. Cejas pintadas, pelo en mechones romos. Corregido el horneado del relieve (`_hornea` resolvía mal la base tangente y dejaba sombras a manchones). (2) *Armas en la mano:* las manos se modelan ya en postura de agarre (`manos()`: la derecha rodea la empuñadura con el índice estirado junto al gatillo; la izquierda es una C para el guardamano) y el .glb trae dónde va el arma (`extras.agarre`, `agarreI`, `agarreR`). El juego resuelve los dos brazos con IK de dos huesos (`poseArmaIK`, `_brazoIK` en `personajes-anim.js`): elige el giro del codo y la toma de la mano izquierda que menos tuercen la muñeca (`AGARRE.TOMAS`), tope de muñeca `AGARRE.munMax`, culata al hombro al apuntar (`AGARRE.culata`), pistola a dos manos (`AGARRE.apoyo`). Solo dibujo: no toca física, red ni puntería. Manos de primera persona (`manos_fp`) con la misma toma. (3) *Armas:* empuñadura ergonómica, guardamonte con gatillo, culata con carrillera y cantonera, cargador con nervios, punto de mira y alza como piezas (`armas.py`). (4) *Diseño:* nervio del casco del ingeniero siguiendo la copa, cintillo de la atleta ceñido, retratos del HUD regenerados.
**Verificado:** `npm test` completo ✔ (tres veces, la última con los modelos finales). `manoEnElArma` ahora mide también el giro de muñeca: 192 casos, palma a 0 cm del guardamano, peor muñeca 1,35 rad (tope 1,5). Fotos en `capturas-acabado/personajes-v7/`: `comparacion.jpg` (v6 contra v7), `caras-y-manos.jpg`, `ojos-dos-variantes.jpg` (pintados contra gafas), `antes/`, `despues/` y una carpeta por ronda.
**No probado:** jugarlo a mano; fluidez (no se mide; el IK hace ~40 pruebas de codo por brazo y por cuadro, por personaje con arma larga); cómo se ve en red con 4 jugadores; transiciones rápidas (recarga, voltereta, deslizamiento) solo se vieron en fotos fijas.
**Autocrítica / límites:** el índice derecho queda recto y largo (se lee "apuntando con el dedo"); los dedos no tienen huesos, así que la mano no se cierra distinto en cada arma (en el rifle de cerrojo la mano toma la madera como si hubiera empuñadura de pistola); no hay hueso de torsión del antebrazo, la manga se retuerce cerca de la muñeca; el cintillo de la atleta lo atraviesan mechones; la cara de la grafitera casi no se ve entre gorro, pelo y máscara; el pañuelo del veterinario tiene un estampado sucio; los lentes son opacos (sin transparencia). Las caras siguen siendo de muñeco: un rostro bueno pide escultura a mano o un modelo base hecho por un artista.
**Siguiente paso exacto:** Matías mira `capturas-acabado/personajes-v7/comparacion.jpg` y `caras-y-manos.jpg`, juega con dos vocaciones en tercera y primera persona, apunta con arma larga y con pistola, y dice: ¿ojos pintados o gafas para todos?, ¿el arma se ve tomada?, ¿qué personaje sigue viéndose peor? Después: doblar el índice sobre el guardamonte, toma propia para armas sin empuñadura de pistola, despejar la cara de la grafitera.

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
