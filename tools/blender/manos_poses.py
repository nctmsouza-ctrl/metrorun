# Metrorunners · tools/blender/manos_poses.py — cierra la mano sobre cada arma y guarda las posturas en js/juego/manos-tabla.js (con armas nombradas, solo esas y en manos-prueba.js junto a agarres.json).
# Cada dedo se dobla de a poco desde abierto y se detiene falange por falange cuando toca el arma (la malla real de modelos/a_<id>.glb);
# el pulgar y el índice buscan su lugar (el índice, el gatillo y el costado del arma). La izquierda se resuelve para cada forma de tomar (AGARRE.TOMAS).
# Uso: node tools/manos-agarres.js > agarres.json   y   python tools/blender/manos_poses.py agarres.json [arma ...]
# Correr de nuevo al cambiar un arma, su agarre (ARMAS3D.AG) o la mano (manos.py).
import sys, os, json, struct, math
import numpy as np
import bpy  # noqa: F401  (trae mathutils)
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.optimize import minimize

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
R = {1: (0.0125, 0.0108, 0.0098), 2: (0.0102, 0.0091, 0.0082), 3: (0.0102, 0.0093, 0.0084), 4: (0.0098, 0.0087, 0.008), 5: (0.0088, 0.0078, 0.007)}
G = math.radians


def lee(nombre):
    """triángulos, puntos y extras de un .glb de modelos/ (coordenadas del juego)"""
    b = open(os.path.join(RAIZ, "modelos", nombre + ".glb"), "rb").read(); l = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + l]); o = 28 + l
    CT = {5120: np.int8, 5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; N = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}
    def acc(k):
        a = j["accessors"][k]; v = j["bufferViews"][a["bufferView"]]; n = N[a["type"]]
        return np.frombuffer(b, CT[a["componentType"]], a["count"] * n, o + v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, n)
    p = j["meshes"][0]["primitives"][0]; A = p["attributes"]; P = acc(A["POSITION"]); a = j["accessors"][A["POSITION"]]
    if P.dtype != np.float32: lo, hi = np.array(a["min"]), np.array(a["max"]); P = lo + P / 65535 * (hi - lo)
    H = [j["nodes"][i]["name"] for i in j["skins"][0]["joints"]] if "skins" in j else None
    return P.astype(float), acc(p["indices"]).reshape(-1, 3).astype(int), j["meshes"][0].get("extras", {}), H, (acc(A["JOINTS_0"]), acc(A["WEIGHTS_0"]) / 255.0) if H else None


PM, IM, EX, HM, JW = lee("mano_piel")
O = {k: np.array(v) for k, v in EX["huesos"].items()}; E = {k: np.array(v) / np.linalg.norm(v) for k, v in EX["ejes"].items()}; T = {int(k): np.array(v) for k, v in EX["puntas"].items()}
MUN = O["wr"]


def rot(a, t):
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + math.sin(t) * K + (1 - math.cos(t)) * K @ K


def cadena(d, q):
    """articulaciones y punta del dedo d con q = (lado, f1, f2, f3) en radianes"""
    P = [O["f%d1" % d], O["f%d2" % d], O["f%d3" % d], T[d]]; M = rot(np.array([1.0, 0, 0]), q[0]); s = [P[0]]
    for f in range(3): M = M @ rot(E["f%d%d" % (d, f + 1)], q[f + 1]); s.append(s[-1] + M @ (P[f + 1] - P[f]))
    return s


BLANDO = {}   # dedos que en este momento se aprietan contra el arma: cuánto se achica su radio


def puntos(d, c):
    """puntos del eje de cada falange y su radio: [(falange, punto, radio)]"""
    s = []
    for f in range(3):
        r = R[d][f]; r *= BLANDO.get(d, 1.0); a, b = c[f], c[f + 1]; L = np.linalg.norm(b - a); fin = (L - r) / L if f == 2 else 1.0   # la punta termina en una esfera
        for t in ((0.35, 0.65, 0.95) if f == 0 else (0.15, 0.5, 0.85) if f == 1 else (0.2, 0.6, 1.0)): s.append((f, a + (b - a) * t * fin, r))
    return s


