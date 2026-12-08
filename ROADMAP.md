# CYBER-VET · BAJO TIERRA — Plan maestro

> Documento vivo. Toda sesión (Claude, otra IA o tú) parte leyendo esto y termina actualizándolo.
> **Siguiente paso exacto:** Fase 0 · paso 0.3c (interfaces explícitas entre sistemas) o, si se prefiere avanzar en juego, Fase 1. Las mediciones 0.5 las hace el usuario en su PC (preferencia: no medir desde las IAs).
> **Alcance actual:** solo Plaza de Maipú (decidido el 2026-12-08). No hay campaña continua por ahora; el traslado a otras estaciones se desarrolla después.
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

## 2. Diagnóstico: con qué contamos

### Fortalezas (apostar fuerte)

| Fortaleza | Cómo la explotamos |
|---|---|
| Todo es procedural, sin archivos de arte | Las estaciones nuevas se **programan**, no se modelan. Una plantilla y datos bastan. |
| Interiores amoblados **con tipo** (cocina, baño, hospital, mercado, oficina…) | **El loot sale de los muebles que ya existen**: el hospital da medicinas, la cocina comida, la oficina chips. Es lo más original que tenemos. |
| Carga por zonas (detalle que se arma y desarma) | Base para escenas separadas: estación y superficie. |
| Niebla y color por barrio | Peligros atmosféricos (neblina ácida, tormentas). |
| Pruebas automáticas (check, fotos, rendimiento) | Cada fase se cierra con evidencia y no con "parece que funciona". |
| GPU de escritorio (RTX 4060 en el PC de desarrollo) | Sombras, decenas de luces, reflejos y bloom: ver `prototipos/`. |

### Límites (y cómo los esquivamos)

| Límite | Mitigación |
|---|---|
| `index.html` de 442 KB y 2.873 líneas | Fase 0: dividir en módulos. Así cada sesión de IA gasta menos cuota y se puede editar a mano. |
| Sin git | Fase 0: git desde el primer paso. |
| No hay juego: sin inventario, guardado, misiones ni escenas | Fase 1 construye la plomería **antes** del contenido. |
| Rendimiento real sin medir (2,3 a 3,2 M de vértices visibles) | Medir FPS en PC en Fase 0 y definir presupuestos. El juego es **solo para PC** (decisión del 2026-12-07). |
| 6 luces dinámicas, sin sombras | Estilo "oscuridad + neón + brillos falsos". El subterráneo lo favorece. |
| Three.js r128 cargado desde internet | Copiarlo dentro del proyecto (`vendor/`). No actualizarlo por ahora. |
| Personajes de bloques contra edificios semi-realistas | Dirección de arte: siluetas oscuras, equipo con luces, máscaras. Los bloques se leen como "trajes". |
| Superficie continua = cara | **Superficie por estación como zona acotada** (radio de unos 150 m), no una ciudad infinita. |

---

## 3. Ideas e innovaciones

### 3.1 El radio de exploración es diegético: el **filtro**
- No hay un muro invisible. Llevas un filtro de aire que se gasta y un **marcador de filtro** en pantalla.
- La **baliza** de la estación es una columna de luz cian visible desde toda la zona: siempre sabes dónde está tu casa.
- Cuanto más lejos de la baliza, más rápido se gasta el filtro y más interferencia hay en el HUD (ruido, glitch en el minimapa).
- **Progresión = radio**: mejores filtros y antenas repetidoras que instalas en la superficie amplían la zona segura.

### 3.2 Loot que nace de los muebles
- Cajones, refrigeradores, botiquines, estantes de góndola y escritorios son puntos **E: REVISAR**.
- Tablas de loot por tipo de recinto: `hosp → medicina, vendas` · `kit → comida, agua` · `ofi → chips, baterías` · `merc → comida, chatarra` · `bat → químicos`.
- Lo revisado queda marcado (puerta del cajón abierta). Reaparece después de X expediciones.
- **No cuesta geometría nueva**: usa lo que ya está construido.

### 3.3 El perro como sensor
- Aprovechando a Cyber-Vet y al perro: tecla o botón **"OLFATEAR"**. El perro corre hacia el loot más cercano y ladra; aparece un pulso en el minimapa.
- Más adelante el perro gruñe antes de un peligro. El compañero se vuelve mecánica, no adorno.

### 3.4 Eres el veterinario de la estación
- Clínica veterinaria como mejora de la base: curas animales (perros, gatos, ratas cibernéticas de carga) que te dan recompensas o compañeros con habilidades.
- Da identidad propia al juego frente a otros "metro postapocalípticos".

### 3.5 La estación evoluciona a la vista
Niveles de la base, cada uno visible al instante porque todo es procedural:
1. **Oscuro**: fogatas, carpas y una sola linterna colgante.
2. **Generador reparado**: los fluorescentes vuelven, parpadeando.
3. **Mercado**: puestos en la mezzanina y un vendedor con inventario.
4. **Huerto hidropónico**: luz violeta y comida estable.
5. **Clínica**: el veterinario y los compañeros.
6. **Radio**: anuncios y misiones de otras estaciones.
7. **Túnel abierto**: siguiente estación.

### 3.6 Sonido sin archivos de audio
- **Web Audio procedural**: zumbido de fluorescentes, goteras, eco, trenes fantasma lejanos y lluvia arriba. Sin descargar nada.
- **Altavoz de la estación** con `speechSynthesis` en español: *"Atención, vecinos: el mercado abre en el andén dos."* Anuncios generados con plantillas. Es gratis y muy atmosférico.
- **Vibración del control** (Gamepad API) al recibir daño o cuando el perro detecta algo.

