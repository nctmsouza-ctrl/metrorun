# Metrorunners · tools/blender/trajes/redondea.py — gorro, capucha y casco del modelo base tenían pocas caras y de cerca la silueta salía con esquinas.
# Parte en cuatro cada triángulo de esas piezas y lleva los puntos nuevos a una superficie curva (teselado de Phong con las normales juntadas). Los puntos nuevos van al final,
# y los .tapa se ponen al día. Se corre UNA vez por modelo recién horneado; si ya está hecho, avisa y no toca nada.
# Uso: python tools/blender/trajes/redondea.py medica|grafitera|ingeniero|cantante   y luego npm run modelos p_<voc> y npm run trajes c_<voc>
#      python tools/blender/trajes/redondea.py t_veterinario_1   y luego npm run trajes t_veterinario
import json, os, struct, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cuerpo as C
from cubrenuca import RAIZ, orden, sueltas, tapa_guarda, tapa_lee

# un punto (Blender, m) de cada pieza
PIEZAS = {"cantante": [14191, 14305, 14420, 14539, 15109, 15110, 15152, 15916, 15981], "medica": [15310], "grafitera": [14876, 15109], "ingeniero": [15672, 15825, 15895]}
# lo mismo en las piezas de un traje (t_*.glb, sin .tapa): la caja de cada una
CAJAS = {"t_cantante": [([-0.066, 0.148, 1.371], [-0.038, 0.174, 1.397])] + [c for d in (1, -1) for c in [([min(d * x, d * y), z0, h0], [max(d * x, d * y), z1, h1]) for x, y, z0, z1, h0, h1 in
             ((0.123, 0.149, -0.0465, 0.0385, 1.4155, 1.5025), (0.146, 0.152, -0.0445, 0.0365, 1.4175, 1.5005), (0.146, 0.158, -0.028, 0.02, 1.435, 1.483))]],   # micrófono y aros del audífono
         "t_ingeniero": [([-0.027, 0.137, 1.537], [0.027, 0.157, 1.593]), ([-0.02, 0.135, 1.544], [0.02, 0.177, 1.586])],   # foco del casco
         "t_veterinario": [([-0.132, -0.195, 1.195], [0.131, 0.084, 1.639]), ([-0.098, -0.117, 1.529], [0.098, 0.097, 1.610])]}   # capucha y copa del gorro
CURVA = 0.75
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}; TIPO = {5120: np.int8, 5121: np.uint8, 5123: np.uint16, 5125: np.uint32}

def en_caja(P, r, cajas): return [k for k in set(r) if any(np.allclose(P[r == k].min(0), c[0], atol=0.002) and np.allclose(P[r == k].max(0), c[1], atol=0.002) for c in cajas)]


