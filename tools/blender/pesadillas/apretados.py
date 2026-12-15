# LOS APRETADOS — tres pasajeros fundidos hombro con hombro y atravesados por un pasamanos del metro. 2,2 m; cuatro piernas para los tres.
# Cada cuerpo cuelga de su propio hueso (toL, toC, toR): si muere el del medio, el juego esconde una parte y quedan dos mitades cojas.
# Cuerpos de la malla humana real (anatomia.py), ropa con simulación de tela y seis cabezas (elenco.py): cada individuo muestra tres distintas.
# Huesos que empiezan con x: detalle que sigue a su padre (cabezas, mandíbulas, dedos, telas); no cuentan para la caída.
import elenco
from caras import *
from piezas import _lim
from mathutils.kdtree import KDTree
CU = {"L": (-0.42, 0.0, -0.03), "C": (0.0, -0.05, 0.1), "R": (0.42, 0.0, 0.0)}
HU = {"hips": (None, (0, 0, 1.0)), "barra": ("hips", (0, 0, 1.46))}
for n, (x, y, al) in CU.items():
    HU["to" + n] = ("hips", (x, y, 1.02 + al)); HU["ab" + n] = ("to" + n, (x, y + 0.01, 1.2 + al)); HU["pe" + n] = ("ab" + n, (x, y, 1.38 + al)); HU["cu" + n] = ("pe" + n, (x, y + 0.016, 1.655 + al)); HU["ca" + n] = ("cu" + n, (x, y + 0.052, 1.761 + al))
BR = {"L": ((-0.627, 0.02, 1.51), (-0.765, -0.01, 1.2), (-0.785, 0.15, 0.93)), "R": ((0.627, 0.02, 1.54), (0.765, -0.01, 1.22), (0.785, 0.15, 0.95))}
MANO = {"L": ("wrL", -1), "R": ("wrR", 1)}
for n, (a, b, c) in BR.items():
    s = -1 if n == "L" else 1; HU["sh" + n] = ("pe" + n, a); HU["el" + n] = ("sh" + n, b); HU["wr" + n] = ("el" + n, c)
    HU["xd" + n] = ("wr" + n, (c[0], c[1] + 0.035, c[2] - 0.095)); HU["xe" + n] = ("xd" + n, (c[0], c[1] + 0.04, c[2] - 0.135)); HU["xp" + n] = ("wr" + n, (c[0] - s * 0.005, c[1] + 0.05, c[2] - 0.04))
PIE = [(-0.53, 0.05), (-0.25, -0.05), (0.25, 0.05), (0.53, -0.04)]
for k, (x, y) in enumerate(PIE):
    pa = "toL" if k < 2 else "toR"; cx = -0.42 if k < 2 else 0.42; HU["th%d" % k] = (pa, (cx + (x - cx) * 0.95, y * 0.5, 0.95)); HU["kn%d" % k] = ("th%d" % k, (x, y + 0.045, 0.52)); HU["an%d" % k] = ("kn%d" % k, (x * 1.03, y - 0.02, 0.1))
NC = len(elenco.CARAS); LUG = [(-1.05 + 0.42 * i, 1.25, 1.76) for i in range(NC)]   # las cabezas se arman aparte, en fila; el juego las cuelga de caL, caC y caR
for i, c in enumerate(LUG): HU["x_c%d" % i] = ("hips", c); HU["x_m%d" % i] = ("x_c%d" % i, (c[0], c[1] + 0.02, c[2] + 0.01))
TELAS = {"xt0": ("toC", (-0.13, 0.11, 1.0)), "xt1": ("toC", (0.13, 0.11, 1.0)), "xt2": ("toC", (0.0, -0.17, 1.0)), "xt3": ("toL", (-0.44, -0.12, 0.97)), "xt4": ("toR", (0.44, 0.15, 0.99)), "xt5": ("peC", (0.0, 0.17, 1.5))}
HU.update(TELAS); HU.update({k + "b": (k, (p[0], p[1], p[2] - 0.2)) for k, (pa, p) in TELAS.items() if k < "xt3"})
HU.update({"xu0": ("abL", (-0.25, 0, 1.25)), "xu1": ("abR", (0.25, 0, 1.28)), "xqL": ("abL", (-0.45, 0.1, 1.17)), "xqC": ("abC", (0.05, 0.1, 1.25)), "xqR": ("peR", (0.47, 0.1, 1.4)), "xba": ("peC", (0, -0.06, 2.26)), "xgL": ("peC", (-0.205, -0.1, 2.18)), "xgR": ("peC", (0.205, -0.1, 2.18))})   # carne de unión y manos aferradas
PU = {"caL": (-0.42, 0.06, 1.93), "caC": (0, 0.01, 2.06), "caR": (0.42, 0.06, 1.96), "barra": (0.9, 0, 1.46), "wrL": (-0.785, 0.2, 0.82), "wrR": (0.785, 0.2, 0.84)}
for k in range(4): PU["an%d" % k] = (HU["an%d" % k][1][0], HU["an%d" % k][1][1] + 0.14, 0.03)
TEX, TRIS = 2048, 1.0
CALIDAD = float(os.environ.get("FINO", "1"))
TOR = {n: ["to" + n, "ab" + n, "pe" + n, "cu" + n] for n in "LCR"}


def aprieta(P, n):
    """los costados que se tocan se aplastan uno contra otro"""
    P = P.copy(); lim = 0.235
    if n == "L": q = P[:, 0] + lim; P[:, 0] = np.where(q > -0.03, -lim - 0.03 + 0.03 * np.tanh((q + 0.03) / 0.06), P[:, 0])
    elif n == "R": q = lim - P[:, 0]; P[:, 0] = np.where(q > -0.03, lim + 0.03 - 0.03 * np.tanh((q + 0.03) / 0.06), P[:, 0])
    return P


