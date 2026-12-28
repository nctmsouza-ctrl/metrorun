# Metrorunners · tools/blender/piezas.py — las piezas con nombre que se cargan hasta PM-01: las del taller, la enfermería, el tren y las habitaciones (js/config-piezas.js).
# Uso (desde la raíz del repo; carpetas con ruta completa):
#   blender -b -P tools/blender/piezas.py -- <pieza|todas> <carpeta .glb> [carpeta para una foto de control]
#   luego: npm run modelos
# Mismas formas y mismo horneado que torre.py. Frente hacia -Y (en el juego: +z), arriba +Z, apoyado en z=0.
# Van en las dos manos: nada más ancho que 0,72 m, y con una agarradera a cada lado a la altura de "asa" en la config.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Euler
import personaje_lib as L
from armas import Arma, RX, RY, PI
from torre import FB, gastado, FIERRO, ACERO, COBRE, LOZA, NEGRO, ROJO, AMBAR

VERDE_T = ("verde_t", gastado("#4c6352", "#5a3f2c", 0.75, 9))    # esmalte de máquina
ROJO_T = ("rojo_t", gastado("#8c3a2c", "#3c2a22", 0.8, 8))
AMARILLO = ("amarillo", gastado("#a8842f", "#4a3320", 0.85, 7))
CAJA = ("caja", gastado("#5b5f52", "#3a2f24", 0.7, 6))
GOMA = "#17181a"


class Pieza(Arma):
    def __missing__(s, k): s[k] = FB(20); return s[k]   # se ven de cerca, en las manos: más redondas que las de torre.py


def agarraderas(A, x, z, largo=0.16, y=0.0):
    for s in (-1, 1): A[FIERRO].tubo([(s * (x - 0.05), y - largo / 2, z), (s * x, y - largo / 2, z), (s * x, y + largo / 2, z), (s * (x - 0.05), y + largo / 2, z)], 0.012, 8)


def prensa(A):
    """prensa de recarga de banco: marco en O de fundición, torreta de matrices, palanca y tolva de pólvora"""
    A[FIERRO].caja((0, 0, 0.012), (0.42, 0.36, 0.024), 0.006);
    for x in (-0.17, 0.17):
        for y in (-0.14, 0.14): A[ACERO].cil((x, y, 0.022), (x, y, 0.04), 0.015).cil((x, y, 0.038), (x, y, 0.052), 0.008)
    A[VERDE_T].caja((0, 0.02, 0.06), (0.26, 0.24, 0.08), 0.02)
    for s in (-1, 1):
        A[VERDE_T].caja((s * 0.115, 0.03, 0.27), (0.05, 0.12, 0.4), 0.016).caja((s * 0.115, 0.03, 0.12), (0.066, 0.15, 0.06), 0.012)
        A[ACERO].cil((s * 0.06, 0.03, 0.09), (s * 0.06, 0.03, 0.46), 0.012)
    A[VERDE_T].caja((0, 0.02, 0.475), (0.3, 0.2, 0.05), 0.016)
    A[ACERO].cil((0, 0.0, 0.08), (0, 0.0, 0.3), 0.028).cil((0, 0.0, 0.3), (0, 0.0, 0.318), 0.05).cil((0, 0.0, 0.318), (0, 0.0, 0.326), 0.03)   # vástago y portavainas
    A[COBRE].cil((0, 0.0, 0.326), (0, 0.0, 0.366), 0.011).cil((0, 0.0, 0.366), (0, 0.0, 0.384), 0.009, 0.004)                                  # una bala a medio hacer
    A[ACERO].cil((0, 0.02, 0.5), (0, 0.02, 0.522), 0.1)                                                                                        # torreta con cuatro matrices
    for k in range(4):
        a = k * PI / 2 + PI / 4; x, y = 0.062 * math.cos(a), 0.02 + 0.062 * math.sin(a)
        A[ACERO].cil((x, y, 0.43), (x, y, 0.56), 0.02); A[NEGRO].cil((x, y, 0.535), (x, y, 0.55), 0.027); A[ACERO].cil((x, y, 0.56), (x, y, 0.585), 0.008)
    A[ACERO].cil((-0.044, 0.064, 0.575), (-0.044, 0.064, 0.602), 0.01, 0.026)                                                                  # embudo de la tolva, sobre una matriz
    A[AMBAR].cil((-0.044, 0.064, 0.6), (-0.044, 0.064, 0.7), 0.026, 0.032); A[ROJO].cil((-0.044, 0.064, 0.7), (-0.044, 0.064, 0.714), 0.035)
    A[FIERRO].cil((0.1, -0.06, 0.13), (0.2, -0.06, 0.13), 0.022).cil((0.19, -0.06, 0.13), (0.235, -0.16, 0.46), 0.013); A[ROJO].esf((0.238, -0.166, 0.48), 0.03)       # palanca
    A[FIERRO].cil((-0.09, -0.06, 0.13), (0.1, -0.06, 0.13), 0.014).caja((0, -0.045, 0.15), (0.04, 0.05, 0.1), 0.006)
    A[CAJA].caja((-0.15, -0.13, 0.055), (0.13, 0.1, 0.06), 0.006); A[NEGRO].caja((-0.15, -0.13, 0.082), (0.116, 0.086, 0.01))                  # bandeja de vainas
    for i in range(4):
        for j in range(3): A[COBRE].cil((-0.194 + i * 0.029, -0.158 + j * 0.028, 0.084), (-0.194 + i * 0.029, -0.158 + j * 0.028, 0.104), 0.0085)
    A[LOZA].caja((0, -0.082, 0.476), (0.12, 0.004, 0.026)); agarraderas(A, 0.21, 0.3, 0.14, 0.03)


