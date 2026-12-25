# Metrorunners · tools/blender/armas_nuevas/bombeo.py — escopeta de bombeo cal. 12: cajón fosfatado, culata de nogal con empuñadura de pistola, mira de aro y porta cartuchos al costado.
# Uso: python tools/blender/armas_nuevas/bombeo.py [carpeta de salida: modelos]
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import bpy
from mathutils import Euler, Vector
import taller_armas as T
from taller_armas import prisma, caja, cil, torno, toro, redondo, curva, tallado, tajo, boole, bisela, junta

BORE, TUBO, PI = 0.0605, 0.0315, math.pi   # alto del eje del cañón y del depósito


def culata(A):
    # contorno de la culata con su empuñadura: una sola pieza de madera (y, z; 1 = esquina viva)
    P = [(-0.008, 0.074, 1), (-0.028, 0.0735), (-0.06, 0.068), (-0.105, 0.0555), (-0.16, 0.0505), (-0.26, 0.0495), (-0.385, 0.0485, 1), (-0.385, -0.082, 1), (-0.31, -0.0655), (-0.22, -0.0385), (-0.145, -0.0165),
         (-0.098, -0.0045), (-0.07, -0.0035), (-0.0505, -0.0165), (-0.046, -0.045), (-0.0605, -0.088), (-0.072, -0.135, 1), (-0.032, -0.135, 1), (-0.0175, -0.083), (-0.001, -0.045), (0.0125, -0.012), (0.0185, 0.012), (0.0195, 0.045, 1)]
    borde = curva(P, 0.0085); ancho = lambda y: 0.0335 + max(0.0, -y) * 0.024
    hace = lambda infla=0.0: tallado(borde, ancho, 0.0165, 4, infla)
    m = tajo(hace(), (0, -0.332, 0), (0, -1, 0)); pie = lambda b, z, s: tajo(b, (0, -0.045, z), (0, -0.16 * s, -s)); A.pon("culata", pie(m, -0.1025, 1), "madera", 1.5)
    A.pon("tapaPuno", bisela(pie(pie(tajo(hace(0.0007), (0, -0.12, 0), (0, -1, 0)), -0.1085, 1), -0.1025, -1), 0.0022, 2, 60), "polimero", 0.8)
    A.pon("separador", tajo(tajo(hace(0.0002), (0, -0.3355, 0), (0, -1, 0)), (0, -0.332, 0), (0, 1, 0)), "acero", 0.8)
    c = tajo(tajo(hace(0.0004), (0, -0.354, 0), (0, -1, 0)), (0, -0.3355, 0), (0, 1, 0)); c = bisela(c, 0.003, 2, 60)
    for z in (0.026, 0.004, -0.018, -0.04): c = boole(c, prisma(redondo(0.0065, 0.013, 0.0032, -0.345, z, 3), -0.05, 0.05))
    A.pon("cantonera", c, "goma", 0.8)
    # reparación: lona amarrada donde la garganta se trizó, con las vueltas algo torcidas
    for (y, g, k) in ((-0.118, 0.12, 0.0010), (-0.1325, -0.06, 0.0014), (-0.147, 0.07, 0.0011)):
        n = Vector((0.05, math.cos(g), math.sin(g))); A.pon("lona", bisela(tajo(tajo(hace(k), (0, y + 0.0085, 0.02), n), (0, y - 0.0085, 0.02), -n), 0.0004, 1, 50), "lona", 1.1)
    A.pon("anilla", junta(toro((0, -0.262, -0.064), 0.0095, 0.0016, "x", 16, 5), cil((0, -0.262, -0.046), (0, -0.262, -0.0565), 0.0042, 14)), "acero", 0.6)


