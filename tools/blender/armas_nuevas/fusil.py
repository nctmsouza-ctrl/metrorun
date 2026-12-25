# Metrorunners · tools/blender/armas_nuevas/fusil.py — fusil 5,56: cajón de aluminio pintado de verde, guardamano con ventanas, culata corrediza y cargador curvo con ventana de munición.
# Uso: python tools/blender/armas_nuevas/fusil.py [carpeta de salida: modelos]
from comun import *
from mathutils import Euler, Vector

BORE, MIRA = 0.0625, 0.1175   # alto del eje del cañón y de la línea de mira


def cajon(A):
    # mitad de arriba: costados planos, hombros en chaflán y ventana de expulsión
    c = prisma([(-0.0145, 0.044), (-0.0195, 0.048), (-0.0195, 0.071), (-0.0125, 0.0845), (0.0125, 0.0845), (0.0195, 0.071), (0.0195, 0.048), (0.0145, 0.044)], -0.052, 0.205, "y")
    c = boole(c, prisma([(-0.06, 0.09), (-0.032, 0.09), (-0.044, 0.078), (-0.054, 0.074), (-0.06, 0.074)], -0.03, 0.03))
    c = boole(c, prisma([(q[0] + 0.107, q[1]) for q in redondo(0.062, 0.0185, 0.003, 0, 0.0615, 3)], 0.004, 0.03))
    c = boole(c, prisma([(q[0] + 0.1, q[1]) for q in redondo(0.082, 0.0052, 0.0024, 0, 0.0755, 3)], 0.004, 0.03))    # ranura de la palanca
    for s in (-1, 1): c = boole(c, prisma([(0.154, 0.052), (0.192, 0.052), (0.192, 0.068), (0.162, 0.068)], s * 0.0186, s * 0.03))
    c = boole(c, prisma([(-0.02, 0.052), (0.05, 0.052), (0.058, 0.066), (-0.02, 0.066)], -0.0186, -0.03)); A.pon("cajonAlto", bisela(c, 0.001, 2, 30), "oliva", 1.3)
    A.pon("cerrojo", bisela(boole(cil((0.0035, 0.07, BORE), (0.0035, 0.142, BORE), 0.0108, 24), caja((0.0145, 0.118, BORE), (0.006, 0.022, 0.0055))), 0.0004, 1, 40), "acero", 1.0)
    A.pon("fondo", caja((0.0, 0.104, 0.0665), (0.012, 0.09, 0.024)), "hoyo", 0.2)
    t = prisma([(0.077, 0.0515), (0.137, 0.0515), (0.1355, 0.0325), (0.0785, 0.0325)], 0.0208, 0.0222); t = boole(t, prisma([(q[0] + 0.107, q[1]) for q in redondo(0.044, 0.009, 0.003, 0, 0.0415, 3)], 0.0216, 0.03))
    A.pon("tapaVentana", bisela(t, 0.0005, 1), "pavon", 0.9); A.pon("bisagra", cil((0.0208, 0.0745, 0.0518), (0.0208, 0.1395, 0.0518), 0.0014, 8), "acero", 0.5)
    A.pon("deflector", bisela(prisma([(0.0185, 0.056), (0.0275, 0.0585), (0.0275, 0.0645), (0.0185, 0.0685)], 0.054, 0.0705, "y"), 0.0012, 2), "oliva")
    # mitad de abajo: aloja el gatillo y termina en el brocal del cargador
    B = [(-0.05, 0.0452), (-0.05, 0.024), (-0.034, 0.0125), (0.0835, 0.0125), (0.0915, 0.004), (0.0935, -0.0135), (0.1655, -0.0205), (0.1715, 0.018), (0.1955, 0.036), (0.1955, 0.0452)]
    b = prisma(B, -0.0165, 0.0165); br = prisma([(0.0915, 0.036), (0.0925, -0.0145), (0.1668, -0.0216), (0.1722, 0.018), (0.176, 0.036)], -0.0192, 0.0192); b = boole(b, br, "UNION")
    b = boole(b, prisma([(0.1005, 0.03), (0.1015, -0.05), (0.1585, -0.05), (0.1625, 0.03)], -0.0145, 0.0145))
    for s in (-1, 1): b = boole(b, prisma([(0.104, 0.0), (0.158, -0.005), (0.1605, 0.012), (0.1605, 0.026), (0.104, 0.026)], s * 0.0184, s * 0.03))
    A.pon("cajonBajo", bisela(b, 0.0011, 2, 30), "oliva", 1.25)
    for y, z in ((0.0, 0.028), (0.062, 0.028), (-0.04, 0.0365), (0.185, 0.0395)): pasador(A, y, z, 0.0167)
    A.pon("seguroEje", cil((-0.0165, 0.0185, 0.031), (-0.0208, 0.0185, 0.031), 0.0056, 18), "pavon", 0.7)
    A.pon("seguro", bisela(prisma([(0.0145, 0.0275), (0.0222, 0.0275), (0.0225, 0.0345), (0.0, 0.0405), (-0.0025, 0.0362)], -0.0195, -0.0232), 0.0009, 2), "pavon", 0.9)
    A.pon("botonCarg", torno([(0.0165, 0.006), (0.0192, 0.006), (0.0198, 0.0052), (0.0198, 0)], 0.082, 0.0255, 16, "x"), "acero", 0.6)
    A.pon("reten", bisela(prisma([(0.086, 0.0445), (0.104, 0.0445), (0.104, 0.0365), (0.094, 0.0345), (0.086, 0.0245)], -0.0165, -0.0198), 0.0008, 1), "pavon", 0.8)
    # palanca de carga: vive en su ranura, al lado derecho
    A.pon("palanca", junta(bisela(caja((0.0205, 0.12, 0.0755), (0.0065, 0.0165, 0.0046)), 0.0006, 1), torno([(0.0225, 0.0032), (0.0262, 0.003), (0.0275, 0.0048), (0.0385, 0.0062), (0.0405, 0.0056), (0.0412, 0.004), (0.0412, 0)], 0.12, 0.0755, 18, "x")), "acero", 1.0, "palanca")