def genchico(A):
    """generador portátil a bencina: marco de tubo, estanque arriba, motor con aletas y tablero"""
    w, d, h = 0.31, 0.21, 0.46
    for s in (-1, 1):
        A[FIERRO].tubo([(s * w, -d, 0.03), (s * w, -d, h), (s * w, d, h), (s * w, d, 0.03)], 0.016, 8).cil((s * w, -d, 0.05), (s * w, d, 0.05), 0.014)
        for y in (-d, d): A[GOMA].cil((s * w, y, 0), (s * w, y, 0.035), 0.026)
    for y in (-d, d): A[FIERRO].cil((-w, y, 0.05), (w, y, 0.05), 0.014).cil((-w, y, h), (w, y, h), 0.016)
    A[FIERRO].caja((0, 0, 0.06), (0.6, 0.3, 0.012))
    A[ROJO_T].caja((0, 0.01, 0.42), (0.5, 0.34, 0.1), 0.035); A[NEGRO].cil((0.1, 0.0, 0.47), (0.1, 0.0, 0.5), 0.04); A[ACERO].cil((-0.12, 0.02, 0.468), (-0.12, 0.02, 0.478), 0.025)
    A[ACERO].caja((0.12, 0.02, 0.17), (0.18, 0.2, 0.2), 0.02)                                                                                    # motor
    for k in range(7): A[ACERO].caja((0.12, -0.02, 0.215 + k * 0.02), (0.22, 0.2, 0.007))
    A[NEGRO].cil((0.21, 0.02, 0.19), (0.265, 0.02, 0.19), 0.1, 0.085); A[ACERO].toro((0.268, 0.02, 0.19), 0.055, 0.006, RY(PI / 2), n=16, m=4); A[ROJO].caja((0.272, -0.05, 0.25), (0.02, 0.05, 0.018), 0.004)   # partida a cordel
    A[AMARILLO].cil((-0.24, 0.03, 0.18), (0.03, 0.03, 0.18), 0.1); A[NEGRO].cil((-0.262, 0.03, 0.18), (-0.238, 0.03, 0.18), 0.082)                 # alternador
    for k in range(6): A[NEGRO].caja((-0.2 + k * 0.04, -0.066, 0.18), (0.012, 0.01, 0.1))
    A[CAJA].caja((-0.12, -0.17, 0.24), (0.26, 0.07, 0.17), 0.01)                                                                                # tablero
    for x in (-0.19, -0.11): A[NEGRO].cil((x, -0.2, 0.21), (x, -0.213, 0.21), 0.027); [A[LOZA].cil((x + q, -0.212, 0.21), (x + q, -0.216, 0.21), 0.004) for q in (-0.01, 0.01)]
    A[ROJO].caja((-0.035, -0.208, 0.21), (0.03, 0.014, 0.04), 0.004); A[LOZA].cil((-0.15, -0.203, 0.285), (-0.15, -0.21, 0.285), 0.026); A[NEGRO].caja((-0.145, -0.212, 0.292), (0.003, 0.003, 0.024), 0, RY(0.6)); A[AMBAR].cil((-0.07, -0.204, 0.285), (-0.07, -0.214, 0.285), 0.01)
    A[FIERRO].cil((0.05, 0.15, 0.3), (0.24, 0.15, 0.3), 0.045).tubo([(0.24, 0.15, 0.3), (0.28, 0.15, 0.3), (0.29, 0.17, 0.33)], 0.014, 7); A[COBRE].tubo([(0.0, -0.05, 0.38), (0.02, -0.09, 0.33), (0.07, -0.1, 0.27)], 0.006)


def torno(A):
    """torno chico de banco: bancada, cabezal con plato, carro con manivelas y contrapunta"""
    A[CAJA].caja((0, 0, 0.012), (0.7, 0.3, 0.024), 0.004)
    for y in (-0.145, 0.145): A[CAJA].caja((0, y, 0.03), (0.7, 0.01, 0.03))
    for x in (-0.24, 0.24): A[VERDE_T].caja((x, 0, 0.055), (0.12, 0.17, 0.07), 0.012)
    for y in (-0.045, 0.045): A[VERDE_T].caja((0.02, y, 0.105), (0.62, 0.035, 0.05), 0.006); A[ACERO].caja((0.02, y, 0.134), (0.62, 0.024, 0.01), 0.002)
    A[VERDE_T].caja((-0.23, 0.0, 0.215), (0.17, 0.2, 0.19), 0.022).caja((-0.325, 0.0, 0.2), (0.03, 0.19, 0.22), 0.012)                          # cabezal y tapa de correas
    A[ACERO].cil((-0.146, 0, 0.225), (-0.12, 0, 0.225), 0.036).cil((-0.122, 0, 0.225), (-0.07, 0, 0.225), 0.066)                               # plato
    for k in range(3):
        a = k * 2 * PI / 3 + 0.4; y, z = 0.038 * math.cos(a), 0.225 + 0.038 * math.sin(a); A[NEGRO].caja((-0.055, y, z), (0.036, 0.02, 0.026), 0.003, RX(a))
    A[COBRE].cil((-0.07, 0, 0.225), (0.07, 0, 0.225), 0.017).cil((0.07, 0, 0.225), (0.1, 0, 0.225), 0.012)                                     # lo que estaba torneando
    A[NEGRO].caja((-0.23, -0.102, 0.25), (0.1, 0.008, 0.07), 0.003); A[ROJO].cil((-0.26, -0.105, 0.26), (-0.26, -0.122, 0.26), 0.014); A["#4f7a52"].cil((-0.22, -0.105, 0.26), (-0.22, -0.118, 0.26), 0.011); A[LOZA].cil((-0.23, -0.102, 0.18), (-0.23, -0.118, 0.18), 0.023); A[NEGRO].caja((-0.23, -0.12, 0.19), (0.004, 0.003, 0.02))
    A[VERDE_T].caja((0.03, 0, 0.15), (0.12, 0.19, 0.026), 0.006).caja((0.03, -0.11, 0.115), (0.13, 0.03, 0.09), 0.008); A[ACERO].caja((0.03, -0.01, 0.175), (0.07, 0.12, 0.026), 0.004).caja((0.03, 0.0, 0.2), (0.045, 0.045, 0.03), 0.003).caja((0.018, 0.028, 0.214), (0.012, 0.06, 0.012))
    A[NEGRO].cil((0.03, 0.0, 0.21), (0.03, 0.0, 0.232), 0.012)
    for (x, z, r) in ((0.0, 0.115, 0.04), (0.03, 0.176, 0.024)): A[ACERO].cil((x, -0.12, z), (x, -0.15, z), 0.008).toro((x, -0.152, z), r, 0.006, RX(PI / 2), n=16, m=5).caja((x, -0.152, z), (2 * r, 0.006, 0.008)); A[NEGRO].cil((x + r * 0.8, -0.155, z), (x + r * 0.8, -0.18, z), 0.008)
    A[VERDE_T].caja((0.24, 0, 0.17), (0.09, 0.12, 0.06), 0.01).cil((0.18, 0, 0.225), (0.3, 0, 0.225), 0.036); A[ACERO].cil((0.12, 0, 0.225), (0.18, 0, 0.225), 0.004, 0.018).cil((0.3, 0, 0.225), (0.322, 0, 0.225), 0.01).toro((0.325, 0, 0.225), 0.035, 0.006, RY(PI / 2), n=16, m=5)   # contrapunta
    A[ACERO].cil((-0.14, -0.085, 0.085), (0.31, -0.085, 0.085), 0.008); A[FIERRO].cil((-0.33, 0.12, 0.12), (-0.14, 0.12, 0.12), 0.05)
    for i, (x, y) in enumerate(((0.12, -0.1), (0.17, 0.1), (-0.02, 0.11), (0.2, -0.11), (0.06, 0.1))): A[ACERO].toro((x, y, 0.03), 0.012, 0.0025, Euler((0.4 * i, 0.5, 0)), n=8, m=3)      # virutas
    agarraderas(A, 0.355, 0.1, 0.13)