### 3.7 Clima que obliga a volver
- **Tormenta de neblina ácida**: aviso por el altavoz, el cielo cambia de color y tienes 60 s para refugiarte en un edificio o en el metro.
- Crea tensión sin necesidad de muchos enemigos.

### 3.8 Morir no borra todo (extracción ligera)
- Si caes en la superficie, pierdes la **mochila**, no el equipo. La mochila queda marcada en el mapa y puedes recuperarla en la siguiente salida.

### 3.9 El diagrama de la red como menú
- Pantalla de mapa estilo diagrama de metro, con diseño propio: estaciones apagadas, encendidas y en conflicto.
- Es la pantalla de progreso, de viaje rápido entre estaciones conquistadas y de misiones.

### 3.10 Túneles entre estaciones como niveles de transición
- Tramos generados por semilla: vagones abandonados, bifurcaciones, ratas, agua y derrumbes. Cortos (2 a 4 minutos), oscuros y con linterna.
- La linterna gasta batería y es **una de las 6 luces**, así que el límite técnico se vuelve mecánica.

### 3.11 Vagones como casas
- Los trenes detenidos en el andén son viviendas: cortinas, ropa colgada, luces de colores. Es reaprovechamiento visible y muy fotogénico.

### 3.12 Semilla compartible
- Cada mundo tiene una semilla. Un código de 6 letras permite que otra persona juegue la misma superficie.

### 3.13 Modo foto
- Cámara libre que oculta el HUD (ya tenemos la técnica en `tests/interior.js`). Sirve para mostrar el juego y para revisar arte.

---

## 4. Las estaciones (borrador)

Cada estación es un **archivo de datos** más su decoración propia. Nombres reales; señalética propia.

| Acto | Estación | Tema / idea | Nuevo en el juego |
|---|---|---|---|
| 1 | **Plaza de Maipú** | Hogar. Andén isla, mezzanina mercado, salida a la plaza. | Todo el bucle básico. |
| 1 | Túnel a Santiago Bueras | Primer túnel, tutorial de linterna. | Túneles. |
| 2 | **Del Sol / Laguna Sur** | Estaciones elevadas o en superficie: refugio expuesto, vientos ácidos. | Clima como enemigo. |
| 3 | **San Pablo** | Gran nodo de combinación: ciudad-mercado, facción comerciante. | Facciones y comercio entre estaciones. |
| 4 | **Quinta Normal** | Parque y museos tomados por la vegetación mutada. | Fauna, la clínica veterinaria brilla. |
| 5 | **Plaza de Armas** | Centro histórico, catedral como fortaleza. | Mazmorra vertical. |
| 6 | **Baquedano** | Frontera: la red se corta. Cliffhanger. | Final del primer arco. |

*El orden y las estaciones se ajustan cuando terminemos el Acto 1.*

### Plantilla de estación (datos)
```js
{ id:"plaza-maipu", nombre:"Plaza de Maipú", linea:5,
  anden:{tipo:"isla", largo:80, ancho:9, profundidad:-14},
  mezzanina:{mercado:true}, salidas:[{x:312,z:-68}],
  superficie:{distrito:5, radio:150, semilla:1},
  loot:"urbano", peligros:["perros","neblina"],
  faccion:"vecinos", nivelBase:0 }
```

---

## 5. Arquitectura técnica objetivo

```
cyber-vet-web/
  index.html            ← solo carga scripts, sin lógica
  vendor/three.min.js   ← local, ya no desde internet
  js/
    config.js           ← PERILLAS editables a mano (radio, precios, loot, colores)
    core/   render, input, fisica, camara, luces, audio
    mundo/  geometria (abat, RB, LT…), texturas, edificios, interiores, muebles, superficie
    juego/  estado, guardado, inventario, items, loot, misiones, escenas, hud
    estaciones/ plaza-maipu.js, (siguientes…)
  tests/   check, fotos, perf, + guardado y escenas
```

- **Scripts clásicos (`<script src>`)**, sin bundler: se sigue abriendo igual y cualquiera lo entiende.
- **Gestor de escenas**: `Escena {cargar, descargar, actualizar}`. La superficie de Maipú y la estación son escenas. El cambio se hace con un fundido a negro y la memoria se libera.
- **Estado único serializable** (`GS`): jugador, inventario, mejoras de la base, misiones y semilla. Se guarda en `localStorage`, con exportar e importar.
- **Ítems y loot como tablas de datos**, nunca escritos dentro de la lógica.
- **Bus de eventos** (`emit("loot",…)`) para que las misiones escuchen sin ensuciar el código.

### Presupuestos (se fijan en Fase 0 con mediciones en PC)
| Medida | PC modesto | PC objetivo |
|---|---|---|
| FPS | ≥ 30 | ≥ 60 |
| Vértices visibles | por definir | por definir |
| Luces dinámicas | 4 | 6 |
| Carga inicial | < 8 s | < 4 s |

---

## 6. Plan por fases

Regla: **cada fase deja el juego jugable**, termina con verificación y se cierra con un commit.

### Fase 0 · Cimientos (2 a 3 sesiones)
- [x] 0.1 `git init` + primer commit; `.gitignore` para respaldos y logs.
- [x] 0.2 Copiar Three.js a vendor/ y quitar la dependencia de internet.
- [ ] 0.3 Dividir la lógica en módulos sin cambiar comportamiento. Verificar con npm run check y fotos antes y después: deben ser idénticas.
  - [x] 0.3a Extraer CSS y JavaScript de index.html; conservar el JavaScript como script clásico.
  - [x] 0.3b Separar js/game.js por sistemas: 22 scripts clásicos en `js/core`, `js/mundo` y `js/juego` (orden de carga en index.html).
  - [ ] 0.3c Interfaces explícitas entre sistemas (hoy comparten el ámbito global de los scripts clásicos).
