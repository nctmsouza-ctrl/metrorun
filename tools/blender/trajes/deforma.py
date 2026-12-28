"""Abre un cuerpo ya horneado (modelos/p_X.glb), deja correr sus puntos y repartir sus huesos, y lo guarda sin tocar triángulos ni texturas. Lo usan hombro_atleta.py y torso_atleta.py.
Coordenadas de Blender: x derecha, y frente, z arriba."""
import json, os, struct, sys
import numpy as np
T_ = {5120: np.int8, 5121: np.uint8, 5123: np.uint16, 5125: np.uint32}; N_ = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


class Cuerpo:
    """P: puntos · T: triángulos · H: huesos · ig: punto único de cada vértice · raiz: a qué pieza suelta pertenece"""
    def __init__(s, voc, marca):
        base = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "modelos", "p_%s.glb" % voc)
        ent, s.sal = sys.argv[1:3] if len(sys.argv) > 2 else (base, base); s.marca = marca
        s.b = bytearray(open(ent, "rb").read()); s.n = struct.unpack("<I", s.b[12:16])[0]; s.j = json.loads(bytes(s.b[20:20 + s.n])); s.o = 28 + s.n
        if s.j["meshes"][0].get("extras", {}).get(marca): sys.exit("este modelo ya tiene hecho: " + marca)
        p = s.j["meshes"][0]["primitives"][0]; A = p["attributes"]; a = s.j["accessors"][A["POSITION"]]; s.lo, s.hi = np.array(a["min"]), np.array(a["max"])
        s.Q = s.vista(A["POSITION"]); G = s.lo + s.Q / 65535 * (s.hi - s.lo); s.P = np.c_[G[:, 0], -G[:, 2], G[:, 1]]
        s.T = s.vista(p["indices"]).reshape(-1, 3).astype(int); s.H = [s.j["nodes"][i]["name"] for i in s.j["skins"][0]["joints"]]; s.J, s.W, s.NN = s.vista(A["JOINTS_0"]), s.vista(A["WEIGHTS_0"]), s.vista(A["NORMAL"])
        _, ig = np.unique(np.round(s.P, 5), axis=0, return_inverse=True); s.ig = ig.ravel(); r = np.arange(s.ig.max() + 1); t = s.ig[s.T]
        while True:
            v = r.copy(); m = r[t].min(1)
            for c in range(3): np.minimum.at(r, t[:, c], m)
            r = r[r]
            if (v == r).all(): break
        s.raiz = r[s.ig]; s.caja = {k: (s.P[s.raiz == k].min(0), s.P[s.raiz == k].max(0), (s.raiz == k).sum()) for k in np.unique(s.raiz[s.T])}

    def vista(s, k):   # escribe directo en el archivo
        a = s.j["accessors"][k]; v = s.j["bufferViews"][a["bufferView"]]; t = T_[a["componentType"]]; c = N_[a["type"]]; w = v.get("byteStride", 0) or np.dtype(t).itemsize * c
        return np.ndarray((a["count"], c), t, s.b, s.o + v.get("byteOffset", 0) + a.get("byteOffset", 0), (w, np.dtype(t).itemsize))

    def pieza(s, f):   # la pieza suelta más grande que cumple f(mínimo, máximo)
        return s.raiz == max((k for k, (a, z, _) in s.caja.items() if f(a, z)), key=lambda k: s.caja[k][2])

    def esconde_restos(s):   # atleta: parches del modelo base que quedaron flotando junto al antebrazo al afinarlo; se juntan en un punto dentro del brazo
        for k, (a, z, n) in s.caja.items():
            m = (a + z) / 2
            if n < 30 and 0.155 < abs(m[0]) < 0.171 and 0.79 < m[2] < 0.96: s.P[s.raiz == k] = (np.sign(m[0]) * 0.205, -0.004, m[2]); print("escondido", k, n)

    def de(s, *huesos): return sum(((s.J == s.H.index(h)) * s.W).sum(1) for h in huesos) / 255.0

    def pesos(s, i): return {h: ((s.J[i] == k) * s.W[i]).sum(1) / 255.0 for k, h in enumerate(s.H) if ((s.J[i] == k) * s.W[i]).any()}

    def pesa(s, i, nuevo):   # nuevo: {hueso: peso} por vértice
        tot = sum(nuevo.values()); K = list(nuevo); V = np.stack([nuevo[k] / tot for k in K], 1); orden = np.argsort(-V, 1)[:, :4]; w = np.take_along_axis(V, orden, 1); w = np.pad(w, ((0, 0), (0, 4 - w.shape[1]))); orden = np.pad(orden, ((0, 0), (0, 4 - orden.shape[1])))
        e = np.round(w / w.sum(1)[:, None] * 255).astype(int); e[:, 0] += 255 - e.sum(1); s.W[i] = e; s.J[i] = np.where(e > 0, np.array([s.H.index(k) for k in K])[orden], 0)

    def _suma(s, P):
        G = np.c_[P[:, 0], P[:, 2], -P[:, 1]]; fn = np.cross(G[s.T[:, 1]] - G[s.T[:, 0]], G[s.T[:, 2]] - G[s.T[:, 0]]); S = np.zeros((s.ig.max() + 1, 3))
        for c in range(3): np.add.at(S, s.ig[s.T[:, c]], fn)
        return S[s.ig] / np.maximum(np.linalg.norm(S[s.ig], axis=1), 1e-9)[:, None]

    def alisa(s, m): i = np.nonzero(m)[0]; s.NN[i, :3] = np.round(s._suma(s.P)[i] * 127)   # normales nuevas, suaves también en las costuras de la textura

    def gira(s, m, antes):   # lo que se corrió poco conserva los cantos de su dibujo: solo se le suma lo que giró la superficie
        i = np.nonzero(m)[0]; v = s.NN[i, :3] / 127.0 + s._suma(s.P)[i] - s._suma(antes)[i]; s.NN[i, :3] = np.round(v / np.maximum(np.linalg.norm(v, axis=1), 1e-9)[:, None] * 127)

    def agrega(s, P, N, uv, T, pesos):   # malla nueva al final del mismo cuerpo: P puntos, N normales, uv en la textura que ya hay, T triángulos, pesos {hueso: por punto}. Color de carga: gris de tela
        n0 = len(s.P); n = len(P); s.guarda(callado=True); A = s.j["meshes"][0]["primitives"][0]["attributes"]; K = list(pesos); W = np.stack([pesos[k] for k in K] + [np.zeros(n)] * (4 - len(K)), 1); W = np.round(W / W.sum(1)[:, None] * 255).astype(int); W[:, 0] += 255 - W.sum(1)
        J = np.where(W > 0, np.array([s.H.index(k) for k in K] + [0] * (4 - len(K))), 0); G = np.c_[P[:, 0], P[:, 2], -P[:, 1]]; Gn = np.c_[N[:, 0], N[:, 2], -N[:, 1]]
        nuevo = {"POSITION": np.round((G - s.lo) / (s.hi - s.lo) * 65535), "NORMAL": np.round(Gn * 127), "COLOR_0": np.full((n, 4), (90, 90, 90, 255)), "JOINTS_0": J, "WEIGHTS_0": W, "TEXCOORD_0": np.round(uv * 65535)}
        k = s.j["meshes"][0]["primitives"][0]["indices"]; ex = s.j["meshes"][0]["extras"]; ix = np.array(s.vista(k)); q = ex.get("cristal", len(ix)); nt = np.asarray(T).reshape(-1, 1) + n0; todo = {v: np.r_[np.array(s.vista(v)), nuevo[a]] for a, v in A.items()}
        todo[k] = np.r_[ix[:q], nt, ix[q:]]; c = bytes(s.b[s.o:]); c += b"\0" * (-len(c) % 4)   # el vidrio va siempre al final
        if "cristal" in ex: ex["cristal"] = q + len(nt)
        for v, d in todo.items():   # lo nuevo va al final y el trozo viejo se saca después
            a = s.j["accessors"][v]; e = d.astype(T_[a["componentType"]]).tobytes(); s.j["bufferViews"].append({"buffer": 0, "byteOffset": len(c), "byteLength": len(e)}); a.update(bufferView=len(s.j["bufferViews"]) - 1, count=len(d)); a.pop("byteOffset", None); c += e + b"\0" * (-len(e) % 4)
        usa = sorted({a["bufferView"] for a in s.j["accessors"]} | {i["bufferView"] for i in s.j.get("images", [])}); fin = b""; vs = []
        for q in usa: v = dict(s.j["bufferViews"][q]); o = v.get("byteOffset", 0); v["byteOffset"] = len(fin); fin += c[o:o + v["byteLength"]]; fin += b"\0" * (-len(fin) % 4); vs.append(v)
        for a in s.j["accessors"] + s.j.get("images", []): a["bufferView"] = usa.index(a["bufferView"])
        s.j["bufferViews"] = vs; s.j["buffers"][0]["byteLength"] = len(fin); s.escribe(struct.pack("<II", len(fin), 0x004E4942) + fin)

    def guarda(s, callado=False):
        G = np.c_[s.P[:, 0], s.P[:, 2], -s.P[:, 1]]; s.Q[:] = np.round(np.clip((G - s.lo) / (s.hi - s.lo), 0, 1) * 65535); s.j["meshes"][0].setdefault("extras", {})[s.marca] = 1
        if not callado: s.escribe(bytes(s.b[20 + s.n:]))

    def escribe(s, c):
        js = json.dumps(s.j, separators=(",", ":"), ensure_ascii=False).encode(); js += b" " * (-len(js) % 4)
        open(s.sal, "wb").write(struct.pack("<III", 0x46546C67, 2, 20 + len(js) + len(c)) + struct.pack("<II", len(js), 0x4E4F534A) + js + c); print(s.marca, "nuevo en", s.sal)