def miras(A):
    """caja de evidencias del juzgado, cortada por arriba: miras, un silenciador y lentes entre espuma"""
    w, d, h = 0.5, 0.34, 0.24; g = 0.01
    A[CAJA].caja((0, 0, 0.008), (w, d, 0.016))
    for s in (-1, 1): A[CAJA].caja((s * (w - g) / 2, 0, h / 2), (g, d, h), 0.003).caja((0, s * (d - g) / 2, h / 2), (w, g, h), 0.003)
    for s in (-1, 1):
        for t in (-1, 1): A[FIERRO].caja((s * (w / 2 - 0.012), t * (d / 2 - 0.0), h / 2), (0.034, 0.008, h + 0.006), 0.002)
    A[FIERRO].caja((0, -d / 2 - 0.004, h - 0.012), (w, 0.008, 0.02)).caja((0, d / 2 + 0.004, h - 0.012), (w, 0.008, 0.02))
    A[ACERO].caja((0.14, -d / 2 - 0.004, h + 0.004), (0.18, 0.01, 0.012), 0, RY(0.05)).caja((-0.2, 0.05, h + 0.004), (0.06, 0.014, 0.01), 0, RY(-0.2))   # borde recién cortado
    A[GOMA].caja((0, 0, 0.14), (w - 0.03, d - 0.03, 0.07))
    for (x, y, l, r, a) in ((-0.05, -0.08, 0.3, 0.021, 0.06), (0.02, 0.0, 0.34, 0.026, -0.05)):                                                   # miras telescópicas
        e = Euler((0, 0, a)); ux, uy = math.cos(a), math.sin(a); p = lambda t, z=0.2: (x + ux * t * l, y + uy * t * l, z)
        A[NEGRO].cil(p(-0.3), p(0.3), r * 0.66).cil(p(0.22), p(0.5), r * 0.8, r * 1.35).cil(p(-0.5), p(-0.24), r * 1.15, r * 0.8).cil(p(0.0, 0.2), p(0.0, 0.2 + r * 1.7), r * 0.55); A["#5f7f9a"].cil(p(0.5), p(0.505), r * 1.15).cil(p(-0.505), p(-0.5), r * 0.95)
        for t in (-0.16, 0.14): A[ACERO].caja(p(t, 0.186), (0.024, r * 1.7, 0.03), 0.003, e)
    A[FIERRO].cil((-0.19, 0.1, 0.2), (0.04, 0.12, 0.205), 0.022); A[ACERO].cil((0.04, 0.12, 0.205), (0.056, 0.121, 0.205), 0.014)                 # silenciador
    for k, x in enumerate((0.11, 0.16, 0.2)): A[ACERO].toro((x, 0.1 - k * 0.012, 0.185), 0.02, 0.004, RX(0.3 * k), n=14, m=4); A["#7d97a8"].cil((x, 0.1 - k * 0.012, 0.183), (x, 0.1 - k * 0.012, 0.187), 0.018)
    A[LOZA].caja((-0.1, -d / 2 - 0.007, 0.12), (0.17, 0.004, 0.1)); A[ROJO].caja((-0.1, -d / 2 - 0.01, 0.152), (0.15, 0.002, 0.018))
    for i in range(3): A[NEGRO].caja((-0.11 + 0.008 * i, -d / 2 - 0.01, 0.125 - i * 0.018), (0.12 - i * 0.02, 0.002, 0.005))
    A[AMBAR].caja((0.12, -d / 2 - 0.006, 0.12), (0.012, 0.003, 0.22), 0, RY(0.5)); agarraderas(A, w / 2 + 0.04, 0.17, 0.14)


BLANCO = ("blanco", gastado("#c9cbc2", "#7a6a50", 0.7, 7))        # esmalte de clínica
VERDE_H = ("verde_h", gastado("#6f9a86", "#5a4a36", 0.7, 7))
NARANJO = ("naranjo", gastado("#b5602a", "#4a3020", 0.8, 8))
AZUL_T = ("azul_t", gastado("#3f5a70", "#4a3828", 0.8, 8))
VIDRIO = "#9fb8b4"
ROJO_V = ("rojo_v", gastado("#a8442f", "#5a3628", 0.65, 6))        # tambor pintado


def tornillos(A, pts, eje=(0, -1, 0), r=0.007):
    for p in pts: A[ACERO].cil(p, tuple(p[k] + eje[k] * 0.004 for k in range(3)), r)


def patas(A, w, d, h=0.03, r=0.022):
    for x in (-w, w):
        for y in (-d, d): A[GOMA].cil((x, y, 0), (x, y, h), r)


def quirofano(A):
    """lámpara de pabellón: cinco focos en su plato, el brazo doblado encima y la base de techo"""
    A[BLANCO].cil((0, 0, 0.05), (0, 0, 0.11), 0.27, 0.25).cil((0, 0, 0.11), (0, 0, 0.17), 0.25, 0.12)
    A[ACERO].toro((0, 0, 0.055), 0.272, 0.012, Euler((0, 0, 0)), n=32, m=6); patas(A, 0.17, 0.17, 0.05, 0.014)
    A[NEGRO].cil((0, 0, 0.04), (0, 0, 0.052), 0.245)
    for k in range(5):
        a = k * 2 * PI / 5; x, y = 0.15 * math.cos(a), 0.15 * math.sin(a)
        A[ACERO].cil((x, y, 0.028), (x, y, 0.045), 0.056); A[VIDRIO].cil((x, y, 0.022), (x, y, 0.03), 0.048); A[BLANCO].cil((x, y, 0.1), (x, y, 0.145), 0.05, 0.035)
        for q in range(3): A[NEGRO].caja((x * 1.0, y * 1.0, 0.147 + q * 0.007), (0.05 - q * 0.01, 0.05 - q * 0.01, 0.003), 0, Euler((0, 0, a)))
    A[ACERO].cil((0, 0, 0.16), (0, 0, 0.24), 0.034); A[NEGRO].cil((0, 0, 0.2), (0, 0, 0.225), 0.04)
    A[BLANCO].tubo([(0, 0, 0.23), (0, 0, 0.29), (0.05, 0.02, 0.33), (0.2, 0.05, 0.36)], 0.024, 10); A[ACERO].esf((0.21, 0.05, 0.362), 0.04)
    A[BLANCO].tubo([(0.21, 0.05, 0.39), (0.05, 0.03, 0.43), (-0.16, 0.0, 0.42)], 0.024, 10); A[ACERO].esf((-0.17, 0, 0.42), 0.036)
    A[BLANCO].cil((-0.17, 0, 0.44), (-0.17, 0, 0.485), 0.05, 0.085); A[ACERO].cil((-0.17, 0, 0.485), (-0.17, 0, 0.495), 0.09)
    A[NEGRO].tubo([(-0.17, 0.02, 0.49), (-0.12, 0.09, 0.45), (0.02, 0.13, 0.3), (0.1, 0.2, 0.17)], 0.007, 6)                                     # el cable cortado
    A[COBRE].cil((-0.17, 0.02, 0.49), (-0.172, 0.018, 0.53), 0.003); A[ROJO].cil((-0.17, 0.03, 0.49), (-0.175, 0.04, 0.52), 0.005)
    A[LOZA].caja((0, -0.215, 0.135), (0.1, 0.004, 0.03), 0, RX(0.95)); agarraderas(A, 0.31, 0.12, 0.15)


