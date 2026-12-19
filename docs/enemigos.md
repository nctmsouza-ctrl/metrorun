# Enemigos y jefes

## Qué son las Pesadillas (definido)
Personas transformadas por sus fobias y traumas, bestiales. La referencia es **El Sudario**: "horror bello", bestias imponentes, no puro asco.

**Después de la Alfa:** un ciclo para rehacer **todos** los jefes y mobs a ese estilo, de a uno y con meta medible.

## Hecho
- **Mobs:** Los Apretados, El Atrasado, El Balón, La Sirena, El de Arriba, La Jauría, Las Polillas del Apagón, El Manoteo, El Recorrido y La Camilla.
- **Jefes:** La Hora Punta, El Ariete, El Ahogado, El Tendido y El Sudario.
- Cada criatura avisa antes de pegar, tiene punto débil, rodea los muros y elige entre varios ataques. A lo más tres atacan a la vez a un jugador.
- **Comunidades humanas:** Bomberos, Instituto y Estadio, con patrullas e IA táctica. También pelean contra las Pesadillas.
- Descartadas por Matías: La Tosedora, El Remezón y La Reja.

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
- Pruebas: `node tests/pesadillas.js`, `pesadillas-ia.js`, `ariete.js`, `sudario.js`, `abominaciones.js`, `torre-vecinos.js`.