def cajon(A):
    c = prisma(redondo(0.037, 0.0655, (0.0125, 0.0035), 0, 0.0465, 6), -0.05, 0.168, "y")
    # perfil de costado: atrás baja en curva hacia la culata y adelante queda un escalón para el depósito
    c = boole(c, prisma([(-0.1, 0.0795), (-0.031, 0.0795), (-0.036, 0.072), (-0.0385, 0.06), (-0.037, 0.04), (-0.03, 0.0), (-0.1, 0.0)], -0.04, 0.04))
    c = boole(c, caja((0, 0.1, 0.0125), (0.0235, 0.082, 0.024)))                                                              # boca de carga
    c = boole(c, prisma([(q[0] + 0.078, q[1]) for q in redondo(0.072, 0.0205, 0.0045, 0, BORE, 4)], 0.0035, 0.04))             # ventana de expulsión
    c = boole(c, prisma([(-0.0075, 0.0772), (0.0075, 0.0772), (0.0075, 0.09), (-0.0075, 0.09)], 0.03, 0.2, "y"))              # canal contra el reflejo, arriba
    for s in (-1, 1): c = boole(c, prisma([(0.0165, 0.0235), (0.158, 0.0235), (0.161, 0.0255), (0.161, 0.0275), (0.0165, 0.0275)], s * 0.0178, s * 0.03))   # rebaje largo en cada costado
    A.pon("cajon", bisela(c, 0.0009, 2, 34), "pavon", 1.35)
    A.pon("aro", torno([(0.166, 0.0), (0.166, 0.0152), (0.1675, 0.0162), (0.178, 0.0162), (0.18, 0.0148), (0.18, 0.0)], 0, BORE, 32), "pavon")
    for (y, z, r) in ((0.004, 0.0225, 0.0036), (0.136, 0.0225, 0.0036)): A.pon("pasador", torno([(-0.0198, 0), (-0.0198, r * 0.8), (-0.0192, r), (0.0192, r), (0.0198, r * 0.8), (0.0198, 0)], y, z, 16, "x"), "acero", 0.8)
    A.pon("elevador", caja((0, 0.1, 0.0185), (0.0215, 0.079, 0.0025), Euler((0.05, 0, 0))), "acero", 0.5)
    b = torno([(0.0435, 0), (0.0435, 0.0094), (0.0445, 0.0102), (0.1125, 0.0102), (0.1135, 0.0094), (0.1135, 0)], 0.0048, BORE, 28)
    b = boole(b, caja((0.0165, 0.103, BORE + 0.001), (0.006, 0.026, 0.0048))); A.pon("perno", bisela(b, 0.0004, 1, 40), "acero", 1.1, "perno")   # el cerrojo, a la vista por la ventana, con su uña
    A.pon("una", caja((0.0148, 0.1035, BORE + 0.001), (0.0022, 0.024, 0.0036)), "pavon", 0.8, "perno")


def gatillo(A):
    p = prisma(redondo(0.0225, 0.0055, 0.0015, 0, 0.0122, 2), -0.018, 0.058, "y"); A.pon("placa", bisela(p, 0.0006, 1), "pavon")
    fuera = curva([(0.0125, 0.013, 1), (0.0125, 0.0005), (0.0185, -0.0095), (0.036, -0.0155), (0.058, -0.0145), (0.0725, -0.007), (0.0795, 0.0045), (0.0815, 0.013, 1)], 0.0045)
    dentro = curva([(0.0165, 0.0135, 1), (0.0162, 0.002), (0.0215, -0.0065), (0.037, -0.0122), (0.0565, -0.0113), (0.069, -0.0045), (0.0745, 0.0045), (0.0762, 0.0135, 1)], 0.0045)
    A.pon("guardamonte", bisela(boole(prisma(fuera, -0.0058, 0.0058), prisma(dentro, -0.01, 0.01)), 0.0011, 2, 40), "pavon")
    g = [(0.0445, 0.013), (0.0425, 0.004), (0.0435, -0.0035), (0.048, -0.0092), (0.0502, -0.0088), (0.0478, -0.003), (0.0478, 0.004), (0.0505, 0.013)]
    A.pon("gatillo", bisela(prisma(curva([(*q, 1) if i in (0, 3, 4, 7) else q for i, q in enumerate(g)], 0.003), -0.0036, 0.0036), 0.0011, 2, 40), "acero")
    A.pon("seguro", torno([(-0.0128, 0), (-0.0128, 0.003), (-0.0122, 0.0036), (0.0122, 0.0036), (0.0128, 0.003), (0.0128, 0)], 0.0715, 0.0122, 14, "x"), "acero", 0.6)


