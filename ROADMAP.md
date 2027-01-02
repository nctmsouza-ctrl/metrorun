# Metrorunners · estado (máximo 60 líneas)

**Versión: Alfa 1.0** (2026-12-19) y lo que se le sumó después, todo en `main`. Qué leer: `docs/INDICE.md`. La lista larga de lo hecho, por fecha: `docs/archivo/ROADMAP-hasta-2026-12-24.md` (solo si hace falta).

## La meta de ahora
**Que la primera hora llegue a 8 de 10**, partiendo de cerca de 6,5 (nota puesta por Claude, no por Matías). La primera hora: intro, huida, PM-01, Catalina, Nacho y la torre médica con El Ariete.

| Punto | Estado (2026-12-24) | Doc |
|---|---|---|
| 1. Enemigos que piensan | hecho, por jugar | `enemigos.md` |
| 2. Diez pasadas seguidas del bot sin fallas graves, solo y de a dos | en curso: la completa solo, faltan las diez. Hay pasada familiarizada (`--mano experto --aa`) y un bot supremo que recorre las misiones (`tools/tester/misiones.js`) | `tecnico.md`, `tools/tester/hora.js` |
| 3. Sonido: pasos, eco, criaturas, música, armas y golpes | hecho, por escuchar | `arte-y-sonido.md` |
| 4. Lugares con el mismo acabado | hecho, por jugar; calles y árboles rehechos el 2026-12-27 | `arte-y-sonido.md` |
| 5. Voz, boca y gestos de Rubén, Catalina y Nacho | hecho, por escuchar | `personajes.md` |
| 6. Amigos que la jueguen sin explicación | lo organiza Matías; el servidor de Santiago para entrar con un enlace está listo para crearse | `servidor.md` |

Hasta llegar a 8 no se suman mapa, jefes ni sistemas nuevos (propuesto, falta el sí de Matías).

## Qué hay
Todo esto funciona, y casi todo está **por jugar**: Matías todavía no lo aprueba.
- **Mapa:** Maipú real del Templo al Estadio, con interiores, comunidades y eventos en la calle.
- **Campaña nueva, en curso:** seis misiones, una por jefe, de a una (`refugio-y-campana.md`). Las seis están hechas y por jugar enteras; falta grabar las voces nuevas.
- **Historia:** la intro «El filtro», la huida, las cinco misiones y las doce historias de «Lo pendiente», cada una con su propia forma de jugarse, igual que los cinco encargos de Catalina y Nacho (por jugar). El tren queda listo y no parte: falta la estación final.
- **Gente:** Rubén, Catalina, Nacho y don Washington en PM-01, diez personas que viven ahí y hacen su día (por jugar; faltan las consecuencias y las muertes), 42 personas con cuerpo propio y conversación con Osvaldo, de Bomberos.
- **Enemigos:** nueve Pesadillas, el escuadrón propio de City Point (cinco más, por jugar), cinco jefes con tres fases, cinco cacerías, cada una con su final y las dos bestias del Templo, La Zancuda y El Portón.
- **Personajes:** seis trajes que se cambian en el vestidor de la base, para mujer y hombre, cada uno con su nivel y habilidades; 10 colores y guardado propio que entra a cualquier partida.
- **Rescate de Catalina:** en City Point está con Hernán, vivo y con la pierna rota; la sala decide si lo carga a PM-01 (se le acaba el aire en el camino) o lo deja. Por jugar.
- **Refugio:** enfermería, taller, tren y habitaciones con niveles, alijo, tablero (y qué toca, dicho en la calle) y racha de salidas.
- **Red:** hasta 6 personas, pantalla dividida y un duelo uno contra uno en bruto.

## Pendientes chicos
- Munición en red: lo que se recoge lo declara cada PC; el servidor solo limita el ritmo (`docs/red.md`).
- En el duelo, habilidades, fuego y granadas no dañan al rival.
- Voz para Elisa, don Washington y las misiones que siguen.
- La música de fondo es provisoria: no sirve para vender el juego (`docs/arte-y-sonido.md`).
- Después de la meta de la primera hora: puertas con llave, tablones y persiana en algunas casas y locales del Maipú real (Matías dijo que sí, 2026-12-24). Ya están hechas en `js/mundo/puertas.js`, con la escena `?prueba=puertas`; hoy el mapa no tiene ninguna.

