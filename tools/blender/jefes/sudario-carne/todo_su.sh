# El Sudario: ./todo_su.sh "c h m l b d v f" duro|manos  (piezas a esculpir de nuevo; d después de c)
cd /root/w; for p in $1; do [ $p != d ] && echo $p; done | xargs -r -P4 -I{} sh -c 'PARTE={} HV=.2 H=$([ {} = h ] && echo .09 || echo .15) python3 SU.py > su_{}.log 2>&1'; case "$1" in *d*) PARTE=d python3 SU.py > su_d.log 2>&1;; esac; grep -l Traceback su_[a-z].log && exit 1; for p in $1; do rm -f rig/su_${p}_* rig/b_su_${p}_*; done; J=/home/user/metrorun
(python3 rig/su.py > rig_su.log 2>&1; cp rig/su_huesos.json $J/tools/blender/jefes/sudario-huesos.json; cp rig/t_sudario_carne.glb $J/modelos/trajes/) & cd $J
case "$2" in *duro*) (python3 tools/blender/jefes/sudario.py > /root/w/duro_su.log 2>&1; node tools/blender/jefes/limpiar.js modelos/trajes/t_sudario.glb) & ;; esac; wait
npm run trajes t_sudario t_sudario_carne 2>&1 | tail -4
