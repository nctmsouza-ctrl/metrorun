# LA HORA PUNTA, lo duro: aureola de pasamanos, hojas de puerta, marco, las tres luces, los pasamanos de los costados y la escalera de la espalda. Los huesos de la jefa también se definen aquí.
# La carne (cuerpo, cara, pelo y brazos) se esculpe en horapunta-carne/ y ese taller une las dos cosas en t_p_horapunta.glb: ver horapunta-carne/LEEME.md
import json, os
from multitud import *
from gente import SALE
import caras as CA
HU = {"base": (None, (0, -0.8, 0.9)), "tr0": ("base", (0, -1.4, 2.4)), "tr1": ("tr0", (0, -1.5, 4.4)), "tr2": ("tr1", (0, -1.2, 6.4)), "tr3": ("tr2", (0, -0.6, 8.3)), "cr1": ("tr3", (0, 0.1, 9.3)), "cr2": ("cr1", (0, 0.75, 10.35)),
      "cab": ("tr1", (0, 0.2, 6.5)), "hal": ("cr1", (0, 0.1, 11.0))}
PU = {"cr2": (0, 1.5, 12.3), "cab": (0, 1.5, 6.5), "hal": (0, 0.1, 13.6)}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("tr2", (s * 1.9, -0.5, 7.7)); HU["el" + n] = ("sh" + n, (s * 4.0, 0.2, 5.6)); HU["wr" + n] = ("el" + n, (s * 4.1, 2.2, 3.4)); HU["de" + n] = ("wr" + n, (s * 4.0, 2.9, 2.2)); PU["de" + n] = (s * 3.9, 3.6, 0.8)
    HU["pu" + n] = ("cab", (s * 1.14, 0.42, 6.75)); PU["pu" + n] = (0, 0.42, 6.75)   # las hojas del pecho, con la bisagra afuera
    HU["pe" + n] = ("cr2", (s * 0.95, 0.95, 10.9)); HU["pa" + n] = ("pe" + n, (s * 1.5, 1.2, 8.7)); HU["pi" + n] = ("pa" + n, (s * 1.75, 1.0, 6.6)); PU["pi" + n] = (s * 1.9, 1.2, 4.3)   # el pelo, en tres tramos por lado
L.MATS.update({"cara": (0.44, 0.225), "pintura": (0.5, 0.225), "plastico": (0.36, 0.225), "goma": (0.6, 0.225)})   # 0,225: cera, pintura y fierro lisos, sin el grano de piel de jefes-piel.js
CARA_M = Matrix.Translation(V(HU["cr2"][1])) @ Euler((R_(-17), R_(5), R_(4))).to_matrix().to_4x4() @ Matrix.Scale(11.0, 4); J_CAB = V([float(x) for x in D_["j_m"][D_["nombres"].index("head")]])
HU["man"] = ("cr2", tuple(CARA_M @ ((V([float(x) for x in CA.GOZNE]) - J_CAB) * ESC))); PU["man"] = (0, 2.4, 9.9)
LUZ = ((-0.6, 6.25, 0.3), (0.6, 6.25, 0.3), (0.0, 7.25, 0.34))   # las tres luces, cada una con su hueso: al romperse, el juego la achica y queda el hoyo
for k, (x, z, r) in enumerate(LUZ): HU["lu%d" % k] = ("cab", (x, -0.12, z)); PU["lu%d" % k] = (x, 0.1, z)
for k in range(6): a = R_(30 + 60 * k); HU["fa%d" % k] = ("base", (math.sin(a) * 2.0, -0.8 + math.cos(a) * 2.2, 0.8)); PU["fa%d" % k] = (math.sin(a) * 4.2, -0.8 + math.cos(a) * 4.4, 0.3)
# grupos de gente que se mueven por su cuenta: hueso del tronco, altura, hacia dónde miran (grados, 0 = adelante)
GR = [("tr0", 2.4, 40), ("tr0", 2.6, -50), ("tr1", 4.0, 85), ("tr1", 4.2, -90), ("tr1", 4.6, 150), ("tr2", 6.4, 125), ("tr2", 6.6, -125), ("tr0", 2.2, 95), ("tr0", 2.4, -100), ("tr1", 4.4, -150)]
TRIS = 1.0; TEX = 1024; MUGRE = 0.12
EJE = [(0.6, 0, 3.1, 2.9), (1.6, -0.8, 2.65, 2.1), (3.0, -1.35, 2.15, 1.6), (4.6, -1.45, 1.9, 1.42), (6.2, -1.25, 2.0, 1.42), (7.5, -0.9, 2.2, 1.3), (8.4, -0.45, 1.6, 1.05), (9.2, 0.05, 0.95, 0.8), (10.1, 0.55, 0.72, 0.66)]   # altura, y, medio ancho, medio fondo
def en_eje(z):
    for a, b in zip(EJE, EJE[1:]):
        if z <= b[0]: t = max(0, (z - a[0]) / (b[0] - a[0])); return [a[i] + (b[i] - a[i]) * t for i in range(1, 4)]
    return list(EJE[-1][1:])
