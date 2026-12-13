# Metrorunners · tools/blender/torre.py — piezas eléctricas de la Torre Maipú: caja de fusibles, batería industrial, tablero y palanca.
# Uso (desde la raíz del repo; carpetas con ruta completa):
#   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P tools/blender/torre.py -- <pieza|todas> <carpeta .glb> [carpeta para una foto de control]
#   luego: npm run modelos
# Sale modelos/t_<id>.glb, en metros. Frente hacia -Y (en el juego: +z), arriba +Z, apoyado en z=0. Color por vértice con oclusión y cantos gastados.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Euler, noise
import personaje_lib as L
from personaje_lib import mezcla
from armas import Arma, RX, RY, PI, oxido
RZ = lambda a: Euler((0, 0, a))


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
        A[NEGRO].cil((x, -0.19, z0 + 1.66), (x, -0.225, z0 + 1.66), 0.1); A[ACERO].toro((x, -0.224, z0 + 1.66), 0.098, 0.009, RX(PI / 2), n=26, m=5)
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


PIEZAS = {"fusibles": fusibles, "bateria": bateria, "tablero": tablero, "palanca": palanca}

if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    cual = argv[0] if argv else "todas"; sal = os.path.abspath(argv[1] if len(argv) > 1 else "modelos"); foto = os.path.abspath(argv[2]) if len(argv) > 2 else ""
    for nombre, fn in PIEZAS.items():
        if cual not in ("todas", nombre): continue
        bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear()
        A = Arma(); fn(A); A.cierra()
        datos = L.terminar(os.path.join(sal, "t_" + nombre + ".glb"), piel=False, alcance=0.25, desgaste=0.3)
        if foto: L.icono(datos, os.path.join(foto, nombre + ".png"), res=(640, 640), desde=(0.5, -1.0, 0.35), margen=1.1)