def autoclave(A):
    """esterilizador de mesa: cilindro a presión con puerta de volante, manómetro y válvula"""
    A[BLANCO].caja((0, 0.01, 0.2), (0.5, 0.4, 0.34), 0.03).caja((0, 0.01, 0.045), (0.46, 0.36, 0.04), 0.01); patas(A, 0.18, 0.14)
    A[ACERO].cil((-0.07, -0.18, 0.21), (-0.07, -0.225, 0.21), 0.142).cil((-0.07, -0.222, 0.21), (-0.07, -0.25, 0.21), 0.128, 0.1)                 # puerta
    for k in range(8):
        a = k * PI / 4 + 0.2; A[FIERRO].cil((-0.07 + 0.132 * math.cos(a), -0.215, 0.21 + 0.132 * math.sin(a)), (-0.07 + 0.132 * math.cos(a), -0.236, 0.21 + 0.132 * math.sin(a)), 0.011)
    A[ACERO].cil((-0.07, -0.25, 0.21), (-0.07, -0.285, 0.21), 0.018); A[NEGRO].toro((-0.07, -0.283, 0.21), 0.066, 0.009, RX(PI / 2), n=24, m=7)
    for k in range(3): a = k * 2 * PI / 3 + 0.5; A[ACERO].cil((-0.07, -0.283, 0.21), (-0.07 + 0.064 * math.cos(a), -0.283, 0.21 + 0.064 * math.sin(a)), 0.006)
    A[FIERRO].caja((-0.225, -0.205, 0.21), (0.03, 0.05, 0.09), 0.006); A[NEGRO].caja((0.17, -0.196, 0.21), (0.12, 0.012, 0.27), 0.005)          # bisagra y tablero
    A[LOZA].cil((0.17, -0.2, 0.3), (0.17, -0.212, 0.3), 0.036); A[ACERO].toro((0.17, -0.212, 0.3), 0.037, 0.005, RX(PI / 2), n=20, m=5); A[ROJO].caja((0.178, -0.214, 0.308), (0.004, 0.003, 0.03), 0, RY(0.8))
    for i, c in enumerate((ROJO, AMBAR, "#4f7a52")): A[c].cil((0.135 + i * 0.035, -0.2, 0.235), (0.135 + i * 0.035, -0.212, 0.235), 0.009)
    A[NEGRO].cil((0.17, -0.2, 0.175), (0.17, -0.225, 0.175), 0.025, 0.021); A[LOZA].caja((0.17, -0.226, 0.187), (0.004, 0.004, 0.016)).caja((0.17, -0.204, 0.115), (0.09, 0.004, 0.04))
    A[COBRE].cil((-0.12, 0.05, 0.37), (-0.12, 0.05, 0.41), 0.014).cil((-0.12, 0.05, 0.41), (-0.12, 0.05, 0.43), 0.022, 0.01); A[ACERO].cil((-0.12, 0.05, 0.4), (-0.06, 0.05, 0.42), 0.005); A[ROJO].esf((-0.055, 0.05, 0.422), 0.011)   # válvula
    A[COBRE].tubo([(0.1, 0.1, 0.37), (0.1, 0.1, 0.41), (0.15, 0.13, 0.42), (0.19, 0.22, 0.38), (0.19, 0.22, 0.1)], 0.009, 7)
    A[ACERO].caja((0.05, -0.02, 0.376), (0.2, 0.2, 0.012), 0.004)                                                                              # bandeja con pinzas
    for i in range(4): A[ACERO].cil((-0.02 + i * 0.035, -0.09, 0.386), (0.0 + i * 0.035, 0.05, 0.386), 0.004).toro((-0.022 + i * 0.035, -0.1, 0.386), 0.01, 0.0025, Euler((0, 0, 0)), n=10, m=4)
    agarraderas(A, 0.31, 0.24, 0.16)


def hielera(A):
    """caja de frío para sueros: plástico con cruz, tapa entreabierta por las correas y frascos entre hielo"""
    w, d, h = 0.48, 0.32, 0.28
    A[AZUL_T].caja((0, 0, h / 2 + 0.01), (w, d, h), 0.028).caja((0, 0, 0.03), (w + 0.012, d + 0.012, 0.03), 0.01)
    A[BLANCO].caja((0, 0, h + 0.022), (w + 0.014, d + 0.014, 0.03), 0.012); A[GOMA].caja((0, 0, h + 0.006), (w - 0.01, d - 0.01, 0.01))
    for x in (-0.15, 0.15):
        A[NEGRO].caja((x, -d / 2 - 0.004, 0.17), (0.036, 0.006, 0.27)).caja((x, 0, h + 0.04), (0.036, d + 0.02, 0.005)).caja((x, d / 2 + 0.004, 0.17), (0.036, 0.006, 0.27)); A[ACERO].caja((x, -d / 2 - 0.012, 0.2), (0.05, 0.012, 0.034), 0.004)
    A[BLANCO].caja((0, -d / 2 - 0.003, 0.15), (0.16, 0.006, 0.16), 0.002); A[ROJO].caja((0, -d / 2 - 0.007, 0.15), (0.04, 0.004, 0.12)); [A[ROJO].caja((q * 0.041, -d / 2 - 0.007, 0.15), (0.04, 0.004, 0.04)) for q in (-1, 1)]
    A[NEGRO].cil((0.2, -d / 2, 0.08), (0.2, -d / 2 - 0.022, 0.08), 0.014); A[LOZA].cil((-0.2, -d / 2 - 0.0, 0.25), (-0.2, -d / 2 - 0.008, 0.25), 0.02); A[ROJO].caja((-0.196, -d / 2 - 0.01, 0.254), (0.003, 0.002, 0.018), 0, RY(0.7))
    A[BLANCO].caja((0.0, 0.02, h + 0.05), (0.2, 0.19, 0.03), 0.008)                                                                            # rejilla con los frascos que no cupieron
    for i in range(4):
        for j in range(3):
            x, y = -0.066 + i * 0.044, -0.03 + j * 0.05; A[VIDRIO].cil((x, y, h + 0.062), (x, y, h + 0.104), 0.015); A[LOZA].cil((x, y, h + 0.072), (x, y, h + 0.092), 0.0157); A[ACERO].cil((x, y, h + 0.104), (x, y, h + 0.116), 0.011); A[(ROJO, AMBAR, AZUL_T)[(i + j) % 3]].cil((x, y, h + 0.116), (x, y, h + 0.119), 0.009)
    agarraderas(A, w / 2 + 0.05, 0.2, 0.15)


