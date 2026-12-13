# Metrorunners · tools/blender/base.py — mobiliario de la base PM-01: patio, dormitorios, comedor, despensa y huerto (taller, obra, radio y clínica: base2.py).
# Uso (desde la raíz del repo; carpetas con ruta completa):
#   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P tools/blender/base.py -- <pieza,pieza|todas> <carpeta .glb> [carpeta para fotos de control]
#   luego: npm run modelos
# Sale modelos/prop_<id>.glb, en metros. Frente hacia -Y (en el juego: +z), arriba +Z, apoyado en z=0. Topes: GRANDE y TOPE, al final.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base_lib import *


# ------------------------------------------------------------------ patio central
def estufa(A):
    """estufa de tambor con su chimenea hasta el cielo, tetera, leñero y balde de ceniza (boca hacia el frente)"""
    TAM, CANO, HOLLIN = PI_("#2d3032", "#74452a", 1.0, 2.6), PI_("#3a3d3f", "#7a4a2c", 0.9, 2.0), M("#110e0c", "pano")
    A[M("#5f5a54", "pano", b="#2a2624", k=0.8)].caja((0, 0, 0.12), (1.05, 1.05, 0.24))
    for i in range(4):   # ladrillos refractarios
        for j in range(2): A[M("#8f6a52", "pano", b="#3a2c26", k=0.9, esc=9)].caja((-0.39 + i * 0.26, -0.26 + j * 0.52, 0.27), (0.245, 0.505, 0.06))
    for a in (0.5, 2.6, 4.7): A[FIERRO].caja((math.cos(a) * 0.27, math.sin(a) * 0.27, 0.34), (0.07, 0.07, 0.1), 0, RZ(a))
    A[TAM].torno([(0, 0.38), (0.35, 0.38), (0.36, 0.4), (0.36, 0.66), (0.373, 0.675), (0.373, 0.695), (0.36, 0.71), (0.36, 0.95), (0.373, 0.965), (0.373, 0.985), (0.36, 1.0), (0.36, 1.24), (0.35, 1.26), (0, 1.26)], n=20)
    for z in (0.592, 0.848): A[TAM].caja((0, -0.37, z), (0.36, 0.11, 0.046))                       # marco de la boca
    for x in (-0.158, 0.158): A[TAM].caja((x, -0.37, 0.72), (0.046, 0.11, 0.3))
    A[HOLLIN].caja((0, -0.33, 0.72), (0.28, 0.02, 0.22))
    for x in (-0.09, -0.03, 0.03, 0.09): A[FIERRO].cil((x, -0.415, 0.615), (x, -0.415, 0.7), 0.007)   # parrilla
    A[TAM].caja((0.272, -0.563, 0.72), (0.34, 0.022, 0.29), 0, RZ(-1.0)); A[FIERRO].tubo([(0.33, -0.7, 0.66), (0.37, -0.69, 0.72), (0.33, -0.7, 0.78)], 0.009)   # puerta abierta
    for z in (0.64, 0.8): A[FIERRO].cil((0.185, -0.425, z - 0.025), (0.185, -0.425, z + 0.025), 0.013)
    A[FIERRO].caja((0, -0.362, 0.5), (0.2, 0.014, 0.05)).cil((0.05, -0.37, 0.5), (0.05, -0.395, 0.5), 0.012)   # tiro de aire
    A[FIERRO].cil((0, 0, 1.26), (0, 0, 1.285), 0.39).cil((-0.12, -0.1, 1.285), (-0.12, -0.1, 1.292), 0.11)
    K = M("#3f5d6a", "loza", b="#17191a", k=0.5, esc=18)                                             # tetera esmaltada
    A[K].torno([(0, 1.29), (0.1, 1.29), (0.125, 1.33), (0.125, 1.41), (0.09, 1.455), (0.035, 1.465), (0, 1.465)], (0.14, 0.08, 0), n=12).tubo([(0.25, 0.08, 1.35), (0.31, 0.08, 1.4), (0.335, 0.08, 1.46)], 0.014)
    A[NEGRO].esf((0.14, 0.08, 1.475), 0.016).tubo([(0.06, 0.08, 1.44), (0.075, 0.08, 1.55), (0.205, 0.08, 1.55), (0.22, 0.08, 1.44)], 0.008)
    A[CANO].cil((0, 0.2, 1.27), (0, 0.2, 5.25), 0.075).cil((0, 0.2, 5.15), (0, 0.2, 5.21), 0.2)   # el cielo queda a 5,21 de la tarima
    for z in (1.31, 2.2, 3.1, 4.0): A[CANO].cil((0, 0.2, z), (0, 0.2, z + 0.035), 0.085)
    A[FIERRO].cil((-0.11, 0.2, 1.85), (0.13, 0.2, 1.85), 0.007).tubo([(0.13, 0.2, 1.85), (0.16, 0.2, 1.82), (0.16, 0.2, 1.76)], 0.007)   # regulador de tiro
    for y in (-0.2, 0.2): A[FIERRO].tubo([(-1.27, y, 0.56), (-1.27, y, 0.03), (-0.63, y, 0.03), (-0.63, y, 0.56)], 0.014)                   # leñero
    R = random.Random(4)
    for fila, n in ((0, 4), (1, 3), (2, 3)):
        for i in range(n):
            r = R.uniform(0.062, 0.08); x = -1.18 + (0.5 * (fila % 2) + i) * 0.155; tronco(A, (x, -0.3 - R.uniform(0, 0.05), 0.105 + fila * 0.135), (x + R.uniform(-0.02, 0.02), 0.3, 0.105 + fila * 0.135), r)
    A[MA("#b89466", "y", 0.3)].caja((-0.9, -0.02, 0.5), (0.13, 0.56, 0.07), 0, Euler((0, 0.5, 0.06))).caja((-1.04, 0.0, 0.5), (0.11, 0.5, 0.06), 0, Euler((0, -0.3, -0.05)))   # astillas
    CEN = PI_("#6a7074", "#5a3c26", 0.6, 7); A[CEN].torno([(0, 0), (0.12, 0), (0.15, 0.27), (0, 0.27)], (0.8, -0.28, 0), n=12); A[M("#8a8782", "pano", b="#3a3836", k=0.9, esc=30)].cil((0.8, -0.28, 0.262), (0.8, -0.28, 0.275), 0.142)
    A[FIERRO].tubo([(0.65, -0.28, 0.25), (0.68, -0.28, 0.42), (0.92, -0.28, 0.42), (0.95, -0.28, 0.25)], 0.006).cil((0.84, -0.3, 0.27), (0.9, -0.36, 0.62), 0.008)
    A[FIERRO].cil((0.5, -0.56, 0.0), (0.44, -0.39, 0.98), 0.008).tubo([(0.44, -0.39, 0.98), (0.43, -0.36, 1.02), (0.45, -0.33, 1.0)], 0.008)   # atizador


