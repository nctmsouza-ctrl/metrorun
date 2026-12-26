cd /root/w
(H=${H:-.13} VE=0 python3 LC.py && python3 atlas.py lc_c 38000 2048 .05 && python3 bake_g.py lc_c 2048 .05) >lc_c.log 2>&1
(QH=lc CZ='[0,3.8,89]' python3 EH.py && python3 atlas.py lc_h 11000 1024 .014 && python3 bake_g.py lc_h 1024 .014) >lc_h.log 2>&1
echo listo >> lc_h.log
