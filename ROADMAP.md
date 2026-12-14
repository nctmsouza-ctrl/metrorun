# Metrorunners · estado y plan (máximo 60 líneas)

Reglas en `ESTANDAR.md`. Lo antiguo está en `docs/archivo/` (no hace falta leerlo); ideas y diseño en `docs/ROADMAP-diseno.md`.

## Siguiente paso
Matías recorre el Maipú real (`?solo&prueba=real`): plaza, avenidas, los dos malls y la PM-01 nueva, y dice cómo se siente. Después, seguir el mapeo hacia el Templo.

## Estado
- Maipú real (por jugar, en `main`, solo con `?prueba=real`, hecho con Claude): Plaza Mayor y metro (`maipu-plaza-metro*.js`), Pajaritos y 5 de Abril (`maipu-avenidas*.js`), mall chico (`maipu-pumay.js`, `maipu-locales.js`), mall grande (`maipu-pajaritos*.js`, prueba `node tests/pajaritos.js`). La plaza y el mall chico son el estándar de detalle.
- Misión del generador y el Ariete en la torre médica del mall grande (por jugar, rama `claude/mall-ariete`, solo con `?prueba=real`, hecho con Claude): 6 pisos con escala y ascensor, azotea, escala de servicio, generador en el estacionamiento, 3 accesos y el Ariete en la avenida (`maipu-pajaritos-torre.js`, `maipu-pajaritos-mision.js`). Directo al jefe: `&jefe=ariete`. Prueba: `node tests/mision-mall.js`.
- PM-01 en la estación real (por jugar, hecho con Claude): `metro-real.js`; `?pm01=viejo` vuelve a la anterior. Rubén fuma junto a la radio de la boletería (`ruben-vista.js`, `tools/blender/npc/ruben.py`, `npm run trajes npc_ruben`).
- Duelo 1v1 completo en bruto (por jugar): Duelo en el menú y el amigo entra por Unirse. Arena Techos de Pajaritos (`duelo-arena.js`), armas repartidas, zombis en la calle, al mejor de 5 con aire que sube (`red-duelo.js`, `duelo-vista.js`, `CONFIG.duelo`, `tests/red-duelo.js`). Las habilidades, el fuego y las granadas todavía no dañan al rival.
- Habilidades por vocación (por jugar, rama `claude/habilidades`, hecho con Claude): táctica (Q, gasta el recurso propio), comodidad (2, queda en el mundo para todos) y definitiva (3, se carga peleando); mando LB · ← · Y. También en red (`RED_VERSION` 16).
  `habilidades.js`, `habilidades-vista.js`, `CONFIG.habilidades`; con `?habilidades` no gastan ni esperan. Libro y teclas a elección con K (`habilidades-libro.js`, `js/core/teclas.js`); íconos en `img/habilidades` (`tools/iconos/habilidades.py`). Pruebas: `node tests/habilidades.js` y `node tests/red-habilidades.js`. Falta: variantes, ajustar números, y guardar generador, flechas y mural con la partida (hoy duran lo que dura la sala).
- Carrera, camino A (por jugar, rama `claude/carrera`, hecho con Claude): sprint propio, pies que no patinan, brazo izquierdo que bracea, cámara y sonido al compás de los pies, arranque con impulso. Perillas en `CONFIG.carrera`. Prueba: `node tests/regresion.js carrera`. Sigue el camino B: capturas reales mezcladas por velocidad, con arranques, frenadas y giros.
- El Ariete, jefe de la Torre (por jugar, hecho con Claude): llega al volver la corriente y la Torre se gana al vencerlo. Blindado de frente; débil en el visor y en los dos tanques de la espalda; aturdido si embiste un muro.
  `jefe-ariete.js`, `jefe-ariete-ataques.js`, `jefe-ariete-anim.js`, `jefe-ariete-vista.js`, `CONFIG.jefeAriete`; modelo en `tools/blender/jefes/`. Para probarlo: `?jefe=ariete`, solo o creando partida. Prueba: `node tests/ariete.js [--red]`. Falta: la misión de la Torre en red, donde ya está preparado.
