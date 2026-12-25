# Metrorunners · tools/blender/armas_nuevas/bengalaMano.py — bengala de mano: tubo de cartón encerado, tapa con raspador, mecha y cinta con las instrucciones.
# Uso: python tools/blender/armas_nuevas/bengalaMano.py [carpeta de salida: modelos]
from comun import *
from mathutils import Euler, Vector


def arma(A):
    im = marcas([(30, 25, "BENGALA", 92), (30, 135, "15 MIN · NO APUNTAR", 40), (30, 190, "A LA CARA", 40)], (640, 256))
    def papel(q, c, r, m, h):
        x, y, z = (q.eje(k) for k in range(3)); f = q.n("ShaderNodeMapRange", {"Value": z, "From Min": -0.0125, "From Max": 0.0125}, clamp=False).outputs[0]
        u = q.n("ShaderNodeCombineXYZ", {0: q.n("ShaderNodeMapRange", {"Value": y, "From Min": 0.046, "From Max": 0.121}, clamp=False).outputs[0], 1: f}).outputs[0]; t = q.n("ShaderNodeTexImage", {"Vector": u}, image=im, extension="CLIP").outputs[0]
        k = q.m("MULTIPLY", q.m("MULTIPLY", t, q.rampa(x, 0.0, 0.002)), q.rampa(q.ruido(90, 4), 0.7, 0.55)); return q.mezcla(q.m("MULTIPLY", k, 0.9), c, "#191512"), r, m, h
    def rojo(q, c, r, m, h):   # cartón enrollado: se nota la espiral
        x, y, z = (q.eje(k) for k in range(3)); a = q.m("ARCTAN2", z, x); e = q.m("FRACT", q.m("ADD", q.m("MULTIPLY", y, 26.0), q.m("DIVIDE", a, 2 * PI))); l = q.m("SUBTRACT", 1.0, q.rampa(q.m("ABSOLUTE", q.m("SUBTRACT", e, 0.5)), 0.0, 0.035)); return q.mezcla(q.m("MULTIPLY", l, 0.6), c, "#35100c"), q.m("ADD", r, 0.12), m, q.m("SUBTRACT", h, q.m("MULTIPLY", l, 0.0002))
    T.DETALLES.update(papel=papel, rojo=rojo)
    A.pon("tubo", torno([(-0.098, 0), (-0.098, 0.0141), (0.139, 0.0141), (0.1395, 0.0128), (0.1395, 0)], 0, 0, 30), "rojo", 1.3)
    A.pon("base", torno([(-0.1185, 0), (-0.1185, 0.0118), (-0.117, 0.0146), (-0.1145, 0.0157), (-0.1005, 0.0157), (-0.0995, 0.0166), (-0.0965, 0.0166), (-0.0955, 0.0152), (-0.093, 0.0152), (-0.093, 0)], 0, 0, 30), "acero", 0.9)
    A.pon("etiqueta", torno([(0.0405, 0.0138), (0.0405, 0.01455), (0.1255, 0.01455), (0.1255, 0.0138)], 0, 0, 30), "papel", 1.3)
    for y in (0.0385, 0.1275): A.pon("banda", torno([(y - 0.0022, 0.0138), (y - 0.0022, 0.0148), (y + 0.0022, 0.0148), (y + 0.0022, 0.0138)], 0, 0, 30), "goma", 0.5)
    # tapa estriada con su raspador arriba
    c = torno([(0.1355, 0), (0.1355, 0.0162), (0.1365, 0.0172), (0.1725, 0.0168), (0.176, 0.0152), (0.178, 0.0122), (0.178, 0)], 0, 0, 36)
    for i in range(18): a = i * PI / 9; c = boole(c, cil((0.0182 * math.cos(a), 0.1425, 0.0182 * math.sin(a)), (0.0182 * math.cos(a), 0.1695, 0.0182 * math.sin(a)), 0.0019, 6))
    A.pon("tapa", bisela(c, 0.0005, 1, 45), "polimero", 1.1); A.pon("raspador", torno([(0.1775, 0), (0.1775, 0.0098), (0.1788, 0.0095), (0.1788, 0)], 0, 0, 22), "raspador", 0.8)
    # tirador de cinta y cordel para colgarla
    A.pon("tirador", listones([(0.0165, 0.1385, 0.004), (0.0212, 0.147, 0.0062), (0.0242, 0.1585, 0.0072), (0.0235, 0.1705, 0.0095), (0.0275, 0.1795, 0.0118)], [0.0075, 0.0085, 0.0085, 0.008, 0.006], 0.0011, [1.2, 1.3, 1.4, 1.5, 1.7]), "tela", 0.8)
    L = [(0, -0.1175, 0.0), (0.004, -0.131, 0.0045), (0.009, -0.147, 0.002), (0.0035, -0.1585, -0.0045), (-0.0055, -0.149, -0.0065), (-0.005, -0.132, -0.0035), (0, -0.1175, 0.0)]; A.pon("cordel", listones(L, [0.0028] * 7, 0.0024), "tela", 0.7); A.pon("argolla", torno([(-0.1215, 0), (-0.1215, 0.0032), (-0.1185, 0.0045), (-0.1185, 0)], 0, 0, 12), "acero", 0.4)
    for y in (-0.052, -0.0435, -0.035): A.pon("cinta", bisela(boole(tajo(tajo(torno([(y - 0.02, 0), (y - 0.02, 0.0149), (y + 0.02, 0.0152), (y + 0.02, 0)], 0, 0, 26), (0, y + 0.0046, 0), (0.12, 1, 0)), (0, y - 0.0046, 0), (-0.12, -1, 0)), cil((0, -0.1, 0), (0, 0, 0), 0.0139, 26)), 0.0002, 1, 60), "cinta", 0.8)


if __name__ == "__main__": principal("bengalaMano", arma)