def sillon(A):
    """sofá recuperado de tres cuerpos: cojines hundidos, parche de cinta, manta y un cojín suelto"""
    T1, T2, T3 = TE("#4f5d5a"), TE("#46524f", 0.6), TE("#566360", 0.35)
    for x in (-1.08, 1.08):
        for y in (-0.33, 0.33): A[MA("#3a2c22", "z")].caja((x, y, 0.045), (0.07, 0.07, 0.09))
    cojin(A[T2], (0, 0.02, 0.2), (2.3, 0.84, 0.24), 0.04); cojin(A[T2], (0, 0.37, 0.56), (2.3, 0.15, 0.78), 0.06, RX(-0.1))
    for s in (-1, 1): cojin(A[T2], (s * 1.07, -0.02, 0.44), (0.24, 0.84, 0.5), 0.1)
    for i, x in enumerate((-0.63, 0.0, 0.63)):
        cojin(A[T1], (x, -0.06, 0.4 - 0.012 * (i == 1)), (0.625, 0.7, 0.17), 0.07, RX(0.03), 3)
        cojin(A[T3 if i != 2 else T1], (x, 0.24, 0.72), (0.62, 0.2, 0.46), 0.085, Euler((-0.2, 0, 0.03 * (i - 1))), 3)
    A[M("#8f9498", "plastico")].caja((-0.55, -0.2, 0.488), (0.2, 0.06, 0.004), 0, RZ(0.5)).caja((-0.57, -0.19, 0.489), (0.17, 0.06, 0.004), 0, RZ(-0.6))   # cinta sobre un tajo
    def manta(p, n): return mezcla("#8a5a3e", "#d2c4a0", 1.0 if (p.x * 9) % 1 < 0.16 else 0.0) if abs(math.sin(p.y * 40)) < 0.95 else hexc("#5a3a2a")
    manta.mat = "tela"; manta.liso = True; MT = ("manta", manta)
    cojin(A[MT], (1.07, -0.05, 0.705), (0.34, 0.74, 0.035), 0.016); cojin(A[MT], (1.235, -0.05, 0.5), (0.03, 0.74, 0.44), 0.014); cojin(A[MT], (0.9, -0.05, 0.6), (0.035, 0.7, 0.2), 0.014, RY(0.25))
    cojin(A[TE("#8a4a3c", 0.5)], (-0.72, 0.1, 0.62), (0.4, 0.14, 0.38), 0.065, Euler((-0.35, 0.1, 0.3)), 3)


def carrete(A):
    """carrete de cable como mesa baja: jarros, naipes y una vela en su lata"""
    def tapa(p, n):   # tablas con sus juntas
        t = (p.y * 8.5) % 1; return mezcla(mezcla("#7a5c40", "#5c452f", (math.floor(p.y * 8.5) * 0.37) % 1), "#241a12", 1.0 if t < 0.05 else 0.6 * max(0.0, noise.noise(p * 5)))
    tapa.mat = "maderax"; tapa.liso = False; TP = ("tapa", tapa)
    A[TP].torno([(0, 0), (0.52, 0), (0.52, 0.05), (0, 0.05)], n=24).torno([(0, 0.41), (0.52, 0.41), (0.52, 0.46), (0, 0.46)], n=24); A[MA("#6a5038", "z")].torno([(0.2, 0.05), (0.2, 0.41)], n=16)
    for k in range(6): a = k * PI / 3 + 0.3; A[ACERO].cil((math.cos(a) * 0.3, math.sin(a) * 0.3, 0.46), (math.cos(a) * 0.3, math.sin(a) * 0.3, 0.468), 0.016)
    A[FIERRO].cil((0, 0, 0.455), (0, 0, 0.466), 0.06); A[NEGRO].cil((0, 0, 0.46), (0, 0, 0.468), 0.03)
    jarro(A, 0.18, 0.05, 0.46, "#a8483a"); jarro(A, -0.16, -0.07, 0.46, "#4c7c88")
    for i in range(5): A[M("#d8d2c0" if i % 2 else "#9a3a30", "pano")].caja((-0.05 + i * 0.035, -0.3 + i * 0.012, 0.462 + i * 0.001), (0.06, 0.088, 0.0015), 0, RZ(0.3 - i * 0.22))
    lata(A, 0.02, 0.3, 0.46, "#6a6048", 0.04, 0.07); A[M("#e8dcc0", "loza")].cil((0.02, 0.3, 0.52), (0.02, 0.3, 0.56), 0.012); A[LUZ("#ffd27a")].esf((0.02, 0.3, 0.578), (0.008, 0.008, 0.018))


def banca(A):
    """banca de tablones sobre caballetes (2 m)"""
    for y, c in ((-0.105, "#70543a"), (0.105, "#66492f")): A[MA(c, "x")].caja((0, y, 0.44), (2.0, 0.2, 0.04), 0, RX(0.01 if y > 0 else -0.012))
    for s in (-1, 1):
        for y in (-0.15, 0.15): A[MA("#5a4230", "z")].caja((s * 0.78, y, 0.21), (0.07, 0.045, 0.43), 0, RX(-y * 0.9))
        A[MA("#5a4230", "y")].caja((s * 0.78, 0, 0.4), (0.075, 0.4, 0.045)).caja((s * 0.78, 0, 0.14), (0.045, 0.34, 0.04))
        A[MA("#5a4230", "x")].caja((s * 0.55, 0, 0.27), (0.5, 0.035, 0.04), 0, RY(s * 0.52))
        for y in (-0.105, 0.105): A[ACERO].cil((s * 0.78, y, 0.46), (s * 0.78, y, 0.464), 0.009)


def mesa(A):
    """mesa de comedor de tablones (2,2 × 1,25 m), una pata reforzada con fleje"""
    for i in range(5): A[MA(("#74563a", "#6a4b33", "#7c5e42", "#664830", "#70533a")[i], "x")].caja((0, -0.5 + i * 0.25, 0.8), (2.2, 0.243, 0.04), 0, RX((i - 2) * 0.004))
    for y in (-0.52, 0.52): A[MA("#5a4230", "x")].caja((0, y, 0.72), (1.92, 0.035, 0.12))
    for x in (-0.96, 0, 0.96): A[MA("#5a4230", "y")].caja((x, 0, 0.74), (0.035 if x else 0.06, 1.04, 0.08))
    for sx in (-1, 1):
        for sy in (-1, 1):
            A[MA("#5c442f", "z")].caja((sx * 0.98, sy * 0.52, 0.39), (0.09, 0.09, 0.78)); A[MA("#5a4230", "x")].caja((sx * 0.8, sy * 0.52, 0.56), (0.42, 0.03, 0.05), 0, RY(sx * 0.75))
    A[ACERO].caja((0.98, -0.52, 0.3), (0.1, 0.1, 0.035)).caja((0.98, -0.52, 0.42), (0.1, 0.1, 0.035))
    A[MA("#6a5038", "z")].caja((0.98, -0.572, 0.36), (0.07, 0.014, 0.3))


