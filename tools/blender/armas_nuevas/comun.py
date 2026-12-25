# Metrorunners · tools/blender/armas_nuevas/comun.py — piezas que comparten las armas nuevas: riel, empuñadura, gatillo, miras de aro, pasadores y marcas grabadas.
# Medidas en metros y ejes de taller_armas.py: empuñadura en el origen, cañón +Y, arriba +Z, derecha +X.
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import bpy
import taller_armas as T
from taller_armas import prisma, caja, cil, torno, toro, redondo, curva, tallado, tajo, boole, bisela, junta

PI = math.pi


def riel(A, y0, y1, z, mat="pavon", paso=0.01, prio=0.9):
    """riel de dientes: z es donde apoya; queda 9 mm más alto"""
    bajo = [(-0.0078, z - 0.001), (-0.0078, z + 0.0028), (0.0078, z + 0.0028), (0.0078, z - 0.001)]; A.pon("rielBase", prisma(bajo, y0, y1, "y"), mat, prio)
    d = [(-0.0078, z + 0.0026), (-0.0106, z + 0.0052), (-0.0106, z + 0.0068), (-0.0086, z + 0.009), (0.0086, z + 0.009), (0.0106, z + 0.0068), (0.0106, z + 0.0052), (0.0078, z + 0.0026)]
    n = int((y1 - y0) / paso); L = (y1 - y0) / n; A.pon("riel", junta(*[prisma(d, y0 + i * L + 0.0002, y0 + i * L + L * 0.55, "y") for i in range(n)]), mat, prio)


def pasador(A, y, z, x, r=0.0034, mat="acero"):
    """pasador que cruza el cajón y asoma por los dos costados"""
    for s in (-1, 1): A.pon("pasador", torno([(s * (x - 0.002), r), (s * (x + 0.0003), r), (s * (x + 0.0008), r * 0.82), (s * (x + 0.0008), r * 0.45), (s * (x + 0.0003), r * 0.4), (s * (x + 0.0003), 0)], y, z, 14, "x"), mat, 0.6)


def tornillo(A, x, y, z, r=0.003, s=1, mat="acero"):
    """cabeza de tornillo con hexágono hundido, en un costado"""
    A.pon("tornillo", torno([(x, r), (x + s * 0.0014, r), (x + s * 0.0019, r * 0.8), (x + s * 0.0019, r * 0.5), (x + s * 0.0008, r * 0.5), (x + s * 0.0008, 0)], y, z, 12, "x"), mat, 0.6)


def puno(A, mat="polimero", ancho=0.0335, prio=1.2, alto=0.014, largo=-0.118, tapa="goma"):
    """empuñadura de pistola con lomo para la palma, resaltes para los dedos y tapa"""
    P = [(-0.034, alto + 0.03, 1), (-0.047, alto + 0.012), (-0.0525, -0.006), (-0.0465, -0.034), (-0.0545, -0.07), (-0.0665, largo), (-0.0755, largo - 0.03, 1), (-0.0345, largo - 0.03, 1), (-0.0265, largo), *([(-0.0185, -0.089)] if largo < -0.1 else []), (-0.0185, -0.077), (-0.0085, -0.062), (-0.0065, -0.045), (0.003, -0.026), (0.0125, -0.008), (0.0165, alto), (0.0165, alto + 0.03, 1)]
    b = curva(P, 0.006); an = lambda y: ancho + max(0.0, -y - 0.02) * 0.05
    c = tajo(tallado(b, an, 0.0118, 4), (0, 0, alto), (0, 0, 1))
    c = bisela(tajo(c, (0, 0, largo), (0, 0, -1)), 0.0045, 3, 60) if tapa == "redonda" else tajo(c, (0, 0, largo), (0, 0, -1))
    A.pon("puno", c, mat, prio)
    if tapa in (None, "redonda"): return
    k = [(-0.0675, largo + 0.003, 1), (-0.0685, largo - 0.0045, 1), (-0.029, largo - 0.0055, 1), (-0.0268, largo + 0.003, 1)]; A.pon("tapaPuno", bisela(prisma([q[:2] for q in k], -0.0168, 0.0168), 0.0022, 2), tapa, 0.8)


