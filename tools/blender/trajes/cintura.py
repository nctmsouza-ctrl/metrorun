"""Grafitera: la chaqueta baja desde las costillas hasta el cinturón, que calza sobre las caderas. Antes la cintura era tan angosta que el cinturón quedaba como un aro en el aire y se veía el hueco por dentro.
Una vez por cuerpo, después de axila.py. Uso: python3 tools/blender/trajes/cintura.py grafitera [entrada.glb salida.glb]"""
import sys
import numpy as np
from deforma import Cuerpo
VOC = sys.argv.pop(1); M = Cuerpo(VOC, "cintura"); P = M.P; antes = P.copy()
Z = [0.902, 0.910, 0.925, 0.945, 0.965, 0.985, 1.005, 1.035]   # altura, y cuánto se ensancha ahí de lado, adelante y atrás
LADO, ADEL, ATRAS = [1, 1.34, 1.46, 1.33, 1.20, 1.12, 1.05, 1], [1, 1.16, 1.12, 1.06, 1.02, 1.0, 1.0, 1], [1, 1.40, 1.45, 1.32, 1.20, 1.09, 1.03, 1]
piernas = M.pieza(lambda a, z: z[2] < 0.95 and a[2] < 0.3); cinto = np.isin(M.raiz, [k for k, (a, z, _) in M.caja.items() if a[2] > 0.86 and z[2] < 0.925])   # cinturón, hebilla y remaches
m = (M.de("spine", "chest") > 0.6) & (np.abs(P[:, 0]) < 0.16) & (P[:, 2] > Z[0]) & (P[:, 2] < Z[-1]) & ~piernas & ~cinto
z = P[m, 2]; P[m, 0] *= np.interp(z, Z, LADO); y = P[m, 1]; P[m, 1] = y * np.where(y > 0, np.interp(z, Z, ADEL), np.interp(z, Z, ATRAS))
b = m & (P[:, 2] < 0.925); P[b, 0] = np.clip(P[b, 0], -0.165, 0.165); P[b, 1] = np.clip(P[b, 1], -0.128, 0.106)   # por dentro del cinturón
M.gira(m, antes); print("cintura", VOC, int(m.sum()), "puntos · corrido hasta", round(np.linalg.norm(P - antes, axis=1).max() * 1000, 1), "mm"); M.guarda()