## Espera a Matías
- Jugar la primera hora y decir cómo se siente. Desde el 2026-12-31 no llueve (`CONFIG.mundo.lluvia`) y los colores van más vivos (`CONFIG.mundo.color`): ¿están en su punto?
- Jugar la torre médica con sus tres cortinas metálicas (`?mision=cortina`, del 2026-12-27) y el tercer cable de «La línea» (`?mision=linea-aguanta`); sus frases van sin voz grabada.
- Jugar «Agua» (`?mision=bombeo`, rehecha el 2026-12-26; la pelea sola, `bombeo-pelea`; cerrar el desagüe con la grúa, `bombeo-desague`) y «La línea» (`?mision=linea`; la pelea, `?mision=linea-pelea`) y «El filtro prestado» (`?mision=elisa-porton`; El Sudario, `elisa-plaza`; Elisa, `elisa-calma`) y «Último turno» (`?mision=turno-aire`; Rubén, `turno-verdad`).
- Corregir la visión (`docs/vision.md`).
- La estación final y los jefes del Templo (lo está pensando).
- Mirar y pelear con El Tendido nuevo (`?jefe=tendido`): poste de luz hecho carne, con el cuerpo colgando de sus cables. ¿Quedó como quería?
- Mirar y pelear con El Ahogado nuevo (`?jefe=ahogado`): se alza sobre los brazos y arrastra las piernas dentro de su propia piel; avanza a brazadas. ¿Quedó como quería? Y **montarse en él**: E por la cola, clic a la bomba, Shift cuando se tensa, A o D cuando echa la mano atrás. ¿Se defiende bien o queda injusto?
- Mirar y pelear con El Sudario nuevo (`?jefe=sudario`): mismo personaje, con manto que arrastra cola, costillas como dos puertas y una cara dormida bajo cada máscara. ¿Quedó como quería?
- Mirar y pelear con El Ariete nuevo (`?jefe=ariete`): mismo personaje, con su cara calcada en las dos hojas de la frente y las manos de la multitud en la espalda. Con un tercio de vida pierde la piel y queda el huesudo.
- «Último turno»: un solo derrumbe y la pelea con Los Topos por el andén (`?mision=conductor-refugio`, `conductor-anden`). ¿Se entiende el cambio de vía?
- Jugar el final de cada jefe: `?mision=caceria-final` (Ahogado), `caceria-ariete-final`, `caceria-tendido-final`, `caceria-sudario-final` y `caceria-horapunta-final`. En su misión ahora escapan heridos.
- Mirar y pelear con La Hora Punta nueva (`?pesadilla=horapunta`): mismo personaje, con cuerpo, cara, pelo y brazos esculpidos de nuevo. ¿Quedó como quería?
- Sentir el peso de las armas y dos jefes endurecidos (ronda del 2026-12-27): escopeta, cerrojo y hacha botan el cuerpo hacia atrás, y el fierro se frena donde pega; El Ahogado (`?jefe=ahogado`) y La Hora Punta (`?pesadilla=horapunta`) ya no se ganan corriendo en círculos. ¿Cuestan, pero son justos, solo y de a dos?
- Pelear con La Zancuda y El Portón (`?jefe=zancuda`, `?jefe=porton`) y decir si son justas y si se ven bien. Después viene La Rezadora.
- El aspecto de Elisa como Pesadilla.
- Conversar con Osvaldo, antes de hacer a Marcela y Ximena.
- Botín: ¿sale poco, justo o demasiado?
- El botín a la vista, ya en todo el mapa: ¿los muebles calzan con cada lugar y los fps aguantan en el Pumay y City Point?
- Piezas con nombre y mejoras que se juegan distinto (`?solo&mision=taller-caja`, `enfermeria-presion`, `enfermeria-luz`, `tren-bomba`, `tren-antena`) y la racha con el dato de Rubén (`?solo&mision=racha`). ¿Dan ganas de una salida más? `docs/refugio-y-campana.md`.
