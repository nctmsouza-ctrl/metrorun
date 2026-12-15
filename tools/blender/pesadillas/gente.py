# LA GENTE — diez pasajeros de cuerpo entero, cada uno con su cara, su ropa y su pose, en un solo modelo: el juego los repite por cientos sobre La Hora Punta
# y en su ola. Huesos por persona: c cuerpo, h cabeza, l/r hombro, i/d codo. Se paran en fila para que al hornear no se tapen.
from multitud import *
from piezas import _lim
SALE, PEGA = [0, 1, 2, 3, 4, 7], [0, 1, 3, 6]
HU, PU = {}, {}
for k in range(10):   # los lugares se llenan al armar
    for b, pa in zip("chlird", (None, "c", "c", "l", "c", "r")): HU["%s%d" % (b, k)] = (pa and "%s%d" % (pa, k), (k * 2.6, 0, 1))
    for b in "hid": PU["%s%d" % (b, k)] = (k * 2.6, 0, 1.3)
TRIS = 1.0; TEX = 2048; MUGRE = 0.2


def arma():
    for k, (q, i) in enumerate([("sale", i) for i in SALE] + [("pega", i) for i in PEGA]):
        P, J, r = gente(q, i); Z = J["zona"]; nom = ["%s%d" % (b, k) for b in "chlird"]; o = V((k * 2.6, 0, 0)) - V(J["pelvis"]); HU[nom[0]] = (None, tuple(o + V(J["pelvis"])))
        for n, pa, a in ((nom[1], nom[0], "neck"), (nom[2], nom[0], "l-shoulder"), (nom[3], nom[2], "l-elbow"), (nom[4], nom[0], "r-shoulder"), (nom[5], nom[4], "r-elbow")): HU[n] = (pa, tuple(o + V(J[a])))
        for n, a in ((nom[1], "head-2"), (nom[3], "l-hand"), (nom[5], "r-hand")): PU[n] = tuple(o + V(J[a]))
        W = np.zeros((len(P), 6))
        for c, zs in ((2, ["ls"]), (3, ["le", "lm"] + ["ld%d" % d for d in range(1, 6)]), (4, ["rs"]), (5, ["re", "rm"] + ["rd%d" % d for d in range(1, 6)])): W[np.isin(Z, zs), c] = 1
        ca = rampa(0.635, 0.7, T0[:, 2]) * (Z == "t"); W[:, 1] = ca; W[:, 0] = np.clip(1 - W.sum(1), 0, 1); W = alisa(W, ARISTAS, 7); t = BVHTree.FromPolygons([tuple(p) for p in P], [tuple(f) for f in QUADS]); F_ = [tuple(f) for f in QUADS]
        def regla(p, W=W, t=t, nom=nom): w = W[list(F_[t.find_nearest(p)[2]])].mean(0); return _lim({n: float(a) for n, a in zip(nom, w) if a > 0.02})
        viste("persona%d" % k, (P, J, r), k, np.ones(len(P), bool), 1250, Matrix.Translation(o), None, regla, fina=True); print("== persona", k)
    H.update(HU); L.HUESOS.update(H)
