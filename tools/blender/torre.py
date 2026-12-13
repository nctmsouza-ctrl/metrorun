# Metrorunners · tools/blender/torre.py — piezas de la Torre Maipú: las eléctricas de la misión y el equipamiento del edificio.
# Uso (desde la raíz del repo; carpetas con ruta completa):
#   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P tools/blender/torre.py -- <pieza|todas> <carpeta .glb> [carpeta para una foto de control]
#   luego: npm run modelos
# Sale modelos/prop_<id>.glb, en metros. Frente hacia -Y (en el juego: +z), arriba +Z, apoyado en z=0.
# Pocas caras y todo el detalle (cantos, óxido, relieve) horneado en una textura, igual que las armas. Topes: TOPE, al final.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Euler, Vector, noise
import personaje_lib as L
from personaje_lib import mezcla, F
from armas import Arma, RX, RY, PI, oxido
RZ = lambda a: Euler((0, 0, a))


class FB(F):
    """formas con pocas caras: los cantos redondeados los pone la textura (L.BISEL)"""
    def caja(s, c, tam, r=None, rot=None, seg=1): return super().caja(c, tam, (r or 0) if r and r >= 0.012 else 0, rot, 1)
    def esf(s, c, r, rot=None):
        n = s.seg; s.seg = 14 if max(r if isinstance(r, tuple) else (r,)) > 0.1 else 8; super().esf(c, r, rot); s.seg = n; return s
    def tubo(s, pts, r, n=6):
        """tubo continuo, sin bolas en las uniones"""
        P = [Vector(p) for p in pts]; pts, an = [], []
        for i in range(len(P) - 1):   # curva suave que pasa por los puntos
            a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
            for t in ((0, 1 / 3, 2 / 3) if len(P) > 2 else (0,)): pts.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
        pts.append(P[-1])
        for i, p in enumerate(pts):
            tg = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); u = tg.orthogonal().normalized() if not i else (u - tg * u.dot(tg)).normalized(); v = tg.cross(u)
            an.append([s.bm.verts.new(p + (u * math.cos(k * 2 * PI / n) + v * math.sin(k * 2 * PI / n)) * r) for k in range(n)])
        for a, b in zip(an, an[1:]):
            for k in range(n): s.bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
        s.bm.faces.new(an[0][::-1]); s.bm.faces.new(an[-1]); return s


class Pieza(Arma):
    def __missing__(s, k): s[k] = FB(10); return s[k]


def gastado(a, b="#6e4630", k=0.8, esc=7):
    """pintura vieja: manchas de óxido grandes y chorreo hacia abajo"""
    def f(p, n):
        m = noise.noise(p * esc) + 0.5 * noise.noise(p * esc * 3.1); ch = noise.noise((p.x * 26, p.y * 26, p.z * 2.5))
        return mezcla(mezcla(a, "#000000", 0.18 * max(0.0, ch + 0.2)), b, min(1.0, k * max(0.0, m - 0.12) * 1.8))
    f.mat = "metal"; return f


GRIS, GRIS2 = ("gris", gastado("#717a70")), ("gris2", gastado("#565e57", k=0.6))
FONDO, FIERRO, ACERO, COBRE, LOZA, NEGRO = "#2b2f2e", ("fierro", oxido("#4b5054", 0.8)), "#8b9197", "#b0683a", "#d9d2bf", "#1e2023"
ROJO, AMBAR, AZUL, VERDE = "#9c3328", "#c9922e", "#3b6486", "#4f7a52"


def tornillos(A, xs, zs, y, r=0.009):
    for x in xs:
        for z in zs: A[ACERO].cil((x, y, z), (x, y - 0.006, z), r).caja((x, y - 0.007, z), (r * 1.5, 0.002, 0.002), 0.0005, RY(x * 40 + z * 9))


def gabinete(A, w, h, d, z0, grosor=0.018):
    """caja abierta por delante, con pestaña y fondo oscuro"""
    A[GRIS].caja((0, d / 2 - grosor / 2, z0 + h / 2), (w, grosor, h), 0.004)
    for s in (-1, 1): A[GRIS].caja((s * (w - grosor) / 2, 0, z0 + h / 2), (grosor, d, h), 0.004)
    for z in (z0 + grosor / 2, z0 + h - grosor / 2): A[GRIS].caja((0, 0, z), (w, d, grosor), 0.004)
    for s in (-1, 1): A[GRIS2].caja((s * (w / 2 - 0.03), -d / 2, z0 + h / 2), (0.045, 0.01, h - 0.02), 0.003)
    for z in (z0 + 0.03, z0 + h - 0.03): A[GRIS2].caja((0, -d / 2, z), (w - 0.02, 0.01, 0.045), 0.003)
    A[FONDO].caja((0, d / 2 - 0.028, z0 + h / 2), (w - 0.05, 0.012, h - 0.05), 0.003)


def portafusible(A, x, z, y, puesto=True):
    """base de loza con mordazas de cobre y cartucho de cerámica"""
    A[LOZA].caja((x, y, z), (0.085, 0.035, 0.25), 0.008)
    for s in (-1, 1):
        A[COBRE].caja((x, y - 0.03, z + s * 0.09), (0.05, 0.035, 0.03), 0.004).caja((x, y - 0.025, z + s * 0.135), (0.03, 0.012, 0.05), 0.003)
        A[ACERO].cil((x, y - 0.03, z + s * 0.147), (x, y - 0.04, z + s * 0.147), 0.01)
    if puesto:
        A["#c8bfa6"].cil((x, y - 0.058, z - 0.062), (x, y - 0.058, z + 0.062), 0.028)
        for s in (-1, 1): A[COBRE].cil((x, y - 0.058, z + s * 0.06), (x, y - 0.058, z + s * 0.108), 0.0295)
        A[ROJO].cil((x, y - 0.058, z - 0.014), (x, y - 0.058, z + 0.014), 0.0285)
    else:   # quemado: hollín y mordazas vacías
        A["#17130f"].esf((x, y - 0.012, z), (0.05, 0.012, 0.085))


