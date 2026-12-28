"""Hunde en el chaleco la raíz de las mangas de la atleta: al apuntar asomaba por la espalda como una mancha negra pasada de la costura (sisa.py). Una vez, después de codo.py.
Uso: python3 tools/blender/trajes/raiz_atleta.py [entrada.glb salida.glb]"""
import bpy, math   # bpy primero: trae mathutils
import numpy as np
import sisa
from deforma import Cuerpo, ss
M = Cuerpo("atleta", "raiz"); P = M.P; antes = P.copy()
chal = M.pieza(lambda a, z: a[0] < -0.15 and z[0] > 0.15 and a[2] > 0.8 and 1.28 < z[2] < 1.4)
for s in (1, -1):
    m = M.pieza(lambda a, z: min(a[0] * s, z[0] * s) > 0.07 and max(a[0] * s, z[0] * s) < 0.29 and a[2] < 0.76 and 1.2 < z[2] < 1.3)
    X = sisa._cruce(P, M.T[m[M.T[:, 0]]], M.T[chal[M.T[:, 0]]]); X = X[X[:, 2] > 1.05]; c = np.array([(X[:, 1].min() + X[:, 1].max()) / 2, (X[:, 2].min() + X[:, 2].max()) / 2])
    ang = lambda q: np.arctan2(q[:, 2] - c[1], q[:, 1] - c[0]); fi = ang(X); i = np.nonzero(m & (P[:, 2] > 1.09) & (np.abs(P[:, 0]) < 0.215))[0]
    d = np.abs((ang(P[i])[:, None] - fi[None] + math.pi) % (2 * math.pi) - math.pi); w = np.exp(-(d / 0.16) ** 2) + 1e-9; borde = (w @ np.abs(X[:, 0])) / w.sum(1)   # hasta dónde llega la costura en ese ángulo
    k = ss(0.002, 0.014, borde - np.abs(P[i, 0])); P[i, 1:] = c + (P[i, 1:] - c) * (1 - 0.32 * k)[:, None]; print("raíz", s, int((k > 0.5).sum()), "puntos")
M.gira(np.linalg.norm(P - antes, axis=1) > 2e-4, antes); M.guarda()