def cuadros(a, b, c, paso=0.07):
    """camisa a cuadros: franjas a lo ancho y a lo alto, con su hilo claro"""
    def f(P, N, C):
        u, v = P[:, 0] / paso, P[:, 2] / paso; fr = lambda t, w: rampa(w + 0.03, w, np.abs((t % 1) - 0.5)); C = tinte(C, b, 0.55 * fr(u, 0.24)); C = tinte(C, b, 0.55 * fr(v, 0.24)); return tinte(C, c, 0.5 * np.maximum(fr(u + 0.5, 0.03), fr(v + 0.5, 0.03)))
    return f


def costura(Q, x0=None, z=(), an=0.0045):
    """tapeta con botones al frente y bastillas"""
    d = np.zeros(len(Q))
    for zz in z: d = d - 0.0022 * np.exp(-((Q[:, 2] - zz) / 0.0022) ** 2)
    if x0 is not None: fr = Q[:, 1] > 0.02; d = d + fr * (0.0024 * rampa(0.019, 0.016, np.abs(Q[:, 0] - x0)) - 0.002 * np.exp(-((np.abs(Q[:, 0] - x0) - 0.0125) / 0.0012) ** 2))
    return d


def cuello_camisa(n, J, col, sem, abre_=0.5):
    """cuello de camisa con sus dos puntas, levantado y torcido"""
    c = J["neck"]; f = F(); bm = f.bm; R = []; N_ = 22
    for i in range(N_ + 1):
        a = -math.pi + 2 * math.pi * i / N_; fr = math.cos(a); a2 = a * (1 - 0.07 * abs_(a)); r = 0.079 + 0.006 * math.sin(a * 3 + sem); p = Vector((c[0] + math.sin(a2 + math.pi) * -r, c[1] - 0.002 + -math.cos(a2) * -r * 1.0, c[2] - 0.012 - 0.03 * max(0, math.cos(a2)))); u = Vector((p.x - c[0], p.y - c[1], 0)).normalized(); pico = math.exp(-((abs(a) - 0.42) / 0.2) ** 2)
        R.append([bm.verts.new(p + q) for q in (Vector((0, 0, -0.012)), u * 0.004 + Vector((0, 0, 0.03)), u * 0.012 + Vector((0, 0, 0.037)), u * (0.024 + 0.006 * pico) + Vector((0, 0, 0.004 - 0.032 * pico)), u * (0.017 + 0.006 * pico) + Vector((0, 0, 0.003 - 0.032 * pico)), u * 0.007 + Vector((0, 0, 0.024)))])

    for i, (a, b) in enumerate(zip(R, R[1:])):
        if i in (0, N_ - 1) and abre_: continue   # abierto al frente
        for j in range(5): bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); g = L._evalua(bm, [("SUBSURF", dict(levels=2, render_levels=2))]); f.bm = None; Q, N = datos(g); pon(g, Q + N * (0.0022 * ruido(Q, 42, (sem, 1, 1)))[:, None]); Q, N = datos(g); bmesh.ops.recalc_face_normals(g, faces=g.faces); return parte("cuelloR" + n, g, 260, col(Q, N, 0 * Q[:, 0]), r_fijo("pe" + n), "tela", 1.0)


def abs_(a): return 1 if abs(a) < 0.35 else 0


def r_cuerpo(n, P, Z):
    """pesos por parte del cuerpo y no por cercanía: con el brazo colgando, el costado queda al lado del brazo y al levantarlo se estiraba como membrana.
    Se reparten sobre el cuerpo, se funden caminando por la piel (hombro, codo) y cada punto de ropa copia al trozo de cuerpo que tapa"""
    B = TOR[n] + (["sh" + n, "el" + n, "wr" + n] if n != "C" else []); W = np.zeros((len(P), len(B))); tr = r_auto(TOR[n], 0.045)
    for i, z in enumerate(Z):
        if z[0] in "lr" and len(z) > 1 and z[1] in "semd":
            if n == "C" or z[0] != n.lower(): W[i, 2] = 1   # brazos en alto (aferrados al fierro) o el brazo fundido con el vecino: van con el pecho
            else: W[i, 4 + {"s": 0, "e": 1, "m": 2, "d": 2}[z[1]]] = 1
        else:
            for h, w in tr(Vector(P[i])).items(): W[i, B.index(h)] = w
    W = alisa(W, ARISTAS, 10); W /= W.sum(1)[:, None]; kd = KDTree(len(P))
    for i, p in enumerate(P): kd.insert(Vector(p), i)
    kd.balance()
    def f(p):
        c = kd.find_n(p, 4); o = np.zeros(len(B))
        for q, i, d in c: o += W[i] * math.exp(-(d - c[0][2]) / 0.008)
        o /= o.sum(); return _lim({B[k]: float(w) for k, w in enumerate(o) if w > 0.004})
    return f


