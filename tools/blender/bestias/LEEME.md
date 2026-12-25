# La Zancuda y El Portón: cómo se hacen los modelos
Los pasos usan carpetas de trabajo fijas: `/root/w` (estos archivos), `/root/mh` (datos de MakeHuman) y `/root/tx/d` (texturas de Poly Haven). El taller completo, con sus pruebas, está en los archivos del proyecto: `jefe-final/caminando/taller`.
1. `gcc -O3 -shared -fPIC -fopenmp r.c -o r.so -lm`
2. `Z.py`, `ZH.py` y `P.py`, `PH.py`: esculpen (`anat.py` pone los músculos sobre un cuerpo humano denso y los estira a los huesos de la bestia).
3. `atlas.py` y `bake.py`: despliegan y hornean. `detalle.py`: arma `det0` a `det3` (piel, carne, hueso, tela).
4. `ZF.py` y `PF.py`: huesos y `.glb`. `empaca.py`: de `.glb` a `modelos/bestias/<cual>.bin`, el formato que lee `js/juego/bestias-vista.js`.

Los huesos van también en `js/juego/bestias-huesos.js`: los escribe `huesos.py`, después de `ZF.py` y `PF.py`.
El volumen de la cabeza que el pelo no puede cruzar va en `js/juego/bestias-cara.js`: lo escribe `choque_pelo.py` desde los `.glb`. Hay que repetirlo si cambia la cabeza.

Créditos, todo CC0: anatomía base de MakeHuman; texturas de Poly Haven (trident_maple_bark, japanese_camphor_bark, eucalyptus_bark, rock_boulder_cracked, sandstone_cracks, rough_linen, hessian_230).