def vajilla(A):
    """lo que quedó servido: platos de loza, jarros, la olla con su cucharón, pan y una vela"""
    R = random.Random(9)
    for i, (x, y) in enumerate(((-0.6, -0.3), (-0.05, -0.32), (0.55, -0.3), (-0.45, 0.32), (0.35, 0.3))):
        A[M(("#d6d0bc", "#c8ccc4", "#d8cfae")[i % 3], "loza", b="#4a4034", k=0.5, esc=20)].torno([(0, 0), (0.07, 0), (0.115, 0.022), (0.105, 0.024), (0.066, 0.008), (0, 0.008)], (x, y, 0), n=14)
        jarro(A, x + 0.2 + R.uniform(-0.03, 0.03), y + (0.08 if y < 0 else -0.08), 0, ("#5a6f7a", "#a8483a", "#7a8a5c", "#c2b89c")[i % 4])
        if i % 2 == 0: A[ACERO].caja((x - 0.15, y, 0.004), (0.022, 0.17, 0.004), 0, RZ(R.uniform(-0.3, 0.3)))
    OLLA = M("#4a4e52", "aluminio", b="#1a1614", k=0.8, esc=8)
    A[OLLA].torno([(0, 0), (0.15, 0), (0.16, 0.02), (0.16, 0.17), (0.168, 0.18), (0.15, 0.18), (0.148, 0.03), (0, 0.03)], (0.05, 0.0, 0), n=14)
    for s in (-1, 1): A[OLLA].toro((0.05 + s * 0.185, 0, 0.15), 0.03, 0.007, None, n=8, m=4)
    A[M("#7a5a30", "pano", b="#3a2a18", k=0.7, esc=22)].cil((0.05, 0, 0.1), (0.05, 0, 0.115), 0.147); A[ACERO].cil((0.1, 0.03, 0.1), (0.23, 0.12, 0.3), 0.006)
    A[MA("#8a6a48", "x")].caja((-0.72, 0.05, 0.012), (0.3, 0.2, 0.024), 0, RZ(0.2)); cojin(A[M("#b0854a", "pano", True, "#5a3c1c", 0.8, 14)], (-0.72, 0.05, 0.065), (0.2, 0.11, 0.08), 0.038, RZ(0.2), 3)
    A[M("#3c5a44", "plastico", b="#1c2a20", k=0.3)].torno([(0, 0), (0.038, 0), (0.038, 0.17), (0.014, 0.23), (0.014, 0.27), (0, 0.27)], (0.75, 0.1, 0), n=10)
    A[M("#e8dcc0", "loza")].cil((0.4, -0.02, 0), (0.4, -0.02, 0.09), 0.016); A[LATON].cil((0.4, -0.02, 0), (0.4, -0.02, 0.008), 0.04); A[LUZ("#ffd27a")].esf((0.4, -0.02, 0.108), (0.008, 0.008, 0.018))


def tactica(A):
    """mesa de planificación: una puerta vieja sobre caballetes, radio de onda corta, lámpara de brazo y lo que sujeta el mapa (el mapa lo pone el juego)"""
    PU = M("#58625c", "pintura", b="#7a6248", k=0.9, esc=3)
    A[PU].caja((0, 0, 0.795), (2.6, 1.35, 0.05)); A[LATON].cil((1.18, -0.2, 0.74), (1.18, -0.2, 0.77), 0.026).cil((1.18, -0.2, 0.7), (1.18, -0.2, 0.74), 0.012)   # la chapa quedó por debajo
    for s in (-1, 1):   # caballetes
        A[MA("#6a5038", "y")].caja((s * 0.9, 0, 0.74), (0.09, 1.2, 0.06))
        for y in (-0.5, 0.5):
            for d in (-1, 1): A[MA("#5c442f", "z")].caja((s * 0.9 + d * 0.16, y, 0.36), (0.07, 0.045, 0.76), 0, RY(-d * 0.42))
            A[MA("#5c442f", "x")].caja((s * 0.9, y, 0.3), (0.34, 0.03, 0.05))
    RA = PI_("#3c463c", "#6a5038", 0.6, 6)                                                                   # radio de onda corta
    A[RA].caja((0.82, 0.25, 0.99), (0.56, 0.36, 0.34)); A[NEGRO].caja((0.82, 0.065, 0.99), (0.5, 0.012, 0.28))
    A[LUZ("#e8a846")].caja((0.74, 0.057, 1.07), (0.26, 0.006, 0.07)); A[M("#d8d2c0", "plastico")].caja((0.74, 0.054, 1.07), (0.004, 0.004, 0.06), 0, RY(0.5))
    for i in range(4): A[M("#b8b2a0", "plastico")].cil((0.63 + i * 0.075, 0.06, 0.93), (0.63 + i * 0.075, 0.035, 0.93), 0.022 if i == 0 else 0.015)
    for i in range(6): A[M("#15171a", "polimero")].caja((1.0, 0.057, 0.9 + i * 0.035), (0.11, 0.004, 0.012))   # parlante
    A[FIERRO].tubo([(0.62, 0.25, 1.16), (0.64, 0.25, 1.22), (1.0, 0.25, 1.22), (1.02, 0.25, 1.16)], 0.009); A[ACERO].cil((1.05, 0.38, 1.16), (1.1, 0.38, 1.95), 0.005, 0.003)
    A[NEGRO].caja((0.5, -0.12, 0.845), (0.06, 0.1, 0.05), 0, RZ(0.5)).tubo([(0.52, -0.08, 0.84), (0.6, 0.0, 0.83), (0.66, -0.03, 0.83), (0.7, 0.04, 0.84), (0.72, 0.07, 0.9)], 0.007)   # micrófono de mano
    LA = PI_("#3e4844", "#5a4a34", 0.5, 8)                                                                   # lámpara de brazo
    A[LA].cil((-1.05, 0.4, 0.82), (-1.05, 0.4, 0.85), 0.085); A[FIERRO].cil((-1.05, 0.4, 0.85), (-1.12, 0.46, 1.25), 0.009).cil((-1.12, 0.46, 1.25), (-0.74, 0.2, 1.5), 0.009)
    A[LA].cil((-0.76, 0.21, 1.52), (-0.66, 0.12, 1.36), 0.035, 0.11); A[LUZ("#ffdc9a")].cil((-0.668, 0.127, 1.372), (-0.662, 0.122, 1.362), 0.085)
    for (x, y, c) in ((-1.0, -0.48, "#6a6a62"), (0.5, 0.47, "#5a5048")): cojin(A[M(c, "pano", True, "#2a2a28", 0.6, 20)], (x, y, 0.85), (0.11, 0.08, 0.06), 0.028, RZ(x), 3)   # piedras sobre las esquinas del mapa
    jarro(A, -1.02, 0.02, 0.82, "#c2b89c"); A[LATON].cil((0.5, -0.47, 0.82), (0.5, -0.47, 0.875), 0.02).cil((0.5, -0.47, 0.875), (0.5, -0.47, 0.9), 0.013)   # vaina de pisapapeles
    A[M("#c9922e", "madera")].cil((0.62, -0.38, 0.826), (0.8, -0.3, 0.826), 0.004); A[M("#9c3328", "madera")].cil((0.66, -0.44, 0.826), (0.85, -0.42, 0.826), 0.004)
    A[M("#2c3a44", "cuero")].caja((1.02, -0.36, 0.835), (0.24, 0.32, 0.03), 0, RZ(-0.15)); A[M("#d8cfb4", "pano")].caja((1.02, -0.36, 0.852), (0.22, 0.3, 0.004), 0, RZ(-0.15))
    for s in (-1, 1): A[NEGRO].cil((0.95 + s * 0.04, -0.62, 0.86), (0.99 + s * 0.04, -0.5, 0.86), 0.028, 0.022)   # prismáticos
    A[NEGRO].caja((0.97, -0.56, 0.86), (0.05, 0.05, 0.03), 0, RZ(-0.32))


