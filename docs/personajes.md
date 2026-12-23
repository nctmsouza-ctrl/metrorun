# Personajes y vocaciones

## Definido
- Las vocaciones se quedan como están, con sus habilidades por nivel. **No rehacerlas** en clases nuevas.
- Cada una tiene un oficio que sirve al grupo: trueque, estaciones del refugio y habilidades.

## Hecho
Cada vocación tiene un recurso propio, una táctica (Q), una comodidad que queda en el mundo para todos (2) y una definitiva que se carga peleando (3). El libro y las teclas se abren con K.

| Vocación | Recurso | Táctica | Comodidad | Definitiva |
|---|---|---|---|---|
| Atleta | Impulso | Carga de hombro | Tirolesa | Segundo aire |
| Ingeniero | Chatarra | Torreta de clavos | Generador | Sobrecarga |
| Médica | Dosis | Dardo curativo | Purificador | Adrenalina |
| Veterinario (con su perro) | Confianza | Marcar y atacar | Rastro | Jauría |
| Grafitera | Pintura | Bomba de pintura | Flecha pintada | Mural |
| Cantante | Volumen | Golpe de bajo | Parlante señuelo | Canción de guerra |

- **Antes de la vocación (por jugar):** al empezar eliges mujer (la vecina) u hombre (el trabajador) y escribes tu nombre. Llevan el filtro y la credencial de Elisa, solo tubo y pistola, sin habilidades. En PM-01, Rubén ofrece las seis vocaciones: te pones el traje y recibes sus armas, sin perder lo que traías. El duelo pide vocación de entrada. Código: `sobrevivientes.js`, `vocacion-ruben.js`, `CONFIG.sobrevivientes`; modelos: `tools/blender/sobrevivientes.py`. Con `?vocacion` en la dirección se elige la vocación en el menú, para probar. Prueba: `node tests/sobreviviente.js`.
- **Trajes:** 4 por personaje, en los niveles 1, 30, 50 y 80. Hoy las tres habilidades se tienen desde el nivel 1: falta repartirlas.
- **Rubén Balacera:** guía del refugio. Fuma junto a la radio con la máscara puesta.
- **Radio de Rubén (por jugar):** se ve a Rubén y el texto se escribe de a poco; la voz está apagada por decisión de Matías (`CONFIG.radio.vozRuben`) y se usan copias sin audio (`modelos/radio/mudo/`). Holograma verde chico sobre la ventanita de radio, una vez por evento y por partida. Guion y lo que falta grabar (frases sin `voz`): `RUBEN_GUION` en `js/juego/ruben-radio.js`. Los videos con voz van en `modelos/radio/`, fuera de git porque el repo es público: copia en la rama local `claude/ruben-radio` (no borrar). Prueba: `node tests/regresion.js radioRuben`.
- **Rubén atento (2026-12-21, por jugar):** reacciona en texto, sin holograma: avisa del jefe que se acerca (rumbo, metros y pista), reta hasta tres veces por salida al que sigue afuera con poco filtro, dice quién cayó y dónde, y comenta el lugar, la noche o la tormenta del Templo (en calma, cada 4,5 min como mínimo y sin repetir en la partida). Tono: serio con humor negro chileno; la pista útil va siempre. Frases y lugares en `js/juego/ruben-atento.js`, tiempos en `CONFIG.radio.atento`. Prueba: `node tests/regresion.js radioAtenta`.