- [x] 0.4 Crear `config.js` con las perillas existentes (movimiento, jugador y progreso, habilidades, niebla, cámara, lluvia, radio de detalle).
- [ ] 0.5 Medir FPS en PC en 3 puntos de la plaza. Anotar los resultados aquí y fijar presupuestos.
- [ ] 0.6 Niveles de calidad (bajo, medio, alto) según el resultado.
- **Listo cuando:** el juego se ve y funciona igual, está en git, carga sin internet y conocemos los números de rendimiento.

### Fase 1 · Núcleo de juego (3 a 4 sesiones)
- [ ] 1.1 Estado `GS` + guardado y carga automáticos, con prueba de ida y vuelta.
- [ ] 1.2 Inventario (mochila con peso o espacios) + HUD táctil.
- [ ] 1.3 Tabla de ítems y tablas de loot por tipo de recinto.
- [ ] 1.4 Gestor de escenas con fundido (por ahora superficie ↔ sala de prueba).
- [ ] 1.5 Filtro + baliza + radio diegético.
- [ ] 1.6 Muerte → mochila perdida y recuperable.
- **Listo cuando:** puedo salir, revisar un cajón, llevarme algo, morir o volver, y el juego lo recuerda al recargar.

### Fase 2 · Estación Plaza de Maipú (3 a 5 sesiones)
- [ ] 2.1 Plantilla de estación + datos de Plaza de Maipú.
- [ ] 2.2 Estructura: andén isla, vías, bóveda, escaleras, mezzanina y torniquetes.
- [ ] 2.3 Señalética propia (tipografía, flechas, nombre de estación).
- [ ] 2.4 Base nivel 0: carpas, fogatas, vagón-casa, ropa colgada, NPCs quietos.
- [ ] 2.5 Bajada desde el búnker de la plaza (USE existente en 312,-68) y salida de vuelta.
- [ ] 2.6 Túnel norte bloqueado: "ZONA PELIGROSA · PRÓXIMAMENTE".
- [ ] 2.7 Fotos y medición de FPS dentro de la estación.
- **Listo cuando:** bajo, recorro la estación, subo, y se mueve dentro del presupuesto.

### Fase 3 · Bucle completo (3 a 4 sesiones)
- [ ] 3.1 Puntos de loot en muebles de la superficie (E: REVISAR) + perro olfateador.
- [ ] 3.2 Vendedor en la mezzanina: vender y comprar filtros y baterías.
- [ ] 3.3 Mejoras de la base, niveles 1 a 3 (generador, luces, mercado), visibles.
- [ ] 3.4 Tablón de encargos: 3 misiones simples (traer X, explorar Y, rescatar perro).
- [ ] 3.5 Tormenta ácida como evento.
- **Listo cuando:** una partida de 20 minutos tiene objetivo, riesgo y recompensa.

### Fase 4 · Vida y sonido (2 a 3 sesiones)
- [ ] 4.1 Audio procedural (Web Audio) para la estación y la superficie.
- [ ] 4.2 Altavoz con voz sintetizada.
- [ ] 4.3 NPCs con rutinas simples (caminar entre puntos, conversar, dormir).
- [ ] 4.4 Peligros en la superficie: perros salvajes, drones.
- [ ] 4.5 Vibración del control.

### Fase 5 · Pulido del Acto 1 (2 sesiones)
- [ ] Mapa de la red como menú, modo foto, tutorial ligero, balance de economía, prueba con otra persona.
- **Hito: primera versión mostrable.**

### Fase 6 en adelante · Expansión
- Túnel a Santiago Bueras → nueva estación con la plantilla. Repetir por acto.
- Clínica veterinaria y compañeros, facciones, semilla compartible.

---

## 7. Riesgos y planes B

| Riesgo | Señal | Plan B |
|---|---|---|
| El PC no mueve la superficie con todo activado | < 45 FPS en Fase 0 | Calidad baja: menos interiores cargados, radio de detalle menor, sin brillos. |
| Dividir el archivo rompe algo sutil | Fotos distintas antes y después | Dividir en pasos pequeños, un commit por módulo, comparar fotos en cada paso. |
| El alcance crece sin control | Fase con más de 6 sesiones | Recortar a lo que exige el pilar; el resto va a "Ideas en espera". |
| Se acaba la cuota a mitad de tarea | — | Commits pequeños + nota de cierre (sección 8). Nunca dejar el juego roto en `main`. |

---

## 8. Protocolo para trabajar con varias IA (Claude, Gemini u otra)

Cuando se acaba la cuota de una IA, el trabajo sigue con otra. Para que eso funcione, **el proyecto debe explicarse solo**: ninguna IA recuerda conversaciones anteriores, todo lo importante tiene que estar escrito aquí.

### Archivos de arranque
| Archivo | Lo lee | Contenido |
|---|---|---|
| `CLAUDE.md` | Claude Code | Reglas y contexto técnico (fuente de verdad) |
| `GEMINI.md` | Gemini CLI | Apunta a `CLAUDE.md` y a este ROADMAP |
| `AGENTS.md` | Codex, Cursor, Copilot y otros | Lo mismo |
| `ROADMAP.md` | Todas | Plan, decisiones, siguiente paso y notas de cierre |

Si una regla cambia, se cambia **solo en `CLAUDE.md`**; los otros dos solo apuntan.

