# LOS APRETADOS — tres pasajeros de la hora punta que quedaron pegados piel con piel, atravesados por un pasamanos del metro. 2,2 m; cuatro piernas para los tres.
# Cada cuerpo cuelga de su propio hueso (toL, toC, toR): si muere el del medio, el juego esconde una parte y quedan dos mitades cojas.
# Prototipo al estilo de los jefes: torsos desnudos y pálidos que comparten la piel, caras humanas a la vista y nada encima salvo el pantalón y el fierro.
# Huesos que empiezan con x: detalle que sigue a su padre (cabezas, mandíbulas, dedos, telas); no cuentan para la caída.
from vestir import *
from piezas import _lim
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
LUG = [((i - 1.5) * 0.42, 1.25, 1.76) for i in range(4)]   # las cabezas se arman aparte, en fila; el juego las cuelga de caL, caC y caR
for i, c in enumerate(LUG): HU["x_c%d" % i] = ("hips", c); HU["x_m%d" % i] = ("x_c%d" % i, (c[0], c[1] + 0.02, c[2] + 0.01))
TELAS = {"xt0": ("toC", (-0.13, 0.11, 1.0)), "xt1": ("toC", (0.13, 0.11, 1.0)), "xt2": ("toC", (0.0, -0.17, 1.0)), "xt3": ("toL", (-0.44, -0.12, 0.97)), "xt4": ("toR", (0.44, 0.15, 0.99)), "xt5": ("peC", (0.0, 0.17, 1.5))}
HU.update(TELAS); HU.update({k + "b": (k, (p[0], p[1], p[2] - 0.2)) for k, (pa, p) in TELAS.items() if k < "xt3"})
HU.update({"xu0": ("abL", (-0.25, 0, 1.25)), "xu1": ("abR", (0.25, 0, 1.28)), "xqL": ("abL", (-0.45, 0.1, 1.17)), "xqC": ("abC", (0.05, 0.1, 1.25)), "xqR": ("peR", (0.47, 0.1, 1.4)), "xba": ("peC", (0, -0.06, 2.26)), "xgL": ("peC", (-0.205, -0.1, 2.18)), "xgR": ("peC", (0.205, -0.1, 2.18))})   # carne de unión y manos aferradas
PU = {"caL": (-0.42, 0.06, 1.93), "caC": (0, 0.01, 2.06), "caR": (0.42, 0.06, 1.96), "barra": (0.9, 0, 1.46), "wrL": (-0.785, 0.2, 0.82), "wrR": (0.785, 0.2, 0.84)}
for k in range(4): PU["an%d" % k] = (HU["an%d" % k][1][0], HU["an%d" % k][1][1] + 0.14, 0.03)
TEX, TRIS = 2048, 1.0
TOR = {n: ["to" + n, "ab" + n, "pe" + n, "cu" + n] for n in "LCR"}


def aprieta(P, n):
    """los costados que se tocan se aplastan uno contra otro"""
    P = P.copy(); lim = 0.235
    if n == "L": q = P[:, 0] + lim; P[:, 0] = np.where(q > -0.03, -lim - 0.03 + 0.03 * np.tanh((q + 0.03) / 0.06), P[:, 0])
    elif n == "R": q = lim - P[:, 0]; P[:, 0] = np.where(q > -0.03, lim + 0.03 - 0.03 * np.tanh((q + 0.03) / 0.06), P[:, 0])
    return P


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


PIEL = {"L": dict(a="#cfc0b2", b="#a08c84", frio="#7f8296", rojo="#8f4a48", mancha="#6a5664", sucio=0.25), "C": dict(a="#d6cabd", b="#ab9890", frio="#888a9c", rojo="#94504c", mancha="#6a5664", sucio=0.15), "R": dict(a="#c8b6a6", b="#987f76", frio="#787a8e", rojo="#8a4644", mancha="#64505e", sucio=0.25)}


