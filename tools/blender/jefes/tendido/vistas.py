exec(open("/home/user/ariete/rend.py").read())
import sys
sys.argv = [a for a in sys.argv]; args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
NOM = os.environ.get("NOM", "tendido"); O = "/home/user/%s/out" % NOM
src = open("/home/user/%s/%s.py" % (NOM, NOM)).read(); exec(src.split("def segmentos")[0])
POSES = {}
def carga_t(pose=None, esc=1.0, loc=(0, 0, 0), rz=0.0, tag="t"):
    Hj.POSE = pose or {}; S = C.lee("%s/%s.glb" % (O, NOM)); pos = {h: (pa, p) for h, (pa, p) in H.items()}
    b = Hj._malla("m_" + tag, S["P"], S["N"], S["T"], S["uv"], S["J"], S["W"], S["huesos"], pos, [Hj._tmp(S, 0, False), Hj._tmp(S, 1, True), Hj._tmp(S, 2, True)])
    b.scale = (esc,) * 3; b.location = loc; b.rotation_euler = (0, 0, rz); return b
if __name__ == "__main__" and args and args[0] != "lib":
    modo = args[0]; res = (1000, 800) if modo == "rapido" else (1500, 1150); smp = 16 if modo == "rapido" else 48
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = escena(res, smp)
    orto, cz = float(args[1]), float(args[2]); vs = [(int(x.split(":")[0]), x.split(":")[1]) for x in args[3:]]
    carga_t(POSES.get(os.environ.get("POSE", ""), None))
    for g, n in vs:
        luces(sc, r_(g) * 0.3); camara(sc, g, 10, float(os.environ.get("ALT", "0.6")), (0, 0, cz), orto=orto); foto(sc, "%s/%s_%s.png" % (O, NOM, n))
