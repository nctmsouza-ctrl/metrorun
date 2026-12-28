"""Manga de la atleta. En el modelo base sus brazos eran piel desnuda y los trajes solo la pintaban de negro: quedaba con el brillo y el relieve de la piel, sin un solo pliegue. Parecía goma.
Aquí es una malla deportiva: conserva el brillo suave, que es lo que da volumen al brazo, y gana pliegues (sobre todo en la sangría), dos costuras planas a lo largo y una codera acolchada. Se probó con trama de tela (aspereza sobre 0,84) y gris, y mate (0,74): a ciegas gustaron menos que la de antes. color() pinta lo mismo en los cuatro trajes (la llama cuerpo.pinta).
Una vez por cuerpo recién horneado, después de raiz_atleta.py. Uso: python3 tools/blender/trajes/manga.py   (luego npm run modelos p_atleta, hacer.py -- color atleta, tapado)"""
import io, json, os, struct, sys
import numpy as np
AX, AY, CODO = 0.204, -0.002, 0.956
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
gau = lambda x, s: np.exp(-(x / s) ** 2)


def zona(H, S, V, X, Z):
    """los texeles que eran piel del brazo (como recetas() en cuerpo.py, y además la raíz de la manga)"""
    return (H > 10) & (H < 40) & (S > 0.3) & (S < 0.75) & (V > 0.35) & (np.abs(X) > np.where(Z < 1.26, 0.085, 0.13)) & (Z > 0.8) & (Z < 1.4)


def _ruido(a, b, sem):
    """ruido suave de dos medidas"""
    g = np.random.default_rng(sem).random((64, 64)); i, j = np.floor(a).astype(int), np.floor(b).astype(int); u, v = a - i, b - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); q = lambda x, y: g[x % 64, y % 64]
    return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v


def forma(X, Y, Z):
    """en cada punto del brazo: altura de los pliegues (m), costura (0 a 1), hilo, codera, panel y cuánto pliegue cabe"""
    s = np.sign(X); x, y = X * s - AX, Y - AY; t = np.degrees(np.arctan2(y, x)) % 360; dt = lambda c: np.abs((t - c + 180) % 360 - 180); arco = lambda c: np.radians(dt(c)) * 0.043   # t: 0 afuera, 90 adelante, 180 adentro, 270 atrás
    n = lambda fz, ft, k: _ruido(Z * fz + 7, (np.cos(np.radians(t)) + 2) * ft + s * 3, k) + _ruido(Z * fz + 31, (np.sin(np.radians(t)) + 2) * ft + s * 5, k + 1) - 1   # continuo al dar la vuelta
    lomo = lambda f: 1 - np.abs(np.sin(np.pi * f)) ** 1.25   # lomos angostos con valles anchos: así se arruga una malla
    al = np.radians(t)
    G = ((0.0044 * gau(Z - CODO, 0.042) * (0.15 + 0.85 * ss(95, 30, dt(100))), (Z + 0.007 * np.cos(al - 1.7) + 0.006 * n(30, 1.6, 3)) / 0.021),            # sangría
         (0.0020 * ss(1.09, 1.15, Z) * ss(1.30, 1.24, Z) * ss(0.1, 0.6, n(16, 1.3, 11) + 0.6), (Z + 0.020 * np.sin(al + 0.4) + 0.010 * n(18, 1.4, 5)) / 0.036),       # hombro
         (0.0014 * ss(0.99, 1.02, Z) * ss(1.12, 1.07, Z) * ss(0.2, 0.7, n(14, 1.2, 23) + 0.55), (Z + 0.024 * np.sin(al + 1.2) + 0.008 * n(20, 1.4, 9)) / 0.036),      # bíceps
         (0.0015 * ss(0.935, 0.90, Z) * ss(0.1, 0.6, n(20, 1.2, 17) + 0.6), (Z - 0.012 * np.sin(al - 0.6) + 0.008 * n(24, 1.4, 7)) / 0.026))                          # antebrazo
    p = sum(a * lomo(q) for a, q in G); env = sum(a for a, _ in G)
    d = np.minimum(arco(48), arco(312)); cos = gau(d, 0.0016); hilo = gau(d - 0.0042, 0.0010)
    r = np.hypot(arco(270) / 0.030, (Z - CODO) / 0.052); cod = ss(1.0, 0.86, r); canto = gau(r - 0.93, 0.05); reng = cod * (0.5 + 0.5 * np.cos(np.clip(Z - CODO, -0.05, 0.05) * 2 * np.pi / 0.0145)) * ss(0.92, 0.75, r)
    h = p * (1 - cod) * (1 - 0.6 * cos) - 0.0009 * cos + 0.0003 * hilo + 0.0012 * cod + 0.0011 * reng - 0.0006 * canto
    return h, cos, hilo, cod, reng, canto, ss(50, 46, dt(0)) * (1 - cod), p, env


