# Metrorunners · tools/blender/armas_nuevas/subfusil.py — subfusil 9 mm: tubo de chapa, camisa perforada, culata de varilla y empuñadura delantera forrada en cinta.
# Uso: python tools/blender/armas_nuevas/subfusil.py [carpeta de salida: modelos]
from comun import *
from mathutils import Euler, Vector

EJE, MIRA = 0.059, 0.1125


def cajon(A):
    c = torno([(-0.078, 0), (-0.078, 0.0212), (-0.076, 0.022), (0.2, 0.022), (0.2015, 0.0212), (0.2015, 0)], 0, EJE, 40)
    c = boole(c, caja((0.018, 0.083, EJE + 0.0005), (0.022, 0.05, 0.0185))); c = boole(c, caja((0.018, 0.074, 0.0755), (0.03, 0.082, 0.0046))); c = boole(c, cil((0, 0.05, EJE), (0, 0.115, EJE), 0.0145, 20)); A.pon("tubo", bisela(c, 0.0006, 2, 35), "pavon", 1.4)
    A.pon("cerrojo", torno([(0.038, 0), (0.038, 0.0138), (0.0395, 0.0143), (0.098, 0.0143), (0.0995, 0.0135), (0.0995, 0)], 0, EJE, 28), "acero", 0.9)
    A.pon("tapon", torno([(-0.092, 0), (-0.092, 0.016), (-0.09, 0.0185), (-0.0855, 0.0185), (-0.084, 0.0236), (-0.0745, 0.0236), (-0.073, 0.0222), (-0.073, 0)], 0, EJE, 36), "pavon", 0.9)
    for i in range(20): a = i * PI / 10; A.pon("moleta", caja((0.0236 * math.cos(a), -0.0793, EJE + 0.0236 * math.sin(a)), (0.0016, 0.0085, 0.0016)), "pavon", 0.3)
    for y in (0.012, 0.145): A.pon("banda", torno([(y - 0.004, 0.0215), (y - 0.0035, 0.0232), (y + 0.0035, 0.0232), (y + 0.004, 0.0215)], 0, EJE, 36), "pavon", 0.5)
    # mitad de abajo: chapa doblada que aloja el gatillo y el brocal
    b = prisma([(-0.066, 0.05), (-0.066, 0.026), (-0.05, 0.0135), (0.0905, 0.0135), (0.096, -0.004), (0.0975, -0.0215), (0.1635, -0.0215), (0.1645, 0.0135), (0.172, 0.034), (0.172, 0.05)], -0.0178, 0.0178); b = boole(b, prisma(redondo(0.0255, 0.0475, 0.002, 0, 0.13, 2), -0.05, 0.02, "z")); b = boole(b, cil((0, -0.1, EJE), (0, 0.2, EJE), 0.0215, 32))
    for s in (-1, 1):
        b = boole(b, prisma([(-0.05, 0.0205), (0.078, 0.0205), (0.078, 0.0325), (-0.05, 0.0325)], s * 0.0171, s * 0.03))
        for y in (0.1125, 0.13, 0.1475): b = boole(b, prisma([(y - 0.0028, -0.0165), (y + 0.0028, -0.0165), (y + 0.0028, 0.0085), (y - 0.0028, 0.0085)], s * 0.0168, s * 0.03))
    A.pon("bajo", bisela(b, 0.0012, 2, 30), "pavon", 1.2)
    for y, z in ((-0.056, 0.036), (0.085, 0.0385), (0.166, 0.041)): pasador(A, y, z, 0.0179)
    A.pon("seguroEje", cil((-0.0165, 0.02, 0.0265), (-0.0205, 0.02, 0.0265), 0.0055, 18), "acero", 0.7); A.pon("seguro", bisela(prisma([(0.0165, 0.023), (0.0235, 0.023), (0.0235, 0.03), (0.0025, 0.0365), (0.0, 0.032)], -0.0195, -0.0228), 0.0008, 1), "acero", 0.9)
    A.pon("reten", bisela(prisma([(0.0835, 0.0125), (0.091, 0.0125), (0.0925, -0.0165), (0.0875, -0.0195), (0.0835, -0.0145)], -0.006, 0.006), 0.0009, 1), "acero", 0.7)
    A.pon("palanca", junta(bisela(caja((0.022, 0.1, 0.0755), (0.0085, 0.0135, 0.004)), 0.0005, 1), torno([(0.0255, 0.0032), (0.0285, 0.003), (0.0295, 0.0052), (0.0388, 0.0066), (0.041, 0.006), (0.0418, 0.0042), (0.0418, 0)], 0.1, 0.0755, 18, "x")), "acero", 1.0, "palanca")


