# Metrorunners · tools/blender/trajes/cubrenuca.py — INGENIERO: el paño que cuelga del casco y tapa la nuca. ingeniero.py lo hace como un elipsoide y se veía una bola gris detrás de la cabeza:
# aquí esos mismos puntos se acomodan como tela, pegados a la cabeza del modelo base, con pliegues que se abren hacia abajo. Cambia el .glb ya horneado (posición, normal y hueso; textura intacta).
# Uso, después de hacer.py: python tools/blender/trajes/cubrenuca.py modelos/trajes/t_ingeniero_1.glb ...   y luego npm run trajes t_ingeniero
import json, math, os, struct, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cuerpo as C

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
EJE, RADIO = np.array([0, -0.05, 1.40]), np.array([0.09, 0.052, 0.075])   # el elipsoide de ingeniero.py
ABRE, Z0, Z1, SALE = math.radians(84), 1.332, 1.49, 0.007   # hasta qué ángulo rodea por cada lado desde atrás, de qué altura a cuál, cuánto se separa de la piel (m)


def tapa_lee(ruta, o):
    """lo tapado (.tapa) en el orden de puntos del .glb; o = orden(modelo). En el archivo va en la numeración del juego, que es otra (tools/modelos-orden.js)"""
    b = np.fromfile(ruta, np.uint8); f = np.c_[b & 15, b >> 4].ravel(); assert len(b) == len(o) + 1 >> 1, ruta + ": medido con otro modelo"; return f[o]
def tapa_guarda(ruta, f, o):
    q = np.zeros(len(o) + len(o) % 2, np.uint8); q[o] = f; q = q.reshape(-1, 2); (q[:, 0] | q[:, 1] << 4).astype(np.uint8).tofile(ruta)
def orden(glb): return np.array(json.loads(subprocess.run(["node", os.path.join(RAIZ, "tools", "modelos-orden.js"), glb], capture_output=True, check=True).stdout))


def sueltas(P, T):
    r = np.arange(len(P)); key = {}; ig = np.array([key.setdefault(tuple(np.round(p, 4)), i) for i, p in enumerate(P)])
    def f(i):
        while r[i] != i: r[i] = r[r[i]]; i = r[i]
        return i
    for a, b, c in ig[T]: x = f(a); r[f(b)] = x; r[f(c)] = x
    return np.array([f(i) for i in ig]), ig


def piel():
    G = C.lee(os.path.join(RAIZ, "modelos", "p_ingeniero.glb")); r, _ = sueltas(G["P"], G["T"]); P = G["P"]
    k = max((k for k in set(r) if P[r == k, 2].max() > 1.55 and P[r == k, 2].min() < 1.3), key=lambda k: (r == k).sum()); caja = lambda q: (np.ptp(P[r == q, 0]) > 0.12, P[r == q, 1].min() < -0.07, P[r == q, 2].max() < 1.45, P[r == q, 2].min() > 1.36)
    L = [k] + [q for q in set(r) if (G["huesos"][G["J"][q, 0]] == "head") and all(caja(q))]; T = G["T"][np.isin(r[G["T"][:, 0]], L)]   # la cabeza y la correa baja de la máscara: el paño pasa por encima
    A, B, D = (P[T[:, i]].astype(float) for i in range(3)); E1, E2 = B - A, D - A
    def radio(a, z):
        """a cuánto del eje está la piel en ese ángulo y altura"""
        o = np.array([0, -0.02, z]); d = np.array([math.sin(a), -math.cos(a), 0]); h = np.cross(d, E2); q = (E1 * h).sum(1); q = np.where(np.abs(q) > 1e-12, q, 1e9); s = o - A
        u = (s * h).sum(1) / q; w = np.cross(s, E1); v = (w @ d) / q; t = (E2 * w).sum(1) / q; m = (u >= -.01) & (v >= -.01) & (u + v <= 1.01) & (t > 0); return t[m].max() if m.any() else 0.06
    return radio


def acomoda(ruta, radio):
    b = bytearray(open(ruta, "rb").read()); G = C.lee(ruta); P = G["P"].astype(float); r, ig = sueltas(P, G["T"])
    k = next(k for k in set(r) if (r == k).sum() > 100 and np.allclose(P[r == k].min(0), EJE - RADIO, atol=0.004) and np.allclose(P[r == k].max(0), EJE + RADIO, atol=0.004)); S = np.where(r == k)[0]; Q = P.copy(); tope = {}
    for i in S:
        u = (P[i] - EJE) / RADIO; a = math.atan2(u[0], -u[1]); t = 0.5 + math.asin(max(-1, min(1, u[2] / max(np.linalg.norm(u), 1e-6)))) / math.pi; z = Z0 + (Z1 - Z0) * t
        fuera = abs(a) < math.radians(118); a2 = max(-1, min(1, a / math.radians(110))) * ABRE; b2 = 1 - t
        R = np.mean([radio(a2 + d, z + e) for d in (-0.12, 0, 0.12) for e in (-0.008, 0, 0.008)]); R = max(R, *(radio(a2 + d, z + e) for d in (-0.2, 0, 0.2) for e in (-0.02, -0.01, 0, 0.01, 0.02)))
        if fuera and 0.06 < t < 0.97: R += SALE + b2 * 0.008 + 0.0035 * (0.25 + b2) * math.cos(a2 * 9 + 0.7)   # pliegues: más hondos abajo
        else: R -= 0.008                                                                                    # la cara de adentro y las puntas, bajo la piel
        Q[i] = (R * math.sin(a2), -0.02 - R * math.cos(a2), z)
        tope[i] = t
    T = G["T"][r[G["T"][:, 0]] == k]; n = np.zeros_like(Q); f = np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]])
    for j in range(3): np.add.at(n, ig[T[:, j]], f)
    n = n[ig]; n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
    l = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + l]); o = 28 + l; at = j["meshes"][0]["primitives"][0]["attributes"]
    def sitio(k): a = j["accessors"][at[k]]; v = j["bufferViews"][a["bufferView"]]; return a, o + v.get("byteOffset", 0) + a.get("byteOffset", 0), {"POSITION": 6, "NORMAL": 3}.get(k, 4)   # los datos van apretados
    a, s, st = sitio("POSITION"); lo, hi = np.array(a["min"]), np.array(a["max"]); g = np.clip(np.round((np.c_[Q[:, 0], Q[:, 2], -Q[:, 1]] - lo) / (hi - lo) * 65535), 0, 65535).astype("<u2")
    _, sn, sq = sitio("NORMAL"); _, sj, qj = sitio("JOINTS_0"); _, sw, qw = sitio("WEIGHTS_0"); H = G["huesos"]; cab, cue = H.index("head"), H.index("neck"); print(ruta, len(S), "puntos", st, sq, qj, qw)
    for i in S:
        b[s + i * st:s + i * st + 6] = g[i].tobytes(); b[sn + i * sq:sn + i * sq + 3] = np.clip(np.round(np.array([n[i, 0], n[i, 2], -n[i, 1]]) * 127), -127, 127).astype(np.int8).tobytes()
        w = int(round(255 * min(1, max(0, (tope[i] - 0.1) / 0.45)))); b[sj + i * qj:sj + i * qj + 4] = bytes((cab, cue, 0, 0)); b[sw + i * qw:sw + i * qw + 4] = bytes((w, 255 - w, 0, 0))   # arriba sigue al casco y abajo al cuello
    open(ruta, "wb").write(b)


if __name__ == "__main__":
    R = piel()
    for f in sys.argv[1:]: acomoda(f, R)
