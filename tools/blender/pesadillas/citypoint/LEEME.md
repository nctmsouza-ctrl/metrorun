# El escuadrón de City Point: cómo se hacen los modelos
Carpetas de trabajo fijas: `/root/w` (estos archivos), `/root/w/rig` (`hace_g.py`, `hace_t.py`, `hace_o.py`, `hace_r.py`, `pose.py`, `orto.py`) y `/root/mh` (datos de MakeHuman, CC0). Unidad de la escultura: 5 cm; frente, +Y.
1. `gcc -O3 -shared -fPIC -fopenmp r.c -o r.so -lm`
2. Se esculpe el cuerpo y la cabeza. Cada miembro que se mueve va aparte y cerrado: si se corta después, al doblarse se ve el hueco.
3. `atlas.py` alivia y reparte la textura, `bake_g.py` hornea y `rig/hace_*.py` arma huesos, pesos, luz, ojos y pelo.
4. Copiar `t_p_<nombre>.glb` a `modelos/trajes/` y `npm run trajes t_p_<nombre>`.

`pose.py` y `orto.py` muestran el esqueleto sin abrir el juego.

**El Pliegue** va aparte, con el método de las bestias (1 unidad = 1/40 m): `PG.py` (cuerpo), `GH.py` (cabeza) y `GA.py` (abanico; su forma, en `fan.py`); por cada una `python3 atlas.py pg_c 62000 2048 .05` y `python3 bake_g.py pg_c 2048 .05` (`pg_h`, `pg_a`); al final `python3 rig/hace_g.py`. Lo mueve el motor de `bestia-marcha.js` (`pesadillas-pliegue-vista.js`). Mirarlo también de frente y parado: ahí se ve lo que de costado no.

**El Tabique**, igual: `TB.py` (cuerpo) y `TH.py` (cabeza); `atlas.py tb_c 62000 2048 .05`, `bake_g.py tb_c 2048 .05`, `atlas.py tb_h 15000 1536 .02`, `bake_g.py tb_h 1536 .02` y `rig/hace_t.py` (unos 4 minutos). Vista rápida en greda: `H=.24 VE=1 python3 TB.py`. `mapacara.py tb_h -33.8 40.5 15 9` da el `CARA` de la vista (por dónde resbala el pelo): repetirlo si cambia la cabeza.

**El Ovillo**, igual: `ov.py` tiene la espina y las 61 placas (dónde va cada una abierta y cerrada); `OB.py` (cuerpo), `OE.py` (placas) y `OH.py` (cabeza) esculpen; `hornea_o.sh` hace los tres con su atlas y su horneado; `python3 pliega_o.py` calcula cómo se doblan brazos y piernas para caber en la bola (`rig/pliega.json`) y `python3 rig/hace_o.py` arma el modelo. `pose_o.py` lo muestra cerrado sin abrir el juego. Mirarlo abierto, cerrado, rodando, erizado y panza arriba: en cada uno aparecieron defectos distintos.

**Los Recados**, igual: `RB.py` (el cuerpo, uno solo) y `RH.py` (`V=0`, `1` o `2`: las tres cabezas); `sh hornea_r.sh` hace todo, unos 4 minutos. Las tres cabezas van en el mismo modelo, cada una colgada de su hueso (`ca0`..`ca2`), y el juego encoge las que no tocan. Las piernas se esculpen AFUERA de la bocina, con las manos separadas entre sí y del cuello, y el juego las cierra: esculpidas cerradas quedaban pegadas por membranas. Mirarlas también de frente, dando la voltereta y muertas.