def torso(n, ROPA, PANT):
    x, y, al = CU[n]; t = np.array((x, y, al)); s = -1 if n == "L" else 1; art = {"tronco": t}; J0 = base("m")[1]; lados = "lr"
    if n == "C":   # brazos en alto, colgado del fierro
        for q, l in ((-1, "l"), (1, "r")): art.update({l + "-shoulder": (q * 0.185, y - 0.01, 1.70), l + "-elbow": (q * 0.29, y - 0.02, 1.95), l + "-hand": (q * 0.205, -0.10, 2.185), l + "-hand-dir": (0.0, 0.12, 1), l + "-hand-dorso": (0, -1, 0.1)})
        ded = {"l": (1.42, 0.8), "r": (1.5, 0.85)}
    else:
        l, o = ("l", "r") if n == "L" else ("r", "l"); a, b, c = BR[n]; art.update({l + "-shoulder": a, l + "-elbow": b, l + "-hand": c, l + "-hand-dir": (0, 0.32, -1), l + "-hand-dorso": (s, 0.15, 0.0)}); k0 = 0 if n == "L" else 2
        for k, l2 in ((k0, "l"), (k0 + 1, "r")): art.update({l2 + "-upper-leg": HU["th%d" % k][1], l2 + "-knee": HU["kn%d" % k][1], l2 + "-ankle": HU["an%d" % k][1]})
        ded = {l: (0.28, 0.15)}
    P, J = postura("m", art, ded, brazo=1.0 if n != "C" else 0.93); P = aprieta(P, n); Z = J["zona"]; peso = r_cuerpo(n, P, Z); z = P[:, 2]; nk = J["neck"]; T = T0; interior = np.isin(Z, [{"L": "r", "R": "l"}.get(n, "?") + q for q in "se"]) if n != "C" else np.zeros(NV, bool)
    cerca_cuello = np.linalg.norm((P - nk) * (1, 1, 0.8), axis=1); brazos = np.isin(Z, ["ls", "le", "rs", "re"]); mano_ = {l: np.linalg.norm(P - J[l + "-hand"], axis=1) for l in lados}
    # ---- camisa, chaleco o parka
    zona = np.isin(Z, ["t", "ls", "le", "rs", "re", "lu", "ru"]) & (z > 0.965 + al * 0.5) & ~interior & (T[:, 2] < 0.695 - 0.3 * np.clip(T[:, 1] - 0.03, 0, 1)) & ~((Z == "t") & (cerca_cuello < 0.07))
    for l in lados: zona &= mano_[l] > 0.02
    zc = nk[2] - 0.05; puño = lambda Q: np.max([rampa(0.085, 0.05, np.linalg.norm(Q - J[l + "-hand"], axis=1)) for l in lados], 0)
    fijo = lambda Q: np.maximum.reduce([rampa(zc - 0.03, zc + 0.005, Q[:, 2]) * (np.abs(Q[:, 0] - x) < 0.15), 0.9 * rampa(1.02 + al * 0.5, 0.985 + al * 0.5, Q[:, 2]) * (np.abs(Q[:, 0] - x) < 0.25), puño(Q), 0.6 * rampa(0.3, 0.235, np.abs(Q[:, 0])) * (n != "C") * (Q[:, 2] < 1.6)])
    tela_ = cuelga_ropa(P, QUADS, zona, aire={"L": 0.013, "C": 0.022, "R": 0.02}[n], holgura={"L": 0.22, "C": 0.24, "R": 0.2}[n], rigidez=5, dobla={"L": 0.03, "C": 0.1, "R": 0.06}[n], pasos=int(55 * CALIDAD), fijo=fijo)
    ho = {"L": [((-0.47, 0.17, 1.17), 0.075), ((-0.74, 0.0, 1.22), 0.04)], "C": [((0.07, 0.12, 1.2), 0.07), ((-0.28, -0.02, 1.93), 0.035)], "R": [((0.5, 0.2, 1.42), 0.062), ((0.33, 0.17, 1.13), 0.05), ((0.76, 0.0, 1.24), 0.045)]}[n]
    roto = lambda Q, m=0.0: np.max([r - m - np.linalg.norm((Q - np.array(c)) * (1, 0.7, 0.62), axis=1) + 0.03 * ruido(Q, 22, (1, 2, 3)) + 0.016 * ruido(Q, 75) for c, r in ho], 0)
    rompe(tela_, lambda Q: roto(Q)); dobladillo(tela_)
    post = {"L": lambda Q, N: costura(Q, x + 0.005, (1.0,)), "C": lambda Q, N: 0.004 * np.sin((Q[:, 2] + 0.01 * ruido(Q, 8)) * 2 * math.pi / 0.085) * (np.abs(Q[:, 0]) < 0.2) + costura(Q, 0.0, ()), "R": lambda Q, N: 0.0017 * np.abs(np.sin(Q[:, 0] * 210 + 4 * Q[:, 1])) + 0.0012 * np.sin(Q[:, 2] * 700)}[n]
    col = ROPA[n]; borde = lambda Q, N, h: tinte(tinte(col(Q, N, h), "#2c0b0a", 0.8 * rampa(0.13, 0.045, np.abs(np.abs(Q[:, 0]) - 0.235) + 0.05 * ruido(Q, 13) + 0.02 * ruido(Q, 50)) * (Q[:, 2] < 1.72)), "#3a0d0d", 0.75 * rampa(-0.035, -0.004, roto(Q))); hs = TOR[n] + (["sh" + n, "el" + n, "wr" + n] if n != "C" else [])
    prenda("ropa" + n, tela_, {"L": 2500, "C": 2500, "R": 2500}[n], borde, peso, {"L": "lona", "C": "parka", "R": "lana"}[n], 1.0, n=1, post=post, sem=ord(n) % 7, trama={"L": 1.0, "C": 0.8, "R": 0.7}[n])
    if n == "L": cuello_camisa(n, J, col, 1.0)
    else: cuello_tejido(n, J, col)
    # ---- piel a la vista: cuello, panza y brazo por los rotos, manos
    desnudo("cuello" + n, P, usa_cuello() & (np.abs(P[:, 0] - x) < 0.13), 420, r_auto(["pe" + n, "cu" + n, "ca" + n], 0.035), sem=ord(n) % 5, prio=1.1, flaco=1.0)
    piel_ = roto(P, -0.075) > 0
    def costillas(Q, N):
        d = np.zeros(len(Q)); c = np.array(ho[0][0]); m = rampa(0.14, 0.06, np.linalg.norm(Q - c, axis=1)); return m * (0.007 * np.abs(np.sin((Q[:, 2] + 0.35 * np.abs(Q[:, 0] - x)) * math.pi / 0.032)) - 0.006)
    desnudo("piel" + n, P, piel_ & ~np.isin(Z, ["lm", "rm"]), 480, lambda p, n=n, q=peso, x=x: {"xq" + n: 1.0} if abs(p.x - x) < 0.2 and p.z < 1.6 else q(p), sem=3 + ord(n) % 5, post=costillas, rojo="#7a1f1d")
    for l, q in (("l", -1), ("r", 1)):
        if (n == "L" and l == "r") or (n == "R" and l == "l"): continue
        zm = (mano_[l] < 0.085) | np.isin(Z, [l + "m"] + [l + "d%d" % k for k in range(1, 6)])
        if n == "C": desnudo("manoC" + l, P, zm, 800, r_fijo("xgL" if l == "l" else "xgR"), sem=q + 6, prio=1.1, n=2, flaco=1.2, post=garras(J, l))
        else:
            w = ["el" + n, "wr" + n]; dj = np.array([J[l + "-finger-%d-1*" % k] for k in (2, 3, 4, 5)]).mean(0); dm = np.array([J[l + "-finger-%d-2*" % k] for k in (2, 3, 4, 5)]).mean(0); pj = J[l + "-finger-1-1*"]; ej = Vector(dm - dj).normalized()
            pulg = BVHTree.FromPolygons([tuple(p) for p in P], [c for c in QUADS if Z[c[0]] == l + "d1"]); HU["xd" + n] = (HU["xd" + n][0], tuple(dj)); HU["xe" + n] = (HU["xe" + n][0], tuple(dm)); HU["xp" + n] = (HU["xp" + n][0], tuple(pj)); H.update(HU); L.HUESOS.update(H)
            def reg(p, n=n, dj=Vector(dj), dm=Vector(dm), ej=ej, wr=Vector(J[l + "-hand"]), pulg=pulg):
                if pulg.find_nearest(p)[3] < 0.004: return {"xp" + n: 1.0}
                a = (p - dj).dot(ej); b = (p - dm).dot(ej); w1 = ss(-0.008, 0.012, a); w2 = ss(-0.006, 0.008, b); we = ss(0.03, -0.01, (p - wr).dot(ej)); return _lim({"el" + n: we, "wr" + n: (1 - we) * (1 - w1), "xd" + n: w1 * (1 - w2) * (1 - we), "xe" + n: w1 * w2 * (1 - we)})
            desnudo("mano" + n, P, zm, 1150, reg, sem=q + 2, prio=1.35, n=2, flaco=1.2, post=garras(J, l))
    if n == "C": return P, J
    # ---- pantalones y zapatos
    k0 = 0 if n == "L" else 2; zona = np.isin(Z, ["t", "lu", "lk", "ru", "rk"]) & (z < 1.08 + al) & (z > 0.085)
    fijo = lambda Q: np.maximum(rampa(1.0 + al, 1.05 + al, Q[:, 2]), 0.85 * rampa(0.15, 0.11, Q[:, 2])); pn = cuelga_ropa(P, QUADS, zona, aire=0.014, holgura=0.22, rigidez=5, dobla=0.05, pasos=int(55 * CALIDAD), fijo=fijo, previo=lambda Q, N: Q * (1, 1, 1) - np.stack([0 * Q[:, 0], 0 * Q[:, 0], 0.03 * rampa(0.45, 0.12, Q[:, 2])], 1))
    kr = k0 + (1 if n == "L" else 0); kn = np.array(HU["kn%d" % kr][1]) + (0, 0.06, 0.02); rr = lambda Q, m=0.0: 0.062 - m - np.linalg.norm((Q - kn) * (1, 0.6, 0.8), axis=1) + 0.026 * ruido(Q, 24, (4, 4, 4)) + 0.014 * ruido(Q, 80); rompe(pn, rr); dobladillo(pn)
    ks = [k0, k0 + 1]; hp = ["to" + n] + [h + str(k) for k in ks for h in ("th", "kn", "an")]
    def rp(p):
        """cada pierna con sus huesos: la de al lado no tira de esta"""
        k = ks[0] if p.x < (HU["th%d" % ks[0]][1][0] + HU["th%d" % ks[1]][1][0]) / 2 else ks[1]; w = ss(0.86, 1.0, p.z); o = RP[k](p); return _lim({**{h: v * (1 - w) for h, v in o.items()}, "to" + n: w})
    RP = {k: r_auto(["th%d" % k, "kn%d" % k, "an%d" % k], 0.035) for k in ks}; cp = PANT[n]
    prenda("pant" + n, pn, 2300, lambda Q, N, h: tinte(cp(Q, N, h), "#8f8674", 0.5 * rampa(-0.02, -0.003, rr(Q))), rp, "mezclilla" if n == "L" else "tela", 0.95, n=1, post=lambda Q, N: -0.0022 * np.exp(-((np.abs(Q[:, 1] - np.interp(Q[:, 2], [0.1, 0.5, 0.95], [0.03, 0.04, 0.02]))) / 0.0025) ** 2), sem=k0 + 2)
    desnudo("rodilla" + n, P, rr(P, -0.085) > 0, 320, rp, sem=8, rojo="#6a1a18")
    for k, l in zip(ks, "lr"): zapato_real(k, P, Z, l, n)
    return P, J