## Dónde
- **Pies según el rumbo (por jugar):** al apuntar y moverse de lado o hacia atrás, la cadera gira hasta `CONFIG.carrera.caderaLado`, las piernas cruzan el resto y hacia atrás el paso va al revés (`personajes-rumbo.js`). Prueba: `node tests/regresion.js rumbo`.
- **Carrera propia de parkour (por jugar, las seis vocaciones):** arranque agachado, pisada en la punta, giro con todo el cuerpo, frenada con peso y caída que sigue en carrera (`personajes-parkour.js`, `CONFIG.parkour` por vocación). Sin capturas públicas, por decisión de Matías. Prueba: `node tests/regresion.js parkour`.
- Números: `CONFIG.habilidades`, `CONFIG.trajes`, `CONFIG.carrera`, `CONFIG.sigilo`.
- Código en `js/juego/`: `habilidades*.js`, `personajes*.js`, `trajes*.js`, `ruben-vista.js`. Íconos en `img/habilidades/`.
- **Trajes remodelados (2026-12-22, por jugar):** cada nivel agrega piezas y materiales de verdad: 2 protecciones acolchadas, 3 chatarra y acero, 4 placas esmaltadas con emblema del oficio. Piezas comunes en `tools/blender/trajes/realce.py`; cada oficio, en su archivo. La contextura crece poco: lo que se nota es el traje.
- **Color del traje:** `CONFIG.trajes.tonos` (`js/config-tonos.js`), uno por traje; se elige en el menú, con Rubén, en la mochila y en el probador, y los demás lo ven. La tarjeta gráfica reconoce el color de fábrica en la textura (`acento`) y lo cambia: no hay imágenes extra. Traje y color viajan en un número, traje + 10·color (`js/juego/trajes-color.js`). La médica no tiene óxido: su cruz nunca es roja.
- **Túnica de la médica:** es tela del cuerpo base y sigue solo al torso; las mangas son piezas del traje que giran con el hombro (`manga_tunica`, tools/blender/trajes/medica.py). No volver a colgar la túnica del brazo: se cruzaba consigo misma y parecía rota. Las piezas se dibujan por las dos caras, para que las hombreras no se vean huecas.
- **Que nada atraviese la ropa:** al cambiar piezas hay que volver a medir: `npm run trajes`, `node tools/trajes-posturas.js <carpeta> <voc>`, `python3 tools/trajes-tapado.py <carpeta> <voc><nivel>` y `npm run trajes c_`. Quita o hunde el cuerpo que asoma en 21 posturas (peor caso: de 309 a 81 cm²). Nunca se usan puntos salteados para no tapar la mira: lo alto de la espalda se pliega al apuntar.
- **Gente del lore (2026-12-22, por jugar):** 42 personas con cuerpo propio, para que nadie repita modelo: los 5 runners caídos, 7 Topos y 10 por comunidad. Quiénes son: `CONFIG.gente` (`js/config-gente.js`). En una patrulla o guardia nadie se repite; una comunidad entera tiene hasta 19 puestos para 10 cuerpos, así que lejos entre sí algunos sí se repiten. Agregar una: receta con `@persona` en `tools/blender/npc/` (`runners.py`, `topos.py`, `comunidades.py`, `comunidades2.py`; piezas en `gente.py`), hornear, `npm run trajes p_<id>`, sumarla a `CONFIG.gente` y a `CONFIG.contextura`, y `node tests/gente.js`.
- **Contexturas (2026-12-22, por jugar):** alto, hombros, pecho, cintura, cadera, guata, brazos, piernas y espalda encorvada de cada persona: una línea por persona en `js/config-contextura.js`, sin volver a hornear (lo aplica `js/juego/contextura.js` al cargar). El alto es la escala del personaje (`K.alto`) y mueve la zona de la cabeza al disparar.
- **Acabado, nada de plasticina (2026-12-22, por jugar):** Matías no quiere que se vean "de plasticina". Tres partes: (1) al hornear, `acabado()` de `tools/blender/npc/gente.py` pone materiales mates, mugre en costuras, cantos gastados y arrugas que nacen y mueren (no rollos parejos); (2) el canal azul de la textura de material dice qué es cada punto (`CLASE`); (3) `js/juego/gente-trama.js` repite encima la foto de tela, mezclilla, punto o cuero y baja el brillo de cada uno. Perillas: `TRAMA` (paso, rel, luz, grueso, espe). También la llevan los trajes (sus piezas traen la clase; el cuerpo la saca de lo mate). No toca a la gente de PM-01.
- **Manos con dedos (2026-12-22, por jugar):** una mano anatómica con 15 huesos (base MakeHuman, CC0) para jugadores, primera persona, PM-01 y gente del lore; Rubén conserva las suyas. Hay siete guantes (`modelos/mano_*.glb`) y `CONFIG.manos.de` (`js/config-manos.js`) dice cuál y de qué color lleva cada uno: persona nueva, línea nueva. La postura de cada arma está en `manos-tabla.js`, que genera `tools/blender/manos_poses.py` (arriba dice cómo se usa): arma nueva o agarre cambiado, volver a correrlo. Vista: `js/juego/manos.js`.
- **Carrera sin tirones y mangas de cerca (2026-12-23, por jugar):** al girar la cámara o cambiar de lado corriendo, la rodilla saltaba hasta un metro entre dos cuadros y se veía como parpadeo: `pasoRumbo` ahora entra de a poco, `piernaIK` deja de abrir el muslo con la rodilla muy doblada y `footIK` no le suma el apoyo viejo a la pierna recogida. En primera persona las mangas se angostan hasta `AGARRE.FP.manga` (solo ahí). Quien te sigue (Catalina, Nacho, Rosa) se dibuja con `CONFIG.rescates.atraso` s de retraso, a velocidad pareja. Prueba: `node tests/carrera.js`.
- **Abatidos (2026-12-22, por jugar):** quien se arrastra planta las manos y empuja con una pierna; al ayudarlo rueda de espaldas, quien reanima comprime su pecho y luego se para apoyándose. Código: `personajes-caido.js` (tronco), `personajes-tirado.js` (brazos, piernas y manos), `personajes-ragdoll.js` (caída suelta). Prueba de manos y abatidos: `node tests/manos.js`.
- Fotos de la trama (Poly Haven, CC0; las arma `tools/texturas/gente.py` en `modelos/trajes/trama.js`): [Rough Linen](https://polyhaven.com/a/rough_linen), [Denim Fabric 04](https://polyhaven.com/a/denim_fabric_04), [Knitted Fleece](https://polyhaven.com/a/knitted_fleece), [Fabric Leather 02](https://polyhaven.com/a/fabric_leather_02).
- Modelos: `tools/blender/personajes.py`, `tools/blender/trajes/`, `tools/blender/npc/ruben_detalle.py`.
- Pruebas: `node tests/habilidades.js`, `node tests/trajes.js`. Rubén se mira sin abrir el juego en `tools/visor-ruben.html`.

## Cuidado
- Rubén se **perfecciona, no se rehace**.
- En animación, mezclar giros con cuaterniones, nunca con ángulos sueltos, y revisar que ningún hueso salte más de 6° por cuadro.
