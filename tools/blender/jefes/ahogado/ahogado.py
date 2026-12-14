# EL AHOGADO — abominación de Metrorunners (concepto 3). ~6 m en el juego (se arma de ~2 m y se escala ×3).
# Un gigante hinchado que se crió en la Cámara de Bombeo. Anda en cuatro patas como un simio, sobre los nudillos; el cuello largo sale
# del pecho y termina en una tapa de alcantarilla atornillada a la carne: la tapa se abre como bisagra y deja ver una boca redonda de dientes.
# En la espalda carga la bomba de agua que se tragó; por los brazos y la panza le cuelgan algas y pelo mojado.
import sys, os, math, random
T = "/home/user/mr/tools/blender/trajes"; sys.path.insert(0, T); sys.path.insert(0, os.path.dirname(T))
from piezas import *
from piezas import _lim
import numpy as np
import taller as _T
from mathutils import Vector, Matrix, Euler, noise
OUT = "/home/user/ahogado/out"; TEX = int(os.environ.get("TEX", "2048")); nz = noise.noise; V = Vector
L.MATS.update({"mojada": (0.46, 0.0), "galva": (0.5, 0.15), "alga": (0.4, 0.0), "pelo": (0.36, 0.0)})
random.seed(5)
r_ = math.radians
def tube(pts, r, col, bn, n=1, lados=None, **kw): return _T.tube(pts, r, col, bn, n=n, lados=lados or (4 if r < 0.007 else 6 if r < 0.015 else 8), **kw)
def tor(R, r, loc, col, bn, rot=(0, 0, 0), mat=None, n=14, m=5): return pieza(F().toro(loc, R, r, _T._rot(rot), (1, 1, 1), n=n, m=m), col, bn, mat, liso=True)

# ------------------------------------------------ esqueleto: simio de nudillos con cuello de 2 huesos, cabeza y tapa con bisagra
H = {"hips": (None, (0, -0.25, 0.78)), "spine": ("hips", (0, -0.08, 1.06)), "chest": ("spine", (0, 0.12, 1.26)),
     "cuello1": ("chest", (0, 0.34, 1.42)), "cuello2": ("cuello1", (0, 0.6, 1.4)), "head": ("cuello2", (0, 0.8, 1.16)), "tapa": ("head", (0, 0.96, 1.33))}
PUNTA = {"head": (0, 0.97, 1.02), "tapa": (0, 1.02, 1.04)}
for s, n in ((1, "R"), (-1, "L")):
    H["sh" + n] = ("chest", (s * 0.4, 0.18, 1.36)); H["el" + n] = ("sh" + n, (s * 0.66, 0.36, 0.84)); H["wr" + n] = ("el" + n, (s * 0.6, 0.62, 0.16)); PUNTA["wr" + n] = (s * 0.62, 0.86, 0.03)
    H["th" + n] = ("hips", (s * 0.22, -0.26, 0.7)); H["kn" + n] = ("th" + n, (s * 0.38, -0.04, 0.42)); H["an" + n] = ("kn" + n, (s * 0.34, -0.34, 0.09)); PUNTA["an" + n] = (s * 0.34, -0.12, 0.02)
P_ = lambda h: V(H[h][1])

def segmentos(nombres):
    hijos = {}
    for h, (pa, p) in H.items():
        if pa: hijos.setdefault(pa, []).append(h)
    S = []
    for h in nombres:
        a = V(H[h][1]); bs = [V(H[c][1]) for c in hijos.get(h, []) if c in nombres] or [V(PUNTA.get(h, a + V((0, 0, 0.05))))]
        for b in bs: S.append((h, a, b))
    return S
def r_auto(nombres=None, sig=0.05):
    S = segmentos(nombres or [h for h in H if h != "tapa"])
    def f(p):
        d = []
        for h, a, b in S:
            ab = b - a; t = max(0.0, min(1.0, (p - a).dot(ab) / max(1e-9, ab.length_squared))); d.append(((a + ab * t - p).length, h))
        d.sort(); o = {}
        for q, h in d[:3]: o[h] = o.get(h, 0) + math.exp(-(q - d[0][0]) / sig)
        t = sum(o.values()); return _lim({h: w / t for h, w in o.items()})
    return f

