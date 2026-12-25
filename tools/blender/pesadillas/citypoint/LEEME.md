# El escuadrón de City Point: cómo se hacen los modelos
Carpetas de trabajo fijas: `/root/w` (estos archivos), `/root/w/rig` (`hace.py`, `hace_g.py`, `pose.py`, `orto.py`) y `/root/mh` (datos de MakeHuman, CC0). Unidad de la escultura: 5 cm; frente, +Y.
1. `gcc -O3 -shared -fPIC -fopenmp r.c -o r.so -lm`
2. `python3 OW.py` (El Ovillo), `OV_CIERRA=1 python3 OW.py` (su bola), `TA.py` (El Tabique) y `RE.py` (Los Recados) esculpen. De a uno: juntos no caben en 15 GB. Cada miembro que se mueve se esculpe aparte y cerrado (`_m0`, `_m1`…): si se cortan después, al doblarse se ven huecos.
3. `python3 rig/hace.py <ovillo|tabique|recado>`: aliviana, un solo atlas, huesos, pesos, luz, ojos y pelo. Guarda lo ya horneado en `rig/`: si cambia una escultura, borrar sus `.npz` de ahí.
4. Copiar `t_p_<nombre>.glb` a `modelos/trajes/` y `npm run trajes t_p_<nombre>`.

`pose.py` y `orto.py` muestran el esqueleto sin abrir el juego. `tabTieso` (`pesadillas-citypoint-vista.js`) amarra al Tabique para que caiga entero.

**El Pliegue** va aparte, con el método de las bestias (1 unidad = 1/40 m): `PG.py` (cuerpo), `GH.py` (cabeza) y `GA.py` (abanico; su forma, en `fan.py`); por cada una `python3 atlas.py pg_c 62000 2048 .05` y `python3 bake_g.py pg_c 2048 .05` (`pg_h`, `pg_a`); al final `python3 rig/hace_g.py`. Lo mueve el motor de `bestia-marcha.js` (`pesadillas-pliegue-vista.js`). Mirarlo también de frente y parado: ahí se ve lo que de costado no.
