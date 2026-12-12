# Cyber-Vet · tools/blender/armas.py — las doce armas, modeladas por script con el taller de personaje_lib.py.
# Uso (desde la raíz del repo; carpetas con ruta completa):
#   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P tools/blender/armas.py -- <arma|todas> <carpeta .glb> [carpeta de íconos: img/objetos]
#   luego: npm run modelos
# Cada arma sale en modelos/a_<id>.glb. Medidas reales en metros, las mismas del juego (js/juego/personajes-armas.js):
# empuñadura (mano derecha) en el origen, cañón hacia +Y (en el juego: -z), arriba +Z. La punta del cañón queda en INFO.boca.
# Nombres genéricos, sin marcas. El color va por vértice con oclusión y cantos gastados.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector, Euler, noise
import personaje_lib as L
from personaje_lib import F, duro, mezcla, r_fijo

PI = math.pi
RY = lambda a: Euler((0, a, 0))
RX = lambda a: Euler((a, 0, 0))
AC, AC2, AC3, MAD, MAD2, GOMA, LAT = "#4c5157", "#6d737a", "#363a3f", "#80593a", "#67462d", "#1e2023", "#b08a3c"


def veta(a, b=None):
    b = b or mezcla(a, "#000000", 0.3)
    f = lambda p, n: mezcla(a, b, 0.5 + 0.5 * noise.noise(Vector((p.x * 60, p.y * 5, p.z * 45))))
    f.mat = "madera"; return f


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


def puno(A, col, y0=0.0, largo=0.098, rake=0.03, tam=(0.03, 0.046)):
    A[col].loft([(0, y0 + 0.006, 0.014), (0, y0 - rake * 0.45, -largo * 0.5), (0, y0 - rake, -largo)], [tam, (tam[0] * 1.05, tam[1]), (tam[0] * 1.08, tam[1] * 1.06)], 0.011, arriba=(0, 1, 0))
    for k in range(4): A[GOMA].caja((0, y0 - rake * (0.25 + k * 0.17), -largo * (0.25 + k * 0.17)), (tam[0] * 1.1, tam[1] * 0.7, 0.006), 0.002, RX(0.3))


def gatillo(A, y=0.045, z=0.016):
    A[AC3].toro((0, y, z), 0.021, 0.0035, RY(PI / 2), (1, 1.25, 1), n=12, m=4)
    A[AC3].loft([(0, y - 0.006, z + 0.018), (0, y, z + 0.004), (0, y + 0.007, z - 0.008)], (0.006, 0.006), 0.002, arriba=(0, 1, 0))


def mira(A, y, z, h=0.014): A[AC3].caja((0, y, z + h / 2), (0.006, 0.008, h), 0.001)


def canon(A, y0, y1, z, r=0.012, col=AC2, boca=None):
    A[col].cil((0, y0, z), (0, y1, z), r, r * 0.92)
    A[GOMA].cil((0, y1 - 0.004, z), (0, y1 + 0.0005, z), r * 0.55)       # ánima
    if boca: A[AC3].cil((0, y1 - boca, z), (0, y1 - 0.002, z), r * 1.45)


def culata(A, col, y0, y1, z0, z1, ancho=0.038, alto0=0.05, alto1=0.11, cantonera=AC3):
    pts = [(0, y0 - (y0 - y1) * t, z0 + (z1 - z0) * t ** 1.3) for t in (0, 0.25, 0.5, 0.75, 1)]
    A[col].loft(pts, [(ancho * (0.85 + 0.15 * t), alto0 + (alto1 - alto0) * t) for t in (0, 0.25, 0.5, 0.75, 1)], 0.014)
    if cantonera: A[cantonera].caja((0, y1 - 0.008, z1), (ancho * 1.04, 0.018, alto1 * 1.04), 0.006)


def cargador(A, col, y, z, largo, giro=0.15, tam=(0.024, 0.045), curva=0.0):
    pts = [(0, y + math.sin(giro) * largo * t + curva * t * t, z - math.cos(giro) * largo * t) for t in (0, 0.33, 0.66, 1)]
    A[col].loft(pts, tam, 0.006, arriba=(0, 1, 0))
    A[AC3].caja(pts[-1], (tam[0] * 1.12, tam[1] * 1.1, 0.008), 0.002, RX(-giro))