def garras(J, l):
    """nudillos, tendones y uñas largas y quebradas"""
    puntas = [(J[l + "-finger-%d-4*" % k], J[l + "-finger-%d-3*" % k]) for k in range(1, 6)]; nud = [J[l + "-finger-%d-%d*" % (k, j)] for k in range(2, 6) for j in (1, 2)]
    def f(Q, N):
        d = np.zeros(len(Q))
        for p in nud: d = d + 0.0026 * np.exp(-(np.linalg.norm(Q - p, axis=1) / 0.0105) ** 2)
        for a, b in puntas: u = (a - b) / np.linalg.norm(a - b); t = (Q - a) @ u; d = d + 0.006 * rampa(-0.004, 0.012, t) * (np.linalg.norm(Q - a, axis=1) < 0.03) - 0.0016 * (np.linalg.norm(Q - (a + b) / 2, axis=1) < 0.016)
        for k in range(2, 6): d = d + 0.0016 * np.exp(-(lejos(Q, [J[l + "-hand"], J[l + "-finger-%d-1*" % k]]) / 0.0075) ** 2)
        return d
    return f


def zapato_real(k, P, Z, l, n):
    """zapato calzado sobre el pie real: capellada, suela con canto, costuras y cordones"""
    an = np.array(HU["an%d" % k][1]); zn = (Z == l + "k") & (P[:, 2] < 0.16) | (np.linalg.norm(P - an, axis=1) < 0.07); pie = P[zn]; cx, cy = pie[:, 0].mean(), pie[:, 1].mean(); y0, y1 = pie[:, 1].min(), pie[:, 1].max(); bota = k in (0, 3); col = ("#2b2019", "#3a3c40", "#201c1b", "#4a3a2a")[k]; f = F(16); L_ = y1 - y0
    an_ = lambda u: np.interp(u, [0, 0.2, 0.45, 0.72, 0.9, 1.0], [0.031, 0.037, 0.035, 0.047, 0.04, 0.022]); al_ = lambda u: np.interp(u, [0, 0.2, 0.42, 0.65, 0.88, 1.0], [0.07, 0.085, 0.085, 0.052, 0.04, 0.03]); R = []; bm = bmesh.new()
    for i in range(19):
        u = i / 18; y = y0 - 0.006 + (L_ + 0.018) * u; w, h = float(an_(u)), float(al_(u)); e_ = 0.45 if i in (0, 18) else 1; fila = []
        for j in range(16): a = 2 * math.pi * j / 16; c, s_ = math.cos(a), math.sin(a); zz = 0.02 + (h * (max(0, s_) ** 0.8) if s_ > 0 else 0); fila.append(bm.verts.new((cx + w * e_ * 1.12 * math.copysign(abs(c) ** 0.75, c) * (1 - 0.25 * max(0, s_)), y, zz * (e_ if s_ > 0 else 1))))
        R.append(fila)
    for a, b in zip(R, R[1:]):
        for j in range(16): bm.faces.new((a[j], a[(j + 1) % 16], b[(j + 1) % 16], b[j]))
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); f.bm = bm; f.tubo([tuple(an + (0, -0.005, -0.03)), tuple(an + (0, -0.008, 0.02 if not bota else 0.06))], [0.047, 0.05])
    b = L._evalua(f.bm, [("REMESH", dict(mode="VOXEL", voxel_size=0.0042, use_smooth_shade=True)), ("SMOOTH", dict(factor=0.5, iterations=4))]); Q, N = datos(b); u = (Q[:, 1] - y0) / L_; su = Q[:, 2] < 0.022
    d = 0.0035 * su + 0.002 * np.exp(-((Q[:, 2] - 0.021) / 0.002) ** 2) * -1 - 0.0024 * np.exp(-((u - 0.7 + 0.5 * np.abs(Q[:, 0] - cx)) / 0.012) ** 2) + 0.0022 * (cresta(Q, (25, 60, 30), (k, 1, 1)) - 0.3) * rampa(0.9, 0.5, u) - 0.003 * (Q[:, 2] < 0.012) * (np.sin(Q[:, 1] * 320) > 0.3)
    for j in range(5): yy = y0 + L_ * (0.44 + 0.055 * j); d = d + 0.0038 * np.exp(-((Q[:, 1] - yy - 0.12 * np.abs(Q[:, 0] - cx)) / 0.0032) ** 2) * (np.abs(Q[:, 0] - cx) < 0.022) * (N[:, 2] > 0.3)
    Q2 = Q + N * d[:, None]; Q2[:, 2] = np.maximum(Q2[:, 2], 0.0015); pon(b, Q2); C = np.tile(rgb(col), (len(Q), 1)); C = tinte(C, "#0e0c0b", 0.5 * rampa(-0.2, 0.4, ruido(Q, 18, (k, 2, 2)))); C = tinte(C, "#8a7a66", 0.3 * rampa(0.15, 0.5, ruido(Q, 45, (k, 0, 1))) * rampa(0.7, 0.95, u)); C = tinte(C, "#191716" if k != 1 else "#a9a498", su * 0.9)
    C = tinte(C, "#b5ad9c", 0.6 * (d > 0.003) * ~su * (N[:, 2] > 0.3)); C = tinte(C, "#3d3327", 0.75 * rampa(0.05, 0.01, Q[:, 2] + 0.03 * ruido(Q, 25))); parte("zapato%d" % k, b, 460, np.clip(C, 0, 1), r_auto(["kn%d" % k, "an%d" % k], 0.02) if bota else r_fijo("an%d" % k), "cuero", 0.9)


