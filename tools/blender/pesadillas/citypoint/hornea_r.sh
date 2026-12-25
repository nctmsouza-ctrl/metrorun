cd /root/w
(python3 RB.py >rb_c.log 2>&1; python3 atlas.py rb_c 30000 2048 .04 >>rb_c.log 2>&1; python3 bake_g.py rb_c 2048 .04 >>rb_c.log 2>&1; echo listo >>rb_c.log)
for v in 0 1 2; do (V=$v python3 RH.py >rh$v.log 2>&1; python3 atlas.py rh${v}_h 9000 1024 .012 >>rh$v.log 2>&1; python3 bake_g.py rh${v}_h 1024 .012 >>rh$v.log 2>&1; echo listo >>rh$v.log); done
python3 rig/hace_r.py
