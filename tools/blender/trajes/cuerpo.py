# Metrorunners · tools/blender/trajes/cuerpo.py — el cuerpo de cada traje: parte del modelo del juego (modelos/p_<voc>.glb), que NO se toca.
# - lee(): malla, pesos y texturas del .glb · ensancha(): cuerpo robusto por pesos de hueso (la misma cuenta la repite el juego: js/juego/trajes.js)
# - pinta(): hornea la imagen de color del traje (recolor por zonas, polvo, salpicaduras). Relieve y material se comparten con el modelo base.
# La receta (colores y zonas) es la del prototipo aprobado por Matías: tools/blender/trajes/prototipo/ (v9.py, tiercol.py).
# Coordenadas de Blender: x derecha, y frente, z arriba. Necesita solo lo que trae Blender (bpy, numpy).
import bpy, json, math, os, struct, tempfile
import numpy as np
import manga, pantalon

SX0, LX0 = 8.2 * 0.0225, 3.5 * 0.0225          # eje de brazos y piernas en el esqueleto del juego
# Contextura por nivel (2026-12-22): cada traje se ve más fuerte que el anterior. f: fuerza general · hom: cuánto sale cada hombro (m) · lg: cuánto se separan las piernas (m) ·
# lo demás, cuánto del ensanche de TRONCO y MIEMBRO se aplica. Crece el pecho y los hombros, no la cintura (silueta en V). El antebrazo no pasa de 1: si engorda, tapa la mano y el arma.
CONTEXTURA = {1: dict(f=0.7, hom=0.018, lg=0.008, pecho=0.40, cintura=0.30, cadera=0.35, brazo=0.40, ante=0.55, pierna=0.45, bulto=0.7),
              2: dict(f=0.95, hom=0.030, lg=0.013, pecho=0.90, cintura=0.62, cadera=0.65, brazo=0.80, ante=0.85, pierna=0.85, bulto=0.9),
              3: dict(f=1.2, hom=0.043, lg=0.017, pecho=1.35, cintura=0.95, cadera=0.90, brazo=1.10, ante=1.0, pierna=1.10, bulto=1.05),
              4: dict(f=1.4, hom=0.054, lg=0.019, pecho=1.70, cintura=0.95, cadera=0.90, brazo=1.20, ante=1.0, pierna=1.20, bulto=1.1)}
PARTE = {"hips": "cadera", "spine": "cintura", "chest": "pecho", "neck": "bulto", "pack": "bulto", "ant": "bulto", "arcoE": "bulto", "coat": "cintura", "kit": "cintura", "sh": "brazo", "el": "ante", "wr": "ante", "th": "pierna", "kn": "pierna", "an": "pierna", "to": "pierna"}
# lo que cada oficio le cambia a esa contextura: el atleta es seco y de espalda ancha; el ingeniero, un ropero; la médica y la grafitera, más finas
OFICIO = {"atleta": dict(cintura=0.6, cadera=0.7, pierna=1.05), "ingeniero": dict(cintura=1.3, pecho=1.15, pierna=1.1), "medica": dict(hom=0.88, brazo=0.85), "veterinario": dict(cintura=0.9), "grafitera": dict(hom=0.9, brazo=0.85, pierna=0.85), "cantante": dict(cadera=1.1)}
TRONCO = {"hips": (1.10, 1.10), "spine": (1.14, 1.12), "chest": (1.17, 1.13), "pack": (1.17, 1.13), "coat": (1.13, 1.10), "kit": (1.13, 1.10), "neck": (1.2, 1.15), "ant": (1.17, 1.13), "arcoE": (1.17, 1.13)}
MIEMBRO = {"sh": 1.30, "el": 1.27, "wr": 1.22, "th": 1.22, "kn": 1.2, "an": 1.25, "to": 1.22}


PROPIO = {}   # voc -> {"t": tronco, "m": miembros}: una figura puede traer su propio cuerpo (ingeniero.py)