def mancha_union(Q):
    """hasta dónde trepa la carne sobre la ropa, 0..1: un lomo en la juntura con raíces que se ramifican"""
    w = Q + 0.03 * np.stack([ruido(Q, 7, (k, 2, 1)) for k in (1, 5, 9)], 1); an = 0.035 + 0.02 * ruido(Q, 5, (3, 3, 3)) + 0.115 * cresta(w, (3, 3, 11), (5, 1, 2), 2.6, 1.6) + 0.06 * cresta(w, (8, 8, 19), (1, 7, 2), 2.6, 1.8); d = np.abs(np.abs(Q[:, 0]) - 0.235)
    return np.clip(1 - d / np.clip(an, 0.01, 1), 0, 1) * rampa(0.95, 1.0, Q[:, 2]) * rampa(1.74, 1.66, Q[:, 2])


def piel_union(Q, N, sem, m):
    d, ve, g = piel_esculpe(Q, N, sem, venas=2.2, flaco=1.5); ten = cresta(Q + 0.015 * ruido(Q, 8)[:, None], (16, 16, 34), (sem, 1, 2), 2.2, 2); d = d + 0.004 * (ten - 0.3) + 0.004 * ruido(Q, 24)
    C = piel_color(Q, N, sem, ve, g, a="#a88a7e", b="#84574f", rojo="#82292a"); C = tinte(C, "#5c1516", 0.7 * rampa(0.4, 0.75, 1 - ten) * 0.8); return d, tinte(C, "#4a0f11", 0.85 * rampa(0.3, 0.06, m))