def silla(A):
    """silla de colegio: tubo doblado, asiento y respaldo de terciado"""
    TB, TR = PI_("#3a4a52", "#6e4630", 0.6, 9), MA("#8a6a48", "y", 0.6)
    for s in (-1, 1):
        A[TB].tubo([(s * 0.19, -0.19, 0.0), (s * 0.19, -0.2, 0.43), (s * 0.19, 0.17, 0.44), (s * 0.19, 0.22, 0.6), (s * 0.19, 0.25, 0.88)], 0.011)
        A[TB].tubo([(s * 0.19, 0.24, 0.0), (s * 0.19, 0.19, 0.41)], 0.011); A[GOMA].cil((s * 0.19, -0.19, 0), (s * 0.19, -0.19, 0.02), 0.015).cil((s * 0.19, 0.24, 0), (s * 0.19, 0.24, 0.02), 0.015)
    for y in (-0.16, 0.18): A[TB].cil((-0.19, y, 0.2), (0.19, y, 0.2), 0.008)
    A[TR].caja((0, -0.01, 0.455), (0.42, 0.4, 0.018), 0.012); A[TR].caja((0, 0.245, 0.78), (0.42, 0.016, 0.18), 0.012, RX(-0.12))
    for s in (-1, 1): A[ACERO].cil((s * 0.15, 0.235, 0.78), (s * 0.15, 0.228, 0.78), 0.008)


# ------------------------------------------------------------------ dormitorios
def litera(A):
    """camarote de fierro: dos colchones con sus frazadas, escalera, baranda y lo que cada uno cuelga"""
    TB = PI_("#39424a", "#6e4630", 0.8, 6)
    for x in (-0.95, 0.95):
        for y in (-0.45, 0.45): A[TB].caja((x, y, 0.875), (0.045, 0.045, 1.75)); A[GOMA].caja((x, y, 0.01), (0.055, 0.055, 0.02))
        for z in (0.3, 1.42, 1.72): A[TB].caja((x, 0, z), (0.035, 0.9, 0.035))
    def colchon(p, n): return mezcla("#c8c0b0", "#5a6a7a", 0.8 if (p.x * 14) % 1 < 0.12 else 0.0) if n.z < 0.5 else mezcla("#c8c0b0", "#8a7a5c", 0.6 * max(0.0, noise.noise(p * 4)))
    colchon.mat = "tela"; colchon.liso = True
    for k, (z, col) in enumerate(((0.3, "#4f7872"), (1.42, "#8e5642"))):
        for y in (-0.45, 0.45): A[TB].caja((0, y, z), (1.9, 0.035, 0.05))
        for i in range(7): A[FIERRO].caja((-0.81 + i * 0.27, 0, z), (0.03, 0.9, 0.008))
        cojin(A[("colchon", colchon)], (0, 0, z + 0.1), (1.86, 0.86, 0.14), 0.05)
        cojin(A[TE(col, 0.4)], (0.25 - k * 0.1, -0.01, z + 0.175), (1.34 - k * 0.2, 0.9, 0.035), 0.016, RZ(0.02 - k * 0.05)); cojin(A[TE(col, 0.4)], (0.25, -0.455, z + 0.08), (1.2, 0.02, 0.2), 0.009)
        cojin(A[TE("#d8d2c4", 0.5)], (-0.68, 0.02 - k * 0.06, z + 0.21), (0.42, 0.6, 0.1), 0.048, RZ(0.1 - k * 0.3), 3)
    A[MA("#6a5038", "x")].caja((0, 0.478, 0.95), (1.9, 0.012, 1.1))                                        # terciado hacia el muro
    A[TB].caja((0.2, -0.45, 1.62), (1.5, 0.03, 0.03))                                                       # baranda
    for x in (-0.5, 0.2, 0.9): A[TB].caja((x, -0.45, 1.53), (0.025, 0.025, 0.2))
    for x in (0.5, 0.86): A[TB].cil((x, -0.478, 0.3), (x, -0.478, 1.76), 0.014)                           # escalera
    for z in (0.62, 0.92, 1.22): A[TB].cil((0.5, -0.478, z), (0.86, -0.478, z), 0.011)
    cojin(A[TE("#7a6a4a", 0.6)], (-0.975, -0.2, 1.3), (0.02, 0.34, 0.62), 0.009)                            # toalla colgada
    cojin(A[TE("#5a6248", 0.6)], (-0.99, 0.25, 0.86), (0.13, 0.3, 0.4), 0.06, None, 3); A[M("#3a3a2c", "tela")].tubo([(-0.975, 0.25, 1.06), (-0.985, 0.25, 1.38), (-0.975, 0.3, 1.42)], 0.008)   # bolso
    A[MA("#70543a", "x")].caja((0.5, 0.45, 0.82), (0.5, 0.11, 0.016)); jarro(A, 0.4, 0.44, 0.828, "#a8483a", 0.035, 0.08); A[M("#3a4a5a", "cuero")].caja((0.6, 0.44, 0.845), (0.15, 0.1, 0.035))