### Al empezar cualquier sesión (con cualquier IA)
> "Lee `CLAUDE.md` y `ROADMAP.md`. Haz el **siguiente paso exacto** y nada más. Al terminar, deja la nota de cierre en la sección 10 y actualiza el siguiente paso."

### Al terminar cualquier sesión: nota de cierre (pegar en la sección 10)
```
### AAAA-MM-DD · <Claude / Gemini / otra>
Hecho: …
Verificado: npm run check ✔/✘ · consola sin errores ✔/✘ · fotos revisadas ✔/✘
No probado: …
Siguiente paso exacto: …
```

### Reglas para que el relevo no rompa nada
- **Commit al final de cada sesión**, con un mensaje que diga qué IA lo hizo. Si la siguiente IA rompe algo, se vuelve atrás con git.
- **Una sesión = un paso** del checklist. Nunca dejar `index.html` (o los módulos) a medio editar.
- **Verificar siempre igual**, sin importar la IA: `npm run check`, sin errores de consola, fotos con `tests/` o `prototipos/foto.js`.
- Las decisiones tomadas (sección 12) **no se reabren** sin preguntarte. Una IA nueva no debe "mejorar" el estilo por su cuenta.
- Pedir trabajo **nombrando el archivo** (sobre todo tras dividir en módulos): la IA lee menos y se equivoca menos.

### Qué IA para qué (sugerencia)
- **Diseñar sistemas nuevos** (escenas, estado, plantilla de estación): el modelo más potente disponible.
- **Tareas mecánicas** (mover código, ajustar valores, textos, correr pruebas): cualquiera, incluso un modelo económico.
- **Revisión cruzada:** que una IA revise el commit de la otra antes del siguiente paso. Atrapa errores baratos.

### Lo que puedes hacer tú entre sesiones
- Diseñar personajes en **MagicaVoxel** (sección 12) y guardarlos en `references/personajes/`.
- Cambiar perillas en `js/config.js` (cuando exista).
- Probar el juego y anotar bugs en la sección 9.
- Dibujar las estaciones en papel y juntar fotos de referencia en `references/`.
- Escribir textos: anuncios del altavoz, ítems, diálogos y misiones.

---

## 9. Bugs y pendientes conocidos
- Letrero URGENCIAS medio oculto desde lejos.
- Torre: altura de piso (FH = 5,6) por revisar.
- Rendimiento real: nunca medido en PC.
- Personajes vóxel: los cubitos parpadean en movimiento; necesitarán suavizado de bordes (FXAA/TAA).

## 10. Notas de cierre de sesión
### 2026-12-07 · Claude
Hecho: plan maestro (este documento). Sin cambios de código.
Siguiente paso exacto: Fase 0 · 0.1 (`git init` + primer commit).

### 2026-12-07 · Claude (2)
Hecho: prototipos visuales en `prototipos/` (estación con 4 jugadores, comparación de estilos). Decisiones: solo PC, personajes Vóxel HD, relevo entre IAs (`GEMINI.md`, `AGENTS.md`). Sin cambios en `index.html`.
Verificado: renders sin errores de consola (RTX 4060). No probado: FPS en movimiento.
Siguiente paso exacto: Fase 0 · 0.1 (`git init` + primer commit).

### 2026-12-07 · Claude (3)
Hecho: `index.html` había sido reemplazado por otra versión (330 KB, sin interiores; origen desconocido, no fue Claude). Se reconstruyó la versión final desde `index-respaldo-pre-muebles.html` + las ediciones registradas (442.374 bytes, igual al original) y se restauró. La versión reemplazada quedó en `index-reemplazado-2232.html` (fuera de git). Fase 0 · 0.1 hecha: git iniciado, primer commit `59621eb`.
Verificado: npm run check ✔ · consola sin errores ✔ · fotos de interiores ✘ (no se recorrieron todas las habitaciones).
Siguiente paso exacto: Fase 0 · 0.2 (copiar Three.js a `vendor/`).

---


### 2026-12-08 · Codex
Hecho: Three.js r128 local; index.html carga CSS y lógica desde archivos separados. Se conservó el script clásico/IIFE para no alterar el alcance de variables.
Verificado: npm run check ✔ · captura de inicio ✔ · consola sin errores ✔.
No probado: rendimiento en navegador normal con aceleración gráfica.
Siguiente paso exacto: Fase 0 · paso 0.3b (separar la lógica de js/game.js en módulos con interfaces explícitas).

### 2026-12-08 · Claude (4) — optimización de rendimiento
Hecho: geometría con búferes tipados (GA) en vez de push a arreglos; texturas de datos sin canvas (y se suelta la copia en RAM al subirlas); quitadas texturas madera/tela que se generaban dos veces; grain() con canvas en CPU; updArq ya no bloquea 400 ms el primer cuadro (solo en teletransportes); 1 material por tinte de enemigo y sprites de vida compartidos; #flash cacheado; aimDir y cámara con 1 consulta a la grilla; partículas en 1 InstancedMesh; humo en 1 THREE.Points; suelo mojado corta a 380 m; lotes estáticos con niebla se ocultan pasados ~440 m. Compatible con la campaña de Benja (arena conserva las partículas).
Medido (tests/arranque.js, RTX 4060, 3 pares alternados): cuadro peor en juego 46-51 ms → 18-19 ms; materiales 549 → 250; arranque 2,65 s → 2,6 s (sin cambio real: lo ahorrado en CPU se va en compilar 2 shaders nuevos en el primer cuadro; la compilación de shaders, ~0,8-1 s, es hoy el mayor costo del arranque).
Verificado: npm run check ✔ · consola sin errores (exploración y campaña hasta la estación 2) ✔ · capturas lado a lado calle/interior/combate/arena/humo ✔.
No probado: PC sin GPU dedicada; el 9,9 s del informe de optimización no se reprodujo en este equipo (aquí arranca en ~2,6 s).
Pendiente: FXAA opcional (necesita cambiar el filtro del render target y revisar el look); reducir variantes de shader para bajar la compilación.

