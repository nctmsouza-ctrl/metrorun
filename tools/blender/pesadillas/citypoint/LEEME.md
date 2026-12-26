# El escuadrón de City Point: cómo se hacen los modelos
Carpetas de trabajo fijas: `/root/w` (estos archivos), `/root/w/rig` (`hace_g.py`, `hace_t.py`, `hace_o.py`, `hace_l.py`, `hace_ab.py`, `pose.py`, `orto.py`) y `/root/mh` (datos de MakeHuman, CC0). Unidad de la escultura: 5 cm; frente, +Y.
1. `gcc -O3 -shared -fPIC -fopenmp r.c -o r.so -lm`
2. Se esculpe el cuerpo y la cabeza. Cada miembro que se mueve va aparte y cerrado: si se corta después, al doblarse se ve el hueco.
3. `atlas.py` alivia y reparte la textura, `bake_g.py` hornea y `rig/hace_*.py` arma huesos, pesos, luz, ojos y pelo.
4. Copiar `t_p_<nombre>.glb` a `modelos/trajes/` y `npm run trajes t_p_<nombre>`.

`pose.py` y `orto.py` muestran el esqueleto sin abrir el juego.

**El Pliegue** va aparte, con el método de las bestias (1 unidad = 1/40 m): `PG.py` (cuerpo), `GH.py` (cabeza) y `GA.py` (abanico; su forma, en `fan.py`); por cada una `python3 atlas.py pg_c 62000 2048 .05` y `python3 bake_g.py pg_c 2048 .05` (`pg_h`, `pg_a`); al final `python3 rig/hace_g.py`. Lo mueve el motor de `bestia-marcha.js` (`pesadillas-pliegue-vista.js`). Mirarlo también de frente y parado: ahí se ve lo que de costado no.

**El Tabique**, igual: `TB.py` (cuerpo) y `TH.py` (cabeza); `atlas.py tb_c 62000 2048 .05`, `bake_g.py tb_c 2048 .05`, `atlas.py tb_h 15000 1536 .02`, `bake_g.py tb_h 1536 .02` y `rig/hace_t.py` (unos 4 minutos). Vista rápida en greda: `H=.24 VE=1 python3 TB.py`. `mapacara.py tb_h -33.8 40.5 15 9` da el `CARA` de la vista (por dónde resbala el pelo): repetirlo si cambia la cabeza.

**El Ovillo**, igual: `ov.py` tiene la espina y las 61 placas (dónde va cada una abierta y cerrada); `OB.py` (cuerpo), `OE.py` (placas) y `OH.py` (cabeza) esculpen; `hornea_o.sh` hace los tres con su atlas y su horneado; `python3 pliega_o.py` calcula cómo se doblan brazos y piernas para caber en la bola (`rig/pliega.json`) y `python3 rig/hace_o.py` arma el modelo. `pose_o.py` lo muestra cerrado sin abrir el juego. Mirarlo abierto, cerrado, rodando, erizado y panza arriba: en cada uno aparecieron defectos distintos.

**La Cortina** (1 unidad = 1/46 m): `LC.py` (cuerpo) y `QH=lc CZ='[0,3.8,89]' python3 EH.py` (cabeza); `sh hornea_l.sh` hace los dos, unos 4 minutos, uno detrás del otro porque juntos se acaba la memoria. `rig/hace_l.py` arma el modelo, con el velo (sale de sus cuatro líneas `L_`, sin esculpir) y `panio_.py` da el ruido. No usa el motor de las bestias: velo, hebras y brazos los mueve `pesadillas-cortina-vista.js`. `ideas.py` es la foto en su pasillo.

**El Abrazo** (1 unidad = 1/40 m): `AB.py` (cuerpo, con los brazos abiertos y lejos: el juego los cruza) y `CZ='[0,16.5,77]' python3 EH.py` (cabeza); `sh hornea_ab.sh`, unos 4 minutos; después `H=.3 VE=1 python3 AB.py` y `rig/hace_ab.py`. En los pesos, manos y antebrazos solo pueden seguir a su brazo: si no, un dedo se queda pegado a la pierna. Piernas y tronco, motor de las bestias; brazos, `pesadillas-abrazo-vista.js`.

Los Recados salieron el 2026-12-25; respaldo en git (4040528).

- Peso: `node tools/empaquetar-trajes.js t_p_<nombre>` alivia la copia que baja el juego según `AFINA` (limpia el relleno de las texturas y, en El Tabique y El Ovillo, junta triángulos sin mover el sombreado). El .glb queda intacto. El Ovillo y El Pliegue siguen sobre los 3 MB: bajar más se nota.
