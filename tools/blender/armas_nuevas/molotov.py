# Metrorunners · tools/blender/armas_nuevas/molotov.py — botella con combustible, etiqueta vieja, trapo metido en el cuello y dos fósforos amarrados.
# Uso: python tools/blender/armas_nuevas/molotov.py [carpeta de salida: modelos]
from comun import *
from mathutils import Euler, Vector


def arma(A):
    p = [(-0.0815, 0), (-0.0835, 0.012), (-0.088, 0.0205), (-0.0875, 0.0238), (-0.085, 0.0268), (-0.0795, 0.0286), (-0.0755, 0.0282), (-0.0735, 0.0288), (0.044, 0.0288), (0.047, 0.0282), (0.0505, 0.0285), (0.0605, 0.0268), (0.072, 0.0232), (0.084, 0.0186), (0.098, 0.0149), (0.12, 0.0129), (0.15, 0.0121), (0.1515, 0.0136), (0.1535, 0.0148), (0.1625, 0.0148), (0.1645, 0.0136), (0.1665, 0.0128), (0.1675, 0.0108), (0.1675, 0)]
    A.pon("botella", torno(p, 0, 0, 40), "botella", 1.3); b = boole(torno([(-0.058, 0), (-0.058, 0.0293), (0.032, 0.0293), (0.032, 0)], 0, 0, 40), cil((0, -0.1, 0), (0, 0.1, 0), 0.0287, 40))
    e = curva([(0.032, 0.0), (0.0315, 0.018), (0.029, 0.026), (0.018, 0.0285), (-0.04, 0.0288), (-0.0585, 0.024), (-0.056, 0.0), (-0.0585, -0.024), (-0.04, -0.0288), (0.012, -0.0285), (0.0235, -0.0265), (0.0275, -0.018)], 0.008); A.pon("etiqueta", boole(b, prisma([(y, z) for y, z in e], 0.004, 0.05), "INTERSECT"), "papel", 1.3)
    # trapo: tapón apretado en la boca y tres puntas que caen
    A.pon("tapon", torno([(0.155, 0.0104), (0.168, 0.0108), (0.1735, 0.0142), (0.179, 0.0138), (0.1845, 0.0092), (0.187, 0)], 0, 0, 14), "tela", 0.9)
    for P, W, G in (([(0.002, 0.178, 0.002), (0.006, 0.193, 0.006), (0.015, 0.204, 0.011), (0.0265, 0.2, 0.0165), (0.033, 0.184, 0.0185), (0.0345, 0.163, 0.0215), (0.0385, 0.144, 0.0205)], [0.014, 0.021, 0.027, 0.029, 0.027, 0.023, 0.013], [0, 0.3, 0.5, 0.6, 0.7, 0.9, 1.0]),
                    ([(-0.002, 0.178, -0.002), (-0.0065, 0.196, -0.004), (-0.0145, 0.211, -0.008), (-0.0245, 0.21, -0.0135), (-0.031, 0.196, -0.019), (-0.0325, 0.179, -0.0225)], [0.013, 0.02, 0.025, 0.026, 0.022, 0.011], [0.2, 0.1, -0.2, -0.3, -0.5, -0.4]),
                    ([(0, 0.178, 0.003), (-0.003, 0.198, 0.0085), (-0.004, 0.221, 0.0115), (0.0015, 0.241, 0.01), (0.0085, 0.254, 0.013)], [0.013, 0.019, 0.022, 0.018, 0.007], [0.5, 0.8, 1.2, 1.5, 1.9])): A.pon("trapo", listones(P, W, 0.0021, G), "tela", 1.1)
    for i in range(4): A.pon("cordel", toro((0, 0.1535 - 0.0 + 0 * i - 0.0052 - i * 0.0031, 0), 0.0138, 0.0017, "y", 20, 6), "cuero", 0.5)
    # dos fósforos de cocina amarrados al hombro, y una vuelta de cinta que los sujeta
    for x, g in ((-0.0045, 0.03), (0.0045, -0.05)):
        a = Vector((x, 0.047, 0.0312)); d = Vector((g, 1, 0.0)).normalized(); A.pon("palito", cil(a - d * 0.046, a + d * 0.004, 0.0013, 6), "fresno", 0.5); A.pon("cabezaF", torno([(-0.0035, 0), (-0.0025, 0.0019), (0.0015, 0.0022), (0.0035, 0.0013), (0.004, 0)], 0, 0, 10), "rojo", 0.5)
        for v in T.L.PARTES[-1].bm.verts: v.co = a + d * (0.004 + v.co.y) + Vector((v.co.x, 0, v.co.z))
    c = boole(torno([(0.0125, 0), (0.0125, 0.0336), (0.0255, 0.0336), (0.0255, 0)], 0, 0, 40), cil((0, 0, 0), (0, 0.05, 0), 0.0296, 40)); A.pon("cinta", bisela(tajo(c, (0, 0, 0.026), (0, 0, -1)), 0.0003, 1, 60), "cinta", 0.8); A.pon("vueltaCinta", bisela(boole(torno([(0.0135, 0), (0.0135, 0.0302), (0.0248, 0.0302), (0.0248, 0)], 0, 0, 40), cil((0, 0, 0), (0, 0.05, 0), 0.0292, 40)), 0.0003, 1), "cinta", 0.8)


def con_marca(A):
    im = marcas([(20, 30, "PISCO", 118), (60, 175, "35°", 60)], (512, 256))
    def papel(q, c, r, m, h):
        x, y, z = (q.eje(k) for k in range(3)); u = q.n("ShaderNodeCombineXYZ", {0: q.m("SUBTRACT", 0.5, q.m("MULTIPLY", z, 20.0)), 1: q.n("ShaderNodeMapRange", {"Value": y, "From Min": -0.03, "From Max": 0.012}, clamp=False).outputs[0]}).outputs[0]; t = q.n("ShaderNodeTexImage", {"Vector": u}, image=im, extension="CLIP").outputs[0]
        k = q.m("MULTIPLY", q.m("MULTIPLY", t, 0.85), q.rampa(q.ruido(70, 4), 0.68, 0.55)); borde = q.m("MAXIMUM", q.rampa(y, 0.018, 0.019), q.rampa(y, -0.043, -0.044)); return q.mezcla(k, q.mezcla(q.m("MULTIPLY", borde, 0.7), c, "#6e2418"), "#2a1a12"), r, m, h
    T.DETALLES.update(papel=papel); arma(A)


if __name__ == "__main__": principal("molotov", con_marca)