### 2026-12-08 · Claude (5) — sin reflejo de charcos
Decisión del usuario: el reflejo del agua en el piso no es necesario. Se quitó renderReflection/wetMesh: volvía a dibujar toda la ciudad cada cuadro (~220 draw calls extra). qBoxes en la campaña ya no crea un arreglo por consulta.
Medido (tests/fps.js, sin vsync, RTX 4060): inicio ~400 → ~700 fps; campamento ~210-310 → ~400-470 fps.
Verificado: npm run check ✔ · consola sin errores ✔ · capturas calle/combate/interior: solo cambia el brillo del asfalto ✔ · campaña hasta estación 2 ✔.
No probado: PC sin GPU dedicada.

### 2026-12-08 · Claude (6) — arreglos rápidos por cuadro
Hecho: HUD con elementos cacheados que solo escribe lo que cambió; números de daño movidos con transform y tamaño del escenario cacheado (ResizeObserver); minimapa con índice espacial de 32 m (mismo orden de dibujo); wander de enemigos sin crear una función por cuadro.
Verificado: npm run check ✔ · consola sin errores ✔ · HUD, minimapa, números de daño y campaña hasta la estación 2 ✔. Sin mediciones de rendimiento (preferencia del usuario: optimizar por lectura de código).
Siguiente: paso 0.3b (separar game.js en archivos, con scripts clásicos según la sección 5).

### 2026-12-08 · Claude (7) — game.js separado en archivos
Hecho: `js/game.js` (2.975 líneas) se partió sin cambiar el código en 22 scripts clásicos: `js/core/` (arranque, render, postproceso, audio, entrada, fisica, camara, tactil, bucle), `js/mundo/` (texturas, nivel, ciudad, arquitectura, muebles, manzanas, maipu) y `js/juego/` (personajes, particulas, estado, avisos, combate, hud). Comparten el ámbito global, así que **el orden de carga de index.html importa** (bucle.js va al final). Los dos `return` de arranque (sin Three.js / sin WebGL) pasaron a `throw`. `npm run check` (tests/check.js) revisa cada archivo y además todos juntos, para detectar nombres declarados dos veces.
Decisión del usuario: por ahora el juego es solo Plaza de Maipú, sin campaña continua; el traslado a otras estaciones se desarrolla después. El código de campaña de Benja (js/campaign.js) sigue ahí sin tocar.
Verificado: npm run check ✔ · consola sin errores por http://localhost:3000 y por doble clic (file://) ✔ · caminar, saltar, disparar, mapa grande, panel de ajustes, primera persona ✔ · campaña hasta la estación 2 ✔ · capturas ✔.
No probado: controles táctiles y mando.
Aviso para otras IAs y colaboradores: `js/game.js` ya no existe; los cambios locales sobre ese archivo hay que llevarlos al archivo nuevo que corresponda.
Siguiente paso exacto: Fase 0 · paso 0.4 (`config.js` con las perillas existentes).

### 2026-12-08 · Claude (8) — config.js
Hecho: `js/config.js` (se carga primero) junta las perillas que estaban repartidas: movimiento (los mismos del panel T), punto de inicio, nivel máximo y fórmulas de XP/vida/energía/daño, nivel/energía/recarga/daño de las 4 habilidades, color y densidad de niebla, campo de visión, distancia de cámara, gotas de lluvia y radio de detalle PC/táctil. Los valores son exactamente los de antes. La niebla falsa de los edificios (fogD) ahora lee la densidad de la escena en vez de repetir 0.0075.
Verificado: npm run check ✔ · consola sin errores (http y doble clic) ✔ · caminar, saltar, mapa, panel ✔ · campaña hasta estación 2 ✔ · capturas antes/después con la misma diferencia que dos corridas del mismo código (lluvia y grano) ✔.
No probado: controles táctiles y mando. Ojo: los ajustes de movimiento guardados por el jugador en el navegador pisan config.js (el botón restablecer del panel vuelve a config.js).
Pendiente para config.js: enemigos (vida, daño, aparición) y loot, cuando existan como tablas de datos.
Siguiente paso exacto: Fase 0 · paso 0.3c (interfaces explícitas) o Fase 1.

### 2026-12-08 · Claude (9) — íconos en los botones
Hecho: hoja de 18 íconos generada por el usuario con Gemini (`img/iconos/hoja-gemini.webp`), recortada en PNG de 128 px con fondo transparente (`img/iconos/*.png`). Puestos con CSS en: los 6 personajes, Exploración original, Ajustes, Mochila, las 4 habilidades (Dardo cambia a mira al pasar a Disparo en la campaña) y los botones táctiles Saltar, Dardo/Disparar, Vista y Mapa. Deslizar, Usar y Correr siguen solo con texto (no había ícono). `pantalla.png` quedó sin usar: no hay botón de pantalla completa (se activa sola en táctil).
Verificado: npm run check ✔ · consola sin errores y sin imágenes faltantes ✔ · capturas de inicio, exploración, campaña y modo táctil ✔.
No probado: en un celular real.
Siguiente paso exacto: Fase 0 · paso 0.3c (interfaces explícitas) o Fase 1.

