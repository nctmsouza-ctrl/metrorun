# El Sudario: cómo se hacen la carne y el plástico
Tronco, racimo de caras, brazos, piernas vendadas, bracitos, las dos puertas de costillas, el manto y el mandil salen de aquí (`t_sudario_carne`); las máscaras y sus mangueras salen de `../sudario.py` (`t_sudario`). Las dos mallas usan los huesos de siempre (`SUD_HUESOS`, `js/juego/jefe-sudario-vista.js`): las poses y los puntos débiles no cambian.
Usa el mismo taller que `../ahogado-carne/LEEME.md`. `SU.py` y `manto.py` van en `/root/w`; `su_rig.py`, en `/root/w/rig` como `su.py`. Unidad de la escultura: 12,5 cm del juego; frente, +Y.
1. `VE=t H=.25 HV=.3 python3 SU.py` lo muestra entero en colores sin abrir el juego. `VE=c|h|m|l|b|d|v`, una pieza.
2. `./todo_su.sh "c h m l b d v f" duro`: esculpe en paralelo, pone huesos, hornea y empaca (3 min). Solo una pieza: `./todo_su.sh l`. La puerta (`d`) va después del tronco (`c`).
- El manto y el mandil son una lámina (`manto()`); sus pesos salen de la fila y columna del molde, repartidos en ocho y tres cadenas (`sudarioa` a `h`, `lonaia` a `c`). En el juego cuelgan sueltas (`suelta` en `CONFIG.trajes.telas`).
- El racimo tiene once caras: una por máscara y otra, sin máscara, que mira hacia abajo.