def riel(A, y0, y1, z, n=None):
    A[AC3].caja((0, (y0 + y1) / 2, z), (0.018, y1 - y0, 0.006), 0.001)
    n = n or int((y1 - y0) / 0.02)
    for i in range(n): A[AC3].caja((0, y0 + (i + 0.5) * (y1 - y0) / n, z + 0.005), (0.02, (y1 - y0) / n * 0.55, 0.005), 0.001)


def tubo(A):
    A[("t", oxido(AC2, 0.7))].cil((0, -0.16, 0), (0, 0.56, 0), 0.017)
    A[("c", oxido(AC, 0.5))].cil((0, 0.455, 0), (0, 0.55, 0), 0.026).cil((0, 0.44, 0), (0, 0.458, 0), 0.03).cil((0, 0.5, 0), (0, 0.5, 0.06), 0.02).cil((0, 0.5, 0.055), (0, 0.5, 0.07), 0.026)
    A[AC3].toro((0, 0.56, 0), 0.017, 0.005, RX(PI / 2), n=12, m=4).toro((0, -0.16, 0), 0.017, 0.005, RX(PI / 2), n=12, m=4)
    for i in range(9): A[("g", veta("#4f3524", "#2f1f14"))].toro((0, -0.12 + i * 0.021, 0), 0.0185, 0.006, RX(PI / 2 + 0.25), n=10, m=4)
    A["#8a5a3c"].caja((0, 0.3, 0.018), (0.012, 0.06, 0.004), 0.001)


def pistol(A):
    puno(A, AC3); gatillo(A)
    A[AC2].loft([(0, -0.045, 0.052), (0, 0.06, 0.052), (0, 0.15, 0.052)], (0.029, 0.034), 0.007)                     # corredera
    A[AC3].loft([(0, -0.04, 0.026), (0, 0.06, 0.026), (0, 0.135, 0.027)], [(0.028, 0.024), (0.028, 0.022), (0.026, 0.018)], 0.006)
    canon(A, 0.14, 0.16, 0.054, 0.008, AC)
    for i in range(6): A[AC3].caja((0, -0.035 + i * 0.008, 0.052), (0.031, 0.003, 0.026), 0.001)                    # estrías
    A[GOMA].caja((0.0135, 0.06, 0.06), (0.004, 0.04, 0.014), 0.001)                                                  # ventana de expulsión
    mira(A, 0.14, 0.069, 0.007); A[AC3].caja((0, -0.035, 0.072), (0.016, 0.008, 0.007), 0.001); A["#e4e6df"].esf((0, 0.14, 0.077), 0.0022)
    A[AC3].caja((0, -0.03 - 0.003, -0.1), (0.033, 0.05, 0.008), 0.002, RX(0.3)).loft([(0, -0.05, 0.05), (0, -0.058, 0.062)], (0.008, 0.012), 0.002, arriba=(0, 1, 0))


def subfusil(A):
    puno(A, AC3); gatillo(A)
    A[AC].loft([(0, -0.08, 0.055), (0, 0.08, 0.055), (0, 0.22, 0.055)], (0.042, 0.064), 0.012)
    A[AC3].loft([(0, 0.2, 0.06), (0, 0.3, 0.06)], (0.034, 0.036), 0.012)                                             # camisa del cañón
    for i in range(4): A[GOMA].caja((0, 0.215 + i * 0.022, 0.06), (0.036, 0.008, 0.014), 0.002)
    canon(A, 0.29, 0.34, 0.06, 0.011, AC3)
    cargador(A, AC2, 0.13, 0.022, 0.19, 0.12, (0.024, 0.038))
    A[AC3].caja((0, 0.2, 0.024), (0.036, 0.085, 0.04), 0.012)                                                         # guardamano
    for s in (-1, 1): A[AC2].cil((s * 0.014, -0.07, 0.06), (s * 0.014, -0.25, 0.05), 0.0055)
    A[AC3].caja((0, -0.255, 0.022), (0.036, 0.016, 0.1), 0.006)
    riel(A, -0.06, 0.16, 0.089); mira(A, 0.19, 0.086, 0.02); A[AC3].caja((0, -0.02, 0.1), (0.02, 0.012, 0.014), 0.002)
    A[AC2].cil((0.02, 0.1, 0.07), (0.036, 0.1, 0.07), 0.006)                                                          # palanca
    A[GOMA].caja((0.0205, 0.03, 0.062), (0.003, 0.05, 0.018), 0.001)