def parte(ruta, elige, curva=CURVA, marca=True):
    """parte en cuatro los triángulos de las piezas que da elige(P, r); devuelve los dos puntos de cada arista partida (los puntos nuevos, al final)"""
    b = open(ruta, "rb").read(); l = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + l]); o = 28 + l; bin_ = bytearray(b[o:])
    ex = j["meshes"][0].setdefault("extras", {})
    if marca and ex.get("redondo"): sys.exit(ruta + ": ya estaba")
    G = C.lee(ruta); P, N, T = G["P"].astype(float), G["N"].astype(float), G["T"]; r, ig = sueltas(P, T); n0 = len(P); usa = np.isin(r[T[:, 0]], elige(P, r))
    f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); J = np.zeros_like(P)
    for k in range(3): np.add.at(J, ig[T[:, k]], f)
    J = J[ig]; J /= np.maximum(np.linalg.norm(J, axis=1), 1e-12)[:, None]
    nuevos, medio, I = [], {}, []
    def m(a, b_):
        k = (min(a, b_), max(a, b_))
        if k not in medio: medio[k] = n0 + len(nuevos); nuevos.append(k)
        return medio[k]
    corte = ex.get("cristal"); corte2 = None
    for t, (a, b_, c) in enumerate(T.tolist()):
        if corte is not None and t * 3 == corte: corte2 = len(I) * 3
        if not usa[t]: I.append((a, b_, c)); continue
        x, y, z = m(a, b_), m(b_, c), m(c, a); I += [(a, x, z), (x, b_, y), (z, y, c), (x, y, z)]
    E = np.array(nuevos); a, d = E[:, 0], E[:, 1]; q = (P[a] + P[d]) / 2; pr = lambda i: q - ((q - P[i]) * J[i]).sum(1)[:, None] * J[i]; nuevo = q * (1 - curva) + (pr(a) + pr(d)) / 2 * curva
    print(os.path.basename(ruta), "puntos", n0, "+", len(E), "triángulos", len(T), "->", len(I), "se corren hasta %.1f mm" % (np.linalg.norm(nuevo - q, axis=1).max() * 1000))
    pr_ = j["meshes"][0]["primitives"][0]; A = pr_["attributes"]
    def lee(k): a_ = j["accessors"][k]; v = j["bufferViews"][a_["bufferView"]]; s = v.get("byteOffset", 0) + a_.get("byteOffset", 0); c = NC[a_["type"]]; return np.frombuffer(bytes(bin_), TIPO[a_["componentType"]], a_["count"] * c, s).reshape(-1, c).copy()
    def pone(k, X, tipo=None):
        nonlocal bin_
        a_ = j["accessors"][k]; v = j["bufferViews"][a_["bufferView"]]
        while len(bin_) % 4: bin_ += b"\0"
        if tipo: a_["componentType"] = tipo
        v["byteOffset"] = len(bin_); d_ = X.astype(TIPO[a_["componentType"]]).tobytes(); v["byteLength"] = len(d_); a_["count"] = len(X) if a_["type"] != "SCALAR" else X.size; a_.pop("byteOffset", None); bin_ += d_
    for k, i in A.items():
        X = lee(i)
        if k == "POSITION": lo, hi = np.array(j["accessors"][i]["min"]), np.array(j["accessors"][i]["max"]); Y = np.clip(np.round((np.c_[nuevo[:, 0], nuevo[:, 2], -nuevo[:, 1]] - lo) / (hi - lo) * 65535), 0, 65535)
        elif k == "NORMAL": Y = X[a].astype(float) + X[d]; Y = np.round(Y / np.maximum(np.linalg.norm(Y, axis=1), 1e-9)[:, None] * 127)
        elif k in ("JOINTS_0", "WEIGHTS_0"): Y = X[a]
        else: Y = np.round((X[a].astype(float) + X[d]) / 2)
        pone(i, np.r_[X, Y.astype(X.dtype)])
    I = np.array(I).reshape(-1, 1); pone(pr_["indices"], I, 5123 if I.max() < 65535 else 5125)
    if corte2 is not None: ex["cristal"] = corte2
    if marca: ex["redondo"] = 1
    # solo se guarda lo que se usa: los datos viejos se quedan fuera
    sale = bytearray()
    for v in j["bufferViews"]:
        d_ = bin_[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]; v["byteOffset"] = len(sale); sale += d_
        while len(sale) % 4: sale += b"\0"
    j["buffers"][0]["byteLength"] = len(sale); t = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode(); t += b" " * (-len(t) % 4)
    open(ruta, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(t) + len(sale)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(sale), 0x004E4942) + bytes(sale))
    return a, d


if __name__ == "__main__":
    voc = sys.argv[1]
    if voc.startswith("t_"): parte(os.path.join(RAIZ, "modelos", "trajes", voc + ".glb"), lambda P, r: en_caja(P, r, CAJAS[voc[:-2]])); sys.exit()
    ruta = os.path.join(RAIZ, "modelos", "p_%s.glb" % voc); o0 = orden(ruta); a, d = parte(ruta, lambda P, r: [r[k] for k in PIEZAS[voc]]); o1 = orden(ruta)
    for n in "1234":
        f_ = os.path.join(RAIZ, "modelos", "trajes", "c_%s_%s.tapa" % (voc, n)); w = tapa_lee(f_, o0)
        tapa_guarda(f_, np.r_[w, (w[a] & w[d] & 8) | ((w[a] & 7).astype(int) + (w[d] & 7)) // 2], o1)