def en_borde(z, g, q=1.0): y, w, d = en_eje(z); a = R_(g); return V((math.sin(a) * w * q, y + math.cos(a) * d * q, z)), V((math.sin(a) / w, math.cos(a) / d, 0)).normalized()
for k, (pa, z, g) in enumerate(GR): p, n = en_borde(z, g, 0.8); HU["g%d" % k] = (pa, tuple(p)); PU["g%d" % k] = tuple(p + n * 1.3 + V((0, 0, 0.3)))
TRONCO = ["base", "tr0", "tr1", "tr2", "tr3", "cr1", "cr2"]
GIRA = Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0)))   # de los ejes de Blender a los del juego


def halo():
    """aureola de pasamanos: dos aros, rayos de largo disparejo y manillas colgando, como una Virgen hecha con el carro"""
    c = P_("hal"); giro = Euler((R90 - R_(8), 0, 0)).to_matrix(); en = lambda a, r, y=0.0: c + giro @ V((math.sin(a) * r, math.cos(a) * r, -y)); oro = lambda p, n: mezcla(pasamano(p, n), "#b59a5a", 0.45 * ss(-0.1, 0.3, nz(p * 3)))
    for R, r in ((1.95, 0.045), (2.35, 0.07), (2.22, 0.022)): tubo([en(k / 72 * 6.2832, R) for k in range(73)], r, oro, "hal", mat="plastico", n=1, lados=10 if r > 0.03 else 6)
    for k in range(52):
        a = (k + 0.5) / 52 * 6.2832
        if abs(a - math.pi) < 0.75: continue   # abajo van los hombros
        if k % 2: tubo([en(a, 2.35), en(a, 2.62 + 0.05 * (k % 3))], 0.014, oro, "hal", mat="plastico", n=1, lados=5); continue
        lar = (3.12, 2.72)[k // 2 % 2] + random.uniform(-0.10, 0.10); tubo([en(a, 1.95), en(a, 2.4), en(a + random.uniform(-0.02, 0.02), lar)], 0.028, oro, "hal", mat="plastico", n=2, lados=8)
        aro(0.062, 0.02, tuple(en(a, 2.35)), "#6d6a62", "hal", rot=(R90 - R_(8), 0, 0), mat="plastico", n=12, m=5)
        if k // 2 % 2: p = en(a, lar); tubo([p, p + V((0, 0.02, -0.2))], 0.022, "#1b1a1b", "hal", mat="goma", n=1, lados=6); aro(0.1, 0.022, tuple(p + V((0, 0.02, -0.3))), "#26221f", "hal", rot=(R90, 0, 0.3 * k), mat="goma", n=16, m=6)


def hojas():
    """las puertas del pecho: pintura crema saltada, ventana con luz sucia detrás, goma negra al medio"""
    def vid(p, n):   # vidrio empañado: luz al centro, mugre en los cantos y chorreos que bajan
        x = abs(abs(p.x) - 0.6) / 0.36; z = abs(p.z - 7.15) / 0.93; bo = ss(0.45, 1.0, max(x, z) + 0.12 * nz(p * 4)); ch = ss(0.05, 0.4, nz(V((p.x * 13, 3.0, p.z * 0.8)))); c = mezcla("#c08a42", "#7a4a1e", ss(-0.4, 0.5, nz(p * 1.4) + 0.4 * (7.15 - p.z)))
        return mezcla(mezcla(c, "#3a2210", 0.65 * ch), "#120a07", 0.92 * bo)
    for s, n in ((-1, "L"), (1, "R")):
        b = "pu" + n; x0 = s * 0.6; q = dict(sem=7 + s, r=0.04); y = 0.42
        placa((x0, y, 5.72), (1.08, 0.16, 1.05), "#b7ac90", b, tris=110, canal=0.26, **q); placa((x0, y, 8.2), (1.08, 0.16, 0.3), "#b7ac90", b, tris=70, **q)
        for e_ in (-1, 1): placa((x0 + e_ * 0.44, y, 7.15), (0.2, 0.16, 1.9), "#b7ac90", b, tris=80, **q)
        pieza(F(1).caja((x0, y - 0.02, 7.15), (0.72, 0.04, 1.86)) if hasattr(F, "caja") else F(6).esf((x0, y - 0.02, 7.15), (0.4, 0.03, 0.98)), vid, b, "luz"); tubo([(s * 0.03, y, 5.2), (s * 0.03, y, 8.34)], 0.045, "#121112", b, mat="goma", n=1, lados=6); tubo([(s * 0.22, y + 0.1, 5.9), (s * 0.22, y + 0.22, 6.1), (s * 0.22, y + 0.22, 7.0), (s * 0.22, y + 0.1, 7.2)], 0.035, pasamano, b, mat="plastico", n=2, lados=6)


CARNE = [(0, -0.8, 3.35, 3.2), (0.5, -0.8, 3.0, 2.8), (1.6, -1.0, 2.45, 2.25), (3.0, -1.25, 2.0, 1.75), (4.4, -1.3, 1.72, 1.42), (5.6, -1.1, 1.72, 1.30), (6.6, -0.9, 1.80, 1.20), (7.4, -0.62, 1.66, 1.0), (8.2, -0.5, 1.2, 0.75)]   # la campana de horapunta-carne/HP.py: altura, y, medio ancho, medio fondo
def piel(z, g, sale=0.45):
    """punto a cierta distancia del cuerpo esculpido"""
    for a, b in zip(CARNE, CARNE[1:]):
        if z <= b[0]: t = max(0, (z - a[0]) / (b[0] - a[0])); break
    else: a, b, t = CARNE[-2], CARNE[-1], 1
    y, w, d = [a[i] + (b[i] - a[i]) * t for i in (1, 2, 3)]; a = R_(g); return V((math.sin(a) * w, y + math.cos(a) * d, z)) + V((math.sin(a) / w, math.cos(a) / d, 0)).normalized() * sale


def vivos():
    """los que todavía se mueven: asoman medio cuerpo entre los esculpidos y bracean (los dibuja pesadillas-gente.js)"""
    r = random.Random(4); T = []; hu = [k for k in HU if k[0] == "g" or k[:2] == "fa"]; GIRA = Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0)))
    for k in range(18):
        z, g = (0.75 + 0.3 * (k % 2), k * 360 / 14 + 12) if k < 14 else (2.5 + 0.9 * (k - 14), (75, 205, 285, 150)[k - 14])
        p = piel(z, g + r.uniform(-6, 6), 0.02); n = (piel(z, g, 1) - piel(z, g, 0)).normalized(); d = (n * r.uniform(0.7, 1.1) + V((r.uniform(-0.3, 0.3), r.uniform(-0.3, 0.3), r.uniform(0.5, 1.1)))).normalized(); x, y, w = ejes(d, V((0, 0, -1)) if k % 3 else n)
        G = Matrix((x, y, w)).transposed(); q = (GIRA @ G @ GIRA.transposed()).to_quaternion(); b = sorted(hu, key=lambda h: (V(PU[h]) - p).length)[0]; o = p - d * 0.25
        T.append([r.randrange(len(SALE)), b, 0.6, HU[b][0]] + [round(v, 3) for v in (o.x, o.z, -o.y, q.x, q.y, q.z, q.w, 1.5, n.x, n.z, -n.y)] + [1])
    s_ = "/* generado por tools/blender/pesadillas/horapunta.py: no editar. Los que bracean sobre La Hora Punta: cuál, hueso, peso, otro hueso, lugar, giro, tamaño, hacia dónde da y si es pálida. */\n\"use strict\";\nconst HORA_GENTE=" + json.dumps(T, separators=(",", ":")).replace("],[", "],\n[") + ";\n"
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "js", "juego", "pesadillas-horapunta-gente.js"), "w", encoding="utf8", newline="\n").write(s_)


