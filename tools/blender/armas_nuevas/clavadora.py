# Metrorunners · tools/blender/armas_nuevas/clavadora.py — clavadora a gas: herramienta de obra con tubo de gas, peine de clavos inclinado, batería y miras soldadas a mano.
# Uso: python tools/blender/armas_nuevas/clavadora.py [carpeta de salida: modelos]
from comun import *
from mathutils import Euler, Vector

EJE, MIRA = 0.06, 0.1375


def carcasa(A):
    P = [(-0.083, 0.046), (-0.0875, 0.07), (-0.078, 0.096), (-0.052, 0.109), (-0.01, 0.1135), (0.045, 0.1115), (0.09, 0.1015), (0.1115, 0.0865), (0.1165, 0.062), (0.109, 0.034), (0.092, 0.0225), (0.045, 0.0185), (-0.03, 0.0185), (-0.066, 0.0275)]
    b = curva(P, 0.0085); c = tallado(b, lambda y: 0.064, 0.021, 5)
    for s in (-1, 1):
        for i in range(6): c = boole(c, prisma([(q[0] - 0.052 + i * 0.0105 + 0.25 * (q[1] - 0.072), q[1]) for q in redondo(0.0048, 0.036, 0.0022, 0, 0.072, 2)], s * 0.0265, s * 0.05))
        c = boole(c, prisma(curva([(0.032, 0.042), (0.03, 0.076), (0.04, 0.0885), (0.075, 0.084), (0.09, 0.07), (0.088, 0.046), (0.074, 0.038)], 0.007), s * 0.0305, s * 0.05))
    A.pon("carcasa", bisela(c, 0.0007, 1, 45), "amarillo", 1.4)
    # goma: lomo contra golpes y banda de atrás
    for y0, y1, k in ((-0.1, -0.0655, 0.0022), (0.0935, 0.13, 0.002)): A.pon("tope", bisela(tajo(tajo(tallado(b, lambda y: 0.064, 0.021, 5, k), (0, y1, 0), (0, 1, 0.12)), (0, y0, 0), (0, -1, 0)), 0.0012, 1, 60), "goma", 0.9)
    A.pon("costura", tajo(tajo(tallado(b, lambda y: 0.064, 0.021, 4, 0.0004), (0.0009, 0, 0), (1, 0, 0)), (-0.0009, 0, 0), (-1, 0, 0)), "hoyo", 0.4)
    for s in (-1, 1):
        for y, z in ((-0.035, 0.035), (0.02, 0.0995), (0.02, 0.031), (0.1, 0.0555)): tornillo(A, s * 0.0285, y, z, 0.0036, s)
        A.pon("placa", bisela(prisma(curva([(0.036, 0.046), (0.0345, 0.074), (0.043, 0.0845), (0.073, 0.08), (0.0855, 0.068), (0.0838, 0.049), (0.0725, 0.0425)], 0.008), s * 0.0295, s * 0.0318), 0.0006, 1), "pavon", 1.0)
    A.pon("franja", bisela(tajo(tajo(tallado(b, lambda y: 0.064, 0.021, 5, 0.0006), (0, 0.0215, 0), (0, 1, 0)), (0, 0.0035, 0), (0, -1, 0)), 0.0003, 1, 60), "aviso", 0.9)


def motor(A):
    p = [(0.1, 0), (0.1, 0.0335)]
    for i in range(6): y = 0.112 + i * 0.0088; p += [(y, 0.0335), (y + 0.0006, 0.0372), (y + 0.0042, 0.0372), (y + 0.0048, 0.0335)]
    p += [(0.168, 0.0325), (0.18, 0.027), (0.206, 0.0225), (0.209, 0.0205), (0.209, 0)]; A.pon("cilindro", torno(p, 0, EJE, 36), "acero", 1.1)
    for i in range(6): a = i * PI / 3 + PI / 6; A.pon("perno", torno([(0.1755, 0.0036), (0.1905, 0.0036), (0.1912, 0.0028), (0.1912, 0)], 0.0262 * math.cos(a), EJE + 0.0262 * math.sin(a), 6), "pavon", 0.5)
    A.pon("nariz", torno([(0.2, 0), (0.2, 0.0135), (0.236, 0.0125), (0.238, 0.0108), (0.262, 0.0102), (0.2635, 0.0092), (0.2635, 0.0042), (0.24, 0.004), (0.24, 0)], 0, EJE - 0.009, 26), "pavon", 1.0)
    # punta de seguridad: corre hacia atrás con cada clavo
    n = boole(torno([(0.2555, 0), (0.2555, 0.0148), (0.257, 0.0158), (0.268, 0.0158), (0.2745, 0.0132), (0.2745, 0)], 0, EJE - 0.009, 24), cil((0, 0.2, EJE - 0.009), (0, 0.3, EJE - 0.009), 0.0106, 20))
    for i in range(6): a = i * PI / 3; n = boole(n, caja((0.0135 * math.cos(a), 0.273, EJE - 0.009 + 0.0135 * math.sin(a)), (0.0075, 0.007, 0.0045), Euler((0, -a, 0))))
    A.pon("punta", bisela(n, 0.0005, 1, 45), "acero", 1.0, "punta")
    for s in (-1, 1): A.pon("varilla", cil((s * 0.0195, 0.246, EJE + 0.0165), (s * 0.0135, 0.27, EJE - 0.004), 0.0021, 8), "acero", 0.5, "punta")
    for s in (-1, 1): A.pon("varillaFija", cil((s * 0.0235, 0.18, EJE + 0.02), (s * 0.0195, 0.247, EJE + 0.0165), 0.0026, 10), "acero", 0.5)


