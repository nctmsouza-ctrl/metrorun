# Metrorunners · tools/blender/piezas.py — las piezas con nombre que se cargan hasta PM-01: prensa, generador, torno y caja de miras (js/config-piezas.js).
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
    A[AMBAR].cil((-0.062 * 0.71, 0.064, 0.6), (-0.044, 0.064, 0.7), 0.024, 0.032); A[ROJO].cil((-0.044, 0.064, 0.7), (-0.044, 0.064, 0.714), 0.035)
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


PIEZAS = {f.__name__: f for f in (prensa, genchico, torno, miras)}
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
