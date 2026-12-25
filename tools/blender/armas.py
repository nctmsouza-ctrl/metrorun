# Metrorunners · tools/blender/armas.py — piezas rígidas pintadas por vértice, con el taller de personaje_lib.py. Las usan los muebles de la base,
# el botín, la torre y los íconos. Las armas del juego no salen de aquí: están en tools/blender/armas_nuevas/, una por archivo.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # antes que mathutils: la trae
from mathutils import Vector, Euler, noise
from personaje_lib import F, duro, mezcla, r_fijo

PI = math.pi
RY = lambda a: Euler((0, a, 0))
RX = lambda a: Euler((a, 0, 0))
AC, AC2, AC3, GOMA, LAT = "#4c5157", "#6d737a", "#363a3f", "#1e2023", "#b08a3c"


def oxido(a, k=0.5):
    f = lambda p, n: mezcla(a, "#6e4630", k * max(0.0, noise.noise(p * 30) + 0.15))
    f.mat = "metal"; return f


def material(k):
    """material de cada pieza según su color: acero pavonado, metal claro, madera, goma o polímero (decide el acabado de la textura)"""
    if isinstance(k, tuple): return getattr(k[1], "mat", "polimero")
    if k in (AC, AC2, AC3): return "pavon"
    if k in ("#8b9197", "#5f656b", LAT): return "metal"
    if k == GOMA: return "goma"
    if k in ("#e4e6df", "#5d7f8a"): return "plastico"
    if k in ("#8a5a3c", "#a3552f"): return "cuero"
    return "polimero"


class Arma(dict):
    """un F por color/material; al final cada uno es una pieza rígida"""
    def __missing__(s, k): s[k] = F(16); return s[k]

    def cierra(s):
        for i, (k, f) in enumerate(s.items()): duro("p%d" % i, f, k[1] if isinstance(k, tuple) else k, r_fijo("arma"), mat=material(k))