def friosuero(A):
    """refrigerador chico de vacunas: puerta de vidrio, sueros adentro, termómetro y compresor atrás"""
    w, d, h = 0.46, 0.42, 0.56
    A[BLANCO].caja((0, 0.03, h - 0.03), (w, d - 0.06, 0.05), 0.012).caja((0, 0.03, 0.09), (w, d - 0.06, 0.12), 0.012).caja((0, d / 2 - 0.02, h / 2), (w, 0.03, h - 0.06), 0.006); patas(A, 0.18, 0.14)
    for s in (-1, 1): A[BLANCO].caja((s * (w / 2 - 0.015), 0.03, h / 2 + 0.03), (0.03, d - 0.06, h - 0.1), 0.006)
    A["#dfe6e2"].caja((0, 0.17, 0.33), (w - 0.06, 0.01, 0.36))
    for z in (0.16, 0.28, 0.4):
        A[ACERO].caja((0, 0.03, z), (w - 0.06, 0.26, 0.006))
        for i in range(6):
            x = -0.155 + i * 0.062; c = (AMBAR, ROJO, VIDRIO, AZUL_T)[(i * 3 + int(z * 100)) % 4]
            if (i + int(z * 100)) % 5: A[VIDRIO].cil((x, -0.05, z + 0.003), (x, -0.05, z + 0.06), 0.019); A[LOZA].cil((x, -0.05, z + 0.016), (x, -0.05, z + 0.044), 0.0197); A[c].cil((x, -0.05, z + 0.06), (x, -0.05, z + 0.075), 0.013)
    for x in (-w / 2 + 0.02, w / 2 - 0.02): A[ACERO].caja((x, -0.155, 0.335), (0.04, 0.022, 0.332), 0.003)                                         # marco de la puerta
    for z in (0.15, 0.52): A[ACERO].caja((0, -0.155, z), (w, 0.024, 0.036), 0.005)
    A[NEGRO].caja((w / 2 - 0.02, -0.182, 0.34), (0.018, 0.018, 0.16), 0.005); tornillos(A, [(w / 2 - 0.02, -0.168, z) for z in (0.2, 0.48)])
    for a in ((-0.12, 0.44), (0.03, 0.3)): A[VIDRIO].cil((a[0], -0.158, a[1]), (a[0] + 0.1, -0.158, a[1] - 0.09), 0.0022)                       # brillo de una rajadura
    A[NEGRO].caja((-0.09, -0.155, 0.09), (0.16, 0.01, 0.06), 0.004); A["#7fd6a4"].caja((-0.11, -0.161, 0.092), (0.09, 0.004, 0.032)); A[ROJO].cil((-0.035, -0.16, 0.092), (-0.035, -0.168, 0.092), 0.009)
    for k in range(5): A[NEGRO].caja((0.12, -0.152, 0.066 + k * 0.012), (0.12, 0.006, 0.005))
    A[NEGRO].cil((-0.08, 0.215, 0.09), (0.08, 0.215, 0.09), 0.055)                                                                              # compresor y serpentín
    for k in range(7): A[FIERRO].cil((-0.17, 0.202, 0.2 + k * 0.045), (0.17, 0.202, 0.2 + k * 0.045), 0.005)
    A[COBRE].tubo([(0.08, 0.215, 0.1), (0.17, 0.215, 0.12), (0.17, 0.205, 0.2)], 0.007, 6)
    A[LOZA].caja((0.02, -0.15, 0.545), (0.2, 0.004, 0.022)); agarraderas(A, 0.29, 0.34, 0.16, 0.02)


def cambiovia(A):
    """palanca de cambio de vía: caja de fundición con su contrapeso, disco de señal y la barra acostada"""
    A[FIERRO].caja((0, 0, 0.02), (0.6, 0.26, 0.036), 0.006); tornillos(A, [(x, y, 0.036) for x in (-0.26, 0.26) for y in (-0.09, 0.09)], (0, 0, 1), 0.018)
    A[VERDE_T].caja((-0.05, 0, 0.12), (0.28, 0.18, 0.17), 0.03).cil((-0.05, -0.09, 0.15), (-0.05, -0.125, 0.15), 0.075).cil((-0.05, 0.09, 0.15), (-0.05, 0.12, 0.15), 0.065)
    tornillos(A, [(-0.05 + 0.058 * math.cos(k * PI / 3), -0.125, 0.15 + 0.058 * math.sin(k * PI / 3)) for k in range(6)])
    A[ACERO].cil((-0.05, -0.14, 0.15), (-0.05, 0.14, 0.15), 0.022)
    A[FIERRO].cil((-0.05, -0.15, 0.15), (0.25, -0.15, 0.3), 0.017).cil((-0.05, -0.165, 0.15), (-0.05, -0.135, 0.15), 0.04); A[ROJO_T].cil((0.12, -0.15, 0.235), (0.25, -0.15, 0.3), 0.021); A[NEGRO].cil((0.24, -0.15, 0.295), (0.3, -0.15, 0.325), 0.024)
    A[FIERRO].cil((-0.05, -0.15, 0.15), (-0.18, -0.15, 0.085), 0.017); A[NARANJO].cil((-0.2, -0.19, 0.08), (-0.2, -0.11, 0.08), 0.07)              # contrapeso
    A[LOZA].caja((-0.2, -0.192, 0.08), (0.06, 0.004, 0.026))
    A[FIERRO].cil((-0.05, 0.02, 0.2), (-0.05, 0.02, 0.43), 0.014); A[ROJO_T].cil((-0.05, 0.012, 0.44), (-0.05, 0.028, 0.44), 0.085); A[LOZA].caja((-0.05, 0.008, 0.44), (0.13, 0.005, 0.034)).caja((-0.05, 0.032, 0.44), (0.13, 0.005, 0.034))   # disco de señal
    A[ACERO].cil((0.09, 0.02, 0.08), (0.33, 0.02, 0.08), 0.02).caja((0.3, 0.02, 0.08), (0.05, 0.03, 0.07), 0.006).cil((0.3, -0.01, 0.08), (0.3, 0.05, 0.08), 0.013)                                                                   # tirante
    A[COBRE].cil((0.0, 0.05, 0.205), (0.0, 0.05, 0.225), 0.012); A[NEGRO].caja((0.02, 0, 0.21), (0.1, 0.12, 0.012), 0.004); agarraderas(A, 0.335, 0.13, 0.15, -0.0)