### 2026-12-08 · Claude (10) — zombis vóxel HD
Decisión del usuario: todos los enemigos son zombis con buen acabado visual; los jefes, grandes, muy deformes y aterradores. Habrá oleadas (campaña) y campamentos estáticos (exploración).
Hecho: prototipo aprobado en `prototipos/estilos.js` (`?estilo=zombis` y `?estilo=jefe`, fotos en `prototipos/fotos/estilo-zombis.png` y `estilo-jefe.png`). Nuevo `js/juego/zombis.js`: 6 zombis (caminante, corredor, bruto, escupidor, hinchado, gritón) y el jefe "La Amalgama", en vóxel de 3 cm con solo las caras visibles y geometría compartida por tipo; animación de paso, brazos estirados, ataque y caída al morir (el cadáver queda ~7 s y se hunde). La campaña de Benja usa estos modelos para walker/runner/heavy/boss (el jefe ahora es más grande, escala 2,9); si zombis.js no carga, vuelve al modelo de bloques.
Verificado: npm run check ✔ · consola sin errores ✔ · capturas de los 7 modelos en la plaza, ataque y cadáver ✔ · campaña hasta la estación 2 ✔ · doble clic ✔.
No probado: muchos zombis a la vez (cada zombi son ~11 mallas); escupidor, hinchado y gritón todavía no tienen comportamiento propio.
Siguiente paso exacto: oleadas en Plaza de Maipú (5 oleadas, minijefe en la 3 y La Amalgama en la 5), luego campamentos de zombis en exploración y el combate del jefe.

### 2026-12-08 · Claude (11) — oleadas en Plaza de Maipú
Hecho: en la campaña, la estación Plaza de Maipú ahora es una defensa por oleadas (tabla en `config.js` → `oleadas`; con `lista: []` se desactivan). Empiezan 8 s después de equipar un arma; 5 oleadas con 20 s de descanso; máximo 16 zombis vivos a la vez; aparecen en calles a 26–44 m, en grupo y desde dos frentes. Oleada 3: minijefe "El Capataz" (bruto gigante que golpea el suelo). Oleada 5: jefe "La Amalgama" (1600 de vida, golpe en círculo rojo). Conductas nuevas: escupidor (se queda a media distancia y lanza ácido), hinchado (revienta al alcanzarte o al morir y daña a todos alrededor, también a otros zombis), gritón (llama 2 zombis, hasta 2 veces). El acceso al metro se abre al despejar la plaza.
Verificado: npm run check ✔ · consola sin errores ✔ · las 5 oleadas completas con todos los tipos, minijefe y jefe ✔ · capturas de oleada 4 y 5 ✔ · campaña hasta la estación 2 (con oleadas desactivadas en la prueba) ✔.
No probado: jugarlo de verdad (dificultad, si el jefe es justo, si el ácido se esquiva); las pruebas matan a los zombis por código. El ácido usa el mismo proyectil que los drones (no es verde).
Siguiente paso exacto: que el usuario juegue las oleadas y ajuste config.js; luego campamentos de zombis en exploración y un combate de jefe con más fases.

### 2026-12-08 · Claude (12–14) — más variedad de zombis
Hecho: los zombis caminaban de espaldas (el modelo miraba al revés); corregido. Modo prueba en `config.js` (`oleadas.prueba`, hoy en true): la primera oleada trae uno de cada tipo, El Capataz y La Amalgama. 14 zombis nuevos con más detalle: guardia, escolar, feriante, abuela, metrero (trabajador del metro con linterna), delivery (visor roto y caja con neón), punk (cresta de neón e implantes), antimotín (armadura y escudo), bombero, quemado (grietas de brasa), cloaquero (lodo y rata al hombro), reptante (sin piernas, se arrastra), cyborg (brazo mecánico) y enfermera. Tabla de tipos en zombis.js (andar, vida, velocidad, tamaño). En las oleadas, cada walker/runner/heavy sale como una variante al azar de su grupo (`oleadas.variantes`).
Verificado: npm run check ✔ · consola sin errores ✔ · fotos de los 20 tipos animados en la plaza ✔ · 5 oleadas con variantes ✔ · modo prueba ✔ · campaña hasta la estación 2 ✔.
No probado: rendimiento con 16 zombis de tipos distintos en PC modesto (20 geometrías en memoria).
Pendiente: poner `oleadas.prueba` en false para jugar normal.

### 2026-12-08 · Claude (15) — calles con más luz y mobiliario
Hecho: nuevo `js/mundo/calles.js` (va antes de maipu.js en index.html; maipu.js llama a `streetDress()` después de `roadLamps()`). Faroles cada 40 m alternando vereda, con brazo sobre la calzada, cabezal con lente, cono tenue, charco de luz en el suelo y reflejo alargado en el asfalto mojado; más faroles de sodio (cálidos) y la luz dinámica bajada de 1 a 0,6 para no quemar las fachadas. Veredas: paraderos con panel de publicidad luminoso (sin marcas), basureros con bolsas, bancas, grifos, tambores con fuego (luz que parpadea), basura (cajas, colchones, neumáticos), quioscos cerrados con neón. Postes de luz eléctrica con 3 cables colgando y transformadores. Semáforos en las esquinas de cada cruce (algunos apagados). En la calzada: alcantarillas (algunas con vapor) y manchas de agua. Todo va a los lotes estáticos (sin mallas ni luces dinámicas nuevas); los objetos se ponen solo donde no chocan con muros, casas ni postes.
Verificado: npm run check ✔ · consola sin errores ✔ · fotos de 4 calles antes y después ✔ · juego, campaña hasta la estación 2 y apertura por archivo ✔.
No probado: rendimiento (por decisión no se mide el PC; son solo más vértices en los mismos lotes) ni todas las calles del mapa (solo 4 puntos).
Siguiente paso exacto: que el usuario recorra las calles y diga qué falta; luego campamentos de zombis en exploración.

