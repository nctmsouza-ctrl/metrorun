# Metrorunners · tools/blender/armas_nuevas/cerrojo.py — rifle de cerrojo .308 con mira: caja de raulí, cañón pesado, manija que gira y balas de repuesto en la culata.
# Uso: python tools/blender/armas_nuevas/cerrojo.py [carpeta de salida: modelos]
from comun import *
from mathutils import Euler, Vector

EJE, LENTE = 0.052, 0.108   # alto del eje del cerrojo (armas-piezas.js gira ahí la manija) y de la mira


def caja_madera(A):
    P = [(-0.062, 0.047, 1), (-0.072, 0.0455), (-0.1, 0.037), (-0.13, 0.038), (-0.165, 0.054), (-0.2, 0.0585), (-0.285, 0.0575), (-0.4, 0.056, 1), (-0.4, -0.092, 1), (-0.32, -0.074), (-0.235, -0.0475), (-0.165, -0.026), (-0.115, -0.014), (-0.0835, -0.0135),
         (-0.0635, -0.0265), (-0.06, -0.05), (-0.0665, -0.085), (-0.0735, -0.12, 1), (-0.034, -0.12, 1), (-0.0195, -0.08), (-0.0065, -0.045), (0.006, -0.018), (0.02, -0.0045), (0.045, -0.001), (0.09, -0.0035), (0.2, -0.0005), (0.31, 0.007), (0.385, 0.012), (0.408, 0.019), (0.414, 0.033), (0.4095, 0.044, 1), (0.2, 0.045), (0.05, 0.046)]
    borde = curva(P, 0.0095); ancho = lambda y: 0.0345 + max(0.0, -y - 0.06) * 0.03 + 0.0085 * max(0.0, min(1.0, (y + 0.02) / 0.06)) - 0.0085 * max(0.0, min(1.0, (y - 0.15) / 0.25))
    hace = lambda i=0.0: tallado(borde, ancho, 0.0145, 4, i)
    m = tajo(hace(), (0, -0.33, 0), (0, -1, 0)); m = tajo(m, (0, 0, -0.0945), (0, 0, -1)); m = boole(m, cil((0, -0.07, EJE + 0.002), (0, 0.45, EJE + 0.002), 0.0162, 28)); m = boole(m, caja((0.02, -0.035, 0.044), (0.03, 0.026, 0.028))); A.pon("caja", m, "rauli", 1.5)
    A.pon("tapaPuno", bisela(tajo(tajo(tajo(hace(0.0006), (0, -0.12, 0), (0, -1, 0)), (0, 0, -0.1005), (0, 0, -1)), (0, 0, -0.0945), (0, 0, 1)), 0.002, 2, 60), "polimero", 0.7)
    A.pon("separador", tajo(tajo(hace(0.0002), (0, -0.333, 0), (0, -1, 0)), (0, -0.33, 0), (0, 1, 0)), "laton", 0.7)
    c = bisela(tajo(tajo(hace(0.0004), (0, -0.354, 0), (0, -1, 0)), (0, -0.333, 0), (0, 1, 0)), 0.003, 2, 60); A.pon("cantonera", c, "goma", 0.8)
    # apoyo de mejilla hecho a mano: espuma forrada en lona y dos amarras
    f = tallado(curva([(-0.165, 0.052, 1), (-0.178, 0.0725), (-0.2, 0.0775), (-0.27, 0.0765), (-0.291, 0.0705), (-0.3, 0.052, 1), (-0.29, 0.035, 1), (-0.175, 0.033, 1)], 0.008), lambda y: 0.0465, 0.011, 3); A.pon("mejilla", f, "lona", 1.0)
    for y in (-0.193, -0.273):
        b = prisma(redondo(0.0482, 0.121 if y < -0.25 else 0.111, 0.013, 0, 0.0185 if y < -0.25 else 0.0235, 4), y - 0.0065, y + 0.0065, "y"); A.pon("amarra", bisela(b, 0.0006, 1, 40), "cinta", 0.8)
    # balas de repuesto cosidas al costado izquierdo
    A.pon("bolsillo", bisela(prisma(redondo(0.066, 0.036, 0.004, -0.233, 0.018, 3), -0.0215, -0.0268), 0.001, 1), "lona", 0.9)
    for i in range(4):
        y = -0.2095 - i * 0.0157; x = -0.0305; z = -0.0085 + (0.0, 0.0022, -0.001, 0.001)[i]
        A.pon("balaCulata", torno([(z + 0.068, 0), (z + 0.066, 0.0014), (z + 0.056, 0.0034), (z + 0.048, 0.0039)], x, y, 12, "z"), "cobre", 0.7); A.pon("vaina", torno([(z + 0.05, 0.0038), (z + 0.0495, 0.0043), (z + 0.043, 0.0045), (z + 0.038, 0.0058), (z + 0.004, 0.006), (z + 0.003, 0.0052), (z + 0.0018, 0.006), (z, 0.006), (z - 0.0004, 0.0054), (z - 0.0004, 0)], x, y, 14, "z"), "laton", 0.7)
        A.pon("lazo", bisela(boole(cil((x, y, 0.009), (x, y, 0.026), 0.0076, 14), cil((x, y, 0.0), (x, y, 0.04), 0.0061, 14)), 0.0005, 1, 50), "lona", 0.6)
    for y, z in ((0.315, -0.0035), (-0.275, -0.0715)): anilla(A, 0, y, z); A.pon("baseAnilla", cil((0, y, z + 0.006), (0, y, z + 0.0165), 0.0042, 12), "acero", 0.5)