def tambor(A):
    """tambor chico de bencina con su bomba de manivela y la manguera enrollada"""
    r = 0.19
    A[ROJO_V].cil((0, 0, 0.012), (0, 0, 0.44), r - 0.004)
    for a, b in ((0.012, 0.15), (0.15, 0.3), (0.3, 0.44)): A[ROJO_V].cil((0, 0, a + 0.03), (0, 0, b - 0.03), r + 0.001)   # con los vértices lejos de los aros: enterrados en ellos se hornean negros
    for z in (0.012, 0.15, 0.3, 0.44): A[ROJO_V].toro((0, 0, z), r, 0.011, Euler((0, 0, 0)), n=32, m=7)
    A[ROJO_V].cil((0, 0, 0.43), (0, 0, 0.441), r - 0.035); A[ACERO].cil((-0.1, 0.06, 0.44), (-0.1, 0.06, 0.456), 0.026)
    A[AMARILLO].cil((0.05, 0, 0.44), (0.05, 0, 0.475), 0.032).caja((0.05, 0, 0.525), (0.1, 0.075, 0.1), 0.02).cil((0.05, -0.04, 0.525), (0.05, -0.065, 0.525), 0.05)
    A[ACERO].cil((0.05, -0.06, 0.525), (0.05, -0.095, 0.525), 0.01).cil((0.05, -0.09, 0.525), (-0.03, -0.09, 0.575), 0.009); A[NEGRO].cil((-0.03, -0.085, 0.575), (-0.03, -0.15, 0.575), 0.015)
    A[ACERO].tubo([(0.1, 0, 0.54), (0.15, 0, 0.54), (0.165, 0, 0.51)], 0.014, 8)
    A[GOMA].tubo([(0.165, 0, 0.51), (0.2, -0.02, 0.42), (0.215, -0.05, 0.3), (0.17, -0.14, 0.2), (0.02, -0.215, 0.16), (-0.15, -0.16, 0.18), (-0.205, -0.05, 0.24)], 0.013, 8)
    A[GOMA].tubo([(-0.205, -0.05, 0.24), (-0.18, 0.12, 0.27), (0.0, 0.212, 0.26), (0.18, 0.11, 0.22), (0.2, -0.06, 0.13), (0.09, -0.19, 0.09)], 0.013, 8); A[ACERO].cil((0.09, -0.19, 0.09), (0.03, -0.215, 0.08), 0.016, 0.01)
    A[AMARILLO].caja((0, -r - 0.004, 0.36), (0.13, 0.006, 0.09), 0.001); A[NEGRO].caja((0, -r - 0.009, 0.36), (0.07, 0.003, 0.05), 0, RY(PI / 4))
    agarraderas(A, 0.24, 0.24, 0.15)
    for s in (-1, 1): A[FIERRO].caja((s * 0.192, 0, 0.24), (0.012, 0.2, 0.036), 0.003)


def radiobase(A):
    """radio de base de onda larga: frente con dial, perillas, vúmetro, parlante y micrófono de mano"""
    w, d, h = 0.54, 0.32, 0.3
    A[CAJA].caja((0, 0.01, h / 2 + 0.025), (w, d, h), 0.014); patas(A, 0.22, 0.12); A[NEGRO].caja((0, -d / 2 + 0.004, h / 2 + 0.025), (w - 0.03, 0.014, h - 0.03), 0.004)
    A["#e0c98a"].caja((-0.06, -0.166, 0.255), (0.24, 0.006, 0.05), 0.002); A[ROJO].caja((-0.03, -0.171, 0.255), (0.003, 0.003, 0.046))
    for i in range(12): A[NEGRO].caja((-0.165 + i * 0.019, -0.17, 0.264), (0.002, 0.002, 0.012 + 0.012 * (i % 3 == 0)))
    A[ACERO].cil((-0.06, -0.16, 0.165), (-0.06, -0.186, 0.165), 0.05, 0.046); A[NEGRO].cil((-0.06, -0.186, 0.165), (-0.06, -0.19, 0.165), 0.036); A[ACERO].cil((-0.035, -0.186, 0.18), (-0.035, -0.205, 0.18), 0.008)
    for i, (x, z) in enumerate(((-0.17, 0.19), (-0.17, 0.12), (0.04, 0.19), (0.04, 0.12), (-0.17, 0.065), (-0.11, 0.065), (-0.05, 0.065), (0.01, 0.065))): A[ACERO if i < 4 else FIERRO].cil((x, -0.162, z), (x, -0.182, z), 0.019 if i < 4 else 0.011, 0.016 if i < 4 else 0.009); A[LOZA].caja((x, -0.183, z + 0.009), (0.003, 0.003, 0.009))
    A[LOZA].caja((0.17, -0.166, 0.262), (0.09, 0.006, 0.05), 0.002); A[ROJO].caja((0.177, -0.171, 0.26), (0.002, 0.002, 0.036), 0, RY(0.5)); A[AMBAR].cil((0.09, -0.162, 0.275), (0.09, -0.174, 0.275), 0.009); A["#4f7a52"].cil((0.09, -0.162, 0.245), (0.09, -0.174, 0.245), 0.009)
    A[ACERO].cil((0.165, -0.16, 0.135), (0.165, -0.17, 0.135), 0.078)                                                                          # parlante
    for k in range(7): A[NEGRO].caja((0.165, -0.171, 0.081 + k * 0.018), (2 * math.sqrt(max(0.0001, 0.072 ** 2 - (0.054 - k * 0.018) ** 2)), 0.004, 0.007))
    for k in range(9): A[NEGRO].caja((-0.16 + k * 0.04, 0.03, h + 0.026), (0.018, 0.2, 0.004))
    A[FIERRO].tubo([(-0.2, -0.02, h + 0.02), (-0.2, -0.02, h + 0.05), (0.2, -0.02, h + 0.05), (0.2, -0.02, h + 0.02)], 0.008, 7)
    A[NEGRO].caja((-0.255, -0.2, 0.17), (0.05, 0.034, 0.08), 0.012).tubo([(-0.255, -0.2, 0.13), (-0.25, -0.21, 0.08), (-0.2, -0.215, 0.04), (-0.14, -0.2, 0.05), (-0.11, -0.17, 0.045)], 0.006, 6)       # micrófono
    A[ACERO].cil((0.2, 0.17, 0.27), (0.2, 0.2, 0.27), 0.016); A[COBRE].cil((0.2, 0.2, 0.27), (0.2, 0.215, 0.27), 0.005); A[NEGRO].caja((-0.08, 0.175, 0.15), (0.24, 0.03, 0.14), 0.006)
    A[LOZA].caja((-0.21, -0.166, 0.3), (0.07, 0.004, 0.014)); tornillos(A, [(x, -0.166, z) for x in (-0.245, 0.245) for z in (0.045, 0.305)]); agarraderas(A, 0.32, 0.2, 0.16)