def fusibles(A):
    w, h, d, z0 = 0.86, 0.98, 0.26, 0.52
    for s in (-1, 1):   # patas en ángulo, con plancha y pernos
        A[FIERRO].caja((s * 0.36, 0.09, 0.7), (0.045, 0.012, 1.4), 0.003).caja((s * 0.379, 0.07, 0.7), (0.01, 0.05, 1.4), 0.003).caja((s * 0.36, 0.06, 0.008), (0.15, 0.16, 0.016), 0.004)
        for dx in (-0.05, 0.05): A[ACERO].cil((s * 0.36 + dx, 0.0, 0.014), (s * 0.36 + dx, 0.0, 0.032), 0.013)
    gabinete(A, w, h, d, z0)
    A[GRIS2].caja((0, -0.02, z0 + h + 0.012), (w + 0.08, d + 0.1, 0.018), 0.004, RX(0.07))                       # alero contra la lluvia
    for i, x in enumerate((-0.24, -0.08, 0.08)): portafusible(A, x, z0 + 0.6, 0.06, i != 1)
    A[COBRE].caja((-0.08, 0.05, z0 + 0.84), (0.46, 0.012, 0.04), 0.003)                                          # barra de cobre
    for x in (-0.24, -0.08, 0.08): A[LOZA].cil((x, 0.1, z0 + 0.84), (x, 0.055, z0 + 0.84), 0.02, 0.016); A[ACERO].cil((x, 0.046, z0 + 0.84), (x, 0.034, z0 + 0.84), 0.012)
    for i in range(5):   # interruptores chicos
        A[NEGRO].caja((-0.26 + i * 0.075, 0.06, z0 + 0.3), (0.06, 0.06, 0.12), 0.006); A[(ROJO if i == 2 else LOZA)].caja((-0.26 + i * 0.075, 0.02, z0 + 0.3 + (0.016 if i != 2 else -0.016)), (0.024, 0.03, 0.034), 0.005, RX(0.4))
    A[ACERO].caja((-0.11, 0.085, z0 + 0.3), (0.44, 0.012, 0.035), 0.002)
    for i, (c, x1) in enumerate(((ROJO, -0.24), (AMBAR, -0.08), (AZUL, 0.08))):                                  # cables del fusible al interruptor y a la salida
        A[c].tubo([(x1, 0.02, z0 + 0.45), (x1 + 0.01, -0.015, z0 + 0.42), (-0.26 + i * 0.15, -0.01, z0 + 0.4), (-0.26 + i * 0.15, 0.04, z0 + 0.36)], 0.009)
        A[c].tubo([(-0.26 + i * 0.15, 0.04, z0 + 0.24), (-0.24 + i * 0.16, 0.0, z0 + 0.16), (-0.12 + i * 0.08, 0.02, z0 + 0.08), (-0.1 + i * 0.07, 0.04, z0 + 0.0)], 0.009)
    for k, c in ((0, ROJO), (1, AMBAR), (2, AZUL)):                                                              # puntas sueltas, las que se empalman
        A[c].tubo([(0.27, 0.06, z0 + 0.78 - k * 0.12), (0.3, -0.02, z0 + 0.75 - k * 0.12), (0.27 - k * 0.02, -0.06, z0 + 0.69 - k * 0.12)], 0.009)
        A[COBRE].tubo([(0.27 - k * 0.02, -0.06, z0 + 0.69 - k * 0.12), (0.262 - k * 0.02, -0.068, z0 + 0.67 - k * 0.12)], 0.0055)
    A[LOZA].caja((0.29, 0.085, z0 + 0.66), (0.08, 0.03, 0.4), 0.006)
    for k in range(6): A[ACERO].cil((0.29, 0.07, z0 + 0.5 + k * 0.064), (0.29, 0.06, z0 + 0.5 + k * 0.064), 0.011)
    a = 1.95; hx, hy = -w / 2, -d / 2 - 0.006                                                                     # puerta abierta
    cx, cy = hx + math.cos(a) * -w * 0.48, hy - math.sin(a) * w * 0.48
    R = RZ(-(PI - a) + PI)
    ux, uy = (cx - hx) / (w * 0.48), (cy - hy) / (w * 0.48); R = RZ(math.atan2(uy, ux))
    A[GRIS].caja((cx, cy, z0 + h / 2), (w * 0.96, 0.016, h - 0.03), 0.006, R)
    nx, ny = -uy, ux
    A[GRIS2].caja((cx + nx * 0.012, cy + ny * 0.012, z0 + h / 2), (w * 0.8, 0.012, h * 0.8), 0.006, R).caja((cx - nx * 0.012, cy - ny * 0.012, z0 + h / 2), (w * 0.8, 0.012, h * 0.8), 0.006, R)
    for s in (-1, 1): A["#d8b33a"].caja((cx + s * nx * 0.02, cy + s * ny * 0.02, z0 + h * 0.68), (0.2, 0.004, 0.2), 0.002, Euler((0, PI / 4, math.atan2(uy, ux))))
    for s in (-1, 1): A[NEGRO].caja((cx + s * nx * 0.023, cy + s * ny * 0.023, z0 + h * 0.7), (0.025, 0.004, 0.09), 0.001, Euler((0, 0.4, math.atan2(uy, ux)))).caja((cx + s * nx * 0.023, cy + s * ny * 0.023, z0 + h * 0.655), (0.025, 0.004, 0.08), 0.001, Euler((0, 0.4, math.atan2(uy, ux))))
    for z in (z0 + 0.14, z0 + h - 0.14): A[FIERRO].cil((hx, hy, z - 0.05), (hx, hy, z + 0.05), 0.014)
    for x in (-0.18, 0.0, 0.18):                                                                                 # ductos que bajan al techo
        A[FIERRO].cil((x, 0.03, 0.0), (x, 0.03, z0), 0.026).cil((x, 0.03, z0 - 0.03), (x, 0.03, z0 + 0.004), 0.038).cil((x, 0.03, 0.0), (x, 0.03, 0.03), 0.044)
    tornillos(A, (-0.4, 0.4), (z0 + 0.1, z0 + h / 2, z0 + h - 0.1), -d / 2 - 0.004)