def picado(q, c, r, m, h, zona, paso=0.0024, hondo=0.0004, tinta="#0b0c0d"):
    """granulado de la empuñadura: puntos en relieve donde 'zona' vale 1"""
    y, z = q.eje(1), q.eje(2); k = 2 * PI / paso; s = q.m("MULTIPLY", q.m("SINE", q.m("MULTIPLY", q.m("ADD", y, z), k * 0.7071)), q.m("SINE", q.m("MULTIPLY", q.m("SUBTRACT", y, z), k * 0.7071)))
    p = q.rampa(s, 0.1, 0.45); return q.mezcla(q.m("MULTIPLY", q.m("SUBTRACT", 1.0, p), q.m("MULTIPLY", zona, 0.55)), c, tinta), q.m("ADD", r, q.m("MULTIPLY", zona, 0.1)), m, q.m("ADD", h, q.m("MULTIPLY", q.m("MULTIPLY", p, zona), hondo))


def zona_puno(q, z0=-0.108, z1=-0.012, y1=0.03, y0=-0.1):
    """dónde va el granulado: los costados de la empuñadura, bajo el cajón"""
    nx = q.m("ABSOLUTE", q.n("ShaderNodeSeparateXYZ", {0: q.n("ShaderNodeNewGeometry").outputs["Normal"]}).outputs[0]); y, z = q.eje(1), q.eje(2)
    return q.m("MULTIPLY", q.m("MULTIPLY", q.rampa(z, z0, z0 + 0.002), q.rampa(z, z1, z1 - 0.002)), q.m("MULTIPLY", q.m("MULTIPLY", q.rampa(nx, 0.55, 0.75), q.rampa(y, y0, y0 + 0.004)), q.rampa(y, y1, y1 - 0.004)))


def gatillo(A, z=0.013, y=0.046, guarda=True, y0=0.0135, y1=0.0815, mat="pavon"):
    if guarda:
        fuera = curva([(y0 - 0.002, z, 1), (y0 - 0.001, z - 0.014), (y0 + 0.006, z - 0.0235), (y0 + 0.024, z - 0.0282), (y1 - 0.02, z - 0.0278), (y1 - 0.005, z - 0.0195), (y1, z - 0.008), (y1 + 0.001, z, 1)], 0.0045)
        dentro = curva([(y0 + 0.002, z + 0.0005, 1), (y0 + 0.0024, z - 0.0125), (y0 + 0.009, z - 0.0208), (y0 + 0.025, z - 0.0249), (y1 - 0.0215, z - 0.0246), (y1 - 0.0095, z - 0.0175), (y1 - 0.005, z - 0.0075), (y1 - 0.0043, z + 0.0005, 1)], 0.0045)
        A.pon("guardamonte", bisela(boole(prisma(fuera, -0.0062, 0.0062), prisma(dentro, -0.01, 0.01)), 0.0011, 2, 40), mat)
    g = [(y - 0.0015, z), (y - 0.0035, z - 0.009), (y - 0.0025, z - 0.0165), (y + 0.002, z - 0.0222), (y + 0.0042, z - 0.0218), (y + 0.0018, z - 0.016), (y + 0.0018, z - 0.009), (y + 0.0045, z)]
    A.pon("gatillo", bisela(prisma(curva([(*q, 1) if i in (0, 3, 4, 7) else q for i, q in enumerate(g)], 0.003), -0.0036, 0.0036), 0.0011, 2, 40), "acero")