def canon(A):
    A.pon("canon", torno([(0.19, 0), (0.19, 0.0092), (0.3085, 0.0088), (0.31, 0.008), (0.31, 0)], 0, EJE, 24), "pavon", 0.8)
    j = boole(torno([(0.198, 0), (0.198, 0.0182), (0.301, 0.0182), (0.3035, 0.0165), (0.3035, 0)], 0, EJE, 36), cil((0, 0.19, EJE), (0, 0.32, EJE), 0.0158, 28))
    for i in range(5):
        for k in range(8):
            if i % 2 == k % 2: continue
            a = k * PI / 4; d = Vector((math.cos(a), 0, math.sin(a))); c = Vector((0, 0.216 + i * 0.0172, EJE)); j = boole(j, cil(c + d * 0.008, c + d * 0.03, 0.0046, 12))
    A.pon("camisa", bisela(j, 0.0004, 1, 45), "pavon", 1.1)
    f = torno([(0.3, 0), (0.3, 0.0125), (0.3015, 0.0135), (0.3365, 0.0135), (0.34, 0.0115), (0.34, 0.0068), (0.315, 0.006), (0.315, 0)], 0, EJE, 28)
    for y in (0.311, 0.3225): f = boole(f, caja((0, y, EJE + 0.0135), (0.0175, 0.0048, 0.012)))
    A.pon("compensador", bisela(f, 0.0005, 1, 45), "acero", 0.9)


def delantera(A):
    P = [(0.174, 0.075, 1), (0.1745, 0.03), (0.176, 0.015), (0.1835, 0.0055), (0.215, 0.0035), (0.25, 0.005), (0.2805, 0.0115), (0.2905, 0.0225), (0.293, 0.04), (0.2935, 0.075, 1)]
    g = tallado(curva(P, 0.006), lambda y: 0.0375, 0.0105, 4); A.pon("delantera", bisela(boole(tajo(g, (0, 0, 0.0425), (0, 0, 1)), cil((0, 0.1, EJE), (0, 0.4, EJE), 0.0185, 28)), 0.0006, 1, 60), "polimero", 1.2)
    for i, y in enumerate((0.1985, 0.2165, 0.2345, 0.2525)):   # cinta de tela con vueltas chuecas
        n = Vector((0.08 * (-1) ** i, 1, 0.14)); b = tallado(curva(P, 0.007), lambda y: 0.0375, 0.0105, 4, 0.0009 + 0.0005 * (i % 2)); b = tajo(tajo(tajo(b, (0, 0, 0.0425), (0, 0, 1)), (0, y + 0.0097, 0), n), (0, y - 0.0097, 0), -n); A.pon("cinta", bisela(b, 0.0004, 1, 60), "cinta", 1.0)


