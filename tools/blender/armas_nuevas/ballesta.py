# Metrorunners · tools/blender/armas_nuevas/ballesta.py — ballesta de caza: riel de aluminio, palas partidas, estribo, óptica de tubo con retícula y dos virotes de repuesto.
# Uso: python tools/blender/armas_nuevas/ballesta.py [carpeta de salida: modelos]
# La cuerda y el virote puesto los dibuja el juego (personajes-armas2.js): puntas de las palas en (±0,262; 0,262; alto 0,036) y virote a 0,0555.
from comun import *
from mathutils import Euler, Vector

MIRA, RIEL = 0.0985, 0.0495


def cuerpo(A):
    P = [(0.03, 0.043, 1), (-0.02, 0.0425), (-0.06, 0.0385), (-0.1, 0.0365), (-0.135, 0.044), (-0.18, 0.0525), (-0.28, 0.0535), (-0.385, 0.054, 1), (-0.385, -0.0665, 1), (-0.3, -0.056), (-0.215, -0.0345), (-0.145, -0.0165), (-0.1, -0.0065), (-0.0715, -0.006), (-0.0525, -0.0185), (-0.0485, -0.045), (-0.0605, -0.086), (-0.073, -0.128, 1), (-0.0335, -0.128, 1), (-0.0185, -0.083), (-0.002, -0.046), (0.0105, -0.0165), (0.021, -0.001), (0.05, 0.0045), (0.09, 0.0045, 1), (0.09, 0.043, 1)]
    borde = curva(P, 0.009); an = lambda y: 0.0345 + max(0.0, -y) * 0.02; hace = lambda i=0.0: tallado(borde, an, 0.0135, 4, i)
    m = tajo(tajo(hace(), (0, -0.303, 0), (0, -1, 0)), (0, 0, -0.1), (0, 0, -1)); hueco = curva([(-0.262, 0.026), (-0.262, -0.0225), (-0.235, -0.0205), (-0.175, 0.002), (-0.15, 0.0155), (-0.158, 0.0275), (-0.2, 0.0295)], 0.008)
    A.pon("culata", bisela(boole(m, prisma(hueco, -0.05, 0.05)), 0.0022, 2, 60), "polimero", 1.4)
    c = bisela(tajo(tajo(hace(0.0005), (0, -0.322, 0), (0, -1, 0)), (0, -0.303, 0), (0, 1, 0)), 0.0028, 2, 60)
    for z in range(6): c = boole(c, caja((0, -0.323, 0.034 - z * 0.0155), (0.06, 0.0045, 0.0032)))
    A.pon("cantonera", c, "goma", 0.8); A.pon("tapaPuno", bisela(tajo(tajo(tajo(hace(0.0006), (0, -0.13, 0), (0, -1, 0)), (0, 0, -0.106), (0, 0, -1)), (0, 0, -0.1), (0, 0, 1)), 0.0018, 2, 60), "goma", 0.6)
    for y, k in ((-0.1645, 0.0012), (-0.181, 0.0017), (-0.1965, 0.0012)):
        b = tallado(curva([(-0.12, 0.041, 1), (-0.18, 0.0525), (-0.27, 0.0535, 1), (-0.27, 0.03, 1), (-0.158, 0.027, 1), (-0.12, 0.024, 1)], 0.008), an, 0.0105, 4, k); n = Vector((0, 1, 0.1 * (1 if k > 0.0015 else -1))); A.pon("lona", bisela(tajo(tajo(b, (0, y + 0.0086, 0.04), n), (0, y - 0.0086, 0.04), -n), 0.0004, 1, 60), "lona", 0.9)