def bateria(A):
    CAJA = ("caja", gastado("#33403a", "#7c6a52", 0.5, 9))
    A[CAJA].caja((0, 0, 0.17), (0.58, 0.32, 0.32), 0.016)
    for i in range(9): A[CAJA].caja((-0.24 + i * 0.06, 0, 0.14), (0.018, 0.336, 0.2), 0.005)
    A[NEGRO].caja((0, 0, 0.345), (0.6, 0.335, 0.05), 0.012).caja((0, 0, 0.375), (0.44, 0.2, 0.016), 0.006)
    for i in range(6): A["#3a3f42"].cil((-0.17 + i * 0.068, 0, 0.378), (-0.17 + i * 0.068, 0, 0.398), 0.022); A[AMBAR].caja((-0.17 + i * 0.068, 0, 0.399), (0.028, 0.006, 0.004), 0.001)
    for s, c in ((-1, ROJO), (1, NEGRO)):
        A["#7d8286"].cil((s * 0.235, -0.1, 0.36), (s * 0.235, -0.1, 0.42), 0.021, 0.018); A[c].caja((s * 0.235, -0.1, 0.375), (0.075, 0.075, 0.02), 0.005)
        A[COBRE].caja((s * 0.235, -0.085, 0.405), (0.05, 0.075, 0.016), 0.004); A[ACERO].cil((s * 0.262, -0.1, 0.405), (s * 0.205, -0.1, 0.405), 0.007)
        A[c].tubo([(s * 0.235, -0.05, 0.405), (s * 0.24, 0.02, 0.42), (s * 0.2, 0.09, 0.4), (s * 0.12, 0.12, 0.39), (s * 0.05, 0.13, 0.4)], 0.013)
        A[FIERRO].tubo([(s * 0.3, -0.08, 0.27), (s * 0.35, -0.075, 0.29), (s * 0.35, 0.075, 0.29), (s * 0.3, 0.08, 0.27)], 0.011)                    # asas
        for y in (-0.08, 0.08): A[FIERRO].caja((s * 0.296, y, 0.265), (0.012, 0.05, 0.07), 0.003)
        A["#4a3b2a"].caja((s * 0.14, 0, 0.17), (0.045, 0.345, 0.345), 0.006)                                                                        # correas
        A[ACERO].caja((s * 0.14, -0.176, 0.22), (0.06, 0.012, 0.045), 0.003)
    A["#d8b33a"].caja((0, -0.171, 0.19), (0.17, 0.006, 0.15), 0.002)
    A[NEGRO].caja((0.012, -0.176, 0.215), (0.02, 0.004, 0.07), 0.001, RY(0.4)).caja((-0.012, -0.176, 0.165), (0.02, 0.004, 0.07), 0.001, RY(0.4)).caja((0, -0.176, 0.19), (0.05, 0.004, 0.016), 0.001)
    A["#e8b04a"].cil((0.235, 0.1, 0.36), (0.235, 0.1, 0.385), 0.016).esf((0.235, 0.1, 0.385), (0.016, 0.016, 0.012))                                 # luz piloto


