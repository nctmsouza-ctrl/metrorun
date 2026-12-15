# LA JAURÍA — perro callejero flaco, sin ojos, con el espinazo salido como sierra y el hocico que se abre de lado a lado. El que manda arrastra una cadena (hueso cad). 0,7 m.
# Tres cabezas que se sortean (quiltro de orejas caídas, ovejero, dogo); cada una trae sus dos medias mandíbulas: x_m# (izquierda) y x_n# (derecha).
from vestir import *
HU = {"hips": (None, (0, -0.3, 0.55)), "sp": ("hips", (0, -0.05, 0.57)), "pe": ("sp", (0, 0.2, 0.56)), "cu": ("pe", (0, 0.36, 0.6)), "ca": ("cu", (0, 0.5, 0.66)), "ta": ("hips", (0, -0.4, 0.57)), "ta2": ("ta", (0, -0.57, 0.47)), "cad": ("cu", (0, 0.38, 0.52))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("pe", (s * 0.085, 0.22, 0.5)); HU["el" + n] = ("sh" + n, (s * 0.1, 0.14, 0.31)); HU["wr" + n] = ("el" + n, (s * 0.095, 0.2, 0.07))
    HU["th" + n] = ("hips", (s * 0.08, -0.32, 0.5)); HU["kn" + n] = ("th" + n, (s * 0.1, -0.24, 0.3)); HU["an" + n] = ("kn" + n, (s * 0.095, -0.42, 0.17))
# largo, ancho y alto del hocico · orejas: caida, parada, cortada · lengua
RAZAS = (dict(la=1.0, an=1.0, al=1.0, oreja="caida", a="#6b5440", b="#3b2d24", lengua=0.15, craneo=1.0), dict(la=1.22, an=0.86, al=0.92, oreja="parada", a="#5a4838", b="#211b18", lengua=0.0, craneo=0.97), dict(la=0.72, an=1.4, al=1.25, oreja="cortada", a="#75604c", b="#4a3a2e", lengua=0.12, craneo=1.18))
LUG = [((i - 1) * 0.36, 0.5, 1.1) for i in range(3)]
for i, c in enumerate(LUG):
    HU["x_c%d" % i] = ("hips", c); HU["x_m%d" % i] = ("x_c%d" % i, (c[0] - 0.025, c[1] + 0.05, c[2] - 0.01)); HU["x_n%d" % i] = ("x_c%d" % i, (c[0] + 0.025, c[1] + 0.05, c[2] - 0.01))
HU.update({"xtL": ("x_c0", (LUG[0][0] - 0.05, 0.46, 1.155)), "xtR": ("x_c0", (LUG[0][0] + 0.05, 0.46, 1.155)), "xt0": ("x_c0", (LUG[0][0], 0.6, 1.07)), "xt2": ("x_c2", (LUG[2][0], 0.58, 1.07))})
PU = {"ca": (0, 0.6, 0.67), "ta2": (0, -0.74, 0.42), "cad": (0, -0.5, 0.02), "wrL": (-0.095, 0.25, 0.0), "wrR": (0.095, 0.25, 0.0), "anL": (-0.095, -0.36, 0.0), "anR": (0.095, -0.36, 0.0)}
TEX = 1024


def pelaje(Q, N, a="#5f4b3a", b="#2c2420", pelada=0.0, sem=1, desc=(0, 0, 0)):
    """relieve y color del pelo corto: hebras peinadas hacia atrás, sarna rosada con costras, barro"""
    sa = rampa(0.16, 0.3, ruido(Q, 7, (sem, 3, 1)) + 0.1 * ruido(Q, 40, (1, sem, 1)) + pelada); w = Q + 0.01 * np.stack([ruido(Q, 20, (k, sem, 2)) for k in (1, 5, 9)], 1)
    he = cresta(w, (150, 34, 110), (sem, 1, 1), 1.5, 1); gr = cresta(w, (48, 13, 36), (sem, 2, 1), 1.6, 1.4); d = (0.0016 * he + 0.0034 * gr) * (1 - 0.9 * sa) - 0.0012 * sa + sa * 0.0012 * (cresta(Q, (60, 60, 60), (4, 4, sem)) - 0.3) + 0.0022 * rampa(0.4, 0.6, ruido(Q, 75, (2, 2, sem))) * sa
    C = np.tile(rgb(a), (len(Q), 1)); C = tinte(C, b, 0.85 * rampa(-0.25, 0.35, ruido(Q, 6, (2, sem, 5)) + 0.5 * N[:, 2])); C = C * (0.62 + 0.34 * he + 0.3 * gr)[:, None]; pi = np.tile(rgb("#a3776a"), (len(Q), 1)); pi = tinte(pi, "#6f4a4c", 0.7 * rampa(-0.2, 0.4, ruido(Q, 22, (sem, 1, 7)))); pi = tinte(pi, "#5a1c16", 0.85 * rampa(0.3, 0.5, ruido(Q, 48, (2, 2, sem)))); C = C + (pi - C) * sa[:, None]
    C = tinte(C, "#3f1512", 0.8 * rampa(0.36, 0.5, ruido(Q, (14, 14, 8), (1, 7, sem)))); return d, tinte(C, "#352b20", 0.7 * rampa(0.2, 0.02, Q[:, 2] + 0.08 * ruido(Q, 12))), sa


def arma():
    f = F(20); ar = Euler
    f.esf((0, 0.15, 0.485), (0.086, 0.17, 0.118), ar((0.08, 0, 0))); f.esf((0, 0.24, 0.5), (0.078, 0.09, 0.1)); f.tubo([(0, 0.04, 0.5), (0, -0.1, 0.535), (0, -0.2, 0.545), (0, -0.3, 0.535)], [0.088, 0.054, 0.05, 0.07]); f.esf((0, -0.33, 0.525), (0.07, 0.085, 0.065)); f.tubo([(0, 0.24, 0.53), (0, 0.33, 0.57), (0, 0.42, 0.62), (0, 0.48, 0.65)], [0.09, 0.068, 0.056, 0.05]); f.tubo([(0, 0.3, 0.5), (0, 0.4, 0.57)], [0.055, 0.045])
    for s in (1, -1):
        n = "LR"[s > 0]; a, b, c = (P_(q + n) for q in ("sh", "el", "wr")); X = lambda x, y, z: (s * x, y, z)
        f.esf(X(0.062, 0.2, 0.54), (0.026, 0.06, 0.085), ar((0.35, s * 0.18, 0))); f.esf(X(0.084, 0.19, 0.44), (0.033, 0.058, 0.075), ar((-0.5, 0, 0))); f.tubo([a, X(0.094, 0.17, 0.39), b], [0.046, 0.037, 0.024]); f.esf(X(0.098, 0.115, 0.335), (0.015, 0.026, 0.028)); f.tubo([b, X(0.1, 0.165, 0.25), X(0.097, 0.19, 0.16), c], [0.026, 0.026, 0.0165, 0.0165]); f.esf(X(0.096, 0.2, 0.078), (0.0195, 0.021, 0.02)); f.tubo([c, X(0.095, 0.222, 0.035)], [0.0165, 0.019]); f.tubo([X(0.094, 0.18, 0.085), X(0.094, 0.172, 0.07)], [0.007, 0.006])
        f.esf(X(0.06, -0.3, 0.575), (0.024, 0.045, 0.026), ar((0.5, 0, 0))); f.esf(X(0.082, -0.335, 0.465), (0.036, 0.066, 0.095), ar((-0.42, 0, 0))); f.esf(X(0.09, -0.275, 0.39), (0.032, 0.045, 0.07), ar((-0.5, 0, 0))); a, b, c = (P_(q + n) for q in ("th", "kn", "an")); f.tubo([a, X(0.095, -0.275, 0.38), b], [0.05, 0.042, 0.028]); f.esf(X(0.1, -0.23, 0.305), (0.02, 0.018, 0.024)); f.tubo([b, X(0.099, -0.33, 0.245), c], [0.03, 0.024, 0.0135]); f.tubo([X(0.097, -0.36, 0.25), X(0.095, -0.437, 0.185)], [0.013, 0.0065]); f.esf(X(0.095, -0.428, 0.178), (0.0135, 0.018, 0.019)); f.tubo([c, X(0.095, -0.405, 0.08), X(0.095, -0.395, 0.035)], [0.0145, 0.0135, 0.018])
        for (x, y) in ((0.095, 0.228), (0.095, -0.385)):   # garras con sus cuatro dedos y almohadillas
            f.esf(X(x, y, 0.02), (0.024, 0.028, 0.017))
            for q in range(4): dx = (q - 1.5) * 0.0145; fy = 0.032 if q in (1, 2) else 0.022; f.tubo([X(x + dx * 0.7, y + 0.008, 0.027), X(x + dx, y + fy, 0.026), X(x + dx * 1.1, y + fy + 0.018, 0.012)], [0.0095, 0.0105, 0.0085]); pieza(F(6).cil(X(x + dx * 1.1, y + fy + 0.022, 0.013), X(x + dx * 1.2, y + fy + 0.044, 0.003), 0.0048, 0.0006), negra, ("wr" if y > 0 else "an") + n, "hueso")
    f.tubo([(0, -0.38, 0.555), (0, -0.46, 0.54), (0, -0.54, 0.49), (0, -0.62, 0.44), (0, -0.74, 0.42)], [0.026, 0.018, 0.015, 0.011, 0.004])
    bm = funde(f, 0.0046, 9); Q, N = datos(bm); d, C, sa = pelaje(Q, N, sem=3); x, y, z = Q.T; lad = np.abs(N[:, 0])
    tor = rampa(-0.1, -0.05, y) * rampa(0.28, 0.2, y) * rampa(0.36, 0.4, z) * rampa(0.6, 0.55, z) * rampa(0.2, 0.6, lad) * (np.abs(x) > 0.02); co = np.sin((y + 0.32 * (z - 0.5) + 0.6 * np.abs(z - 0.5) ** 1.5) * 2 * math.pi / 0.037); d += tor * (0.0055 * np.clip(co, -0.7, 1)); C = tinte(C, "#150f0d", 0.5 * tor * rampa(0.0, -0.8, co))   # costillas
    lo = np.exp(-(x / 0.014) ** 2) * rampa(0.5, 0.56, z) * (N[:, 2] > 0.2) * (y < 0.44) * (y > -0.45); d += 0.006 * lo * (0.5 + 0.5 * np.sin(y * 2 * math.pi / 0.0505)); C = tinte(C, "#5c2a24", 0.65 * lo)
    d -= 0.012 * rampa(0.06, 0.0, np.abs(y + 0.16)) * rampa(0.5, 0.9, lad) * rampa(0.6, 0.5, z)   # ijar hundido
    he = np.linalg.norm((Q - (0.085, 0.06, 0.47)) * (0.5, 1, 1.35), axis=1) + 0.012 * ruido(Q, 30, (3, 3, 3)); m = rampa(0.062, 0.05, he) * (x > 0); co2 = rampa(0.0, 0.7, co); d += m * (-0.013 + 0.013 * co2) + 0.003 * np.exp(-((he - 0.062) / 0.006) ** 2) * (x > 0); C = tinte(C, "#5e1512", m); C = tinte(C, "#c2ab84", 0.9 * m * rampa(0.35, 0.8, co2)); C = tinte(C, "#2a0707", m * rampa(0.15, 0.0, co2)); C = tinte(C, "#3b0f0c", 0.8 * rampa(0.02, 0.0, np.abs(he - 0.07)) * (x > 0)); C = tinte(C, "#43100d", 0.75 * (x > 0.03) * rampa(0.035, 0.01, np.abs(y - 0.06 + 0.02 * ruido(Q, 20))) * rampa(0.45, 0.42, z) * rampa(0.3, 0.38, z))
    ma = rampa(0.05, 0.02, z); C = tinte(C, "#1d1613", 0.6 * ma); pon(bm, Q + N * d[:, None]); RG = r_auto([h for h in HU if h != "cad" and not h.startswith("x")], 0.032); parte("perro", bm, 4600, np.clip(C, 0, 1), RG, "pelaje", 1.2, rayo=0.014)
    for k in range(14):   # espinazo: apófisis que rompieron la piel
        y = 0.4 - k * 0.0585; z = float(np.interp(y, [-0.36, -0.2, 0.0, 0.2, 0.3, 0.4], [0.583, 0.59, 0.588, 0.612, 0.632, 0.668])); h = 0.045 + 0.04 * math.sin(min(1, k / 11) * math.pi) + 0.008 * (k % 3); b = "cu" if y > 0.3 else "pe" if y > 0.12 else "sp" if y > -0.16 else "hips"; pieza(F().loft([(0, y, z - 0.015), (0.001 * (k % 3 - 1), y - 0.006, z + h * 0.3), (0.003 * (k % 3 - 1), y - 0.018, z + h * 0.7), (0, y - 0.034, z + h)], [(0.017, 0.032), (0.009, 0.022), (0.0065, 0.016), (0.002, 0.004)], 0.002, arriba=(0, 1, 0)), lambda p, n, z=z, h=h: mezcla(hueso(p, n), "#4a130f", 0.9 * ss(z + h * 0.55, z + h * 0.1, p.z)), b, "hueso")
    t = BVHTree.FromBMesh(bm); random.seed(4); ra = []
    def sobre(p, u):
        h = t.find_nearest(Vector(p))
        if h[0] is not None: ra.append((h[0], h[1]))
    for k in range(34): y = random.uniform(0.2, 0.46); sobre((random.choice((-1, 1)) * random.uniform(0.02, 0.06), y, 0.6 + 0.4 * max(0, y - 0.25)), 0)   # cogotera
    for k in range(16): s = random.choice((-1, 1)); sobre((s * 0.1, -0.4 + random.uniform(-0.02, 0.02), random.uniform(0.36, 0.5)), 0)
    for k in range(12): y = -0.48 - 0.02 * k; sobre((random.uniform(-0.02, 0.02), y, float(np.interp(y, [-0.74, -0.54, -0.46], [0.4, 0.47, 0.52]))), 0)
    for k in range(12): sobre((random.uniform(-0.04, 0.04), random.uniform(0.2, 0.34), 0.38), 0)
    mechas("pelos", ra, lambda p: (0, -1, -0.15), lambda p: 0.075 if p.y > 0.15 else 0.06, 0.018, lambda p, n: mezcla("#3d3027", "#191412", 0.5 + 0.9 * nz(V((p.x * 200, p.y * 60, p.z * 200)))), RG, sem=3)
    aro(0.078, 0.012, (0, 0.37, 0.592), "#3a2418", "cu", rot=(-0.95, 0, 0), mat="cuero", n=24, m=8); P = curva([(0, 0.4, 0.51), (0.03, 0.3, 0.2), (0.05, 0.1, 0.02), (-0.02, -0.15, 0.015), (0.04, -0.4, 0.015)], 5)
    for k in range(len(P) - 1): dd = P[k + 1] - P[k]; aro(0.032, 0.009, tuple((P[k] + P[k + 1]) / 2), fierro, "cad", rot=tuple((V(dd).to_track_quat("X", "Z") @ Euler((R90 * (k % 2), 0, 0)).to_quaternion()).to_euler()), mat="chapa", n=12, m=6, esc=(1.35, 0.8, 1))
    for i, c in enumerate(LUG): cara(i, np.array(c), RAZAS[i]); print("perro", i)


def cara(i, c, r):
    la, an, al, cr = r["la"], r["an"], r["al"], r["craneo"]; bn = "x_c%d" % i; E = Euler; W = lambda x, y, z: (c[0] + x, c[1] + y, c[2] + z)
    f = F(18); f.esf(W(0, -0.005, 0.018), (0.056 * cr, 0.07, 0.054 * cr)); f.tubo([W(0, -0.05, -0.005), W(0, 0.02, 0.0)], [0.05, 0.05 * cr]); f.esf(W(0, 0.05, 0.012), (0.036 * an, 0.05, 0.032 * al)); f.esf(W(0, -0.045, 0.06 * cr), (0.011, 0.035, 0.014))
    for s in (1, -1): f.esf(W(s * 0.043 * cr, 0.02, 0.0), (0.02 * an, 0.042, 0.03)); f.tubo([W(s * 0.02, 0.055, 0.04 * cr), W(s * 0.043 * cr, 0.028, 0.038 * cr)], [0.011, 0.013])
    if r["oreja"] != "caida":
        for s in (1, -1):
            if r["oreja"] == "parada": f.tubo([W(s * 0.036, -0.03, 0.055), W(s * 0.048, -0.04, 0.09), W(s * 0.055, -0.045, 0.135 if s > 0 else 0.1)], [0.022, 0.016, 0.004 if s > 0 else 0.011])
            else: f.tubo([W(s * 0.048, -0.025, 0.06), W(s * 0.062, -0.035, 0.085)], [0.016, 0.009])
    def hundido(Q, N):
        q = Q - c; o = np.zeros(len(Q))
        for s in (-1, 1): o = np.maximum(o, rampa(0.021, 0.008, np.linalg.norm((q - (s * 0.039 * cr, 0.043, 0.022 * cr)) * (1, 1, 1.25), axis=1)))
        return o
    bm = funde(f, 0.0032, 7); Q, N = datos(bm); d, C, sa = pelaje(Q + (0, 0, 0.6), N, r["a"], r["b"], -0.05, sem=5 + 3 * i); q = Q - c; o = hundido(Q, N); d = d * 0.7 - 0.0105 * o + 0.0035 * np.exp(-((o - 0.25) / 0.16) ** 2); C = tinte(C, "#3a1715", 0.9 * rampa(0.15, 0.6, o)); C = tinte(C, "#0d0506", 0.95 * rampa(0.7, 1, o))
    if r["oreja"] == "parada":
        for s in (-1, 1): k = rampa(0.016, 0.007, np.linalg.norm((q - (s * 0.05, -0.025, 0.095)) * (1, 0.6, 0.45), axis=1)) * (N[:, 1] > 0.1); d -= 0.009 * k; C = tinte(C, "#6b4040", 0.8 * k)
    ga = rampa(0.045, 0.075, q[:, 1]); C = tinte(C, "#4a0f10", 0.9 * ga)
    if i == 1: k = rampa(0.036, 0.028, np.linalg.norm(q - (0.03, -0.01, 0.062), axis=1) + 0.006 * ruido(Q, 60)); d -= 0.004 * k; C = tinte(C, "#c9b48e", k); C = tinte(C, "#5a1a16", 0.8 * k * rampa(0.7, 0.2, k)); C = tinte(C, "#3a2018", 0.7 * k * cresta(Q, 60, (1, 1, 1), 9, 1))   # cráneo a la vista
    pon(bm, Q + N * d[:, None]); parte("craneo%d" % i, bm, 900, np.clip(C, 0, 1), r_fijo(bn), "pelaje", 1.3, rayo=0.01); t = BVHTree.FromBMesh(bm); random.seed(i + 2); ra = []
    for k in range(22): s = random.choice((-1, 1)); h = t.find_nearest(Vector(W(s * random.uniform(0.02, 0.07), random.uniform(-0.07, -0.02), random.uniform(-0.045, 0.06)))); ra.append((h[0], h[1]))
    mechas("crin%d" % i, ra, lambda p: (0, -1, -0.3), 0.045, 0.014, lambda p, n: mezcla(r["a"], r["b"], 0.6 + 0.8 * nz(V((p.x * 200, p.y * 60, p.z * 200)))), r_fijo(bn), sem=i)
    for s, b in ((-1, "x_m%d" % i), (1, "x_n%d" % i)):   # media boca por lado: se abren como una planta carnívora
        g = F(16); Y = lambda y: 0.045 + (y - 0.045) * la; g.tubo([W(s * 0.024 * an, 0.035, 0.012), W(s * 0.027 * an, Y(0.1), 0.008 * al), W(s * 0.024 * an, Y(0.17), 0.002), W(s * 0.013, Y(0.225), -0.004)], [0.034 * al, 0.027 * al, 0.0225 * al, 0.0205 * al]); g.tubo([W(s * 0.027 * an, 0.02, -0.03), W(s * 0.028 * an, Y(0.1), -0.037 * al), W(s * 0.02 * an, Y(0.2), -0.034 * al)], [0.026, 0.0175 * al, 0.0135 * al]); g.esf(W(s * 0.01, Y(0.238), 0.012 * al), (0.0135, 0.013, 0.011))
        for k in range(2): g.esf(W(s * 0.038 * an, Y(0.13 + 0.05 * k), -0.012), (0.011 * an, 0.03 * la, 0.02 * al))
        bm = funde(g, 0.0026, 6); Q, N = datos(bm); d, C, sa = pelaje(Q + (0, 0, 0.6), N, r["a"], r["b"], 0.0, sem=5 + 3 * i); q = Q - c; me = rampa(0.0075, 0.003, q[:, 0] * s); y = (q[:, 1] - 0.045) / la + 0.045; li = -0.021 * al; bo = np.exp(-((q[:, 2] - li) / 0.0045) ** 2) * rampa(0.05, 0.08, y) * (N[:, 0] * s > 0); na = rampa(0.02, 0.012, np.linalg.norm(q - (s * 0.01, Y(0.242), 0.012 * al), axis=1)); fo = rampa(0.006, 0.003, np.linalg.norm(q - (s * 0.011, Y(0.25), 0.011 * al), axis=1)); ar_ = cresta(q, (30, 95, 40), (i, 1, 1), 1.8, 1.5) * rampa(0.03, 0.06, y) * rampa(0.2, 0.15, y) * (q[:, 2] > -0.01)
        d = d * 0.5 * (1 - me) * (1 - na) - 0.008 * bo + 0.0035 * ar_ - 0.005 * fo + 0.0022 * np.exp(-((q[:, 2] - li) / 0.012) ** 2) * (1 - bo); C = tinte(C, "#15100f", 0.85 * rampa(0.013, 0.006, np.abs(q[:, 2] - li)) * rampa(0.05, 0.08, y)); C = tinte(C, "#561014", 0.95 * bo); C = tinte(C, "#100c0c", na); C = tinte(C, "#4a1210", 0.75 * rampa(0.1, 0.0, np.abs(q[:, 2] - li) * 4 + 0.05 * ruido(Q, 40)) * rampa(0.08, 0.14, y))
        C = tinte(C, "#8a2b2c", me); C = tinte(C, "#380a0d", me * rampa(0.0, 0.4, ruido(Q, 55, (1, 1, i)))); C = tinte(C, "#b56a5c", 0.7 * me * rampa(0.012, 0.004, np.abs(np.abs(q[:, 2] - li) - 0.011))); Q2 = Q + N * d[:, None]; x = (Q2[:, 0] - c[0]) * s; Q2[:, 0] = c[0] + s * np.maximum(x, 0.0035 + 0.0025 * ruido(Q, 70) * me - 0.0 * x); pon(bm, Q2); parte("hocico%d%s" % (i, b[2]), bm, 560, np.clip(C, 0, 1), r_fijo(b), "negra" if False else "pelaje", 1.3, rayo=0.008)
        die = lambda p, n: mezcla(mezcla("#d8c99f", "#8c6f42", ss(-0.2, 0.5, nz(p * 60))), "#4a1512", 0.5 * ss(0.1, 0.5, nz(p * 35)))
        for k in range(7):   # dientes por el corte (apuntan al otro lado) y colmillos por fuera
            y = Y(0.085 + k * 0.023); h = 0.013 + 0.006 * (k % 2)
            for z in (-0.009, -0.034): pieza(F(7).cil(W(s * 0.007, y, z * al), W(-s * (h - 0.004), y + 0.003, z * al + (0.004 if z < -0.02 else -0.004)), 0.0052, 0.0007), die, b, "hueso")
        for y, z0, z1, w in ((0.205, -0.012, -0.046, 0.0066), (0.19, -0.034, -0.003, 0.0058), (0.15, -0.014, -0.032, 0.005), (0.125, -0.014, -0.03, 0.005)): x = s * (0.026 * an if y < 0.18 else 0.021 * an + 0.004); pieza(F(8).cil(W(x * 1.15, Y(y), z0 * al), W(x * 1.2, Y(y) + 0.003, z1 * al), w, 0.0008), die, b, "hueso")
        if r["oreja"] == "caida":
            o = F(12); o.loft([W(s * 0.04, -0.03, 0.056), W(s * 0.066, -0.03, 0.05), W(s * 0.08, -0.018, 0.012), W(s * 0.076, 0.0, -0.03)], [(0.03, 0.012), (0.05, 0.011), (0.052, 0.009), (0.02, 0.006)], 0.004, arriba=(s, 0, 0.3)); ob = funde(o, 0.0028, 6); Q, N = datos(ob); d, C, _ = pelaje(Q + (0, 0, 0.6), N, "#4a3a2e", "#241c18", 0, 9); C = tinte(C, "#7a4d48", 0.7 * (N[:, 0] * s < -0.2)); pon(ob, Q + N * d[:, None] * 0.6); parte("oreja%s" % b[2], ob, 170, np.clip(C, 0, 1), r_fijo("xtL" if s < 0 else "xtR"), "pelaje", 1.0, rayo=0.008)
    ga = F(12); ga.esf(W(0, 0.05, -0.012), (0.026 * an, 0.04, 0.026)); bulto_carne("garganta%d" % i, ga, 130, r_fijo(bn), sem=i, voxel=0.0035, a="#6a1a1c", b="#360a0e", rojo="#22060a")
    if r["lengua"]: l = r["lengua"]; g = F(12); g.loft([W(0, 0.05, -0.02), W(0.004, 0.1, -0.02), W(0.01, 0.05 + l * 0.75, -0.032), W(0.014, 0.05 + l, -0.075), W(0.012, 0.05 + l * 1.02, -0.11)], [(0.026, 0.014), (0.03, 0.012), (0.032, 0.009), (0.028, 0.007), (0.01, 0.004)], 0.004); bulto_carne("lengua%d" % i, g, 200, r_fijo("xt%d" % i), sem=i, voxel=0.003, a="#9c4450", b="#6b2430", rojo="#4a1420")