- El Sudario, abominación de la Plaza (por jugar, hecho con Claude): sale solo de noche, uno por mundo, y se va al amanecer. Niebla que gasta el filtro ×3 y apaga la linterna, mano larga, coro, barrido de dedos; débil en el pecho cuando inhala; cada máscara que pierde achica la niebla. `jefe-sudario*.js`, `CONFIG.jefeSudario`. `?jefe=sudario`, solo o creando partida. Prueba: `node tests/sudario.js [--red]`. En red la hora ya es la misma para todos (`RED_VERSION` 15).
- El Tendido y El Ahogado, abominaciones (por jugar, hechos con Claude). Tendido (~9 m): de noche en las azoteas del poniente (x −520..−320, z −435..−175); salta de techo en techo, baja y sube por fachadas, latigazo que iza, desplome, rayos, descarga; 3 bornes que lo botan. Ahogado (~6 m): sale por 8 alcantarillas de La Colonia; galope, zarpazo, embestida, succión + vómito que gasta filtro, arrastre a la alcantarilla; bomba en la espalda. `jefe-tendido*.js`, `jefe-ahogado*.js` (se enchufan por la tabla `JEFX`), `CONFIG.jefeTendido/jefeAhogado`, modelos en `tools/blender/jefes/`. `?jefe=tendido` / `?jefe=ahogado`. Prueba: `node tests/abominaciones.js` (sin prueba de red propia todavía). `RED_VERSION` 17.
- Sigilo, segunda versión (por jugar, hecho con Claude): Z por toques: caminar (2,5 m/s) → agachado completo (1,8 m/s, pasa bajo 1,2 m) → normal; sprint, salto y deslizar lo cancelan (mando: B quieto o a paso lento). Perillas en `CONFIG.sigilo`. `RED_VERSION` 10. Las pisadas no las oyen nunca los enemigos. Prueba: `node tests/regresion.js carrera postura`.
- Trepar la fachada (por jugar, rama `claude/project-thread-elyi2w`): de cara a la pared y con animación; W sube, S baja, salto suelta.
- Menú fluido (aprobado, en `main`). Prueba: `node tests/inicio-costo.js`.
- Colores de los personajes como en el prototipo (por jugar, rama `claude/project-thread-ecztc7`): la luz ya no tiñe ni quema la ropa, en el menú y en partida (`ROPA` en `personajes-redondos.js`). Hecho con Claude. Prueba: `node tests/modelos.js`.
- Trajes por nivel (por jugar, hecho con Claude): 6 personajes × 4 trajes (niveles 1/30/50/80: se empieza con el Básico, el personaje antiguo ya no aparece; nivel máximo 60 → 80), más robustos, con piezas y capas que se mueven. Se cargan a pedido (`modelos/trajes/`, 17,5 MB en total; rediseño v2 de los 24 ya integrado).
  Código: `trajes.js`, `trajes-fisica.js`, `probador.js`, `CONFIG.trajes`; receta en `tools/blender/trajes/` y después `npm run trajes`. En red cada uno ve el traje del otro (`RED_VERSION` 7). Telas con peso y viento: convención en ESTANDAR.md, sección 3. Peso: hasta 44.000 triángulos de cerca (ingeniero 4; el tope de ESTANDAR es 25.000) y unos 13.600 de lejos; por decidir si se alivia, según cómo corra en el PC de Matías.
  Para mirarlos: botón "Probador" de la pantalla de inicio (N personaje, B traje). Prueba: `node tests/trajes.js`.
  Arreglo de ropa (por jugar, rama `claude/arreglo-ropa-trajes`, hecho con Claude): hombreras al hombro (`_trajeReparte`), brazos que empujan capas y abrigos, zahones del Veterinario fijos al muslo, correas de rodilla bajo la articulación (Médica, Atleta), Médica 4 con capa en vez de faldón, Cantante 2 e Ingeniero 2 sin telas de cadera. Tercera vuelta: el ruedo del abrigo de la Grafitera sigue al muslo y el Atleta lleva brazos menos inflados.