### 2026-12-08 · Claude (16) — 8 abominaciones (jefes deformes)
Hecho: en `js/juego/zombis.js`, 8 jefes nuevos del tamaño de La Amalgama (2,3 a 3 veces una persona), cada uno con silueta propia: **El Coro** (columna de carne con nueve caras que gritan; llama a la horda), **La Madre** (vientre gigante con sacos de ácido; escupe 3 chorros en abanico y revienta en ácido al morir), **El Tejedor** (araña con seis patas de hueso; salta sobre ti), **El Cosido** (cuerpos cosidos con grapas y brazos de gorila; golpes al suelo seguidos), **La Boca** (el pecho es una boca vertical con costillas de dientes y ojos en tallos; escupe ácido), **El Cableado** (envuelto en cables con un transformador en el pecho; descarga en un círculo azul más grande), **La Colmena** (agujeros con larvas que brillan; suelta reptantes) y **El Desollado** (gigante sin piel con garras larguísimas; salta). Tabla `ABOM` (nombre, poder, aviso) y ayudas de diseño (`seg`, `face`, `aArms`, `aLegs`). En `campaign.js`: `abomPower` con los poderes; el golpe al suelo ahora es por jefe (cada uno con su círculo; antes había uno solo compartido, que fallaba con dos jefes a la vez). En `config.js`: `oleadas.abominacionVida` (900) y `abominaciones: [...]` por oleada (oleadas 2 a 5); el modo prueba las trae todas.
Verificado: npm run check ✔ · consola sin errores ✔ · fotos de las 8 ✔ · oleada de prueba: salen las 8, golpean, saltan, La Colmena suelta crías, al matarlas no quedan círculos ✔ · juego, campaña hasta la estación 2 y apertura por archivo ✔.
No probado: si son justas jugando de verdad (las pruebas son con el jugador invulnerable); el ácido sigue usando el proyectil rojo de los drones.
Siguiente paso exacto: que el usuario las juegue y ajuste vida y oleadas en config.js; luego campamentos de zombis en exploración.

### 2026-12-08 · Claude (17) — ataques para esquivar y zombis que no se atraviesan
Hecho: nuevo `js/juego/zataques.js` (va después de zombis.js) con 9 ataques que se anuncian antes de pegar y se esquivan con la movilidad: globo de ácido en arco que cae donde marca el círculo y deja charco (o telaraña que frena hasta que saltas), abanico de proyectiles con líneas de aviso, onda expansiva (se salta), fila de púas que avanza (sal de la línea), lluvia de cosas sobre círculos alrededor tuyo, rayo que barre bajo (se salta) o alto (deslízate con C), orbes que te persiguen girando lento, salto del jefe sobre ti con onda al caer, y succión que te arrastra y muerde. El dash da invulnerabilidad contra todos. La primera vez que aparece cada uno sale un consejo. Reparto (`ataques` en ABOM de zombis.js, tabla ZATK en campaign.js): Coro orbes+grito+llamar · Madre lluvia de ácido+globo+abanico · Tejedor salto+telaraña · Cosido golpe+doble onda · Boca abanico+succión+globo · Cableado rayo bajo/alto+golpe azul · Colmena lluvia de larvas+crías · Desollado púas+salto · Amalgama golpe+onda+lluvia de escombros · Capataz golpe+onda. Zombis comunes: el escupidor lanza globos de ácido con charco, el gritón suelta una onda, el hinchado deja charco al reventar. Los golpes al suelo ahora terminan en una onda para saltar. Colisión entre zombis: se empujan (el más grande se mueve menos), ya no se atraviesan.
Verificado: npm run check ✔ · consola sin errores ✔ · foto de cada ataque ✔ · daño real quedándose quieto (onda y globo) ✔ · oleada de prueba con las 8 abominaciones atacando ✔ · solape máximo entre zombis 5 % en 302 muestras ✔ · golpe al suelo de Cosido y Cableado ✔ · juego, campaña hasta la estación 2 y apertura por archivo ✔.
No probado: jugarlo de verdad (si los tiempos de aviso son justos, si esquivar se siente bien); los zombis siguen atravesando al jugador (solo chocan entre ellos).
Siguiente paso exacto: que el usuario juegue y diga qué ataques se sienten injustos o fáciles; los números están en ZATK (campaign.js) y en cada función de zataques.js.