def medidas(nivel, voc=None):
    """números del ensanchado que viajan al juego en extras.cuerpo"""
    K = {k: v * OFICIO.get(voc, {}).get(k, 1) for k, v in CONTEXTURA[nivel].items()}; g = lambda h: K[PARTE[h]]; TRONCO, MIEMBRO = (PROPIO[voc]["t"], PROPIO[voc]["m"]) if voc in PROPIO else (globals()["TRONCO"], globals()["MIEMBRO"])
    return {"f": K["f"], "sh": round(K["hom"], 4), "hom": round(max(0.0, K["hom"] - 0.03), 4), "lg": round(K["lg"], 4), "pie": round(0.08 * min(1.0, K["f"]), 4),   # hom: lo que el agarre del arma tiene que compensar (personajes-agarre.js)
            "t": {k: [round(1 + (a - 1) * g(k), 4), round(1 + (b - 1) * g(k), 4)] for k, (a, b) in TRONCO.items()}, "m": {k: round(1 + (v - 1) * g(k), 4) for k, v in MIEMBRO.items()}}


def _ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def mueve(hueso, co, M):
    """un punto (n,3) llevado al cuerpo robusto por un hueso. La mano no se agranda (solo se corre con el brazo): así el agarre de las armas es el mismo de siempre."""
    co = co.copy()
    if hueso in M["t"]:
        co[:, 0] *= M["t"][hueso][0]; co[:, 1] *= M["t"][hueso][1]; return co
    k = hueso[:2]
    if hueso[-1] in "LR" and k in M["m"]:
        s = -1 if hueso[-1] == "L" else 1; brazo = k in ("sh", "el", "wr"); bx = s * (SX0 if brazo else LX0)
        e = np.full(len(co), M["m"][k])
        if k in ("el", "wr"): e = 1 + (e - 1) * _ss(0.655, 0.715, co[:, 2])
        co[:, 0] = bx + (co[:, 0] - bx) * e + s * M["sh" if brazo else "lg"]; co[:, 1] *= e
        if k in ("an", "to"): co[:, 2] *= 1 + M["pie"]
    return co