def arco(A):
    P = lambda a: (0, 0.07 - 0.17 * a * a, a * 0.46)
    for s in (-1, 1):                                                                                                 # palas
        A[("p", lambda p, n: "#3c4046" if abs(p.z) > 0.33 else "#d9682a")].loft([P(s * (0.2 + i * 0.1)) for i in range(9)], [(0.032 - i * 0.0012, 0.011) for i in range(9)], 0.004, arriba=(0, 1, 0))
        A[AC2].cil((-0.006, -0.1, s * 0.475), (0.006, -0.1, s * 0.475), 0.03).cil((-0.009, -0.1, s * 0.475), (0.009, -0.1, s * 0.475), 0.008)   # poleas
        A[AC3].caja((0, 0.058, s * 0.115), (0.036, 0.03, 0.03), 0.006)
    A[AC3].loft([P(-0.24), P(-0.12), (0, 0.045, -0.05), (0, 0.03, 0), (0, 0.045, 0.05), P(0.12), P(0.24)], [(0.022, 0.03), (0.024, 0.036), (0.028, 0.034), (0.03, 0.04), (0.028, 0.034), (0.024, 0.036), (0.022, 0.03)], 0.008, arriba=(0, 1, 0))
    for k in range(5): A[GOMA].toro((0, 0.03, -0.04 + k * 0.02), 0.021, 0.004, None, (1, 1.25, 1), n=10, m=4)       # empuñadura encintada
    A[AC2].cil((0, 0.08, 0.02), (0, 0.22, 0.02), 0.006); A[AC3].cil((0, 0.19, 0.02), (0, 0.235, 0.02), 0.011)        # estabilizador
    A[AC3].caja((0.02, 0.06, 0.06), (0.02, 0.03, 0.012), 0.003).toro((0.036, 0.085, 0.07), 0.014, 0.003, RX(PI / 2), n=10, m=4)   # mira de aro
    A["#e4e6df"].esf((0.036, 0.085, 0.07), 0.003)


def bombeo(A):
    puno(A, ("m", veta(MAD2)), rake=0.045, tam=(0.032, 0.05)); gatillo(A)
    A[AC].loft([(0, -0.05, 0.045), (0, 0.06, 0.045), (0, 0.17, 0.046)], (0.04, 0.062), 0.012)
    canon(A, 0.16, 0.68, 0.062, 0.0135); A[AC3].cil((0, 0.16, 0.032), (0, 0.58, 0.032), 0.0135).cil((0, 0.575, 0.032), (0, 0.59, 0.032), 0.0155)
    A[AC3].caja((0, 0.575, 0.047), (0.018, 0.014, 0.05), 0.003)                                                       # abrazadera
    A[("f", veta(MAD))].loft([(0, 0.275, 0.034), (0, 0.36, 0.033), (0, 0.445, 0.034)], [(0.044, 0.042), (0.048, 0.046), (0.044, 0.042)], 0.016)
    for i in range(7): A[("r", veta(MAD2))].toro((0, 0.3 + i * 0.02, 0.034), 0.0225, 0.004, RX(PI / 2), (1.05, 1, 1), n=12, m=4)
    culata(A, ("c", veta(MAD)), -0.06, -0.33, 0.03, -0.012, 0.038, 0.05, 0.118)
    A[GOMA].caja((0.0195, 0.07, 0.052), (0.003, 0.06, 0.02), 0.001); A["#e4e6df"].esf((0, 0.672, 0.078), 0.004)
    A[AC2].caja((0, 0.11, 0.008), (0.03, 0.09, 0.008), 0.002)


