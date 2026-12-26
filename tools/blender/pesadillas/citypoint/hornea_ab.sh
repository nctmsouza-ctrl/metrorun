cd /root/w
(H=${H:-.17} VE=0 python3 AB.py && python3 atlas.py ab_c 44000 2048 .05 && python3 bake_g.py ab_c 2048 .05) >ab_c.log 2>&1
(CZ='[0,16.5,77]' python3 EH.py && python3 atlas.py ea_h 13000 1024 .014 && python3 bake_g.py ea_h 1024 .014) >ab_h.log 2>&1
echo listo >> ab_h.log