def lee(ruta):
    b = open(ruta, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 28 + n
    p = j["meshes"][0]["primitives"][0]; A = p["attributes"]
    T = {5120: np.int8, 5121: np.uint8, 5123: np.uint16, 5125: np.uint32}; C = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
    def acc(k):
        a = j["accessors"][k]; v = j["bufferViews"][a["bufferView"]]; t = T[a["componentType"]]; c = C[a["type"]]; ini = o + v.get("byteOffset", 0) + a.get("byteOffset", 0)
        return np.frombuffer(b, t, a["count"] * c, ini).reshape(-1, c) if c > 1 else np.frombuffer(b, t, a["count"], ini)
    a = j["accessors"][A["POSITION"]]; lo, hi = np.array(a["min"]), np.array(a["max"]); P = lo + acc(A["POSITION"]) / 65535.0 * (hi - lo)
    N = acc(A["NORMAL"]) / 127.0; im = []
    for i in j["images"]:
        v = j["bufferViews"][i["bufferView"]]; s = o + v.get("byteOffset", 0); im.append((i["mimeType"], b[s:s + v["byteLength"]]))
    return {"P": np.c_[P[:, 0], -P[:, 2], P[:, 1]], "N": np.c_[N[:, 0], -N[:, 2], N[:, 1]], "uv": acc(A["TEXCOORD_0"]) / 65535.0, "col": acc(A["COLOR_0"])[:, :3] / 255.0,
            "J": acc(A["JOINTS_0"]), "W": acc(A["WEIGHTS_0"]) / 255.0, "T": acc(p["indices"]).reshape(-1, 3).astype(int), "img": im,
            "huesos": [j["nodes"][i]["name"] for i in j["skins"][0]["joints"]], "extras": j["meshes"][0].get("extras", {})}


def sobra(P, T, B):
    """triángulos de las piezas sueltas del modelo base que el traje reemplaza. B = {"cajas": [[lo, hi], ...], "salva": [[lo, hi], ...]} (o una sola caja [lo, hi]):
    se va la pieza suelta que cabe entera en alguna caja y no cabe entera en ninguna de 'salva'. La misma cuenta la repite el juego (_trajeSobra en js/juego/trajes.js)."""
    if isinstance(B, list): B = {"cajas": [B], "salva": []}
    r = np.arange(len(P)); key = {}; ig = np.array([key.setdefault(tuple(np.round(p, 5)), i) for i, p in enumerate(P)])
    def R(i):
        while r[i] != i: r[i] = r[r[i]]; i = r[i]
        return i
    for a, b, c in ig[T]: x, y, z = R(a), R(b), R(c); r[y] = x; r[R(z)] = R(x)
    raiz = np.array([R(i) for i in ig]); usa = np.unique(T); lo = np.full((len(P), 3), 9.0); hi = -lo; np.minimum.at(lo, raiz[usa], P[usa]); np.maximum.at(hi, raiz[usa], P[usa])
    cabe = lambda c: (lo > np.array(c[0])).all(1) & (hi < np.array(c[1])).all(1); va = np.zeros(len(P), bool)
    for c in B["cajas"]: va |= cabe(c)
    for c in B.get("salva", ()): va &= ~cabe(c)
    return va[raiz[T[:, 0]]]


def ensancha(G, M):
    P = G["P"]; out = np.zeros_like(P); t = np.zeros(len(P))
    for k in range(4):
        for h in np.unique(G["J"][:, k]):
            q = np.nonzero((G["J"][:, k] == h) & (G["W"][:, k] > 0))[0]
            if len(q): out[q] += mueve(G["huesos"][h], P[q], M) * G["W"][q, k][:, None]; t[q] += G["W"][q, k]
    return out / np.maximum(t, 1e-6)[:, None]


def imagen(G, k=0):
    """imagen k del modelo como arreglo (alto, ancho, 3), fila 0 = v 0 de glTF"""
    mime, b = G["img"][k]; f = os.path.join(tempfile.mkdtemp(), "t" + (".webp" if "webp" in mime else ".jpg")); open(f, "wb").write(b)
    im = bpy.data.images.load(f); im.colorspace_settings.name = "Non-Color"; w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); os.remove(f)
    return a.reshape(h, w, 4)[::-1, :, :3].copy()


def guarda(a, ruta, calidad=92):
    h, w = a.shape[:2]; im = bpy.data.images.new("s", w, h, alpha=False); im.colorspace_settings.name = "Non-Color"
    q = np.ones((h, w, 4), np.float32); q[..., :3] = np.clip(a, 0, 1)[::-1]; im.pixels.foreach_set(q.ravel()); im.file_format = "WEBP"; im.save(filepath=ruta, quality=calidad); bpy.data.images.remove(im)


def raster(G, R):
    """posición, color por vértice y cobertura de cada texel"""
    A = np.zeros((R, R, 6), np.float32); ok = np.zeros((R, R), bool); D = np.c_[G["P"], G["col"]]; U = G["uv"] * R
    for tri in G["T"]:
        (x0, y0), (x1, y1), (x2, y2) = U[tri]; d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(d) < 1e-9: continue
        a, b = max(0, int(min(x0, x1, x2)) - 1), min(R - 1, int(max(x0, x1, x2)) + 1); c, e = max(0, int(min(y0, y1, y2)) - 1), min(R - 1, int(max(y0, y1, y2)) + 1)
        gx, gy = np.meshgrid(np.arange(a, b + 1) + 0.5, np.arange(c, e + 1) + 0.5)
        w1 = ((gx - x0) * (y2 - y0) - (x2 - x0) * (gy - y0)) / d; w2 = ((x1 - x0) * (gy - y0) - (gx - x0) * (y1 - y0)) / d; w0 = 1 - w1 - w2
        m0, m1, m2 = (0.75 * np.hypot(*l) / abs(d) for l in ((x2 - x1, y2 - y1), (x2 - x0, y2 - y0), (x1 - x0, y1 - y0)))   # margen de 0,75 texel por lado (los triángulos muy finos no manchan su caja entera)
        den = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); q = den | ((w0 > -m0) & (w1 > -m1) & (w2 > -m2) & ~ok[c:e + 1, a:b + 1])
        if not q.any(): continue
        v = w0[q][:, None] * D[tri[0]] + w1[q][:, None] * D[tri[1]] + w2[q][:, None] * D[tri[2]]; A[c:e + 1, a:b + 1][q] = v; ok[c:e + 1, a:b + 1][q] = True
    np.maximum(A[..., 3:], 0, out=A[..., 3:]); return A, ok   # fuera del triángulo el color interpolado puede dar negativo