def tablero(A):
    w, h, d, z0 = 2.0, 1.95, 0.4, 0.1
    A[FIERRO].caja((0, 0, 0.05), (w - 0.06, d - 0.06, 0.1), 0.006)
    for s in (-1, 1):   # dos cuerpos con marco, puerta y manilla
        x = s * 0.5
        A[GRIS].caja((x, 0.02, z0 + h / 2), (0.985, d - 0.04, h), 0.01)
        A[GRIS2].caja((x, -d / 2 + 0.008, z0 + 1.42), (0.9, 0.022, 0.92), 0.008).caja((x, -d / 2 + 0.008, z0 + 0.48), (0.9, 0.022, 0.84), 0.008)
        tornillos(A, (x - 0.42, x + 0.42), (z0 + 1.0, z0 + 1.84, z0 + 0.1, z0 + 0.86), -d / 2 - 0.003)
        for i in range(6): A[NEGRO].caja((s * 1.001, 0.02, z0 + 1.5 + i * 0.05), (0.008, 0.2, 0.016), 0.002)
    for i, x in enumerate((-0.76, -0.5, -0.24)):   # relojes
        A[NEGRO].cil((x, -0.19, z0 + 1.66), (x, -0.225, z0 + 1.66), 0.1); A[ACERO].toro((x, -0.224, z0 + 1.66), 0.098, 0.009, RX(PI / 2), n=14, m=4)
        A[LOZA].cil((x, -0.22, z0 + 1.66), (x, -0.2275, z0 + 1.66), 0.088)
        for k in range(7): a = -2.2 + k * 0.73; A[NEGRO].caja((x + math.sin(a) * 0.07, -0.2285, z0 + 1.66 + math.cos(a) * 0.07), (0.005, 0.002, 0.018), 0.0005, RY(a))
        a = (-1.9, -2.1, -1.5)[i]; A[ROJO].caja((x + math.sin(a) * 0.03, -0.2305, z0 + 1.66 + math.cos(a) * 0.03), (0.006, 0.002, 0.075), 0.0005, RY(a))
    for j in range(2):
        for i in range(7):   # interruptores
            x, z = -0.8 + i * 0.1, z0 + 1.36 - j * 0.2
            A[NEGRO].caja((x, -0.21, z), (0.078, 0.04, 0.15), 0.006); arr = (i * 3 + j) % 4; A[LOZA if arr else ROJO].caja((x, -0.238, z + (0.02 if arr else -0.02)), (0.028, 0.034, 0.04), 0.006, RX(0.4 if arr else -0.4))
    for i in range(7): A[LOZA].caja((-0.8 + i * 0.1, -0.206, z0 + 1.255), (0.06, 0.004, 0.022), 0.001)
    for k, (dx, c) in enumerate(((-0.28, ROJO), (0.28, NEGRO))):   # dos bahías de batería, con bornes y cables esperando
        x = -0.5 + (k * 1.0)
        A[FONDO].caja((x, -0.205, z0 + 0.46), (0.78, 0.02, 0.56), 0.008); A[FIERRO].caja((x, -0.27, z0 + 0.16), (0.76, 0.16, 0.03), 0.005)
        for s in (-1, 1):
            A[FIERRO].caja((x + s * 0.37, -0.26, z0 + 0.23), (0.02, 0.13, 0.14), 0.004)
            c2 = ROJO if s < 0 else NEGRO
            A[c2].tubo([(x + s * 0.26, -0.2, z0 + 0.7), (x + s * 0.27, -0.26, z0 + 0.68), (x + s * 0.25, -0.29, z0 + 0.56), (x + s * 0.2, -0.27, z0 + 0.5)], 0.016)
            A[COBRE].caja((x + s * 0.19, -0.265, z0 + 0.48), (0.045, 0.014, 0.05), 0.004, RY(s * 0.5)); A[LOZA].cil((x + s * 0.26, -0.19, z0 + 0.7), (x + s * 0.26, -0.22, z0 + 0.7), 0.032, 0.024)
    A[NEGRO].caja((0.5, -0.215, z0 + 1.42), (0.3, 0.05, 0.62), 0.01); A["#d8b33a"].caja((0.5, -0.238, z0 + 1.42), (0.24, 0.012, 0.56), 0.004); A[NEGRO].caja((0.5, -0.244, z0 + 1.42), (0.05, 0.01, 0.46), 0.003)   # base de la palanca
    for i in range(3): A[(VERDE, AMBAR, ROJO)[i]].cil((0.82, -0.19, z0 + 1.68 - i * 0.14), (0.82, -0.225, z0 + 1.68 - i * 0.14), 0.03).esf((0.82, -0.225, z0 + 1.68 - i * 0.14), (0.028, 0.014, 0.028)); A[ACERO].toro((0.82, -0.2, z0 + 1.68 - i * 0.14), 0.034, 0.006, RX(PI / 2), n=18, m=4)
    for x in (-0.7, -0.5, 0.45, 0.65): A[FIERRO].cil((x, 0.05, z0 + h), (x, 0.05, z0 + h + 0.75), 0.034).cil((x, 0.05, z0 + h), (x, 0.05, z0 + h + 0.05), 0.048)
    A[NEGRO].tubo([(0.2, 0.0, z0 + h), (0.22, -0.05, z0 + h + 0.12), (0.05, -0.12, z0 + h + 0.1), (-0.12, -0.2, z0 + h - 0.06), (-0.1, -0.23, z0 + 1.6), (-0.06, -0.23, z0 + 1.2)], 0.018)   # cable colgando


def palanca(A):
    """giro en el origen; el brazo sube"""
    A[FIERRO].cil((-0.09, 0, 0), (0.09, 0, 0), 0.034); A[ACERO].cil((-0.1, 0, 0), (0.1, 0, 0), 0.016)
    for s in (-1, 1): A[FIERRO].loft([(s * 0.055, 0, 0), (s * 0.055, -0.02, 0.2), (s * 0.045, -0.03, 0.31)], (0.016, 0.034), 0.004, arriba=(0, 1, 0))
    A[ROJO].cil((-0.1, -0.03, 0.32), (0.1, -0.03, 0.32), 0.026); A[NEGRO].cil((-0.112, -0.03, 0.32), (-0.1, -0.03, 0.32), 0.03).cil((0.1, -0.03, 0.32), (0.112, -0.03, 0.32), 0.03)


def buzones(A):
    """28 casillas, una por departamento; algunas forzadas y con cartas asomando"""
    w, h, z0 = 1.68, 1.16, 0.85
    A[GRIS2].caja((0, 0.02, z0 + h / 2), (w + 0.08, 0.26, h + 0.08), 0.012); A[FONDO].caja((0, -0.105, z0 + h / 2), (w, 0.02, h))
    for j in range(4):
        for i in range(7):
            x, z, q = -w / 2 + 0.12 + i * 0.24, z0 + 0.145 + j * 0.29, (i * 5 + j * 3) % 11
            if q == 4:   # puerta abierta, colgando
                A[GRIS].caja((x - 0.105, -0.215, z), (0.012, 0.2, 0.26)); A["#d8cfb4"].caja((x + 0.01, -0.14, z - 0.07), (0.16, 0.09, 0.03), 0, RY(0.1)); continue
            A[GRIS].caja((x, -0.122, z + (0.006 if q == 7 else 0)), (0.222, 0.018, 0.268), 0, RY(0.05) if q == 7 else None)
            A[NEGRO].caja((x, -0.133, z + 0.075), (0.15, 0.006, 0.022)); A[ACERO].cil((x + 0.07, -0.13, z - 0.05), (x + 0.07, -0.142, z - 0.05), 0.014); A[LOZA].caja((x - 0.02, -0.133, z - 0.05), (0.09, 0.004, 0.034))
            if q in (2, 8): A["#d8cfb4"].caja((x - 0.01, -0.15, z + 0.085), (0.12, 0.05, 0.012), 0, RX(-0.4))
    A["#c9bf9f"].caja((0.5, -0.2, 0.008), (0.22, 0.15, 0.008), 0, RZ(0.4)).caja((0.2, -0.3, 0.006), (0.2, 0.14, 0.006), 0, RZ(-0.8)).caja((-0.35, -0.22, 0.007), (0.21, 0.12, 0.007), 0, RZ(1.2))