def culata(A):
    # varilla doblada: dos barras que entran al cajón y un lazo que apoya en el hombro
    for s in (-1, 1):
        A.pon("barra", cil((s * 0.0155, 0.03, 0.0345), (s * 0.0155, -0.236, 0.0345), 0.0043, 14), "acero", 0.8); A.pon("guiaBarra", bisela(boole(prisma(redondo(0.0125, 0.0125, 0.003, s * 0.0165, 0.0345, 2), -0.066, -0.048, "y"), cil((s * 0.0155, -0.1, 0.0345), (s * 0.0155, 0, 0.0345), 0.0043, 12)), 0.0006, 1), "pavon", 0.6)
        for k in range(5): A.pon("muesca", caja((s * 0.0192, -0.1 - k * 0.021, 0.0345), (0.0022, 0.0042, 0.0052)), "hoyo", 0.3)
    p = tallado(curva([(-0.234, 0.048, 1), (-0.2475, 0.05), (-0.2535, 0.035), (-0.2545, -0.01), (-0.2565, -0.045), (-0.249, -0.052), (-0.2395, -0.047), (-0.237, -0.01), (-0.234, 0.02, 1)], 0.006), lambda y: 0.0385, 0.0052, 3); A.pon("placa", p, "pavon", 0.9)
    g = tallado(curva([(-0.2505, 0.0465, 1), (-0.2595, 0.044), (-0.261, 0.0), (-0.2632, -0.043), (-0.252, -0.0485, 1)], 0.007), lambda y: 0.0395, 0.004, 3)
    for k in range(6): g = boole(g, caja((0, -0.2635, 0.033 - k * 0.0135), (0.05, 0.0045, 0.0032)))
    A.pon("goma", g, "goma", 0.8); A.pon("traves", cil((-0.0155, -0.2, 0.0345), (0.0155, -0.2, 0.0345), 0.0036, 12), "acero", 0.5)
    for i, y in enumerate((-0.128, -0.1425, -0.157, -0.1715)):   # amortiguador hecho con tela amarrada entre las barras
        A.pon("tela", bisela(tajo(tajo(prisma(redondo(0.0455, 0.0145 + 0.0012 * (i % 2), 0.006, 0, 0.0345, 3), y - 0.02, y + 0.02, "y"), (0, y + 0.0078, 0.0345), (0.08 * (-1) ** i, 1, 0.1)), (0, y - 0.0078, 0.0345), (-0.08 * (-1) ** i, -1, 0.1)), 0.0012, 2, 40), "lona", 0.9)
    anilla(A, -0.0265, -0.056, 0.044, "y")


def cargador(A):
    c = prisma(redondo(0.0238, 0.0445, 0.003, 0, 0.13, 3), -0.172, 0.012, "z")
    for s in (-1, 1):
        for y in (0.119, 0.141): c = boole(c, caja((s * 0.0121, y, -0.09), (0.0016, 0.0042, 0.13)))
    for s in (-1, 1): c = boole(c, prisma([(q[0] + 0.13, q[1]) for q in redondo(0.0062, 0.112, 0.003, 0, -0.0905, 3)], s * 0.0088, s * 0.03))
    A.pon("cargador", bisela(c, 0.0006, 1, 40), "acero", 1.2, "cargador")
    for k in range(10):
        for s in (-1, 1): A.pon("bala", cil((s * 0.0064, 0.1245, -0.041 - k * 0.0109), (s * 0.0064, 0.1355, -0.041 - k * 0.0109), 0.0046, 10), "laton", 0.5, "cargador")
    A.pon("piso", bisela(prisma(redondo(0.0285, 0.0505, 0.004, 0, 0.1305, 3), -0.1825, -0.171, "z"), 0.0022, 2, 60), "goma", 0.8, "cargador"); A.pon("tira", bisela(prisma(redondo(0.0252, 0.0459, 0.0035, 0, 0.13, 3), -0.158, -0.1405, "z"), 0.0004, 1, 60), "naranja", 0.9, "cargador")


def arma(A):
    im = marcas([(30, 40, "9 MM", 110), (420, 70, "Nº 2286", 70)], (768, 200))
    def pavon(q, c, r, m, h): c, h = T.grabado(q, c, h, im, 0, -1, (-0.045, 0.045), (0.02, 0.0325), 0.00016, "#a3a7aa"); return c, r, m, h
    def polimero(q, c, r, m, h): return picado(q, c, r, m, h, zona_puno(q))
    T.DETALLES.update(pavon=pavon, polimero=polimero); cajon(A); canon(A); delantera(A); culata(A); cargador(A); puno(A); gatillo(A, 0.0135, 0.0455, True, 0.0125, 0.0835)
    aro_mira(A, -0.052, MIRA, 0.0805); poste(A, 0.188, MIRA, 0.0805)


if __name__ == "__main__": principal("subfusil", arma)