def guardamano(A):
    y0, y1, z = 0.2055, 0.452, 0.0595; f = lambda w, h, a: [(-w / 2 + a, z + h / 2), (w / 2 - a, z + h / 2), (w / 2, z + h / 2 - a), (w / 2, z - h / 2 + a), (w / 2 - a, z - h / 2), (-w / 2 + a, z - h / 2), (-w / 2, z - h / 2 + a), (-w / 2, z + h / 2 - a)]
    g = boole(prisma(f(0.0445, 0.05, 0.0125), y0, y1, "y"), prisma(f(0.0395, 0.045, 0.0112), y0 - 0.01, y1 + 0.01, "y"))
    for i in range(6):
        y = y0 + 0.029 + i * 0.0378; o = [(q[0] + y, q[1]) for q in redondo(0.0275, 0.0105, 0.005, 0, z, 2)]; g = boole(g, prisma(o, -0.04, 0.04))
        g = boole(g, prisma([(q[1], q[0]) for q in [(a + y, b) for a, b in redondo(0.0275, 0.009, 0.0044, 0, 0, 2)]], z - 0.04, z - 0.01, "z"))
    A.pon("guardamano", bisela(g, 0.0008, 1, 30), "oliva", 1.2)
    A.pon("tuerca", torno([(0.199, 0.012), (0.199, 0.0205), (0.2005, 0.0215), (0.2065, 0.0215), (0.208, 0.0205), (0.208, 0.012)], 0, BORE, 28), "pavon", 0.7)
    # vueltas de lona donde va la mano izquierda, con un amarre
    for i, (y, k) in enumerate(((0.316, 0.0012), (0.3335, 0.0018), (0.352, 0.0013), (0.3695, 0.0017))):
        n = Vector((0.07 * (-1) ** i, 1, 0.09 * (0.5 - i % 2))); b = prisma(f(0.0445 + 2 * k, 0.05 + 2 * k, 0.0125), y - 0.03, y + 0.03, "y")
        b = boole(tajo(tajo(b, (0, y + 0.0098, z), n), (0, y - 0.0098, z), -n), prisma(f(0.0435, 0.049, 0.0122), y - 0.05, y + 0.05, "y")); A.pon("vuelta", bisela(b, 0.0006, 1, 40), "lona", 1.0)