# cuánto hay que girar cada dedo de lado para que queden juntos al empuñar
JUNTA = {d: -math.atan2(-(T[d] - O["f%d1" % d])[2], -(T[d] - O["f%d1" % d])[1]) for d in range(2, 6)}
JUNTA = {d: a * 0.75 for d, a in JUNTA.items()}


class Campo:
    """distancia con signo a la malla del arma (negativa por dentro), en una caja de 24 cm alrededor de un punto; por dentro: con arma a los dos lados y, además, arriba y abajo o adelante y atrás (las empuñaduras son huecas).
    Sin el signo, un dedo que atraviesa la empuñadura por el medio parece no tocarla."""
    def __init__(s, P, I, c, m=0.12, h=0.003):
        t = BVHTree.FromPolygons(P.tolist(), I.tolist()); s.o = np.asarray(c, float) - m; s.h = h; n = s.n = int(round(2 * m / h)) + 1; g = np.arange(n) * h; D = np.empty((n, n, n)); V = np.zeros((n, n, n), np.int8)
        for i in range(n):
            for j in range(n):
                for k in range(n): D[i, j, k] = t.find_nearest(Vector((s.o[0] + g[i], s.o[1] + g[j], s.o[2] + g[k])))[3]
        for e in range(3):
            u, v = [x for x in range(3) if x != e]; d = np.full(3, 1.3e-4); d[e] = 1; d /= np.linalg.norm(d); W = np.moveaxis(V, e, 0)
            for i in range(n):
                for j in range(n):
                    p = np.zeros(3); p[u] = s.o[u] + g[i]; p[v] = s.o[v] + g[j]; p[e] = s.o[e] - 1; q = Vector(p); L = []
                    while len(L) < 60:
                        r = t.ray_cast(q, Vector(d))
                        if r[0] is None: break
                        L.append(r[0][e]); q = r[0] + Vector(d) * 1e-5
                    if len(L) > 1: W[:, i, j] += ((s.o[e] + g > L[0]) & (s.o[e] + g < L[-1])).astype(np.int8) * (2 if e == 0 else 1)
        s.D = np.where(V >= 3, -D, D)
    def en(s, p):
        x = (np.asarray(p, float) - s.o) / s.h
        if x.ndim == 1:
            if x.min() < 0 or x.max() >= s.n - 1: return 0.05
            i, j, k = int(x[0]), int(x[1]), int(x[2]); a, b, c = x[0] - i, x[1] - j, x[2] - k; q = s.D[i:i + 2, j:j + 2, k:k + 2]; q = q[0] * (1 - a) + q[1] * a; q = q[0] * (1 - b) + q[1] * b; return float(q[0] * (1 - c) + q[1] * c)
        x = np.clip(x, 0, s.n - 1.001); i = x.astype(int); f = x - i; r = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1): r = r + s.D[i[:, 0] + a, i[:, 1] + b, i[:, 2] + c] * (f[:, 0] if a else 1 - f[:, 0]) * (f[:, 1] if b else 1 - f[:, 1]) * (f[:, 2] if c else 1 - f[:, 2])
        return r


class Arma:
    """el arma vista desde la mano. al: lleva puntos de la mano al arma"""
    def __init__(s, campo, al): s.c, s.al = campo, al
    def dist(s, p): return s.c.en(s.al(p))


def choca(A, d, q, otros=()):
    """por falange, cuánto falta (+) o sobra (-) para tocar"""
    m = [9.0] * 3
    for f, p, r in puntos(d, cadena(d, q)):
        g = A.dist(p) - r
        for p2, r2 in otros: g = min(g, np.linalg.norm(p - p2) - r - r2 + 0.0015)
        m[f] = min(m[f], g)
    return m