def torso(n, PANT):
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
    # ---- torso: una sola piel de cintura a cuello, con costillas, clavículas y la guata hundida; el costado que toca al vecino se estira hacia él
    zona = (Z == "t") & (z > (1.04 if n == "C" else 0.88) + al) & (T[:, 2] < 0.7) | np.isin(Z, ["lu", "ru"]) & (z > 0.92 + al) & (n != "C") | np.isin(Z, ["ls", "le", "rs", "re"]) | usa_cuello(); zona &= ~interior
    for l in lados: zona &= mano_[l] > 0.04
    ch = 1.36 + al; rcu = r_auto(["pe" + n, "cu" + n, "ca" + n], 0.035)
    def rt(p):
        k = ss(nk[2] - 0.07, nk[2] - 0.01, p.z) * ss(0.16, 0.1, abs(p.x - x)); o = {h: w * (1 - k) for h, w in peso(p).items()}
        for h, w in rcu(p).items(): o[h] = o.get(h, 0) + w * k
        return _lim(o)
    def huesos(Q, N):
        X = np.abs(Q[:, 0] - x); t_ = rampa(ch + 0.14, ch + 0.06, Q[:, 2]) * rampa(ch - 0.2, ch - 0.12, Q[:, 2]) * rampa(0.035, 0.07, X) * (X < 0.24)
        d = 0.009 * t_ * (np.abs(np.sin((Q[:, 2] + 0.4 * X) * math.pi / 0.04)) - 0.55) - 0.022 * np.exp(-((Q[:, 2] - ch + 0.2) / 0.07) ** 2) * rampa(0.17, 0.05, X) * (N[:, 1] > 0.2)
        j = rampa(0.12, 0.0, np.abs(np.abs(Q[:, 0]) - 0.235)) * (Q[:, 2] < 1.7); d = d - (0.045 * rampa(1.27, 1.15, Q[:, 2]) if n == "C" else 0)   # el borde de abajo se hunde dentro del muñón
        return d + 0.006 * j * (cresta(Q + 0.02 * ruido(Q, 7)[:, None], (9, 9, 34), (2, 1, 3), 2.2, 2) - 0.3)   # tirantez hacia el vecino
    desnudo("ropa" + n, P, zona, {"L": 2700, "C": 2900, "R": 2700}[n], rt, sem=ord(n) % 7, post=huesos, flaco=1.3, prio=1.25, **PIEL[n])
    for l, q in (("l", -1), ("r", 1)):
        if (n == "L" and l == "r") or (n == "R" and l == "l"): continue
        zm = (mano_[l] < 0.085) | np.isin(Z, [l + "m"] + [l + "d%d" % k for k in range(1, 6)])
        if n == "C": desnudo("manoC" + l, P, zm, 800, r_fijo("xgL" if l == "l" else "xgR"), sem=q + 6, prio=1.1, n=2, flaco=1.2, post=garras(J, l), **PIEL[n])
        else:
            w = ["el" + n, "wr" + n]; dj = np.array([J[l + "-finger-%d-1*" % k] for k in (2, 3, 4, 5)]).mean(0); dm = np.array([J[l + "-finger-%d-2*" % k] for k in (2, 3, 4, 5)]).mean(0); pj = J[l + "-finger-1-1*"]; ej = Vector(dm - dj).normalized()
            pulg = BVHTree.FromPolygons([tuple(p) for p in P], [c for c in QUADS if Z[c[0]] == l + "d1"]); HU["xd" + n] = (HU["xd" + n][0], tuple(dj)); HU["xe" + n] = (HU["xe" + n][0], tuple(dm)); HU["xp" + n] = (HU["xp" + n][0], tuple(pj)); H.update(HU); L.HUESOS.update(H)
            def reg(p, n=n, dj=Vector(dj), dm=Vector(dm), ej=ej, wr=Vector(J[l + "-hand"]), pulg=pulg):
                if pulg.find_nearest(p)[3] < 0.004: return {"xp" + n: 1.0}
                a = (p - dj).dot(ej); b = (p - dm).dot(ej); w1 = ss(-0.008, 0.012, a); w2 = ss(-0.006, 0.008, b); we = ss(0.03, -0.01, (p - wr).dot(ej)); return _lim({"el" + n: we, "wr" + n: (1 - we) * (1 - w1), "xd" + n: w1 * (1 - w2) * (1 - we), "xe" + n: w1 * w2 * (1 - we)})
            desnudo("mano" + n, P, zm, 1150, reg, sem=q + 2, prio=1.35, n=2, flaco=1.2, post=garras(J, l), **PIEL[n])
    if n == "C": return P, J
    # ---- pantalones y zapatos
    k0 = 0 if n == "L" else 2; zona = np.isin(Z, ["t", "lu", "lk", "ru", "rk"]) & (z < 1.13 + al) & (z > 0.085)
    fijo = lambda Q: np.maximum(rampa(1.05 + al, 1.1 + al, Q[:, 2]), 0.85 * rampa(0.15, 0.11, Q[:, 2])); pn = cuelga_ropa(P, QUADS, zona, aire=0.014, holgura=0.22, rigidez=5, dobla=0.05, pasos=int(55 * CALIDAD), fijo=fijo, previo=lambda Q, N: Q * (1, 1, 1) - np.stack([0 * Q[:, 0], 0 * Q[:, 0], 0.03 * rampa(0.45, 0.12, Q[:, 2])], 1))
    kr = k0 + (1 if n == "L" else 0); kn = np.array(HU["kn%d" % kr][1]) + (0, 0.06, 0.02); rr = lambda Q, m=0.0: 0.062 - m - np.linalg.norm((Q - kn) * (1, 0.6, 0.8), axis=1) + 0.026 * ruido(Q, 24, (4, 4, 4)) + 0.014 * ruido(Q, 80); rompe(pn, rr); dobladillo(pn)
    ks = [k0, k0 + 1]; hp = ["to" + n] + [h + str(k) for k in ks for h in ("th", "kn", "an")]
    def rp(p):
        """cada pierna con sus huesos: la de al lado no tira de esta"""
        k = ks[0] if p.x < (HU["th%d" % ks[0]][1][0] + HU["th%d" % ks[1]][1][0]) / 2 else ks[1]; w = ss(0.86, 1.0, p.z); o = RP[k](p); return _lim({**{h: v * (1 - w) for h, v in o.items()}, "to" + n: w})
    RP = {k: r_auto(["th%d" % k, "kn%d" % k, "an%d" % k], 0.035) for k in ks}; cp = PANT[n]
    prenda("pant" + n, pn, 2300, lambda Q, N, h: tinte(cp(Q, N, h), "#8f8674", 0.5 * rampa(-0.02, -0.003, rr(Q))), rp, "mezclilla" if n == "L" else "tela", 0.95, n=1, post=lambda Q, N: -0.0022 * np.exp(-((np.abs(Q[:, 1] - np.interp(Q[:, 2], [0.1, 0.5, 0.95], [0.03, 0.04, 0.02]))) / 0.0025) ** 2), sem=k0 + 2)
    desnudo("rodilla" + n, P, rr(P, -0.085) > 0, 320, rp, sem=8, rojo="#6a1a18")
    for k, l in zip(ks, "lr"): zapato_real(k, P, Z, l, HU["an%d" % k][1], ["kn%d" % k, "an%d" % k], ("#2b2019", "#3a3c40", "#201c1b", "#4a3a2a")[k], k in (0, 3))
    return P, J