# ------------------------------------------------ colores
def piel(p, n):
    v = ss(-0.3, 0.3, nz(p * 5)); c = mezcla("#aab3a6", "#4f5e58", v)                              # gris verdoso de ahogado
    c = mezcla(c, "#5a4a62", 0.6 * ss(0.0, 0.35, nz(p * 2.2 + V((4, 4, 1)))) * ss(1.5, 0.6, p.z))       # lividez: la sangre se asentó abajo
    c = mezcla(c, "#d2cdb8", 0.6 * ss(0.15, 0.45, nz(p * 9 + V((3, 3, 1)))))                          # piel lavada que se descascara
    vena = abs(nz(V((p.x * 30, p.y * 30, p.z * 14)) + V((7, 1, 4)))) + 0.04 * nz(p * 90)
    if vena < 0.045: c = mezcla(c, "#3e2e50", 0.7 * (1 - vena / 0.045))                               # venas finas bajo la piel
    c = mezcla(c, "#6f7d78", 0.5 * ss(0.05, 0.35, nz(p * 22)))                                           # moteado
    c = mezcla(c, "#3e3448", 0.65 * ss(0.12, 0.42, nz(p * 3.5 + V((9, 2, 6)))))                           # manchas lívidas
    c = mezcla(c, "#2c3a24", 0.8 * ss(0.45, 0.05, p.z) * (0.55 + 0.45 * nz(p * 16)))                  # barro y lama desde abajo
    c = mezcla(c, "#6a5a3a", 0.3 * ss(0.6, 0.85, nz(p * 20)))                                          # sarro
    return c
def boca(p, n): return mezcla("#3a1820", "#120708", 0.6 + 0.4 * nz(p * 30))
def fierro(p, n):
    c = mezcla("#4a4642", "#2a2826", 0.5 + 0.5 * nz(p * 18)); c = mezcla(c, "#7a4526", 0.7 * ss(0.3, 0.7, nz(p * 7 + V((2, 1, 5)))))
    return mezcla(c, "#a06a3a", 0.3 * ss(0.6, 0.8, nz(p * 40)))
def bomba_pint(p, n):
    c = mezcla("#3d5a74", "#2a3f52", 0.5 * ss(-0.2, 0.7, nz(p * 6)))                                    # azul industrial
    c = mezcla(c, "#7a4526", 0.8 * ss(0.15, 0.55, nz(V((p.x * 8, p.y * 8, p.z * 2)) + V((5, 5, 5)))))   # óxido chorreado
    c = mezcla(c, "#2b2a27", 0.8 * ss(0.62, 0.7, nz(p * 25)))                                          # pintura saltada
    return mezcla(c, "#3a4a2a", 0.5 * ss(0.5, 0.85, nz(p * 9 + V((1, 8, 1)))))                          # lama
ALGA, ALGA2, PELO = "#2a3a22", "#45502c", "#141413"

