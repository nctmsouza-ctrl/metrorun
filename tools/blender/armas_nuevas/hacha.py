# Metrorunners · tools/blender/armas_nuevas/hacha.py — hacha de bombero: cabeza roja con pico, mango curvo de fresno, cuña a la vista y agarre de goma.
# Uso: python tools/blender/armas_nuevas/hacha.py [carpeta de salida: modelos]
from comun import *
from mathutils import Euler, Vector
import bmesh


def eje(y): return 0.0045 * math.sin((y + 0.25) * 7.2) - 0.0015   # curva suave del mango


def mango(A):
    def tramo(y0, y1, k=0.0, n=30):
        bm = bmesh.new(); R = []
        for i in range(n + 1):
            y = y0 + (y1 - y0) * i / n; pie = max(0.0, (-0.2 - y) / 0.05); cab = max(0.0, (y - 0.4) / 0.08); w = 0.0128 + 0.0022 * pie + 0.0012 * cab + k; h = 0.0168 + 0.0075 * pie ** 1.4 + 0.0065 * cab + k; z = eje(y) - 0.0055 * pie ** 1.5
            R.append([bm.verts.new((w * math.copysign(abs(math.cos(a)) ** 0.85, math.cos(a)), y, z + h * math.copysign(abs(math.sin(a)) ** 0.92, math.sin(a)))) for a in [j * 2 * PI / 22 for j in range(22)]])
        for a, b in zip(R, R[1:]):
            for j in range(22): bm.faces.new((a[j], a[(j + 1) % 22], b[(j + 1) % 22], b[j]))
        bm.faces.new(R[0]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm
    A.pon("mango", bisela(tramo(-0.262, 0.518, 0, 44), 0.0022, 2, 60), "fresno", 1.4)
    g = tramo(-0.235, -0.02, 0.0024, 18); A.pon("goma", bisela(g, 0.0012, 2, 60), "goma", 1.2)
    for i in range(10): y = -0.218 + i * 0.0205; A.pon("anillo", bisela(tramo(y - 0.0032, y + 0.0032, 0.0042, 1), 0.0014, 2, 50), "goma", 0.5)
    for i, y in enumerate((0.112, 0.128, 0.1435)): n = Vector((0.14 * (-1) ** i, 1, 0.1)); A.pon("vuelta", bisela(tajo(tajo(tramo(y - 0.02, y + 0.02, 0.0012 + 0.0005 * (i % 2), 6), (0, y + 0.009, 0), n), (0, y - 0.009, 0), -n), 0.0003, 1, 60), "cinta", 0.9)
    A.pon("banda", bisela(tramo(0.336, 0.366, 0.0009, 3), 0.0003, 1, 60), "reflejo", 0.9)


def cabeza(A):
    # vista de lado: ojo al medio, hoja que se abre hacia abajo y pico que cae hacia atrás
    P = [(0.4505, 0.0305, 1), (0.449, 0.0), (0.4535, -0.0305), (0.4495, -0.064), (0.432, -0.098), (0.4085, -0.126), (0.4035, -0.1355, 1), (0.436, -0.1475), (0.48, -0.1535), (0.522, -0.1505), (0.5535, -0.1425, 1), (0.549, -0.13), (0.532, -0.097), (0.515, -0.062), (0.5095, -0.0305), (0.5105, 0.0), (0.509, 0.0305, 1), (0.5005, 0.062), (0.4865, 0.102), (0.4655, 0.139), (0.4525, 0.153, 1), (0.4555, 0.13), (0.4625, 0.098), (0.4615, 0.06)]
    b = curva(P, 0.0065); g = lambda z: 0.0192 - 0.0015 * abs(z) / 0.03 if abs(z) < 0.0305 else max(0.0005, (0.0177 - (abs(z) - 0.0305) * (0.215 if z < 0 else 0.128) + (0.0012 if z > 0 else 0.0)) if z < 0 or z < 0.139 else 0.0012)
    g2 = lambda z: g(z) if z > -0.112 else max(0.0003, 0.0035 * (0.1535 + z) / 0.0415 + 0.0002)
    # se arma por franjas a lo largo de la hoja para que el grueso baje parejo hasta el filo
    c = prisma(b, -0.03, 0.03); zs = [0.153, 0.146, 0.139, 0.12, 0.1, 0.08, 0.06, 0.045, 0.0305, 0.02, 0.0, -0.02, -0.0305, -0.045, -0.06, -0.08, -0.1, -0.112, -0.122, -0.132, -0.142, -0.1535]
    cu = prisma([(g2(z) if False else g2(z), z) for z in zs] + [(-g2(z), z) for z in zs[::-1]], 0.35, 0.62, "y"); c = boole(c, cu, "INTERSECT"); c = boole(c, cil((-0.05, 0.4815, -0.0765), (0.05, 0.4815, -0.0765), 0.0085, 24)) if False else c
    A.pon("cabeza", bisela(c, 0.0009, 2, 38), "cabeza", 1.6)
    A.pon("cuello", bisela(boole(prisma(redondo(0.0335, 0.0505, 0.0135, 0, eje(0.445), 4), 0.4395, 0.453, "y"), prisma(redondo(0.0262, 0.0432, 0.012, 0, eje(0.445), 4), 0.42, 0.47, "y")), 0.0013, 2, 45), "acero", 0.8)
    A.pon("cuna", bisela(caja((0, 0.5185, eje(0.518)), (0.0042, 0.0042, 0.034)), 0.0006, 1), "acero", 0.6); A.pon("cuna", bisela(caja((0, 0.519, eje(0.518) + 0.002), (0.0165, 0.004, 0.0036), Euler((0, 0.2, 0))), 0.0005, 1), "acero", 0.5)
    for s in (-1, 1): A.pon("perno", torno([(s * 0.0185, 0.0062), (s * 0.0212, 0.0062), (s * 0.022, 0.0052), (s * 0.022, 0)], 0.48, 0.0, 6, "x"), "acero", 0.7)


def arma(A):
    im = marcas([(20, 20, "14", 200)], (320, 256))
    def cabeza_(q, c, r, m, h):
        z = q.eje(2); g = q.ruido(30, 5, dist=0.6); raya = q.ruido(240, 2, (1, 1, 0.08)); w = q.m("MAXIMUM", q.rampa(q.m("ADD", z, q.m("MULTIPLY", q.m("SUBTRACT", g, 0.5), 0.022)), -0.116, -0.124), q.rampa(q.m("ADD", z, q.m("MULTIPLY", q.m("SUBTRACT", g, 0.5), 0.03)), 0.118, 0.128)); c, h = T.grabado(q, c, h, im, 0, 1, (0.4615, 0.4995), (-0.1, -0.0695), 0.0, "#cfc6b2"); c, h = T.grabado(q, c, h, im, 0, -1, (0.4615, 0.4995), (-0.1, -0.0695), 0.0, "#cfc6b2")
        c = q.mezcla(w, c, q.mezcla(q.rampa(raya, 0.35, 0.7), "#7d8184", "#c0c4c6")); o = q.m("MULTIPLY", q.rampa(q.ruido(48, 5), 0.6, 0.7), 0.6); c = q.mezcla(o, c, "#4a2817"); return c, q.m("ADD", q.m("SUBTRACT", r, q.m("MULTIPLY", w, 0.14)), q.m("MULTIPLY", o, 0.3)), q.m("MULTIPLY", w, 0.9), h
    T.DETALLES.update(cabeza=cabeza_); mango(A); cabeza(A)


if __name__ == "__main__": principal("hacha", arma)