def mancha_union(Q):
    """hasta dónde trepa la carne sobre la ropa, 0..1: un lomo en la juntura con raíces que se ramifican"""
    w = Q + 0.03 * np.stack([ruido(Q, 7, (k, 2, 1)) for k in (1, 5, 9)], 1); an = 0.035 + 0.02 * ruido(Q, 5, (3, 3, 3)) + 0.115 * cresta(w, (3, 3, 11), (5, 1, 2), 2.6, 1.6) + 0.06 * cresta(w, (8, 8, 19), (1, 7, 2), 2.6, 1.8); d = np.abs(np.abs(Q[:, 0]) - 0.235)
    return np.clip(1 - d / np.clip(an, 0.01, 1), 0, 1) * rampa(0.95, 1.0, Q[:, 2]) * rampa(1.74, 1.66, Q[:, 2])


def piel_union(Q, N, sem, m):
    d, ve, g = piel_esculpe(Q, N, sem, venas=2.2, flaco=1.5); ten = cresta(Q + 0.015 * ruido(Q, 8)[:, None], (16, 16, 34), (sem, 1, 2), 2.2, 2); d = d + 0.002 * (ten - 0.3) + 0.004 * ruido(Q, 24)
    C = piel_color(Q, N, sem, ve, g, a="#cdb9ab", b="#a5847b", rojo="#8f4442"); C = tinte(C, "#6a2224", 0.25 * rampa(0.6, 0.98, 1 - ten)); return d, tinte(C, "#8a4a46", 0.35 * rampa(0.3, 0.06, m))


