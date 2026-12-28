"""Codo y forma de la manga de los seis oficios. Se corre UNA vez por cuerpo, después de hombro_atleta.py y torso_atleta.py, o de hombro_ropa.py; luego, npm run modelos p_X, sus cuatro niveles y tools/trajes-tapado.py.
Al doblar el brazo, la mezcla de los dos huesos se come el volumen del codo y queda una manguera. Aquí el hueso del codo sale hacia atrás lo que la mezcla le quita, la sangría se hunde,
y la manga se angosta sobre el codo. La muñeca y el brazo de arriba no se tocan: ahí van puños y cintas, y lo tapado se los comía. Todo lo que va encima (cintas, coderas, parches) se corre lo mismo.
Uso: python3 tools/blender/trajes/codo.py ingeniero [entrada.glb salida.glb]"""
import sys
import numpy as np
from deforma import Cuerpo, ss
VOC = sys.argv.pop(1); ROPA = VOC != "atleta"
M = Cuerpo(VOC, "codo"); P = M.P; antes = P.copy(); z = P[:, 2]
g = lambda c, s: np.exp(-((z - c) / s) ** 2)
for s, b in ((1, "R"), (-1, "L")):
    w = M.de("sh" + b, "el" + b); x, y = P[:, 0] * s - 0.204, P[:, 1] + 0.002; r = np.maximum(np.hypot(x, y), 1e-6); cx, cy = x / r, y / r
    hacia = lambda a, k: np.maximum(np.cos(np.arctan2(cy, cx) - np.radians(a)), 0) ** k   # 0 afuera, 90 adelante, 180 adentro, 270 atrás
    d = 9.0 * g(0.956, 0.019) * hacia(272, 3) - 5.0 * g(0.960, 0.018) * hacia(90, 2)   # punta del codo y sangría
    if ROPA: d = d - 4.5 * g(1.005, 0.026) * hacia(270, 1) - 5.0 * g(0.975, 0.030) * hacia(0, 1) - 3.0 * g(0.985, 0.03) * hacia(180, 1) + 2.5 * g(0.905, 0.028) * hacia(20, 1)
    d = d * 0.001 * w * ss(0.004, 0.02, r) * (1 - ss(0.075, 0.11, r)); P[:, 0] += s * d * cx; P[:, 1] += d * cy
if not ROPA: M.esconde_restos()
M.gira(np.linalg.norm(P - antes, axis=1) > 2e-4, antes); M.guarda()
