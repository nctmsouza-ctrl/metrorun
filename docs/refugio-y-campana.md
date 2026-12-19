# Refugio y campaña

Casi todo lo de esta página está **definido y por hacer**. Hecho: PM-01 en la estación real, Rubén, alijo, filtro, la misión de la torre médica y la Torre Maipú por puestos.

## Refugio PM-01
- Depósito común, más una **cuota de Rubén** para oxígeno y luz.
- Se mejora con materiales del mapa y sobrevivientes rescatados. Los materiales construyen salas nuevas y mejoran las que hay.
- Los sobrevivientes rescatados abren tiendas y piden misiones. Sin moneda: trueque por oficio.

| Sala | Nivel 1 | Nivel 2 | Nivel 3 |
|---|---|---|---|
| Filtro de oxígeno | 10 min afuera | 15 min | 20 min |
| Taller (armas, chalecos y herramientas, una sola sala) | reparar | munición con chatarra y pólvora | mira, cargador, silenciador |
| Enfermería | curar | vendas y botiquines | revivir a un compañero con poca vida y curar la infección |
| Cocina | por detallar | | |

## Misiones
1. Las primeras las asigna **Rubén por radio** y sirven de tutorial.
2. Después, un **tablero en el refugio**: elige el equipo. Algunas las piden sobrevivientes.

## Campaña
- **5 misiones largas**, modo libre nocturno y una meta larga (nivel 80, trajes, refugio).
- **Historia:** habilitar el metro para **un viaje** y salir de Maipú.
- Se rescata a un **conductor** que sabe manejar el tren. Pide cosas: sacar los escombros de las vías con la comunidad, conseguir una pieza.
- Una vez en el refugio, da **viaje rápido gratis** entre estaciones conocidas. Al final lleva al grupo al destino.

## Por decidir
- A qué estación se llega.
- Qué se conserva al morir.

## Dónde
- `js/mundo/metro-real.js`, `js/juego/ciclo-base.js`, `ciclo-aire.js`, `saqueo-bandeja.js`, `avanzadas*.js`, `js/mundo/maipu-pajaritos-mision.js`.
- Números: `CONFIG.base`, `CONFIG.inventario`, `CONFIG.avanzadas`.
- Pruebas: `node tests/mision-mall.js`, `node tests/avanzadas.js`, `node tests/red-ciclo.js`.