def union():
    """carne que los une: crece por encima de la ropa desde la juntura, pegada a ella, y un lomo hinchado la remata por delante y por detrás"""
    for n in "LCR":   # sobre cada prenda: la misma tela simulada, levantada donde trepa la carne
        src = next(p for p in L.PARTES if p.nombre == "ropa" + n); bm = src.alta.copy(); Q, N = datos(bm); m = mancha_union(Q); N = alisa(N, aristas(bm), 4); N /= np.linalg.norm(N, axis=1)[:, None].clip(1e-6); Q2 = alisa(Q, aristas(bm), 6) + N * (-0.006 + 0.013 * rampa(0.0, 0.6, m))[:, None]; pon(bm, Q2)
        bmesh.ops.delete(bm, geom=[v for v, k in zip(bm.verts, m) if k <= 0.0], context="VERTS"); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS"); m = m[m > 0.0]; bm.verts.ensure_lookup_table(); Q, N = datos(bm); m = mancha_union(Q); d, C = piel_union(Q, N, 4 + ord(n) % 3, m); pon(bm, Q + N * d[:, None])
        parte("carne" + n, bm, 1500 if n == "C" else 900, np.clip(C, 0, 1), src.regla, "carne", 1.1, rayo=0.012)
    for s, a, b in ((-1, "L", "C"), (1, "R", "C")):
        f = F(12); x = s * 0.235; pr = []
        for l, sg in ((1, 1), (-1, -1)):
            T_ = [BVHTree.FromBMesh(p.alta) for p in L.PARTES if p.nombre in ("ropa" + a, "ropa" + b)]; pts = []
            for k in range(9):
                z = 0.99 + 0.076 * k; ys = [h[0].y * sg for t in T_ for dx in (-0.02, 0.02) for h in [t.ray_cast(Vector((x + dx, sg * 0.6, z)), Vector((0, -sg, 0)), 0.7)] if h[0] is not None]; pts.append((x + 0.014 * math.sin(k * 1.9 + s + sg), sg * ((min(ys) if ys else 0.1) - 0.012), z))
            f.tubo(pts, [0.02, 0.034, 0.042, 0.036, 0.045, 0.038, 0.046, 0.038, 0.022])
        bm = L._evalua(f.bm, [("REMESH", dict(mode="VOXEL", voxel_size=0.0046, use_smooth_shade=True)), ("SMOOTH", dict(factor=0.6, iterations=14))]); Q, N = datos(bm); d, C = piel_union(Q, N, 6 + s, np.ones(len(Q))); pon(bm, Q + N * d[:, None]); parte("lomo%d" % s, bm, 900, np.clip(C, 0, 1), r_fijo("xu0" if a == "L" else "xu1"), "carne", 1.1, rayo=0.014)


def cosas():
    """el fierro que los atraviesa, las manillas, la mochila por delante y lo que cuelga"""
    tb = dict(mat="cromo", n=5, lados=10); tubo([(-0.97, 0.03, 1.39), (-0.4, 0.0, 1.43), (0.4, 0.0, 1.46), (1.0, -0.03, 1.55)], 0.019, tubo_metro, "barra", **tb); tubo([(-0.36, -0.2, 0.86), (-0.35, -0.21, 1.55), (-0.36, -0.2, 2.1), (-0.3, -0.12, 2.24), (-0.2, -0.066, 2.268), (0.0, -0.06, 2.272), (0.2, -0.063, 2.268), (0.36, -0.08, 2.235), (0.56, -0.15, 2.08)], 0.0175, tubo_metro, "xba", **tb)
    for q, d in (((-0.97, 0.03, 1.39), (-1, 0.1, -0.1)), ((1.0, -0.03, 1.55), (1, -0.1, 0.2)), ((-0.36, -0.2, 0.86), (0, 0, -1)), ((0.56, -0.15, 2.07), (0.6, -0.2, -0.6))):   # fierro arrancado: boca rota
        f = F(10); v = V(q); d = V(d).normalized(); f.torno([(0.0165, -0.03), (0.0225, -0.02), (0.0225, 0.0), (0.0185, 0.012), (0.0135, 0.004), (0.0135, -0.02)], c=tuple(v), n=10, rot=hacia(d)); pieza(f, tubo_metro, "barra" if abs(q[0]) > 0.9 else "xba", "chapa", prio=0.8)
    for x, y, z, n in ((-0.66, 0.01, 1.415, "L"), (0.66, -0.01, 1.485, "R")):   # por donde entra el fierro: carne reventada hacia afuera
        s = -1 if n == "L" else 1; f = F(12); random.seed(4); f.toro((x, y, z), 0.031, 0.013, rot=Euler((0, R90, 0)))
        for k in range(9): a = k * 0.7; f.tubo([(x, y + 0.03 * math.sin(a), z + 0.03 * math.cos(a)), (x + s * 0.016, y + 0.045 * math.sin(a), z + 0.045 * math.cos(a)), (x + s * random.uniform(0.0, 0.01), y + 0.07 * math.sin(a + 0.2), z + 0.07 * math.cos(a + 0.2))], [0.013, 0.011, 0.003])
        bm = L._evalua(f.bm, [("REMESH", dict(mode="VOXEL", voxel_size=0.0032, use_smooth_shade=True)), ("SMOOTH", dict(factor=0.5, iterations=3))]); Q, N = datos(bm); q = np.linalg.norm(Q[:, 1:] - (y, z), axis=1); C = tinte(np.tile(rgb("#6a1c1c"), (len(Q), 1)), "#1d0506", rampa(0.034, 0.02, q)); C = tinte(C, "#a37a6c", 0.7 * rampa(0.045, 0.07, q + 0.01 * ruido(Q, 60))); parte("herida" + n, bm, 240, C, r_fijo("pe" + n), "carne", 1.1, rayo=0.01)


