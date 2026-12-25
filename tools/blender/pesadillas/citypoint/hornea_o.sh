cd /root/w
(python3 OB.py >ob_c.log 2>&1; python3 atlas.py ob_c ${1:-46000} 2048 .05 >>ob_c.log 2>&1; python3 bake_g.py ob_c 2048 .05 >>ob_c.log 2>&1; echo listo >>ob_c.log)
(python3 OE.py >oe_c.log 2>&1; python3 atlas.py oe_c 36000 2048 .05 >>oe_c.log 2>&1; python3 bake_g.py oe_c 2048 .05 >>oe_c.log 2>&1; echo listo >>oe_c.log)
(python3 OH.py >oh_h.log 2>&1; python3 atlas.py oh_h 14000 1536 .02 >>oh_h.log 2>&1; python3 bake_g.py oh_h 1536 .02 >>oh_h.log 2>&1; echo listo >>oh_h.log)