def cierra(A, d, lado, tope=(95, 105, 70), otros=()):
    paso = G(2); hol = -0.0008; q = [lado, G(-12), G(-4), G(-2)]; lim = [G(t) for t in tope]; libre = [True] * 3
    g = choca(A, d, q, otros)
    if min(g) < hol:   # ya parte metido: la postura libre más cercana, abriendo o cerrando el nudillo y corriéndolo de lado
        for s in sorted(((a, b, c) for a in range(-24, 50, 4) for b in range(0, 60, 12) for c in (0, -6, 6, -12, 12)), key=lambda t: abs(t[0] - 10) + 0.4 * t[1] + 1.5 * abs(t[2])):
            n = [lado + G(s[2]), G(s[0]), G(s[1]), G(s[1] * 0.6)]; g2 = choca(A, d, n, otros)
            if min(g2) > min(g): q, g = n, g2
            if min(g) > hol: break
        hol = min(hol, min(g) - 0.0003)
    k = (1.0, 1.15, 0.7)
    for _ in range(80):
        if not any(libre): break
        for f in range(3):
            if not libre[f]: continue
            n = list(q); n[f + 1] += paso * k[f]
            if n[f + 1] > lim[f]: libre[f] = False; continue
            g = choca(A, d, n, otros)
            if min(g[f:]) < hol:
                libre[f] = False
                if g[f] < hol:
                    for a in range(f): libre[a] = False   # tocó esta falange: las de atrás ya no empujan
            else: q = n
    return q


def suma_pen(A, d, q, otros):
    c = 0.0
    for f, p, r in puntos(d, cadena(d, q)):
        g = A.dist(p) - r; c += max(0.0, -g - 0.0006) ** 2
        for p2, r2 in otros: c += 0.6 * max(0.0, r + r2 - 0.0015 - np.linalg.norm(p - p2)) ** 2
    return c


def busca(A, d, previa, meta=None, otros=(), toca=1.0, wp=0.05, lims=None, desde=None):
    """postura que lleva la yema a 'meta' (o a tocar el arma) sin meterse y sin alejarse mucho de 'previa'"""
    previa = np.array(previa, float)
    def f(x):
        c = cadena(d, x); y = c[2] + (c[3] - c[2]) * 0.6; v = 9e3 * suma_pen(A, d, x, otros) * 100 + wp * float(((x - previa) ** 2).sum())
        if meta is not None: v += 900 * float(((y - meta) ** 2).sum())
        if toca: v += toca * 900 * (A.dist(y) - R[d][2]) ** 2
        if lims:
            for a, (lo, hi) in zip(x, lims): v += 60 * (max(0, G(lo) - a) ** 2 + max(0, a - G(hi)) ** 2)
        return v
    m = None
    for x0 in ([np.radians(x) for x in desde] if desde else [previa + np.array(x) for x in ((0, 0, 0, 0), (0.2, 0.25, 0.1, 0.1), (-0.2, -0.2, 0.2, -0.1))]):
        r = minimize(f, x0, method="Nelder-Mead", options=dict(maxiter=260, xatol=2e-3, fatol=1e-6))
        if m is None or r.fun < m.fun: m = r
    return list(m.x)


PULGAR = [(-35, 35), (-25, 75), (-10, 55), (-15, 75)]
W0 = (JW[1] * (JW[0] == 0)).sum(1); _n = np.zeros_like(PM)
_t = np.cross(PM[IM[:, 1]] - PM[IM[:, 0]], PM[IM[:, 2]] - PM[IM[:, 0]])
for k in range(3): np.add.at(_n, IM[:, k], _t)
_n /= np.linalg.norm(_n, axis=1)[:, None] + 1e-12
PIEL = PM[(W0 > 0.6) & (PM[:, 1] < MUN[1] - 0.01)]   # la mano sin dedos ni muñeca
CARA = _n[(W0 > 0.6) & (PM[:, 1] < MUN[1] - 0.01)][:, 0] < -0.3   # y de esa, la que mira al arma
PALMA = PM[(W0 > 0.6) & (_n[:, 0] < -0.55) & (PM[:, 1] < MUN[1] - 0.035)]   # piel de la palma


def apoya(P, I, tope=0.03):
    """cuánto correr el arma en X para que descanse en la palma (se hunde 1,5 mm en la piel)"""
    t = BVHTree.FromPolygons(P.tolist(), I.tolist()); m = []
    for p in PALMA:
        h = t.ray_cast(Vector((p[0] + 0.05, p[1], p[2])) - Vector((0.3, 0, 0)), Vector((1, 0, 0)), 0.4)   # la cara del arma que mira a la palma: desde la palma hacia -x
        h2 = t.ray_cast(Vector((p[0] + 0.06, p[1], p[2])), Vector((-1, 0, 0)), 0.2)
        if h2[0] is not None: m.append(p[0] - h2[0].x)
    return max(-tope, min(tope, float(np.percentile(m, 4)) + 0.0015)) if len(m) > 3 else 0.0