def canon(A):
    A.pon("canon", torno([(0.2, 0.0), (0.2, 0.0112), (0.3, 0.0104), (0.46, 0.0092), (0.494, 0.0092), (0.496, 0.0082), (0.599, 0.0078), (0.599, 0.0)], 0, BORE, 28), "pavon", 0.9)
    A.pon("tuboGas", cil((0, 0.2, 0.0788), (0, 0.47, 0.0788), 0.0036, 10), "acero", 0.5)
    q = prisma([(0.4575, 0.0495), (0.4895, 0.0495), (0.4895, 0.0735), (0.483, 0.0855), (0.466, 0.0855), (0.4575, 0.0845)], -0.0125, 0.0125); A.pon("bloqueGas", bisela(q, 0.0018, 2, 30), "pavon"); poste(A, 0.4745, MIRA, 0.0845)
    pasador(A, 0.4655, 0.0535, 0.0125, 0.0022); pasador(A, 0.4815, 0.0535, 0.0125, 0.0022); anilla(A, 0, 0.4735, 0.0405)
    # apagallamas de jaula: seis ranuras
    p = [(0.594, 0.0), (0.594, 0.0104), (0.5955, 0.0112), (0.606, 0.0112), (0.6075, 0.0104), (0.609, 0.0104), (0.6105, 0.0112), (0.6475, 0.0112), (0.65, 0.0098), (0.65, 0.0062), (0.614, 0.0056), (0.614, 0.0)]; j = torno(p, 0, BORE, 30)
    for i in range(6):
        a = i * PI / 3 + PI / 6; j = boole(j, caja((0.0095 * math.cos(a), 0.6285, BORE + 0.0095 * math.sin(a)), (0.0105, 0.024, 0.0034), Euler((0, -a, 0))))
    A.pon("apagallamas", bisela(j, 0.0004, 1, 45), "pavon", 1.1)


def culata(A):
    z = 0.0585; A.pon("tuboCulata", torno([(-0.232, 0.0), (-0.232, 0.0132), (-0.2305, 0.0145), (-0.05, 0.0145), (-0.05, 0.0)], 0, z, 26), "pavon", 0.7)
    A.pon("contratuerca", bisela(boole(torno([(-0.063, 0.0), (-0.063, 0.0185), (-0.0615, 0.0195), (-0.053, 0.0195), (-0.0515, 0.0185), (-0.0515, 0.0)], 0, z, 28), junta(*[caja((0.0195 * math.cos(a), -0.057, z + 0.0195 * math.sin(a)), (0.005, 0.02, 0.0042), Euler((0, -a, 0))) for a in [k * PI / 3 for k in range(6)]])), 0.0004, 1, 40), "acero", 0.7)
    P = [(-0.108, 0.0805, 1), (-0.262, 0.0845, 1), (-0.271, 0.0835, 1), (-0.271, -0.0505, 1), (-0.246, -0.0505, 1), (-0.2355, -0.0425), (-0.206, -0.0035), (-0.172, 0.0205), (-0.128, 0.0325), (-0.108, 0.0385, 1)]
    c = bisela(prisma(curva(P, 0.012), -0.01925, 0.01925), 0.0075, 3, 50); c = boole(c, prisma(curva([(-0.2535, 0.03), (-0.2545, -0.018), (-0.249, -0.026), (-0.2275, 0.006), (-0.2035, 0.0235), (-0.2025, 0.032)], 0.007), -0.05, 0.05))
    for s in (-1, 1): c = boole(c, prisma([(q[0] - 0.183, q[1]) for q in redondo(0.112, 0.009, 0.004, 0, 0.066, 3)], s * 0.0178, s * 0.03))
    A.pon("culata", bisela(c, 0.0009, 1, 45), "polimero", 1.25)
    g = tallado(curva([(-0.2705, 0.0862, 1), (-0.282, 0.0835), (-0.2855, 0.02), (-0.2835, -0.051), (-0.2705, -0.0532, 1)], 0.007), lambda y: 0.041, 0.006, 3)
    for k in range(9): g = boole(g, caja((0, -0.2862, 0.07 - k * 0.0135), (0.05, 0.0042, 0.0034)))
    A.pon("cantonera", g, "goma", 0.8); A.pon("ajuste", bisela(prisma([(-0.158, 0.033), (-0.122, 0.0395), (-0.122, 0.0335), (-0.15, 0.0235)], -0.0062, 0.0062), 0.001, 1), "pavon", 0.6)
    # paño amarrado para la mejilla
    for y, k, i in ((-0.1395, 0.0014, 1), (-0.156, 0.002, -1), (-0.1725, 0.0015, 1)):
        n = Vector((0, 1, 0.08 * i)); b = bisela(prisma([(-0.108, 0.0805 + k), (-0.262, 0.0845 + k), (-0.262, -0.02 - k), (-0.206, -0.0035 - k), (-0.172, 0.0205 - k), (-0.128, 0.0325 - k), (-0.108, 0.0385 - k)], -0.01925 - k, 0.01925 + k), 0.0075, 3, 50); A.pon("pano", bisela(tajo(tajo(b, (0, y + 0.0088, 0.05), n), (0, y - 0.0088, 0.05), -n), 0.0005, 1, 50), "lona", 1.0)