def _caja(a, r):
    """promedio en un cuadrado de lado 2r+1"""
    for eje in (0, 1):
        s = np.cumsum(np.concatenate([np.zeros_like(a.take([0], eje)), a], eje), eje, dtype=np.float64); n = a.shape[eje]
        hi = np.minimum(np.arange(n) + r + 1, n); lo = np.maximum(np.arange(n) - r, 0); d = (hi - lo).reshape([-1 if i == eje else 1 for i in range(a.ndim)])
        a = ((s.take(hi, eje) - s.take(lo, eje)) / d).astype(np.float32)
    return a


def _hsv(F):
    mx, mn = F.max(-1), F.min(-1); d = mx - mn; q = np.where(d > 1e-6, d, 1); r, g, b = F[..., 0], F[..., 1], F[..., 2]
    h = np.where(mx == r, ((g - b) / q) % 6, np.where(mx == g, (b - r) / q + 2, (r - g) / q + 4)) * 60
    return np.where(d > 1e-6, h, 0), np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0), mx


def hx(h):
    h = h.lstrip("#"); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]) ** 2.2


TINTE3 = {"atleta": "#8f4519", "ingeniero": "#85702c", "medica": "#2a5a42", "veterinario": "#1f5760", "cantante": "#8a2d70"}
PIERNA2 = {"atleta": "#2b2f36", "ingeniero": "#363b43", "medica": "#1f4634", "veterinario": "#33302c", "cantante": "#34373e"}
TINTE4 = {"atleta": ("#24262a", 1), "ingeniero": ("#2a2b2e", 0.25), "medica": ("#dfe3dc", 0.45), "veterinario": ("#14323a", 1), "grafitera": ("#d6d1c3", 0.2)}