def color(out, z, X, Y, Z, nivel):
    """out: color lineal del cuerpo (lo cambia); z: zona ya con el borde suave"""
    h, cos, hilo, cod, reng, canto, panel, p, env = forma(X, Y, Z); L = out.copy(); f = lambda k: k[..., None]
    lin = lambda c: np.array([int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32) ** 2.2
    L *= f(1 - 0.30 * cod)
    hondo = 1 - np.clip(p / np.maximum(env, 1e-5), 0, 1); act = np.clip(env / 0.0030, 0, 1); L = L * f(1 - 0.30 * hondo ** 2 * act + 0.22 * (1 - hondo) * act) * f(1 - 0.55 * cos) * f(1 + 0.35 * reng) * f(1 - 0.45 * canto)
    L += (lin("#4a4d53" if nivel < 4 else "#5d6168") - L) * f(np.clip(hilo, 0, 1) * 0.8); out += (L - out) * f(z)


def _bytes(a, fmt, **k):
    from PIL import Image
    b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(b, fmt, **k); return b.getvalue()


def hornea(ent, sal):
    import bpy, cuerpo as C   # noqa: F401
    from PIL import Image
    b = open(ent, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); bin_ = b[28 + n:]
    if j["meshes"][0].get("extras", {}).get("manga"): sys.exit("este modelo ya tiene hecho: manga")
    G = C.lee(ent); tex = C.imagen(G, 0); R = tex.shape[0]; A, ok = C.raster(G, R); P = A[..., :3].astype(np.float64); F = tex * A[..., 3:] ** (1 / 2.2); cob = np.maximum(C._caja(ok.astype(np.float32), 3), 1e-3)
    H, S, V = C._hsv(np.clip(C._caja(F * ok[..., None], 3) / cob[..., None], 0, 1)); z = zona(H, S, V, P[..., 0], P[..., 2]) & ok
    def corre(e):   # hacia dónde avanza la superficie por texel, usando solo vecinos de la misma isla
        a, c = np.roll(P, -1, e), np.roll(P, 1, e); oa, oc = np.roll(ok, -1, e) & (np.linalg.norm(a - P, axis=-1) < 0.012), np.roll(ok, 1, e) & (np.linalg.norm(c - P, axis=-1) < 0.012); d = np.where(oa[..., None], a - P, 0) + np.where(oc[..., None], P - c, 0)
        return d / np.maximum(np.linalg.norm(d, axis=-1), 1e-9)[..., None]
    U, W = corre(1), corre(0); e = 0.0007; hh = lambda Q: forma(Q[..., 0], Q[..., 1], Q[..., 2])[0]
    q = np.nonzero(z); f = lambda D: (hh(P[q] + D[q] * e) - hh(P[q] - D[q] * e)) / (2 * e); gu, gv = f(U), f(W)
    nn = np.stack([-gu, gv, np.ones_like(gu)], -1); nn /= np.linalg.norm(nn, axis=-1)[:, None]   # el verde del relieve apunta hacia arriba de la imagen
    rel = C.imagen(G, 1); rel[q] = nn * 0.5 + 0.5; mat = C.imagen(G, 2); k = R // mat.shape[0]; zz = C._caja(z.astype(np.float32), k)[::k, ::k] > 0.4; mat[zz] = (0, 0.60, 0)
    nuevo = {1: ("image/jpeg", _bytes(rel, "JPEG", quality=92, subsampling=0)), 2: ("image/jpeg", _bytes(mat, "JPEG", quality=92, subsampling=0))}; vs = {j["images"][i]["bufferView"]: d for i, d in nuevo.items()}
    o = b""
    for i, v in enumerate(j["bufferViews"]):
        d = vs[i][1] if i in vs else bin_[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]; v["byteOffset"], v["byteLength"] = len(o), len(d); o += d + b"\0" * (-len(d) % 4)
    j["buffers"][0]["byteLength"] = len(o); j["meshes"][0].setdefault("extras", {})["manga"] = 1; js = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode(); js += b" " * (-len(js) % 4)
    open(sal, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(o)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(o), 0x004E4942) + o); print("manga: %d texeles · %d KB antes, %d ahora" % (z.sum(), len(b) // 1024, os.path.getsize(sal) // 1024))


if __name__ == "__main__":
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); base = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "modelos", "p_atleta.glb"); hornea(*(sys.argv[1:3] if len(sys.argv) > 2 else (base, base)))