def cuerpo():
    f = F(16); BR, PI = [], []
    f.esf((0, -0.02, 0.74), (0.43, 0.44, 0.38))                         # panza hinchada que cuelga
    f.esf((0, 0.06, 1.2), (0.42, 0.33, 0.27)); f.esf((0, -0.14, 1.34), (0.33, 0.26, 0.2))     # pecho y joroba
    f.esf((0, -0.3, 0.88), (0.3, 0.24, 0.24))                            # ancas
    for s in (1, -1):
        f.esf((s * 0.3, 0.12, 1.36), (0.17, 0.16, 0.14))                 # trapecios hacia el hombro
        sh, el, wr = P_("sh" + ("R" if s > 0 else "L")), P_("el" + ("R" if s > 0 else "L")), P_("wr" + ("R" if s > 0 else "L"))
        fa = F(16); BR.append((fa, n_ if False else ("R" if s > 0 else "L")))
        fa.tubo([tuple(sh), tuple(sh.lerp(el, 0.5) + V((s * 0.03, 0, 0))), tuple(el)], [0.14, 0.13, 0.1])           # brazo grueso, flácido
        fa.esf(tuple(sh.lerp(el, 0.45) + V((s * 0.02, -0.04, -0.04))), (0.1, 0.1, 0.13))                             # papada del brazo
        fa.tubo([tuple(el), tuple(el.lerp(wr, 0.5)), tuple(wr + V((0, -0.02, 0.06)))], [0.1, 0.085, 0.075])
        fa.esf(tuple(wr + V((0, 0.04, 0.0))), (0.1, 0.11, 0.06))                                                    # mano: palma ancha
        for j in range(4):   # dedos largos doblados sobre los nudillos
            x = s * (-0.06 + j * 0.04); a = wr + V((x, 0.08, 0.02)); b = a + V((x * 0.15, 0.1, 0.0)); c = b + V((x * 0.1, 0.07, -0.06))
            fa.tubo([tuple(a), tuple(b), tuple(c)], [0.025, 0.022, 0.016]); fa.esf(tuple(b), 0.026)
        fa.tubo([tuple(wr + V((-s * 0.08, 0.02, 0.02))), tuple(wr + V((-s * 0.12, 0.08, 0.0))), tuple(wr + V((-s * 0.13, 0.13, -0.04)))], [0.026, 0.022, 0.016])   # pulgar
        th, kn, an = P_("th" + ("R" if s > 0 else "L")), P_("kn" + ("R" if s > 0 else "L")), P_("an" + ("R" if s > 0 else "L"))
        fl = F(14); PI.append((fl, "R" if s > 0 else "L"))
        fl.tubo([tuple(th), tuple(kn), tuple(an), tuple(V(PUNTA["an" + ("R" if s > 0 else "L")]))], [0.15, 0.1, 0.07, 0.06])   # pierna corta y arqueada
        fl.esf(tuple(an + V((0, 0.08, -0.04))), (0.09, 0.13, 0.05))                                                  # pie palmeado
    for i, (z, r, g) in enumerate(((0.92, 0.42, 0.065), (0.66, 0.4, 0.05))):   # dos rollos de grasa caídos, solo por delante y desparejos
        pts = [(math.sin(a) * r * (1 + 0.04 * math.sin(a * 3 + i)), math.cos(a) * r * 1.02 + 0.02, z - 0.06 * math.cos(a) ** 2 + 0.03 * math.sin(a * 2 + i)) for a in [(-1.4 + 2.8 * k / 10) for k in range(11)]]
        f.tubo(pts, [g * (0.5 + 0.5 * math.cos((-1.4 + 2.8 * k / 10) * 0.9)) for k in range(11)])
    for i in range(6): f.esf((0, -0.36 + 0.02 * i, 1.42 - i * 0.09), (0.05, 0.045, 0.04))   # espinazo que asoma
    for i in range(4):
        for s in (1, -1): f.tubo([(s * 0.12, -0.3, 1.32 - i * 0.07), (s * 0.3, -0.18, 1.3 - i * 0.07), (s * 0.4, 0.0, 1.22 - i * 0.07)], 0.02)   # costillas del costado
    for s in (1, -1):
        n_ = "R" if s > 0 else "L"; sh, el, wr = P_("sh" + n_), P_("el" + n_), P_("wr" + n_)
        f.esf(tuple(sh + V((s * 0.05, 0.02, 0.0))), (0.15, 0.15, 0.14))                                   # deltoide
        BR[-1 if s < 0 else 0][0].esf(tuple(el.lerp(wr, 0.25) + V((s * 0.03, 0.02, 0))), (0.09, 0.09, 0.14))   # antebrazo
        f.tubo([(s * 0.04, 0.3, 1.38), tuple(sh + V((0, 0.06, 0.02)))], 0.04)                               # clavícula
    for i in range(3):   # manos que empujan la panza desde adentro
        a = (-0.5, 0.3, 1.2)[i]; c = V((math.sin(a) * 0.42, math.cos(a) * 0.4 - 0.02, 0.62 + 0.1 * i))
        nn = (c - V((0, -0.02, 0.74))).normalized()
        tg = V((math.cos(a), -math.sin(a), 0)); f.esf(tuple(c + nn * 0.03), (0.07, 0.07, 0.07))
        for j in range(4):
            b0 = c + nn * 0.035 + V((0, 0, 0.05)) + tg * (j - 1.5) * 0.032; f.tubo([tuple(b0), tuple(b0 + V((0, 0, 0.06 + 0.015 * (j in (1, 2)))) + nn * 0.005)], [0.02, 0.016])
        f.tubo([tuple(c + nn * 0.03 - tg * 0.06), tuple(c + nn * 0.03 - tg * 0.1 + V((0, 0, 0.04)))], [0.02, 0.016])
    # cuello largo que sale del pecho, con anillos de pliegues, y bulbo de la cabeza
    f.tubo([(0, 0.16, 1.32), tuple(P_("cuello1")), tuple(P_("cuello2")), tuple(P_("head") + V((0, 0.04, 0)))], [0.18, 0.13, 0.11, 0.13])
    for t in range(7):
        q = P_("cuello1").lerp(P_("cuello2"), t / 6) if t < 4 else P_("cuello2").lerp(P_("head"), (t - 3) / 4)
        f.toro(tuple(q), 0.115, 0.022, rot=(V(H["cuello2"][1]) - V(H["cuello1"][1])).to_track_quat("Z", "Y").to_euler() if t < 4 else (P_("head") - P_("cuello2")).to_track_quat("Z", "Y").to_euler())
    f.esf(tuple(P_("head") + V((0, 0.03, 0.03))), (0.22, 0.17, 0.22)); f.esf(tuple(P_("head") + V((0, -0.06, 0.1))), (0.16, 0.14, 0.13))
    TOR = ["hips", "spine", "chest", "cuello1", "cuello2", "head"]
    for fa, n in BR: L.blando("brazo" + n, fa, piel, r_auto(["chest", "sh" + n, "el" + n, "wr" + n], sig=0.06), tris=2600, voxel=0.0085, suav=5, pliegue=L.pliegues(0.004, 16, 7), mat="mojada")
    for fl, n in PI: L.blando("pierna" + n, fl, piel, r_auto(["hips", "th" + n, "kn" + n, "an" + n], sig=0.06), tris=1400, voxel=0.0085, suav=5, pliegue=L.pliegues(0.004, 16, 7), mat="mojada")
    L.blando("cuerpo", f, piel, r_auto(TOR, sig=0.1), tris=8000, voxel=0.0085, suav=5, pliegue=L.pliegues(0.004, 16, 7), mat="mojada")

