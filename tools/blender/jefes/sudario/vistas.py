exec(open("/home/user/ariete/rend.py").read())
import sys
sys.path.insert(0, "/home/user/sudario")
O = "/home/user/sudario/out"
modo = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "rapido"
H = {}
exec(open("/home/user/sudario/sudario.py").read().split("# puntas")[0].split("nz = noise.noise")[1].split("\n", 2)[2])
POSE_S = {"spine": (r_(8), 0, 0), "chest": (r_(16), 0, 0), "neck": (r_(26), 0, r_(-10)), "head": (r_(10), r_(12), 0), "shR": (r_(-10), 0, r_(-6)), "elR": (r_(-20), 0, 0), "shL": (r_(6), 0, r_(4)), "elL": (r_(-8), 0, 0)}
def carga_s(esc=1.0, loc=(0, 0, 0), tag="s"):
    Hj.POSE = POSE_S; S = C.lee(O + "/sudario.glb"); pos = {h: (pa, p) for h, (pa, p) in H.items()}
    for c in S["extras"]["cuelgan"]:
        pa = c["p"]
        for h, x in zip(c["h"], c["x"]): pos[h] = (pa, (x[0], -x[2], x[1])); pa = h
    b = Hj._malla("s_" + tag, S["P"], S["N"], S["T"], S["uv"], S["J"], S["W"], S["huesos"], pos, [Hj._tmp(S, 0, False), Hj._tmp(S, 1, True), Hj._tmp(S, 2, True)])
    b.scale = (esc,) * 3; b.location = loc; return b
if __name__ == "__main__" and modo != "lib":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = escena((900, 900) if modo == "rapido" else (1400, 1400), 16 if modo == "rapido" else 40)
    carga_s()
    vs = [(0, "frente"), (35, "tres"), (180, "espalda")] + ([(-90, "lado")] if modo != "rapido" else [])
    for g, n in vs:
        luces(sc, r_(g) * 0.3); camara(sc, g, 10, 1.0, (0, 0, 1.0), orto=2.3); foto(sc, "%s/v_%s.png" % (O, n))