def canon(A):
    A.pon("canon", torno([(0.176, 0.0), (0.176, 0.0136), (0.2, 0.0134), (0.262, 0.0122), (0.42, 0.0114), (0.677, 0.0111), (0.6792, 0.0106), (0.68, 0.0098), (0.6795, 0.0092), (0.677, 0.0089), (0.62, 0.0089)], 0, BORE, 36), "pavon", 1.0)
    A.pon("anima", torno([(0.621, 0.0), (0.621, 0.0089)], 0, BORE, 20), "hoyo", 0.2)
    A.pon("deposito", torno([(0.166, 0.0), (0.166, 0.0121), (0.548, 0.0121), (0.548, 0.0)], 0, TUBO, 28), "pavon", 0.8)
    n = 16; t = [(0.5475, 0.0), (0.5475, 0.0128), (0.549, 0.0139), (0.5565, 0.0139), (0.558, 0.0132), (0.559, 0.0139), (0.5735, 0.0139), (0.5755, 0.0128), (0.578, 0.0085), (0.579, 0.0)]
    c = torno(t, 0, TUBO, 32)
    for i in range(n): a = i * 2 * PI / n; c = boole(c, cil((0.0145 * math.cos(a), 0.5605, TUBO + 0.0145 * math.sin(a)), (0.0145 * math.cos(a), 0.573, TUBO + 0.0145 * math.sin(a)), 0.0011, 6)) if i % 2 == 0 else c
    A.pon("tapa", c, "acero", 0.8)
    # abrazadera que une cañón y depósito, con su perno y la anilla de la correa
    s = curva([(0.0, BORE + 0.0148), (0.0125, BORE + 0.0068), (0.0128, BORE - 0.006), (0.0092, 0.046), (0.0138, TUBO + 0.005), (0.0118, TUBO - 0.0095), (0.0, TUBO - 0.0152), (-0.0118, TUBO - 0.0095), (-0.0138, TUBO + 0.005), (-0.0092, 0.046), (-0.0128, BORE - 0.006), (-0.0125, BORE + 0.0068)], 0.004)
    A.pon("abrazadera", bisela(prisma(s, 0.508, 0.523, "y"), 0.0012, 2, 50), "pavon")
    A.pon("tornillo", torno([(-0.0128, 0), (-0.0128, 0.003), (-0.012, 0.0036), (-0.009, 0.0036), (-0.009, 0.0018), (0.0088, 0.0018), (0.0088, 0.0036), (0.0118, 0.0036), (0.0126, 0.0028), (0.0126, 0)], 0.5155, 0.046, 6, "x"), "acero", 0.6)
    A.pon("anilla2", junta(toro((0, 0.5155, 0.0055), 0.0088, 0.0015, "x", 16, 5), cil((0, 0.5155, 0.017), (0, 0.5155, 0.0115), 0.0036, 12)), "acero", 0.5)


def miras(A):
    # adelante: rampa estriada con su punto de bronce. Atrás: aro protegido por dos orejas. La línea de mira queda a 0,086
    r = prisma([(0.612, BORE + 0.0095), (0.622, BORE + 0.0135), (0.652, 0.0805), (0.6535, 0.0858), (0.6585, 0.0858), (0.662, BORE + 0.0095)], -0.0026, 0.0026); A.pon("rampa", bisela(r, 0.0005, 1), "pavon", 0.8)
    A.pon("punto", torno([(0.6515, 0), (0.6515, 0.0016), (0.6528, 0.0021), (0.655, 0.0021), (0.655, 0)], 0, 0.0835, 12), "laton", 1.0)
    b = prisma([(-0.0098, 0.0755), (-0.0098, 0.0825), (-0.0062, 0.0825), (-0.0062, 0.0815), (0.0062, 0.0815), (0.0062, 0.0825), (0.0098, 0.0825), (0.0098, 0.0755)], -0.026, 0.012, "y")
    A.pon("base", bisela(b, 0.0006, 1), "pavon", 1.1)
    o = [(-0.0215, 0.079), (-0.0185, 0.0895), (-0.0145, 0.0935), (-0.0085, 0.0935), (-0.003, 0.088), (0.0035, 0.0815), (0.0035, 0.079)]
    for s in (-1, 1): A.pon("oreja", bisela(prisma(o, s * 0.0076, s * 0.0099), 0.0005, 1), "pavon", 1.1)
    A.pon("aroMira", junta(toro((0, -0.012, 0.0862), 0.0046, 0.00115, "y", 18, 6), caja((0, -0.012, 0.0808), (0.005, 0.0042, 0.0036))), "pavon", 1.4)
    A.pon("perilla", torno([(0.0099, 0), (0.0099, 0.0034), (0.0122, 0.0034), (0.0127, 0.0028), (0.0127, 0)], -0.0125, 0.0862, 14, "x"), "acero", 0.8)