def aro_mira(A, y, z, base, r=0.0046):
    """alza de aro entre dos orejas; z = línea de mira, base = donde apoya"""
    b = z - base; A.pon("aroBase", bisela(caja((0, y, base + 0.002), (0.0235, 0.026, 0.005)), 0.0007, 1), "pavon", 1.1)
    o = [(y - 0.012, base + 0.003), (y - 0.0085, z + 0.001), (y - 0.005, z + 0.0072), (y + 0.004, z + 0.0072), (y + 0.0105, base + b * 0.35), (y + 0.012, base + 0.003)]
    for s in (-1, 1): A.pon("oreja", bisela(prisma(o, s * 0.0078, s * 0.0102), 0.0005, 1), "pavon", 1.1)
    A.pon("aroMira", junta(toro((0, y, z), r, 0.0012, "y", 18, 6), caja((0, y, (base + z - r) / 2 + 0.0006), (0.0046, 0.004, z - r - base))), "pavon", 1.4)
    A.pon("perilla", torno([(0.0102, 0), (0.0102, 0.0038), (0.0128, 0.0038), (0.0134, 0.0031), (0.0134, 0)], y, base + b * 0.55, 14, "x"), "acero", 0.8)


def poste(A, y, z, base, mat="pavon"):
    """punto de mira: poste fino entre dos orejas abiertas"""
    A.pon("posteBase", bisela(caja((0, y, base + 0.0022), (0.021, 0.022, 0.0055)), 0.0007, 1), mat, 0.9); A.pon("poste", torno([(base + 0.003, 0.0028), (z - 0.009, 0.0026), (z - 0.0082, 0.0013), (z - 0.0002, 0.0011), (z, 0.0008), (z, 0)], 0, y, 10, "z"), "acero", 1.0)
    for s in (-1, 1): A.pon("orejaPoste", bisela(boole(prisma([(s * 0.0072, base + 0.004), (s * 0.0098, base + 0.004), (s * 0.0118, z + 0.002), (s * 0.0108, z + 0.0065), (s * 0.0088, z + 0.0062), (s * 0.0092, z + 0.001)], y - 0.0085, y + 0.0085, "y"), caja((s * 0.01, y, base + 0.011), (0.01, 0.0075, 0.006))), 0.0005, 1), mat, 1.0)


def telescopio(A, y0, y1, z, r=0.0128, delante=0.022, atras=0.019, soportes=(), base=0.07, torre=0.0):
    """mira telescópica: tubo torneado, campanas, tapas de lente, torretas moleteadas y anillos con sus tornillos"""
    A.pon("tubo", torno([(y0, 0), (y0, atras * 0.72), (y0 + 0.004, atras * 0.74), (y0 + 0.004, atras * 0.94), (y0 + 0.0, atras * 0.95), (y0 + 0.0012, atras), (y0 + 0.03, atras), (y0 + 0.032, atras * 0.95), (y0 + 0.036, atras * 0.95), (y0 + 0.05, r), (y1 - 0.075, r), (y1 - 0.045, delante * 0.93), (y1 - 0.008, delante * 0.93), (y1 - 0.0065, delante), (y1 - 0.001, delante), (y1, delante * 0.95), (y1 - 0.006, delante * 0.92), (y1 - 0.006, 0)], 0, z, 36), "pavon", 1.1)
    A.pon("lente", torno([(y1 - 0.0058, delante * 0.88), (y1 - 0.0045, delante * 0.5), (y1 - 0.0042, 0)], 0, z, 24), "vidrio", 0.9); A.pon("lente2", torno([(y0 + 0.0038, atras * 0.7), (y0 + 0.0026, atras * 0.4), (y0 + 0.0022, 0)], 0, z, 24), "vidrio", 0.9)
    for k in range(18): a = k * PI / 9; A.pon("moleta", caja((atras * math.cos(a), y0 + 0.016, z + atras * math.sin(a)), (0.0016, 0.022, 0.0016)), "goma", 0.3)
    c = torre; A.pon("cubo", bisela(caja((0, c, z), (r * 2 + 0.003, 0.027, r * 2 + 0.003)), 0.0035, 2), "pavon")
    for eje, s in (("z", 1), ("x", 1)):
        p = [(r + 0.001, 0.0085), (r + 0.0035, 0.0085), (r + 0.0035, 0.0102), (r + 0.0125, 0.0102), (r + 0.0138, 0.009), (r + 0.0138, 0)]; t = torno([(q + (z if eje == "z" else 0), w) for q, w in p], 0 if eje == "z" else c, c if eje == "z" else z, 20, eje)
        A.pon("torreta", bisela(t, 0.0004, 1, 50), "pavon", 0.9)
        for k in range(12): a = k * PI / 6; u, v, w = 0.0102 * math.cos(a), 0.0102 * math.sin(a), r + 0.008; A.pon("moleta", caja((u, c + v, z + w) if eje == "z" else (w, c + u, z + v), (0.0014, 0.0014, 0.0075) if eje == "z" else (0.0075, 0.0014, 0.0014)), "pavon", 0.3)
    for y in soportes:
        b = boole(prisma(redondo(r * 2 + 0.0085, r * 2 + 0.0085, 0.006, 0, z, 3), y - 0.008, y + 0.008, "y"), prisma([(-0.009, base), (0.009, base), (0.011, z - r * 0.4), (-0.011, z - r * 0.4)], y - 0.008, y + 0.008, "y"), "UNION"); A.pon("anillo", bisela(b, 0.0008, 1, 40), "acero", 0.9)
        for sx in (-1, 1):
            for dy in (-0.004, 0.004): A.pon("tornAnillo", torno([(z + r + 0.0035, 0.0018), (z + r + 0.005, 0.0018), (z + r + 0.0055, 0.0013), (z + r + 0.0055, 0)], sx * (r - 0.0005), y + dy, 8, "z"), "pavon", 0.4)


