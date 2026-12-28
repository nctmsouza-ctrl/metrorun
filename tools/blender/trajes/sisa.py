# Metrorunners · tools/blender/trajes/sisa.py — la costura de la sisa: un ribete de tela justo donde la manga entra en la chaqueta.
# La manga y la chaqueta del cuerpo son dos mallas que se cruzan, y el cruce salía dentado. El ribete sigue ese cruce, se mueve con la manga y lo tapa.
import math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import intersect_ray_tri
from taller import *

lado = lambda s: "R" if s > 0 else "L"


def _sueltas(P, T):   # a qué pieza suelta pertenece cada vértice
    _, ig = np.unique(np.round(P, 5), axis=0, return_inverse=True); ig = ig.ravel(); t = ig[T]; r = np.arange(ig.max() + 1)
    while True:
        v = r.copy(); m = r[t].min(1)
        for c in range(3): np.minimum.at(r, t[:, c], m)
        r = r[r]
        if (v == r).all(): return r[ig]


def _cruce(Q, A, B):   # puntos donde los triángulos A cortan a los B
    vs = [Vector(q) for q in Q.tolist()]; a, b = (BVHTree.FromPolygons(vs, X.tolist(), all_triangles=True) for X in (A, B)); o = []
    for i, j in a.overlap(b):
        for S, R in ((A[i], B[j]), (B[j], A[i])):
            for k in range(3):
                p, q = vs[S[k]], vs[S[(k + 1) % 3]]; h = intersect_ray_tri(*(vs[c] for c in R), q - p, p, True)
                if h is not None and 0 <= (h - p).dot(q - p) <= (q - p).length_squared: o.append(tuple(h))
    return np.array(o)


def costura(col, r=0.0055, n=48, m=6, mat="pano", lados=(1, -1)):   # n puntos en la vuelta, m lados del cordón
    G = e.G; P0, T, Q = G["P"], np.asarray(G["T"]), e.P; rz = _sueltas(P0, T); H = G["huesos"]
    caja = {k: (P0[rz == k].min(0), P0[rz == k].max(0), (rz == k).sum()) for k in np.unique(rz[T])}
    def pz(f): return max((k for k, (a, z, _) in caja.items() if f(a, z)), key=lambda k: caja[k][2])
    at = e.voc == "atleta"   # su chaleco termina en la cintura y sus mangas empiezan más adentro
    ch = T[rz[T[:, 0]] == pz(lambda a, z: a[0] < -0.15 and z[0] > 0.15 and (a[2] > 0.8 if at else a[2] < 0.9) and 1.28 < z[2] < 1.4)]
    for s in lados:
        k = pz(lambda a, z: min(a[0] * s, z[0] * s) > (0.07 if at else 0.1) and max(a[0] * s, z[0] * s) < 0.29 and a[2] < 0.76 and 1.2 < z[2] < 1.3); mg = T[rz[T[:, 0]] == k]
        X = _cruce(Q, mg, ch); X = X[X[:, 2] > 1.05]; c = np.array([np.median(X[:, 0]), (X[:, 1].min() + X[:, 1].max()) / 2, (X[:, 2].min() + X[:, 2].max()) / 2]); fi = np.arctan2(X[:, 2] - c[2], X[:, 1] - c[1])
        C_ = []
        for f in np.arange(n) * 2 * math.pi / n:   # en cada ángulo, el promedio de los cruces cercanos: la línea sale pareja aunque el cruce no lo sea
            d = np.abs((fi - f + math.pi) % (2 * math.pi) - math.pi); w = np.exp(-(d / 0.16) ** 2) + 1e-9; C_.append((X * w[:, None]).sum(0) / w.sum())
        C_ = np.array(C_)
        for _ in range(4): C_ = (np.roll(C_, 1, 0) + 2 * C_ + np.roll(C_, -1, 0)) / 4
        U = C_ - c; U /= np.linalg.norm(U, axis=1)[:, None]; ar = BVHTree.FromPolygons([tuple(q) for q in Q], np.r_[mg, ch].tolist(), all_triangles=True); sube = []
        for p, u in zip(C_, U):   # el promedio puede quedar bajo la tela: sube hasta la superficie
            h = ar.ray_cast(Vector(p + u * 0.014), Vector(-u), 0.014); sube.append(0.014 - h[3] if h[0] is not None else 0.0)
        sube = np.array(sube); C_ = C_ + U * sum(w * np.roll(sube, d) for d, w in ((-2, .1), (-1, .2), (0, .4), (1, .2), (2, .1)))[:, None] + U * 0.001
        v = np.nonzero(rz == k)[0]; j = [H.index("sh" + lado(s)), H.index("chest")]; W = np.stack([((G["J"][v] == q) * G["W"][v]).sum(1) for q in j], 1).astype(float)
        def regla(p, v=v, W=W, s=s):
            d = np.linalg.norm(Q[v] - np.array(p), axis=1); i = np.argsort(d)[:6]; w = (W[i] / (d[i, None] + 0.002)).sum(0); w /= w.sum(); return {"sh" + lado(s): float(w[0]), "chest": float(w[1])}
        f = F(); bm = f.bm; R = []
        for i in range(n):
            p = Vector(C_[i]); t = Vector(C_[(i + 1) % n] - C_[i - 1]).normalized(); u = p - Vector(c); u = (u - t * u.dot(t)).normalized(); z = t.cross(u)
            R.append([bm.verts.new(p + (u * math.cos(a) * r + z * math.sin(a) * r * 1.35)) for a in (q * 2 * math.pi / m for q in range(m))])
        for i in range(n):
            for q in range(m): bm.faces.new((R[i][q], R[i][(q + 1) % m], R[(i + 1) % n][(q + 1) % m], R[(i + 1) % n][q]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); pieza(f, col, "sh" + lado(s), mat, liso=True, prio=0.8, regla=regla)
        print("   sisa", s, len(X), "cruces · x", np.round([C_[:, 0].min(), C_[:, 0].max()], 3), "z", np.round([C_[:, 2].min(), C_[:, 2].max()], 3))


# Solo la atleta, niveles 1 y 2: en el 3 y el 4 la tapan las hombreras. En ingeniero, grafitera y cantante se probó y no gustó (parecía una manguera suelta); en el veterinario quedaba como un aro
COLOR = {"atleta": ("#1b1d20", "#1b1d20", None, None)}


def pon(voc, n):
    if voc in COLOR and COLOR[voc][n - 1]: costura(COLOR[voc][n - 1])