def pulgar_libre(A, otros):
    """cuello ancho: el pulgar no alcanza a cruzar por arriba sin meterse; la postura sin hundirse que deje la yema más cerca del arma"""
    m = None
    for l in range(-35, 36, 7):
        for a in range(-25, 71, 8):
            for b in range(-10, 56, 11):
                for c in (-10, 5, 20, 40):
                    q = [G(l), G(a), G(b), G(c)]; g = choca(A, 1, q, otros); v = 60 * max(0, -0.001 - min(g[1:])) + 8 * max(0, -0.009 - g[0]) + abs(g[2]) + 0.4 * abs(g[1]) + 0.004 * abs(b - 15) / 55
                    if m is None or v < m[0]: m = (v, q)
    return m[1]


def otros_de(L): return [(p, r) for d, q in L for f, p, r in puntos(d, cadena(d, q))]
def red(dx, Q): return [round(dx * 1000, 1)] + [int(round(math.degrees(a))) for d in range(1, 6) for a in Q[d]]


_az = np.random.default_rng(3); MUESTRA = np.radians(_az.uniform([a for a, b in PULGAR], [b for a, b in PULGAR], (6000, 4)))


def _rots(a, t):
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + np.sin(t)[:, None, None] * K + (1 - np.cos(t))[:, None, None] * (K @ K)


def _posturas(q, d=1):
    """de muchas posturas de un dedo a la vez: los puntos de sus falanges (n, 9, 3), sus radios y la yema"""
    P = [O["f%d1" % d], O["f%d2" % d], O["f%d3" % d], T[d]]; M = _rots(np.array([1.0, 0, 0]), q[:, 0]); s = [np.repeat(P[0][None], len(q), 0)]
    for f in range(3): M = M @ _rots(E["f%d%d" % (d, f + 1)], q[:, f + 1]); s.append(s[-1] + M @ (P[f + 1] - P[f]))
    X = []; r = []
    for f in range(3):
        for u in ((0.5, 0.75, 1.0) if f == 0 else (0.25, 0.5, 0.75) if f == 1 else (0.0, 0.45, 0.88)): X.append(s[f] + (s[f + 1] - s[f]) * u); r.append(R[d][f])
    return np.stack(X, 1), np.array(r), s[2] + (s[3] - s[2]) * 0.6


PMUE, RMUE, YMUE = _posturas(MUESTRA)


def cruza(dist, meta, otros=(), fino=True, previa=(0, 0, 0, 0)):
    """el pulgar por detrás del lomo hasta el otro costado: [costo, postura]. dist y meta en la mano. Se prueban miles de posturas y se afina la mejor. Sin meta: que descanse en el arma, cerca de la postura previa"""
    previa = np.radians(previa)
    pesos = np.array([0.15, 0.4, 0.7, 1, 1, 1, 1, 1, 1])   # la raíz es carne blanda: se aprieta
    def costo(X, Y, q):
        d = dist(X.reshape(-1, 3)).reshape(X.shape[:2]) - RMUE; v = 6e4 * (pesos * np.maximum(0, -d - 0.001) ** 2).sum(1) + (1500 * ((Y - meta) ** 2).sum(1) if meta is not None else 0) + 6e3 * np.maximum(0, d[:, -1]) ** 2 + 1.5e3 * np.maximum(0, d[:, 4]) ** 2 + (0.06 if meta is not None else 0.5) * ((q - previa) ** 2).sum(1)
        for p, r in otros: v = v + 3e4 * (np.maximum(0, r + RMUE - 0.002 - np.linalg.norm(X - p, axis=2)) ** 2).sum(1)
        for f, (lo, hi) in enumerate(PULGAR): v = v + 60 * (np.maximum(0, G(lo) - q[:, f]) ** 2 + np.maximum(0, q[:, f] - G(hi)) ** 2)
        return v
    v = costo(PMUE, YMUE, MUESTRA); L = np.argsort(v)[:4 if fino else 1]
    if not fino: return float(v[L[0]]), MUESTRA[L[0]]
    def uno(q): q = np.asarray(q)[None]; X, _, Y = _posturas(q); return float(costo(X, Y, q)[0])
    m = min((minimize(uno, MUESTRA[i], method="Nelder-Mead", options=dict(maxiter=300)) for i in L), key=lambda r: r.fun); return float(m.fun), m.x


