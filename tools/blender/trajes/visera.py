# Metrorunners · tools/blender/trajes/visera.py — VETERINARIO: la visera del gorro. vet.py la hace como un disco que se mete en la gorra, y a los costados se separaba y quedaba en el aire.
# Aquí esos mismos puntos se acomodan como una media luna cuyo borde de atrás sigue la curva de la gorra, 4 mm por dentro. Cambia el .glb ya horneado: primero parte sus triángulos,
# y la textura se lee solo de la zona que se veía (lo que iba dentro de la gorra trae la sombra horneada). Se puede repetir sin problema: avisa si ya está.
# Uso, después de hacer.py: python tools/blender/trajes/visera.py modelos/trajes/t_veterinario_1.glb ...   y luego redondea.py y npm run trajes t_veterinario
import json, struct, sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cuerpo as C
from cubrenuca import sueltas
from redondea import en_caja, parte

LO, HI = np.array([-0.085, 0.014, 1.513]), np.array([0.085, 0.178, 1.545])   # la caja del disco de vet.py (gorro, vis)
CY, RX, RY = -0.010, 0.0985, 0.1075   # la gorra a esa altura
ANCHO, LARGO, DENTRO = 0.088, 0.076, 0.004   # medio ancho, cuánto sale al frente, cuánto se mete en la gorra (m)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

for ruta in sys.argv[1:]:
    esta = lambda P, r: en_caja(P, r, [(LO, HI)]); G = C.lee(ruta)
    if not esta(G["P"], sueltas(G["P"], G["T"])[0]): print(ruta, "ya estaba"); continue
    for _ in range(2): parte(ruta, esta, 0, False)
    b = bytearray(open(ruta, "rb").read()); G = C.lee(ruta); P = G["P"].astype(float); r, ig = sueltas(P, G["T"]); k = esta(P, r)[0]
    S = np.where(r == k)[0]; p = P[S]; v = (p[:, 1] - 0.096) / 0.082; t = ss(-0.2, 1.0, v); u = p[:, 0] / (0.086 * (1 - 0.12 * t)); u = np.clip(u, -1, 1)
    h = np.clip((p[:, 2] - 1.541 + 0.020 * u ** 2 + 0.016 * t) / 0.008, -0.5, 0.5)   # se deshace la forma de vet.py: lugar en el disco (u, v) y en el grueso (h)
    s = np.sqrt(np.maximum(1 - u ** 2, 1e-4)); w = np.clip((v / s + 1) / 2, 0, 1); x = u * ANCHO
    atras = CY + RY * np.sqrt(1 - (x / RX) ** 2) - DENTRO; largo = (LARGO + DENTRO) * (1 - np.abs(u) ** 2.6) ** 0.75
    Q = P.copy(); Q[S] = np.c_[x, atras + largo * w, 1.5375 + h * 0.007 - 0.009 * u ** 2 - 0.013 * w ** 1.4 * (1 - u ** 2) - 0.008 * u ** 2 * w]
    T = G["T"][r[G["T"][:, 0]] == k]; f = np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]]); fu = f / np.maximum(np.linalg.norm(f, axis=1), 1e-12)[:, None]; n = np.zeros_like(Q); N0 = G["N"].astype(float)
    for i in S:   # normal: la de las caras de ese lado, para que el canto siga marcado
        m = (ig[T] == ig[i]).any(1); g = f[m][(fu[m] @ N0[i]) > 0.3]; n[i] = g.sum(0) if len(g) else f[m].sum(0)
    n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
    l = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + l]); o = 28 + l; at = j["meshes"][0]["primitives"][0]["attributes"]
    def sitio(q): a = j["accessors"][at[q]]; vv = j["bufferViews"][a["bufferView"]]; return a, o + vv.get("byteOffset", 0) + a.get("byteOffset", 0)
    # textura: cada cara plana (arriba, abajo) es una isla; se busca la cuenta que lleva del lugar en el disco a su textura y se pide un lugar que estaba a la vista
    isla = np.arange(len(P)); uv = G["uv"].astype(float); at_uv, su = sitio("TEXCOORD_0"); tu = {5123: np.uint16, 5121: np.uint8}[at_uv["componentType"]]
    while True:
        antes = isla.copy(); m = isla[T].min(1)
        for c in range(3): np.minimum.at(isla, T[:, c], m)
        if (isla == antes).all(): break
    crudo = np.frombuffer(bytes(b[su:su + at_uv["count"] * 2 * tu().nbytes]), tu).reshape(-1, 2).copy()
    for q in set(isla[S]):
        e = isla[S] == q; X = np.c_[p[e, :2], np.ones(e.sum())]
        if e.sum() < 30 or np.ptp(p[e, 1]) < 0.1: continue
        M, *_ = np.linalg.lstsq(X, crudo[S[e]].astype(float), rcond=None); error = np.abs(X @ M - crudo[S[e]]).max() / 65535 * 1024; print("  isla", int(e.sum()), "error %.1f px" % error)
        if error > 6: continue
        xs = u[e] * 0.066; y0 = CY + RY * np.sqrt(1 - (xs / RX) ** 2) + 0.007; y1 = 0.096 + 0.078 * np.sqrt(1 - (xs / 0.078) ** 2); crudo[S[e]] = np.round(np.c_[xs, y0 + (y1 - y0) * w[e], np.ones(e.sum())] @ M)
    b[su:su + crudo.nbytes] = crudo.tobytes()
    a, sp = sitio("POSITION"); _, sn = sitio("NORMAL"); lo, hi = np.array(a["min"]), np.array(a["max"]); g = np.clip(np.round((np.c_[Q[:, 0], Q[:, 2], -Q[:, 1]] - lo) / (hi - lo) * 65535), 0, 65535).astype("<u2")
    for i in S: b[sp + i * 6:sp + i * 6 + 6] = g[i].tobytes(); b[sn + i * 3:sn + i * 3 + 3] = np.clip(np.round(np.array([n[i, 0], n[i, 2], -n[i, 1]]) * 127), -127, 127).astype(np.int8).tobytes()
    open(ruta, "wb").write(b); print(ruta, len(S), "puntos", Q[S].min(0).round(3), Q[S].max(0).round(3))
