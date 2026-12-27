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


class Arma:
    def __init__(s, P, I): s.P, s.I = P, I; s.t = BVHTree.FromPolygons(P.tolist(), I.tolist())
    def dist(s, p):
        h = s.t.find_nearest(Vector(p), 0.2); return h[3] if h[0] is not None else 0.2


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


def sube(a):
    """cuánto se corre la mano a lo ancho (m en z) para que el gatillo de esa arma le quede al índice"""
    if a.get("dedG") or not (a.get("giro") or a.get("gat")): return 0.0
    y, z = a.get("gat") or (0.008, -0.057); g = a.get("giro") or 0; z *= math.cos(a.get("guina") or 0); return y * math.cos(g) - z * math.sin(g) - 0.008


def derecha(P, I, a, AG):
    """a: agarre del arma. Devuelve [postura, índice en el gatillo o None, medidas]"""
    g = a.get("giro") or 0; AG = AG + np.array([0, 0, sube(a)]); giro = rot(np.array([1.0, 0, 0]), g) @ rot(np.array([0, 1.0, 0]), -(a.get("guina") or 0)); W = P @ giro.T; H = np.stack([W[:, 0], W[:, 2], -W[:, 1]], 1) + AG   # del arma a la mano (AGARRE.D)
    dx = apoya(H, I); H = H + np.array([dx, 0, 0]); A = Arma(H, I); Q = {}; pt = lambda w: (giro @ np.array(w))[[0, 2, 1]] * [1, 1, -1] + AG + np.array([dx, 0, 0])
    gat = not a.get("dedG"); prev = []
    if gat: BLANDO[3] = 0.72   # el dedo medio va apretado bajo el guardamonte
    for d in ((3, 4, 5) if gat else (2, 3, 4, 5)):
        Q[d] = cierra(A, d, JUNTA[d], otros=()); prev.append((d, Q[d]))
    if gat and Q[3][2] < G(20) and Q[4][2] > G(35): Q[3] = [Q[3][0]] + Q[4][1:]; prev[0] = (3, Q[3])   # el guardamonte lo dejó estirado: se cierra igual que el anular, aunque lo roce
    if gat:
        if Q[3][2] > G(75): Q[3] = [Q[3][0], Q[3][1], G(58), min(Q[3][3], G(38))]; prev[0] = (3, Q[3])
        for n in (1, 2):   # el que no encontró empuñadura que lo pare sigue al de al lado, sin hacerse un puño
            q, v = Q[3 + n], Q[2 + n]; Q[3 + n] = [q[0]] + [min(q[f], v[f] + G(8)) for f in (1, 2, 3)]; prev[n] = (3 + n, Q[3 + n])
    tr = None; falta = 0
    if gat:
        Q[2] = busca(A, 2, [G(2), G(8), G(12), G(6)], pt((0.021, 0.034, -0.085)), otros_de(prev[:1]), toca=0.5, lims=[(-20, 20), (-34, 60), (0, 80), (0, 50)], desde=[(2, 8, 12, 6), (0, -30, 5, 5), (10, -32, 10, 5), (-10, -30, 20, 10)])
        BLANDO[2] = 0.7; m = None; gy, gz = a.get("gat") or (0.008, -0.057)
        for w in ((0.002, gy, gz), (0.002, gy - 0.004, gz + 0.008), (0.002, gy - 0.008, gz), (0.002, gy + 0.004, gz - 0.008), (0.024, gy, gz)):   # si el gatillo no se alcanza, un poco más allá; al final, el costado
            q = busca(A, 2, [G(0), G(30), G(45), G(22)], pt(w), (), toca=0, desde=[(0, -8, 12, 8), (0, -20, 30, 25), (0, 0, 25, 15), (8, -10, 30, 15), (-8, -10, 30, 15)], lims=[(-20, 20), (-28, 60), (0, 95), (0, 60)])
            c = cadena(2, q); e = float(np.linalg.norm(c[2] + (c[3] - c[2]) * 0.6 - pt(w))) + max(0.0, G(-32) - q[1])   # un dedo doblado hacia atrás no sirve
            if m is None or e < m - (0.012 if w[0] > 0.01 else 0.001): m, tr, falta = e, q, e   # de lado, solo si de verdad no llega
            if m < 0.0015: break
        Q[1] = busca(A, 1, [G(0), G(25), G(5), G(5)], pt((-0.022, 0.03, -0.035)), otros_de(prev[:1]), toca=0.8, lims=PULGAR)
        if min(choca(A, 1, Q[1])[1:]) < -0.003:   # cuello ancho: la raíz del pulgar se aprieta contra la empuñadura y la yema cruza al otro costado
            BLANDO[1] = 0.45; Q[1] = busca(A, 1, [G(-10), G(20), G(25), G(25)], pt((-0.026, 0.012, -0.022)), otros_de(prev[:1]), toca=0.5, lims=PULGAR, desde=[(-10, 20, 25, 25), (-30, 40, 30, 30), (-30, 10, 45, 40), (10, 50, 20, 20), (-20, 60, 10, 40)])
        BLANDO.clear()
    else: Q[1] = busca(A, 1, [G(-8), G(45), G(22), G(32)], None, otros_de(prev[:2]), toca=1.2, wp=0.05, lims=PULGAR)
    return red(dx, Q), tr and [int(round(math.degrees(x))) for x in tr], medir(A, Q), 1000 * falta