# la tapa de alcantarilla: plano frontal de la cabeza mirando abajo y adelante
CT = P_("head") + V((0, 0.17, 0.0)); NT = V((0, 0.8, -0.6)).normalized(); QT = NT.to_track_quat("Z", "Y"); RT = QT.to_euler(); MT = QT.to_matrix()
W = lambda x, y, z=0.0: CT + MT @ V((x, y, z))
def cara():
    # carne que se hincha alrededor del marco, con los pernos que la clavan
    L.blando("labio", F(16).toro(tuple(W(0, 0, -0.01)), 0.17, 0.035, rot=RT), piel, L.r_fijo("head"), tris=900, voxel=0.005, suav=3, pliegue=L.pliegues(0.002, 40, 15), mat="mojada")
    tor(0.168, 0.012, tuple(W(0, 0, 0.012)), fierro, "head", rot=RT, mat="chapa", n=32, m=6)          # marco de fierro
    for k in range(6):
        a = k * math.pi / 3 + 0.3; sph(tuple(W(math.cos(a) * 0.19, math.sin(a) * 0.19, 0.0)), (0.017,) * 3, fierro, "head", seg=8, mat="chapa")
        tube([tuple(W(math.cos(a) * 0.19, math.sin(a) * 0.19, 0.0)), tuple(W(math.cos(a) * 0.23, math.sin(a) * 0.23, -0.03))], 0.006, "#5a3a24", "head", mat="chapa")   # alambre que la cose
    # boca redonda detrás de la tapa: dos anillos de dientes humanos hacia adentro
    pieza(F(24).esf(tuple(W(0, 0, -0.03)), (0.15, 0.15, 0.04), rot=RT), boca, "head", "piel", liso=True)
    for anillo, (r, z, ln, nd) in enumerate(((0.145, -0.005, 0.045, 22), (0.105, -0.025, 0.035, 16))):
        for k in range(nd):
            a = k * 2 * math.pi / nd + anillo * 0.15; b = W(math.cos(a) * r, math.sin(a) * r, z); c = W(math.cos(a) * (r - ln), math.sin(a) * (r - ln), z - 0.012)
            pieza(F(6).cil(b, c, 0.0075, 0.003), "#cbbd96" if (k + anillo) % 4 else "#7a6a4a", "head", "plastico", liso=True)
    # ojos lechosos en la carne, alrededor del marco
    for k, a in enumerate((2.1, 2.6, 0.9, 0.45, 3.4, -0.2)):
        r = 0.205 + 0.02 * (k % 2); c = W(math.cos(a) * r, math.sin(a) * r, -0.002); rr = 0.022 - 0.004 * (k % 3)
        c = c - NT * rr * 0.45
        pieza(F(12).esf(tuple(c), (rr,) * 3), lambda p, n_: mezcla("#d9d6c6", "#a8a594", 0.5 + 0.5 * nz(p * 200)), "head", "vidrio", liso=True, prio=1.5)
        pieza(F(10).esf(tuple(c + NT * rr * 0.78), (rr * 0.45,) * 3), "#8c8d80", "head", "vidrio", liso=True, prio=1.6)
        L.blando("parpado%d" % k, F(12).toro(tuple(c + NT * rr * 0.35), rr * 1.05, rr * 0.38, rot=RT), piel, L.r_fijo("head"), tris=160, voxel=0.003, suav=2, mat="mojada")
    # la tapa (hueso propio con bisagra arriba): relieve de anillos, rayos y agujeros
    tq = "tapa"
    def tapa_col(p, n):
        c = fierro(p, n); return mezcla(c, "#1a1816", 0.4 * ss(0.4, 0.9, nz(p * 9)))
    L.rigido("tapa", F(32).torno([(0.0, 0.0), (0.15, 0.0), (0.155, 0.006), (0.15, 0.026), (0.0, 0.03)], c=tuple(W(0, 0, 0.012)), n=32, rot=RT), tapa_col, L.r_fijo(tq), tris=260, mat="chapa")
    for r in (0.13, 0.085, 0.04): tor(r, 0.006, tuple(W(0, 0, 0.043)), tapa_col, tq, rot=RT, mat="chapa", n=28 if r > 0.05 else 16, m=4)
    for k in range(12):
        a = k * math.pi / 6
        box(tuple(W(math.cos(a) * 0.1, math.sin(a) * 0.1, 0.043)), (0.06, 0.008, 0.008), tapa_col, tq, rot=tuple((MT @ Matrix.Rotation(a, 3, "Z")).to_euler()), bev=0.002, mat="chapa")
    for k in range(8):
        a = k * math.pi / 4 + 0.39; pieza(F(8).cil(W(math.cos(a) * 0.062, math.sin(a) * 0.062, 0.044), W(math.cos(a) * 0.062, math.sin(a) * 0.062, 0.05), 0.009), "#0a0908", tq, "chapa", liso=True)
    for sg in (1, -1): box(tuple(W(sg * 0.07, 0.155, 0.02)), (0.04, 0.03, 0.025), fierro, tq, rot=RT, bev=0.004, mat="chapa")   # bisagras arriba
    cy2(0.012, 0.22, tuple(W(0, 0.165, 0.02)), fierro, "head", rot=tuple((MT @ Matrix.Rotation(R90, 3, "Y")).to_euler()), bev=0.003, mat="chapa")

