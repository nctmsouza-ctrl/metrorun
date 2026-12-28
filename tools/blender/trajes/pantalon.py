"""Pantalón y calcetas de la atleta. El jean del modelo base no tenía un solo pliegue y las calcetas eran un tubo de color. Aquí el jean se arruga donde la pierna se dobla (corva, ingle, bajo el glúteo, sobre la calceta),
se gasta en el muslo y la rodilla, y la calceta lleva canaletas de punto. color() pinta lo mismo en los cuatro trajes (la llama cuerpo.pinta).
Una vez por cuerpo recién horneado, después de manga.py. Uso: python3 tools/blender/trajes/pantalon.py   (luego npm run modelos p_atleta, hacer.py -- color atleta, piel_limpia.py atleta, npm run trajes c_atleta)"""
import json, os, struct, sys
import numpy as np
from manga import _bytes, _ruido, gau, ss
CORVA = 0.445   # altura de la articulación de la rodilla
CALCETA = 0.405   # donde termina la calceta


def pieza(G, R):
    """los texeles del pantalón: la pieza suelta que va del tobillo a la cintura"""
    import cuerpo as C
    from cubrenuca import sueltas
    P, T = G["P"].astype(float), G["T"]; r, _ = sueltas(P, T); k = max((k for k in np.unique(r) if P[r == k, 2].min() < 0.15 and 0.9 < P[r == k, 2].max() < 0.96), key=lambda k: (r == k).sum()); return C.raster(dict(G, T=T[r[T[:, 0]] == k]), R)[1]


def zona(H, S, V, Z, pierna):
    """(jean, calceta): los texeles de cada uno"""
    roja = (H > 8) & (H < 40) & (S > 0.45); return pierna & (Z > CALCETA - 0.01) & (Z < 0.884) & (V < 0.42) & (S < 0.45), pierna & (Z > 0.2) & (Z < CALCETA + 0.012) & roja


def forma(X, Y, Z):
    """en cada punto de la pierna: altura del pliegue del jean (m), cuánto pliegue cabe, y altura de la canaleta de la calceta"""
    s = np.where(X >= 0, 1.0, -1.0); x = X * s - np.interp(Z, (0.18, 0.46, 0.62, 0.74), (0.080, 0.081, 0.085, 0.087)); y = Y - np.interp(Z, (0.18, 0.34, 0.46, 0.62, 0.74, 0.86), (-0.003, -0.016, 0.010, 0.007, -0.006, -0.010))
    al = np.arctan2(y, x); t = np.degrees(al) % 360; dt = lambda c: np.abs((t - c + 180) % 360 - 180)   # 0 afuera, 90 adelante, 180 adentro, 270 atrás
    n = lambda fz, ft, k: _ruido(Z * fz + 7, (np.cos(al) + 2) * ft + s * 3, k) + _ruido(Z * fz + 31, (np.sin(al) + 2) * ft + s * 5, k + 1) - 1
    lomo = lambda f: 1 - np.abs(np.sin(np.pi * f)) ** 1.25
    G = ((0.0052 * gau(Z - CORVA - 0.012, 0.045) * (0.12 + 0.88 * ss(110, 35, dt(270))), (Z - 0.010 * np.cos(al + 1.57) + 0.009 * n(24, 1.6, 41)) / 0.027),      # corva
         (0.0034 * ss(CALCETA - 0.01, CALCETA + 0.01, Z) * ss(0.475, 0.43, Z), (Z + 0.010 * np.sin(al + s) + 0.008 * n(26, 1.8, 43)) / 0.023),                     # la tela que se junta sobre la calceta
         (0.0042 * gau(Z - 0.775, 0.050) * ss(95, 40, dt(120)), (Z - 0.55 * (x + 0.05) + 0.008 * n(20, 1.4, 47)) / 0.032),                                         # ingle: suben hacia la cadera
         (0.0042 * gau(Z - 0.705, 0.030) * ss(85, 35, dt(255)), (Z + 0.22 * (x + 0.02) + 0.007 * n(20, 1.4, 53)) / 0.030),                                         # bajo el glúteo
         (0.0024 * ss(0.50, 0.55, Z) * ss(0.74, 0.66, Z) * ss(0.1, 0.65, n(9, 1.2, 59) + 0.55), (Z + 0.045 * np.sin(al + 0.8 * s) + 0.014 * n(12, 1.4, 61)) / 0.055),   # muslo: pocos y largos
         (0.0022 * gau(Z - 0.515, 0.030) * ss(100, 50, dt(90)), (Z + 0.030 * np.cos(al - 1.57) + 0.008 * n(18, 1.5, 67)) / 0.034))                                  # sobre la rodilla
    p = sum(a * lomo(q) for a, q in G); env = sum(a for a, _ in G)
    return p, env, 0.0011 * (0.5 + 0.5 * np.cos(al * 28)) * ss(CALCETA - 0.012, CALCETA - 0.020, Z), t


