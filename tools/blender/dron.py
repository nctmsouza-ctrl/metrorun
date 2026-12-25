# Metrorunners · tools/blender/dron.py — el dron de Rubén (js/juego/intro-dron.js): armado con lo que había en el taller de PM-01.
#   dron      el cuerpo: placas de carbono, batería amarrada con cinta, brazos de aluminio, motores, aros de alambre, patas de tubo y antenas
#   dronojo   la cabeza que gira: cámara y foco en su horquilla. Su origen es el eje, y en el cuerpo va en OJO
# Van en modelos/trajes/ y no en modelos.js: se piden solo cuando hay intro. El frente es +Y (en el juego, -z). Las hélices, las luces y el haz los pone el juego.
# Uso: blender -b -P tools/blender/dron.py -- <dron,dronojo|todas> modelos/trajes [carpeta para fotos]     (o python3 con bpy instalado). Después: npm run trajes prop_dron
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Euler, Vector
import base_lib as B
from base_lib import M, FIERRO, ACERO, INOX, GOMA, NEGRO, COBRE, LATON, PI, RX, RY
from torre import RZ

CARBONO = M("#2a2d30", "polimero", b="#5a554c", k=0.5, esc=16)
CARCASA = M("#6d7067", "pintura", b="#4a3a2c", k=0.6, esc=11)
CINTA = M("#9ba0a0", "tela", True, "#5b5a54", 0.6, 20)          # cinta gris de ducto
NARANJA = M("#c4602a", "tela", True, "#4a2a1a", 0.5, 18)
AZUL = M("#2f5b86", "tela", True, "#1c2c3a", 0.5, 14)            # un pedazo del chaleco de Rubén
REFLEJA = M("#d8dcd2", "reflejo", True, "#8a877a", 0.35, 24)
PVC = M("#c9c5b6", "plastico", True, "#6a5a44", 0.6, 9)
CABLE_R, CABLE_N = M("#8c2f24", "goma"), M("#17191b", "goma")
MOTOR = [(0.33, 0.29), (-0.33, 0.29), (0.33, -0.31), (-0.33, -0.31)]; ALTO = 0.075   # dónde va cada motor (los mismos números, en intro-dron.js)
OJO = (0, 0.215, -0.07)


def dron(A):
    # placas y separadores
    A[CARBONO].caja((0, 0.0, 0.03), (0.2, 0.36, 0.012), 0.012).caja((0, 0.0, -0.032), (0.22, 0.4, 0.012), 0.012)
    for x in (-0.085, 0.085):
        for y in (-0.15, 0, 0.15): A[LATON].cil((x, y, -0.03), (x, y, 0.03), 0.006)
    # carcasa: tapa de otra cosa, con rejilla
    A[CARCASA].caja((0, 0.03, 0.0), (0.15, 0.27, 0.05), 0.016).caja((0, 0.155, 0.034), (0.13, 0.07, 0.03), 0.014)
    for i in range(5): A[NEGRO].caja((0.076, -0.04 + i * 0.028, 0.0), (0.004, 0.012, 0.03), 0)
    for i in range(5): A[NEGRO].caja((-0.076, -0.04 + i * 0.028, 0.0), (0.004, 0.012, 0.03), 0)
    # batería de herramienta, amarrada
    A[NEGRO].caja((0, -0.045, 0.078), (0.12, 0.2, 0.08), 0.014); A[NARANJA].caja((0, -0.045, 0.121), (0.085, 0.14, 0.008), 0)
    for y in (-0.1, 0.01): A[CINTA].caja((0, y, 0.066), (0.132, 0.038, 0.122), 0.012)
    A[CABLE_R].tubo([(0.03, 0.06, 0.09), (0.05, 0.1, 0.1), (0.05, 0.13, 0.06), (0.03, 0.15, 0.04)], 0.006); A[CABLE_N].tubo([(0.0, 0.06, 0.09), (0.015, 0.11, 0.11), (0.02, 0.14, 0.06), (0.01, 0.16, 0.045)], 0.006)
    # brazos, motores y aros
    for i, (x, y) in enumerate(MOTOR):
        s, a = math.copysign(1, x), Vector((math.copysign(0.07, x), math.copysign(0.11, y), 0.0)); b = Vector((x, y, 0.012)); d = (b - a).normalized()
        A[ACERO].cil(a, b, 0.0145); A[CINTA if i != 1 else NARANJA].cil(a + d * 0.12, a + d * 0.165, 0.0185); A[REFLEJA].cil(a + d * 0.2, a + d * 0.232, 0.0165)
        up = Vector((0, 0, 0.02)); A[CABLE_N].tubo([a + up, a + d * 0.1 + up * 1.15, a + d * 0.2 + up, b + up * 0.8], 0.005)
        A[FIERRO].cil((x, y, -0.012), (x, y, 0.026), 0.03); A[INOX].cil((x, y, 0.026), (x, y, 0.056), 0.031, 0.028); A[COBRE].cil((x, y, 0.028), (x, y, 0.034), 0.0325)
        A[NEGRO].cil((x, y, 0.056), (x, y, ALTO + 0.014), 0.007); A[LATON].cil((x, y, ALTO + 0.008), (x, y, ALTO + 0.02), 0.011, 0.007)
        A[FIERRO].toro((x, y, ALTO - 0.012), 0.205, 0.0055, n=30, m=5)
        for k in range(3):
            g = math.atan2(y, x) + (k - 1) * 1.15; A[FIERRO].cil((x + math.cos(g) * 0.028, y + math.sin(g) * 0.028, 0.0), (x + math.cos(g) * 0.205, y + math.sin(g) * 0.205, ALTO - 0.012), 0.0042)
    # patas de tubo, con espuma en la punta
    for s in (-1, 1):
        for y in (-0.12, 0.1): A[PVC].cil((s * 0.085, y, -0.035), (s * 0.165, y * 1.15, -0.2), 0.0095)
        A[PVC].cil((s * 0.165, -0.21, -0.2), (s * 0.165, 0.18, -0.2), 0.0105)
        for y in (-0.19, 0.16): A[GOMA].cil((s * 0.165, y - 0.03, -0.2), (s * 0.165, y + 0.03, -0.2), 0.0175)
    # receptor, antenas, parlante chico y el trapo azul que flamea quieto en la antena
    A[NEGRO].caja((0, -0.19, 0.005), (0.1, 0.05, 0.05), 0.012)
    for s in (-1, 1): A[GOMA].cil((s * 0.035, -0.2, 0.02), (s * 0.085, -0.265, 0.26), 0.0055, 0.003); A[NEGRO].cil((s * 0.035, -0.2, 0.015), (s * 0.044, -0.212, 0.06), 0.009)
    A[AZUL].caja((0.07, -0.268, 0.19), (0.012, 0.06, 0.03), 0, Euler((0.3, 0.2, 0.1))).toro((0.071, -0.246, 0.2), 0.008, 0.005, n=8, m=4)
    # soporte de la cabeza
    A[ACERO].caja((0, 0.2, -0.018), (0.07, 0.05, 0.02), 0).cil((0, OJO[1], -0.045), (0, OJO[1], -0.02), 0.018)
    # cadenita dorada: es de Rubén
    for i in range(13):
        t = i / 12; x = -0.05 + 0.1 * t; A[LATON].toro((x, 0.182, -0.046 - 0.055 * math.sin(t * PI)), 0.0075, 0.0022, Euler((PI / 2 if i % 2 else 0, 0, 0)), n=7, m=4)