- Sin carteles (por jugar, rama `claude/project-thread-chocvo`): fuera todo el texto del mundo 3D; quedan marcas chicas (flechas en el suelo, cruces verdes, letras A y B en las piscinas).
- Día y noche (por aprobar, rama `claude/project-thread-sk88wi`): 30 min por día, parte al atardecer, sol, luna, contaminación y humo en el cielo (`ciclo-dia.js`, `CONFIG.cielo`, `?hora=12` la fija).
- PM-01, muebles (por aprobar, rama `claude/project-thread-quo6k3`): 35 muebles y equipos de la base rehechos en Blender (`tools/blender/base.py`, `base2.py`, `base_lib.py`; se colocan con `pieza` en `metro-base.js`). Los modelos antiguos se comprimieron (color WebP, posiciones de 16 bits). Hecho con Claude.
- PM-01, acabado (por aprobar): texturas a escala, cantos redondeados, sombras, humedad y charcos; radio, purificadora, almacén, clínica, perrera y turnos con sus objetos (`metro-acabado.js`, `metro-estaciones.js`).
- Pantalla limpia (por aprobar): sin barras, nombres, números ni salpicadura al pegar; solo avisos de aire, caída, Torre y "por qué no se pudo". Se reactiva en `CONFIG.pantalla`.
- Estilo único de la interfaz (aprobado para la Alfa 0.1, rama `claude/project-thread-zikzkl`, hecho con Claude): letreros de metro para leer, lona y cinta para lo que se toca. Base en `css/estilo.css`, HUD en `css/hud.css`; cada pieza aparece cuando importa (`CONFIG.pantalla.aparece`). Prueba: `node tests/regresion.js hud`.
- Mochila en cuadrícula, entrega 1 (aprobada para la Alfa 0.1, rama `claude/project-thread-zikzkl`, hecho con Claude): 10×6 casillas, ranuras con tu personaje, arrastrar, girar, ordenar y comparar, con mouse, teclado y mando (`cuadricula.js`, `inventario-vista.js`, `CONFIG.inventario`). Pruebas: `node tests/inventario.js` y `node tests/regresion.js inventario`. Falta la entrega 2: soltar cosas al suelo para un compañero (hoy lo que se deja se pierde) y el alijo de PM-01 al lado de la mochila. Toca el servidor.
- El juego: Plaza de Maipú + refugio Metro PM-01. Solo PC. Sin campaña lineal.
- En `main`: imagen 2K, personajes v8, puertas, retroceso, 13 armas, red local con zombis en común.
- Botín unido: falta que Matías diga si sale poco, justo o demasiado.
- La historia: la gente vive en el metro; cada salida a la superficie es una apuesta (buscar, decidir cuándo volver, mejorar el refugio).
- Torre Maipú es un ex refugio de lujo (`js/mundo/torre-zonas.js`): hechos vestíbulo, clínica (piso 1) y planta técnica (piso 4); faltan los demás pisos.
- Edificio de los vecinos, 90 m al norte de la Torre, para explorar (`js/mundo/edificio-vecinos.js`): hechos los tres primeros niveles, con dos cajas de botín; faltan familias, piso quemado, huerto y vigías.
- Torre, tercera ronda (acabado, por aprobar): plano con 28 departamentos amoblados, fachada y azotea nuevas (`js/mundo/torre-plano.js`), 14 piezas `prop_*` y la batería en las dos manos (`personajes-carga.js`).
- Torre, segunda ronda (lo que pidió Matías al jugarla): minijuegos de cables, diales y letras; baterías escondidas por pisos con zumbido y bitácora; linterna (L); menos zombis; piezas nuevas en `tools/blender/torre.py`.
- Arreglos del coop (por jugar): el cartucho de repuesto entra solo y PM-01 rellena el filtro; los golpes no pasan muros (`golpeTapado`); al caído se lo levanta desde cualquier lado con F, E o mando, y se arrastra (`personajes-caido.js`, `CONFIG.caida`; `RED_VERSION` 13). Prueba: `node tests/red-oleadas.js` y `red-ciclo.js`.
- Un solo modo de juego (por probar): toda partida es coop y la crea el servidor; solo, la pausa la detiene. Guarda y continúa quien la creó; al invitado no se le guarda nada. El juego local queda para el archivo abierto directo. Prueba: `node tests/red-guardado.js`.
- Avanzadas, etapa A hecha: la Torre se levanta con tres puestos (fusibles arriba, baterías adentro, accesos afuera), El Ariete llega al cerrar los tres accesos, vuelve la luz y queda guardada. También en red.
- Plan de las etapas B a F: https://claude.ai/artifact/4UBaYuRKaSKfcPdnhHkGMQ
- Feria libre (por probar): calle entre la Torre y el centro comercial (x −138..−24, z −154), toldos para correr por arriba y la misión "cadena de frío" (`js/mundo/feria.js`, `js/juego/posta*.js`, `CONFIG.posta`). También en red; sin modelos nuevos.
- Cámara de Bombeo 3 (por jugar): pozo de 9 m en la plaza al sur (x −78, z 175); el agua se cambia entre dos piscinas para armar la bomba y al final se escapa de la inundación. También en red; `?reiniciaEstanque` la reinicia.
- Peso de los modelos (por jugar): `modelos.js` bajó de 40,3 a 18,7 MB sin achicar texturas (AVIF y compresor propio: `tools/modelos-codec.js`, `js/mundo/modelos-lector.js`).
  Personajes, perro y 8 muebles llevan dos versiones livianas (`tools/modelos-lod.js`, `CONFIG.mundo.lodPantalla`). `npm run modelos` ahora pide ffmpeg. Prueba: `node tests/modelos.js`.

## Pendiente
- Avanzadas, etapa B: zombis que viven en un piso (hoy no existen sobre la calle, la azotea no tiene peligro).
- Mapa: alturas y escaleras de Torre Maipú (FH = 5,6), brújula y señalética.
- Refugio: botín en muebles de casas, aviso del perro, vendedor y mejoras visibles de la base.
- Combate: ajustar armas, sigilo del perro, eventos (tormenta ácida, hordas, encargos).
- Red completa (por jugar, rama `claude/project-thread-a5bn51`): misiones, PM-01, alijo de la sala, aire, desmayo, levantar a un compañero y dardos (`red-misiones.js`, `red-ciclo.js`, `ciclo-red.js`). El avance dura lo que dura la sala. Falta validar munición y paredes.
- Visual: pelo de los personajes, cinta reflectante, grosor de prendas, cuerpo bajo la ropa.
- Puertas: barricadas para la almádena, guardarlas, verlas abiertas desde lejos.

## Decisiones de Matías pendientes
- Pantalla de inicio: tono, amenaza visible y música.
- En sprint la zancada se acortó (0,73 a 0,60 m de apoyo) para correr derecho: ¿queda así?