def union():
    """carne que los une: crece por encima de la ropa desde la juntura, pegada a ella, y un lomo hinchado la remata por delante y por detrás"""
    for n in "LCR":   # sobre cada prenda: la misma tela simulada, levantada donde trepa la carne
        src = next(p for p in L.PARTES if p.nombre == "ropa" + n); bm = src.alta.copy(); Q, N = datos(bm); m = mancha_union(Q); N = alisa(N, aristas(bm), 4); N /= np.linalg.norm(N, axis=1)[:, None].clip(1e-6); Q2 = alisa(Q, aristas(bm), 6) + N * (-0.007 + 0.021 * rampa(0.0, 0.42, m))[:, None]; pon(bm, Q2)
        bmesh.ops.delete(bm, geom=[v for v, k in zip(bm.verts, m) if k <= 0.0], context="VERTS"); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS"); m = m[m > 0.0]; bm.verts.ensure_lookup_table(); Q, N = datos(bm); m = mancha_union(Q); d, C = piel_union(Q, N, 4 + ord(n) % 3, m); pon(bm, Q + N * d[:, None])
        parte("carne" + n, bm, 1500 if n == "C" else 900, np.clip(C, 0, 1), src.regla, "carne", 1.1, rayo=0.012)
    for s, a, b in ((-1, "L", "C"), (1, "R", "C")):
        f = F(12); x = s * 0.235; pr = []
        for l, sg in ((1, 1), (-1, -1)):
            T_ = [BVHTree.FromBMesh(p.alta) for p in L.PARTES if p.nombre in ("ropa" + a, "ropa" + b)]; pts = []
            for k in range(9):
                z = 0.99 + 0.076 * k; ys = [h[0].y * sg for t in T_ for dx in (-0.02, 0.02) for h in [t.ray_cast(Vector((x + dx, sg * 0.6, z)), Vector((0, -sg, 0)), 0.7)] if h[0] is not None]; pts.append((x + 0.014 * math.sin(k * 1.9 + s + sg), sg * ((min(ys) if ys else 0.1) - 0.012), z))
            f.tubo(pts, [0.02, 0.034, 0.042, 0.036, 0.045, 0.038, 0.046, 0.038, 0.022])
        f.tubo([(x + s * 0.11, -0.05, 1.555), (x + s * 0.04, -0.01, 1.62), (x - s * 0.05, 0.0, 1.665), (x - s * 0.1, -0.02, 1.675)], [0.026, 0.044, 0.036, 0.02])
        bm = L._evalua(f.bm, [("REMESH", dict(mode="VOXEL", voxel_size=0.0046, use_smooth_shade=True)), ("SMOOTH", dict(factor=0.6, iterations=14))]); Q, N = datos(bm); d, C = piel_union(Q, N, 6 + s, np.ones(len(Q))); pon(bm, Q + N * d[:, None]); parte("lomo%d" % s, bm, 900, np.clip(C, 0, 1), r_fijo("xu0" if a == "L" else "xu1"), "carne", 1.1, rayo=0.014)


def cuello_tejido(n, J, col, r=0.073, alto=0.034):
    """cuello de la prenda: rollo con canalé que sigue el cuello"""
    c = J["neck"]; f = F(); bm = f.bm; R = []; N_ = 40
    for i in range(N_):
        a = 2 * math.pi * i / N_; u = Vector((math.sin(a), math.cos(a) * 1.02, 0)); base_ = Vector((c[0], c[1] + 0.004, c[2] - 0.03 - 0.034 * math.cos(a) + 0.006 * math.sin(3 * a + ord(n)))); R.append([bm.verts.new(base_ + u * (r + dr) + Vector((0, 0, dz))) for dr, dz in ((0.030, -0.016), (0.020, 0.002), (0.012, alto * 0.75), (0.006, alto), (0.0, alto * 0.8), (0.0, 0.0))])
    for i in range(N_):
        a, b = R[i], R[(i + 1) % N_]
        for j in range(5): bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); g = L._evalua(bm, [("SUBSURF", dict(levels=2, render_levels=2))]); f.bm = None; Q, N = datos(g)
    if N[0] @ (Q[0] - np.array(c)) < 0: bmesh.ops.reverse_faces(g, faces=g.faces[:]); Q, N = datos(g)
    an = np.arctan2(Q[:, 0] - c[0], Q[:, 1] - c[1]); pon(g, Q + N * (0.0016 * np.sin(an * 64) + 0.004 * ruido(Q, 16))[:, None]); Q, N = datos(g); return parte("cuelloR" + n, g, 320, col(Q, N, np.sin(an * 64) * 0.5), r_fijo("pe" + n), "lana", 0.9)


def faldon(nom, pts, largo, hs, col, sem, mat, tris, ondas=3, vuelo=0.05, fijo_z=0.03):
    """tela que cuelga de una línea, con su caída simulada y el ruedo hecho tiras. hs: huesos que la mueven, de arriba abajo"""
    Q = [Vector(q) for q in curva(pts, 10)]; nx, nz_ = len(Q), max(6, int(largo / 0.018)); c = sum(Q, Vector()) / nx; c.y = 0 if abs(c.y) > 0.08 else c.y; me = bpy.data.meshes.new("f"); vs = []; random.seed(sem)
    for j in range(nz_ + 1):
        for i, q in enumerate(Q): u = Vector((0, 1 if q.y >= 0 else -1, 0)); vs.append(tuple(q + Vector((0, 0, -largo * j / nz_)) + u * (0.006 + vuelo * j / nz_ + 0.012 * math.sin(i / nx * ondas * 6.28 + sem) * j / nz_)))
    FA = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(nz_) for i in range(nx - 1)]; top = Q[0].z
    P = np.array(vs); bm = cuelga_ropa(P, FA, np.ones(len(P), bool), aire=0.0, holgura=0.12, rigidez=5, dobla=0.08, pasos=int(40 * CALIDAD), fijo=lambda R: rampa(-fijo_z, -0.004, R[:, 2] - np.interp(R[:, 0], [q.x for q in sorted(Q, key=lambda q: q.x)], [q.z for q in sorted(Q, key=lambda q: q.x)])), n=1, cuerpo=(np.array([(-9, -9, -9), (-9, -8, -9), (-8, -9, -9)], float), [(0, 1, 2)]))
    tira = lambda R: (top - largo * (0.62 + 0.3 * ruido(np.stack([R[:, 0] * 1.0, 0 * R[:, 0], 0 * R[:, 0] + sem], 1), 21) + 0.22 * ruido(np.stack([R[:, 0], 0 * R[:, 0], 0 * R[:, 0] + sem], 1), 60))) - R[:, 2]
    rompe(bm, tira); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm = L._evalua(bm, [("SOLIDIFY", dict(thickness=0.006, offset=0))]); z0 = top
    def reg(p):
        t = (z0 - p.z) / 0.2; n = len(hs) - 1; t = max(0, min(n, t * 1.0 if n > 1 else (z0 - p.z) / 0.1)); i = min(n - 1, int(t)); return _lim({hs[i]: 1 - (t - i), hs[i + 1]: t - i})
    return prenda(nom, bm, tris, lambda R, N, h: tinte(col(R, N, h), "#0f0c0a", 0.4 * rampa(0.05, 0.0, -tira(R))), reg, mat, 0.85, n=0, sem=sem, rayo=0.008)