def listones(P, anchos, grueso, giro=None):
    """tira de tela o cuero que sigue los puntos P: anchos por punto, giro = ángulo de cada tramo alrededor del recorrido"""
    import bmesh
    from mathutils import Vector
    P = [Vector(p) for p in P]; n = len(P); L, W, G = [], [], []; giro = giro or [0.0] * n
    for i in range(n - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(n - 1, i + 2)]
        for k in range(4): t = k / 4; L.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)); W.append(anchos[i] + (anchos[i + 1] - anchos[i]) * t); G.append(giro[i] + (giro[i + 1] - giro[i]) * t)
    L.append(P[-1]); W.append(anchos[-1]); G.append(giro[-1]); bm = bmesh.new(); R = []; u = None
    for i, q in enumerate(L):
        t = (L[min(i + 1, len(L) - 1)] - L[max(i - 1, 0)]).normalized(); u = (u - t * u.dot(t)).normalized() if u else t.orthogonal().normalized(); v = t.cross(u); a, b = u * math.cos(G[i]) + v * math.sin(G[i]), v * math.cos(G[i]) - u * math.sin(G[i])
        R.append([bm.verts.new(q + a * (x * W[i] / 2) + b * (y * grueso / 2 + 0.12 * W[i] * (x * x - 0.5) * math.sin(i * 0.9))) for x, y in ((-1, -1), (-0.4, -1), (0.4, -1), (1, -1), (1, 1), (0.4, 1), (-0.4, 1), (-1, 1))])
    for a, b in zip(R, R[1:]):
        for k in range(8): bm.faces.new((a[k], a[(k + 1) % 8], b[(k + 1) % 8], b[k]))
    bm.faces.new(R[0]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm


def anilla(A, x, y, z, eje="x", R=0.0088):
    A.pon("anilla", toro((x, y, z), R, 0.0015, eje, 16, 5), "acero", 0.5)


def marcas(textos, lado=(1024, 256)):
    """lo que se lee grabado: [(x, y, letra, alto)]. Nada de marcas reales"""
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new("L", lado, 0); d = ImageDraw.Draw(im)
    for x, y, t, a in textos: d.text((x, y), t, fill=255, font=ImageFont.truetype("DejaVuSans-Bold.ttf", a))
    r = os.path.join(bpy.app.tempdir, "marcas%d.png" % len(bpy.data.images)); im.save(r); i = bpy.data.images.load(r); i.colorspace_settings.name = "Non-Color"; return i


def principal(nombre, arma):
    T.construye(nombre, arma, os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "modelos"))
