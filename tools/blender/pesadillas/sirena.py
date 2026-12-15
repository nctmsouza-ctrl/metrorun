# LA SIRENA — altísima, en punta de pies; de la boca desencajada le sale un embudo de hueso como megáfono, y el pecho se abre en dos puertas de costillas con un parlante de carne adentro. 2,6 m.
import caras as _C
from piezas import _lim
from vestir import *
HU = {"hips": (None, (0, -0.02, 1.36)), "sp": ("hips", (0, -0.06, 1.58)), "pe": ("sp", (0, -0.03, 1.82)), "cu": ("pe", (0, 0.0, 2.1)), "cu2": ("cu", (0, 0.05, 2.26)), "em": ("cu2", (0, 0.1, 2.4)), "coL": ("pe", (-0.13, 0.0, 1.86)), "coR": ("pe", (0.13, 0.0, 1.86))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("pe", (s * 0.19, -0.03, 2.03)); HU["el" + n] = ("sh" + n, (s * 0.28, -0.08, 1.52)); HU["wr" + n] = ("el" + n, (s * 0.26, 0.06, 1.02))
    HU["th" + n] = ("hips", (s * 0.1, -0.02, 1.32)); HU["kn" + n] = ("th" + n, (s * 0.11, 0.06, 0.78)); HU["an" + n] = ("kn" + n, (s * 0.11, -0.05, 0.25))
    for k, pa in (("xd", "wr"), ("xe", "xd"), ("xp", "wr")): HU[k + n] = (pa + n, HU["wr" + n][1])
HU.update({"x_c0": ("em", HU["em"][1]), "x_m0": ("x_c0", HU["em"][1]), "xt0": ("em", (0, 0.0, 2.44)), "xt0b": ("xt0", (0, -0.1, 2.2)), "xt1": ("hips", (0, 0.1, 1.2)), "xt2": ("hips", (0, -0.16, 1.2)), "xt3": ("sp", (0, -0.15, 1.5))})
PU = {"em": (0, 0.5, 2.46), "wrL": (-0.25, 0.1, 0.68), "wrR": (0.25, 0.1, 0.68), "anL": (-0.11, 0.05, 0.0), "anR": (0.11, 0.05, 0.0), "coL": (-0.05, 0.14, 1.75), "coR": (0.05, 0.14, 1.75)}
TEX = 2048
PIEL = dict(a="#bfb0a8", b="#8a7378", frio="#5f5c74", rojo="#83404a", mancha="#4a3a55", sucio=0.4)
PECHO = np.array((0, 0.06, 1.84))


def hueco(Q): return 1 - np.linalg.norm((Q - PECHO) / (0.1, 9, 0.185), axis=1) + 0.16 * ruido(Q, 22, (3, 1, 1))


def arma():
    art = {"pelvis": (0, -0.02, 1.38), "spine-3": (0, -0.05, 1.54), "spine-2": (0, -0.07, 1.7), "spine-1": (0, -0.05, 1.88), "neck": (0, 0.0, 2.1), "head": HU["em"][1]}
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")): art.update({l + "-shoulder": HU["sh" + n][1], l + "-elbow": HU["el" + n][1], l + "-hand": HU["wr" + n][1], l + "-hand-dir": (-s * 0.05, 0.12, -1), l + "-hand-dorso": (s, 0.15, 0), l + "-mano": 1.75, l + "-upper-leg": HU["th" + n][1], l + "-knee": HU["kn" + n][1], l + "-ankle": HU["an" + n][1], l + "-pie": (s * 0.05, 0.42, -1)})
    P, J = postura("f", art, {"l": (0.22, 0.1), "r": (0.3, 0.16)}, grueso=0.82, brazo=0.8, nudo=0.022); Z = J["zona"]; T = T0; lado = {"l": "L", "r": "R"}
    ci = np.exp(-((P[:, 2] - 1.6) / 0.13) ** 2) * (Z == "t"); P = P.copy(); P[:, 0] *= 1 - 0.3 * ci; P[:, 1] = -0.05 + (P[:, 1] + 0.05) * (1 - 0.3 * ci)   # cintura chupada
    pa = {"s": ["sh"], "e": ["el"], "m": ["wr"], "d": ["wr"], "u": ["th"], "k": ["kn", "an"]}; p0 = r_zonas(P, Z, lambda z: ["hips", "sp", "pe", "cu", "cu2", "em"] if z == "t" else [b + lado[z[0]] for b in pa[z[1]]], 0.055, funde=10)
    def peso(p):   # la piel del borde del hoyo se va con las puertas de costillas
        o = dict(p0(p)); r = math.hypot(p.x / 0.16, (p.z - 1.84) / 0.25); k = ss(1.0, 0.6, r) * ss(0.02, 0.07, p.y) * ss(0.02, 0.06, abs(p.x)) * ss(0.17, 0.09, abs(p.z - 1.85))
        if k > 0.02: o = {h: w * (1 - k) for h, w in o.items()}; o["co" + "LR"[p.x > 0]] = k
        return _lim(o)
    def flaco(Q, N):
        x, y, z = Q.T; o = 0.0065 * rampa(1.62, 1.68, z) * rampa(2.0, 1.94, z) * rampa(0.3, 0.7, np.abs(N[:, 0])) * (np.abs(x) < 0.2) * np.sin((z + 0.5 * y) * 2 * math.pi / 0.047)
        o += 0.009 * np.exp(-(x / 0.013) ** 2) * (N[:, 1] < -0.2) * rampa(1.35, 1.42, z) * np.sin(z * 2 * math.pi / 0.056); cl = np.exp(-((z - 2.02 - 0.05 * np.abs(x)) / 0.011) ** 2) * (y > 0) * (np.abs(x) < 0.17) * (np.abs(x) > 0.02); return o + 0.008 * cl + 0.003 * cresta(Q, (16, 16, 50), (2, 1, 1))
    def piel(nom, zona, tris, sem, post=None, abre_=False, prio=1.0, pre=None):
        bm, ids = malla(P, QUADS, zona); bm = afina(bm, 2); Q, N = datos(bm); d, ve, g = piel_esculpe(Q, N, sem, venas=2.0, flaco=1.5); d = d + (post(Q, N) if post else 0); Q2 = Q + N * d[:, None]; pon(bm, Q2)
        if abre_: rompe(bm, lambda q: np.where(q[:, 1] > 0.0, hueco(q), -1)); dobladillo(bm, 0.014)
        Q, N = datos(bm); d, ve, g = piel_esculpe(Q, N, sem, venas=2.0); C = piel_color(Q, N, sem, ve, g, **PIEL)
        if abre_: h = np.where(Q[:, 1] > -0.01, hueco(Q), -1); C = tinte(C, "#7a2226", rampa(-0.3, -0.06, h)); C = tinte(C, "#2c0709", 0.9 * rampa(-0.09, 0.0, h)); go = rampa(0.0, 0.3, ruido(Q, (60, 60, 4), (1, 4, 2))) * rampa(1.35, 1.7, Q[:, 2]) * rampa(1.72, 1.66, Q[:, 2]) * rampa(0.1, 0.05, np.abs(Q[:, 0])) * (Q[:, 1] > 0); C = tinte(C, "#3a0c0e", 0.85 * go)
        return parte(nom, bm, tris, np.clip(C, 0, 1), solo(peso, pre) if pre else peso, "carne", prio)
    piel("torso", np.isin(Z, ["t", "ls", "rs", "le", "re"]) & (P[:, 2] < 2.1 + 0.2 * 1) & (T[:, 2] < 0.67) & (np.minimum(*[np.linalg.norm(P - J[l + "-hand"], axis=1) for l in "lr"]) > 0.045), 4300, 6, flaco, True); desnudo("cuello", P, usa_cuello() & (np.abs(P[:, 0]) < 0.13), 700, peso, sem=7, flaco=2.0, post=lambda Q, N: 0.004 * (np.abs(np.sin(np.arctan2(Q[:, 0], Q[:, 1] - 0.03) * 4)) - 0.4) * rampa(2.08, 2.14, Q[:, 2]) + 0.0035 * np.sin(Q[:, 2] * 2 * math.pi / 0.022) * rampa(0.03, 0.0, np.abs(Q[:, 0])) * (N[:, 1] > 0), **PIEL)
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")): mano_piel("mano" + n, l, P, J, Z, HU, "wr" + n, ("xd" + n, "xe" + n, "xp" + n), solo(peso, ("sh" + n, "el" + n, "wr" + n)), 1300, 3 + s, desde=0.07, **PIEL); piel("pierna" + n, np.isin(Z, [l + "u", l + "k"]), 1500, 10 + s, lambda Q, N: 0.003 * cresta(Q, (26, 26, 7), (s, 1, 1)), pre=("hips", "th" + n, "kn" + n, "an" + n))
    # ---- adentro del pecho: cavidad, cono de parlante hecho de músculo estriado y las costillas, que son las puertas
    f = F(16); f.esf((0, -0.015, 1.83), (0.142, 0.062, 0.25)); f.esf((0, -0.035, 1.6), (0.1, 0.048, 0.16)); bm = funde(f, 0.006, 4); Q, N = datos(bm); d, C = carne_viva(Q, N, 3, np.ones(len(Q)), a="#6b1f22", b="#3b0d10", rojo="#1d0506"); d = np.where(N[:, 1] > 0.2, -0.0, 0) + d * 0.6; pon(bm, Q + N * d[:, None] + np.stack([0 * d, -0.045 * rampa(0.2, 0.7, N[:, 1]), 0 * d], 1)); parte("cavidad", bm, 620, np.clip(C, 0, 1), r_fijo("pe"), "carne", 0.9)
    M = Euler((-R90, 0, 0)); pf = [(0.0, -0.05), (0.018, -0.046), (0.03, -0.036), (0.034, -0.03)] + [(0.036 + 0.052 * t / 9, -0.03 + 0.055 * t / 9 + 0.0022 * (t % 2)) for t in range(10)] + [(0.092, 0.032), (0.098, 0.034), (0.1, 0.028), (0.097, 0.018), (0.04, -0.05), (0, -0.06)]
    def cono(p, n): r = math.hypot(p.x, (p.z - 1.83) / 1.4); a = math.atan2(p.x, p.z - 1.83); return mezcla(mezcla(mezcla("#8a4038", "#4d1a1c", 0.5 + 0.5 * math.sin(a * 40 + 4 * nz(p * 30))), "#16080a", ss(0.05, 0.02, r)), "#b98a72", 0.6 * ss(0.087, 0.095, r))
    pieza(F().torno(pf[::-1], c=(0, 0.035, 1.83), n=40, esc=(1, 1.4), rot=M), cono, "pe", "carne", liso=True, prio=1.5)
    for s in (1, -1):
        n = "LR"[s > 0]
        for k in range(8):
            z = 2.0 - k * 0.046; w = 0.142 - 0.006 * abs(k - 3); co = curva([(s * 0.1, -0.02, z + 0.005), (s * w, 0.03, z - 0.012), (s * (w - 0.015), 0.1, z - 0.03), (s * (0.07 + 0.006 * (k % 3)), 0.142, z - 0.045), (s * (0.022 + 0.012 * (k % 2)), 0.15, z - 0.04)], 5); g = F(); g.loft([tuple(p) for p in co], [(0.0075 * (1 - 0.5 * (i / (len(co) - 1)) ** 3), 0.017 * (1 - 0.65 * (i / (len(co) - 1)) ** 2)) for i in range(len(co))], 0.003)
            pieza(g, lambda p, nn: mezcla(hueso(p, nn), "#541615", 0.85 * ss(0.05, 0.4, nz(p * 22)) + 0.5 * ss(0.05, 0.0, p.y)), None, "hueso", regla=r_auto(["pe", "co" + n], 0.03), liso=True)
        f = F(10)   # hebras de músculo entre costilla y costilla
        for k in range(7): z = 1.98 - k * 0.046; f.tubo([(s * 0.135, 0.04, z), (s * 0.132, 0.085, z - 0.03), (s * (0.1 - 0.01 * (k % 3)), 0.125, z - 0.06)], [0.011, 0.007, 0.002])
        bulto_carne("hebras" + n, f, 300, r_fijo("co" + n), sem=s + 3, voxel=0.0035, a="#8a3a36", b="#571a1c")
    cabeza_embudo(); vestido(P, Z, J, peso)
    for pts, c in ((((0, -0.12, 1.95), (0.07, -0.145, 1.75), (-0.04, -0.15, 1.5), (0.06, -0.2, 1.15), (0.05, -0.19, 0.75), (0.1, -0.2, 0.5)), "#141416"), (((0, -0.12, 1.95), (-0.07, -0.145, 1.78), (0.02, -0.15, 1.5), (-0.07, -0.2, 1.2), (-0.05, -0.2, 0.95)), "#5a1d1a")): tubo(list(pts), 0.0075, c, "sp", mat="goma", n=7, lados=7, regla=lambda p: {"pe": 1.0} if p.z > 1.8 else {"sp": 1.0} if p.z > 1.5 else {"xt3": 1.0})
    f = F(16); f.tubo([(0, -0.02, 2.04), (0, 0.005, 2.16), (0, 0.05, 2.28), (0, 0.085, 2.37), (0, 0.1, 2.41)], [0.058, 0.04, 0.037, 0.045, 0.05])   # cuello estirado: tráquea y tendones
    for k in range(8): a = k * 0.785; f.tubo([(math.sin(a) * 0.075, -0.02 + math.cos(a) * 0.055, 2.05), (math.sin(a + 0.25) * 0.04, 0.005 + math.cos(a + 0.25) * 0.038, 2.17), (math.sin(a + 0.5) * 0.038, 0.05 + math.cos(a + 0.5) * 0.036, 2.28), (math.sin(a + 0.6) * 0.056, 0.085 + math.cos(a + 0.6) * 0.045, 2.39)], [0.013, 0.0095, 0.0095, 0.012])
    for k in range(9): f.toro((0, 0.036 + 0.0125 * k * 0.5 + 0.012 * (k / 8) ** 2, 2.14 + k * 0.022), 0.017, 0.0065, rot=Euler((0.3, 0, 0)))
    bm = funde(f, 0.004, 6); Q, N = datos(bm); d, ve, g = piel_esculpe(Q, N, 7, venas=2.2, flaco=2); pon(bm, Q + N * d[:, None]); parte("garganta", bm, 1100, np.clip(tinte(piel_color(Q, N, 7, ve, g, **PIEL), "#4a2030", 0.45 * rampa(0.002, -0.003, d)), 0, 1), r_auto(["pe", "cu", "cu2", "em"], 0.04), "carne", 1.2, rayo=0.015)
    f = F(12); f.esf((0, -0.115, 1.95), (0.03, 0.02, 0.035)); f.toro((0, -0.122, 1.95), 0.024, 0.012, rot=Euler((R90, 0, 0))); bulto_carne("enchufe", f, 160, r_fijo("pe"), sem=8, voxel=0.004); cy2(0.02, 0.03, (0.1, -0.2, 0.48), "#26262a", "xt3", mat="plastico")


def cabeza_embudo():
    o = HU["em"][1]; K = _C.cabeza_real(0, dict(sem=71.3, mujer=1.0, edad=0.35, flaco=1.5, gordo=-0.5, boca=1.05, labios=1.3, abre_ojo=1.7, ojera=1.6, cejas=0.35, pelo_c="#17120f", labio="#6a1626", iris="#8f9aa0", ojo="#cfc3b4", mira=(0.0, 0.8), sangre=1.4, piel=PIEL, tira=[((s * 0.04, 0.14, 0.75), (0.03, 0.04, 0.03), (s * 0.006, 0.01, -0.004)) for s in (-1, 1)]), o, tris=2200)
    M = K["M"]; a, b = M((0, 0.135, 0.765)), K["J"]((0, 0.13, 0.748)); c = (a + b) / 2 + Vector((0, -0.045, 0)); R = Euler((-R90 + 0.1, 0, 0)); Rm = R.to_matrix(); Ri = Rm.inverted()
    per = [(0.0, 0.0), (0.02, 0.0), (0.026, 0.02), (0.029, 0.06), (0.036, 0.11), (0.05, 0.165), (0.073, 0.22), (0.11, 0.275), (0.16, 0.325), (0.215, 0.365), (0.256, 0.392), (0.266, 0.402), (0.259, 0.408), (0.212, 0.377), (0.155, 0.338), (0.103, 0.287), (0.066, 0.23), (0.043, 0.17), (0.029, 0.11), (0.02, 0.06), (0.0, 0.055)]
    g = F().torno(per, n=64, esc=(1, 1.04)); bm = g.bm; bm = afina(bm, 1); Q, N = datos(bm); an = np.arctan2(Q[:, 1], Q[:, 0]); r = np.hypot(Q[:, 0], Q[:, 1]); k = rampa(0.3, 0.41, Q[:, 2]); ci = np.stack([np.cos(an) * 1.6, np.sin(an) * 1.6, 0 * an], 1); afu = (N[:, 2] < 0.15)
    Q[:, 2] += k * (0.05 * ruido(ci, 2.3, (1, 1, 1)) + 0.03 * np.abs(ruido(ci, 7, (2, 4, 1))) - 0.045 * rampa(0.35, 0.6, cresta(ci, 4.2, (5, 1, 1), 4, 1)))   # canto quebrado, con rajaduras
    es = np.stack([np.cos(an) * 1.0, np.sin(an) * 1.0, Q[:, 2] * 1.5], 1); ve = cresta(es, (9, 9, 3), (1, 2, 3), 2.6, 2); po = rampa(0.3, 0.5, ruido(Q, 60, (2, 2, 2))); d = 0.003 * (ve - 0.3) - 0.0035 * po + 0.0025 * np.sin(Q[:, 2] * 2 * math.pi / 0.05) * afu * rampa(0.35, 0.2, Q[:, 2]) + 0.003 * ruido(Q, 18); pon(bm, Q + N * d[:, None])
    C = np.tile(rgb("#c9b995"), (len(Q), 1)); C = tinte(C, "#8f7a56", 0.8 * rampa(-0.2, 0.4, ruido(Q, 12, (1, 5, 1)))); C = tinte(C, "#4b3322", 0.6 * rampa(0.4, 0.0, ve) * rampa(0, 0.2, ruido(Q, 9, (3, 3, 3)) + 0.1)); C = tinte(C, "#3a2016", 0.8 * po); ra = rampa(0.2, 0.02, np.where(afu, r * 1.6 + 0.03, r) + 0.05 * ruido(es, 8, (4, 1, 1))); C = tinte(C, "#7a2326", 0.95 * ra); C = tinte(C, "#1f0507", np.where(afu, 0, rampa(0.07, 0.03, r))); go = rampa(0.15, 0.4, ruido(es, (14, 14, 1.2), (8, 1, 1))); C = tinte(C, "#4a1013", 0.7 * go * rampa(0.36, 0.2, Q[:, 2]))
    bmesh.ops.transform(bm, matrix=Matrix.Translation(c) @ Rm.to_4x4(), verts=bm.verts); bm.normal_update(); parte("embudo", bm, 1900, np.clip(C, 0, 1), r_fijo("em"), "hueso", 1.5, rayo=0.03); W = lambda x, y, z: tuple(c + Rm @ V((x, y, z)))
    sph(W(0, 0, 0.1), (0.03, 0.03, 0.03), "#b03a2a", "em", mat="carne", seg=14); f = F(14); random.seed(5)   # encías y labios que se estiraron por el hueso
    for k in range(15): a = k / 15 * 6.283 + 0.1; l = random.uniform(0.1, 0.2); f.tubo([W(math.cos(a) * 0.034, math.sin(a) * 0.036, 0.035), W(math.cos(a) * 0.033, math.sin(a) * 0.033, 0.07), W(math.cos(a + 0.1) * 0.043, math.sin(a + 0.1) * 0.043, l * 0.75), W(math.cos(a + 0.2) * (0.034 + 0.25 * max(0, l - 0.1)), math.sin(a + 0.2) * (0.034 + 0.25 * max(0, l - 0.1)), l)], [0.013, 0.009, 0.005, 0.002])
    f.toro(W(0, 0, 0.045), 0.03, 0.0125, rot=R, esc=(1.1, 1.15, 1)); bulto_carne("encia", f, 900, r_fijo("em"), sem=4, voxel=0.003, a="#8a3c3e", b="#5c1d22", rojo="#3a0b10")
    _C.pelo(K, "#15100e", largo=0.17, n=70, ancho=0.018, peina=lambda p, n: (n.x * 0.5, -1, -0.5), cae=1.8, casco=420, desorden=0.2, sem=4, tramos=6, vuela=0.004)
    ra = []; random.seed(8); t = K["arb"]
    for k in range(46): a = random.uniform(-1.75, 1.75); h = t.find_nearest(M((math.sin(a) * 0.08, 0.02 - math.cos(a) * 0.07, random.uniform(0.79, 0.9)))); ra.append((h[0], h[1]))
    mechas("melena", ra, lambda p: (p.x * 1.5, -0.6, -1), lambda p: 0.46, 0.022, lambda p, n: mezcla("#1b1512", "#080605", 0.5 + 0.9 * nz(V((p.x * 240, p.y * 240, p.z * 12)))), lambda p: _lim({"em": ss(2.3, 2.42, p.z), "xt0": ss(2.42, 2.3, p.z) * ss(2.08, 2.22, p.z), "xt0b": ss(2.22, 2.08, p.z) + 1e-4}), cae=1.1, abre_=0.25, sem=3, tramos=7, grosor=0.005, mat="pelo")


def vestido(P, Z, J, peso):
    """vestido de fiesta: corpiño reventado y falda larga que se deja caer de verdad y después se hace tiras"""
    raso = tela_usada("#6b2238", "#2c0f1c", 5.0, 0.5, barro=0.5, gasta="#a8687a"); zt = (Z == "t") & (P[:, 2] > 1.3) & (P[:, 2] < 1.99) & (np.abs(P[:, 0]) < 0.17); co = cuelga_ropa(P, QUADS, zt, aire=0.007, holgura=0.03, rigidez=14, dobla=0.05, pasos=int(22 * CALIDAD), fijo=lambda Q: np.maximum(rampa(1.9, 1.96, Q[:, 2]), rampa(1.45, 1.36, Q[:, 2])))
    ho = lambda Q: np.max([np.where(Q[:, 1] > 0, hueco(Q) + 0.22, -1), Q[:, 2] - 1.9 - 0.05 * np.cos(Q[:, 0] * 30) + 0.04 * ruido(Q, 14), 0.06 - np.linalg.norm(Q - (0.08, -0.12, 1.72), axis=1) + 0.05 * ruido(Q, 16), 0.05 - np.linalg.norm(Q - (-0.1, 0.02, 1.56), axis=1) + 0.04 * ruido(Q, 20)], 0); rompe(co, ho); dobladillo(co, 0.008); prenda("corpino", co, 1100, lambda Q, N, h: tinte(raso(Q, N, h), "#2a0a12", 0.7 * rampa(-0.12, 0.0, ho(Q))), peso, "nailon", 1.0, n=1, sem=2, trama=0.8)
    nu, nv = 72, 26; G, FA = [], []
    for j in range(nv + 1):
        v = j / nv; z = 1.47 - 0.98 * v
        for i in range(nu): a = i / nu * 2 * math.pi; q = v ** 0.7; r = 1 + 0.16 * q * math.sin(a * 9 + 0.6) + 0.07 * q * math.sin(a * 17); G.append((math.sin(a) * (0.135 + 0.17 * q) * r, -0.025 - math.cos(a) * (0.11 + 0.17 * q) * r, z))
    for j in range(nv):
        for i in range(nu): a, b = j * nu + i, j * nu + (i + 1) % nu; FA.append((a, a + nu, b + nu, b))
    fa = cuelga_ropa(np.array(G), FA, np.ones(len(G), bool), aire=0.004, holgura=0.0, rigidez=10, dobla=0.04, pasos=int(55 * CALIDAD), fijo=lambda Q: rampa(1.4, 1.44, Q[:, 2]), cuerpo=(P, QUADS), masa=0.3)
    def tira(Q): an = np.arctan2(Q[:, 0], -Q[:, 1]); c = np.stack([np.cos(an), np.sin(an), 0 * an], 1); la = 0.72 + 0.34 * ruido(c, 2.2, (3, 1, 1)) + 0.1 * ruido(c, 9, (1, 2, 1)); ra = cresta(c + 0.02 * ruido(Q, 8)[:, None], (3.1, 3.1, 1), (6, 2, 1), 13, 1) * 1.2 - 0.25 - rampa(0.85, 1.22, Q[:, 2] + 0.1 * ruido(c, 3)) * 1.3; return np.max([la - Q[:, 2], ra * 0.3, 0.03 - np.linalg.norm(Q - (0.16, 0.1, 1.2), axis=1) + 0.05 * ruido(Q, 17)], 0)
    rompe(fa, tira); dobladillo(fa, 0.008)
    def pf(p):
        w = ss(1.28, 0.75, p.z) * 0.75; t = {"hips": ss(1.15, 1.35, p.z) + 0.08, "thL": ss(0.07, -0.07, p.x) * ss(1.4, 1.1, p.z), "thR": ss(-0.07, 0.07, p.x) * ss(1.4, 1.1, p.z)}; s_ = sum(t.values()); o = {h: q / s_ * (1 - w) for h, q in t.items()}; fr = ss(-0.08, 0.06, p.y); o["xt1"] = w * fr; o["xt2"] = w * (1 - fr); return _lim({h: q for h, q in o.items() if q > 0.01})
    prenda("falda", fa, 2600, lambda Q, N, h: tinte(raso(Q, N, h), "#1c0a10", 0.6 * rampa(-0.05, 0.0, tira(Q))), pf, "nailon", 1.0, n=1, sem=6, trama=0.9)
