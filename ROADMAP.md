# CYBER-VET · BAJO TIERRA — Plan maestro

> Documento vivo. Toda sesión (Claude, otra IA o tú) parte leyendo esto y termina actualizándolo.
> **Siguiente paso exacto:** Matías prueba la plaza tras la etapa 1 visual (escombros, sacos, mugre, charcos); según su opinión seguir con iluminar `strip()`, escotilla PM-01/pileta, o piloto Blender/texturas CC0 (ver nota Claude (2)). Orden acordado: 1) limpieza ✔ · 2) visual Plaza · 3) ciclo de juego (Fase C) · 4) personajes/mobs `.vox` · 5) hordas y más.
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

### 2026-12-11 · Codex (5) — Fase 3 de grupos, patrullas y navegación local
Hecho: los campamentos ahora tienen cuatro puntos de patrulla y espera configurable; el grupo comparte una alerta y una última posición; los enemigos se distribuyen con posiciones de flanqueo alrededor del objetivo, en vez de converger todos por la misma línea. Se añadió coordinación de líder/patrulla y API de grupos para balancear la siguiente fase.
Verificado: npm run check ✔ (53 archivos) · npm test ✔ (incluye grupos, percepcion, director, gamepad, exploración, refugio PM-01, HUD, movilidad, calidad, manifiesto, campamentos y audio/controles).
No probado: sensación de flanqueo y patrullas en tu PC; la navegación implementada es local por puntos de campamento, no navmesh completo de edificios.
Siguiente paso exacto: probar un campamento desde varios ángulos y entrar/salir de edificios; después implementar roles tácticos y rutas por portales para interiores.

### 2026-12-11 · Codex (6) — Fase 4 de roles tácticos de mobs
Hecho: los arquetipos existentes ahora tienen roles diferenciados: runners flanquean, heavies/bomberos/antimotines bloquean la trayectoria prevista, spitters mantienen distancia y zonifican, screamers funcionan como comandantes que se retiran y coordinan, y bloaters controlan área. Los parámetros tácticos quedan en js/config.js: anticipación de bloqueo, radios del screamer y distancia del spitter. Añadida la regresión tacticas.
Verificado: npm run check ✔ (53 archivos) · npm test ✔ (incluye tacticas, grupos, percepcion, director, gamepad, exploración, refugio PM-01, HUD, movilidad, calidad, manifiesto, campamentos y audio/controles).
No probado: balance real de daño, presión y rutas en tu PC; los roles se validaron por asignación y ejecución automática.
Siguiente paso exacto: probar combinaciones de roles en Hospital y Templo; después implementar eventos de horda y ataques coordinados con telegráficos claros.

### 2026-12-11 · Claude (1) — Limpieza: recorrido por todos los hitos
Hecho: nuevo `npm run recorrido` (tests/recorrido.js) que pasa por los 17 hitos de MAIPU_DATA, saca una foto frente a cada puerta en tests/out/recorrido/, revisa errores de consola y si hay colisiones en la línea de acceso. tests/shot.js y tests/interior.js ahora usan GPU (igual que regresion.js): con dibujo por software salían colores más oscuros que los reales y un cuadro negro falso abajo a la derecha (no es bug del juego; con GPU no aparece). Borrado js/core/tactil.js (controles de celular huérfanos: no se cargaba desde A.2). MAPA regenerado.
Verificado: npm test ✔ (todas) · npm run recorrido: 0 errores de consola, 16/17 accesos despejados.
Hallazgos sin corregir (los datos de puertas de MAIPU_DATA.landmarks hoy no los usa ningún código, solo el manifiesto): (1) Estadio: la puerta "Acceso Sur" (571,−380) tiene la línea de acceso tapada; el campamento real "Acceso Sur del Estadio" está en (490,−342). (2) Bomberos: la puerta está en el borde oriente (x=404) con face "e", al revés que el resto de los hitos (face = hacia donde miras al entrar). No hay convención escrita de `face`: definirla y corregir antes de B.3 (señalética).
No probado: en tu PC. La escotilla del Refugio PM-01 se ve como una caja negra lisa (pendiente para el paso visual).
Siguiente paso exacto: paso 2 del plan acordado con Matías: dejar Plaza de Maipú con el estilo objetivo (luz nocturna con contraste, piso mojado, niebla, focos y un kit de piezas para fachadas: balcones, aires acondicionados, rejas, cables, letreros, daño), usando `npm run shot` y `npm run recorrido` para comparar antes/después.

### 2026-12-11 · Claude (2) — Visual Plaza, etapa 1: escombros, sacos, mugre y charcos
Hecho: nuevo js/mundo/escombros.js (cargado antes de maipu.js). `rubble()` ahora arma montones con trozos de hormigón quebrados (prismas irregulares con oclusión por vértice), losas partidas inclinadas con fierros oxidados, ladrillos, gravilla y polvo; `sandbags()` hace sacos abultados con color y giro variados. Material nuevo "D" en ciudad.js: calcomanías de mugre (atlas TX_GRIME: mancha, grietas, aceite, barro), sin sombra. Plaza: baldosa más oscura y gastada (0xc8ccd4→0x8c8f96, senderos 0x80848a), 650 manchas en la explanada y mugre en senderos, barro de dos tonos y 28 charcos sobre la tierra, 34 charcos en la explanada, agua estancada en trincheras y montículos de tierra removida detrás de los sacos. El detalle usa semilla local (_prng): consume de rng() lo mismo que antes, y la huella del mapa (campamentos, fuegos, USE, anexos) es idéntica.
Verificado: npm test ✔ · npm run recorrido: 0 errores · fotos antes/después en 4 puntos de la plaza · triángulos de la escena 2,18 M → 2,28 M (+4,6 %); los lotes nuevos "D" suman pocas llamadas de dibujo.
No probado: en tu PC (aspecto y fluidez); montones fuera de la plaza (calles, edificios destruidos) no revisados con foto.
Siguiente paso exacto: que Matías juegue en la plaza y diga si va por buen camino. Opciones siguientes: (a) `strip()` en ciudad-torres.js dibuja sin luz ("e|"): pasarlo a material iluminado mejoraría postes, fierros y rejas en todo el mapa; (b) escotilla PM-01 y pileta con más detalle; (c) prueba piloto con Blender (requiere instalarlo) o texturas CC0 (requiere permiso para descargar).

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