def izquierda(P, I, a, M, AI):
    """M: giro mano -> arma de esa toma (3x3). Se resuelve en espejo, con la mano derecha"""
    c = np.array(a["c"]); H = (P - c) @ M; H[:, 0] *= -1; H = H + AI; J = I[:, ::-1]
    Tq = H[J]; J = J[((Tq.min(1) < AI + 0.16) & (Tq.max(1) > AI - 0.16)).all(1)]   # solo lo que queda cerca de la mano
    dx = apoya(H, J); H = H + np.array([dx, 0, 0]); A = Arma(H, J); Q = {}
    for d in (2, 3, 4, 5): Q[d] = cierra(A, d, JUNTA[d] * 0.8)
    Q[1] = busca(A, 1, [G(-4), G(30), G(8), G(12)], None, otros_de([(2, Q[2]), (3, Q[3])]), toca=1.0, wp=0.05, lims=PULGAR)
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
        a = D["armas"][id]; P, I = lee("a_" + id)[:2]; r = {}; r["d"], tr, m, falta = derecha(P, I, a, AG); txt = [id, "der", m]
        if tr: r["g"] = tr
        if sube(a): r["z"] = round(1000 * sube(a), 1)
        if a.get("c"):
            if a.get("tomas") == "cuerda": P, I = varilla(a["c"], 0.004)   # la cuerda es demasiado delgada en la malla
            t = D["tomas"][a.get("tomas") or "guardamano"]; r["i"] = []; ms = []
            for M in t: q, m2 = izquierda(P, I, a, np.array(M), AI); r["i"].append(q); ms.append(m2)
            txt += ["izq", "peor %.1f mm" % max(x[0] for x in ms), "dedos", [x[1] for x in ms]]
        print(*txt, 'gatillo a %.1f mm' % falta if tr else '', flush=True); return id, r
    import multiprocessing as mp
    globals()["una"] = una
    with mp.get_context("fork").Pool() as p: TB = dict(p.map(una, solo or list(D["armas"]), chunksize=1))
    js = lambda v: json.dumps(v, separators=(",", ":"))
    with open(sal if not solo else os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), "manos-prueba.js"), "w") as fh:
        fh.write("/* Metrorunners · js/juego/manos-tabla.js — posturas de los dedos por arma. Lo escribe tools/blender/manos_poses.py: no editar a mano.\n"
                 "   d: mano derecha · z: mm que se corre a lo ancho de la mano · g: índice en el gatillo · i: mano izquierda, una por cada forma de tomar (AGARRE.TOMAS).\n"
                 "   Cada postura: [mm que se corre la mano para que la palma descanse, y por dedo (pulgar a meñique) lado y tres dobleces, en grados]. */\n\"use strict\";\nconst MANOS_TABLA={\n")
        fh.write(",\n".join('%s:{d:%s%s%s%s}' % (k, js(v["d"]), ",z:%s" % v["z"] if "z" in v else "", ",g:" + js(v["g"]) if "g" in v else "", ",i:[\n%s]" % ",\n".join(js(x) for x in v["i"]) if "i" in v else "") for k, v in TB.items())); fh.write("\n};\n")