def gas(A):
    z = 0.0865; A.pon("cuna", bisela(boole(prisma(redondo(0.058, 0.05, 0.016, 0, z - 0.004, 4), -0.105, -0.07, "y"), cil((0, -0.2, z), (0, 0, z), 0.0262, 30)), 0.0012, 2, 45), "polimero")
    A.pon("tubo", torno([(-0.193, 0), (-0.193, 0.0168), (-0.1905, 0.0192), (-0.186, 0.0192), (-0.183, 0.0215), (-0.175, 0.0248), (-0.166, 0.0258), (-0.07, 0.0258), (-0.066, 0.0235), (-0.066, 0)], 0, z, 34), "rojo", 1.2)
    A.pon("valvula", torno([(-0.2125, 0), (-0.2125, 0.0065), (-0.211, 0.0076), (-0.2035, 0.0076), (-0.2035, 0.0052), (-0.198, 0.0052), (-0.198, 0.0105), (-0.192, 0.0105), (-0.192, 0)], 0, z, 18), "laton", 0.9)
    A.pon("banda", bisela(boole(torno([(-0.139, 0), (-0.139, 0.0278), (-0.128, 0.0278), (-0.128, 0)], 0, z, 34), cil((0, -0.2, z), (0, 0, z), 0.0257, 34)), 0.0004, 1), "acero", 0.7); A.pon("hebilla", bisela(caja((0, -0.1335, z - 0.0305), (0.011, 0.0135, 0.0068)), 0.001, 1), "acero", 0.7)
    # manguera al motor, con sus abrazaderas
    M = [Vector(p) for p in ((0.0, -0.2, z - 0.006), (0.018, -0.204, z - 0.022), (0.037, -0.17, z - 0.031), (0.0405, -0.11, z - 0.036), (0.0385, -0.05, z - 0.032), (0.037, -0.012, z - 0.03))]; L = []
    for i in range(len(M) - 1):
        a, b, c, d = M[max(0, i - 1)], M[i], M[i + 1], M[min(len(M) - 1, i + 2)]
        for k in range(6): t = k / 6; L.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    L.append(M[-1]); import bmesh
    bm = bmesh.new(); R = []
    for i, q in enumerate(L):
        t = (L[min(i + 1, len(L) - 1)] - L[max(i - 1, 0)]).normalized(); u = t.cross(Vector((0, 0, 1))).normalized(); v = u.cross(t); R.append([bm.verts.new(q + (u * math.cos(k * PI / 5) + v * math.sin(k * PI / 5)) * 0.0045) for k in range(10)])
    for a, b in zip(R, R[1:]):
        for k in range(10): bm.faces.new((a[k], a[(k + 1) % 10], b[(k + 1) % 10], b[k]))
    bm.faces.new(R[0]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); A.pon("manguera", bm, "goma", 0.8)
    A.pon("codo", torno([(0.03, 0.0068), (0.0415, 0.0068), (0.0425, 0.0058), (0.0425, 0)], -0.012, z - 0.03, 14, "x"), "laton", 0.7)


