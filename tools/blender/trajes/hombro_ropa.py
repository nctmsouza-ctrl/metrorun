"""El hombro de los que llevan chaqueta (ingeniero, médica, veterinario, grafitera, cantante). Se corre UNA vez por cuerpo sobre modelos/p_X.glb recién horneado; después, npm run modelos p_X, sus cuatro niveles y tools/trajes-tapado.py.
La manga era una almohada parada al lado de la chaqueta: su punta quedaba más alta y más afuera que la línea del hombro. Aquí la línea baja del cuello al brazo sin escalón,
el borde de la chaqueta se mete dentro de la manga y las dos se reparten igual entre pecho y brazo. Es la misma idea de hombro_atleta.py, con tela gruesa.
Uso: python3 tools/blender/trajes/hombro_ropa.py ingeniero [entrada.glb salida.glb]"""
import sys
import numpy as np
from deforma import Cuerpo, ss
VOC = sys.argv.pop(1)
# grueso: cuánto abulta la tela (m) · sisa: dónde termina la chaqueta y sigue la manga · mete: cuánto baja el borde al esconderse (con telas de colores distintos, poco dejaba una costura dentada)
G_, SISA, METE = {"ingeniero": (0.004, 0.174, 1.0), "medica": (0.001, 0.180, 0.35), "veterinario": (0.0, 0.178, 0.35), "grafitera": (0.0, 0.176, 0.35), "cantante": (0.003, 0.172, 1.0)}[VOC]
RAIZ = 0.034 if VOC == "cantante" else 0.045   # grueso de la parte escondida: en la cantante asomaba por el pecho con un borde dentado
DESDE = 1.10 if VOC in ("medica", "veterinario") else 1.13   # altura desde la que la chaqueta empieza a seguir al brazo
M = Cuerpo(VOC, "hombro"); P = M.P; antes = P.copy()
chal = M.pieza(lambda a, z: a[0] < -0.15 and z[0] > 0.15 and a[2] < 0.9 and 1.28 < z[2] < 1.4)
mang = {s: M.pieza(lambda a, z: min(a[0] * s, z[0] * s) > 0.1 and max(a[0] * s, z[0] * s) < 0.29 and a[2] < 0.76 and 1.2 < z[2] < 1.3) for s in (1, -1)}


def forma(q):   # distancia aproximada a la superficie: deltoides, brazo y su raíz dentro de la chaqueta, fundidos
    def eli(c, e): d = (q - c) / e; k = np.linalg.norm(d, axis=1); return (k - 1) * min(e)
    def cap(a, z, ra, rz): a, z = np.array(a), np.array(z); d = z - a; u = np.clip(((q - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(q - a - u[:, None] * d, axis=1) - (ra + (rz - ra) * u)
    k = 0.012; D = np.stack([eli((0.190, -0.003, 1.166), (0.050, 0.053, 0.057)), cap((0.200, -0.001, 1.16), (0.204, 0.0, 1.06), 0.044, 0.042), cap((0.1, -0.006, 1.205), (0.170, -0.004, 1.184), RAIZ, RAIZ + 0.002)])
    return -k * np.log(np.exp(-D / k).sum(0)) + 0.002 - G_


for s, m in mang.items():
    i = np.nonzero(m & (P[:, 2] > 1.07))[0]; q = P[i] * (s, 1, 1); c = np.c_[np.full(len(i), 0.194), np.full(len(i), -0.002), np.minimum(q[:, 2], 1.165)]; d = q - c; r = np.linalg.norm(d, axis=1); d /= r[:, None]
    a, z = np.zeros(len(i)), np.full(len(i), 0.16)
    for _ in range(26): h = (a + z) / 2; f = forma(c + d * h[:, None]) < 0; a, z = np.where(f, h, a), np.where(f, z, h)
    # las arrugas: lo que el punto sobresale de sus vecinos, que se conserva
    u, w = d, np.exp(-((q[:, None] - q[None]) ** 2).sum(2) / 0.022 ** 2); arr = np.clip(r - (w @ r) / w.sum(1), -0.004, 0.004) * (q[:, 0] > 0.17)
    k = ss(1.075, 1.13, q[:, 2])[:, None]; P[i] = (q * (1 - k) + (c + u * (a + arr)[:, None]) * k) * (s, 1, 1)
    P[i, 0] = s * np.maximum(P[i, 0] * s, 0.128)   # la raíz no pasa de aquí: el traje del veterinario reconoce sus mangas por la caja que ocupan (BORRA en vet.py)
    # lo que va encima de la manga (cintas, parches) se corre lo mismo que la tela más cercana
    b = "sh" + "LR"[s > 0]; o = np.nonzero((M.de(b) > 0.5) & ~m & (antes[:, 2] > 1.07))[0]
    if len(o): D = np.linalg.norm(antes[o][:, None] - antes[i][None], axis=2); w = 1 / (D + 0.004) ** 4; P[o] += (w @ (P[i] - antes[i])) / w.sum(1)[:, None]

# el borde de la chaqueta se recoge dentro de la manga
i = np.nonzero(chal & (np.abs(P[:, 0]) > SISA) & (P[:, 2] > 1.08))[0]; x = np.abs(P[i, 0]); P[i, 0] = np.sign(P[i, 0]) * (SISA + (x - SISA) * 0.35); P[i, 2] -= METE * (x - SISA)

campo = lambda x: ss(0.125, 0.212, np.abs(x))   # cuánto del hombro es del brazo, según qué tan afuera está: el mismo número para la chaqueta y la manga
for s, m in mang.items():
    sh = "sh" + "LR"[s > 0]
    i = np.nonzero(m & (P[:, 2] > 1.08))[0]; w = M.pesos(i); alto = ss(1.10, 1.185, P[i, 2]); f = 1 + (campo(P[i, 0]) - 1) * alto; tot = w.pop(sh, 0) + w.pop("chest", 0); w[sh] = tot * f; w["chest"] = tot * (1 - f); M.pesa(i, w)
    i = np.nonzero(chal & (P[:, 0] * s > 0.125) & (P[:, 2] > 1.10))[0]; w = M.pesos(i); f = campo(P[i, 0]) * ss(DESDE, DESDE + 0.085, P[i, 2]); w = {k: v * (1 - f) for k, v in w.items()}; w[sh] = w.get(sh, 0) + f; M.pesa(i, w)

m = np.linalg.norm(P - antes, axis=1) > 2e-4; M.alisa((mang[1] | mang[-1]) & (P[:, 2] > 1.09)); M.gira(m & ~((mang[1] | mang[-1]) & (P[:, 2] > 1.09)), antes); M.guarda()