def riel_virote(A):
    f = [(-0.0165, 0.0055), (-0.0195, 0.0125), (-0.0195, 0.0345), (-0.0145, 0.0445), (-0.0105, RIEL + 0.001), (-0.0035, RIEL + 0.001), (0.0, RIEL - 0.003), (0.0035, RIEL + 0.001), (0.0105, RIEL + 0.001), (0.0145, 0.0445), (0.0195, 0.0345), (0.0195, 0.0125), (0.0165, 0.0055)]
    c = prisma(f, 0.03, 0.408, "y")
    for i in range(5):
        for s in (-1, 1): c = boole(c, prisma([(q[0] + 0.155 + i * 0.0365, q[1]) for q in redondo(0.0265, 0.0115, 0.005, 0, 0.0235, 3)], s * 0.0125, s * 0.03))
    A.pon("riel", bisela(c, 0.0008, 2, 30), "oliva", 1.3)
    # guardamano por debajo, con canales para los dedos y una pestaña que los aleja de la cuerda
    P = [(0.128, 0.018, 1), (0.13, -0.0005), (0.14, -0.0065), (0.17, -0.0085), (0.24, -0.0085), (0.3, -0.0055), (0.322, 0.0025), (0.326, 0.018, 1)]; g = prisma(curva(P, 0.007), -0.0205, 0.0205); g = bisela(g, 0.006, 3, 40)
    for i in range(9): g = boole(g, caja((0, 0.155 + i * 0.0175, -0.0095), (0.06, 0.0055, 0.0065)))
    A.pon("guardamano", bisela(g, 0.0006, 1, 45), "polimero", 1.1)
    for s in (-1, 1): A.pon("pestana", bisela(prisma([(s * 0.0185, 0.0165), (s * 0.0275, 0.0195), (s * 0.0285, 0.0225), (s * 0.0185, 0.0235)], 0.148, 0.312, "y"), 0.001, 2), "polimero", 0.8)
    # caja de la nuez: engancha la cuerda y sostiene el virote
    n = prisma([(0.005, 0.0405), (0.005, 0.0585), (0.018, 0.0705), (0.074, 0.0705), (0.0905, 0.062), (0.0905, 0.0405)], -0.0195, 0.0195); n = boole(n, caja((0, 0.075, 0.057), (0.0155, 0.06, 0.017))); n = boole(n, caja((0, 0.078, 0.0535), (0.05, 0.0145, 0.0085))); A.pon("cajaNuez", bisela(n, 0.0012, 2, 34), "polimero", 1.1)
    A.pon("nuez", torno([(-0.007, 0), (-0.007, 0.0085), (0.007, 0.0085), (0.007, 0)], 0.0665, 0.0485, 20, "x"), "acero", 0.6); pasador(A, 0.0205, 0.0545, 0.0195, 0.0036); pasador(A, 0.0665, 0.0625, 0.0195, 0.0026)
    A.pon("seguro", bisela(prisma([(0.0085, 0.0565), (0.018, 0.0595), (0.018, 0.0635), (0.004, 0.0655), (-0.0015, 0.0605)], 0.0193, 0.0232), 0.0008, 1), "rojo", 0.6); gatillo(A, 0.0085, 0.0465, True, 0.0165, 0.0855, "polimero"); A.pon("base", bisela(caja((0, 0.052, 0.0105), (0.0285, 0.083, 0.0075)), 0.0012, 1), "polimero", 0.7)