def cosas():
    """el fierro que los atraviesa, las manillas, la mochila por delante y lo que cuelga"""
    tb = dict(mat="cromo", n=5, lados=10); tubo([(-0.97, 0.03, 1.39), (-0.4, 0.0, 1.43), (0.4, 0.0, 1.46), (1.0, -0.03, 1.55)], 0.019, tubo_metro, "barra", **tb); tubo([(-0.36, -0.2, 0.86), (-0.35, -0.21, 1.55), (-0.36, -0.2, 2.1), (-0.3, -0.12, 2.24), (-0.2, -0.066, 2.268), (0.0, -0.06, 2.272), (0.2, -0.063, 2.268), (0.36, -0.08, 2.235), (0.56, -0.15, 2.08)], 0.0175, tubo_metro, "xba", **tb)
    for q, d in (((-0.97, 0.03, 1.39), (-1, 0.1, -0.1)), ((1.0, -0.03, 1.55), (1, -0.1, 0.2)), ((-0.36, -0.2, 0.86), (0, 0, -1)), ((0.56, -0.15, 2.07), (0.6, -0.2, -0.6))):   # fierro arrancado: boca rota
        f = F(10); v = V(q); d = V(d).normalized(); f.torno([(0.0165, -0.03), (0.0225, -0.02), (0.0225, 0.0), (0.0185, 0.012), (0.0135, 0.004), (0.0135, -0.02)], c=tuple(v), n=10, rot=hacia(d)); pieza(f, tubo_metro, "barra" if abs(q[0]) > 0.9 else "xba", "chapa", prio=0.8)
    for x, y, z, n in ((-0.66, 0.01, 1.415, "L"), (0.66, -0.01, 1.485, "R")):   # por donde entra el fierro: carne reventada hacia afuera
        s = -1 if n == "L" else 1; f = F(12); random.seed(4); f.toro((x, y, z), 0.031, 0.013, rot=Euler((0, R90, 0)))
        for k in range(9): a = k * 0.7; f.tubo([(x, y + 0.03 * math.sin(a), z + 0.03 * math.cos(a)), (x + s * 0.016, y + 0.045 * math.sin(a), z + 0.045 * math.cos(a)), (x + s * random.uniform(0.0, 0.01), y + 0.07 * math.sin(a + 0.2), z + 0.07 * math.cos(a + 0.2))], [0.013, 0.011, 0.003])
        bm = L._evalua(f.bm, [("REMESH", dict(mode="VOXEL", voxel_size=0.0032, use_smooth_shade=True)), ("SMOOTH", dict(factor=0.5, iterations=3))]); Q, N = datos(bm); q = np.linalg.norm(Q[:, 1:] - (y, z), axis=1); C = tinte(np.tile(rgb("#6a1c1c"), (len(Q), 1)), "#1d0506", rampa(0.034, 0.02, q)); C = tinte(C, "#a37a6c", 0.7 * rampa(0.045, 0.07, q + 0.01 * ruido(Q, 60))); parte("herida" + n, bm, 240, C, r_fijo("pe" + n), "carne", 1.1, rayo=0.01)
    for x, r in ((-0.09, 0.35), (0.36, -0.5)):   # manillas
        z = 2.268 - 0.1 * max(0, x) ; y = -0.065; aro(0.05, 0.0085, (x, y, z - 0.185), "#26262a", "xba", rot=(R90, 0, r), mat="goma", n=18, m=6); box((x, y, z - 0.075), (0.026, 0.006, 0.13), "#2a211b", "xba", mat="cuero", bev=0.002); box((x, y, z - 0.005), (0.034, 0.045, 0.05), "#8d9093", "xba", mat="cromo", bev=0.008)
    # mochila: cuerpo blando caído, bolsillo, cierres y correas
    f = F(18); cz = 1.27
    f.esf((0.01, 0.235, cz), (0.125, 0.07, 0.17)); f.esf((0.012, 0.245, cz - 0.09), (0.137, 0.085, 0.1)); f.loft([(0.005, 0.2, cz - 0.17), (0.0, 0.2, cz + 0.16)], (0.23, 0.1), 0.03, arriba=(0, 1, 0)); bm = L._evalua(f.bm, [("REMESH", dict(mode="VOXEL", voxel_size=0.005, use_smooth_shade=True)), ("SMOOTH", dict(factor=0.6, iterations=8))]); Q, N = datos(bm); fr = N[:, 1] > 0.25; X, Z_ = Q[:, 0] - 0.01, Q[:, 2] - cz
    bo = (np.abs(X) < 0.088) & (Z_ < -0.01) & (Z_ > -0.135) & fr; arcoz = Z_ - (0.085 - 2.2 * X ** 2); ci = np.exp(-(arcoz / 0.0045) ** 2) * (np.abs(X) < 0.12); d = 0.012 * rampa(0, 1, alisa(bo * 1.0, aristas(bm), 3)) + 0.006 * (cresta(Q, (12, 12, 26), (2, 2, 2)) - 0.35) + 0.003 * (cresta(Q, (40, 40, 40)) - 0.3) - 0.004 * ci + 0.004 * ci * (np.sin(X * 900) > 0)
    c2 = np.exp(-((Z_ + 0.032) / 0.004) ** 2) * (np.abs(X) < 0.082) * fr; d = d - 0.003 * c2; Q2 = Q + N * d[:, None]; pon(bm, Q2); Q3, N3 = datos(bm); h = np.clip(((Q3 - alisa(Q3, aristas(bm), 14)) * N3).sum(1) / 0.004, -1, 1); C = tela_usada("#34506a", "#1c2a3a", 5.0, sangre=0.6)(Q, N, h); C = tinte(C, "#8f9194", 0.7 * np.maximum(ci, c2)); C = tinte(C, "#c9b98a", 0.8 * (np.abs(X + 0.03) < 0.022) * (np.abs(Z_ + 0.075) < 0.014) * fr); parte("mochila", bm, 1000, np.clip(C, 0, 1), r_fijo("xt5"), "lona", 1.1)
    for s in (-1, 1): tiranta([(s * 0.085, 0.2, 1.42), (s * 0.115, 0.17, 1.53), (s * 0.125, 0.11, 1.66), (s * 0.12, 0.0, 1.735), (s * 0.125, -0.12, 1.66)], 0.036, "#22262b")
    tubo([(0.06, 0.318, 1.235), (0.075, 0.325, 1.19), (0.07, 0.32, 1.15)], 0.0025, "#c2b27a", "xt5", mat="cromo", n=3); pieza(F(10).esf((0.07, 0.325, 1.125), (0.02, 0.016, 0.026)), lambda p, n: mezcla("#a8452f", "#2c1510", 0.5 + 0.5 * nz(p * 60)), "xt5", "pelaje", liso=True)   # llavero
    pieza(F().loft([(-0.47, 0.175, 1.335), (-0.468, 0.185, 1.275)], (0.052, 0.004), 0.001, arriba=(0, 1, 0)), "#c9ccc6", "peL", "plastico", prio=1.3); tubo([(-0.49, 0.16, 1.5), (-0.475, 0.178, 1.4), (-0.47, 0.18, 1.34), (-0.46, 0.178, 1.4), (-0.44, 0.162, 1.5)], 0.0035, "#7a2420", "peL", mat="nailon", n=3, lados=4)   # credencial colgada