def ascensor(A):
    """portal del ascensor: marco de acero, hojas trabadas a medio abrir, hueco con cables y botonera"""
    INOX = ("inox", gastado("#8a9092", "#5a4a3c", 0.45, 3)); w, h = 1.9, 2.4
    A["#0b0d0f"].caja((0, 0.1, h / 2), (w, 0.02, h))
    for s in (-1, 1): A[INOX].caja((s * (w / 2 + 0.11), 0, h / 2 + 0.06), (0.22, 0.24, h + 0.12), 0.014)
    A[INOX].caja((0, 0, h + 0.2), (w + 0.44, 0.24, 0.4), 0.014); A[FIERRO].caja((0, -0.02, 0.012), (w, 0.2, 0.024))
    for s, x, g in ((-1, -0.62, 0.02), (1, 0.7, -0.015)):
        A[INOX].caja((x, 0.05, h / 2 + 0.02), (0.72, 0.035, h - 0.04), 0, RY(g)); A[GRIS2].caja((x - s * 0.33, 0.028, h / 2 + 0.02), (0.03, 0.012, h - 0.06), 0, RY(g))
    for x in (-0.08, 0.0, 0.1): A[NEGRO].tubo([(x, 0.085, h), (x + 0.01, 0.08, 1.3), (x - 0.005, 0.085, 0.0)], 0.012)
    A[FIERRO].caja((0.02, 0.085, 1.72), (0.5, 0.02, 0.05), 0, RY(0.3))
    A[NEGRO].caja((0, -0.125, h + 0.21), (0.46, 0.012, 0.17)); A[AMBAR].caja((-0.1, -0.133, h + 0.21), (0.05, 0.006, 0.1)).caja((0.06, -0.133, h + 0.21), (0.11, 0.006, 0.02))
    A[INOX].caja((w / 2 + 0.11, -0.128, 1.15), (0.13, 0.018, 0.3))
    for z in (1.21, 1.09): A[LOZA].cil((w / 2 + 0.11, -0.135, z), (w / 2 + 0.11, -0.15, z), 0.03)
    A["#d8b33a"].caja((0, -0.07, 1.06), (1.02, 0.008, 0.09), 0, RY(0.12)); A["#d8b33a"].caja((0.05, -0.075, 1.3), (1.1, 0.008, 0.09), 0, RY(-0.17))
    for k in range(5): A[NEGRO].caja((-0.4 + k * 0.2, -0.0755, 1.06 - (-0.4 + k * 0.2) * 0.12), (0.05, 0.004, 0.088), 0, RY(0.6)); A[NEGRO].caja((-0.4 + k * 0.22, -0.0805, 1.3 + (-0.45 + k * 0.22) * 0.17), (0.05, 0.004, 0.088), 0, RY(0.6))


def clima(A):
    """equipo de aire de azotea: dos ventiladores, persianas, ductos y base"""
    CH, CH2 = ("chapa", gastado("#8e9690", "#6b4630", 0.85, 2.2)), ("chapa2", gastado("#6a726d", "#5e3c28", 0.9, 2.6)); w, d, h = 3.3, 1.7, 1.42
    for x in (-1.3, 0, 1.3): A[FIERRO].caja((x, 0, 0.06), (0.12, d, 0.12))
    A[CH].caja((0, 0, 0.12 + (h - 0.12) / 2), (w, d, h - 0.12), 0.03)
    for x in (-1.1, 0, 1.1):
        for s in (-1, 1):
            A[FONDO].caja((x, s * (d / 2 + 0.002), 0.78), (0.98, 0.01, 0.94))
            for k in range(8): A[CH2].caja((x, s * (d / 2 + 0.012), 0.37 + k * 0.117), (0.96, 0.05, 0.012), 0, RX(s * 0.6))
            for q in (-0.5, 0.5): A[CH].caja((x + q, s * (d / 2 + 0.012), 0.78), (0.05, 0.03, 1.0))
    for x in (-0.8, 0.8):
        A[CH2].torno([(0.62, h), (0.66, h + 0.02), (0.6, h + 0.24), (0.56, h + 0.24), (0.55, h + 0.02)], (x, 0, 0), n=20); A["#101315"].cil((x, 0, h), (x, 0, h + 0.03), 0.56)
        for k in range(5): a = k * 2 * PI / 5; A[ACERO].caja((x + math.cos(a) * 0.28, math.sin(a) * 0.28, h + 0.11), (0.46, 0.17, 0.01), 0, Euler((0.4, 0, a)))
        A[FIERRO].cil((x, 0, h + 0.03), (x, 0, h + 0.19), 0.09)
        for k in range(4): a = k * PI / 4; A[FIERRO].caja((x, 0, h + 0.235), (1.16, 0.014, 0.014), 0, RZ(a))
        for r in (0.2, 0.38): A[FIERRO].toro((x, 0, h + 0.235), r, 0.008, n=16, m=4)
    A[COBRE].tubo([(1.5, -0.5, 0.5), (1.78, -0.5, 0.48), (1.82, -0.5, 0.1), (1.84, -0.48, 0.0)], 0.03); A[NEGRO].tubo([(1.6, -0.3, 0.6), (1.8, -0.3, 0.55), (1.86, -0.3, 0.12), (1.9, -0.2, 0.02)], 0.045)
    A[GRIS2].caja((1.67, 0.35, 0.8), (0.08, 0.4, 0.5), 0.012); A["#d8b33a"].caja((1.713, 0.35, 0.86), (0.006, 0.14, 0.14), 0, RX(PI / 4))