def peine(A):
    # riel inclinado: del cañón hacia la batería; se saca entero
    a, b = Vector((0, 0.2, 0.034)), Vector((0, 0.0585, -0.1065)); d = (b - a).normalized(); r = Euler((math.atan2(d.y, -d.z) * -1, 0, 0)); L = (b - a).length; m = (a + b) / 2
    e = lambda t, lado=0.0: a + d * t + Vector((0, -d.z, d.y)) * lado
    def barra(t0, t1, w, g, x=0.0, lado=0.0):
        P = [e(t0, lado - g / 2), e(t1, lado - g / 2), e(t1, lado + g / 2), e(t0, lado + g / 2)]; return prisma([(p.y, p.z) for p in P], x - w / 2, x + w / 2)
    c = barra(0.004, L, 0.0195, 0.0345)
    for s in (-1, 1): c = boole(c, barra(0.026, L - 0.022, 0.012, 0.0125, s * 0.0145, 0.003)); c = boole(c, barra(0.018, L - 0.014, 0.012, 0.0032, s * 0.0148, -0.0105))
    A.pon("peine", bisela(c, 0.0009, 2, 35), "pavon", 1.2, "cargador")
    for k in range(17):
        q = e(0.032 + k * 0.0087, 0.003)
        for s in (-1, 1): u = Vector((0, -d.z, d.y)); A.pon("clavo", cil(Vector((s * 0.0082, 0, 0)) + q - u * 0.0062, Vector((s * 0.0082, 0, 0)) + q + u * 0.0062, 0.0024, 7), "laton", 0.3, "cargador")
    A.pon("tapaPeine", bisela(barra(L - 0.004, L + 0.0075, 0.0245, 0.0405), 0.002, 2), "goma", 0.8, "cargador"); t = barra(0.0, 0.024, 0.0265, 0.043); A.pon("brocal", bisela(t, 0.0018, 2), "polimero", 0.9)
    A.pon("gancho", bisela(prisma([(e(0.012, 0.03).y, e(0.012, 0.03).z), (e(0.026, 0.0215).y, e(0.026, 0.0215).z), (e(0.026, 0.0265).y, e(0.026, 0.0265).z), (e(0.008, 0.036).y, e(0.008, 0.036).z)], -0.005, 0.005), 0.0008, 1), "acero", 0.5)


def bateria(A):
    c = bisela(prisma([(-0.0735, -0.1105), (0.0385, -0.1105), (0.0425, -0.118), (0.0425, -0.1385), (0.036, -0.1455), (-0.0715, -0.1455), (-0.079, -0.1385), (-0.079, -0.118)], -0.0262, 0.0262), 0.0036, 3, 30)
    for s in (-1, 1):
        for i in range(4): c = boole(c, caja((s * 0.0262, -0.055 + i * 0.0085, -0.128), (0.003, 0.0036, 0.021)))
    A.pon("bateria", bisela(c, 0.0005, 1, 60), "polimero", 1.1); A.pon("traba", bisela(caja((0, 0.0425, -0.125), (0.021, 0.006, 0.0125)), 0.0012, 2), "rojo", 0.7)
    A.pon("cintaBat", bisela(prisma([(0.0, -0.1098), (0.0195, -0.1098), (0.0195, -0.1462), (0.0, -0.1462)], -0.0269, 0.0269), 0.0032, 2, 40), "cinta", 0.9)
    for i in range(3): A.pon("luz", cil((-0.0262, -0.0 - 0.0, 0) if False else (-0.0258, 0.0275 + i * 0.0048, -0.122), (-0.0269, 0.0275 + i * 0.0048, -0.122), 0.0014, 8), "rojo" if i == 0 else "hoyo", 0.3)


def arma(A):
    im = marcas([(30, 30, "GAS", 130), (30, 180, "USE PROTECCIÓN", 46)], (512, 256))
    def pavon(q, c, r, m, h): c, h = T.grabado(q, c, h, im, 0, -1, (0.0375, 0.0835), (0.0475, 0.0725), 0.0002, "#c8b48a"); c, h = T.grabado(q, c, h, im, 0, 1, (0.0375, 0.0835), (0.0475, 0.0725), 0.0002, "#c8b48a"); return c, r, m, h
    def polimero(q, c, r, m, h): return picado(q, c, r, m, h, zona_puno(q, -0.1))
    T.DETALLES.update(pavon=pavon, polimero=polimero); carcasa(A); motor(A); gas(A); peine(A); bateria(A); puno(A, "polimero", 0.0345, 1.2, 0.024, -0.112, None); gatillo(A, 0.0185, 0.0455, True, 0.0125, 0.0835, "polimero")
    aro_mira(A, -0.03, MIRA, 0.1115); A.pon("cordon", bisela(caja((0, -0.03, 0.1105), (0.027, 0.03, 0.0035)), 0.0012, 2), "acero", 0.6); poste(A, 0.146, MIRA, 0.0985)
    A.pon("pieSold", bisela(caja((0, 0.146, 0.0975), (0.014, 0.026, 0.007)), 0.0016, 2), "acero", 0.6)


if __name__ == "__main__": principal("clavadora", arma)
