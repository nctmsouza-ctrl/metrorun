# Metrorunners · tools/blender/armas_nuevas/pistol.py — pistola 9 mm: corredera de acero gastada, armazón con riel, martillo a la vista y empuñadura vendada.
# Uso: python tools/blender/armas_nuevas/pistol.py [carpeta de salida: modelos]
from comun import *
from mathutils import Euler, Vector

BORE, MIRA = 0.054, 0.0805


def corredera(A):
    c = prisma([(-0.0135, 0.0385), (-0.0142, 0.041), (-0.0142, 0.0635), (-0.0108, 0.0712), (0.0108, 0.0712), (0.0142, 0.0635), (0.0142, 0.041), (0.0135, 0.0385)], -0.0455, 0.1515, "y")
    c = boole(c, cil((0, -0.02, BORE), (0, 0.2, BORE), 0.0083, 26))
    c = boole(c, prisma([(0.0385, 0.0475), (0.082, 0.0475), (0.082, 0.08), (0.0415, 0.08), (0.0385, 0.076)], -0.0035, 0.03))                                     # ventana de expulsión
    for s in (-1, 1):
        for i in range(8): y = -0.0385 + i * 0.0049; c = boole(c, prisma([(y, 0.0415), (y + 0.0024, 0.0415), (y + 0.0049, 0.0665), (y + 0.0025, 0.0665)], s * 0.0134, s * 0.03))
        for i in range(5): y = 0.108 + i * 0.0049; c = boole(c, prisma([(y, 0.0415), (y + 0.0024, 0.0415), (y + 0.0049, 0.0665), (y + 0.0025, 0.0665)], s * 0.0134, s * 0.03))
        c = boole(c, prisma([(0.134, 0.0385), (0.16, 0.0385), (0.16, 0.0455), (0.1395, 0.0455)], s * 0.0125, s * 0.03))                                    # rebaje de la nariz
    c = boole(c, prisma([(-0.05, 0.0515), (-0.05, 0.08), (-0.0415, 0.0755), (-0.0432, 0.0515)], -0.0052, 0.0052)); A.pon("corredera", bisela(c, 0.0007, 2, 32), "acero", 1.5, "corredera")
    A.pon("extractor", bisela(caja((0.0143, 0.0255, 0.0585), (0.0012, 0.022, 0.0042)), 0.0004, 1), "pavon", 0.7, "corredera")
    # alza con muesca y punto de mira, los dos con su pinta blanca
    z = boole(prisma([(-0.0105, 0.0708), (-0.0088, MIRA), (0.0088, MIRA), (0.0105, 0.0708)], -0.038, -0.0255, "y"), caja((0, -0.03, 0.0802), (0.0036, 0.03, 0.0075))); A.pon("alza", bisela(z, 0.0005, 1), "pavon", 1.0, "corredera")
    A.pon("punto", bisela(prisma([(0.131, 0.0708), (0.137, MIRA), (0.1425, MIRA), (0.1435, 0.0708)], -0.0016, 0.0016), 0.0003, 1), "pavon", 1.0, "corredera")
    for x, y, w, z in ((-0.0052, -0.0381, 0.0009, 0.0774), (0.0052, -0.0381, 0.0009, 0.0774), (0, 0.1342, 0.0009, 0.0769)): A.pon("pinta", cil((x, y, z), (x, y - 0.0005, z), w, 10), "venda", 0.4, "corredera")


def canon(A):
    A.pon("canon", torno([(0.03, 0), (0.03, 0.0079), (0.1545, 0.0079), (0.156, 0.007), (0.156, 0.0048), (0.128, 0.0046), (0.128, 0)], 0, BORE, 26), "acero", 0.8); A.pon("recamara", bisela(caja((0.001, 0.059, BORE + 0.004), (0.0178, 0.045, 0.0195)), 0.0016, 2), "pavon", 0.8); A.pon("guia", torno([(0.13, 0), (0.13, 0.0042), (0.1475, 0.0042), (0.1482, 0.0034), (0.1482, 0)], 0, 0.0355, 14), "acero", 0.5)