def arma():
    random.seed(12); rt = r_auto(["base", "tr0", "tr1", "tr2", "tr3", "cr1"], 0.55); halo(); hojas(); vivos()
    # el corazón: tres luces de cabina en un marco de fierro
    for s in (-1, 1): placa((s * 1.17, 0.16, 6.75), (0.16, 0.42, 3.2), "#8b949a", "cab", sem=3, tris=130, r=0.04)
    for z in (5.1, 8.4): placa((0, 0.16, z), (2.4, 0.42, 0.16), "#8b949a", "cab", sem=4, tris=130, r=0.04)
    box((0, -0.72, 6.75), (2.3, 0.10, 3.3), "#0b0a0b", "cab", mat="goma", seg=1, bev=0.04)
    for k_, (x, z, r) in enumerate(LUZ):
        pieza(F().torno([(0.0, -0.12), (r * 0.7, -0.08), (r, 0.1), (r * 1.2, 0.24), (r * 1.32, 0.24), (r * 1.15, 0.0), (r * 0.6, -0.18), (0, -0.2)], c=(x, -0.2, z), n=28, rot=Euler((-R90, 0, 0))), pasamano, "cab", "plastico", liso=True); pieza(F(18).esf((x, -0.1, z), (r * 0.86, 0.15, r * 0.86)), "#f0d6a0", "lu%d" % k_, "luz", liso=True, prio=2)
        aro(r * 1.27, 0.03, (x, 0.05, z), "#5d666b", "cab", rot=(R90, 0, 0), mat="plastico", n=26, m=6)
        for j in range(3): tubo([(x + (j - 1) * 0.16, -0.35, z - 0.35), (x + (j - 1) * 0.3, -0.5, z - 0.8), (x * 0.5 + (j - 1) * 0.2, -0.55, z - 1.1)], 0.03, "#141213", "cab", mat="goma", n=2, lados=6)
    # pasamanos de los costados, de donde se afirma la gente, y la escalera de fierros de la espalda, por donde se le trepa
    for z, g0, g1 in ((3.6, 58, 150), (5.5, 74, 156), (7.0, 88, 158)):
        for s in (-1, 1): P = [piel(z + 0.10 * math.sin(k * 1.3), s * (g0 + (g1 - g0) * k / 6), 0.42) for k in range(7)]; tubo([piel(z, s * (g0 - 5), -0.1)] + P + [piel(z, s * (g1 + 5), -0.1)], 0.05, pasamano, "tr1", mat="plastico", n=3, lados=9, regla=rt)
    H_ = (1.0, 2.2, 3.4, 4.6, 5.8, 7.0, 7.7)
    for s in (-1, 1):
        tubo([piel(z, 180 + s * 12, 0.62) for z in H_], 0.055, pasamano, "tr1", mat="plastico", n=3, lados=9, regla=rt)
        for z in H_[::2]: tubo([piel(z, 180 + s * 12, 0.62), piel(z, 180 + s * 11, -0.1)], 0.04, fierro, "tr1", mat="plastico", n=1, lados=7, regla=rt)
    for k in range(12): z = 1.2 + k * 0.57; tubo([piel(z, 168, 0.62), piel(z + 0.04 * (-1) ** k, 192, 0.62)], 0.04, pasamano if k % 4 else fierro, "tr1", mat="plastico", n=1, lados=7, regla=rt)
