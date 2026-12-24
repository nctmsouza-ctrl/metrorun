# EL BALÓN — repartidor hinchado de gas: cuerpo humano inflado hasta que la piel se parte, tres balones amarrados a la espalda y una válvula que silba en el pecho.
# 2 m de ancho. Son dos hermanos del Estadio que murieron trayendo el gas: dos caras de cachetes soplados que se sortean.
# Al estilo de los jefes (2026-12-24): piel pálida y cara a la vista; antes era rojizo como de goma.
import caras as _C
from elenco import SOPLA
from vestir import *
HU = {"hips": (None, (0, 0, 0.72)), "pan": ("hips", (0, 0.04, 1.0)), "pe": ("pan", (0, 0, 1.5)), "cu": ("pe", (0, 0.17, 1.86)), "ca": ("cu", (0, 0.25, 1.965)), "val": ("pe", (0, 0.7, 1.42)), "bal": ("pe", (0, -0.5, 1.3))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("pe", (s * 0.6, 0.05, 1.62)); HU["el" + n] = ("sh" + n, (s * 0.98, 0.2, 1.3)); HU["wr" + n] = ("el" + n, (s * 0.95, 0.55, 1.1))
    HU["th" + n] = ("hips", (s * 0.27, 0, 0.7)); HU["kn" + n] = ("th" + n, (s * 0.31, 0.07, 0.4)); HU["an" + n] = ("kn" + n, (s * 0.32, 0, 0.12))
    for k, pa in (("xd", "wr"), ("xe", "xd"), ("xp", "wr")): HU[k + n] = (pa + n, (s * 0.94, 0.65, 1.08))
HU.update({"xt0": ("pe", (0, 0.56, 1.5)), "xt1": ("pe", (-0.36, 0.45, 1.5)), "xt2": ("pe", (0.36, 0.45, 1.5))})
LUG = fila_caras(range(2), HU, z=2.0)
PU = {"ca": (0, 0.3, 2.13), "val": (0, 0.85, 1.42), "bal": (0, -0.6, 1.7), "wrL": (-0.93, 0.7, 1.05), "wrR": (0.93, 0.7, 1.05), "anL": (-0.32, 0.18, 0.02), "anR": (0.32, 0.18, 0.02)}
TEX = 2048
BOLA = (((0, 0.08, 1.12), (0.66, 0.62, 0.56)), ((0, 0.04, 1.5), (0.58, 0.5, 0.4)), ((0, 0.0, 0.78), (0.42, 0.38, 0.24)))
ZUN = ((0.95, "pan"), (1.3, "pan"))


def infla(P, Z, J):
    """el tronco se proyecta sobre tres elipsoides: panza, pecho y cadera"""
    c = np.array((0, 0.05, 1.22)); D = P - c; D[:, 2] *= 0.8; U = D / np.linalg.norm(D, axis=1)[:, None].clip(1e-6); R = np.zeros(len(P))
    for e_, r in BOLA:
        o = (c - np.array(e_)) / r; d = U / r; a = (d * d).sum(1); b = (d * o).sum(1); q = (o * o).sum() - 1; R = np.maximum(R, (-b + np.sqrt(np.clip(b * b - a * q, 0, None))) / a)
    w = ((Z == "t") & (np.linalg.norm((P - J["neck"]) * (1, 1, 1.3), axis=1) > 0.12) & (P[:, 2] < 1.95)) * 1.0; w = alisa(w, ARISTAS, 7); O = P + (c + U * R[:, None] - P) * w[:, None]; return alisa(O, ARISTAS, 5, fijo=w < 0.05), w


def engorda(P, Z, zonas, pts, rads):
    """ningún tramo del brazo o la pierna queda más flaco que rads: la manguera va hinchada hasta la coyuntura"""
    i = np.where(np.isin(Z, zonas))[0]; Q = P[i]; mej = np.full(len(i), 9.0); C_ = np.zeros_like(Q); R_ = np.zeros(len(i))
    for a, b, ra, rb in zip(pts, pts[1:], rads, rads[1:]):
        a, b = np.array(a), np.array(b); t = np.clip(((Q - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); c = a + t[:, None] * (b - a); d = np.linalg.norm(Q - c, axis=1); k = d < mej; mej[k] = d[k]; C_[k] = c[k]; R_[k] = (ra + (rb - ra) * t)[k]
    u = (Q - C_) / mej[:, None].clip(1e-4); O = P.copy(); O[i] = C_ + u * (np.maximum(mej, R_) * 0.75 + R_ * 0.25)[:, None]; return alisa(O, ARISTAS, 4, fijo=~np.isin(Z, zonas))


def cincha(Q): r = Q * (1, 1, 0); return sum(np.exp(-((Q[:, 2] - z - 0.05 * (Q[:, 1] - 0.075)) / 0.03) ** 2) for z, b in ZUN) * (np.linalg.norm(r, axis=1) > 0.35)


def arma():
    art = {"pelvis": (0, 0, 0.75), "spine-3": (0, 0.0, 1.0), "spine-2": (0, 0, 1.25), "spine-1": (0, 0.03, 1.5), "neck": HU["cu"][1], "head": HU["ca"][1]}
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")): art.update({l + "-shoulder": HU["sh" + n][1], l + "-elbow": HU["el" + n][1], l + "-hand": HU["wr" + n][1], l + "-hand-dir": (-s * 0.15, 1, -0.2), l + "-hand-dorso": (s * 0.35, 0.2, 1), l + "-mano": 1.6, l + "-upper-leg": HU["th" + n][1], l + "-knee": HU["kn" + n][1], l + "-ankle": HU["an" + n][1]})
    P, J = postura("m", art, {"l": (0.5, 0.35), "r": (0.42, 0.3)}, grueso=2.15, brazo=2.1, nudo=0.045); Z = J["zona"]; T = T0
    for l, n in (("l", "L"), ("r", "R")):   # pies grandes; muñecas apretadas por la hinchazón
        an = np.array(HU["an" + n][1]); w = alisa(((Z == l + "k") & (P[:, 2] < 0.13)) * 1.0, ARISTAS, 2)[:, None]; P = P + w * ((P - an) * (1.45, 1.45, 1.0) + an - P)
    P, hi = infla(P, Z, J)
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")):
        S_, E_, W_ = (np.array(HU[b + n][1]) for b in ("sh", "el", "wr")); A_ = S_ + (-s * 0.15, -0.02, 0.0); P = engorda(P, Z, [l + "s", l + "e"], [A_, S_, (S_ + E_) / 2, E_, (E_ + W_) / 2, W_], [0.27, 0.21, 0.185, 0.145, 0.125, 0.042])
        K_, N_ = (np.array(HU[b + n][1]) for b in ("kn", "an")); P = engorda(P, Z, [l + "k"], [K_ + (0, 0, 0.05), K_, (K_ + N_) / 2 + (0, -0.02, 0), N_ + (0, 0, 0.05), N_], [0.17, 0.15, 0.15, 0.085, 0.07])
    P = alisa(P, ARISTAS, 2, fijo=~np.isin(Z, ["t", "ls", "rs", "le", "re"]) | (np.linalg.norm(P - J["neck"], axis=1) < 0.2))
    lado = {"l": "L", "r": "R"}; parte_ = {"s": ["sh"], "e": ["el"], "m": ["wr"], "d": ["wr"], "u": ["th"], "k": ["kn", "an"]}
    peso = r_zonas(P, Z, lambda z: ["hips", "pan", "pe"] if z == "t" else [b + lado[z[0]] for b in parte_[z[1]]], 0.13, funde=12)
    # ---- la piel: tirante, brillosa, con estrías moradas, grietas que sangran y la carne hundida bajo cada zuncho
    def cuero(sem):
        def f(Q, N):
            r = np.linalg.norm(Q[:, :2], axis=1); gr = grieta(Q, sem); return -0.055 * cincha(Q) + 0.016 * rampa(0.05, 0.13, np.min([np.abs(Q[:, 2] - z) for z, b in ZUN], 0)) * (r > 0.35) * (Q[:, 2] < 1.5) + 0.012 * ruido(Q, 5, (sem, 2, 1)) - 0.007 * gr + 0.0035 * rampa(0.0, 0.25, gr) * (1 - gr) - 0.004 * estria(Q) + 0.0016 * ruido(Q, 55, (sem, 1, 9)) + 0.0009 * ruido(Q, 130, (4, sem, 2))
        return f
    def grieta(Q, sem): q = Q + 0.03 * np.stack([ruido(Q, 9, (k, sem, 1)) for k in (1, 5, 9)], 1); return np.clip(1 - np.abs(ruido(q, (5.5, 5.5, 3.2), (sem, 4, 2))) / 0.035, 0, 1) * rampa(-0.05, 0.2, ruido(Q, 2.6, (2, sem, 7))) * np.clip(0.2 + hi_(Q), 0, 1)
    hi_ = lambda Q: rampa(0.3, 0.45, np.linalg.norm(Q - (0, 0.05, 1.2), axis=1)) * (Q[:, 2] > 0.55)
    def estria(Q): an = np.arctan2(Q[:, 0], Q[:, 1]); q = np.stack([an * 1.0, 0 * an, Q[:, 2]], 1); return cresta(q, (26, 1, 4.5), (3, 1, 2), 3.2, 2) * rampa(0.0, 0.3, ruido(Q, 3, (9, 1, 1))) * hi_(Q) * rampa(1.5, 1.2, Q[:, 2])
    def hincha(nom, zona, tris, sem, prio=1.0):
        bm, ids = malla(P, QUADS, zona); bm = afina(bm, 2); Q, N = datos(bm); d, ve, g = piel_esculpe(Q * 0.55, N, sem, venas=2.4, flaco=0.0); C = piel_color(Q * 0.55, N, sem, ve, g * 0.4, a="#d6cbc2", b="#b3a29a", frio="#8a8c9c", rojo="#8c6460", mancha="#7a6870", sucio=0.3); gr, es, ci = grieta(Q, sem), estria(Q), cincha(Q)
        C = tinte(C, "#7a5468", 0.6 * es); mo = ruido(Q, 11, (sem, 8, 3)); C = tinte(C, "#8f6060", 0.3 * rampa(0.0, 0.35, mo)); C = tinte(C, "#d8cabd", 0.35 * rampa(-0.05, -0.35, mo)); ca_ = cresta(Q, (16, 16, 16), (sem, 5, 2), 6, 3); C = tinte(C, "#5a4458", 0.4 * ca_ * rampa(0.0, 0.25, ruido(Q, 4, (1, sem, 4)))); C = tinte(C, "#6b5a54", 0.3 * rampa(0.1, 0.5, ruido(Q, 70, (2, 2, sem)))); C = tinte(C, "#ddd2c8", 0.3 * rampa(0.3, 0.7, N[:, 2]) * hi_(Q)); C = tinte(C, "#7a3a36", 0.5 * rampa(0.02, 0.3, gr)); C = tinte(C, "#1f0808", 0.95 * rampa(0.4, 0.8, gr)); C = tinte(C, "#6a4a52", 0.5 * ci); ch = rampa(0.1, 0.4, ruido(Q, (30, 30, 2.5), (sem, 1, 1))) * rampa(0.05, 0.3, ruido(Q, 4, (5, 5, sem))) * hi_(Q); C = tinte(C, "#5a3a3a", 0.35 * ch)
        pon(bm, Q + N * (d * 1.6 + cuero(sem)(Q, N))[:, None]); return parte(nom, bm, tris, np.clip(C, 0, 1), peso, "carne", prio, rayo=0.03)
    cue = np.linalg.norm(P - J["neck"], axis=1); hincha("cuerpo", (np.isin(Z, ["t", "ls", "rs", "lu", "ru"]) | np.isin(Z, ["le", "re"]) & (np.minimum(*[np.linalg.norm(P - J[l + "-hand"], axis=1) for l in "lr"]) > 0.05)) & (P[:, 2] > 0.5) & (P[:, 2] < 1.93) & (T[:, 2] < 0.67), 5400, 3)
    desnudo("cuello", P, usa_cuello() & (np.abs(P[:, 0]) < 0.2), 520, r_auto(["pe", "cu", "ca"], 0.05), sem=5, flaco=0.3, a="#cdbdb0", b="#a68c82", rojo="#94504c")
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")):
        mano_piel("mano" + n, l, P, J, Z, HU, "wr" + n, ("xd" + n, "xe" + n, "xp" + n), peso, 1100, 2 + s, desde=0.13, a="#cdbdb0", b="#a68c82", rojo="#94504c")
        S_, E_ = V(HU["sh" + n][1]), V(HU["el" + n][1]); zuncho("argolla" + n, S_.lerp(E_, 0.74), E_ - S_, P, 0.2, "sh" + n)
        hincha("pantorrilla" + n, (Z == l + "k") & (P[:, 2] > 0.125), 420, 8 + s); zapato_real(0 if s < 0 else 1, P, Z, l, HU["an" + n][1], ["kn" + n, "an" + n], "#4a3822", True, ancho=1.75)
    for z, b in ZUN: h = zuncho("zuncho%d" % (z * 100), V((0, 0.075, z)), V((0, -0.05, 1)), P, 0.8, b, hunde=0.036); h = min(h, key=lambda q: abs(q.x - 0.25) + (q.y < 0)); box((0.25, h.y + 0.005, h.z), (0.1, 0.05, 0.06), fierro, b, bev=0.01, mat="chapa", rot=(0, 0, -0.35)); cy2(0.012, 0.13, (0.25, h.y + 0.04, h.z), "#8d9093", b, rot=(0, R90, -0.35), mat="cromo")
    # ---- polera que no aguantó y pantalón de faena cortado
    cam = tela_usada("#8e8a78", "#5d5a4c", 2.0, 0.6, gasta="#b9b4a2", dibujo=lambda Q, N, C: tinte(C, "#7a3a24", 0.7 * rampa(0.05, 0.04, np.abs(Q[:, 2] - 1.56 - 0.05 * Q[:, 0])) * (Q[:, 1] > 0)))
    zc = np.isin(Z, ["t", "ls", "rs"]) & (T[:, 2] < 0.655) & (P[:, 2] > 1.3) & (np.abs(P[:, 0]) < 0.72); po = cuelga_ropa(P, QUADS, zc, aire=0.012, holgura=0.03, rigidez=12, dobla=0.1, pasos=int(25 * CALIDAD), fijo=lambda Q: rampa(1.6, 1.75, Q[:, 2]))
    ru = lambda Q: np.max([1.5 + 0.1 * ruido(Q, (9, 9, 3), (4, 1, 1)) + 0.03 * ruido(Q, 40) - Q[:, 2] - 0.1 * (Q[:, 1] < 0), 0.16 - np.linalg.norm((Q - (0, 0.5, 1.45)) * (1, 0.5, 0.8), axis=1) + 0.05 * ruido(Q, 14), np.abs(Q[:, 0]) - 0.6 + 0.06 * ruido(Q, 18), 0.07 - np.linalg.norm(Q - (-0.33, 0.35, 1.66), axis=1) + 0.04 * ruido(Q, 22)], 0); rompe(po, ru); dobladillo(po); prenda("polera", po, 1500, lambda Q, N, h: tinte(cam(Q, N, h), "#3a0d0d", 0.6 * rampa(-0.05, -0.004, ru(Q))), peso, "tela", 1.0, n=1, sem=3, trama=0.6)
    for k, (a, b, c) in enumerate((((-0.2, 0.52, 1.54), (0, 0.57, 1.53), (0.2, 0.52, 1.54)), ((-0.5, 0.3, 1.54), (-0.4, 0.41, 1.53), (-0.22, 0.51, 1.54)), ((0.22, 0.51, 1.54), (0.4, 0.41, 1.53), (0.5, 0.3, 1.54)))): faldon("tira%d" % k, [a, b, c], 0.34, ["pe", "xt%d" % k], cam, 4 + k, "tela", 260, vuelo=0.07)
    pan = tela_usada("#46505f", "#262d38", 4.0, 0.4, gasta="#8a929c"); zp = np.isin(Z, ["t", "lu", "ru", "lk", "rk"]) & (P[:, 2] < 0.86) & (P[:, 2] > 0.3); pn = cuelga_ropa(P, QUADS, zp, aire=0.02, holgura=0.08, rigidez=8, dobla=0.1, pasos=int(45 * CALIDAD), fijo=lambda Q: rampa(0.72, 0.8, Q[:, 2]))
    co = lambda Q: 0.36 + 0.05 * ruido(Q, (14, 14, 4), (7, 1, 1)) + 0.015 * ruido(Q, 60) - Q[:, 2]; pn = encima(encima(pn, "cuerpo", 0.02), "cuerpo", 0.018); rompe(pn, co); dobladillo(pn, 0.014); prenda("pantalon", pn, 1700, lambda Q, N, h: tinte(pan(Q, N, h), "#8f8674", 0.4 * rampa(-0.03, -0.003, co(Q))), peso, "mezclilla", 0.95, n=1, sem=4)
    balones(); valvula()
    for i, c in enumerate(LUG): (mayor, menor)[i](i, c); print("cara", i)


CARA = dict(a="#d3c4b6", b="#b09a90", frio="#8b8c9c", rojo="#94544f", mancha="#8a7078", sucio=0.12)


def mayor(i, c):
    """el hermano mayor: pelado, bigote, los cachetes reventados de tanto soplar"""
    K = _C.cabeza_real(i, dict(sem=41.2, edad=0.55, gordo=1.4, nariz_ancha=1.3, boca=0.25, labios=1.2, abre_ojo=1.5, ojera=1.4, cejas=0.9, pelo_c="#1b1411", labio="#6a4448", piel=CARA, tira=SOPLA, barba=0.35, mira=(0.1, 0.15), sangre=0.3, corta=0.022), c, tris=1700)
    _C.pelo(K, "#1b1411", largo=0.01, n=1, casco=260, sem=4, alto=-0.008)


def menor(i, c):
    """el chico: más flaco de cara, pelo corto, infla un solo lado y ya no cierra los ojos"""
    K = _C.cabeza_real(i, dict(sem=43.7, edad=0.2, gordo=0.9, nariz_ancha=1.1, boca=0.45, labios=1.0, abre_ojo=1.6, ojera=1.5, cejas=0.8, pelo_c="#1b1411", labio="#6a4448", piel=CARA, tira=[SOPLA[0], SOPLA[2], ((-0.06, 0.12, 0.765), (0.024, 0.03, 0.022), (-0.012, 0.005, 0.004))], mira=(-0.2, 0.2), sangre=0.4, corta=0.022), c, tris=1700)
    _C.pelo(K, "#1b1411", largo=0.01, n=1, casco=300, sem=7, alto=0.01)


def zuncho(nom, c, eje, P, rmax, bn, hunde=0.0):
    """fleje de fierro que sigue la carne que aprieta, con su remache y bordes oxidados"""
    c = np.array(c[:]); e_ = Vector(eje).normalized(); a = e_.orthogonal().normalized(); b = e_.cross(a); t = BVHTree.FromPolygons([tuple(p) for p in P], QUADS); pts = []
    for k in range(40):
        an = k / 40 * 2 * math.pi; u = a * math.cos(an) + b * math.sin(an); h = t.ray_cast(Vector(c) + u * rmax, -u, rmax); pts.append((h[0] if h[0] is not None else Vector(c) + u * rmax * 0.6) - u * hunde)
    pts = [sum((pts[(i + j) % 40] for j in (-1, 0, 1)), Vector()) / 3 for i in range(40)]; f = F(); bm = f.bm; R = []; w = 0.022 if rmax > 0.5 else 0.016
    for i, p in enumerate(pts): u = (p - Vector(c)); u = (u - e_ * u.dot(e_)).normalized(); R.append([bm.verts.new(p + u * r + e_ * z) for r, z in ((-0.004, -w), (0.008, -w), (0.011, 0), (0.008, w), (-0.004, w))])
    for i in range(40):
        A, B = R[i], R[(i + 1) % 40]
        for j in range(5): bm.faces.new((A[j], A[(j + 1) % 5], B[(j + 1) % 5], B[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); pieza(f, fierro, bn, "chapa"); return pts


def balones():
    def gas(a, b):
        def f(p, n):
            c = mezcla(a, b, ss(-0.2, 0.4, nz(p * 6))); o = 0.22 + 0.12 * nz(p * 40); c = mezcla(c, "#7d4526", 0.9 * ss(o, o + 0.1, nz(p * 7 + V((5, 5, 0))) + 0.4 * nz(p * 25))); c = mezcla(c, "#3a1f14", 0.7 * ss(0.42, 0.55, nz(p * 7 + V((5, 5, 0))) + 0.3 * nz(p * 50))); return mezcla(c, "#b9b4a8", 0.5 * ss(0.035, 0.0, abs(nz(V((p.x * 30, p.y * 30, p.z * 4)))) + 0.02) * ss(0.1, 0.3, nz(p * 5)))
        return f
    for k, (x, y, z, rx, a, b) in enumerate(((-0.34, -0.62, 1.3, 0.1, "#8f9296", "#5f6266"), (0.0, -0.74, 1.42, 0.06, "#a08434", "#6c5620"), (0.34, -0.62, 1.27, -0.1, "#6f8a86", "#46605c"))):
        R = Euler((-0.12, rx, 0)); M = R.to_matrix(); Q = lambda u, v, w: tuple(V((x, y, z)) + M @ V((u, v, w)))
        pieza(F().torno([(0, -0.36), (0.1, -0.355), (0.135, -0.335), (0.152, -0.3), (0.158, -0.25), (0.158, -0.02), (0.1615, -0.012), (0.1615, 0.012), (0.158, 0.02), (0.158, 0.2), (0.15, 0.26), (0.125, 0.31), (0.09, 0.342), (0.045, 0.358), (0.035, 0.4), (0, 0.4)], c=(x, y, z), n=26, rot=R), gas(a, b), "bal", "pintura", prio=1.15)
        pieza(F().torno([(0.1, 0.33), (0.108, 0.34), (0.108, 0.46), (0.104, 0.467), (0.097, 0.46), (0.094, 0.34)], c=(x, y, z), n=22, rot=R), gas(a, b), "bal", "pintura"); pieza(F().torno([(0.12, -0.4), (0.13, -0.4), (0.13, -0.32), (0.12, -0.32)], c=(x, y, z), n=20, rot=R), fierro, "bal", "chapa"); cy2(0.02, 0.07, Q(0, 0, 0.42), "#9a7a3a", "bal", rot=tuple(R), mat="cromo"); cy2(0.03, 0.016, Q(0, 0, 0.465), "#8c2a20", "bal", rot=tuple(R), mat="pintura")
        tubo([Q(0, 0.0, 0.43), Q(0, 0.12, 0.5), (x * 0.8, -0.3, 1.86 - 0.06 * k), (x * 0.5, -0.12 + 0.03 * k, 1.84)], 0.017, "#8a4a26", "bal", mat="goma", n=5, lados=8, regla=r_auto(["bal", "pe"], 0.1))
        f = F(10); f.toro((x * 0.5, -0.12 + 0.03 * k, 1.835), 0.026, 0.014, rot=Euler((0.4, 0, 0))); bulto_carne("ojal%d" % k, f, 110, r_fijo("pe"), sem=k, voxel=0.005)   # la manguera entra en la carne
    for z in (1.1, 1.48): tubo([(-0.6, -0.36, z), (-0.5, -0.74, z), (0, -0.92, z + 0.1), (0.5, -0.74, z), (0.6, -0.36, z)], 0.018, "#4a4640", "bal", mat="soga", n=6, lados=8)


def valvula():
    cy2(0.13, 0.05, (0, 0.56, 1.42), fierro, "val", rot=(R90, 0, 0), mat="chapa"); cy2(0.05, 0.2, (0, 0.66, 1.42), "#8d7338", "val", rot=(R90, 0, 0), mat="cromo"); cy2(0.075, 0.05, (0, 0.74, 1.42), "#a3863f", "val", rot=(R90, 0, 0), mat="cromo"); aro(0.1, 0.016, (0, 0.79, 1.42), "#8c2a20", "val", rot=(R90, 0, 0), mat="pintura", n=24, m=8)
    for k in range(3): obox((0, 0.79, 1.42), (math.sin(k * 2.094) * 0.1, 0.79, 1.42 + math.cos(k * 2.094) * 0.1), 0.02, 0.014, "#8c2a20", "val", mat="pintura")
    rv([(math.sin(k * 1.047) * 0.1, 0.588, 1.42 + math.cos(k * 1.047) * 0.1) for k in range(6)], "val", 0.013); f = F(16); f.toro((0, 0.535, 1.42), 0.14, 0.032, rot=Euler((R90, 0, 0))); random.seed(6)
    for k in range(11): a = k / 11 * 6.283; r = random.uniform(0.19, 0.25); f.tubo([(math.sin(a) * 0.13, 0.55, 1.42 + math.cos(a) * 0.13), (math.sin(a + 0.1) * (r - 0.03), 0.535, 1.42 + math.cos(a + 0.1) * (r - 0.03)), (math.sin(a + 0.15) * r, 0.5, 1.42 + math.cos(a + 0.15) * r)], [0.026, 0.016, 0.006])
    bulto_carne("injerto", f, 700, r_fijo("pe"), sem=2, voxel=0.006)
    for s in (1, -1): tubo([(s * 0.05, 0.66, 1.42), (s * 0.3, 0.66, 1.5), (s * 0.55, 0.36, 1.76), (s * 0.4, -0.15, 1.9), (s * 0.25, -0.45, 1.8)], 0.022, "#8a4a26", "pe", mat="goma", n=7, lados=8, regla=r_auto(["pe", "bal", "val"], 0.08))
