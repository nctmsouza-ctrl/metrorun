# La Hora Punta: ./todo_hp.sh "c h p m" [duro]  (piezas a esculpir de nuevo; duro: también aureola, puertas y luces)
cd /root/w; J=${JUEGO:-/home/user/metrorun}
[ "$2" = duro ] && (cd $J && SAL=/root/w/rig/hp_duro.glb python3 tools/blender/pesadillas/hacer.py -- horapunta > /root/w/duro_hp.log 2>&1) &
echo $1 | tr ' ' '\n' | grep . | xargs -r -P4 -I{} sh -c 'case {} in h) h=.075;; p) h=.11;; m) h=.13;; *) h=.15;; esac; PARTE={} H=$h python3 HP.py > hp_{}.log 2>&1'; wait; grep -l Traceback hp_?.log duro_hp.log && exit 1
for p in $1; do rm -f rig/hp_${p}_* rig/b_hp_${p}_*; done; python3 rig/hp.py > rig_hp.log 2>&1 || { tail -5 rig_hp.log; exit 1; }
cp rig/t_p_horapunta.glb $J/modelos/trajes/; cd $J; npm run trajes t_p_horapunta 2>&1 | tail -3