def repetidor(A):
    """repetidora de señal: gabinete con aletas, dos baterías amarradas y la antena de cuadro plegada"""
    A[BLANCO].caja((0, 0.03, 0.24), (0.36, 0.2, 0.4), 0.014); A[FIERRO].caja((0, 0.02, 0.02), (0.56, 0.3, 0.036), 0.006)
    for k in range(9): A[ACERO].caja((-0.14 + k * 0.035, 0.145, 0.25), (0.008, 0.05, 0.32), 0.002)
    A[BLANCO].caja((0.0, -0.078, 0.25), (0.3, 0.02, 0.33), 0.008); A[NEGRO].caja((0.12, -0.094, 0.25), (0.024, 0.014, 0.07), 0.004)
    for z in (0.14, 0.36): A[ACERO].cil((-0.155, -0.082, z - 0.025), (-0.155, -0.082, z + 0.025), 0.011)
    A[AMARILLO].caja((-0.03, -0.09, 0.34), (0.12, 0.004, 0.08), 0.001); A[NEGRO].caja((-0.026, -0.094, 0.35), (0.014, 0.003, 0.034), 0, RY(0.5)).caja((-0.034, -0.094, 0.327), (0.014, 0.003, 0.034), 0, RY(0.5))
    for i, c in enumerate(("#4f7a52", "#4f7a52", AMBAR, ROJO)): A[c].cil((-0.08 + i * 0.03, -0.087, 0.2), (-0.08 + i * 0.03, -0.098, 0.2), 0.007)
    for s in (-1, 1):
        A[NEGRO].caja((s * 0.225, 0.02, 0.115), (0.085, 0.19, 0.15), 0.008); A[AZUL_T].caja((s * 0.225, 0.02, 0.18), (0.087, 0.192, 0.024), 0.004)
        for y in (-0.04, 0.08): A[COBRE].cil((s * 0.225, y, 0.19), (s * 0.225, y, 0.208), 0.011)
        A[(ROJO, GOMA)[s > 0]].tubo([(s * 0.225, -0.04, 0.205), (s * 0.23, -0.06, 0.25), (s * 0.2, -0.05, 0.3), (s * 0.18, 0.0, 0.31)], 0.007, 6); A[AMARILLO].caja((s * 0.225, 0.02, 0.115), (0.09, 0.03, 0.156), 0.001)
    for s in (-1, 1): A[ACERO].cil((s * 0.15, 0.0, 0.46), (s * 0.15, 0.09, 0.46), 0.008)
    A[ACERO].cil((-0.26, 0.04, 0.48), (0.26, 0.04, 0.48), 0.012)                                                                               # antena yagi plegada encima
    for i in range(7): x = -0.23 + i * 0.077; A[ACERO].cil((x, 0.04 - 0.11 + i * 0.006, 0.494), (x, 0.04 + 0.11 - i * 0.006, 0.494), 0.005)
    A[NEGRO].caja((0.0, 0.04, 0.5), (0.05, 0.05, 0.03), 0.006).tubo([(0, 0.02, 0.5), (0.03, -0.06, 0.48), (0.05, -0.09, 0.43), (0.09, -0.08, 0.42)], 0.007, 6)
    for k in range(3): A[GOMA].toro((0.05, -0.105 - k * 0.008, 0.09), 0.05 - k * 0.004, 0.007, RX(PI / 2), n=20, m=6)
    agarraderas(A, 0.32, 0.22, 0.16, 0.02)


def estufapar(A):
    """estufa a parafina de casa: cuerpo redondeado, reja, mecha con su malla y estanque al costado"""
    A[FIERRO].caja((0, 0, 0.03), (0.5, 0.3, 0.03), 0.01); patas(A, 0.2, 0.11, 0.02)
    A[NARANJO].caja((0, 0.02, 0.09), (0.46, 0.26, 0.1), 0.02).caja((0, 0.115, 0.29), (0.46, 0.03, 0.32), 0.01).caja((0, 0.01, 0.465), (0.48, 0.27, 0.035), 0.014)
    for s in (-1, 1): A[NARANJO].caja((s * 0.215, 0.01, 0.29), (0.035, 0.24, 0.32), 0.012)
    A[ACERO].caja((-0.03, 0.09, 0.29), (0.33, 0.01, 0.29), 0.004)                                                                              # reflector
    A[NEGRO].cil((-0.03, 0.0, 0.14), (-0.03, 0.0, 0.18), 0.075); A[AMBAR].cil((-0.03, 0.0, 0.18), (-0.03, 0.0, 0.33), 0.058)
    for k in range(6): A[FIERRO].toro((-0.03, 0.0, 0.19 + k * 0.026), 0.061, 0.004, Euler((0, 0, 0)), n=24, m=5)
    for k in range(10): a = k * PI / 5; A[FIERRO].cil((-0.03 + 0.062 * math.cos(a), 0.062 * math.sin(a), 0.18), (-0.03 + 0.062 * math.cos(a), 0.062 * math.sin(a), 0.33), 0.003)
    A[FIERRO].cil((-0.03, 0, 0.33), (-0.03, 0, 0.35), 0.066, 0.05)
    for k in range(9): A[ACERO].cil((-0.19 + k * 0.04, -0.112, 0.14), (-0.19 + k * 0.04, -0.112, 0.45), 0.0045)                                # reja
    for z in (0.15, 0.295, 0.44): A[ACERO].cil((-0.2, -0.112, z), (0.2, -0.112, z), 0.006)
    A[CAJA].caja((0.165, 0.03, 0.27), (0.07, 0.15, 0.24), 0.012); A[ACERO].cil((0.165, 0.03, 0.39), (0.165, 0.03, 0.41), 0.022)
    A[NEGRO].cil((0.1, -0.11, 0.09), (0.1, -0.138, 0.09), 0.028, 0.024); A[LOZA].caja((0.1, -0.14, 0.102), (0.004, 0.004, 0.018)).caja((-0.1, -0.112, 0.09), (0.12, 0.004, 0.03)); A[ROJO].cil((0.17, -0.11, 0.09), (0.17, -0.122, 0.09), 0.011)
    for k in range(8): A[NEGRO].caja((-0.14 + k * 0.04, 0.0, 0.484), (0.018, 0.16, 0.004))
    A[ACERO].cil((0.02, 0.03, 0.485), (0.02, 0.03, 0.555), 0.055, 0.05).cil((0.02, 0.03, 0.555), (0.02, 0.03, 0.565), 0.052, 0.02); A[NEGRO].esf((0.02, 0.03, 0.572), 0.01).tubo([(0.066, 0.03, 0.54), (0.1, 0.03, 0.535), (0.1, 0.03, 0.5), (0.068, 0.03, 0.5)], 0.006, 6)   # la tetera que nadie sacó
    agarraderas(A, 0.29, 0.3, 0.15)