def clavadora(A):
    AM, AM2, RO = "#c99a2e", "#a67c1f", "#a8452f"
    puno(A, "#2f3338", tam=(0.034, 0.05)); gatillo(A)
    A[AM].loft([(0, -0.075, 0.07), (0, 0.0, 0.072), (0, 0.075, 0.07), (0, 0.11, 0.066)], [(0.066, 0.08), (0.072, 0.088), (0.07, 0.084), (0.06, 0.07)], 0.026)
    A[AC].cil((0, 0.1, 0.06), (0, 0.21, 0.06), 0.034, 0.026); canon(A, 0.2, 0.27, 0.05, 0.012, AC2)
    A[AC3].caja((0, 0.262, 0.05), (0.03, 0.01, 0.036), 0.003)                                                         # pie de seguridad
    cargador(A, AC2, 0.19, 0.03, 0.2, -0.75, (0.026, 0.04)); A[AC3].caja((0, 0.015, -0.1), (0.05, 0.09, 0.034), 0.01)  # batería
    A[RO].cil((0, -0.07, 0.085), (0, -0.19, 0.085), 0.026).esf((0, -0.19, 0.085), (0.026, 0.014, 0.026)); A[AC2].cil((0, -0.2, 0.085), (0, -0.215, 0.085), 0.008)
    for s in (-1, 1): A[AM2].caja((s * 0.036, 0.0, 0.075), (0.004, 0.1, 0.04), 0.001)
    for i in range(3): A[GOMA].caja((0, -0.02 + i * 0.03, 0.115), (0.05, 0.012, 0.004), 0.001, Euler((0, 0, 0.5)))  # franja de aviso
    A[AC3].toro((0, 0.1, 0.062), 0.035, 0.005, RX(PI / 2), n=14, m=4)


def fusil(A):
    OL, OL2 = "#5d6450", "#4b5140"
    puno(A, AC3); gatillo(A)
    A[AC].loft([(0, -0.05, 0.058), (0, 0.08, 0.058), (0, 0.21, 0.058)], (0.044, 0.07), 0.012)
    A[AC3].loft([(0, -0.03, 0.022), (0, 0.16, 0.022)], (0.04, 0.03), 0.008)
    A[OL].loft([(0, 0.2, 0.058), (0, 0.32, 0.058), (0, 0.44, 0.058)], [(0.046, 0.054), (0.048, 0.054), (0.042, 0.048)], 0.018)
    for i in range(5):
        for s in (-1, 1): A[GOMA].caja((s * 0.0235, 0.235 + i * 0.04, 0.062), (0.004, 0.022, 0.012), 0.002)
    canon(A, 0.42, 0.645, 0.062, 0.0105, AC2, boca=0.05)
    for i in range(3): A[GOMA].caja((0, 0.606 + i * 0.012, 0.062), (0.034, 0.004, 0.006), 0.001)
    A[AC3].caja((0, 0.47, 0.085), (0.012, 0.018, 0.05), 0.003); mira(A, 0.47, 0.105, 0.014)
    cargador(A, AC2, 0.13, 0.024, 0.16, 0.22, (0.026, 0.06), 0.02)
    culata(A, OL, -0.05, -0.285, 0.05, 0.03, 0.036, 0.05, 0.12)
    riel(A, -0.02, 0.2, 0.095); A[AC3].caja((0, 0.0, 0.112), (0.022, 0.05, 0.022), 0.005).caja((0, 0.0, 0.126), (0.01, 0.03, 0.01), 0.002)
    A[AC2].cil((0.022, 0.12, 0.07), (0.034, 0.12, 0.07), 0.006); A[GOMA].caja((0.0225, 0.06, 0.066), (0.003, 0.06, 0.018), 0.001)
    A[AC3].caja((0, -0.06, 0.09), (0.02, 0.03, 0.01), 0.003)