def cajon(A):
    """caja de pertrechos: madera reforzada, asas de cuerda, herrajes"""
    M = ("oliva", gastado("#4c5840", "#6b5138", 0.9, 5)); MA = ("tabla", gastado("#5c6648", "#7a6244", 0.8, 6)); w, d = 1.3, 0.74
    for k in range(3): A[M].caja((0, 0, 0.09 + k * 0.165), (w, d, 0.158), 0.012)
    for s in (-1, 1):
        for x in (-0.5, 0.5): A[MA].caja((x, s * (d / 2 + 0.014), 0.26), (0.11, 0.028, 0.52))
        A[MA].caja((s * (w / 2 + 0.014), 0, 0.26), (0.028, 0.6, 0.1)); A["#a08a5c"].tubo([(s * (w / 2 + 0.03), -0.14, 0.3), (s * (w / 2 + 0.075), -0.09, 0.22), (s * (w / 2 + 0.08), 0.09, 0.22), (s * (w / 2 + 0.03), 0.14, 0.3)], 0.014)
    for k in range(4): A[M].caja((-0.49 + k * 0.327, 0, 0.555), (0.32, d + 0.05, 0.05), 0.012)
    for x in (-0.5, 0.5): A[MA].caja((x, 0, 0.59), (0.11, d + 0.06, 0.026)); A[FIERRO].caja((x, -d / 2 - 0.036, 0.5), (0.06, 0.012, 0.16)); A[ACERO].caja((x, -d / 2 - 0.046, 0.47), (0.034, 0.014, 0.05))
    A[LOZA].caja((0, -d / 2 - 0.003, 0.3), (0.4, 0.006, 0.12)); A[NEGRO].caja((0, -d / 2 - 0.007, 0.32), (0.32, 0.004, 0.02)).caja((-0.04, -d / 2 - 0.007, 0.28), (0.24, 0.004, 0.02))


def botiquin(A):
    """gabinete de emergencia de pared, abierto: frascos, vendas y cartuchos"""
    BL = ("blanco", gastado("#cfcdc0", "#7a5a40", 0.5, 6)); w, h, d = 0.8, 0.62, 0.2
    A[BL].caja((0, d / 2 - 0.01, h / 2), (w, 0.02, h))
    for s in (-1, 1): A[BL].caja((s * (w / 2 - 0.01), 0, h / 2), (0.02, d, h)); A[BL].caja((0, 0, h / 2 + s * (h / 2 - 0.01)), (w, d, 0.02))
    A["#b9b7aa"].caja((0, 0.01, h * 0.5), (w - 0.04, d - 0.03, 0.014))
    for i, (x, c, r, t) in enumerate(((-0.3, "#7a4a2a", 0.036, 0.13), (-0.21, "#e0ddd0", 0.032, 0.1), (-0.12, "#4a6a52", 0.034, 0.15), (0.02, "#e0ddd0", 0.045, 0.07), (0.13, "#e0ddd0", 0.045, 0.07), (0.28, "#8c3a2e", 0.03, 0.12))):
        A[c].cil((x, 0.01, h * 0.5 + 0.007), (x, 0.01, h * 0.5 + 0.007 + t), r)
        if t > 0.09: A[LOZA].cil((x, 0.01, h * 0.5 + 0.007 + t), (x, 0.01, h * 0.5 + 0.03 + t), r * 0.6)
    A["#9c3328"].caja((-0.2, 0.0, 0.09), (0.3, 0.13, 0.14), 0.014); A[LOZA].caja((-0.2, -0.067, 0.09), (0.09, 0.004, 0.03)).caja((-0.2, -0.067, 0.09), (0.03, 0.004, 0.09))
    A["#6a6a4a"].caja((0.17, 0.0, 0.07), (0.24, 0.12, 0.1)); A["#b08a3c"].caja((0.17, -0.062, 0.08), (0.18, 0.004, 0.04))
    a = 2.0; ux, uy = math.cos(-a), math.sin(-a); cx, cy = w / 2 + ux * w * 0.48 * -1 * -1, -d / 2 + uy * w * 0.48   # puerta abierta hacia la derecha
    R = RZ(math.atan2(uy, ux)); nx, ny = -uy, ux
    A[BL].caja((cx, cy, h / 2), (w * 0.96, 0.018, h - 0.01), 0, R)
    for s in (-1, 1): A["#4f8a62"].caja((cx + s * nx * 0.011, cy + s * ny * 0.011, h / 2), (0.3, 0.004, 0.1), 0, R).caja((cx + s * nx * 0.0115, cy + s * ny * 0.0115, h / 2), (0.1, 0.004, 0.3), 0, R)


def bitacora(A):
    """cuaderno abierto, lápiz, jarro y linterna de mesa"""
    A["#4a3326"].caja((0, 0, 0.008), (0.46, 0.32, 0.016), 0, RZ(0.12))
    for s in (-1, 1): A[("hoja", lambda p, n: mezcla("#d8cfb4", "#5c5346", 0.75 if abs(math.sin(p.y * 190)) > 0.93 and abs(p.x) > 0.02 else 0.12 * max(0, noise.noise(p * 14))))].caja((s * 0.112, s * 0.013, 0.026), (0.215, 0.29, 0.02), 0, Euler((0, s * 0.05, 0.12)))
    A[AMBAR].cil((0.02, -0.1, 0.044), (0.16, -0.03, 0.044), 0.005); A["#5a6f7a"].torno([(0, 0), (0.042, 0), (0.044, 0.1), (0.038, 0.1), (0.036, 0.012), (0, 0.012)], (0.36, 0.06, 0), n=12); A["#5a6f7a"].toro((0.41, 0.06, 0.05), 0.026, 0.006, RX(PI / 2), n=10, m=4)
    A[NEGRO].cil((-0.36, 0.05, 0), (-0.36, 0.05, 0.03), 0.06); A[FIERRO].tubo([(-0.36, 0.05, 0.03), (-0.37, 0.06, 0.2), (-0.31, 0.04, 0.32), (-0.22, 0.02, 0.33)], 0.008); A[("verde", gastado("#3f5a4a", k=0.4))].cil((-0.23, 0.02, 0.35), (-0.17, 0.0, 0.26), 0.02, 0.065); A["#ffe2a0"].cil((-0.178, 0.003, 0.272), (-0.172, 0.001, 0.262), 0.05)


