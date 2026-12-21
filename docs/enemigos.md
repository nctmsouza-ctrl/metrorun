# Enemigos y jefes

## Qué son las Pesadillas (definido)
Personas transformadas por sus fobias y traumas, bestiales. La referencia es **El Sudario**: "horror bello", bestias imponentes, no puro asco.

**Después de la Alfa:** un ciclo para rehacer **todos** los jefes y mobs a ese estilo, de a uno y con meta medible.

## Hecho
- **Mobs:** Los Apretados, El Atrasado, El Balón, La Sirena, El de Arriba, La Jauría, Las Polillas del Apagón, El Manoteo, El Recorrido y La Camilla.
- **Jefes:** La Hora Punta, El Ariete, El Ahogado, El Tendido y El Sudario.
- **La Hora Punta** (rehecha, por jugar): mujer de 13 m que duerme de pie, con manto de gente, aureola de pasamanos y las puertas de un vagón en el pecho; adentro, tres luces que son su punto débil. La ola va sola, doble o abierta en un pasillo seguro al medio; la palmada termina en barrida a ras de suelo o en anillos (se saltan). A media vida despierta y encadena de a dos. Sale sola a las 7-9 y 18-20 si hay alguien cerca de la boca de Pajaritos, y se hunde al terminar la hora; ya no tiene misión (2026-12-21). Reglas en `pesadillas-horapunta.js`.
- **El Ariete** (por jugar): bestia con cuernos, aplastada contra las puertas del metro; la frente son dos hojas de hueso que se abren sobre una cara dormida. Débil en la cara y en los dos sacos ámbar de la espalda. La misma seña cambia de remate (`ariVaria`, nunca dos veces seguidas): embestida, cornada o amago; martinete seco, cargado (grietas) o doble; combo con el tercer golpe demorado. Además, rieles y puertas que salen del suelo. Reglas en `jefe-ariete*.js`, números en `CONFIG.jefeAriete`, modelo en `tools/blender/jefes/ariete.py`.
- **Acabado de los cinco jefes** (2026-12-20, por jugar): `jefes-piel.js` le suma a su material grano fino, zonas húmedas, plástico que deja pasar la luz, heridas que aparecen al bajarle la vida y el pecho que respira. Solo se ve. El grano sale de `tools/texturas/jefes.py`. En los modelos, el metal marca de qué es cada pieza: 0 piel, 0,12 plástico, 0,225 duro y liso sin poros (goma, loza, vidrio, hueso, pintura), más de 0,5 metal. El Sudario tiene cuerpo, máscaras y telas nuevas con los mismos huesos (`tools/blender/jefes/sudario.py`; la carpeta `sudario/` es el concepto viejo).
- **El Ahogado** (por jugar, plaza de La Colonia): flaco, pálido y larguísimo, con el pelo y una sábana mojada hasta el suelo. La tapa de alcantarilla le cierra la cara; abierta es su aureola y ahí la cara recibe ×3,5. La bomba de la espalda se rompe. Remates que cambian: zarpazo solo, con revés o con las dos palmas (onda); embestida o buceo; succión que termina en vómito o en chorro bajo. Además, ola (`marea`) y columnas de agua (`geiser`). Reglas en `jefe-ahogado.js` y `jefe-ahogado-agua.js`, modelo en `tools/blender/jefes/ahogado.py`.
- **El Tendido** (rehecho, por jugar; de noche en las azoteas del centro cívico): linieros fundidos en una bestia de 9 m, ocho patas de poste que terminan en manos quemadas, un torso blanco amarrado a la cruceta, cuernos de arco, mantas naranjas como alas y tres compañeros envueltos en cable. El pelo de cables le tapa la cara; al cargarse la estática se lo levanta y ahí recibe ×3,5 (pegarle harto le corta el ataque). También: panza ×3 y tres bornes que lo botan. Remates que cambian: latigazo que iza o cable que queda vivo en el suelo; desplome seco, con onda o con rebote; tormenta seguida o en rueda; postes cuya corriente se cierra (y a veces vuelve); estacadas, con doble final. Ataca también colgado de la fachada y se cambia de techo si no te ve. Reglas en `jefe-tendido.js` y `jefe-tendido-rayos.js`, modelo en `tools/blender/jefes/tendido.py`.
- **Dificultad de los jefes** (2026-12-20, por jugar; `jefe-fases.js` y `CONFIG.jefes`): cambian de fase al 66 % y al 33 %. Desde la 2 encadenan ataques (hasta 2 seguidos, 3 en la última) y después descansan más: ahí se les pega. El punto débil vale ×3 a ×3,5 y el resto del cuerpo bajó a ×0,4 a ×0,85 (La Hora Punta, ×2 y ×0,5). Dos ataques compartidos con piel propia: `ZA.racimo`, un círculo bajo cada jugador que pega más donde se juntan, y `ZA.suelo`, piso peligroso del que se sale corriendo o subiéndose a algo. La vida sube con la gente (×1,7 con 2, ×4,5 con 6) y el ritmo también. Rubén avisa cada fase por radio, en texto.
- Cada criatura avisa antes de pegar, tiene punto débil, rodea los muros y elige entre varios ataques. A lo más tres atacan a la vez a un jugador.
- **Cuerpos en 3D** (2026-12-21, por jugar; `cuerpos.js`, `CONFIG.cuerpos`): cuatro tamaños (chica, humana, grande, jefe) con su escalón, caída, salto y peso. Pisan techos, caen con gravedad, saltan huecos entre techos y se rodean entre ellas; El de Arriba y El Manoteo se descuelgan por las fachadas. Si te subes a un techo, esperan unos 2 s y trepan por los muros, cuatro a la vez como máximo (hasta 14 m; las grandes, 3,2 m; La Sirena y La Hora Punta no); un empujón fuerte o un aturdimiento las bota. El Ariete, el Sudario y el Ahogado siguen la vereda y la plaza hundida. En la intro, el Tendido y el Sudario corren por las azoteas y bajan de un salto donde no hay techo.
- **Reacción a los golpes** (2026-12-21, por jugar; `golpes-vista.js`, `CONFIG.golpes`): se doblan hacia donde iba el tiro por la parte golpeada, la herida queda donde entró la bala, y las malheridas dejan gotas. Si pierden 30 % de su vida de una vez, tropiezan y se detienen 0,5 s (el ataque ya empezado lo terminan). Un golpe mortal fuerte suelta la cabeza, el brazo o la pierna que lo recibió; vivas, solo pierden brazos que no usan para pegar. Los cinco jefes también quedan heridos; se les va el cuerpo y sueltan pedazos cuando reciben mucho seguido (La Hora Punta, solo heridas). El Recorrido y Las Polillas no se cortan. Prueba: `node tests/reacciones.js`.
- **Comunidades humanas:** Bomberos, Instituto y Estadio, con patrullas e IA táctica. También pelean contra las Pesadillas.
- Descartadas por Matías: La Tosedora, El Remezón y La Reja.
- **La noche** (por jugar): más Pesadillas, más rápidas en salir y con mejor vista; un escuadrón veterano por comunidad; hasta 3 eventos (alarma con horda, bulto, heridos). Cinco zonas peligrosas dan mejor botín y, solo de noche, la pieza de refuerzo para ampliar el alijo. Los lugares limpiados se rellenan de a poco, en días.