def dardosCorta(A):
    BL, VE = "#d8d6c8", "#2f8f63"
    puno(A, "#e2e0d6"); gatillo(A)
    A[BL].loft([(0, -0.045, 0.046), (0, 0.03, 0.047), (0, 0.1, 0.046)], [(0.034, 0.044), (0.035, 0.046), (0.03, 0.036)], 0.012)
    canon(A, 0.09, 0.27, 0.052, 0.011, AC2, boca=0.02)
    A["#3f9e74"].cil((0, 0.08, 0.018), (0, 0.18, 0.018), 0.013).esf((0, 0.08, 0.018), 0.013); A["#8b9197"].cil((0, 0.18, 0.018), (0, 0.192, 0.018), 0.008)
    A[AC3].caja((0, 0.13, 0.034), (0.014, 0.014, 0.02), 0.003).cil((0, -0.04, 0.052), (0, -0.064, 0.052), 0.012)
    for s in (-1, 1): A[VE].caja((s * 0.0178, 0.02, 0.048), (0.003, 0.022, 0.007), 0.001).caja((s * 0.0178, 0.02, 0.048), (0.003, 0.007, 0.022), 0.001)
    mira(A, 0.255, 0.062, 0.008); A[AC3].caja((0, -0.03, 0.071), (0.014, 0.008, 0.006), 0.001)
    A["#d9682a"].cil((0, 0.268, 0.052), (0, 0.285, 0.052), 0.004, 0.001)                                              # punta del dardo


def cerrojo(A):
    W = ("w", veta(MAD)); W2 = ("w2", veta(MAD2))
    puno(A, W2, rake=0.05, tam=(0.034, 0.05)); gatillo(A)
    A[W].loft([(0, -0.07, 0.022), (0, 0.05, 0.02), (0, 0.2, 0.022), (0, 0.36, 0.028)], [(0.044, 0.05), (0.046, 0.052), (0.042, 0.046), (0.034, 0.036)], 0.017)
    culata(A, W, -0.06, -0.335, 0.012, -0.014, 0.04, 0.052, 0.12)
    A[W2].loft([(0, -0.16, 0.035), (0, -0.25, 0.04)], (0.03, 0.03), 0.012)                                            # carrillera
    A[AC].cil((0, -0.06, 0.052), (0, 0.2, 0.052), 0.018); canon(A, 0.19, 0.76, 0.054, 0.0125, AC2)
    A[AC3].cil((0, 0.74, 0.054), (0, 0.762, 0.054), 0.0135)
    A[AC2].cil((0.016, -0.03, 0.052), (0.056, -0.04, 0.03), 0.005); A[AC3].esf((0.06, -0.042, 0.027), 0.011)          # manija del cerrojo
    A[AC3].cil((0, -0.07, 0.108), (0, 0.17, 0.108), 0.0145).cil((0, 0.16, 0.108), (0, 0.235, 0.108), 0.016, 0.023).cil((0, -0.06, 0.108), (0, -0.105, 0.108), 0.016, 0.02)
    A[AC2].cil((0, 0.04, 0.127), (0, 0.04, 0.136), 0.008).cil((0.016, 0.04, 0.108), (0.026, 0.04, 0.108), 0.008)      # torretas de la mira
    for y in (-0.01, 0.1): A[AC].caja((0, y, 0.085), (0.016, 0.018, 0.034), 0.003).toro((0, y, 0.108), 0.0155, 0.004, RX(PI / 2), n=12, m=4)
    A["#5d7f8a"].esf((0, 0.234, 0.108), (0.02, 0.003, 0.02)).esf((0, -0.104, 0.108), (0.017, 0.003, 0.017))
    A[AC3].caja((0, 0.06, -0.012), (0.03, 0.07, 0.024), 0.006); mira(A, 0.74, 0.066, 0.01)
    for y in (0.3, -0.27): A[AC2].toro((0, y, -0.012 if y > 0 else -0.07), 0.008, 0.002, RY(PI / 2), n=8, m=4)


