"""El surco entre la manga y la chaqueta (cantante). Son dos piezas que se cruzan, y el cruce dejaba la manga como una pelota pegada al lado del torso. Aquí las dos se hinchan cerca del cruce, igual que al fundir
dos volúmenes, y el hombro baja seguido del pecho al brazo. No agrega triángulos.
Una vez por cuerpo, después de manga_ropa.py; luego npm run modelos p_X, los cuatro niveles y lo tapado.
Uso: python3 tools/blender/trajes/hombro_funde.py cantante [entrada.glb salida.glb]"""
import sys
import numpy as np
from deforma import Cuerpo, ss
VOC = sys.argv.pop(1); M = Cuerpo(VOC, "funde"); P = M.P; antes = P.copy()
K = 0.050   # m: a qué distancia del cruce empieza a hincharse
LUZ = 0.035   # m: lo mismo para la luz
MANG = {}


def cerca(q, T, antes, SUAVE):   # distancia con signo (negativa: adentro) de cada punto a la malla T, y la normal de donde queda más cerca
    A, B, C = antes[T[:, 0]], antes[T[:, 1]], antes[T[:, 2]]; n = np.cross(B - A, C - A); a2 = np.linalg.norm(n, axis=1); ok = a2 > 1e-10; A, B, C, n, T = A[ok], B[ok], C[ok], n[ok] / a2[ok][:, None], T[ok]
    def seg(p, a, b): d = b - a; u = np.clip(((p - a) * d).sum(1) / np.maximum((d * d).sum(1), 1e-12), 0, 1); return a + u[:, None] * d
    D, N = np.empty(len(q)), np.empty((len(q), 3))
    for i, p in enumerate(q):
        h = ((p - A) * n).sum(1); f = p - h[:, None] * n; den = np.ones(len(A), bool)
        for a, b in ((A, B), (B, C), (C, A)): den &= (np.cross(b - a, f - a) * n).sum(1) >= 0
        S = np.stack([seg(p, A, B), seg(p, B, C), seg(p, C, A)]); d = np.linalg.norm(S - p, axis=2); k = d.argmin(0); c = np.where(den[:, None], f, S[k, np.arange(len(A))]); d = np.linalg.norm(c - p, axis=1)
        j = d.argmin(); v = SUAVE[T[j]]; w = 1 / (np.linalg.norm(antes[T[j]] - c[j], axis=1) + 1e-4); v = w @ v; N[i] = v / max(np.linalg.norm(v), 1e-9); D[i] = d[j] * np.sign((p - c[j]) @ N[i] + 1e-12)
    return D, N


SUAVE = M._suma(antes)
chal = M.pieza(lambda a, z: a[0] < -0.15 and z[0] > 0.15 and a[2] < 0.9 and 1.28 < z[2] < 1.4)
for s in (1, -1):
    mang = M.pieza(lambda a, z: min(a[0] * s, z[0] * s) > 0.1 and max(a[0] * s, z[0] * s) < 0.29 and a[2] < 0.76 and 1.2 < z[2] < 1.3)
    MANG[s] = mang; zona = lambda m: np.nonzero(m & (P[:, 0] * s > 0.07) & (P[:, 2] > 1.06))[0]
    for yo, otro in ((chal, mang), (mang, chal)):
        i = zona(yo); D, N = cerca(antes[i], M.T[otro[M.T[:, 0]]], antes, SUAVE); h = np.clip(1 - np.abs(D) / K, 0, 1); n = SUAVE[i] + N; n /= np.maximum(np.linalg.norm(n, axis=1), 0.7)[:, None]
        d = (K / 4 * h ** 2 * ss(1.09, 1.15, antes[i, 2]))[:, None] * n
        for g in np.unique(M.ig[i]): q = M.ig[i] == g; d[q] = d[q].mean(0)
        P[i] += d; print(VOC, s, "se corre hasta %.1f mm" % (np.linalg.norm(d, axis=1).max() * 1e3))
    # tirantes, cintas y cierres del mismo cuerpo que van encima se corren con la tela
    t = np.nonzero(chal | mang)[0]; o = np.nonzero(~(chal | mang) & (P[:, 0] * s > 0.07) & (P[:, 2] > 1.06) & (P[:, 2] < 1.30) & (P[:, 0] * s < 0.28))[0]
    for q in o:
        e = np.linalg.norm(antes[t] - antes[q], axis=1); k = np.argsort(e)[:4]
        if e[k[0]] < 0.03: w = 1 / (e[k] + 1e-3); P[q] += (w[:, None] * (P[t[k]] - antes[t[k]])).sum(0) / w.sum()
m = np.linalg.norm(P - antes, axis=1) > 2e-4; M.gira(m, antes)
# la luz también pasa seguida de una pieza a la otra: en el cruce las dos miran hacia el mismo lado
fin = P.copy(); S2 = M._suma(fin); V = M.NN[:, :3] / 127.0; nuevo = M.NN[:, :3].copy()
for s, mang in MANG.items():
    for yo, otro in ((chal, mang), (mang, chal)):
        i = np.nonzero(yo & (fin[:, 0] * s > 0.07) & (fin[:, 2] > 1.06))[0]; D, N = cerca(fin[i], M.T[otro[M.T[:, 0]]], fin, S2)
        h = (ss(0, 1, np.clip(1 - np.abs(D) / LUZ, 0, 1)) * ss(1.08, 1.13, fin[i, 2]) * 0.5)[:, None]; v = V[i] * (1 - h) + N * h; nuevo[i] = np.round(v / np.maximum(np.linalg.norm(v, axis=1), 1e-6)[:, None] * 127)
M.NN[:, :3] = nuevo; M.guarda()