def lockers(A):
    """cuatro casilleros de camarín: abolladuras, candados, uno entreabierto con la ropa de alguien, y lo que se guarda arriba"""
    R = random.Random(2); cols = ("#44555a", "#4a5248", "#3e5058", "#50564c")
    for i in range(4):
        x = -1.17 + i * 0.78; C1 = PI_(cols[i], "#6e4630", 0.75, 4 + i); C2 = PI_(mezcla(cols[i], "#ffffff", 0.07), "#6e4630", 0.9, 5 + i)
        for s in (-1, 1): A[FIERRO].caja((x + s * 0.33, 0, 0.05), (0.04, 0.5, 0.1))
        if i != 2:
            A[C1].caja((x, 0.006, 1.0), (0.76, 0.54, 1.8)); A[C2].caja((x, -0.272, 1.0), (0.7, 0.014, 1.72))
            for g in (1.72, 0.32):
                for j in range(5): A[NEGRO].caja((x, -0.281, g + j * 0.03), (0.3, 0.004, 0.012))
            A[NEGRO].caja((x + 0.25, -0.281, 1.02), (0.07, 0.004, 0.16)); A[ACERO].caja((x + 0.25, -0.288, 1.0), (0.022, 0.014, 0.1))
            if i != 1: A[LATON].caja((x + 0.25, -0.292, 0.9), (0.04, 0.016, 0.035)); A[ACERO].toro((x + 0.25, -0.292, 0.925), 0.014, 0.004, RX(PI / 2), n=8, m=4)
            A[M("#d8d2c0", "pano", b="#6a5a44", k=0.6, esc=30)].caja((x - 0.1, -0.281, 1.5), (0.2, 0.004, 0.05), 0, RY(R.uniform(-0.06, 0.06)))
        else:   # abierto: cuerpo hueco
            A[C1].caja((x, 0.268, 1.0), (0.76, 0.016, 1.8))
            for s in (-1, 1): A[C1].caja((x + s * 0.372, 0, 1.0), (0.016, 0.54, 1.8))
            for z in (0.108, 1.892, 1.5): A[C1].caja((x, 0, z), (0.74, 0.53, 0.016))
            A[M("#1b1e20", "pano")].caja((x, 0.255, 1.0), (0.72, 0.006, 1.76))
            A[C2].caja((x - 0.35 + 0.218, -0.27 - 0.274, 1.0), (0.7, 0.014, 1.72), 0, RZ(-0.9))
            cojin(A[TE("#6a5a3a", 0.6)], (x + 0.08, 0.08, 1.12), (0.42, 0.14, 0.66), 0.06, RZ(0.25), 3); A[ACERO].tubo([(x + 0.08, 0.08, 1.45), (x + 0.08, 0.08, 1.49)], 0.006)
            A[M("#c9a23a", "plastico", b="#5a4a2a", k=0.5)].casquete((x - 0.05, 0.02, 1.51), (0.14, 0.17, 0.13), z0=0.0); A[M("#c9a23a", "plastico")].cil((x - 0.05, -0.02, 1.512), (x - 0.05, -0.02, 1.526), 0.17)
            for s in (-1, 1): cojin(A[M("#2a2622", "cuero", True, "#5a4a3a", 0.6, 9)], (x + 0.1 + s * 0.07, 0.02, 0.2), (0.1, 0.27, 0.17), 0.04, RZ(s * 0.12)); cojin(A[M("#2a2622", "cuero", True)], (x + 0.1 + s * 0.07, 0.1, 0.36), (0.1, 0.11, 0.2), 0.04)
    A[CARTON].caja((-1.15, 0.02, 2.05), (0.5, 0.38, 0.3), 0, RZ(0.1)); A[M("#b8a888", "pano")].caja((-1.15, 0.02, 2.201), (0.07, 0.4, 0.003), 0, RZ(0.1))
    cojin(A[TE("#5a6a48", 0.5)], (0.2, 0.0, 2.0), (0.24, 0.5, 0.2), 0.095, RZ(1.4), 3)
    for z, c in ((2.01, "#3a4a5a"), (2.07, "#8a5a48"), (2.12, "#c2b89c")): cojin(A[TE(c, 0.4)], (1.1, 0.02, z), (0.46, 0.34, 0.05), 0.022, RZ(-0.1 + z))


def baul(A):
    """baúl personal con esquineras, correas y una frazada doblada encima"""
    A[MA("#5c422c", "x", 0.7)].caja((0, 0, 0.2), (0.75, 0.5, 0.36)); A[MA("#66492f", "x", 0.7)].caja((0, 0, 0.405), (0.77, 0.52, 0.05))
    for sx in (-1, 1):
        for sy in (-1, 1):
            for z in (0.04, 0.4): A[FIERRO].caja((sx * 0.365, sy * 0.24, z), (0.06, 0.06, 0.06 if z < 0.1 else 0.07))
        A[M("#4a3626", "cuero", b="#2a1c14", k=0.5)].caja((sx * 0.2, 0, 0.215), (0.05, 0.515, 0.435)); A[LATON].caja((sx * 0.2, -0.262, 0.3), (0.06, 0.008, 0.05))
        A[FIERRO].tubo([(sx * 0.38, -0.07, 0.24), (sx * 0.41, -0.06, 0.2), (sx * 0.41, 0.06, 0.2), (sx * 0.38, 0.07, 0.24)], 0.008)
    A[FIERRO].caja((0, -0.257, 0.37), (0.08, 0.012, 0.1)); A[LATON].cil((0, -0.264, 0.35), (0, -0.272, 0.35), 0.012)
    cojin(A[TE("#8a5a48", 0.5)], (0.03, 0.02, 0.475), (0.52, 0.4, 0.085), 0.036, RZ(0.07), 3)