DOBLA = [(-8, 8), (4, 85), (20, 100), (10, 65)]; PUNO = (0, 34, 62, 36)   # un dedo que empuña no se abre hacia atrás
_mz = np.radians(np.random.default_rng(4).uniform([a for a, b in DOBLA], [b for a, b in DOBLA], (1500, 4))); DEDOS = {}
for _d in (3, 4, 5): _q = _mz + [JUNTA[_d], 0, 0, 0]; DEDOS[_d] = (_q, *_posturas(_q, _d)[:2])


def rodea(dist, d, previa=PUNO, fino=True, blando=1.0):
    """un dedo alrededor de la empuñadura, parecido al de al lado: [costo, postura]. previa sin el lado"""
    pr = np.radians(previa)
    def costo(X, q, r):
        g = dist(X.reshape(-1, 3)).reshape(X.shape[:2]) - r * blando; v = 5e4 * (np.maximum(0, -g - 0.0015) ** 2).sum(1) + 6e3 * (np.maximum(0, g[:, 4]) ** 2 + np.maximum(0, g[:, 7]) ** 2 + 0.5 * np.maximum(0, g[:, 8]) ** 2)
        z = q - [JUNTA[d], 0, 0, 0]; v = v + 0.25 * ((z - pr) ** 2 * [4, 1, 1, 1]).sum(1)
        for f, (lo, hi) in enumerate(DOBLA): v = v + 40 * (np.maximum(0, G(lo) - z[:, f]) ** 2 + np.maximum(0, z[:, f] - G(hi)) ** 2)
        return v
    q, X, r = DEDOS[d]; v = costo(X, q, r); L = np.argsort(v)[:3]
    if not fino: return float(v[L[0]]), q[L[0]]
    def uno(x): x = np.asarray(x)[None]; Y, r2, _ = _posturas(x, d); return float(costo(Y, x, r2)[0])
    m = min((minimize(uno, q[i], method="Nelder-Mead", options=dict(maxiter=260)) for i in L), key=lambda s: s.fun); return float(m.fun), list(m.x)


def al_arma(giro, o): return lambda p: np.stack([p[..., 0] - o[0], o[2] - p[..., 2], p[..., 1] - o[1]], -1) @ giro


METAS = ((-0.024, 0.014, -0.022), (-0.022, -0.014, -0.006), (-0.024, -0.03, 0.002))   # dónde va la yema del pulgar, en el arma: junto al armazón o, si la culata sale de la empuñadura, por debajo de ella


def asienta(C, a, AG):
    """dónde va la empuñadura en la mano (x, y, z): la palma y la horquilla del pulgar pegadas al lomo, sin meterse, con el gatillo al alcance del índice y sitio para que el pulgar cruce"""
    gx, gy = a.get("giro") or 0, a.get("guina") or 0; R = rot(np.array([1.0, 0, 0]), gx) @ rot(np.array([0, 1.0, 0]), -gy); H = lambda w: (R @ np.array(w))[[0, 2, 1]] * [1, 1, -1]; gat = H((0.002, *(a.get("gat") or (0.008, -0.057))))
    def v(o):
        d = C.en(al_arma(R, o)(PIEL)); p = np.maximum(0, -d - 0.0025); k = float(np.linalg.norm(gat + o - O["f21"]))
        return 60 * p.max() + 400 * p.mean() - 6 * np.mean(np.abs(d[CARA]) < 0.004) + 300 * max(0, k - 0.062) + 60 * max(0, 0.05 - k) + 120 * max(0, (gat + o - O["f21"])[0] + 0.012) + 120 * max(0, abs(gat[2] + o[2] + 0.043) - 0.004)
    L = sorted((v(o), *o) for o in (np.array([x, y, z]) for x in np.arange(0.164, 0.177, 0.004) for y in np.arange(0.585, 0.631, 0.0075) for z in np.arange(-0.056, -0.012, 0.0075)))[:150]
    def todo(c, o): f = lambda p: C.en(al_arma(R, np.array(o))(p)); return c + PESO * min(cruza(f, H(w) + o, fino=False)[0] for w in METAS) + sum(PESOD * rodea(f, d, fino=False)[0] for d in (3, 4, 5))
    m = min((todo(c, o), *o) for c, *o in L)
    return np.array(m[1:]) - AG