def palas(A):
    c = prisma([(-0.046, 0.3685), (-0.0585, 0.3785), (-0.0585, 0.392), (-0.036, 0.4075), (0.036, 0.4075), (0.0585, 0.392), (0.0585, 0.3785), (0.046, 0.3685), (0.0215, 0.345), (-0.0215, 0.345)], 0.0165, 0.0555, "z")
    c = boole(c, prisma([(-0.01, 0.03), (0.01, 0.03), (0.01, 0.07), (-0.01, 0.07)], 0.0465, 0.07, "z") if False else prisma([(-0.0085, RIEL + 0.0005), (0.0085, RIEL + 0.0005), (0.0105, 0.08), (-0.0105, 0.08)], 0.3, 0.45, "y"))
    for s in (-1, 1): c = boole(c, prisma([(s * 0.014, 0.379), (s * 0.03, 0.374), (s * 0.0445, 0.3805), (s * 0.034, 0.3965), (s * 0.014, 0.3985)], 0.0, 0.08, "z"))
    A.pon("cepo", bisela(c, 0.0016, 2, 34), "oliva", 1.2)
    Q = [(0.044, 0.382), (0.08, 0.3835), (0.13, 0.372), (0.18, 0.347), (0.224, 0.309), (0.262, 0.2635)]
    for s in (-1, 1):
        A.pon("bolsillo", bisela(prisma(redondo(0.031, 0.046, 0.004, s * 0.0505, 0.036, 3), 0.3715, 0.3945, "y"), 0.0018, 2, 45), "pavon", 0.9); A.pon("pernoPala", torno([(0.0585, 0.0062), (0.0625, 0.0062), (0.0634, 0.0052), (0.0634, 0.003), (0.0605, 0.003), (0.0605, 0)], s * 0.0505, 0.383, 14, "z"), "acero", 0.7)
        for z in (-0.0108, 0.0108):
            q = curva(Q, 0.012, False); L, R = [], []
            for i, p in enumerate(q):
                a, b = q[max(0, i - 1)], q[min(len(q) - 1, i + 1)]; l = math.dist(a, b); n = (-(b[1] - a[1]) / l, (b[0] - a[0]) / l); t = i / (len(q) - 1); w = 0.0046 - 0.0014 * t; L.append((s * (p[0] + n[0] * w), p[1] + n[1] * w)); R.append((s * (p[0] - n[0] * w), p[1] - n[1] * w))
            A.pon("pala", bisela(prisma(L + R[::-1], 0.036 + z - 0.0062, 0.036 + z + 0.0062, "z"), 0.0011, 2, 45), "pala", 1.0)
        A.pon("polea", bisela(boole(torno([(0.0312, 0), (0.0312, 0.0155), (0.0325, 0.0165), (0.0345, 0.0145), (0.0375, 0.0145), (0.0395, 0.0165), (0.0408, 0.0155), (0.0408, 0)], s * 0.262, 0.262, 30, "z"), junta(*[cil((s * 0.262 + 0.0088 * math.cos(k * PI / 2), 0.262 + 0.0088 * math.sin(k * PI / 2), 0.0), (s * 0.262 + 0.0088 * math.cos(k * PI / 2), 0.262 + 0.0088 * math.sin(k * PI / 2), 0.08), 0.0034, 12) for k in range(4)])), 0.0004, 1, 45), "acero", 1.0)
        A.pon("eje", torno([(0.0165, 0), (0.0165, 0.0034), (0.0172, 0.0042), (0.0215, 0.0042), (0.0215, 0.0028), (0.0505, 0.0028), (0.0505, 0.0042), (0.0548, 0.0042), (0.0555, 0.0034), (0.0555, 0)], s * 0.262, 0.262, 12, "z"), "pavon", 0.6)
    import bmesh   # estribo: fierro doblado para pisar al cargar
    E = [Vector(p) for p in ((-0.031, 0.4, 0.024), (-0.041, 0.418, 0.017), (-0.047, 0.436, -0.002), (-0.043, 0.447, -0.028), (-0.024, 0.45, -0.037), (0.0, 0.4505, -0.039), (0.024, 0.45, -0.037), (0.043, 0.447, -0.028), (0.047, 0.436, -0.002), (0.041, 0.418, 0.017), (0.031, 0.4, 0.024))]; bm = bmesh.new(); R = []
    for i, p in enumerate(E):
        t = (E[min(i + 1, 10)] - E[max(i - 1, 0)]).normalized(); u = t.cross(Vector((0, 1, 0.3))).normalized(); v = u.cross(t); R.append([bm.verts.new(p + (u * math.cos(k * PI / 6) + v * math.sin(k * PI / 6)) * 0.0052) for k in range(12)])
    for a, b in zip(R, R[1:]):
        for k in range(12): bm.faces.new((a[k], a[(k + 1) % 12], b[(k + 1) % 12], b[k]))
    bm.faces.new(R[0]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); A.pon("estribo", bm, "acero", 0.9)
    A.pon("gomaEstribo", torno([(-0.0265, 0), (-0.0265, 0.0072), (-0.0255, 0.008), (0.0255, 0.008), (0.0265, 0.0072), (0.0265, 0)], 0.4502, -0.0375, 16, "x"), "goma", 0.7)