def redhumeda(A):
    """gabinete contra incendios con manguera y extintor al lado"""
    RO = ("rojo", gastado("#94291f", "#4a2a20", 0.6, 6)); w, h, d, z0 = 0.72, 0.82, 0.2, 0.95
    A[FONDO].caja((0, d / 2 - 0.01, z0 + h / 2), (w, 0.02, h))
    for s in (-1, 1): A[RO].caja((s * (w / 2 - 0.02), 0, z0 + h / 2), (0.04, d, h)); A[RO].caja((0, 0, z0 + h / 2 + s * (h / 2 - 0.02)), (w, d, 0.04))
    A[RO].cil((0, 0.07, z0 + 0.44), (0, -0.04, z0 + 0.44), 0.09)
    for r in (0.15, 0.2, 0.25): A["#c9c0a4"].toro((0, 0.02, z0 + 0.44), r, 0.026, RX(PI / 2), n=18, m=5)
    A["#c9c0a4"].tubo([(0.24, 0.0, z0 + 0.38), (0.27, -0.05, z0 + 0.2), (0.2, -0.1, z0 + 0.02), (0.22, -0.12, z0 - 0.4), (0.12, -0.16, z0 - 0.7), (0.3, -0.25, 0.03), (0.1, -0.3, 0.025)], 0.026)
    A[("bronce", oxido("#a07a3c", 0.5))].cil((-0.26, 0.04, z0 + 0.14), (-0.26, -0.06, z0 + 0.14), 0.03).cil((0.1, -0.3, 0.025), (-0.04, -0.34, 0.03), 0.03, 0.018); A[RO].toro((-0.26, -0.07, z0 + 0.14), 0.05, 0.009, RX(PI / 2), n=12, m=4)
    x = 0.62; A[RO].torno([(0, 0.03), (0.07, 0.03), (0.078, 0.06), (0.078, 0.42), (0.05, 0.5), (0.02, 0.52), (0, 0.52)], (x, -0.02, 0), n=14); A[NEGRO].cil((x, -0.02, 0), (x, -0.02, 0.04), 0.07)
    A[LOZA].cil((x, -0.02, 0.22), (x, -0.02, 0.34), 0.0795); A[ACERO].cil((x, -0.02, 0.52), (x, -0.02, 0.56), 0.018); A[NEGRO].caja((x, -0.05, 0.575), (0.026, 0.13, 0.016), 0, RX(0.2)).tubo([(x + 0.02, -0.02, 0.53), (x + 0.1, -0.02, 0.5), (x + 0.11, -0.02, 0.3), (x + 0.1, -0.03, 0.18)], 0.011)


def maletas(A):
    """equipaje abandonado de la evacuación: dos maletas, una abierta con ropa, mochila y bolso"""
    def maleta(c, tam, col, a, rot=None):
        R = Euler((rot or 0, 0, a)); A[(col, gastado(col, "#3a2c20", 0.5, 8))].caja(c, tam, 0.03, R)
        for k in (-0.28, 0.0, 0.28): v = Vector((tam[0] * k, 0, 0)); v.rotate(R); A["#2a2420"].caja((c[0] + v.x, c[1] + v.y, c[2] + v.z), (0.03, tam[1] + 0.012, tam[2] + 0.012), 0, R)
    maleta((-0.35, 0.1, 0.36), (0.5, 0.24, 0.7), "#3d4f63", 0.15); A[NEGRO].tubo([(-0.45, 0.08, 0.71), (-0.45, 0.08, 0.95), (-0.25, 0.11, 0.95), (-0.25, 0.11, 0.71)], 0.01)
    maleta((0.28, -0.1, 0.1), (0.72, 0.5, 0.18), "#6b4a34", -0.35); A["#4a3326"].caja((0.36, 0.2, 0.36), (0.72, 0.04, 0.5), 0.014, Euler((-0.3, 0, -0.35)))
    for (x, y, z, c, t, a) in ((0.2, -0.12, 0.21, "#8a4a3c", (0.3, 0.22, 0.07), 0.2), (0.42, -0.14, 0.21, "#c2b89c", (0.26, 0.3, 0.06), -0.7), (0.3, -0.36, 0.05, "#55677a", (0.3, 0.26, 0.05), 0.9), (0.62, -0.42, 0.03, "#c2b89c", (0.28, 0.2, 0.04), 0.3)): A[c].caja((x, y, z), t, 0.018, Euler((0.12, 0.1, a)))
    A[("loneta", gastado("#5c6248", "#2e2a20", 0.5, 8))].esf((-0.75, -0.15, 0.22), (0.2, 0.15, 0.24)).esf((-0.75, -0.29, 0.15), (0.13, 0.07, 0.11)); A["#3a3a2c"].tubo([(-0.85, -0.02, 0.4), (-0.88, 0.08, 0.22), (-0.84, 0.03, 0.05)], 0.018).tubo([(-0.65, -0.02, 0.4), (-0.62, 0.08, 0.22), (-0.66, 0.03, 0.05)], 0.018)


