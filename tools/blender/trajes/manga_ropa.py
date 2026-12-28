"""Manga de la grafitera, el veterinario y el cantante. El modelo base la trae con un anillo cada 3 cm, todos iguales y derechos: de lado parecía un gusano. Aquí se planchan (cada punto va al radio medio de sus vecinos)
y quedan pocos pliegues, inclinados y distintos en cada brazo, donde la tela se junta de verdad: la sangría, sobre el puño y bajo el hombro. El relieve fino lo sigue dando la textura.
Una vez por cuerpo, después de codo.py y axila.py (en el veterinario, después de hombro_ropa.py); luego npm run modelos p_X, los cuatro niveles y lo tapado.
En la médica y el ingeniero se probó, también con pliegues más altos: a ciegas empató y se deshizo.
Uso: python3 tools/blender/trajes/manga_ropa.py grafitera [entrada.glb salida.glb]"""
import sys
import numpy as np
from deforma import Cuerpo, ss
VOC = sys.argv.pop(1); M = Cuerpo(VOC, "manga_ropa"); P = M.P; antes = P.copy(); AX, AY = 0.204, -0.002
g = lambda x, s: np.exp(-(x / s) ** 2)
# por brazo: dónde (z), hacia dónde mira el centro del pliegue (0 afuera, 90 adelante, 180 adentro, 270 atrás), cuánto se inclina, alto en mm, ancho, y qué tan repartido alrededor
PLIEGUES = {1: ((0.838, 20, 0.016, 4.5, 0.020, 0.45), (0.888, 250, 0.018, 3.0, 0.022, 0.6), (0.925, 70, 0.010, 3.5, 0.018, 0.8), (0.960, 100, 0.006, -4.5, 0.016, 1.2), (0.996, 60, 0.014, 3.5, 0.020, 0.9), (0.957, 272, 0.0, 4.5, 0.024, 2.0), (1.070, 330, 0.024, 2.5, 0.026, 1.0)),
            -1: ((0.845, 320, 0.018, 4.0, 0.022, 0.5), (0.890, 60, 0.016, 3.0, 0.022, 0.7), (0.930, 110, 0.010, 3.5, 0.018, 0.8), (0.963, 95, 0.008, -4.5, 0.016, 1.2), (1.002, 40, 0.018, 3.5, 0.022, 0.9), (0.957, 272, 0.0, 4.5, 0.024, 2.0), (1.085, 20, 0.022, 2.5, 0.028, 1.0))}
for s in (1, -1):
    m = M.pieza(lambda a, b: b[2] > 1.15 and a[2] < 0.76 and (a[0] > 0.04 if s > 0 else b[0] < -0.04) and max(abs(a[0]), abs(b[0])) < 0.28 and b[2] < 1.26)
    i = np.nonzero(m)[0]; x, y, z = P[i, 0] * s - AX, P[i, 1] - AY, P[i, 2]; r = np.hypot(x, y); t = np.arctan2(y, x)
    k = ss(0.735, 0.765, z) * (1 - ss(1.10, 1.16, z)) * ss(0.02, 0.035, r)
    u = np.unique(M.ig[i], return_index=True)[1]; liso = np.empty_like(r)
    for q in range(len(i)):   # plano que mejor calza con los vecinos: no encoge las curvas grandes
        dz = z[u] - z[q]; da = (t[u] - t[q] + np.pi) % (2 * np.pi) - np.pi; w = g(dz, 0.034) * g(da, 0.55) * (r[u] > 0.02); A = np.c_[np.ones_like(dz), dz, da]; liso[q] = np.linalg.lstsq(A * np.sqrt(w)[:, None], r[u] * np.sqrt(w), rcond=None)[0][0]
    d = 0
    for c, a, inc, mm, an, rep in PLIEGUES[s]: v = t - np.radians(a); d = d + mm * 0.001 * g(z - c - inc * np.sin(v), an) * ((1 + np.cos(v)) / 2) ** rep
    nr = r + (liso - 0.0010 + d - r) * k; f = nr / np.maximum(r, 1e-6); P[i, 0] = s * (AX + x * f); P[i, 1] = AY + y * f
    print(VOC, s, "arruga antes %.1f mm, queda %.1f" % ((np.abs(r - liso) * k).max() * 1e3, (np.abs(d) * k).max() * 1e3))
    # cintas y parches de encima: se corren lo mismo que la tela más cercana; las piezas sueltas enteras que rodean el brazo no se tocan
    c = antes[i]; otros = np.nonzero(~m & (P[:, 0] * s > 0.13) & (np.hypot(P[:, 0] * s - AX, P[:, 1] - AY) < 0.075) & (P[:, 2] > 0.76) & (P[:, 2] < 1.15) & (M.de(*("shR elR" if s > 0 else "shL elL").split()) > 0.5))[0]
    for q in otros:
        e = np.linalg.norm(c - antes[q], axis=1); o = np.argsort(e)[:4]
        if e[o[0]] < 0.02: w = 1 / (e[o] + 1e-4); P[q] += ((P[i[o]] - c[o]) * w[:, None]).sum(0) / w.sum()
M.gira(np.linalg.norm(P - antes, axis=1) > 2e-4, antes); M.guarda()
