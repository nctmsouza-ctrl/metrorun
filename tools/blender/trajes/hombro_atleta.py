"""El hombro de la atleta (Matías, 2026-12-27: «tiene como los hombros raros»). Se corre UNA vez sobre modelos/p_atleta.glb recién horneado; después, npm run modelos p_atleta y tools/trajes-tapado.py.
La manga era un tubo aparte, con la punta más alta que el chaleco: parecía brazo de muñeca. Aquí, sin tocar triángulos ni texturas:
- la punta de la manga pasa a ser un deltoides redondo que sale de adentro de la sisa, y la línea del cuello al brazo baja sin escalón;
- chaleco y manga comparten el reparto entre pecho y brazo (campo()): al subir el brazo se mueven juntos y no se abre un hueco.
Uso: python3 tools/blender/trajes/hombro_atleta.py [entrada.glb] [salida.glb]"""
import numpy as np
from deforma import Cuerpo, ss
M = Cuerpo("atleta", "hombro"); P, pesos, pesa = M.P, M.pesos, M.pesa

# el chaleco es la pieza que cruza el torso; las mangas, las dos que van del hombro al antebrazo
chal = M.pieza(lambda a, z: a[0] < -0.15 and z[0] > 0.15 and a[2] > 0.8 and 1.28 < z[2] < 1.4)
mang = {s: M.pieza(lambda a, z: a[0] * s > (-0.26 if s < 0 else 0.1) * s - 0.03 and (a[0] > 0.1 if s > 0 else z[0] < -0.1) and a[2] < 0.76 and 1.2 < z[2] < 1.3) for s in (1, -1)}

def forma(q):   # distancia aproximada a la superficie del hombro: deltoides, brazo y su raíz dentro del chaleco, fundidos
    def eli(c, e): d = (q - c) / e; k = np.linalg.norm(d, axis=1); return (k - 1) * min(e)
    def cap(a, z, ra, rz): a, z = np.array(a), np.array(z); d = z - a; u = np.clip(((q - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(q - a - u[:, None] * d, axis=1) - (ra + (rz - ra) * u)
    k = 0.012; D = np.stack([eli((0.187, -0.007, 1.168), (0.044, 0.050, 0.056)), cap((0.196, -0.005, 1.165), (0.198, -0.006, 1.06), 0.039, 0.0345), cap((0.1, -0.012, 1.2), (0.165, -0.008, 1.178), 0.040, 0.042)]); return -k * np.log(np.exp(-D / k).sum(0)) + 0.002
for s, m in mang.items():
    i = np.nonzero(m & (P[:, 2] > 1.07))[0]; q = P[i] * (s, 1, 1); c = np.c_[np.full(len(i), 0.188), np.full(len(i), -0.006), np.minimum(q[:, 2], 1.165)]; d = q - c; d /= np.linalg.norm(d, axis=1)[:, None]
    a, z = np.zeros(len(i)), np.full(len(i), 0.16)
    for _ in range(26): h = (a + z) / 2; f = forma(c + d * h[:, None]) < 0; a, z = np.where(f, h, a), np.where(f, z, h)
    k = ss(1.075, 1.135, q[:, 2])[:, None]; P[i] = (q * (1 - k) + (c + d * a[:, None]) * k) * (s, 1, 1)

campo = lambda x: ss(0.118, 0.208, np.abs(x))   # cuánto del hombro es del brazo, según qué tan afuera está: el mismo número para la tela y la manga
for s, m in mang.items():
    i = np.nonzero(m & (P[:, 2] > 1.08))[0]; w = pesos(i); sh = "sh" + "LR"[s > 0]; alto = ss(1.10, 1.185, P[i, 2]); f = 1 + (campo(P[i, 0]) - 1) * alto; tot = w.pop(sh, 0) + w.pop("chest", 0); w[sh] = tot * f; w["chest"] = tot * (1 - f); pesa(i, w)
for s in (1, -1):
    i = np.nonzero(chal & (P[:, 0] * s > 0.118) & (P[:, 2] > 1.10))[0]; w = pesos(i); f = campo(P[i, 0]) * ss(1.10, 1.185, P[i, 2]); w = {k: v * (1 - f) for k, v in w.items()}; w["sh" + "LR"[s > 0]] = w.get("sh" + "LR"[s > 0], 0) + f; pesa(i, w)

M.alisa((mang[1] | mang[-1]) & (P[:, 2] > 1.09)); M.guarda()
