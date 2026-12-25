# Metrorunners · tools/blender/armas_nuevas/machete.py — machete de monte: hoja negra con el filo recién sacado a mano, lomo aserrado, cachas de madera y fiador de cuero.
# Uso: python tools/blender/armas_nuevas/machete.py [carpeta de salida: modelos]
from comun import *
from mathutils import Euler, Vector
import bmesh

LOMO = [(0.055, 0.0135), (0.1, 0.0165), (0.2, 0.0185), (0.32, 0.0205), (0.42, 0.0215), (0.462, 0.0185), (0.496, 0.0068), (0.516, -0.0065), (0.527, -0.0195)]
FILO = [(0.055, -0.0165), (0.084, -0.0185), (0.1, -0.0265), (0.2, -0.0325), (0.32, -0.0405), (0.42, -0.0465), (0.462, -0.0465), (0.5, -0.0375), (0.527, -0.0205)]


def en(L, t):
    k = t * (len(L) - 1); i = min(int(k), len(L) - 2); f = k - i; return tuple(a + (b - a) * f for a, b in zip(L[i], L[i + 1]))


def hoja(A):
    # secciones a lo largo: lomo grueso, canal, bisel ancho y filo; las mellas mueven el filo hacia adentro
    a, b = curva([(*p, 1) if i == 0 else p for i, p in enumerate(LOMO)], 0.012, False), curva([(*p, 1) if i in (0, 1) else p for i, p in enumerate(FILO)], 0.012, False); n = 60; bm = bmesh.new(); S = []
    mella = {17: 0.0022, 29: 0.0014, 30: 0.0026, 41: 0.0016, 47: 0.002}
    for i in range(n + 1):
        t = i / n; u, f = en(a, t), en(b, t); h = math.dist(u, f); g = 0.0021 * min(1.0, 0.25 + 1.6 * (1 - t) ** 0.6); d = ((f[0] - u[0]) / max(h, 1e-6), (f[1] - u[1]) / max(h, 1e-6)); m = mella.get(i, 0.0); P = lambda k: (u[0] + d[0] * h * k, u[1] + d[1] * h * k)
        F = (1 - m / max(h, 0.004)) if h > 0.012 else 1.0; ks = [(0.0, g * 0.8), (0.03, g), (0.2, g), (0.235, g * 0.62), (0.4, g * 0.62), (0.435, g), (0.66, g * 0.94), (0.9, g * 0.42)]
        if i < 4 or t > 0.82: ks = [(k, g * (1.0 if 0.02 < k < 0.66 else w / g)) for k, w in ks]
        V = [bm.verts.new((w, *P(k * F))) for k, w in ks] + [bm.verts.new((0, *P(F)))] + [bm.verts.new((-w, *P(k * F))) for k, w in ks[::-1]]; S.append(V)
    for A0, B0 in zip(S, S[1:]):
        for k in range(len(A0)): bm.faces.new((A0[k], A0[(k + 1) % len(A0)], B0[(k + 1) % len(A0)], B0[k]))
    bm.faces.new(S[0]); bm.faces.new(S[-1]); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for i in range(11): y = 0.112 + i * 0.0098; bm = boole(bm, prisma([(y, 0.012 + 0.0068 * min(1.0, (y - 0.09) / 0.1 + 0.55)), (y + 0.0018, 0.03), (y + 0.0072, 0.03)], -0.01, 0.01))
    A.pon("hoja", bm, "hoja", 1.6)