def optica(A):
    # tubo abierto: se mira por dentro y la retícula de alambre queda en el centro
    y0, y1, z = -0.03, 0.074, MIRA; p = [(y0, 0.0122), (y0, 0.0162), (y0 + 0.0012, 0.0172), (y0 + 0.0145, 0.0172), (y0 + 0.016, 0.0152), (y1 - 0.024, 0.0152), (y1 - 0.0215, 0.0172), (y1 - 0.0012, 0.0172), (y1, 0.0162), (y1, 0.0136), (y0, 0.0122)]
    import bmesh
    bm = bmesh.new(); n = 36; R = [[bm.verts.new((r * math.cos(k * 2 * PI / n), y, z + r * math.sin(k * 2 * PI / n))) for k in range(n)] for y, r in p[:-1]]; R.append(R[0])
    for a, b in zip(R, R[1:]):
        for k in range(n): bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); A.pon("tubo", bisela(bm, 0.0004, 1, 45), "pavon", 1.2)
    for d in ((1, 0), (0, 1)): A.pon("reticula", caja((0, 0.055, z), (0.0268 if d[0] else 0.00035, 0.0005, 0.00035 if d[0] else 0.0268)), "hoyo", 0.3)
    A.pon("centro", cil((0, 0.0545, z), (0, 0.0555, z), 0.0007, 8), "rojo", 0.3)
    A.pon("torreta", bisela(torno([(z + 0.014, 0.0078), (z + 0.0185, 0.0078), (z + 0.0185, 0.0092), (z + 0.0265, 0.0092), (z + 0.0275, 0.0082), (z + 0.0275, 0)], 0, 0.021, 18, "z"), 0.0004, 1, 50), "pavon", 0.8); A.pon("torreta", bisela(torno([(0.014, 0.0078), (0.0185, 0.0078), (0.0185, 0.0092), (0.0265, 0.0092), (0.0275, 0.0082), (0.0275, 0)], 0.021, z, 18, "x"), 0.0004, 1, 50), "pavon", 0.8)
    for y in (0.0025, 0.0405): A.pon("soporte", bisela(boole(prisma([(-0.0115, 0.069), (0.0115, 0.069), (0.0145, z - 0.006), (0.0175, z + 0.002), (0.0125, z + 0.0145), (-0.0125, z + 0.0145), (-0.0175, z + 0.002), (-0.0145, z - 0.006)], y - 0.0062, y + 0.0062, "y"), cil((0, -0.1, z), (0, 0.1, z), 0.0151, 30)), 0.0007, 1, 40), "acero", 0.9)
    A.pon("puente", bisela(caja((0, 0.031, 0.0705), (0.0215, 0.079, 0.006)), 0.0009, 1), "pavon", 0.8)


def aljaba(A):
    for y in (0.142, 0.268): A.pon("sostenes", bisela(prisma(redondo(0.0165, 0.041, 0.005, -0.0275, 0.0115, 3), y - 0.0065, y + 0.0065, "y"), 0.0012, 2, 45), "goma", 0.8)
    for z in (0.0205, 0.0022):
        x = -0.0305; A.pon("astil", cil((x - 0.006, 0.055, z), (x - 0.006, 0.372, z), 0.0043, 14), "polimero", 0.9); A.pon("cola", torno([(0.047, 0), (0.047, 0.004), (0.048, 0.0049), (0.0605, 0.0049), (0.061, 0)], x - 0.006, z, 14), "naranja", 0.6)
        A.pon("puntaVirote", torno([(0.369, 0), (0.369, 0.0048), (0.379, 0.0048), (0.384, 0.004), (0.404, 0.0006), (0.4042, 0)], x - 0.006, z, 14), "acero", 0.8)
        for k in range(3): a = k * 2 * PI / 3 + 0.5; d = Vector((math.cos(a), 0, math.sin(a))); u = Vector((-d.z, 0, d.x)); c = Vector((x - 0.006, 0, z)); import bmesh; bm = bmesh.new(); V = [bm.verts.new(c + d * h + u * (0.0004 * s) + Vector((0, y, 0))) for s in (-1, 1) for h, y in ((0.004, 0.064), (0.0125, 0.069), (0.0118, 0.088), (0.004, 0.107))]; [bm.faces.new([V[i] for i in f]) for f in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0))]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); A.pon("pluma", bm, "naranja" if k else "venda", 0.6)


def arma(A):
    im = marcas([(30, 40, "175 LB", 100), (440, 60, "Nº 552", 80)], (768, 200))
    def oliva(q, c, r, m, h): c, h = T.grabado(q, c, h, im, 0, 1, (0.092, 0.138), (0.0145, 0.0265), 0.00016, "#14160f"); return c, r, m, h
    def polimero(q, c, r, m, h): return picado(q, c, r, m, h, zona_puno(q, -0.096))
    def pala(q, c, r, m, h):   # capas de fibra a lo largo, con las puntas pintadas
        v = q.ruido(300, 2, (1, 0.12, 6)); c = q.mezcla(q.m("MULTIPLY", v, 0.5), c, "#3a3c3e"); return q.mezcla(q.rampa(q.m("ABSOLUTE", q.eje(0)), 0.196, 0.198), c, q.mezcla(q.rampa(q.ruido(60, 4), 0.5, 0.66), "#a8481c", "#3a2a22")), 0.42, m, h
    T.DETALLES.update(oliva=oliva, polimero=polimero, pala=pala); cuerpo(A); riel_virote(A); palas(A); optica(A); aljaba(A)


if __name__ == "__main__": principal("ballesta", arma)