CARA = dict(a="#d3c4b6", b="#b09a90", frio="#8b8c9c", rojo="#94544f", mancha="#8a7078", sucio=0.12)
APLASTA = lambda s: [((s * 0.05, 0.125, 0.77), (0.03, 0.045, 0.05), (-s * 0.016, 0.004, 0.0)), ((s * 0.028, 0.15, 0.752), (0.016, 0.02, 0.014), (-s * 0.006, 0.006, 0.004)), ((s * 0.03, 0.16, 0.82), (0.018, 0.02, 0.012), (-s * 0.004, 0.0, -0.005)), ((0, 0.17, 0.785), (0.018, 0.024, 0.02), (-s * 0.007, -0.004, 0))]   # media cara aplastada contra el de al lado


def cara(i, o, pel, **r):
    """gente cualquiera del vagón: pálida, con media cara aplastada; lo que asusta es lo quieta que está"""
    K = cabeza_real(i, dict(dict(edad=0.5, flaco=0.8, boca=0.2, torcida=0.6, ojera=1.0, cejas=0.6, falta=0.06, diente="#c3b793", sangre=0.12, piel=CARA, iris="#9a9b94", pupila=0.4), **r), o, 1650); pel(K); return K


corto = lambda c, sem: lambda K: pelo(K, c, largo=0.01, n=1, casco=340, sem=sem, alto=0.004)
largo_ = lambda c, sem, l=0.2: lambda K: pelo(K, c, largo=l, n=36, ancho=0.026, peina=lambda p, n: (n.x * 1.1, n.y * 0.3 - 0.3, -0.6), cae=4.0, desorden=0.12, sem=sem, casco=340, tramos=6, vuela=0.003, grosor=0.004)
CARAS = [lambda i, o: cara(i, o, corto("#8f897e", 2), sem=61.3, edad=1.2, flaco=1.1, nariz_larga=0.7, orejas=0.7, cuelga=0.9, abre_ojo=-1.0, tira=APLASTA(1), pelo_c="#8f897e"),   # viejo dormido
    lambda i, o: cara(i, o, largo_("#17100e", 5), sem=64.9, mujer=1.0, edad=0.2, boca=0.6, abre_ojo=1.2, tira=APLASTA(-1), pelo_c="#17100e"),                                    # joven que grita sin voz
    lambda i, o: cara(i, o, corto("#1b1512", 7), sem=68.2, edad=0.6, gordo=0.8, flaco=0.0, nariz_ancha=1.0, boca=0.34, tira=APLASTA(1), barba=0.4, pelo_c="#1b1512"),              # gordo que jadea
    lambda i, o: cara(i, o, largo_("#4a3426", 9, 0.12), sem=71.6, mujer=1.0, edad=0.9, boca=0.08, abre_ojo=-0.8, cuelga=0.7, tira=APLASTA(-1), pelo_c="#4a3426")]                  # señora que duerme de pie


def arma():
    PANT = {"L": tela_usada("#39485c", "#222c3a", 4.0, 0.35, gasta="#8b98a8"), "R": tela_usada("#4b463d", "#2c2823", 6.0, 0.35)}
    for n in "LCR": torso(n, PANT); print("torso", n)
    f = F(14); f.esf((0, -0.045, 1.12), (0.155, 0.112, 0.2)); f.tubo([(-0.24, -0.01, 1.02), (-0.1, -0.04, 1.0), (0.1, -0.04, 0.99), (0.24, 0.0, 1.03)], [0.06, 0.075, 0.075, 0.06])   # el del medio no tiene piernas: termina en un muñón que se pega a las caderas de los otros
    bm = funde(f, 0.006); Q, N = datos(bm); d, ve, gr = piel_esculpe(Q, N, ord("C") % 7, venas=1.2, flaco=1.2); C = piel_color(Q, N, ord("C") % 7, ve, gr, **PIEL["C"]); pon(bm, Q + N * d[:, None]); parte("munon", bm, 800, np.clip(C, 0, 1), r_fijo("toC"), "carne", 1.1); union(); cosas()
    for i, c in enumerate(LUG): CARAS[i](i, c); print("cara", i)