def bomba():
    # bomba centrífuga incrustada en la joroba: voluta, motor con aletas, cañerías que entran a la carne, volante de válvula
    c = V((0, -0.24, 1.42)); rv = Euler((0, R90, 0)); Mv = rv.to_matrix()
    L.rigido("voluta", F(28).toro(tuple(c), 0.13, 0.07, rot=rv, esc=(1, 1, 0.9)), bomba_pint, L.r_fijo("chest"), tris=500, mat="pintura")
    cy2(0.11, 0.1, tuple(c), bomba_pint, "chest", rot=tuple(rv), bev=0.01, mat="pintura")
    mo = c + V((0.17, 0, 0)); L.rigido("motor", F(24).cil(mo, mo + V((0.2, 0, 0)), 0.09, 0.09), bomba_pint, L.r_fijo("chest"), tris=200, mat="pintura")
    for k in range(14):
        a = k * 2 * math.pi / 14; box(tuple(mo + V((0.1, math.cos(a) * 0.095, math.sin(a) * 0.095))), (0.17, 0.006, 0.02), bomba_pint, "chest", rot=(a, 0, 0), bev=0.002, mat="pintura")
    cy2(0.095, 0.02, tuple(mo + V((0.21, 0, 0))), "#2c3a48", "chest", rot=(0, R90, 0), bev=0.004, mat="pintura")
    for k in range(8):
        a = k * math.pi / 4; sph(tuple(c + V((-0.055, math.cos(a) * 0.1, math.sin(a) * 0.1))), (0.011,) * 3, fierro, "chest", seg=6, mat="chapa")
    # salida: cañería que sube, da la vuelta y se mete por la nuca hacia el cuello
    tube([tuple(c + V((0, 0.0, 0.19))), (0, -0.22, 1.7), (0, -0.05, 1.74), (0, 0.18, 1.6), (0, 0.32, 1.42)], 0.045, fierro, "chest", mat="chapa", n=3)
    for q in ((0, -0.22, 1.7), (0, 0.18, 1.6)): cy2(0.065, 0.025, q, fierro, "chest", rot=(R90 * 0.5, 0, 0), bev=0.004, mat="chapa")
    vw = V((0.0, -0.1, 1.76)); tor(0.07, 0.008, tuple(vw), "#7a2a1e", "chest", rot=(0, 0, 0), mat="pintura", n=20, m=5)   # volante rojo de la válvula
    for k in range(5):
        a = k * 2 * math.pi / 5; tube([tuple(vw), tuple(vw + V((math.cos(a) * 0.07, math.sin(a) * 0.07, 0)))], 0.006, "#7a2a1e", "chest", mat="pintura")
    cy2(0.012, 0.06, tuple(vw - V((0, 0, 0.03))), fierro, "chest", bev=0.002, mat="chapa")
    # entrada: dos tubos que bajan y se hunden en el costado, con bridas medio tragadas
    for s in (1, -1):
        tube([tuple(c + V((s * 0.06, -0.12, -0.05))), tuple(V((s * 0.18, -0.42, 1.2))), tuple(V((s * 0.3, -0.36, 1.0)))], 0.035, fierro, "spine", mat="chapa", n=3)
        cy2(0.05, 0.02, tuple(V((s * 0.18, -0.42, 1.2))), fierro, "spine", rot=(R90 * 0.7, 0, 0), bev=0.004, mat="chapa")
    # percebes sobre la joroba y los hombros
    for k in range(40):
        a = random.uniform(0, 2 * math.pi); r = random.uniform(0.18, 0.36); p = V((math.cos(a) * r, -0.12 + math.sin(a) * r * 0.5, 1.44 - 0.2 * (r - 0.18)))
        if abs(p.x) < 0.1 and p.y < -0.1: continue
        s_ = random.uniform(0.008, 0.016); pieza(F(6).torno([(s_, 0), (s_ * 0.6, s_ * 1.4), (s_ * 0.3, s_ * 1.5), (0, s_ * 1.2)], c=tuple(p), n=6), "#b8b09a", "chest", "plastico", liso=True)

