# El Tendido: cómo se hace la carne
Cuerpo, extremidades, rostro y pelo salen de aquí; lo duro (cruceta, cuernos, transformador, mantas y envueltos) sale de `../tendido.py`. Las dos mallas usan el mismo esqueleto (`../tendido-huesos.json`).
Usa el taller de `../../pesadillas/citypoint` (mismas carpetas fijas `/root/w`, `/root/w/rig` y `/root/mh`; ver su `LEEME.md`) más `../../bestias/pz.py`. `TE.py` va en `/root/w` y `te_rig.py` en `/root/w/rig`. Unidad de la escultura: 5 cm; frente, +Y.
1. `PARTE=a python3 TE.py`, `PARTE=p …` y `PARTE=c …`: brazo, pierna y cuerpo con el crucificado (los izquierdos son el espejo).
2. `python3 rig/te_rig.py`: huesos, pesos, un atlas de 4096, marcas de rayo (canal rojo del mapa de aspereza: luz propia) y pelo. `m` hace solo la malla. Si cambia una escultura, borrar `rig/te_*.npz` y `rig/b_te_*`.
3. Copiar `rig/t_tendido_carne.glb` a `modelos/trajes/`, `rig/te_huesos.json` a `../tendido-huesos.json` y correr `npm run trajes t_tendido_carne`. Si se movió un hueso, pasar los números a `TEN_HUESOS` y `TEN_EXT` (`js/juego/jefe-tendido-marcha.js`) y volver a hacer lo duro.
