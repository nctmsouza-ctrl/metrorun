# Armas y combate

## Hecho
- Armas de fuego, de cuerpo a cuerpo y lanzables, con retroceso calculado según cartucho y peso. Cada una usa su propia munición.
- Aire: el filtro se gasta afuera y se rellena en PM-01.
- Al caer se queda en el suelo y un compañero lo levanta (F, E o mando); caído se arrastra.
- Muerte en ragdoll, sangre y señal de tiro a la cabeza. Barra de vida solo en jefes.
- Sigilo por toques con Z. Las pisadas no las oyen los enemigos.
- Duelo 1 contra 1 en bruto; las habilidades, el fuego y las granadas todavía no dañan al rival.

## Definido
- **Infección por mordida, en 3 etapas:** visión distorsionada, más gasto de oxígeno y pérdida de vida. El antídoto, escaso, la frena; **solo la enfermería la cura**.
- **Revivir:** lo hace un compañero. Si nadie te rescata, vuelves caminando desde el refugio.
- **Taller:** nivel 1 repara, nivel 2 hace munición con chatarra y pólvora, nivel 3 pone mejoras (mira, cargador, silenciador).
- Mochila con peso.

## Por decidir
- Seguro al morir: qué se conserva.

## Dónde
- Números: `CONFIG.armas`, `retroceso`, `municion`, `efectos`, `arsenal`, `caida`, `ragdoll`, `sangre`, `duelo`.
- Código en `js/juego/`: `armas.js`, `combate.js`, `retroceso.js`, `lanzables.js`, `arsenal.js`, `personajes-caido.js`, `ciclo-aire.js`, `duelo-vista.js`; en `js/core/`, `red-duelo.js`.
- Modelos: `tools/blender/armas.py` y `armas2.py`.
- Pruebas: `node tests/golpes.js`, `node tests/regresion.js <nombre>`, `node tests/red-duelo.js`.