def colgajos():
    # algas y pelo mojado: mechones que cuelgan de brazos, cuello, joroba y panza
    def mechon(a, ln, col, bn, r=0.006, curva=0.03):
        a = V(a); m = "alga" if col != PELO else "pelo"
        for j in range(random.randint(3, 5)):   # cada mechón es un manojo de hebras onduladas que se afinan
            o = V((random.uniform(-1, 1), random.uniform(-1, 1), 0)) * 0.012; l = ln * random.uniform(0.6, 1.0); ph = random.uniform(0, 6)
            pts = [tuple(a + o + V((curva * (k / 5) + 0.012 * math.sin(ph + k * 1.4), 0.5 * curva * (k / 5) + 0.01 * math.cos(ph + k * 1.1), -l * (k / 5)))) for k in range(6)]
            tube(pts[:4], r * random.uniform(0.7, 1.1), col, bn, mat=m, n=2, lados=4); tube(pts[3:], r * 0.6, col, bn, mat=m, n=2, lados=3)
    for s, n in ((1, "R"), (-1, "L")):
        sh, el, wr = P_("sh" + n), P_("el" + n), P_("wr" + n)
        for k in range(9):
            t = random.random(); p = sh.lerp(el, t) + V((s * 0.11, -0.05, -0.05)) if k < 6 else el.lerp(wr, t * 0.6) + V((s * 0.08, -0.04, 0))
            mechon(p, random.uniform(0.18, 0.45), ALGA if k % 3 else ALGA2, "sh" + n if k < 6 else "el" + n, r=random.uniform(0.005, 0.009))
        for k in range(10):   # pelo largo desde los hombros
            p = sh + V((random.uniform(-0.1, 0.1), random.uniform(-0.12, 0.05), 0.08))
            mechon(p, random.uniform(0.3, 0.6), PELO, "chest", r=0.006, curva=s * 0.04)
    for k in range(14):   # bajo el cuello: pelo y algas como barba
        t = random.random(); p = P_("cuello1").lerp(P_("head"), t) + V((random.uniform(-0.08, 0.08), 0, -0.1))
        mechon(p, random.uniform(0.2, 0.5), PELO if k % 2 else ALGA, "cuello2" if t > 0.4 else "cuello1", r=0.006)
    for k in range(18):   # panza
        a = random.uniform(-1.6, 1.6); p = V((math.sin(a) * 0.36, math.cos(a) * 0.36 - 0.02, 0.48))
        mechon(p, random.uniform(0.12, 0.3), ALGA if k % 2 else ALGA2, "hips", r=0.007)

if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    L.PARTES.clear(); L.HUESOS.clear(); L.HUESOS.update(H); L.ORDEN[:] = list(H); L.HUESOS_BASE = dict(H)
    e.cuelgan = []; e.voc, e.nivel = "ahogado", 4; e.P = np.zeros((3, 3)); e.T = np.array([[0, 1, 2]])
    L.TEXTURA = TEX; L.LADOS = {"color": TEX, "relieve": TEX, "material": TEX // 2}; L.SEM, L.LADO = (3.0, 1.0, 7.0), 0.0
    cuerpo(); cara(); bomba(); colgajos()
    L.terminar(os.path.join(OUT, "ahogado.glb"), extras={"cuelgan": [], "jefe": "ahogado"}, mugre=0.3)
    print("## ahogado", sum(len(p.bm.faces) for p in L.PARTES), "caras")
