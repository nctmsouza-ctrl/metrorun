"""Brazos y torso de la atleta: se corre UNA vez sobre modelos/p_atleta.glb, después de hombro_atleta.py; luego, npm run modelos p_atleta, los niveles 2 a 4 y tools/trajes-tapado.py.
Los brazos eran tubos del mismo grueso y la cintura se hundía tanto que el cinturón flotaba como un aro. Aquí el deltoides termina en punta, hay bíceps, tríceps, codo y antebrazo; el torso ensancha y el cinturón queda pegado.
Todo lo que va encima (correas, cinta del brazo, teléfono) se corre lo mismo que la tela que tiene debajo.
Uso: python3 tools/blender/trajes/torso_atleta.py [entrada.glb salida.glb]"""
import numpy as np
from deforma import Cuerpo, ss
M = Cuerpo("atleta", "torso"); P = M.P; antes = P.copy()
g = lambda z, c, s: np.exp(-((z - c) / s) ** 2)

# --- torso: cuánto sale hacia el costado (mm) a cada altura
tronco = M.de("hips", "spine", "chest"); z = P[:, 2]; ax = np.abs(P[:, 0]); lado = np.sign(P[:, 0])
dx = -11 * g(z, 0.893, 0.030) + 21 * g(z, 0.968, 0.034) + 7 * g(z, 1.03, 0.04) + 7 * g(z, 1.10, 0.035)
P[:, 0] += lado * dx * 0.001 * ss(0.02, 0.10, ax) * tronco * (1 - ss(0.150, 0.175, ax))
P[:, 1] += np.sign(P[:, 1]) * 0.009 * g(z, 0.947, 0.026) * ss(0.02, 0.06, np.abs(P[:, 1])) * tronco   # y hacia adelante y atrás: el talle entra al cinturón sin hueco
cinto = ss(0.10, 0.09, np.abs(z - 0.9) * 3) * tronco; P[:, 1] *= 1 - 0.06 * cinto * g(z, 0.893, 0.02)
cinturon = M.pieza(lambda a, z: a[0] < -0.14 and z[0] > 0.14 and a[2] > 0.88 and z[2] < 0.92); P[cinturon, 0] *= 0.97; P[cinturon, 1] *= 0.95; P[cinturon, :2] *= 1 - 0.055 * ss(0.89, 0.91, z[cinturon])[:, None]   # al ras de la tela, y el canto de arriba se cierra sobre ella

# --- brazos: relieve (mm) según la altura y hacia dónde mira cada punto alrededor del hueso
for s, b in ((1, "R"), (-1, "L")):
    w = M.de("sh" + b, "el" + b); x, y = P[:, 0] * s - 0.2, P[:, 1] + 0.006; r = np.maximum(np.hypot(x, y), 1e-6); cx, cy = x / r, y / r
    hacia = lambda a, k: np.maximum(np.cos(np.arctan2(cy, cx) - np.radians(a)), 0) ** k   # 0 afuera, 90 adelante, 180 adentro, 270 atrás
    d = (-6.5 * g(z, 1.082, 0.022) * hacia(0, 1.5) + 7.5 * g(z, 1.045, 0.040) * hacia(80, 2) + 6 * g(z, 1.075, 0.042) * hacia(262, 2) + 2.5 * g(z, 1.03, 0.03) * hacia(0, 2)
         - 5.0 * g(z, 0.972, 0.022) * (1 - 0.8 * hacia(270, 3)) + 3.0 * g(z, 0.955, 0.014) * hacia(270, 5)
         + 4.0 * g(z, 0.905, 0.030) * hacia(15, 1.5) + 3.0 * g(z, 0.895, 0.032) * hacia(120, 2) - 2.5 * g(z, 0.80, 0.035)) * 0.0014 * w * ss(0.004, 0.02, r) * (1 - ss(0.07, 0.10, r))
    P[:, 0] += s * d * cx; P[:, 1] += d * cy

m = np.linalg.norm(P - antes, axis=1) > 2e-4; M.gira(m, antes); M.guarda()
