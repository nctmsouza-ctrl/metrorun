# Metrorunners · tools/blender/trajes/pano_nuca.py — INGENIERO: el paño de la nuca (cubrenuca.py) tenía nueve columnas y salía liso y rectangular, como cartón. Aquí se parte más fino
# y cae como tela: se recoge hacia abajo, el ruedo se curva y los pliegues nacen bajo el casco y se abren al bajar. La textura no cambia. Se corre UNA vez, después de cubrenuca.py; si ya está, avisa.
# Uso: python tools/blender/trajes/pano_nuca.py modelos/trajes/t_ingeniero_1.glb ...   y luego npm run trajes t_ingeniero
import json, struct, sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cuerpo as C
from cubrenuca import Z0, Z1, SALE, sueltas
from redondea import parte

def pano(P, r):
    return [k for k in set(r) if (r == k).sum() > 100 and abs(P[r == k, 2].min() - Z0) < .004 and abs(P[r == k, 2].max() - Z1) < .004 and P[r == k, 1].max() < .03]
suave = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))


def cae(ruta):
    G = C.lee(ruta); P = G["P"].astype(float); r, _ = sueltas(P, G["T"]); K = pano(P, r)
    if len(K) != 1 or (r == K[0]).sum() > 400: sys.exit(ruta + ": ya estaba, o no tiene el paño")
    for _ in range(2): parte(ruta, pano, 0.5, False)
    G = C.lee(ruta); P = G["P"].astype(float); r, ig = sueltas(P, G["T"]); k = pano(P, r)[0]; S = np.where(r == k)[0]; Q = P.copy()
    p = P[S]; a = np.arctan2(p[:, 0], -(p[:, 1] + 0.02)); R = np.hypot(p[:, 0], p[:, 1] + 0.02); t = np.clip((p[:, 2] - Z0) / (Z1 - Z0), 0, 1); b = 1 - t
    # cara de afuera: en cada altura y ángulo, lo más lejano. La de adentro queda bajo la piel y solo acompaña
    M = np.zeros((26, 40)); ia, it = np.clip(((a + 1.5) / 3 * 39).round().astype(int), 0, 39), (t * 25).round().astype(int); np.maximum.at(M, (it, ia), R)
    N = np.pad(M, 1); far = np.max([N[1 + i:27 + i, 1 + j:41 + j] for i in (-1, 0, 1) for j in (-1, 0, 1)], 0)[it, ia]; o = suave(1 - (far - R - 0.006) / 0.012)
    fase = 7.6 * a + 0.5 * np.sin(2.3 * a + 1) + 0.35 * b; onda = 0.7 * np.cos(fase) + 0.3 * np.cos(2.1 * fase + 1.3); alto = 0.001 + 0.0115 * b ** 0.7
    a2 = a * (0.70 + 0.32 * suave(t / 0.75)); R2 = R + o * suave((1 - t) / 0.15) * (alto * (1 + onda) + 0.005 * b)
    Q[S] = np.c_[R2 * np.sin(a2), -0.02 - R2 * np.cos(a2), p[:, 2] - o * b ** 2 * (0.014 * np.cos(1.25 * a) - 0.004 + 0.003 * onda)]
    T = G["T"][r[G["T"][:, 0]] == k]; n = np.zeros_like(Q); f = np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]])
    for j in range(3): np.add.at(n, ig[T[:, j]], f)
    n = n[ig]; n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
    d = bytearray(open(ruta, "rb").read()); l = struct.unpack("<I", d[12:16])[0]; j = json.loads(d[20:20 + l]); s0 = 28 + l; at = j["meshes"][0]["primitives"][0]["attributes"]
    def sitio(q): c = j["accessors"][at[q]]; return c, s0 + j["bufferViews"][c["bufferView"]].get("byteOffset", 0) + c.get("byteOffset", 0)
    c, s = sitio("POSITION"); lo, hi = np.array(c["min"]), np.array(c["max"]); g = np.clip(np.round((np.c_[Q[:, 0], Q[:, 2], -Q[:, 1]] - lo) / (hi - lo) * 65535), 0, 65535).astype("<u2"); _, sn = sitio("NORMAL")
    for i in S: d[s + i * 6:s + i * 6 + 6] = g[i].tobytes(); d[sn + i * 3:sn + i * 3 + 3] = np.clip(np.round(np.array([n[i, 0], n[i, 2], -n[i, 1]]) * 127), -127, 127).astype(np.int8).tobytes()
    open(ruta, "wb").write(d); print(os.path.basename(ruta), len(S), "puntos del paño")


if __name__ == "__main__":
    for f in sys.argv[1:]: cae(f)