def recetas(v, nivel, H, S, V, X, Y, Z):
    """[(zona, color, cuánto conserva del dibujo de la tela)] en orden: la última manda. Números del prototipo."""
    ax = np.abs(X); hr = lambda a, b: (H >= a) & (H <= b); o = []; p = lambda m, c, d=1.0: o.append((m, c, d))
    piernas = (Z > 0.16) & (Z < 0.78) & (ax < 0.2); oscuro = (V < 0.22) & (S < 0.45); blanco = (V > 0.42) & (S < 0.22)
    piel = (H > 10) & (H < 40) & (S > 0.3) & (S < 0.75) & (V > 0.35); muneca = (Z > 0.68) & (Z < 0.98) & (ax > 0.15); tobillo = (Z > 0.08) & (Z < 0.3)
    if v == "atleta":
        piernas = (Z > 0.16) & (Z < 0.884) & (ax < 0.2)   # hasta el cinturón: con 0,78 quedaba un bloque negro que cortaba los bolsillos
        p(piernas & oscuro, "#4a4e56"); p(piel & (ax > 0.13) & (Z > 0.8) & (Z < 1.4), "#2c2e33", 0.8); p(blanco & (muneca | tobillo), "#2c2e33"); G = hr(8, 40) & (S > 0.45) & (Z < 1.38) & (Z > 0.25)
    if v == "ingeniero": piernas = (Z > 0.16) & (Z < 0.86) & (ax < 0.24); p(piernas & oscuro, "#55595f"); G = hr(24, 70) & (S > 0.2) & (Z < 1.42) & (Z > 0.72)
    if v == "medica":
        p((Z > 1.34) & (Z < 1.5) & (ax > 0.035) & ((H > 270) | (H < 15)) & (S > 0.12), "#e8ebe6", 0.6); p(piernas & hr(90, 200), "#2e6247"); G = hr(90, 175) & (S > 0.25) & (Z < 1.4)
    if v == "veterinario":   # (la manga alta iba a la sombra de la esclavina, que el traje ya no lleva: se repinta del color de la manga)
        p(blanco & (muneca | tobillo), "#2f6f78"); G = hr(160, 205) & (S > 0.25) & (Z < 1.42); M = (ax > 0.15) & (Z > 1.085) & (Z < 1.27)
        p(M, "#1c5963", 0.45); G = G | M
    if v == "grafitera":
        ab = (Z > 0.45) & (Z < 1.4) & (Y > -0.2) & ~((Z > 1.28) & (Y > 0.06)); p(ab & ((S > 0.25) | (V > 0.3)) & ~((H > 15) & (H < 45) & (S > 0.3)), "#2e3035")
        p((Z > 1.4) & hr(150, 200) & (S > 0.3), "#25282c", 0.5); p(blanco & (muneca | tobillo), "#2e3035")
        G = ab & ~(hr(15, 45) & (S > 0.3) & (V > 0.2)) & ~((V > 0.5) & (S < 0.15) & (ax < 0.03))
    if v == "cantante": p(piernas & oscuro, "#5a5e66"); p(blanco & muneca, "#c84ea6"); p((Z > 0.2) & (Z < 0.32) & blanco, "#3a3c41"); G = hr(285, 345) & (S > 0.3) & (Z < 1.42) & (Z > 0.8)
    if nivel == 2 and v in PIERNA2: p(piernas & (S < 0.5 if v != "medica" else hr(90, 200)) & (V < 0.75) & ~G, PIERNA2[v])   # el segundo traje: pantalón de faena oscuro
    if nivel == 3 and v in TINTE3: p(G, TINTE3[v])
    if nivel == 3 and v == "cantante": p((S < 0.2) & (V > 0.5) & (Z > 0.95) & (Z < 1.4), "#a19e95")
    if nivel == 4:
        if v == "medica": G = G & ~((X < -0.15) & (Z > 0.994) & (Z < 1.043))   # la cruz del brazalete sigue verde: se borraba al pintar de blanco la manga
        if v in TINTE4: p(G, *TINTE4[v])
        p(piernas & (S < 0.35) & (V < 0.75) & ~G, "#25272b")
    return o


