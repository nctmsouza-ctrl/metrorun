# El Ariete — némesis gigante de Metrorunners (concepto). Se arma con el taller de los trajes sobre el cuerpo del ingeniero, ensanchado como bruto.
import sys, os, math
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(AQUI)))
T = os.path.join(RAIZ, "tools", "blender", "trajes"); sys.path.insert(0, T); sys.path.insert(0, os.path.dirname(T))
os.environ.setdefault("X", "")
from piezas import *
from piezas import _lim
import cuerpo as C, numpy as np
from mathutils.bvhtree import BVHTree
from formas import concha, franja, remaches, lamina, redondo, domo, tela as _tela_f
import taller
from mathutils import Vector, Matrix, Euler
OUT = os.path.join(RAIZ, "modelos", "trajes")  # después: npm run trajes ariete
TEX = int(os.environ.get("TEX", "1024"))
ACERO, OXI, NEG, GOMA, ESC, ESC2, NAR, LONA, LONA2, CUE, CROMO = "#5d636b", "#6b4630", "#1d1e21", "#18181a", "#46505a", "#2c3238", "#b0602a", "#4b4b39", "#3a3a2c", "#3a2518", "#b9bcc0"
taller.AC["ariete"] = NAR; taller.VC["ariete"] = LONA; taller.FY0["ariete"] = 0.14
CUERPO = {"t": {"hips": (1.38, 1.32), "spine": (1.58, 1.42), "chest": (1.82, 1.55), "pack": (1.82, 1.55), "coat": (1.4, 1.3), "kit": (1.38, 1.32), "neck": (1.75, 1.5), "ant": (1.82, 1.55), "arcoE": (1.82, 1.55), "head": (1.0, 1.0), "hair": (1.0, 1.0)},
          "m": {"sh": 2.05, "el": 1.95, "wr": 1.7, "th": 1.8, "kn": 1.7, "an": 1.6, "to": 1.5}}
def medidas_ariete():
    return {"f": 1.0, "sh": 0.17, "lg": 0.085, "pie": 0.08, "t": {k: list(v) for k, v in CUERPO["t"].items()}, "m": dict(CUERPO["m"])}
SIN_HUESO = ["head", "hair", "pack", "ant"]
BORRA_A = [[-0.4, -0.4, 1.29], [0.4, 0.4, 1.9],     # cabeza del ingeniero (el Ariete lleva casco propio, hundido entre los hombros)
           [-0.4, -0.5, 0.95], [0.4, -0.125, 1.75]]  # mochila y antena

def empieza_ariete(G):
    L.PARTES.clear(); M = medidas_ariete(); e.voc, e.nivel, e.M, e.A, e.V, e.T = "ariete", 4, M, NAR, LONA, G["T"]
    e.SH, e.LG, e.SX = M["sh"], M["lg"], 0.184 + M["sh"]; e.FY = 0.24; e.miembros = {}; e.cuelgan = []; e.espalda = None
    e.P = C.ensancha(G, M); e.dom = np.array(G["huesos"])[G["J"][np.arange(len(e.P)), G["W"].argmax(1)]]
    con = np.isin(G["J"], [G["huesos"].index(q) for q in SIN_HUESO]) & (G["W"] > 0); e.T = G["T"][~con.any(1)[G["T"]].all(1)]
    e.arbol = BVHTree.FromPolygons([tuple(p) for p in e.P], [tuple(int(i) for i in t) for t in e.T], all_triangles=True)
    H = dict(L.HUESOS_BASE)
    for h, (pa, p) in list(H.items()):
        s = -1 if h[-1] == "L" else 1
        if h[-1] in "LR" and h[:2] in ("sh", "el", "wr"): H[h] = (pa, (p[0] + s * e.SH, p[1], p[2]))
        elif h[-1] in "LR" and h[:2] in ("th", "kn", "an", "to"): H[h] = (pa, (p[0] + s * e.LG, p[1], p[2]))
    L.HUESOS, L.ORDEN = H, list(H)

exec(open(os.path.join(AQUI, "piezas_ariete.py"), encoding="utf-8").read())

if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True); G = C.lee(os.path.join(RAIZ, "modelos", "p_ingeniero.glb"))
    L.TEXTURA = TEX; L.LADOS = {"color": TEX, "relieve": TEX, "material": TEX // 2}; L.SEM, L.LADO = (3.0, 1.0, 7.0), 0.0
    empieza_ariete(G); e.G = G; arma()
    ex = {"cuerpo": e.M, "cuelgan": e.cuelgan, "nivel": 4, "color": "c_ariete", "sinHueso": SIN_HUESO, "fijo": 1}  # fijo: trajes.js no le pasa piezas del pecho al hombro
    L.terminar(os.path.join(OUT, "t_ingeniero_ariete.glb"), extras=ex, mugre=0.25)
    print("## ariete", sum(len(p.bm.faces) for p in L.PARTES), "caras")
    if not os.path.exists(os.path.join(OUT, "c_ariete.webp")) or os.environ.get("PINTA"):
        C.TINTE3["ingeniero"] = "#3e4131"; C.pinta(G, "ingeniero", 3, os.path.join(OUT, "c_ariete.webp"))