def dardosLarga(A):
    T, T2 = "#2c8a96", "#216b75"
    puno(A, "#2c6f78", rake=0.045); gatillo(A)
    A[T].loft([(0, -0.06, 0.03), (0, 0.06, 0.03), (0, 0.2, 0.032), (0, 0.26, 0.034)], [(0.042, 0.05), (0.044, 0.054), (0.04, 0.046), (0.034, 0.036)], 0.016)
    culata(A, T, -0.05, -0.315, 0.02, -0.004, 0.038, 0.05, 0.112)
    A[T2].loft([(0, -0.15, 0.047), (0, -0.24, 0.05)], (0.03, 0.022), 0.008)
    for i in range(4):
        for s in (-1, 1): A[T2].caja((s * 0.0215, 0.07 + i * 0.035, 0.03), (0.004, 0.02, 0.026), 0.002)
    canon(A, -0.04, 0.69, 0.056, 0.0125, AC2, boca=0.05)
    A["#8b9197"].cil((0, 0.24, 0.012), (0, 0.46, 0.012), 0.019).esf((0, 0.46, 0.012), (0.019, 0.012, 0.019)); A["#5f656b"].cil((0, 0.225, 0.012), (0, 0.242, 0.012), 0.014)
    A[AC3].cil((0, 0.3, 0.035), (0, 0.3, 0.05), 0.008).cil((0, 0.44, 0.035), (0, 0.44, 0.05), 0.008)
    A["#e4e6df"].cil((0.019, 0.26, 0.012), (0.024, 0.26, 0.012), 0.012); A[AC3].toro((0.022, 0.26, 0.012), 0.012, 0.0025, RY(PI / 2), n=10, m=4)   # manómetro
    A[AC3].cil((0, -0.03, 0.095), (0, 0.12, 0.095), 0.013).cil((0, 0.11, 0.095), (0, 0.15, 0.095), 0.014, 0.018)
    A["#5d7f8a"].esf((0, 0.15, 0.095), (0.016, 0.003, 0.016))
    for y in (0.0, 0.09): A[AC].caja((0, y, 0.077), (0.014, 0.016, 0.03), 0.003)
    A["#a3552f"].toro((0, 0.5, 0.045), 0.022, 0.004, RX(PI / 2), (1, 1, 1), n=12, m=4).toro((0, -0.2, 0.01), 0.03, 0.004, RX(PI / 2), (0.75, 1, 1.9), n=12, m=4)   # amarras de cuero


def recortada(A):
    W = ("w", veta(MAD)); W2 = ("w2", veta(MAD2))
    A[W2].loft([(0, 0.01, 0.02), (0, -0.03, -0.03), (0, -0.07, -0.075), (0, -0.085, -0.105)], [(0.034, 0.05), (0.034, 0.048), (0.036, 0.05), (0.038, 0.05)], 0.014, arriba=(0, 1, 0))
    gatillo(A); A[AC3].loft([(0, 0.035, 0.03), (0, 0.04, 0.014)], (0.006, 0.006), 0.002, arriba=(0, 1, 0))
    A[AC].loft([(0, -0.04, 0.042), (0, 0.03, 0.042), (0, 0.1, 0.042)], [(0.046, 0.05), (0.05, 0.056), (0.05, 0.05)], 0.014)
    for s in (-1, 1):
        A[AC2].cil((s * 0.0135, 0.08, 0.055), (s * 0.0135, 0.4, 0.055), 0.0135, 0.0128); A[GOMA].cil((s * 0.0135, 0.396, 0.055), (s * 0.0135, 0.4005, 0.055), 0.0095)
        A[AC3].loft([(s * 0.012, -0.04, 0.066), (s * 0.012, -0.052, 0.08), (s * 0.012, -0.05, 0.092)], (0.007, 0.008), 0.002, arriba=(0, 1, 0))    # martillos
    A[AC3].caja((0, 0.24, 0.066), (0.006, 0.3, 0.004), 0.001)
    A[W].loft([(0, 0.1, 0.03), (0, 0.19, 0.027), (0, 0.28, 0.03)], [(0.05, 0.034), (0.054, 0.038), (0.046, 0.03)], 0.014)
    A[AC2].loft([(0, -0.02, 0.07), (0.012, -0.045, 0.074)], (0.008, 0.005), 0.002)                                    # llave de apertura
    A["#c2358f"].toro((0, 0.15, 0.04), 0.03, 0.007, RX(PI / 2), (1, 1, 0.9), n=14, m=4)                               # cinta de la grafitera
    A["#e4e6df"].esf((0, 0.392, 0.071), 0.003)