def color(out, jean, calceta, X, Y, Z):
    """out: color lineal del cuerpo (lo cambia); las zonas ya vienen con el borde suave"""
    p, env, can, t = forma(X, Y, Z); f = lambda k: k[..., None]; hondo = 1 - np.clip(p / np.maximum(env, 1e-5), 0, 1); act = np.clip(env / 0.0030, 0, 1)
    dt = lambda c: np.abs((t - c + 180) % 360 - 180); gasto = ss(80, 20, dt(80)) * (0.55 * gau(Z - 0.62, 0.10) + 0.6 * gau(Z - 0.475, 0.035)) + 0.45 * ss(70, 25, dt(275)) * gau(Z - 0.80, 0.04)
    L = out * f((1 - 0.42 * hondo ** 2 * act + 0.40 * (1 - hondo) ** 2 * act) * (1 + 0.40 * gasto)); out += (L - out) * f(jean)
    L = out * f(0.62 + 0.50 * can / 0.0011); out += (L - out) * f(calceta * (Z < CALCETA - 0.014))


def hornea(ent, sal):
    import cuerpo as C
    b = open(ent, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); bin_ = b[28 + n:]
    if j["meshes"][0].get("extras", {}).get("pantalon"): sys.exit("este modelo ya tiene hecho: pantalon")
    G = C.lee(ent); tex = C.imagen(G, 0); R = tex.shape[0]; A, ok = C.raster(G, R); P = A[..., :3].astype(np.float64); F = tex * A[..., 3:] ** (1 / 2.2); cob = np.maximum(C._caja(ok.astype(np.float32), 3), 1e-3)
    H, S, V = C._hsv(np.clip(C._caja(F * ok[..., None], 3) / cob[..., None], 0, 1)); jean, cal = (z & ok for z in zona(H, S, V, P[..., 2], pieza(G, R))); z = jean | cal
    def corre(e):   # hacia dónde avanza la superficie por texel, usando solo vecinos de la misma isla
        a, c = np.roll(P, -1, e), np.roll(P, 1, e); oa, oc = np.roll(ok, -1, e) & (np.linalg.norm(a - P, axis=-1) < 0.012), np.roll(ok, 1, e) & (np.linalg.norm(c - P, axis=-1) < 0.012); d = np.where(oa[..., None], a - P, 0) + np.where(oc[..., None], P - c, 0)
        return d / np.maximum(np.linalg.norm(d, axis=-1), 1e-9)[..., None]
    U, W = corre(1), corre(0); e = 0.0010; q = np.nonzero(z); esj = jean[q]
    def hh(Q): p, _, c, _ = forma(Q[..., 0], Q[..., 1], Q[..., 2]); return np.where(esj, p, c)
    f = lambda D: (hh(P[q] + D[q] * e) - hh(P[q] - D[q] * e)) / (2 * e); gu, gv = f(U), f(W)
    rel = C.imagen(G, 1); v = rel[q] * 2 - 1; nn = np.stack([v[:, 0] / np.maximum(v[:, 2], 0.3) - gu, v[:, 1] / np.maximum(v[:, 2], 0.3) + gv, np.ones_like(gu)], -1); nn /= np.linalg.norm(nn, axis=-1)[:, None]   # se suma al relieve que ya había: costuras y bolsillos
    rel[q] = nn * 0.5 + 0.5; im = j["images"][1]; dato = _bytes(rel, "WEBP" if "webp" in im["mimeType"] else "JPEG", quality=92, **({} if "webp" in im["mimeType"] else {"subsampling": 0})); o = b""
    for i, v in enumerate(j["bufferViews"]):
        d = dato if i == im["bufferView"] else bin_[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]; v["byteOffset"], v["byteLength"] = len(o), len(d); o += d + b"\0" * (-len(d) % 4)
    j["buffers"][0]["byteLength"] = len(o); j["meshes"][0].setdefault("extras", {})["pantalon"] = 1; js = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode(); js += b" " * (-len(js) % 4)
    open(sal, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(o)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(o), 0x004E4942) + o); print("pantalon: %d texeles de jean, %d de calceta · %d KB antes, %d ahora" % (jean.sum(), cal.sum(), len(b) // 1024, os.path.getsize(sal) // 1024))


if __name__ == "__main__":
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); base = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "modelos", "p_atleta.glb"); hornea(*(sys.argv[1:3] if len(sys.argv) > 2 else (base, base)))