def mango(A):
    P = [(0.071, 0.0165, 1), (0.05, 0.0155), (0.015, 0.0175), (-0.02, 0.0165), (-0.05, 0.0125), (-0.0725, 0.0085), (-0.0865, -0.0035), (-0.0865, -0.0215), (-0.077, -0.0305), (-0.064, -0.0265), (-0.0535, -0.0175), (-0.036, -0.0185), (-0.026, -0.0155), (-0.012, -0.0185), (0.0, -0.0155), (0.014, -0.0185), (0.026, -0.0155), (0.042, -0.0175), (0.0545, -0.0195), (0.071, -0.0225, 1)]
    b = curva(P, 0.0055); A.pon("espiga", bisela(prisma(b, -0.0021, 0.0021), 0.0005, 1), "hoja", 0.8)
    for s in (-1, 1): m = tallado(b, lambda y: 0.0275 + 0.004 * math.cos((y + 0.02) * 26), 0.0095, 4, -0.0007); A.pon("cacha", tajo(m, (s * 0.0021, 0, 0), (-s, 0, 0)), "madera", 1.4)
    for y, z in ((0.0535, -0.0015), (0.0135, 0.0005), (-0.0275, -0.0015)): A.pon("remache", torno([(-0.0162, 0), (-0.0162, 0.0036), (-0.0152, 0.0046), (0.0152, 0.0046), (0.0162, 0.0036), (0.0162, 0)], y, z, 18, "x"), "laton", 0.8)
    A.pon("ojal", bisela(boole(cil((-0.0142, -0.0715, -0.0145), (0.0142, -0.0715, -0.0145), 0.0052, 18), cil((-0.05, -0.0715, -0.0145), (0.05, -0.0715, -0.0145), 0.0033, 14)), 0.0004, 1), "laton", 0.6)
    # cinta que tapa una cacha trizada
    for i, y in enumerate((0.0345, 0.0265)): n = Vector((0.05, 1, 0.16 * (-1) ** i)); A.pon("cinta", bisela(tajo(tajo(tallado(b, lambda y: 0.0275 + 0.004 * math.cos((y + 0.02) * 26), 0.0095, 4, 0.0008 + 0.0004 * i), (0, y + 0.0062, 0), n), (0, y - 0.0062, 0), -n), 0.0003, 1, 60), "cinta", 0.8)
    L = [(0.017, -0.0715, -0.0145), (0.014, -0.09, -0.03), (0.007, -0.112, -0.046), (-0.002, -0.128, -0.05), (-0.0095, -0.121, -0.04), (-0.013, -0.098, -0.027), (-0.0165, -0.0715, -0.0145)]; A.pon("fiador", listones(L, [0.0052] * 7, 0.0022, [0, 0.4, 0.9, 1.4, 1.0, 0.5, 0]), "cuero", 0.9); A.pon("nudo", bisela(caja((0.001, -0.104, -0.0385), (0.0235, 0.0085, 0.0075), Euler((0.6, 0.1, 0.1))), 0.0026, 2), "cuero", 0.7); A.pon("cruce", cil((-0.0165, -0.0715, -0.0145), (0.017, -0.0715, -0.0145), 0.0026, 10), "cuero", 0.4)


def arma(A):
    def hoja_(q, c, r, m, h):
        # negra de fragua arriba; el bisel y el filo, esmerilados y brillantes, con rayas de la piedra
        x, y, z = (q.eje(k) for k in range(3)); borde = q.rampa(y, 0.09, 0.44, -0.0265, -0.0475); alto = q.m("SUBTRACT", z, borde); g = q.ruido(24, 4, dist=0.5); raya = q.ruido(260, 2, (1, 1, 0.05)); w = q.rampa(q.m("ADD", alto, q.m("MULTIPLY", q.m("SUBTRACT", g, 0.5), 0.007)), 0.0195, 0.0125)
        w = q.m("MULTIPLY", w, q.rampa(y, 0.086, 0.1)); br = q.mezcla(q.rampa(raya, 0.35, 0.7), "#83878a", "#c3c7c9"); mancha = q.m("MULTIPLY", q.rampa(q.ruido(38, 5), 0.56, 0.68), 0.65); c = q.mezcla(w, c, br); c = q.mezcla(mancha, c, "#4c2a18")
        return c, q.m("ADD", q.mezcla(w, "#707070", "#454545") if False else q.m("SUBTRACT", r, q.m("MULTIPLY", w, 0.12)), q.m("MULTIPLY", mancha, 0.35)), q.m("SUBTRACT", q.m("MAXIMUM", m, q.m("MULTIPLY", w, 0.92)), q.m("MULTIPLY", mancha, 0.5)), q.m("ADD", h, q.m("MULTIPLY", q.m("MULTIPLY", raya, w), 0.00005))
    T.DETALLES.update(hoja=hoja_); hoja(A); mango(A)


if __name__ == "__main__": principal("machete", arma)