def corredera(A):
    # guardamano de nogal con once canales y las dos barras que empujan el cerrojo
    y0, y1, nc = 0.272, 0.448, 11; F = [(y0, 0.0), (y0 + 0.0008, 0.0025), (y0 + 0.003, 0.0042), (y0 + 0.012, 0.0046)]; paso = (y1 - y0 - 0.044) / nc
    for i in range(nc):
        y = y0 + 0.022 + i * paso; F += [(y, 0.0056), (y + paso * 0.2, 0.0034), (y + paso * 0.8, 0.0034)]
    F += [(y1 - 0.022, 0.0056), (y1 - 0.012, 0.0046), (y1 - 0.003, 0.0042), (y1 - 0.0008, 0.0025), (y1, 0.0)]
    import bmesh
    bm = bmesh.new(); V = []
    for (y, d) in F:
        p = redondo(0.0385 + 2 * d, 0.0355 + 2 * d, (0.0085 + d * 0.5, 0.0165 + d), 0, 0.0325, 3); V.append([bm.verts.new((u, y, v)) for u, v in p])
    for a, b in zip(V, V[1:]):
        for i in range(len(a)): bm.faces.new((a[i], b[i], b[(i + 1) % len(a)], a[(i + 1) % len(a)]))
    bm.faces.new(V[0]); bm.faces.new(V[-1][::-1]); bm = boole(bm, cil((0, 0.2, BORE), (0, 0.5, BORE), 0.0148, 28)); bm = boole(bm, cil((0, 0.2, TUBO), (0, 0.5, TUBO), 0.0127, 28))
    A.pon("guardamano", bisela(bm, 0.0006, 1, 48), "madera", 1.25, "guardamano")
    A.pon("tuerca", torno([(0.2635, 0.0122), (0.2635, 0.0148), (0.265, 0.0158), (0.272, 0.0158), (0.2735, 0.0148), (0.2735, 0.0122)], 0, TUBO, 28), "acero", 0.7, "guardamano")
    for s in (-1, 1): A.pon("barra", bisela(caja((s * 0.0144, 0.2085, 0.0335), (0.0022, 0.122, 0.0075)), 0.0004, 1), "acero", 0.8, "guardamano")