def purificador(A):
    """purificador de aire de laboratorio: cajón con prefiltro a la vista, turbina arriba y mangas de salida"""
    w, d = 0.42, 0.34
    A[VERDE_H].caja((0, 0.01, 0.22), (w, d, 0.38), 0.02).caja((0, 0.01, 0.43), (w - 0.04, d - 0.04, 0.05), 0.014); patas(A, 0.16, 0.12, 0.035, 0.026)
    A[ACERO].caja((0, -d / 2 + 0.006, 0.22), (0.34, 0.016, 0.3), 0.004)
    for k in range(17): A["#b9b19c"].caja((-0.144 + k * 0.018, -d / 2 - 0.004, 0.22), (0.007, 0.016, 0.25), 0, Euler((0, 0, 0.35 if k % 2 else -0.35)))      # filtro plegado, sucio abajo
    for k in range(17): A["#6b6250"].caja((-0.144 + k * 0.018, -d / 2 - 0.0055, 0.125), (0.0075, 0.016, 0.06), 0, Euler((0, 0, 0.35 if k % 2 else -0.35)))
    for z in (0.075, 0.365): A[ACERO].caja((0, -d / 2 - 0.006, z), (0.35, 0.022, 0.024), 0.004)
    for x in (-0.163, 0.163): A[ACERO].caja((x, -d / 2 - 0.006, 0.22), (0.024, 0.02, 0.264), 0.003); A[NEGRO].caja((x, -d / 2 - 0.022, 0.22), (0.02, 0.012, 0.05), 0.004)
    A[NEGRO].cil((0, 0.01, 0.45), (0, 0.01, 0.52), 0.13); A[ACERO].toro((0, 0.01, 0.522), 0.125, 0.008, Euler((0, 0, 0)), n=32, m=6)
    for k in range(9): a = k * 2 * PI / 9; A[FIERRO].caja((0.062 * math.cos(a), 0.01 + 0.062 * math.sin(a), 0.518), (0.1, 0.022, 0.004), 0, Euler((0.45, 0, a)))
    for r in (0.045, 0.085): A[ACERO].toro((0, 0.01, 0.53), r, 0.003, Euler((0, 0, 0)), n=28, m=4)
    for k in range(4): a = k * PI / 4; A[ACERO].cil((-0.125 * math.cos(a), 0.01 - 0.125 * math.sin(a), 0.53), (0.125 * math.cos(a), 0.01 + 0.125 * math.sin(a), 0.53), 0.003)
    A[ACERO].cil((0, 0.01, 0.52), (0, 0.01, 0.536), 0.026)
    A[NEGRO].caja((0.12, -0.155, 0.432), (0.11, 0.012, 0.034), 0.003); A["#7fd6a4"].caja((0.1, -0.162, 0.432), (0.05, 0.003, 0.018)); A[ROJO].cil((0.15, -0.16, 0.432), (0.15, -0.168, 0.432), 0.008); A[LOZA].caja((-0.11, -0.153, 0.432), (0.12, 0.004, 0.022))
    for s in (-1, 1):
        A[ACERO].cil((s * 0.09, 0.17, 0.32), (s * 0.09, 0.21, 0.32), 0.05)
        for k in range(5): A[CAJA].toro((s * 0.09, 0.212 + k * 0.012, 0.32 - k * k * 0.0025), 0.047, 0.009, RX(PI / 2 + k * 0.12), n=20, m=6)
    agarraderas(A, 0.27, 0.3, 0.16)


PIEZAS = {f.__name__: f for f in (prensa, genchico, torno, miras, quirofano, autoclave, hielera, friosuero, cambiovia, tambor, radiobase, repetidor, estufapar, purificador)}
TOPE = 8000

if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    cual = argv[0].split(",") if argv else ["todas"]; sal = os.path.abspath(argv[1] if len(argv) > 1 else "modelos"); foto = os.path.abspath(argv[2]) if len(argv) > 2 else ""
    for nombre, fn in PIEZAS.items():
        if "todas" not in cual and nombre not in cual: continue
        bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear()
        L.TEXTURA = 1024; L.LADOS = {"color": 512, "relieve": 256, "material": 256}; L.BISEL = 0.005
        L.HUESOS, L.ORDEN = {"arma": (None, (0, 0, 0))}, ["arma"]
        A = Pieza(); fn(A); A.cierra()
        datos = L.terminar(os.path.join(sal, "prop_" + nombre + ".glb"), alcance=0.12, desgaste=0.35)
        n = len(datos[3]) // 3; print("PROP %s: %d triangulos (tope %d), %d KB%s" % (nombre, n, TOPE, os.path.getsize(os.path.join(sal, "prop_" + nombre + ".glb")) // 1024, "  SE PASA" if n > TOPE else ""))
        if foto: L.icono(datos[:4], os.path.join(foto, nombre + ".png"), res=(640, 640), desde=(0.5, -1.0, 0.45), margen=1.1)