def armazon(A):
    P = [(-0.05, 0.0385), (-0.057, 0.0315), (-0.0595, 0.026), (-0.0535, 0.018), (-0.0495, 0.0125), (0.021, 0.0125), (0.079, 0.0125), (0.0865, 0.0205), (0.138, 0.0225), (0.1405, 0.0265), (0.1405, 0.0385)]
    c = bisela(prisma(P, -0.0138, 0.0138), 0.0022, 2, 30)
    for i in range(3): c = boole(c, caja((0, 0.1 + i * 0.0125, 0.0215), (0.05, 0.0052, 0.0062)))
    for s in (-1, 1): c = boole(c, prisma([(0.09, 0.0285), (0.15, 0.0285), (0.15, 0.0315), (0.09, 0.0315)], s * 0.0122, s * 0.03))
    A.pon("armazon", bisela(c, 0.0004, 1, 60), "polimero", 1.2)
    A.pon("retenida", bisela(prisma([(0.0135, 0.031), (0.0475, 0.0285), (0.0475, 0.0365), (0.028, 0.0365), (0.0205, 0.039), (0.0135, 0.0375)], -0.0136, -0.0164), 0.0007, 1), "pavon", 0.8); pasador(A, 0.0555, 0.0322, 0.0139, 0.0036); pasador(A, -0.0065, 0.0215, 0.0139, 0.002)
    A.pon("seguro", bisela(prisma([(-0.0375, 0.0305), (-0.0195, 0.0315), (-0.0185, 0.0362), (-0.0315, 0.0378), (-0.0385, 0.0362)], -0.0136, -0.0172), 0.0008, 1), "pavon", 0.8)
    A.pon("botonCarg", torno([(-0.0155, 0.0046), (-0.0185, 0.0046), (-0.019, 0.004), (-0.019, 0)], 0.0085, 0.0045, 14, "x"), "pavon", 0.6)
    A.pon("martillo", bisela(boole(prisma(curva([(-0.0445, 0.0435, 1), (-0.0425, 0.0535), (-0.0475, 0.0625), (-0.0565, 0.0668), (-0.0618, 0.0635), (-0.0572, 0.0575), (-0.0535, 0.05), (-0.0535, 0.0435, 1)], 0.0025), -0.0038, 0.0038), cil((-0.01, -0.0535, 0.0605), (0.01, -0.0535, 0.0605), 0.0021, 12)), 0.0006, 1, 50), "acero", 0.9, "martillo")
    puno(A, "polimero", 0.0315, 1.2, 0.0165, -0.104, None)
    # venda: vueltas torcidas alrededor de la empuñadura
    for i, z in enumerate((-0.042, -0.0545, -0.067)):
        P = [(-0.034, 0.0465, 1), (-0.047, 0.0285), (-0.0525, -0.006), (-0.0465, -0.034), (-0.0545, -0.07), (-0.0665, -0.104), (-0.0755, -0.134, 1), (-0.0345, -0.134, 1), (-0.0265, -0.104), (-0.0165, -0.077), (-0.0065, -0.055), (0.003, -0.026), (0.0125, -0.008), (0.0165, 0.0165), (0.0165, 0.0465, 1)]
        b = tallado(curva(P, 0.007), lambda y: 0.0315 + max(0.0, -y - 0.02) * 0.05, 0.0118, 4, 0.0011 + 0.0004 * (i % 2)); g = 0.16 * (-1) ** i; n = Vector((0.12 * (-1) ** i, g, 1)); A.pon("venda", bisela(tajo(tajo(b, (0, -0.03, z + 0.0074), n), (0, -0.03, z - 0.0074), -n), 0.0004, 1, 55), "venda", 1.1)


def cargador(A):
    d = Vector((0, -0.31, -1)).normalized(); r = Euler((-math.atan(0.31), 0, 0)); c = Vector((0, -0.0482, -0.1062))
    A.pon("cargador", bisela(caja(c - d * 0.03, (0.0205, 0.031, 0.06), r), 0.0015, 1), "acero", 0.6, "cargador"); A.pon("piso", bisela(caja(c + d * 0.0025 + Vector((0, 0.0005, 0)), (0.0295, 0.0425, 0.0085), r), 0.0024, 2), "polimero", 0.9, "cargador")


def arma(A):
    im = marcas([(30, 30, "9 MM", 110), (30, 160, "Nº 61720", 62)], (512, 256))
    def acero(q, c, r, m, h): c, h = T.grabado(q, c, h, im, 0, -1, (0.052, 0.094), (0.0425, 0.0632), 0.00016); return c, r, m, h
    def polimero(q, c, r, m, h): return picado(q, c, r, m, h, zona_puno(q, -0.098, -0.008), 0.0021)
    T.DETALLES.update(acero=acero, polimero=polimero)
    corredera(A); canon(A); armazon(A); gatillo(A, 0.0135, 0.0445, True, 0.0125, 0.0785, "polimero"); cargador(A)


if __name__ == "__main__": principal("pistol", arma)