PESO = 2.5; PESOD = 2   # cuánto pesan el pulgar y los dedos frente a la palma


def derecha(P, I, a, AG):
    """a: agarre del arma. Devuelve [postura, índice en el gatillo o None, medidas]"""
    g = a.get("giro") or 0; gat = not a.get("dedG"); C = Campo(P, I, (0, -0.03, 0)); mv = asienta(C, a, AG) if gat else np.zeros(3); AG = AG + mv * [0, 1, 1]; giro = rot(np.array([1.0, 0, 0]), g) @ rot(np.array([0, 1.0, 0]), -(a.get("guina") or 0)); W = P @ giro.T; H = np.stack([W[:, 0], W[:, 2], -W[:, 1]], 1) + AG   # del arma a la mano (AGARRE.D)
    dx = mv[0] if gat else apoya(H, I); AG2 = AG + np.array([dx, 0, 0]); A = Arma(C, lambda p: np.array([p[0] - AG2[0], AG2[2] - p[2], p[1] - AG2[1]]) @ giro); Q = {}; pt = lambda w: (giro @ np.array(w))[[0, 2, 1]] * [1, 1, -1] + AG + np.array([dx, 0, 0])
    prev = []
    if gat: BLANDO[3] = 0.72   # el dedo medio va apretado bajo el guardamonte
    if gat:   # del medio al meñique, cada uno parecido al anterior
        pr = PUNO
        for d in (3, 4, 5): Q[d] = rodea(lambda p: C.en(al_arma(giro, AG2)(p)), d, pr, blando=BLANDO.get(d, 1.0))[1]; prev.append((d, Q[d])); pr = (0, *np.degrees(Q[d][1:]))
    else:
        for d in (2, 3, 4, 5): Q[d] = cierra(A, d, JUNTA[d], otros=()); prev.append((d, Q[d]))
    tr = None; falta = 0
    if gat:
        Q[2] = busca(A, 2, [G(2), G(8), G(12), G(6)], pt((0.021, 0.034, -0.085)), otros_de(prev[:1]), toca=0.5, lims=[(-20, 20), (-34, 60), (0, 80), (0, 50)], desde=[(2, 8, 12, 6), (0, -30, 5, 5), (10, -32, 10, 5), (-10, -30, 20, 10)])
        BLANDO[2] = 0.7; m = None; gy, gz = a.get("gat") or (0.008, -0.057)
        for w in ((0.002, gy, gz), (0.002, gy - 0.004, gz + 0.008), (0.002, gy - 0.008, gz), (0.002, gy + 0.004, gz - 0.008), (0.024, gy, gz)):   # si el gatillo no se alcanza, un poco más allá; al final, el costado
            q = busca(A, 2, [G(0), G(30), G(45), G(22)], pt(w), (), toca=0, desde=[(0, -8, 12, 8), (0, -20, 30, 25), (0, 0, 25, 15), (8, -10, 30, 15), (-8, -10, 30, 15)], lims=[(-20, 20), (-28, 60), (0, 95), (0, 60)])
            c = cadena(2, q); e = float(np.linalg.norm(c[2] + (c[3] - c[2]) * 0.6 - pt(w))) + max(0.0, G(-32) - q[1])   # un dedo doblado hacia atrás no sirve
            if m is None or e < m - (0.012 if w[0] > 0.01 else 0.001): m, tr, falta = e, q, e   # de lado, solo si de verdad no llega
            if m < 0.0015: break
        Q[1] = list(min((cruza(lambda p: C.en(al_arma(giro, AG2)(p)), pt(w), otros_de(prev[:1])) for w in METAS), key=lambda r: r[0])[1])
        BLANDO.clear()
    else: Q[1] = busca(A, 1, [G(-8), G(45), G(22), G(32)], None, otros_de(prev[:2]), toca=1.2, wp=0.05, lims=PULGAR)
    return red(dx, Q), tr and [int(round(math.degrees(x))) for x in tr], medir(A, Q), 1000 * falta, mv