def accion(A):
    c = torno([(-0.064, 0), (-0.064, 0.0155), (-0.062, 0.0168), (0.196, 0.0168), (0.198, 0.0158), (0.198, 0)], 0, EJE, 36)
    c = boole(c, caja((0.012, 0.0355, EJE + 0.009), (0.026, 0.074, 0.021))); c = boole(c, cil((0, -0.08, EJE), (0, 0.072, EJE), 0.0102, 20)); c = boole(c, caja((0.012, -0.035, EJE - 0.002), (0.024, 0.0155, 0.0155)))
    A.pon("cajon", bisela(c, 0.0007, 2, 35), "pavon", 1.4); A.pon("fondo", caja((0.001, 0.036, EJE - 0.0065), (0.015, 0.07, 0.003)), "acero", 0.5)
    b = [(-0.0085, EJE + 0.0145), (-0.0085, EJE + 0.0205), (-0.0065, EJE + 0.0225), (0.0065, EJE + 0.0225), (0.0085, EJE + 0.0205), (0.0085, EJE + 0.0145)]
    for y0, y1 in ((-0.055, -0.008), (0.08, 0.15)): A.pon("baseMira", bisela(prisma(b, y0, y1, "y"), 0.0006, 1), "pavon", 0.8)
    # el cerrojo, su manija y el protector del percutor giran y corren juntos
    A.pon("cerrojo", torno([(-0.066, 0), (-0.066, 0.0098), (0.0, 0.0098), (0.0655, 0.0098), (0.0665, 0.009), (0.0665, 0)], 0, EJE, 24), "acero", 1.1, "manija")
    A.pon("percutor", torno([(-0.099, 0), (-0.099, 0.004), (-0.097, 0.0062), (-0.09, 0.0095), (-0.078, 0.0122), (-0.0665, 0.0128), (-0.0655, 0.0118), (-0.0655, 0)], 0, EJE, 26), "pavon", 1.0, "manija")
    raiz = Vector((0.009, -0.036, EJE - 0.0015)); fin = Vector((0.0565, -0.047, 0.0305)); d = (fin - raiz).normalized()
    A.pon("brazo", cil(raiz, fin, 0.0049, 16, 0.0036), "acero", 0.9, "manija")
    import bmesh
    from mathutils import Matrix
    e = bmesh.new(); bmesh.ops.create_uvsphere(e, u_segments=20, v_segments=12, radius=0.0108, matrix=Matrix.Translation(fin + d * 0.007)); A.pon("bola", e, "pavon", 1.0, "manija")
    A.pon("seguro", bisela(prisma([(-0.0605, 0.066), (-0.0465, 0.066), (-0.0455, 0.0705), (-0.0535, 0.0725), (-0.0605, 0.0705)], 0.0125, 0.0165), 0.0008, 1), "acero", 0.7)
    # placa y tapa del depósito, abajo
    A.pon("placa", bisela(prisma(redondo(0.027, 0.0055, 0.002, 0, -0.0035, 2), 0.004, 0.158, "y"), 0.0008, 1), "pavon"); A.pon("tapaDep", bisela(prisma(redondo(0.0235, 0.0065, 0.002, 0, -0.0068, 2), 0.0885, 0.151, "y"), 0.001, 1), "pavon")
    gatillo(A, -0.004, 0.053, True, 0.0135, 0.086)