## Definido
- **Otros grupos de sobrevivientes** son un peligro en túneles y calles. Cada grupo es independiente y tiene un líder con quien se habla. Lo máximo es una alianza, que es una **tregua**: no se atacan.
- De noche salen los escuadrones más experimentados.
- Sin animales.

## Por decidir
- Cómo se gana la alianza con un líder.

## Dónde
- Números: `CONFIG.pesadillas`, `CONFIG.jefe<Nombre>`, `CONFIG.humanos`.
- Código en `js/juego/`: `pesadillas*.js` (reglas, mentes, ataques, ruta, vista), `jefe-<nombre>*.js` (se enchufan en la tabla `JEFX`), `humanos*.js`, `torre-vecinos.js`.
- Modelos: `tools/blender/pesadillas/` y `tools/blender/jefes/`.
- Para verlos: `?solo&prueba=real&pesadilla=<nombre>` (apretados, atrasado, balon, sirena, dearriba, jauria, polillas, manoteo, recorrido, camilla, horapunta) o `?jefe=<ariete|sudario|tendido|ahogado>`.
- Pruebas: `node tests/pesadillas.js`, `pesadillas-ia.js`, `ariete.js`, `sudario.js`, `abominaciones.js`, `jefes-fases.js`, `torre-vecinos.js`.
- Noche: `CONFIG.noche` y `CONFIG.vaciado`, `noche.js` (reglas) y `noche-vista.js`. Para verla: `?solo&prueba=real&hora=noche`. Prueba: `node tests/noche.js`.