def marcadora(A):
    MG, MG2 = "#9a2670", "#7a1d58"
    puno(A, "#2b2e33", tam=(0.032, 0.048)); gatillo(A)
    A[MG].loft([(0, -0.06, 0.046), (0, 0.05, 0.047), (0, 0.16, 0.046)], [(0.042, 0.056), (0.046, 0.062), (0.038, 0.046)], 0.018)
    canon(A, 0.14, 0.42, 0.05, 0.0125, AC2); A[AC3].cil((0, 0.36, 0.05), (0, 0.4, 0.05), 0.015)
    for i in range(3): A[GOMA].caja((0, 0.368 + i * 0.012, 0.05), (0.034, 0.004, 0.006), 0.001)
    A["#3a3d44"].esf((0, 0.06, 0.142), (0.055, 0.078, 0.05)); A[AC3].cil((0, 0.06, 0.07), (0, 0.06, 0.105), 0.018, 0.024).caja((0, 0.0, 0.16), (0.05, 0.04, 0.02), 0.008)
    A["#8b9197"].cil((0, -0.06, -0.03), (0, -0.25, 0.0), 0.032).esf((0, -0.252, 0.0), (0.032, 0.02, 0.032)); A["#5f656b"].cil((0, -0.04, -0.034), (0, -0.062, -0.03), 0.02)
    A["#2b2e33"].loft([(0, 0.14, 0.022), (0, 0.145, -0.05)], (0.026, 0.03), 0.01, arriba=(0, 1, 0))                    # regulador delantero
    A[AC3].cil((0, 0.145, -0.05), (0, 0.06, -0.085), 0.006)
    A[MG2].caja((0.022, 0.03, 0.05), (0.004, 0.09, 0.02), 0.001).caja((-0.022, 0.03, 0.05), (0.004, 0.09, 0.02), 0.001)
    for (x, y, z, c, r) in ((0.036, 0.08, 0.156, "#3aa6a0", 0.017), (-0.034, 0.05, 0.158, "#e0b23a", 0.016), (0.02, -0.01, 0.07, "#e2e0d6", 0.01), (-0.012, 0.25, 0.058, "#3aa6a0", 0.008)):
        A[c].esf((x, y, z), (r, r, r * 0.5))                                                                          # salpicaduras de pintura


ARMAS = {"tubo": tubo, "pistol": pistol, "subfusil": subfusil, "arco": arco, "bombeo": bombeo, "clavadora": clavadora, "fusil": fusil,
         "dardosCorta": dardosCorta, "cerrojo": cerrojo, "dardosLarga": dardosLarga, "recortada": recortada, "marcadora": marcadora}

if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    cual = argv[0] if argv else "todas"; sal = os.path.abspath(argv[1] if len(argv) > 1 else "modelos"); fotos = os.path.abspath(argv[2]) if len(argv) > 2 else ""
    for nombre, fn in ARMAS.items():
        if cual not in ("todas", nombre): continue
        bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear()
        # textura horneada como la de los personajes (color, relieve con el bisel de los cantos, material): un solo hueso "arma", el juego la usa como malla rígida
        L.TEXTURA = int(os.environ.get("CV_TEXTURA_ARMAS", "1024")); L.LADOS = {"color": 512, "relieve": 512, "material": 256}; L.BISEL = 0.004
        L.HUESOS, L.ORDEN = {"arma": (None, (0, 0, 0))}, ["arma"]
        A = Arma(); fn(A); A.cierra()
        datos = L.terminar(os.path.join(sal, "a_" + nombre + ".glb"), alcance=0.06, desgaste=0.3)
        if fotos: L.icono(datos[:4], os.path.join(fotos, nombre + ".png"))   # ícono de la mochila (img/objetos)