def tiranta(pts, w, col):
    Q = curva(pts, 4); f = F(); bm = f.bm; R = []
    for i, p in enumerate(Q): t = (Q[min(i + 1, len(Q) - 1)] - Q[max(0, i - 1)]).normalized(); l = Vector((1, 0, 0)); l = (l - t * l.dot(t)).normalized(); u = l.cross(t); R.append([bm.verts.new(p + l * w / 2 * a + u * b) for a, b in ((-1, -0.002), (1, -0.002), (1, 0.002), (0, 0.0035), (-1, 0.002))])
    for a, b in zip(R, R[1:]):
        for j in range(5): bm.faces.new((a[j], a[(j + 1) % 5], b[(j + 1) % 5], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return pieza(f, lambda p, n: mezcla(col, "#4d4a44", 0.5 * ss(0.1, 0.5, nz(p * 30))), "peC", "nailon", liso=True, prio=0.9)


def arma():
    ROPA = {"L": tela_usada("#8794a0", "#5b6570", 1.0, 0.45, dibujo=cuadros(0, "#1f3246", "#d8d2c0")), "C": tela_usada("#7a5c33", "#4d3820", 2.0, 0.4, gasta="#b79a6a"), "R": tela_usada("#4a5a44", "#2c382c", 3.0, 0.5, gasta="#8f9a82")}
    PANT = {"L": tela_usada("#39485c", "#222c3a", 4.0, 0.35, gasta="#8b98a8"), "R": tela_usada("#4b463d", "#2c2823", 6.0, 0.35)}
    for n in "LCR": torso(n, ROPA, PANT); print("torso", n)
    union(); cosas()
    faldon("parkaF", [(-0.2, 0.1, 1.07), (0.0, 0.16, 1.05), (0.2, 0.1, 1.07)], 0.5, ["toC", "xt0", "xt0b"], ROPA["C"], 1, "parka", 620); faldon("parkaE", [(0.2, -0.12, 1.07), (0.0, -0.2, 1.05), (-0.2, -0.12, 1.07)], 0.6, ["toC", "xt2", "xt2b"], ROPA["C"], 2, "parka", 620)
    faldon("camL", [(-0.6, 0.07, 1.0), (-0.45, 0.155, 0.985), (-0.27, 0.12, 0.99)], 0.2, ["toL", "xt3"], ROPA["L"], 3, "lona", 300); faldon("camR", [(0.27, 0.12, 1.02), (0.44, 0.165, 1.0), (0.61, 0.07, 1.02)], 0.26, ["toR", "xt4"], ROPA["R"], 4, "lana", 320)
    for i, c in enumerate(LUG): elenco.CARAS[i](i, c); print("cara", i)


def _fx_parka(p, nh, base, k, rug, met, curv, ao): return mezcla(base, (0.62, 0.55, 0.43), 0.2 * ss(0.1, 0.5, curv)), k * (1 + 0.07 * nz(p * 45)), rug + 0.15 * max(0, nz(p * 20)), met, nh + L.noise.noise_vector(p * 420) * 0.03
def _fx_lana(p, nh, base, k, rug, met, curv, ao): return base, k * (0.94 + 0.2 * abs(math.sin(p.z * 900)) * abs(math.sin((p.x + p.y) * 700)) + 0.08 * nz(p * 200)), rug, met, nh + L.noise.noise_vector(p * 330) * 0.16
def _fx_mezclilla(p, nh, base, k, rug, met, curv, ao): return mezcla(base, (0.62, 0.66, 0.7), 0.3 * ss(0.1, 0.6, curv)), k * (1 + 0.08 * math.sin((p.x + p.z * 1.6) * 2400) + 0.07 * nz(p * 160)), rug, met, nh + L.noise.noise_vector(p * 380) * 0.07
L.MATS.update({"parka": (0.62, 0.0), "lana": (0.95, 0.0), "mezclilla": (0.85, 0.0)}); L.MAT_FX.update({"parka": _fx_parka, "lana": _fx_lana, "mezclilla": _fx_mezclilla})