def canon(A):
    A.pon("canon", torno([(0.19, 0), (0.19, 0.0158), (0.215, 0.0155), (0.262, 0.0128), (0.42, 0.0112), (0.69, 0.0104), (0.69, 0)], 0, EJE + 0.002, 32), "pavon", 1.0)
    j = torno([(0.686, 0), (0.686, 0.0126), (0.688, 0.0138), (0.7565, 0.0138), (0.7595, 0.0118), (0.76, 0.0072), (0.735, 0.0066), (0.735, 0)], 0, EJE + 0.002, 30)
    for i in range(4):
        y = 0.7005 + i * 0.0132; j = boole(j, prisma([(y - 0.0036, EJE - 0.0055), (y + 0.0024, EJE - 0.0055), (y + 0.0048, EJE + 0.0095), (y - 0.0012, EJE + 0.0095)], -0.03, 0.03))
    A.pon("freno", bisela(j, 0.0005, 1, 40), "pavon", 1.0); A.pon("nucleo", cil((0, 0.69, EJE + 0.002), (0, 0.7345, EJE + 0.002), 0.006, 14), "hoyo", 0.2)
    b = [(-0.0125, 0.03), (0.0125, 0.03)]
    A.pon("bandaCanon", bisela(boole(torno([(0.345, 0), (0.345, 0.0142), (0.352, 0.0142), (0.352, 0)], 0, EJE + 0.002, 28), cil((0, 0.3, EJE + 0.002), (0, 0.4, EJE + 0.002), 0.0105, 20)), 0.0003, 1), "acero", 0.5)
    for i, y in enumerate((0.475, 0.489, 0.5035)):   # tela contra el reflejo
        A.pon("trapo", bisela(tajo(tajo(torno([(y - 0.02, 0), (y - 0.02, 0.0134 + 0.0004 * i), (y + 0.02, 0.0132), (y + 0.02, 0)], 0, EJE + 0.002, 20), (0, y + 0.0078, EJE), (0.12 * (-1) ** i, 1, 0.1)), (0, y - 0.0078, EJE), (-0.1 * (-1) ** i, -1, 0.08)), 0.0005, 1, 50), "lona", 0.8)


def arma(A):
    im = marcas([(30, 40, "CAL. .308", 84), (30, 150, "Nº 3341", 60)], (768, 256))
    def pavon(q, c, r, m, h): c, h = T.grabado(q, c, h, im, 0, -1, (0.09, 0.17), (EJE - 0.0065, EJE + 0.0105), 0.00016, "#a9adb0"); return c, r, m, h
    def rauli(q, c, r, m, h): return picado(q, c, r, m, h, zona_puno(q, -0.09, -0.02, 0.012, -0.085), 0.0026, 0.0004, "#1a0c06")
    T.DETALLES.update(pavon=pavon, rauli=rauli); caja_madera(A); accion(A); canon(A); telescopio(A, -0.112, 0.205, LENTE, soportes=(-0.028, 0.105), base=EJE + 0.02, torre=0.04)


if __name__ == "__main__": principal("cerrojo", arma)