# ------------------------------------------------------------------ comedor, despensa, huerto, agua
def despensa(A):
    """estante de despensa de tablas: latas, frascos, un saco y un cajón de papas"""
    R = random.Random(11); TB = MA("#5c422c", "z", 0.6)
    for s in (-1, 1): A[TB].caja((s * 0.82, 0, 1.05), (0.045, 0.42, 2.1))
    A[MA("#4e3826", "x")].caja((0, 0.2, 1.05), (1.64, 0.012, 2.0))
    for z in (0.18, 0.72, 1.24, 1.74): A[MA("#6a4e36", "x")].caja((0, 0, z), (1.6, 0.42, 0.03))
    for z, n in ((1.255, 9), (1.755, 6)):
        for i in range(n):
            x = -0.7 + i * 0.115 + R.uniform(-0.01, 0.01); lata(A, x, R.uniform(-0.08, -0.02), z, R.choice(("#8c4434", "#5c7252", "#b89a4a", "#6a7a8a")), 0.05, R.choice((0.11, 0.11, 0.13)))
            if i % 3 == 0: lata(A, x + 0.02, 0.09, z, "#8a8f86")
    for i in range(3): lata(A, -0.66 + i * 0.115, -0.05, 1.37, "#8c4434" if i else "#5c7252")
    for i in range(4):   # frascos
        x = 0.42 + i * 0.1; A[M(("#b8a468", "#8a4a3c", "#6a7a4a", "#c8b890")[i], "plastico", True, "#3a3020", 0.3, 20)].torno([(0, 0), (0.042, 0), (0.045, 0.1), (0.035, 0.13), (0, 0.13)], (x, -0.04, 1.255), n=10); A[LATON].cil((x, -0.04, 1.385), (x, -0.04, 1.4), 0.036)
    for i in range(3): A[M("#4a5a3a", "plastico", True)].torno([(0, 0), (0.038, 0), (0.038, 0.19), (0.014, 0.26), (0.014, 0.3), (0, 0.3)], (0.3 + i * 0.13, -0.02, 1.755), n=10)
    cojin(A[TE("#a89870", 0.5)], (-0.4, -0.01, 0.865), (0.62, 0.36, 0.22), 0.1, RZ(0.05), 3); cojin(A[TE("#968660", 0.5)], (-0.36, -0.02, 1.03), (0.56, 0.34, 0.18), 0.085, RZ(-0.08), 3)
    CJ = MA("#8a6e4a", "x", 0.6)                                                                             # cajón de papas
    A[CJ].caja((0.42, -0.01, 0.745), (0.56, 0.36, 0.014))
    for z in (0.8, 0.9): A[CJ].caja((0.42, -0.19, z), (0.56, 0.012, 0.07)).caja((0.42, 0.17, z), (0.56, 0.012, 0.07))
    for s in (-1, 1): A[CJ].caja((0.42 + s * 0.275, -0.01, 0.85), (0.012, 0.36, 0.2))
    for i in range(9): cojin(A[M("#8a6a44", "pano", True, "#4a3a28", 0.8, 30)], (0.24 + (i % 4) * 0.12 + R.uniform(-0.02, 0.02), -0.1 + (i // 4) * 0.1, 0.92 + R.uniform(0, 0.03)), (0.11, 0.08, 0.07), 0.034, RZ(R.uniform(0, 3)))
    A[CARTON].caja((-0.42, 0, 0.36), (0.6, 0.36, 0.3)); A[CARTON].caja((0.3, 0, 0.32), (0.44, 0.34, 0.22), 0, RZ(0.06)); lata(A, 0.68, -0.05, 0.195, "#3f5a4a", 0.085, 0.24)
    for i in range(5): A[M("#d8d2c0", "loza", b="#6a5a44", k=0.3)].cil((-0.1, -0.02, 1.755 + i * 0.012), (-0.1, -0.02, 1.765 + i * 0.012), 0.1 - i * 0.002)   # platos apilados


def hidroponia(A):
    """huerto de tubos: estanque de solución, bomba, tres canales con lechugas y su luz de cultivo"""
    R = random.Random(5); PVC = M("#d2d4cc", "plastico", b="#5a6a4a", k=0.5, esc=5); EST = M("#3b5568", "plastico", b="#1c2a30", k=0.5, esc=3)
    cojin(A[EST], (0, 0, 0.26), (3.7, 0.86, 0.5), 0.05, None, 1); A[EST].caja((0, 0, 0.53), (3.76, 0.92, 0.035)); A[NEGRO].cil((1.4, -0.1, 0.545), (1.4, -0.1, 0.57), 0.11)
    for i in range(7): A[EST].caja((-1.5 + i * 0.5, -0.435, 0.26), (0.05, 0.02, 0.42))
    for s in (-1, 1):
        for y in (-0.3, 0.3): A[FIERRO].caja((s * 1.82, y, 1.48), (0.04, 0.04, 1.9))
        for z in (0.95, 1.47, 1.99, 2.4): A[FIERRO].caja((s * 1.82, 0, z - 0.09 if z < 2.3 else z), (0.035, 0.62, 0.035))
    for t in range(3):
        z = 0.95 + t * 0.52; y = -0.12 + t * 0.12
        A[PVC].cil((-1.86, y, z + 0.01), (1.86, y, z - 0.01), 0.058).cil((1.86, y, z - 0.01), (1.92, y, z - 0.01), 0.066).cil((-1.92, y, z + 0.01), (-1.86, y, z + 0.01), 0.066)
        A[M("#20262a", "goma")].tubo([(1.9, y, z - 0.06), (1.93, y + 0.05, z - 0.3), (1.9, y + 0.1 if t else y, z - 0.5 if t else 0.55)], 0.012)
        for i in range(7):
            x = -1.5 + i * 0.5 + R.uniform(-0.02, 0.02); A[NEGRO].cil((x, y, z + 0.05), (x, y, z + 0.066), 0.04)
            if (i + t) % 5 == 4: continue   # un hueco: la que se comieron
            def hoja(p, n, c=mezcla("#3c8a4a", "#6aa24e", R.random()), x=x, y=y): return mezcla(c, "#c8d89a", max(0.0, 0.5 - Vector((p.x - x, p.y - y)).length * 5))   # cogollo más claro
            hoja.mat = "pano"; hoja.liso = True; g = R.uniform(0.75, 1.15)
            A[("hoja%d_%d" % (t, i), hoja)].torno([(0.012, 0.0), (0.07 * g, 0.045), (0.125 * g, 0.12 * g), (0.105 * g, 0.135 * g), (0.05 * g, 0.075), (0.012, 0.05)], (x, y, z + 0.06), n=7, rot=RZ(R.uniform(0, 1)),
                                               deforma=lambda c: (c.x * (1 + 0.25 * math.sin(math.atan2(c.y, c.x) * 3.5)), c.y * (1 + 0.25 * math.cos(math.atan2(c.y, c.x) * 2.5)), c.z))
    A[NEGRO].caja((-1.5, 0.2, 0.61), (0.22, 0.16, 0.13), 0.02); A[M("#20262a", "goma")].tubo([(-1.5, 0.2, 0.67), (-1.7, 0.2, 0.9), (-1.9, 0.14, 1.6), (-1.9, 0.12, 1.98)], 0.014)   # bomba y subida
    A[PI_("#4a4e52", "#6e4630", 0.5)].caja((0, 0, 2.36), (3.4, 0.16, 0.05)); A[LUZ("#e8c4d2")].caja((0, 0, 2.33), (3.3, 0.1, 0.012))
    for s in (-1, 1): A[FIERRO].cil((s * 1.3, 0, 2.385), (s * 1.3, 0, 2.42), 0.004)
    A[M("#d8cfb4", "pano")].caja((0.6, -0.447, 0.36), (0.2, 0.004, 0.14), 0, RY(0.05))


def bidones(A):
    """tres botellones de agua de 20 litros, uno a medio vaciar"""
    for k, (x, y, lleno) in enumerate(((0, 0, 0.9), (0.46, -0.12, 0.45), (0.22, -0.44, 0.9))):
        def agua(p, n, h=0.42 * lleno): return mezcla("#5f9fb8", "#a8c8cc", 0.0 if p.z < h else 0.85)
        agua.mat = "plastico"; agua.liso = True
        A[("bidon%d" % k, agua)].torno([(0, 0), (0.125, 0), (0.135, 0.015), (0.135, 0.12), (0.128, 0.13), (0.135, 0.14), (0.135, 0.25), (0.128, 0.26), (0.135, 0.27), (0.135, 0.33), (0.1, 0.39), (0.035, 0.42), (0.035, 0.45), (0, 0.45)], (x, y, 0), n=14)
        A[M("#246a92", "plastico")].cil((x, y, 0.44), (x, y, 0.475), 0.04)
    A[M("#d8cfb4", "pano")].caja((0, -0.136, 0.2), (0.1, 0.004, 0.07))


def sacos(A):
    """tramo de 2 m de sacos de arena, tres hiladas trabadas"""
    R = random.Random(7)
    for fila in range(3):
        for x, w in (((-0.67, 0.66), (0, 0.66), (0.67, 0.66)) if fila != 1 else ((-0.835, 0.33), (-0.335, 0.66), (0.335, 0.66), (0.835, 0.33))):
            cojin(A[TE(R.choice(("#86785c", "#76684f", "#8e8264", "#6e6248")), 0.7)], (x + R.uniform(-0.015, 0.015), R.uniform(-0.02, 0.02), 0.11 + fila * 0.2), (w, 0.36, 0.215), 0.092, Euler((R.uniform(-0.04, 0.04), R.uniform(-0.03, 0.03), R.uniform(-0.05, 0.05))), 3)
    cojin(A[TE("#7e7054", 0.7)], (0.3, -0.33, 0.1), (0.62, 0.34, 0.19), 0.085, Euler((0.05, 0, 0.5)), 3)   # uno caído


def camaperro(A):
    """la cama del perro: cajón de pallet, colchoneta, su frazada, los platos y el juguete mordido"""
    TB = MA("#6b4e34", "x", 0.7)
    A[TB].caja((0, 0, 0.03), (1.4, 1.1, 0.03))
    for y in (-0.54, 0.54): A[TB].caja((0, y, 0.13), (1.4, 0.025, 0.09)).caja((0, y, 0.24), (1.4, 0.025, 0.09))
    for s in (-1, 1): A[MA("#6b4e34", "y", 0.7)].caja((s * 0.69, 0, 0.13), (0.025, 1.06, 0.09)); A[MA("#5a4230", "z")].caja((s * 0.66, 0.5, 0.15), (0.06, 0.06, 0.3)).caja((s * 0.66, -0.5, 0.15), (0.06, 0.06, 0.3))
    A[MA("#6b4e34", "y", 0.7)].caja((0.69, 0, 0.24), (0.025, 1.06, 0.09))
    cojin(A[TE("#7c5a44", 0.6)], (0, 0, 0.13), (1.28, 0.98, 0.17), 0.07, None, 3); cojin(A[TE("#5a6a48", 0.6)], (0.15, 0.2, 0.235), (0.74, 0.52, 0.05), 0.022, RZ(0.25), 3)
    for y, c in ((-0.25, "#4ca6c8"), (0.2, "#7a5a3a")):   # platos
        A[M("#9aa6ac", "acero")].torno([(0, 0), (0.17, 0), (0.15, 0.075), (0.135, 0.075), (0.12, 0.02), (0, 0.02)], (-0.98, y, 0), n=14)
        A[M(c, "plastico" if y < 0 else "pano", True, "#3a2a1a", 0.5 if y > 0 else 0, 40)].cil((-0.98, y, 0.02), (-0.98, y, 0.05), 0.128)
    HU = M("#cabf9c", "pano", True, "#6a5a3a", 0.6, 25)
    A[HU].cil((-0.25, -0.26, 0.26), (0.02, -0.4, 0.27), 0.03)
    for (x, y) in ((-0.25, -0.26), (0.02, -0.4)): A[HU].esf((x - 0.02, y - 0.03, 0.265), 0.045).esf((x + 0.02, y + 0.03, 0.265), 0.045)
    A[M("#8a3a2a", "tela", True)].toro((-0.5, 0.36, 0.245), 0.09, 0.022, None, n=12, m=5)



def pallets(A):
    """seis pallets apilados (1,2 × 0,8 m): mesón de fortuna para las baterías y el agua"""
    R = random.Random(3)
    for k in range(6):
        z = k * 0.136; a = R.uniform(-0.06, 0.06); dx, dy = R.uniform(-0.02, 0.02), R.uniform(-0.02, 0.02); c = R.choice(("#8a6e4a", "#7a6042", "#94785a"))
        def P(mat, p, t, a=a, dx=dx, dy=dy, z=z): v = Vector(p); v.rotate(RZ(a)); A[mat].caja((v.x + dx, v.y + dy, z + p[2]), t, 0, RZ(a))
        for y in (-0.35, 0, 0.35): P(MA(c, "x", 0.8), (0, y, 0.067), (1.2, 0.1, 0.09))
        for x in (-0.54, -0.27, 0, 0.27, 0.54): P(MA(c, "y", 0.8), (x, 0, 0.123), (0.13, 0.8, 0.022))
        for x in (-0.54, 0, 0.54): P(MA(c, "y", 0.8), (x, 0, 0.011), (0.1, 0.8, 0.022))


# ------------------------------------------------------------------ clínica (el resto va en base2.py)
def lampara(A):
    """lámpara quirúrgica colgada del cielo (5,3 m): brazo articulado, plato y sus focos"""
    BL = PI_("#c8d4d0", "#7a6a52", 0.4, 5)
    A[BL].cil((0, 0, 5.25), (0, 0, 5.3), 0.13); A[INOX].cil((0, 0, 3.4), (0, 0, 5.25), 0.022).cil((0, 0, 3.4), (0.46, 0, 3.14), 0.02).cil((0.46, 0, 3.14), (0.1, 0, 2.86), 0.02)
    A[BL].esf((0, 0, 3.4), 0.05).esf((0.46, 0, 3.14), 0.05).esf((0.1, 0, 2.86), 0.045); A[INOX].tubo([(0.1, 0, 2.86), (0.05, 0, 2.8), (0, 0, 2.77)], 0.018)
    A[BL].torno([(0, 2.59), (0.4, 2.59), (0.425, 2.6), (0.37, 2.7), (0.2, 2.765), (0, 2.78)], n=20); A[M("#aab4b6", "acero")].torno([(0.405, 2.584), (0.43, 2.59), (0.43, 2.602)], n=20)
    for (x, y) in ((0, 0), (0.22, 0), (-0.22, 0), (0, 0.22), (0, -0.22)): A[LUZ("#e6fff8")].cil((x, y, 2.59), (x, y, 2.584), 0.095 if x or y else 0.08)
    A[INOX].cil((0.3, -0.3, 2.59), (0.3, -0.3, 2.5), 0.012); A[NEGRO].cil((0.3, -0.3, 2.5), (0.3, -0.3, 2.42), 0.018)


def carro(A):
    """carro de curaciones: instrumental sobre su paño, frascos, riñón, gasas, y abajo vendas, alcohol y guantes"""
    for x in (-0.34, 0.34):
        for y in (-0.24, 0.24): A[INOX].cil((x, y, 0.09), (x, y, 0.84), 0.013); A[GOMA].cil((x, y - 0.012, 0.04), (x, y + 0.012, 0.04), 0.04)
    for z in (0.8, 0.3):
        A[INOX].caja((0, 0, z), (0.72, 0.52, 0.016))
        for y in (-0.255, 0.255): A[INOX].caja((0, y, z + 0.02), (0.72, 0.01, 0.035))
        for x in (-0.355, 0.355): A[INOX].caja((x, 0, z + 0.02), (0.01, 0.52, 0.035))
    A[INOX].tubo([(0.34, -0.24, 0.84), (0.43, -0.24, 0.9), (0.43, 0.24, 0.9), (0.34, 0.24, 0.84)], 0.011)
    cojin(A[TE("#4f8a62", 0.3)], (-0.13, -0.05, 0.812), (0.36, 0.26, 0.008), 0.003)
    for i in range(4): x = -0.26 + i * 0.075; A[ACERO].caja((x, -0.04, 0.82), (0.008, 0.15, 0.004), 0, RZ(0.08 * (i - 1))); A[ACERO].toro((x - 0.008, -0.125, 0.82), 0.011, 0.003, None, n=8, m=3).toro((x + 0.012, -0.125, 0.82), 0.011, 0.003, None, n=8, m=3)
    for i in range(3): frasco(A, 0.12 + i * 0.075, 0.14, 0.808, "#b8843a", 0.03, 0.11)
    A[INOX].torno([(0, 0), (0.05, 0), (0.07, 0.035), (0.064, 0.035), (0.046, 0.006), (0, 0.006)], (0.22, -0.1, 0.808), n=12, esc=(1.7, 1.0))
    for i in range(2): A[M("#e4e0d4", "tela", True)].cil((-0.2 + i * 0.09, 0.15, 0.838), (-0.2 + i * 0.09, 0.2, 0.838), 0.03)
    A[M("#d8e4e0", "plastico", True)].cil((0.02, 0.1, 0.816), (0.1, 0.06, 0.816), 0.008); A[ACERO].cil((0.1, 0.06, 0.816), (0.14, 0.04, 0.816), 0.0015)
    for i in range(3): A[LOZA].caja((-0.22 + i * 0.01, -0.08, 0.33 + i * 0.045), (0.2, 0.12, 0.042), 0, RZ(0.1 * i)); A[M("#4f8a62", "polimero")].caja((-0.22 + i * 0.01, -0.142, 0.33 + i * 0.045), (0.03, 0.003, 0.01)).caja((-0.22 + i * 0.01, -0.142, 0.33 + i * 0.045), (0.01, 0.003, 0.03))
    frasco(A, 0.05, 0.1, 0.308, "#a8c8d0", 0.045, 0.2, "#d8d2c0"); A[M("#4a6a9a", "pano", b="#2a3a5a", k=0.3)].caja((0.2, -0.08, 0.35), (0.22, 0.12, 0.08)); cojin(A[TE("#d8d2c4", 0.4)], (-0.18, 0.13, 0.335), (0.24, 0.18, 0.05), 0.022)


def suero(A):
    """portasuero con su bolsa, el gotero y la manguera recogida"""
    for a in range(4): c, s = math.cos(a * PI / 2 + 0.4), math.sin(a * PI / 2 + 0.4); A[INOX].cil((0, 0, 0.09), (c * 0.26, s * 0.26, 0.05), 0.012); A[GOMA].esf((c * 0.26, s * 0.26, 0.026), 0.026)
    A[INOX].cil((0, 0, 0.07), (0, 0, 1.25), 0.014).cil((0, 0, 1.25), (0, 0, 1.98), 0.009); A[NEGRO].cil((0, 0, 1.22), (0, 0, 1.27), 0.02).cil((0.02, 0, 1.245), (0.05, 0, 1.245), 0.008)
    for s in (-1, 1): A[INOX].tubo([(0, 0, 1.97), (s * 0.05, 0, 2.0), (s * 0.09, 0, 1.97), (s * 0.085, 0, 1.94)], 0.005)
    def bolsa(p, n): return hexc("#b9d6c4") if p.z < 1.82 else hexc("#dfeae6")
    bolsa.mat = "plastico"; bolsa.liso = True; cojin(A[("bolsa", bolsa)], (0.087, 0, 1.8), (0.13, 0.04, 0.24), 0.018, None, 2); A[M("#d8cfb4", "pano")].caja((0.087, -0.022, 1.8), (0.08, 0.003, 0.09))
    CL = M("#d8e4e0", "plastico", True); A[CL].cil((0.087, 0, 1.68), (0.087, 0, 1.62), 0.012).tubo([(0.087, 0, 1.62), (0.1, 0, 1.3), (0.15, -0.03, 0.95), (0.08, -0.04, 1.05), (0.03, -0.02, 1.4), (-0.085, 0, 1.94)], 0.004)
    A[M("#4a6a9a", "plastico")].caja((0.115, -0.01, 1.15), (0.02, 0.014, 0.04))


PIEZAS = {f.__name__: f for f in (estufa, sillon, carrete, banca, mesa, vajilla, tactica, silla, litera, lockers, baul, despensa, hidroponia, bidones, sacos, camaperro, pallets, lampara, carro, suero)}
GRANDE = ("estufa", "sillon", "tactica", "litera", "lockers", "despensa", "hidroponia")   # textura de 1024 y hasta 8.000 triángulos; el resto 512 y 4.000
TOPE = {"carrete": 2000, "banca": 2000, "vajilla": 2500, "silla": 2000, "baul": 2000, "bidones": 2000, "suero": 2000, "lampara": 2500}

if __name__ == "__main__": principal(PIEZAS, GRANDE, TOPE)
