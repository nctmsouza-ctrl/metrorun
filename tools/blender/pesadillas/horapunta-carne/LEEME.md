# La Hora Punta: cómo se hace la carne
Tronco, cara, pelo y brazos se esculpen aquí; lo duro (aureola, puertas, luces, pasamanos) sale de `../horapunta.py`. La gente viva que lleva encima (`js/juego/pesadillas-horapunta-gente.js`) la reparte `tools/pesadillas-gente-puestos.js` sobre la malla. Todo queda en `t_p_horapunta`, con los 45 huesos de siempre: las poses y el punto débil no cambian.
Usa el mismo taller que `../../jefes/sudario-carne/LEEME.md` (y su `manto.py`). `HP.py` va en `/root/w`; `hp_rig.py`, en `/root/w/rig` como `hp.py`.
1. `VE=T H=.3 python3 HP.py` la muestra entera sin abrir el juego. `VE=c|h|p|m`, una pieza: tronco, cara, pelo o brazo.
2. `./todo_hp.sh "c h p m" duro`: esculpe en paralelo, pone huesos, hornea y empaca (3 min). Solo una pieza: `./todo_hp.sh h`.
- La gente del manto va aplastada, poca y con un surco oscuro entre cuerpos: si sobresale o hay demasiada, parecen raíces.
- El brazo se hunde hacia el pecho: si no, asoma un jirón en el hombro al levantarlo.
- El pelo compensa la inclinación en la pose (`PES_POSE.horapunta`), para que no quede parado al echar la cabeza atrás.
