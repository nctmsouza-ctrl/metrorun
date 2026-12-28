"""El hombro de la atleta (Matías, 2026-12-27: «tiene como los hombros raros»). Se corre UNA vez sobre modelos/p_atleta.glb recién horneado; después, npm run modelos p_atleta y tools/trajes-tapado.py.
La manga era un tubo aparte, con la punta más alta que el chaleco: parecía brazo de muñeca. Aquí, sin tocar triángulos ni texturas:
- la punta de la manga pasa a ser un deltoides redondo que sale de adentro de la sisa, y la línea del cuello al brazo baja sin escalón;
- chaleco y manga comparten el reparto entre pecho y brazo (campo()): al subir el brazo se mueven juntos y no se abre un hueco.
Uso: python3 tools/blender/trajes/hombro_atleta.py [entrada.glb] [salida.glb]"""
import json, os, struct, sys
import numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "modelos", "p_atleta.glb")
ENT, SAL = (sys.argv[1:] + [R, R])[:2] if len(sys.argv) > 2 else (R, R)
T_ = {5120: np.int8, 5121: np.uint8, 5123: np.uint16, 5125: np.uint32}; N_ = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

b = bytearray(open(ENT, "rb").read()); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(bytes(b[20:20 + n])); o = 28 + n
if j["meshes"][0].get("extras", {}).get("hombro"): sys.exit("este modelo ya tiene el hombro nuevo")
p = j["meshes"][0]["primitives"][0]; A = p["attributes"]
def acc(k):   # vista que escribe en b
    a = j["accessors"][k]; v = j["bufferViews"][a["bufferView"]]; t = T_[a["componentType"]]; c = N_[a["type"]]; w = v.get("byteStride", 0) or np.dtype(t).itemsize * c
    return np.ndarray((a["count"], c), t, b, o + v.get("byteOffset", 0) + a.get("byteOffset", 0), (w, np.dtype(t).itemsize))
aP = j["accessors"][A["POSITION"]]; lo, hi = np.array(aP["min"]), np.array(aP["max"]); Q = acc(A["POSITION"]); G = lo + Q / 65535 * (hi - lo); P = np.c_[G[:, 0], -G[:, 2], G[:, 1]]   # Blender: x derecha, y frente, z arriba
T = acc(p["indices"]).reshape(-1, 3).astype(int); H = [j["nodes"][i]["name"] for i in j["skins"][0]["joints"]]; J, W = acc(A["JOINTS_0"]), acc(A["WEIGHTS_0"]); NN = acc(A["NORMAL"])

# piezas sueltas: el chaleco es la que cruza el torso; las mangas, las dos que van del hombro al antebrazo
_, ig = np.unique(np.round(P, 5), axis=0, return_inverse=True); ig = ig.ravel(); r = np.arange(ig.max() + 1); t = ig[T]
while True:
    v = r.copy(); m = r[t].min(1)
    for c in range(3): np.minimum.at(r, t[:, c], m)
    r = r[r]
    if (v == r).all(): break
raiz = r[ig]; caja = {k: (P[raiz == k].min(0), P[raiz == k].max(0), (raiz == k).sum()) for k in np.unique(raiz[T])}
busca = lambda f: max((k for k, (a, z, _) in caja.items() if f(a, z)), key=lambda k: caja[k][2])
chal = raiz == busca(lambda a, z: a[0] < -0.15 and z[0] > 0.15 and a[2] > 0.8 and 1.28 < z[2] < 1.4)
mang = {s: raiz == busca(lambda a, z: a[0] * s > (-0.26 if s < 0 else 0.1) * s - 0.03 and (a[0] > 0.1 if s > 0 else z[0] < -0.1) and a[2] < 0.76 and 1.2 < z[2] < 1.3) for s in (1, -1)}

