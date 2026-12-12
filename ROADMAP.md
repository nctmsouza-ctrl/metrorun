# CYBER-VET · BAJO TIERRA — Plan maestro

> Documento vivo. Toda sesión (Claude, otra IA o tú) parte leyendo esto y termina actualizándolo.
> **Siguiente paso exacto:** Matías juega con un amigo por Cloudflare, Hamachi o Tailscale (guía: `docs/JUGAR-CON-AMIGOS.md`); después, etapa 2 de red: enemigos en el servidor (ver nota Claude (7) y "Etapas de red" en la sección 6). Ciclo de aire: Matías prueba una salida completa; lo siguiente es C.1, puntos de búsqueda, porque hoy no hay dónde encontrar cartuchos (nota Claude (ciclo)). Personajes: Matías decide si se prueba un modelo externo con el veterinario (nota Claude (6)).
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

### 2026-12-12 · Claude (6) — Personajes redondeados por vocación (sin vóxel ni neón)
**Hecho:** Matías pidió dejar el estilo de cubos y el neón: personajes de formas redondeadas, cada vocación con aspecto propio (biblia: https://claude.ai/artifact/CCvJqGq4L1qmaLjvg6Ncqc). (1) js/juego/personajes-redondos.js: arma cada personaje con esferas, cilindros, anillos y cajas de cantos redondos, unidos en una malla por hueso con color por vértice (un solo material); `vestirCuerpo(K, vocacion)` viste o cambia de traje un cuerpo y comparte las mallas entre jugadores con la misma vocación. (2) js/juego/personajes-vocaciones.js: los seis trajes (atleta, ingeniero, médica, veterinario, grafitera, cantante) y el perro con arnés. "artista" usa por ahora la grafitera; la cantante está lista pero el menú aún no deja elegir rama. (3) personajes.js: `crearCuerpo(vocacion)` crea solo los huesos y llama a `vestirCuerpo`; el esqueleto, la animación, la física y lo que viaja por red no cambiaron. Sin vocación (modo solo) usa la última elegida en el menú de red o veterinario. (4) red-otros.js: cada compañero se arma con su vocación. red.js: al conectar, el cuerpo propio toma el traje elegido. Se quitaron los brillos de neón de mochila, visor y ojos del perro. voxGeo/voxO siguen: los usan los zombis y el arma en primera persona.
**Verificado:** en el PC de Matías, `npm test` completo ✔ (2026-12-12): sintaxis 59 archivos, simulación 5/5, servidor de red 10/10, dos navegadores en red 15/15 (atleta y artista, sin errores de consola) y regresión 20/20 · `npm run mapa` ✔ (docs/MAPA.md ya incluye los dos archivos nuevos) · antes, en el contenedor de Claude: fotos de los seis de frente y de espalda, cambio de traje en caliente y carrera con abrigo y capa.
**No probado:** jugarlo a mano; fluidez (no se mide); dos PC reales; en red, las otras vocaciones juntas.
**Siguiente paso exacto:** Matías espera un mejor acabado y preguntó por herramientas externas: se le propuso un piloto con el veterinario en Meshy (imagen → GLB con esqueleto); falta su respuesta. Después: elegir rama de artista en el menú, mostrar el perro solo con el veterinario, y arma propia por vocación. Los datos vóxel del jugador en personajes-datos.js (PELVIS, CHEST, HEAD, PACK, DBODY…) ya no se usan y se pueden borrar (GUN sí se usa).

### 2026-12-12 · Claude (7) — Elegir vocación en todos los modos y jugar con amigos por internet
**Hecho:** (1) Pantalla de inicio nueva (js/juego/menu.js): Continuar, Jugar solo, Crear partida y Unirse; las tres últimas pasan por el selector de vocación, con el personaje girando (se puede arrastrar), ícono y descripción. La Artista elige rama (grafitera o cantante). (2) La vocación vive en `prog.voc` y se guarda con el progreso; `elegirVocacion` (hud.js) viste el cuerpo y cambia el retrato. Se quitó la ventana "elige profesión" del nivel 8: quien elige veterinario recibe Vínculo al nivel 8, con los mismos números; las demás vocaciones aún no tienen habilidad propia. Se puede cambiar de vocación en cada entrada sin perder nivel. (3) Ventana "Invita a tus amigos" con todas las direcciones del anfitrión rotuladas (Hamachi, ZeroTier, Tailscale, red local) y botón Copiar; el enlace `/?unirse=CÓDIGO` deja la pantalla de unirse ya llena. (4) Por internet: cada compañero se reproduce según sus propios comandos (antes, según la hora del servidor) y el atraso con que se lo ve sube solo de 0,1 a 0,35 s si la conexión es irregular. RED_VERSION=2. (5) Guía docs/JUGAR-CON-AMIGOS.md.
**Verificado:** `npm test` ✔ · pruebas nuevas: vocacion (regresión) y direcciones (red) · dos navegadores con 150 ms de ida y vuelta y 5 % de pérdida: respuesta propia inmediata, 0 correcciones, el recorrido del otro difiere ~1 % (antes de este cambio, hasta 6 %) · fotos del menú, del selector y de la invitación.
**No probado:** dos PC reales, Hamachi, Tailscale ni ZeroTier de verdad (las direcciones se probaron con datos simulados); firewall; mando en el menú.
**Siguiente paso exacto:** Matías juega con un amigo siguiendo la guía y cuenta cómo se ve el otro. Después, etapa 2 (sección 6): enemigos en el servidor.

### 2026-12-12 · Claude (8) — Jugar por internet con un enlace de Cloudflare
**Hecho:** (1) `npm run tunel` (server.js --tunel, sim/tunel.js) abre un túnel rápido de cloudflared y la ventana de invitar muestra el enlace como "Cloudflare (internet)"; si falta el programa, dice cómo instalarlo. (2) El navegador usa wss:// sin puerto en páginas https; al pegar un enlace de invitación completo se toma también el código. (3) Por el túnel solo se puede unir (no crear) y el código es obligatorio. (4) El servidor ya no entrega toda la carpeta del proyecto: solo css, img, js, modelos y vendor. Si el juego empieza a usar otra carpeta, hay que agregarla en server.js.
**Verificado:** `npm test` ✔ · prueba nueva tests/tunel.js con un cloudflared simulado (enlace, código obligatorio, carpetas cerradas, otros sitios rechazados) · direccionRed en la regresión.
**No probado:** el túnel real de Cloudflare ni su demora: cloudflared no está instalado en el PC de Matías.
**Siguiente paso exacto:** con el visto bueno de Matías, instalar cloudflared, entrar con dos navegadores por el enlace real y medir la demora contra la red local. Después, etapa 2 (sección 6): enemigos en el servidor.
### 2026-12-12 · Claude (ciclo) — Ciclo de aire y base, primera tanda (C.2, C.4 y C.3a)
**Hecho:** (1) js/juego/aire.js: reglas puras (gasto por zona, distancia, esfuerzo, altura, refugio y peso; cartuchos, ahogo, desmayo, muerte). Se carga en Node, lista para el servidor: `airePaso(aire, estado, aireEntorno(...), dt, {mantiene, puedeLevantarse})`. (2) js/juego/ciclo-aire.js: barra de aire con la marca de costo de volver, radio (texto y voz; `CONFIG.aire.radioVoz`), baliza cian, caída y bolsa perdida. (3) js/juego/ciclo-base.js: ALIJO en la esclusa de PM-01 (E guarda todo, Q saca cosas), 60 kg, 4 XP por kilo. Lo que se saca y se vuelve a guardar no paga XP de nuevo; lo que no cabe se queda en la mochila. (4) Peso: `physics` lee `st.peso`, `st.regen` y `st.inmovil`; sin ellos se mueve igual que antes. (5) Ítem "cartucho" en mochila y botín. Números en `CONFIG.aire`, `peso`, `caida` y `base`; estilos en css/ciclo.css; todo se guarda en `GS` bajo `ciclo`.
**Decisiones chicas (cambiables):** al salir de PM-01, si el aire total es menor que un básico lleno, el puesto se cambia por uno básico lleno · la tecla del cartucho es F mantenida (`CONFIG.aire.teclaCartucho`; R queda para recargar) y también sirve para el segundo aliento (8 s, una vez por salida, gasta cartucho o botiquín; con botiquín da 60 s de aire) · caído en combate no gasta aire · el alijo y la bolsa se conservan aunque se elija JUGAR SOLO otra vez · el aire se detiene con la mochila, el mapa o los ajustes abiertos, porque el juego entero está en pausa.
**Todavía no:** en red todo el ciclo está apagado (ni aire ni peso) · no hay dónde encontrar cartuchos en el mapa hasta C.1, y los reforzados y militares no aparecen · cambiar cartucho no tiene botón en el mando (los tres libres, 11, 14 y 15, los usa la rama de armas) · tormenta, rescate entre compañeros y ventaja del atleta con el peso.
**Verificado:** sintaxis (63 archivos), simulación 5/5, servidor de red 11/11 y regresión 24/24 ✔ (nuevas: aire, desmayo, alijo); fotos revisadas de barra, baliza, ahogo, desmayo, bolsa y alijo. **Pendiente:** la prueba con dos navegadores en red (tests/red-navegadores.js) pasó completa 1 de 3 veces; las otras 2 falló solo veAlOtro (un salto de 1,2 a 2,2 m al ver al compañero), con otras pruebas corriendo a la vez. Los intentos de compararla con main se cayeron en las dos versiones ("Target crashed"), así que no se sabe si el salto viene de este cambio, de main o de la carga del PC: hay que repetirla con el PC libre antes de fusionar.
**Unión con las armas (rama claude/ciclo-con-armas):** la caída no quita las armas de las ranuras ni las de la vocación (la mochila las repone gratis, y llenas, si faltan); la munición sí se pierde · E en el alijo no guarda la munición de las armas que llevas puestas · cambiar de cartucho no cambia el arma de la mano · desmayado no se dispara. Las armas pesan: se parte con 12 a 16 de 22 kg, así que el peso frena casi desde el principio.
**No probado:** jugarlo a mano de principio a fin, cómo suena la voz de la radio, el balance de los tiempos, fluidez (no se mide).
**Siguiente paso exacto:** Matías hace una salida completa y dice si el aire aprieta bien; después C.1. Para la etapa 2 de red: el servidor guarda un `nuevoAire()` por jugador, llama a `airePaso` y calcula `st.peso`; `peso`, `regen` e `inmovil` tienen que viajar al dueño (RED_FIS) para que la predicción acierte.
### 2026-12-12 · Claude (8) — Doce armas reales, dos propias por vocación
**Hecho:** primera entrega de la sección "Armamento" del documento del juego. (1) Números en `CONFIG.armas`, `CONFIG.municion` y `CONFIG.combate` (js/config.js). (2) js/juego/armas.js: gatillo, apuntar, abanico de tiro, cargador, recarga (cargador entero, de a uno o tiro único), cambio de arma, golpe con el tubo, proyectiles con caída, flechas que se recogen y munición que sueltan los enemigos. (3) js/juego/personajes-armas.js: los 12 modelos, en la mano y en primera persona con guantes de la vocación. Poses nuevas en personajes-anim.js (`brazosArma`, `poseArma`). (4) `sfxArma` (audio.js): disparo, recarga y mecanismo propios de cada arma. (5) Mochila: ranuras, cargadores guardados, kit según `prog.voc`; las partidas viejas se convierten (bobina → cerrojo, carabina → fusil, clavadora → clavadora a gas) y las celdas desaparecen. Ya no hay armas de energía.
**Controles:** clic o 1 dispara · clic derecho apunta (el pulso queda solo en la 2) · R recarga · X cambia de arma · mando: RT, LT, R3, D-pad derecha, y D-pad izquierda para el pulso.
**Verificado:** @@VERIF@@
**No probado:** jugarlo a mano, cómo se oyen los sonidos (solo que cada arma emite los suyos), mando de verdad, equilibrio del daño.
**Falta:** en red no hay combate, así que las armas solo se llevan en la mano (llega con la etapa 2); por eso el dardo médico que cura compañeros está hecho y probado, pero todavía no hay con quién usarlo. El Veterinario aún no marca enemigos al impactar con el cerrojo. Para más adelante: trabas, mejoras de banco, arrojadizas y el resto de la lista. El peso que frena lo hace otra sesión.
**Siguiente paso exacto:** Matías prueba cada vocación y dice qué arma se siente débil, fuerte o rara; se ajusta en js/config.js. Después, etapa 2 de red: enemigos y disparos en el servidor.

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
