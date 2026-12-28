"""Plancha la axila de la chaqueta: ahí el modelo base trae triángulos arrugados que al levantar el brazo se abrían en puntas. Suaviza los puntos y también cuánto sigue cada uno al brazo.
Una vez por cuerpo, después de hombro_ropa.py y codo.py. Uso: python3 tools/blender/trajes/axila.py ingeniero [entrada.glb salida.glb]
Solo ingeniero y grafitera: en veterinario y cantante casi no se notaba, y a la atleta le descolgaba la costura de la sisa."""
import sys
import numpy as np
from deforma import Cuerpo, ss
VOC = sys.argv.pop(1); M = Cuerpo(VOC, "axila"); P = M.P; antes = P.copy()
chal = M.pieza(lambda a, z: a[0] < -0.15 and z[0] > 0.15 and (a[2] > 0.8 if VOC == "atleta" else a[2] < 0.9) and 1.28 < z[2] < 1.4)
n = M.ig.max() + 1; Q = np.zeros((n, 3)); Q[M.ig] = P; t = M.ig[M.T[chal[M.T[:, 0]]]]; ar = np.unique(np.sort(np.r_[t[:, :2], t[:, 1:], t[:, ::2]], axis=1), axis=0); ar = np.r_[ar, ar[:, ::-1]]
x, y, z = np.abs(Q[:, 0]), Q[:, 1], Q[:, 2]; en = np.zeros(n, bool); en[M.ig[chal]] = True
f = en * ss(0.105, 0.135, x) * ss(1.00, 1.04, z) * (1 - ss(1.145, 1.185, z)) * (1 - ss(0.085, 0.115, np.abs(y)))
g = np.maximum(np.bincount(ar[:, 0], minlength=n), 1)[:, None]
def media(V): o = np.zeros_like(V); np.add.at(o, ar[:, 0], V[ar[:, 1]]); return o / g
for i in range(40): k = 0.5 if i % 2 == 0 else -0.51; Q += k * f[:, None] * (media(Q) - Q)   # suaviza sin encoger
P[:] = np.where((f[M.ig] > 0)[:, None], Q[M.ig], P)
W = np.zeros((n, len(M.H)))
for h in range(len(M.H)): W[M.ig, h] = ((M.J == h) * M.W).sum(1) / 255.0
for i in range(14): W += 0.6 * f[:, None] * (media(W) - W)
i = np.nonzero((f[M.ig] > 0.01) & chal)[0]; M.pesa(i, {h: W[M.ig[i], k] for k, h in enumerate(M.H) if W[M.ig[i], k].max() > 0.004})
M.alisa(chal & (f[M.ig] > 0.05)); print("axila", VOC, int((f > 0.5).sum()), "puntos · corrido hasta", round(np.linalg.norm(P - antes, axis=1).max() * 1000, 1), "mm"); M.guarda()