def izquierda(P, I, C, a, M, AI):
    """M: giro mano -> arma de esa toma (3x3). Se resuelve en espejo, con la mano derecha"""
    c = np.array(a["c"]); H = (P - c) @ M; H[:, 0] *= -1; H = H + AI; J = I[:, ::-1]
    Tq = H[J]; J = J[((Tq.min(1) < AI + 0.16) & (Tq.max(1) > AI - 0.16)).all(1)]   # solo lo que queda cerca de la mano
    dx = apoya(H, J); A = Arma(C, lambda p: M @ ((p - AI - [dx, 0, 0]) * [-1, 1, 1]) + c); Q = {}
    for d in (2, 3, 4, 5): Q[d] = cierra(A, d, JUNTA[d] * 0.8)
    Q[1] = list(cruza(lambda p: C.en((p - AI - [dx, 0, 0]) * [-1, 1, 1] @ M.T + c), None, otros_de([(2, Q[2]), (3, Q[3])]), previa=(-4, 25, 8, 12))[1])
    return red(dx, Q), medir(A, Q)


def varilla(c, r):
    """barra vertical delgada que pasa por c"""
    P = np.array([[c[0] + x * r, c[1] + y, c[2] + z * r] for y in (-0.2, 0.2) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    return P, np.array([[k, (k + 1) % 4, 4 + (k + 1) % 4] for k in range(4)] + [[k, 4 + (k + 1) % 4, 4 + k] for k in range(4)])


def medir(A, Q):
    """[peor hundimiento (mm), dedos que tocan]"""
    p = 0.0; n = 0
    for d in range(1, 6): g = choca(A, d, Q[d]); p = min(p, min(g)); n += min(g) < 0.002
    return round(-p * 1000, 1), n


if __name__ == "__main__":
    D = json.load(open(sys.argv[1])); solo = sys.argv[2:]; AG, AI = np.array(D["agD"]), np.array(D["agI"]); sal = os.path.join(RAIZ, "js", "juego", "manos-tabla.js"); TB = {}
    from concurrent.futures import ProcessPoolExecutor
    def una(id):
        a = D["armas"][id]; P, I = lee("a_" + id)[:2]; r = {}; r["d"], tr, m, falta, mv = derecha(P, I, a, AG); txt = [id, "der", m]
        if tr: r["g"] = tr
        if tr: r["y"], r["z"] = (round(1000 * float(x), 1) for x in mv[1:])
        if a.get("c"):
            if a.get("tomas") == "cuerda": P, I = varilla(a["c"], 0.004)   # la cuerda es demasiado delgada en la malla
            t = D["tomas"][a.get("tomas") or "guardamano"]; r["i"] = []; ms = []; C = Campo(P, I, a["c"])
            for M in t: q, m2 = izquierda(P, I, C, a, np.array(M), AI); r["i"].append(q); ms.append(m2)
            txt += ["izq", "peor %.1f mm" % max(x[0] for x in ms), "dedos", [x[1] for x in ms]]
        print(*txt, 'gatillo a %.1f mm' % falta if tr else '', flush=True); return id, r
    import multiprocessing as mp
    globals()["una"] = una
    with mp.get_context("fork").Pool() as p: TB = dict(p.map(una, solo or list(D["armas"]), chunksize=1))
    js = lambda v: json.dumps(v, separators=(",", ":"))
    with open(sal if not solo else os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), "manos-prueba.js"), "w") as fh:
        fh.write("/* Metrorunners · js/juego/manos-tabla.js — posturas de los dedos por arma. Lo escribe tools/blender/manos_poses.py: no editar a mano.\n"
                 "   d: mano derecha · y, z: mm que se corre a lo largo y a lo ancho de la mano · g: índice en el gatillo · i: mano izquierda, una por cada forma de tomar (AGARRE.TOMAS).\n"
                 "   Cada postura: [mm que se corre la mano para que la palma descanse, y por dedo (pulgar a meñique) lado y tres dobleces, en grados]. */\n\"use strict\";\nconst MANOS_TABLA={\n")
        fh.write(",\n".join('%s:{d:%s%s%s%s}' % (k, js(v["d"]), ",y:%s,z:%s" % (v["y"], v["z"]) if "z" in v else "", ",g:" + js(v["g"]) if "g" in v else "", ",i:[\n%s]" % ",\n".join(js(x) for x in v["i"]) if "i" in v else "") for k, v in TB.items())); fh.write("\n};\n")
