# El Ariete: ./todo_ar.sh "c h p k s m t i l f g" duro|manos|solo  (piezas a esculpir de nuevo)
cd /root/w; echo $1 | tr ' ' '\n' | grep . | xargs -r -P4 -I{} sh -c 'case {} in h|p|s) h=.075;; k|t) h=.10;; *) h=.15;; esac; PARTE={} H=$h python3 AR.py > ar_{}.log 2>&1'; grep -l Traceback ar_[a-z].log && exit 1; for p in $1; do rm -f rig/ar_${p}_* rig/b_ar_${p}_*; done; [ "$2" = solo ] && exit; J=/home/user/metrorun
(python3 rig/ar.py > rig_ar.log 2>&1; cp rig/t_ariete_carne.glb $J/modelos/trajes/) & cd $J
case "$2" in *duro*) (python3 tools/blender/jefes/ariete.py -- > /root/w/duro_ar.log 2>&1; node tools/blender/jefes/limpiar.js modelos/trajes/t_ariete.glb) & ;; esac; wait
npm run trajes t_ariete t_ariete_carne 2>&1 | tail -4