### 2026-12-08 · Claude (18) — HUD con marcos de neón (kit de interfaz de Gemini)
Hecho: la hoja de interfaz de Gemini (`img/hud/hoja-gemini.jpg`) se recortó en 20 PNG transparentes en `img/hud/` (panel, panelChico, esquina, marcoRetrato, insignia, barras verde/cian/amarilla, barraJefe, avisos cian y rojo, casillas normal/amarilla/bloqueada, minimapa, botón, tecla, píldora, divisor y mira). Todo el estilo nuevo está en un bloque al final de `css/game.css`: los marcos de tamaño variable usan border-image y el relleno oscuro lo pone el CSS. Cambios: panel de misión con marco y divisor · barra de jefe nueva arriba al centro (`#bossbar`, calavera, nombre y vida del jefe o abominación más fuerte viva; antes el nombre y el % iban dentro del texto de estado) · avisos con banner cian o rojo según el color · retrato octogonal con el ícono de la profesión e insignia con el número de nivel (`#lvb`; `#lvl` ahora muestra solo el nombre) · barras de vida, energía, stamina y XP con marco · casillas de habilidades con marco normal, amarillo para la de profesión y gris con candado cuando están bloqueadas · minimapa con marco de brújula (`#mmf`) · botones con forma de píldora · teclas E, I, H dibujadas · mira nueva · mochila y ajustes con marco de panel.
Verificado: npm run check ✔ · consola sin errores ✔ · fotos de campaña con jefe, aviso rojo, mochila, ajustes y estación 2 ✔ · juego, campaña hasta la estación 2 y apertura por archivo ✔.
No probado: otras resoluciones aparte de 1280×720 (todo escala con el ancho, pero en pantallas muy anchas o bajas puede quedar justo); el botón Mochila queda tapado por el panel de ajustes cuando está abierto; los íconos de zombis y jefes de Gemini aún no llegan, así que la barra del jefe no tiene retrato.
Siguiente paso exacto: cuando lleguen las hojas de íconos de personajes, zombis y jefes, recortarlas y ponerlas en el retrato, la selección de personaje y la barra del jefe.

### 2026-12-08 · Claude (19) — repo listo para trabajar por turnos con otras IA
Hecho: `npm test` corre la sintaxis y las pruebas nuevas de `tests/regresion.js` (antes vivían fuera del repo): abrir por archivo, exploración (caminar, saltar, mapa M, ajustes T), campaña hasta la estación 2 y HUD con jefes (barra del jefe, retrato, mochila, ajustes). Levanta su propio servidor en el puerto 3107, deja fotos en `tests/out/regresion/` y falla con código 1 si algo se rompe. `AGENTS.md` (Codex y otros) y `GEMINI.md` (Gemini CLI, Jules) reescritos con las reglas completas: cómo probar, sin push sin permiso, sin medir la PC, autos desactivados, formato de la nota de cierre. `CLAUDE.md`: puerto corregido (3000, no 8080) y mención de `npm test`.
Verificado: npm test ✔ (4 de 4 pruebas, consola sin errores) ✔.
No probado: que Gemini CLI o Codex lean y sigan bien las instrucciones; eso se ve en su primer turno.
Siguiente paso exacto: el que sigue de Claude (18): recortar las hojas de íconos de personajes, zombis y jefes de Gemini cuando lleguen y ponerlas en el retrato, la selección de personaje y la barra del jefe. Mientras tanto, cualquier IA puede tomar ajustes pedidos por el usuario.

### 2026-12-08 · Claude (20) — HUD menos invasivo
Hecho: la pantalla muestra menos cosas a la vez (bloque "HUD que no estorba" al final de `css/game.css` y lógica en `hud()` de `js/juego/hud.js`). Fuera: velocímetro y estado (QUIETO/SPRINT), botones Ajustes y Mochila (siguen con T e I), barra de teclas E/I/H (el aviso "E · …" ya sale solo al acercarse) y la línea de resumen del panel de misión (pistola, protección, botiquines; está en la mochila). Los controles completos se ven los primeros 14 s y después con F1; abajo a la derecha queda una línea chica de teclas (`#keys`). El panel de misión muestra solo la estación y el objetivo, más chico. Los avisos, la barra del jefe y el minimapa son más chicos. La barra de stamina solo aparece cuando no está llena. Las casillas bloqueadas quedan casi transparentes. Modo calma: con la vida llena, sin zombis a menos de 30 m y sin habilidades recargando, el retrato, las barras, las casillas y el minimapa se atenúan; vuelven al 100 % apenas hay pelea. Los letreros chicos del mundo (cajas, taller, fusible…) aparecen al acercarse (de 16 a 10 m); los grandes (estación, salida) se ven siempre. En `tests/regresion.js` la prueba del salto ahora mide la altura máxima en un segundo (medir en un instante fallaba a veces).
Verificado: npm test ✔ (4 de 4) · consola sin errores ✔ · ayuda que se esconde a los 14 s, F1 la muestra y la esconde, el modo calma se apaga al perder vida ✔ · fotos de campaña con jefe y exploración ✔.
No probado: jugarlo de verdad (si 30 m es buena distancia para el modo calma, si se extrañan los botones con el mouse); en celular no se revisó (solo PC).
Siguiente paso exacto: que el usuario lo juegue y diga qué echa de menos o qué sigue sobrando; después, los íconos de Gemini (ver Claude 18).

### 2026-12-08 · Claude (21) — fotos de partida real y un error al morir
Hecho: partida de verdad en un Chromium visible con GPU (teclas reales; solo la cámara apunta al zombi más cercano y la pistola se toma por código), fotos en `tests/out/ingame/`. Arreglado: si el jugador moría a mitad de un ataque de jefe, `ZA.update` (zataques.js) seguía recorriendo la lista que `clear()` acababa de vaciar y tiraba "Cannot read properties of undefined (reading 't')"; ahora recorre una copia. `index.html` declara un favicon vacío (el navegador pedía `/favicon.ico` y salía un 404 en la consola).
Verificado: npm run check ✔ · el caso reproducido (ataque que limpia la lista en su paso) ya no falla ✔ · 3 partidas más sin errores en consola ✔.
Visto en las fotos y sin arreglar: la cámara se mete dentro de las abominaciones y jefes gigantes cuando están encima (la pantalla se llena de su cuerpo); la oleada de prueba (`oleadas.prueba: true`) con todos los jefes a la vez mata al jugador en segundos; el aviso grande del centro choca con los números de daño.
Siguiente paso exacto: que el usuario decida qué arreglar primero de esas tres cosas.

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