def dronojo(A):
    # horquilla
    A[ACERO].cil((0, 0, 0.03), (0, 0, 0.05), 0.016).caja((0, 0, 0.028), (0.19, 0.026, 0.01), 0)
    for s in (-1, 1): A[ACERO].caja((s * 0.092, 0, -0.012), (0.008, 0.028, 0.085), 0); A[NEGRO].cil((s * 0.086, 0, -0.03), (s * 0.106, 0, -0.03), 0.014)
    # foco de faena: tarro, borde de goma y aletas
    A[CARCASA].torno([(0, -0.045), (0.04, -0.045), (0.05, -0.02), (0.057, 0.04), (0.05, 0.04), (0.042, 0.012), (0, 0.006)], (0.025, 0, -0.03), n=20, rot=RX(-PI / 2))
    A[GOMA].toro((0.025, 0.04, -0.03), 0.055, 0.007, RX(PI / 2), n=20, m=6); A[INOX].torno([(0, 0.008), (0.04, 0.014), (0.049, 0.036)], (0.025, 0, -0.03), n=20, rot=RX(-PI / 2))
    for i in range(4): A[NEGRO].caja((0.025, -0.05 - i * 0.008, -0.03), (0.07 - i * 0.006, 0.003, 0.07 - i * 0.006), 0)
    # cámara: caja con cinta y el lente
    A[NEGRO].caja((-0.052, 0.0, -0.026), (0.056, 0.085, 0.062), 0.012); A[CINTA].caja((-0.052, -0.012, -0.026), (0.06, 0.022, 0.066), 0.012)
    A[NEGRO].cil((-0.052, 0.04, -0.026), (-0.052, 0.066, -0.026), 0.0235, 0.0255); A[INOX].toro((-0.052, 0.066, -0.026), 0.023, 0.003, RX(PI / 2), n=16, m=4)
    A[M("#0d1a24", "acero")].esf((-0.052, 0.054, -0.026), (0.02, 0.012, 0.02))
    A[CABLE_N].tubo([(-0.052, -0.04, -0.02), (-0.05, -0.07, 0.0), (-0.02, -0.05, 0.035), (0, -0.01, 0.045)], 0.004)


if __name__ == "__main__": B.principal({"dron": dron, "dronojo": dronojo}, (), {"dron": 6500, "dronojo": 2000})