def pinta(G, v, nivel, ruta, R=2048, salpica=False):
    tex = imagen(G, 0)
    if tex.shape[0] != R: R = tex.shape[0]
    A, ok = raster(G, R); P, vc = A[..., :3], A[..., 3:]; X, Y, Z = P[..., 0], P[..., 1], P[..., 2]
    cob = _caja(ok.astype(np.float32), 3); F = tex * vc ** (1 / 2.2); Fs = _caja(F * ok[..., None], 3) / np.maximum(cob, 1e-3)[..., None]   # las zonas se eligen con el color suavizado: bordes limpios
    H, S, V = _hsv(np.clip(Fs, 0, 1)); lin = tex ** 2.2; lum = lin.mean(-1); bw = lin @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    out = lin * vc   # igual que el prototipo: textura por color de vértice
    for z, col, d in recetas(v, nivel, H, S, V, X, Y, Z):
        z = z & ok
        if z.sum() < 60: continue
        w = _ss(0.38, 0.62, _caja(z.astype(np.float32), 4) / np.maximum(_caja(ok.astype(np.float32), 4), 1e-3)) * ok; L = max(lum[z].mean(), 0.01)
        c = hx(col) * ((1 - d) + d * bw * 0.3 / L)[..., None]; out += (c - out) * w[..., None]; print("   zona", col, int(z.sum()))
    if v == "atleta":   # sus brazos eran piel: aquí son una manga de tela (manga.py)
        z = manga.zona(H, S, V, X, Z) & ok; manga.color(out, _ss(0.38, 0.62, _caja(z.astype(np.float32), 4) / np.maximum(_caja(ok.astype(np.float32), 4), 1e-3)) * ok, X, Y, Z, nivel)
        borde = lambda z: _ss(0.38, 0.62, _caja((z & ok).astype(np.float32), 4) / np.maximum(_caja(ok.astype(np.float32), 4), 1e-3)) * ok; a, b = pantalon.zona(H, S, V, Z, pantalon.pieza(G, R)); pantalon.color(out, borde(a), borde(b), X, Y, Z)   # jean y calcetas (pantalon.py)
    if nivel == 1:   # el primer traje es ropa usada: desteñida
        g = out @ np.array([0.2126, 0.7152, 0.0722], np.float32); out += (g[..., None] * np.array([1.12, 1.08, 1.0], np.float32) - out) * 0.24
    if v == "medica":   # la sombra horneada de la manga contra el poncho: con el brazo levantado esa mancha queda a la vista
        _, pon = raster(dict(G, T=G["T"][sobra(G["P"], G["T"], [[-0.31, -0.235, 0.96], [0.31, 0.225, 1.33]])]), R); lu = out.mean(-1); cb = np.maximum(_caja(pon.astype(np.float32), 10), 1e-3); lb = _caja(lu * pon, 10) / cb
        meta = np.percentile(lu[pon], 65); tono = np.median(out[pon & (lu > meta * 0.85) & (lu < meta * 1.2)], axis=0); w = _ss(0.85, 0.55, lb / meta) * _ss(0.085, 0.12, np.abs(X)) * pon
        det = np.clip(lu / np.maximum(lb, 1e-3), 0.6, 1.3); out += (tono * (0.55 + 0.45 * det)[..., None] - out) * w[..., None]; print("   poncho", int((w > 0.5).sum()), "de", int(pon.sum()))
    if salpica:   # salpicaduras de pintura de la grafitera: pintadas en la tela (en el prototipo eran discos sueltos)
        rng = np.random.default_rng(4); fr = [t for t in G["T"] if 0.45 < G["P"][t, 2].mean() < 1.38 and G["N"][t, 1].mean() > 0.5 and abs(G["P"][t, 0].mean()) < 0.23]
        for k, i in enumerate(rng.choice(len(fr), 120, replace=False)):
            c = G["P"][fr[i]].mean(0); r = rng.uniform(0.0025, 0.008); largo = 2.8 if rng.random() < 0.25 else 1.0; dz = Z - c[2]
            d2 = (X - c[0]) ** 2 + (Y - c[1]) ** 2 + np.where(dz < 0, dz / largo, dz) ** 2; w = _ss(r * 1.12, r * 0.88, np.sqrt(d2)) * ok * 0.95
            out += (hx("#c8379a" if k % 3 else "#46aebb") * 0.9 - out) * w[..., None]
    rng = np.random.default_rng(7); ru = np.zeros_like(Z)   # polvo contaminado de las botas hacia arriba
    for n, a in ((24, 0.5), (64, 0.3), (160, 0.2)):
        g = rng.random((n, n, 8)).astype(np.float32); ru += a * g[(X * n * 0.9).astype(int) % n, (Z * n * 0.9 + Y * n * 0.6).astype(int) % n, 0]
    w = np.clip(1 - Z / 0.30, 0, 1) * 0.2 * _caja(ru, 2) * ok; out += (hx("#8f8d5a") - out) * w[..., None]
    q = ok.copy(); out[~ok] = 0   # los bordes de cada isla se extienden hacia afuera
    for _ in range(8):
        s = np.zeros_like(out); n = np.zeros((R, R), np.float32)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): mk = np.roll(q, (dy, dx), (0, 1)); n += mk; s += np.roll(out, (dy, dx), (0, 1)) * mk[..., None]
        nv = ~q & (n > 0); out[nv] = s[nv] / n[nv][:, None]; q |= nv
    guarda(np.clip(out, 0, 1) ** (1 / 2.2), ruta); print("==", ruta)