def forma(q):   # distancia aproximada a la superficie del hombro: deltoides, brazo y su raíz dentro del chaleco, fundidos
    def eli(c, e): d = (q - c) / e; k = np.linalg.norm(d, axis=1); return (k - 1) * min(e)
    def cap(a, z, ra, rz): a, z = np.array(a), np.array(z); d = z - a; u = np.clip(((q - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(q - a - u[:, None] * d, axis=1) - (ra + (rz - ra) * u)
    k = 0.012; D = np.stack([eli((0.187, -0.007, 1.168), (0.044, 0.050, 0.056)), cap((0.196, -0.005, 1.165), (0.198, -0.006, 1.06), 0.039, 0.0345), cap((0.1, -0.012, 1.2), (0.165, -0.008, 1.178), 0.040, 0.042)]); return -k * np.log(np.exp(-D / k).sum(0)) + 0.002
for s, m in mang.items():
    i = np.nonzero(m & (P[:, 2] > 1.07))[0]; q = P[i] * (s, 1, 1); c = np.c_[np.full(len(i), 0.188), np.full(len(i), -0.006), np.minimum(q[:, 2], 1.165)]; d = q - c; d /= np.linalg.norm(d, axis=1)[:, None]
    a, z = np.zeros(len(i)), np.full(len(i), 0.16)
    for _ in range(26): h = (a + z) / 2; f = forma(c + d * h[:, None]) < 0; a, z = np.where(f, h, a), np.where(f, z, h)
    k = ss(1.075, 1.135, q[:, 2])[:, None]; P[i] = (q * (1 - k) + (c + d * a[:, None]) * k) * (s, 1, 1)

def pesa(i, nuevo):   # nuevo: {hueso: peso} por vértice
    tot = sum(nuevo.values()); K = list(nuevo); V = np.stack([nuevo[k] / tot for k in K], 1); orden = np.argsort(-V, 1)[:, :4]; w = np.take_along_axis(V, orden, 1); w = np.pad(w, ((0, 0), (0, 4 - w.shape[1]))); orden = np.pad(orden, ((0, 0), (0, 4 - orden.shape[1])))
    e = np.round(w / w.sum(1)[:, None] * 255).astype(int); e[:, 0] += 255 - e.sum(1); W[i] = e; J[i] = np.where(e > 0, np.array([H.index(k) for k in K])[orden], 0)
def pesos(i): return {h: ((J[i] == k) * W[i]).sum(1) / 255.0 for k, h in enumerate(H) if ((J[i] == k) * W[i]).any()}
campo = lambda x: ss(0.118, 0.208, np.abs(x))   # cuánto del hombro es del brazo, según qué tan afuera está: el mismo número para la tela y la manga
for s, m in mang.items():
    i = np.nonzero(m & (P[:, 2] > 1.08))[0]; w = pesos(i); sh = "sh" + "LR"[s > 0]; alto = ss(1.10, 1.185, P[i, 2]); f = 1 + (campo(P[i, 0]) - 1) * alto; tot = w.pop(sh, 0) + w.pop("chest", 0); w[sh] = tot * f; w["chest"] = tot * (1 - f); pesa(i, w)
for s in (1, -1):
    i = np.nonzero(chal & (P[:, 0] * s > 0.118) & (P[:, 2] > 1.10))[0]; w = pesos(i); f = campo(P[i, 0]) * ss(1.10, 1.185, P[i, 2]); w = {k: v * (1 - f) for k, v in w.items()}; w["sh" + "LR"[s > 0]] = w.get("sh" + "LR"[s > 0], 0) + f; pesa(i, w)

# normales de la manga movida, suaves también en las costuras de la textura
G2 = np.c_[P[:, 0], P[:, 2], -P[:, 1]]; fn = np.cross(G2[T[:, 1]] - G2[T[:, 0]], G2[T[:, 2]] - G2[T[:, 0]]); S = np.zeros((ig.max() + 1, 3))
for c in range(3): np.add.at(S, ig[T[:, c]], fn)
i = np.nonzero((mang[1] | mang[-1]) & (P[:, 2] > 1.09))[0]; v = S[ig[i]]; NN[i, :3] = np.round(v / np.maximum(np.linalg.norm(v, axis=1), 1e-9)[:, None] * 127)
Q[:] = np.round(np.clip((G2 - lo) / (hi - lo), 0, 1) * 65535)
j["meshes"][0].setdefault("extras", {})["hombro"] = 1; js = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode(); js += b" " * (-len(js) % 4); cuerpo = bytes(b[20 + n:])
open(SAL, "wb").write(struct.pack("<III", 0x46546C67, 2, 20 + len(js) + len(cuerpo)) + struct.pack("<II", len(js), 0x4E4F534A) + js + cuerpo); print("hombro nuevo en", SAL)
