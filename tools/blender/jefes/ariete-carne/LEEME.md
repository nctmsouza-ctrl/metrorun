# El Ariete: cómo se hacen la carne y el hueso
Tronco, cara, hojas de la frente, cuernos, sacos, brazos, tope, piernas y abrigo salen de aquí (`t_ariete_carne`); lo duro (vástagos, aros, puerta del metro, pasamanos) sale de `../ariete.py` (`t_ariete`). Las dos mallas usan los huesos de siempre: las poses y los puntos débiles no cambian.
El huesudo de las cacerías (`t_ariete_hueso`, `mano_ariete_hueso`) es el modelo anterior tal cual: sus fuentes son `ariete.py` y `manos_jefes.py` en `9b0c4f3^`.
Usa el mismo taller que `../sudario-carne/LEEME.md` (y su `manto.py`). `AR.py` va en `/root/w`; `ar_rig.py`, en `/root/w/rig` como `ar.py`. 40 unidades de la escultura = 1 del modelo; frente, +Y.
1. `VE=T H=.3 python3 AR.py` lo muestra entero en colores sin abrir el juego. `VE=c|h|p|k|s|m|t|i|l|f|g`, una pieza.
2. `./todo_ar.sh "c h p k s m t i l f g" duro`: esculpe en paralelo, pone huesos, hornea y empaca (2 min). Solo una pieza: `./todo_ar.sh l no`.
- La hoja (`p`) es la mitad de la frente, con la cara calcada; por dentro es una cáscara con el molde. El juego la refleja al otro lado.
- `recorta()` corta el costado interno de los brazos para que no se metan en el tronco y le deja tendones: se ve al abrirlos.