def barricada(A):
    """módulo de 1,5 m: puerta acostada, tablas, tubos y sacos (choca a 1,15 m de alto)"""
    TA, TB = ("tabla1", gastado("#7a5e40", "#3a2c20", 0.8, 5)), ("tabla2", gastado("#8c7250", "#46362a", 0.8, 5)); PU = ("puerta", gastado("#5d6f70", "#6b4a34", 0.8, 4)); SA = ("saco", gastado("#8a7a58", "#4a4030", 0.7, 9))
    for s in (-1, 1): A[FIERRO].cil((s * 0.66, 0.1, 0), (s * 0.66, 0.02, 1.15), 0.034).cil((s * 0.66, 0.02, 0.9), (s * 0.6, 0.42, 0.02), 0.026)
    A[PU].caja((0.02, -0.03, 0.46), (1.46, 0.05, 0.72), 0.012, RY(0.03)); A[GRIS2].caja((-0.36, -0.06, 0.46), (0.52, 0.014, 0.5), 0, RY(0.03)).caja((0.36, -0.06, 0.44), (0.52, 0.014, 0.5), 0, RY(0.03)); A[ACERO].cil((0.64, -0.05, 0.43), (0.64, -0.11, 0.43), 0.026)
    for k, (z, a, c) in enumerate(((0.9, 0.05, TA), (1.06, -0.04, TB), (0.62, -0.2, TB))):
        A[c].caja((0, -0.1 - (k == 2) * 0.03, z), (1.5, 0.032, 0.13), 0, RY(a))
        for s in (-1, 1): A[ACERO].cil((s * 0.64, -0.11 - (k == 2) * 0.03, z - s * 0.64 * math.sin(a)), (s * 0.64, -0.125 - (k == 2) * 0.03, z - s * 0.64 * math.sin(a)), 0.012)
    for (x, z, a) in ((-0.48, 0.1, 0.08), (0.02, 0.1, -0.06), (0.5, 0.1, 0.1), (-0.24, 0.27, -0.08), (0.28, 0.27, 0.07)): A[SA].esf((x, -0.2, z), (0.27, 0.16, 0.1), RZ(a))


def estanque(A):
    """estanque de agua de la azotea sobre su torre"""
    CH = ("chapa", gastado("#7c8688", "#6a4028", 0.95, 1.8)); r = 1.32
    for x in (-0.95, 0.95):
        for y in (-0.95, 0.95): A[FIERRO].caja((x, y, 0.8), (0.12, 0.12, 1.6)); A[FIERRO].caja((x, y, 0.015), (0.3, 0.3, 0.03))
        A[FIERRO].cil((x, -0.95, 0.15), (x, 0.95, 1.4), 0.025).cil((x, 0.95, 0.15), (x, -0.95, 1.4), 0.025)
    for s in (-1, 1): A[FIERRO].caja((0, s * 0.95, 1.56), (2.3, 0.14, 0.12)).cil((-0.95, s * 0.95, 0.15), (0.95, s * 0.95, 1.4), 0.025)
    A[CH].torno([(0, 1.62), (r, 1.62), (r, 3.5), (r * 0.6, 3.75), (0.2, 3.84), (0, 3.84)], n=28)
    for z in (1.66, 2.1, 2.55, 3.0, 3.46): A[GRIS2].torno([(r, z - 0.035), (r + 0.03, z - 0.02), (r + 0.03, z + 0.02), (r, z + 0.035)], n=28)
    for x in (-0.2, 0.2): A[FIERRO].cil((x, -r - 0.12, 0.2), (x, -r - 0.12, 3.75), 0.02)
    for k in range(11): A[FIERRO].cil((-0.2, -r - 0.12, 0.4 + k * 0.3), (0.2, -r - 0.12, 0.4 + k * 0.3), 0.014)
    A[COBRE].tubo([(0.5, 0.3, 1.62), (0.5, 0.3, 0.5), (0.5, 0.5, 0.2), (0.5, 1.5, 0.12)], 0.05); A[ROJO].toro((0.5, 0.2, 0.9), 0.1, 0.014, RX(PI / 2), n=12, m=4); A[GRIS2].cil((0.35, 0.2, 3.7), (0.35, 0.2, 3.86), 0.28)


PIEZAS = {f.__name__: f for f in (fusibles, bateria, tablero, palanca, buzones, ascensor, clima, cajon, botiquin, bitacora, redhumeda, maletas, barricada, estanque)}
TOPE = {"bateria": 5000, "palanca": 2000, "bitacora": 2000, "cajon": 2000, "botiquin": 2000}   # triángulos; las demás son piezas grandes: 8.000

if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    cual = argv[0].split(",") if argv else ["todas"]; sal = os.path.abspath(argv[1] if len(argv) > 1 else "modelos"); foto = os.path.abspath(argv[2]) if len(argv) > 2 else ""
    for nombre, fn in PIEZAS.items():
        if "todas" not in cual and nombre not in cual: continue
        bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear()
        chica = nombre in TOPE and nombre != "bateria"
        L.TEXTURA = 512 if chica else 1024; L.LADOS = {"color": 256 if nombre in ("palanca", "botiquin", "bitacora") else 512, "relieve": 512 if nombre == "bateria" else 256, "material": 256}; L.BISEL = 0.006
        L.HUESOS, L.ORDEN = {"arma": (None, (0, 0, 0))}, ["arma"]
        A = Pieza(); fn(A); A.cierra()
        datos = L.terminar(os.path.join(sal, "prop_" + nombre + ".glb"), alcance=0.2, desgaste=0.3)
        n = len(datos[3]) // 3; tope = TOPE.get(nombre, 8000)
        print("PROP %s: %d triangulos (tope %d), %d KB%s" % (nombre, n, tope, os.path.getsize(os.path.join(sal, "prop_" + nombre + ".glb")) // 1024, "  SE PASA" if n > tope else ""))
        if foto: L.icono(datos[:4], os.path.join(foto, nombre + ".png"), res=(640, 640), desde=(0.5, -1.0, 0.35), margen=1.1)