def cartuchos(A):
    # porta cartuchos atornillado al costado izquierdo: cinco pasadas, una vacía
    A.pon("placaCart", bisela(prisma(redondo(0.142, 0.036, 0.004, 0.073, 0.0475, 3), -0.0185, -0.0215), 0.0006, 1), "polimero", 0.8)
    X, R = -0.0322, 0.0103; ys = [0.0225 + i * 0.0252 for i in range(5)]; fuera = [(-0.0212, 0.0065)]
    for y in ys: fuera += [(X - 0.0121 * math.sin(a), y - 0.0121 * math.cos(a)) for a in [0.42 + k * (PI - 0.84) / 5 for k in range(6)]]
    fuera.append((-0.0212, 0.1392)); b = prisma(fuera, 0.0365, 0.0565, "z")
    for y in ys: b = boole(b, cil((X, y, 0.02), (X, y, 0.08), R + 0.0002, 14))
    A.pon("elastico", bisela(b, 0.0005, 1, 45), "lona", 0.9)
    for i, y in enumerate(ys):
        if i == 3: continue
        z = 0.0135 + (0.0018, -0.001, 0.0008, 0, -0.0016)[i]
        A.pon("vaina", torno([(z, 0.0), (z + 0.0012, 0.004), (z, 0.0082), (z + 0.0006, 0.0096), (z + 0.002, R), (z + 0.046, R)], X, y, 16, "z"), "cartucho", 0.9)
        A.pon("culote", torno([(z + 0.0445, R), (z + 0.045, R + 0.00025), (z + 0.0588, R + 0.00025), (z + 0.0592, R + 0.0011), (z + 0.0606, R + 0.0011), (z + 0.061, R + 0.0005), (z + 0.061, 0.0034), (z + 0.0606, 0.0031), (z + 0.0606, 0.0)], X, y, 16, "z"), "laton", 0.9)
    for (y, z) in ((0.0045, 0.0605), (0.0045, 0.0345), (0.1415, 0.0605), (0.1415, 0.0345)): A.pon("tornCart", torno([(-0.0235, 0), (-0.0235, 0.0022), (-0.0228, 0.003), (-0.0215, 0.003)], y, z, 12, "x"), "acero", 0.6)


def marcas():
    """lo que se lee en el cajón: calibre, largo y número. Nada de marcas"""
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new("L", (1024, 256), 0); d = ImageDraw.Draw(im); f = lambda s: ImageFont.truetype("DejaVuSans-Bold.ttf", s)
    d.text((40, 30), "CAL. 12", fill=255, font=f(76)); d.text((40, 128), "70 MM", fill=255, font=f(52)); d.text((560, 128), "Nº 20417", fill=255, font=f(60))
    r = os.path.join(bpy.app.tempdir, "marcas.png"); im.save(r); return bpy.data.images.load(r)


def arma(A):
    im = marcas(); im.colorspace_settings.name = "Non-Color"
    def pavon(q, c, r, m, h):
        c, h = T.grabado(q, c, h, im, 0, 1, (0.012, 0.132), (0.0285, 0.0465)); return c, r, m, h
    def madera(q, c, r, m, h):
        # picado de rombos en los costados de la empuñadura
        y, z = q.eje(1), q.eje(2); u, v = q.m("ADD", y, q.m("MULTIPLY", z, -0.42)), z; k = 2 * PI / 0.0021
        a = q.m("ABSOLUTE", q.m("SINE", q.m("MULTIPLY", q.m("ADD", u, q.m("MULTIPLY", v, 0.6)), k / 2))); b = q.m("ABSOLUTE", q.m("SINE", q.m("MULTIPLY", q.m("SUBTRACT", u, q.m("MULTIPLY", v, 0.6)), k / 2)))
        surco = q.m("SUBTRACT", 1.0, q.rampa(q.m("MINIMUM", a, b), 0.0, 0.55)); nx = q.m("ABSOLUTE", q.n("ShaderNodeSeparateXYZ", {0: q.n("ShaderNodeNewGeometry").outputs["Normal"]}).outputs[0])
        zona = q.m("MULTIPLY", q.m("MULTIPLY", q.rampa(z, -0.0945, -0.0925), q.rampa(z, -0.018, -0.02)), q.m("MULTIPLY", q.rampa(q.m("ABSOLUTE", q.m("ADD", u, 0.0042)), 0.0165, 0.0155), q.rampa(nx, 0.35, 0.5)))
        zona = q.m("MULTIPLY", zona, q.rampa(y, 0.05, 0.03)); s = q.m("MULTIPLY", surco, zona)
        return q.mezcla(q.m("MULTIPLY", s, 0.7), c, "#1a0e07"), q.m("ADD", r, q.m("MULTIPLY", zona, 0.12)), m, q.m("SUBTRACT", h, q.m("MULTIPLY", s, 0.00045))
    T.DETALLES.update(pavon=pavon, madera=madera)
    culata(A); cajon(A); gatillo(A); canon(A); miras(A); corredera(A); cartuchos(A)


if __name__ == "__main__": T.construye("bombeo", arma, os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "modelos"))
