# EL ARIETE — alguien a quien la multitud aplastó contra las puertas cerradas del metro, hasta que la puerta se abrió con él. Creció alrededor del golpe:
# joroba y hombros de toro, cuernos de carnero con pasamanos adentro, y la frente convertida en dos hojas de puerta, de hueso, que se abren y dejan ver su cara, dormida.
# Aquí se hace solo lo duro (vástagos y aros del tope, la hoja de puerta, los pasamanos: t_ariete); el cuerpo, los cuernos, las hojas de la frente y el abrigo están en ariete-carne (t_ariete_carne), con los mismos huesos.
# Usa el esqueleto de los personajes (hombros +0,17 y caderas +0,085; en el juego se agranda 3,7 veces), más huesos propios: hojas, cabeza, sacos, tope, vástagos, melena y faldón.
# blender -b -P tools/blender/jefes/ariete.py -- [foto.png]   y después: node tools/blender/jefes/limpiar.js modelos/trajes/t_ariete.glb && npm run trajes t_ariete     (TEX=256: prueba rápida)
import sys, os
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, "..", "pesadillas"))
import comun, caras as CA
from vestir import *
from piezas import _lim
L.MATS.update({"hueso": (0.48, 0.225), "ambar": (0.14, 0.225), "pintura": (0.5, 0.225), "goma": (0.6, 0.225), "pelo": (0.6, 0.0)}); L.BRILLO["ambar"] = 0.2   # 0,225: le dice a jefes-piel.js que es duro y liso, no piel
SH, LG, HX, LX = 0.17, 0.085, 0.3545, 0.16375
HU = {"hips": (None, (0, 0, 0.7875)), "spine": ("hips", (0, 0, 0.855)), "chest": ("spine", (0, 0, 1.0125)), "neck": ("chest", (0, 0, 1.26))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("chest", (s * HX, 0, 1.204)); HU["el" + n] = ("sh" + n, (s * HX, 0, 0.956)); HU["wr" + n] = ("el" + n, (s * HX, 0, 0.709))
    HU["th" + n] = ("hips", (s * LX, 0, 0.7875)); HU["kn" + n] = ("th" + n, (s * LX, 0, 0.4275)); HU["an" + n] = ("kn" + n, (s * LX, 0, 0.09))
PU = {"neck": (0, 0.14, 1.42), "wrL": (-HX, 0.02, 0.56), "wrR": (HX, 0, 0.6), "anL": (-LX, 0.12, 0.02), "anR": (LX, 0.12, 0.02)}
CARA = (0, 0.10, 1.365)
# lo que se mueve aparte: (padre, huesos, puntos en Blender; el último es solo la punta)
APARTE = [("neck", ["x_c0", "x_m0"], [CARA, CARA, (0, 0.2, 1.3)]), ("neck", ["ptaL"], [(-0.175, 0.2, 1.4), (-0.01, 0.27, 1.4)]), ("neck", ["ptaR"], [(0.175, 0.2, 1.4), (0.01, 0.27, 1.4)]),
          ("chest", ["tqL"], [(-0.14, -0.25, 1.13), (-0.14, -0.4, 1.13)]), ("chest", ["tqR"], [(0.14, -0.25, 1.13), (0.14, -0.4, 1.13)]),
          ("elR", ["tope"], [(HX, 0, 0.55), (HX, 0, 0.41)]), ("elR", ["vast"], [(HX, 0, 0.67), (HX, 0, 0.5)]), ("neck", ["mel0", "mel1"], [(0, 0.12, 1.24), (0, 0.17, 1.09), (0, 0.18, 0.95)])]
APARTE += [("hips", ["lona%s%d" % (n, i) for i in range(3)], [(0, y, z) for y, z in ((s * 0.17, 0.8), (s * 0.2, 0.66), (s * 0.2, 0.52), (s * 0.19, 0.38))]) for s, n in ((1, "L"), (-1, "R"))]   # L adelante, R atrás
for pa, hs, pts in APARTE:
    for h, p in zip(hs, pts): HU[h] = (pa, p); pa = h
    PU[hs[-1]] = pts[-1]
def oxido(p, n): return mezcla(tubo_metro(p, n), "#6d3a20", 0.8 * ss(0.0, 0.35, nz(p * 14 + V((5, 2, 2)))))
def larga(a, b, k=8): a, b = V(a), V(b); return [a.lerp(b, i / k) for i in range(k + 1)]


def tope():
    """fierros de vagón metidos en el brazo del tope: los vástagos con que sale el golpe y los aros que los sujetan"""
    aro(0.128, 0.013, (HX, 0, 0.555), fierro, "tope", n=28, m=6); aro(0.112, 0.012, (HX, 0, 0.695), fierro, "elR", n=28, m=6); aro(0.150, 0.011, (HX, 0, 0.775), oxido, "elR", n=28, m=6)
    for k in range(6):
        a = k * 1.0472; x, y = HX + 0.086 * math.cos(a), 0.086 * math.sin(a); tubo([(x, y, 0.48), (x, y, 0.72)], 0.019, oxido if k % 2 else fierro, "vast", n=1, lados=10)


def escudo():
    """hoja de puerta de metro que le creció en el antebrazo izquierdo: pintura crema saltada, ventana rota y goma negra en el canto. La sujetan los dedos de hueso de la carne"""
    c, R = V((-0.488, -0.01, 0.80)), (0, 0.05, 0.06)
    def pinta(p, n):
        q = p - c; b = mezcla(mezcla("#a5a18d", "#6b6757", ss(-0.2, 0.4, nz(p * 9))), "#5d2f1b", 0.9 * ss(0.16, 0.36, 0.6 * nz(p * 17 + V((3, 1, 2))) + 0.35 * nz(p * 48) + 0.3 * ss(0.13, 0.18, abs(q.y)) + 0.35 * ss(0.22, 0.32, abs(q.z))))
        if abs(q.z + 0.12) < 0.022: b = mezcla(b, "#6d2230", 0.8)
        if abs(q.y) < 0.095 and 0.0 < q.z < 0.21: b = mezcla("#14181a", "#59666a", 0.8 * ss(0.05, 0.0, abs(nz(p * 19))) + 0.25 * ss(0.0, 0.2, q.z))
        return mezcla(b, "#121112", ss(0.165, 0.172, abs(q.y)))
    placa(tuple(c), (0.035, 0.36, 0.64), "#8d8a78", "elL", rot=R, tris=700, abolla=1.3, r=0.012, sem=4, prio=1.7); p = L.PARTES[-1]; p.color = pinta


def fierros():
    """pasamanos que se le quedaron adentro cuando el tren partió: le cruzan la joroba, y las asas todavía cuelgan"""
    tubo([(0.33, -0.12, 1.30), (0.33, -0.34, 1.40), (0.17, -0.45, 1.45), (-0.06, -0.47, 1.465), (-0.24, -0.41, 1.41), (-0.34, -0.29, 1.35), (-0.33, -0.10, 1.29)], 0.0165, oxido, "chest", n=6, lados=10)
    for x, y, z, l in ((0.17, -0.45, 1.45, 0.15), (0.05, -0.465, 1.46, 0.19), (-0.11, -0.455, 1.45, 0.14)):
        tubo([(x, y, z), (x, y - 0.018, z - l * 0.6)], 0.0075, "#2a2522", "chest", mat="cuero", n=1, lados=6); aro(0.036, 0.0075, (x, y - 0.02, z - l * 0.6 - 0.036), "#b7a98a", "chest", rot=(R_(90), 0, 0.2), mat="plastico", n=16, m=6)
    for s in (1, -1): tubo([(s * 0.27, 0.08, 1.29), (s * 0.31, 0.24, 1.25), (s * 0.27, 0.275, 1.15), (s * 0.20, 0.15, 1.06)], 0.0135, oxido, "chest", n=5, lados=9)


def arma():
    tope(); escudo(); fierros()
    for p in L.PARTES: print("%-12s %5d" % (p.nombre, sum(len(q.verts) - 2 for q in p.bm.faces)))


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []; aj = comun.a_juego
    ex = {"cuerpo": {"sh": SH, "lg": LG}, "cuelgan": [{"p": pa, "h": hs, "x": [aj(p) for p in pts], "r": 0.1, "a": 0.9, "g": 0, "t": 1, "f": None, "c": 0, "v": 0} for pa, hs, pts in APARTE]}
    comun.hacer("ariete", arma, tex=1024, huesos=HU, punta=PU, foto=a[0] if a else None, sal=os.environ.get("SAL") or os.path.join(AQUI, "..", "..", "..", "modelos", "trajes", "t_ariete.glb"), extras=ex)
