# Metrorunners · tools/blender/armas_nuevas/tubo.py — tubo de agua galvanizado con una te y su llave, forrado en goma y cuero donde van las manos.
# Uso: python tools/blender/armas_nuevas/tubo.py [carpeta de salida: modelos]
from comun import *
from mathutils import Euler, Vector


def rosca(y0, y1, r, paso=0.0021):
    p = []; y = y0
    while y < y1 - paso * 0.5: p += [(y, r), (y + paso * 0.5, r + 0.0011)]; y += paso
    return p + [(y1, r)]


def arma(A):
    t = [(-0.16, 0), (-0.16, 0.0128), (-0.1592, 0.0158), *rosca(-0.158, -0.139, 0.0157), (-0.137, 0.017), (0.436, 0.017), *rosca(0.438, 0.456, 0.0159), (0.456, 0)]; A.pon("tubo", torno(t, 0, 0, 30), "oxido", 1.3); A.pon("fondo", cil((0, -0.1602, 0), (0, -0.155, 0), 0.0122, 20), "hoyo", 0.2)
    # la te de fierro fundido, con sus bordes reforzados y un tapón arriba
    c = torno([(0.448, 0), (0.448, 0.0238), (0.4495, 0.0252), (0.4615, 0.0252), (0.464, 0.0222), (0.536, 0.0222), (0.5385, 0.0252), (0.5505, 0.0252), (0.552, 0.0238), (0.552, 0)], 0, 0, 34)
    r = torno([(0.0, 0), (0.0, 0.0212), (0.0375, 0.0212), (0.04, 0.0248), (0.0525, 0.0248), (0.054, 0.0235), (0.054, 0)], 0, 0.5, 34, "z"); c = boole(boole(c, r, "UNION"), cil((0, 0.5, 0.03), (0, 0.5, 0.08), 0.0172, 26)); A.pon("te", bisela(c, 0.0011, 2, 34), "fundido", 1.3)
    A.pon("ramal", torno([(0.03, 0), (0.03, 0.0168), *[(z + 0.0, q) for z, q in rosca(0.0545, 0.0685, 0.0152)], (0.0695, 0.0142), (0.0695, 0.0118), (0.052, 0.0118), (0.052, 0)], 0, 0.5, 26, "z"), "oxido", 0.8)
    A.pon("tapon", bisela(torno([(0.545, 0), (0.545, 0.0185), (0.5545, 0.0185), (0.5545, 0.0125), (0.5665, 0.0125), (0.5665, 0)], 0, 0, 6), 0.0014, 2, 30), "fundido", 0.9)
    # hilo de cáñamo que asoma en las uniones
    for y in (0.4455, 0.447): A.pon("canamo", toro((0, y, 0), 0.0175, 0.0014, "y", 24, 5), "tela", 0.5)
    # la llave de paso, doblada por los golpes
    A.pon("vastago", torno([(-0.052, 0), (-0.052, 0.0052), (-0.036, 0.0052), (-0.034, 0.0085), (-0.0205, 0.0095), (-0.0205, 0)], 0, 0.5, 16, "z"), "laton", 0.8)
    w = junta(toro((0, 0.5, -0.0475), 0.0268, 0.0042, "z", 30, 8, 1.0), *[cil((0, 0.5, -0.0475), (0.0265 * math.cos(k * 2 * PI / 3 + 0.4), 0.5 + 0.0265 * math.sin(k * 2 * PI / 3 + 0.4), -0.0475), 0.0036, 10, 0.003) for k in range(3)], torno([(-0.0535, 0), (-0.0535, 0.0058), (-0.0425, 0.0072), (-0.0425, 0)], 0, 0.5, 14, "z"))
    for v in w.verts: v.co.z -= 0.55 * max(0.0, v.co.x - 0.012) * (0.4 + (v.co.y - 0.5) * 12)
    A.pon("llave", w, "rojo", 1.1)
    # empuñadura: cámara de bicicleta enrollada, y encima una tira de cuero que se suelta
    for i in range(13):
        y = -0.128 + i * 0.0172; g = 0.17; k = 0.0016 + 0.0005 * (i % 2); n = Vector((g, 1, 0.05)); A.pon("vuelta", bisela(tajo(tajo(torno([(y - 0.03, 0), (y - 0.03, 0.017 + k), (y + 0.03, 0.017 + k + 0.0009), (y + 0.03, 0)], 0, 0, 20), (0, y + 0.0092, 0), n), (0, y - 0.0088, 0), -n), 0.0006, 1, 50), "goma", 0.8)
    for y in (0.099, 0.1035, 0.108): A.pon("amarra", toro((0, y, 0), 0.0198, 0.0019, "y", 22, 6), "cuero", 0.6)
    A.pon("tira", listones([(0.0195, 0.105, 0.002), (0.0245, 0.098, -0.006), (0.0285, 0.083, -0.013), (0.0265, 0.064, -0.0185), (0.029, 0.047, -0.0245)], [0.006, 0.007, 0.0072, 0.0066, 0.0045], 0.0016, [0, 0.4, 0.9, 1.3, 1.1]), "cuero", 0.8); A.pon("tira", listones([(0.0175, 0.102, -0.009), (0.019, 0.09, -0.018), (0.0165, 0.074, -0.024), (0.0205, 0.06, -0.0315)], [0.006, 0.0068, 0.006, 0.004], 0.0016, [0, 0.6, 0.8, 1.6]), "cuero", 0.8)
    # abrazadera de manguera a media altura, con su tornillo
    A.pon("abrazadera", bisela(boole(torno([(0.296, 0), (0.296, 0.0181), (0.307, 0.0181), (0.307, 0)], 0, 0, 30), cil((0, 0.2, 0), (0, 0.4, 0), 0.0169, 30)), 0.0003, 1), "acero", 0.7); A.pon("caja", bisela(caja((0, 0.3015, 0.0205), (0.0145, 0.0122, 0.0075)), 0.0012, 1), "acero", 0.7); A.pon("cabeza", torno([(0.0068, 0.0032), (0.0115, 0.0032), (0.012, 0.0026), (0.012, 0)], 0.3015, 0.0205, 8, "x"), "acero", 0.5)


if __name__ == "__main__": principal("tubo", arma)