def cargador(A):
    # treinta tiros: curvo, con nervios, ventana al costado y una cinta con el número anotado
    def eje(t): a = t * 0.52; R = 0.33; return 0.13 + R * (1 - math.cos(a)) + 0.012 * t, 0.028 - R * math.sin(a), a
    def corte(t, w): y, z, a = eje(t); return (y - w * math.cos(a), z - w * math.sin(a)), (y + w * math.cos(a), z + w * math.sin(a))
    n = 14; I, D = zip(*[corte(i / n, 0.0285) for i in range(n + 1)]); m = prisma(list(I) + list(D)[::-1], -0.0128, 0.0128)
    for s in (-1, 1):
        for w in (-0.0165, 0.0165):
            a, b = [], []
            for i in range(3, n):
                y, z, g = eje(i / n); a.append((y + (w - 0.0032) * math.cos(g), z + (w - 0.0032) * math.sin(g))); b.append((y + (w + 0.0032) * math.cos(g), z + (w + 0.0032) * math.sin(g)))
            m = boole(m, prisma(a + b[::-1], s * 0.0118, s * 0.03))
        a, b = [], []
        for i in range(5, n - 1):
            y, z, g = eje(i / n); a.append((y - 0.0035 * math.cos(g), z - 0.0035 * math.sin(g))); b.append((y + 0.0035 * math.cos(g), z + 0.0035 * math.sin(g)))
        m = boole(m, prisma(a + b[::-1], s * 0.0098, s * 0.03))
    # todo el cargador es una sola pieza que se mueve
    A.pon("cargador", bisela(m, 0.0011, 2, 32), "polimero", 1.2, "cargador")
    for i in range(9):   # cartuchos que se ven por la ventana
        y, z, g = eje((5.5 + i * 0.86) / n); d = Vector((0, math.cos(g), math.sin(g)))
        for s in (-1, 1): c = Vector((s * 0.0066, y, z)); A.pon("bala", cil(c - d * 0.006, c + d * 0.006, 0.0045, 10), "laton", 0.6, "cargador")
    y, z, g = eje(1.0); c = Vector((0, y, z)); A.pon("piso", bisela(caja(c + Vector((0, 0.001, -0.0035)), (0.0295, 0.0645, 0.0095), Euler((g, 0, 0))), 0.002, 2), "goma", 0.8, "cargador")
    y, z, g = eje(0.8); d, u = Vector((0, math.cos(g), math.sin(g))), Vector((0, -math.sin(g), math.cos(g))); A.pon("cinta", bisela(caja((0, y, z), (0.0272, 0.0582, 0.0185), Euler((g, 0, 0))), 0.0009, 1), "cinta", 1.2, "cargador")


def arma(A):
    im = marcas([(40, 40, "5,56 × 45", 74), (40, 140, "Nº 08853", 56), (560, 140, "SERIE B", 56)]); nu = marcas([(60, 20, "26", 210)], (512, 256))
    def oliva(q, c, r, m, h): c, h = T.grabado(q, c, h, im, 0, -1, (0.028, 0.158), (0.0, 0.0245), 0.0002, "#1b1d16"); return c, r, m, h
    def polimero(q, c, r, m, h): return picado(q, c, r, m, h, zona_puno(q))
    def cinta(q, c, r, m, h): c, h = T.grabado(q, c, h, nu, 0, 1, (0.128, 0.172), (-0.112, -0.09), 0.0, "#15161a"); return c, r, m, h
    T.DETALLES.update(oliva=oliva, polimero=polimero, cinta=cinta)
    cajon(A); puno(A); gatillo(A, 0.0135, 0.047, True, 0.0125, 0.0865, "oliva"); riel(A, -0.028, 0.204, 0.0835); riel(A, 0.2065, 0.45, 0.0835, "oliva"); aro_mira(A, -0.008, MIRA, 0.0925); guardamano(A); canon(A); culata(A); cargador(A)


if __name__ == "__main__": principal("fusil", arma)
