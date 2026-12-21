# EL MANOTEO — cogotero chico y encorvado, con cuatro brazos larguísimos y manos de adulto; carga en la espalda un atado de cosas robadas. 0,9 m.
# Cuerpo humano reducido (anatomia.py), pálido y en los huesos, con la cara a la vista: nada de objetos por cabeza. Tres caras de adulto, chicas, que se sortean:
# el viejo que se ríe sin dientes, la flaca que mira de reojo y el que ya ni pestañea.
from vestir import *
import anatomia as _A
HU = {"hips": (None, (0, -0.1, 0.4)), "pe": ("hips", (0, 0.04, 0.62)), "cu": ("pe", (0, 0.17, 0.74)), "ca": ("cu", (0, 0.25, 0.78)), "bul": ("pe", (0, -0.16, 0.72))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("pe", (s * 0.16, 0.1, 0.7)); HU["el" + n] = ("sh" + n, (s * 0.42, 0.06, 0.62)); HU["wr" + n] = ("el" + n, (s * 0.4, 0.42, 0.3))
    HU["sb" + n] = ("pe", (s * 0.14, 0.02, 0.6)); HU["eb" + n] = ("sb" + n, (s * 0.4, -0.1, 0.46)); HU["wb" + n] = ("eb" + n, (s * 0.42, 0.2, 0.1))
    HU["th" + n] = ("hips", (s * 0.09, -0.1, 0.38)); HU["kn" + n] = ("th" + n, (s * 0.19, 0.1, 0.32)); HU["an" + n] = ("kn" + n, (s * 0.16, -0.1, 0.08))
    for a, b in (("xd", "wr"), ("xf", "wb")): HU[a + n] = (b + n, HU[b + n][1]); HU[{"xd": "xe", "xf": "xg"}[a] + n] = (a + n, HU[b + n][1]); HU[{"xd": "xp", "xf": "xh"}[a] + n] = (b + n, HU[b + n][1])
LUG = fila_caras([0, 1, 2], HU, y=0.6, z=1.2)
HU.update({"xt0": ("hips", (0, 0.06, 0.42)), "xt1": ("hips", (0, -0.22, 0.42)), "xt2": ("bul", (0.16, -0.3, 0.72))})
PU = {"ca": (0, 0.36, 0.84), "bul": (0, -0.3, 0.95), "wrL": (-0.38, 0.62, 0.24), "wrR": (0.38, 0.62, 0.24), "wbL": (-0.42, 0.36, 0.02), "wbR": (0.42, 0.36, 0.02), "anL": (-0.16, 0.06, 0.0), "anR": (0.16, 0.06, 0.0)}
TEX = 2048
PIEL = dict(a="#cbbcae", b="#a08a80", frio="#7d8094", rojo="#8f4a48", mancha="#5a4654", sucio=0.35)
CARA = dict(a="#d3c4b6", b="#b09a90", frio="#8b8c9c", rojo="#94544f", mancha="#8a7078", sucio=0.12)


def chico(k):
    def f(P, J):
        for n in J: J[n] = J[n] * k
        return P * k
    return f


def cuerpo(hom, cod, mun, d):
    art = {"pelvis": (0, -0.13, 0.4), "spine-3": (0, -0.12, 0.5), "spine-2": (0, -0.06, 0.6), "spine-1": (0, 0.02, 0.68), "neck": (0, 0.13, 0.735), "head": (0, 0.25, 0.78)}
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")): art.update({l + "-shoulder": HU[hom + n][1], l + "-elbow": HU[cod + n][1], l + "-hand": HU[mun + n][1], l + "-hand-dir": d, l + "-hand-dorso": (s * 0.25, 0.3, 1), l + "-mano": 1.62, l + "-upper-leg": HU["th" + n][1], l + "-knee": HU["kn" + n][1], l + "-ankle": HU["an" + n][1]})
    return postura("m", art, {"l": (0.3, 0.1), "r": (0.42, 0.2)}, grueso=0.95, brazo=0.92, nudo=0.02, deforma=chico(0.62))


def arma():
    lado = {"l": "L", "r": "R"}; A = cuerpo("sh", "el", "wr", (0, 1, -0.35)); B = cuerpo("sb", "eb", "wb", (0, 0.9, -0.6))
    def pesa(P, Z, q): t = {"s": [q[0]], "e": [q[1]], "m": [q[2]], "d": [q[2]], "u": ["th"], "k": ["kn", "an"]}; return r_zonas(P, Z, lambda z: ["hips", "pe", "cu"] if z == "t" else [b + lado[z[0]] for b in t[z[1]]], 0.04, funde=10)
    P, J = A; Z = J["zona"]; pa = pesa(P, Z, ("sh", "el", "wr")); Pb, Jb = B; Zb = Jb["zona"]; pb = pesa(Pb, Zb, ("sb", "eb", "wb")); T = T0
    def flaco(Q, N):   # costillas, vértebras y pellejo pegado al hueso
        lad = rampa(0.25, 0.7, np.abs(N[:, 0])); u = Q[:, 2] + 0.5 * Q[:, 1]; to = rampa(0.5, 0.55, u) * rampa(0.78, 0.72, u) * lad * (np.abs(Q[:, 0]) < 0.14); o = to * 0.006 * np.sin(u * 2 * math.pi / 0.032)
        ve = np.exp(-(Q[:, 0] / 0.011) ** 2) * (N[:, 1] - N[:, 2] * 0.6 < 0.2) * (np.abs(Q[:, 0]) < 0.04) * (Q[:, 1] < 0.12); return o + 0.0055 * ve * np.sin((Q[:, 2] + Q[:, 1]) * 2 * math.pi / 0.042) + 0.003 * cresta(Q, (18, 18, 60), (3, 1, 1))
    desnudo("torso", P, (np.isin(Z, ["t", "ls", "rs"]) & (T[:, 2] < 0.66) & (np.linalg.norm(P - J["head"], axis=1) > 0.04)) | np.isin(Z, ["le", "re"]), 2700, pa, sem=3, flaco=1.6, post=flaco, **PIEL)
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")):
        te = lambda Q, N: 0.0028 * (cresta(Q, (60, 14, 14), (s, 2, 1), 2, 2) - 0.3)
        mano_piel("mano" + n, l, P, J, Z, HU, "wr" + n, ("xd" + n, "xe" + n, "xp" + n), pa, 850, 5 + s, desde=0.05, **PIEL)
        zb = np.isin(Zb, [l + "s", l + "e"]); desnudo("brazob" + n, Pb, zb, 620, pb, sem=8 + s, flaco=1.5, post=te, **PIEL); mano_piel("manob" + n, l, Pb, Jb, Zb, HU, "wb" + n, ("xf" + n, "xg" + n, "xh" + n), pb, 850, 11 + s, desde=0.05, **PIEL)
        f = F(14); a = V(HU["sb" + n][1]); eb = V(HU["eb" + n][1]); f.tubo([V((s * 0.05, 0.0, 0.6)), V((s * 0.1, 0.015, 0.612)), a, a.lerp(eb, 0.18), a.lerp(eb, 0.42)], [0.06, 0.052, 0.042, 0.031, 0.02]); random.seed(s + 4)
        for k in range(7): an = k * 0.9; q = V((-s * random.uniform(0.03, 0.06), math.sin(an) * 0.06, math.cos(an) * 0.055)); f.tubo([a + q * 0.45, a + q], [0.015, 0.005])
        bulto_carne("injerto" + n, f, 420, r_auto(["pe", "sb" + n], 0.03), sem=s, voxel=0.0036, a="#ab8c7c", b="#85594e", rojo="#7a3430")   # el segundo par de brazos brotó después: carne cicatrizada
        desnudo("pierna" + n, P, np.isin(Z, [l + "u", l + "k"]), 900, pa, sem=14 + s, flaco=1.2, **PIEL)
    import caras as _C
    e0 = _C.ESC; _C.ESC = e0 * 0.7   # cabeza de adulto chico, a la escala del cuerpo
    try:
        for i, c in enumerate(LUG): (risa, reojo, quieto)[i](i, c); print("cara", i)
    finally: _C.ESC = e0
    desnudo("cuello", P, usa_cuello() & (np.abs(P[:, 0]) < 0.1), 420, r_auto(["pe", "cu", "ca"], 0.03), sem=4, prio=1.15, flaco=1.6, **PIEL)
    # trapo de pañal amarrado, con dos caídas que se mecen
    sab = tela_usada("#8f8266", "#5a4a34", 3.0, 0.7, gasta="#b5a888"); zt = np.isin(Z, ["t", "lu", "ru"]) & (P[:, 2] < 0.47) & (P[:, 2] > 0.3) & (np.abs(P[:, 0]) < 0.17); tr = cuelga_ropa(P, QUADS, zt, aire=0.013, holgura=0.12, rigidez=6, dobla=0.06, pasos=int(35 * CALIDAD), fijo=lambda Q: rampa(0.41, 0.45, Q[:, 2]))
    co = lambda Q: 0.335 + 0.02 * ruido(Q, 22, (4, 1, 1)) - Q[:, 2]; rompe(tr, co); dobladillo(tr, 0.01); prenda("trapo", tr.copy(), 900, lambda Q, N, h: tinte(sab(Q, N, h), "#2a1d12", 0.4 * rampa(-0.04, 0, co(Q))), pa, "tela", 0.9, n=1, sem=3)
    faldon("caida0", [(-0.06, 0.03, 0.43), (0, 0.045, 0.425), (0.06, 0.03, 0.43)], 0.2, ["hips", "xt0"], sab, 5, "tela", 240, vuelo=0.03); faldon("caida1", [(0.06, -0.235, 0.43), (0, -0.25, 0.425), (-0.06, -0.235, 0.43)], 0.17, ["hips", "xt1"], sab, 6, "tela", 240, vuelo=0.03)
    atado()


def risa(i, o):
    """viejo flaco que se ríe sin dientes, con la boca estirada de oreja a oreja"""
    ti = [((s * 0.03, 0.146, 0.75), (0.016, 0.022, 0.012), (s * 0.01, -0.01, 0.008)) for s in (-1, 1)]
    K = cabeza_real(i, dict(sem=81.4, edad=1.25, flaco=1.0, nariz_larga=1.0, nariz_cae=0.8, orejas=1.2, pomulo=0.8, cuenca=1.0, cuelga=0.9, boca=0.3, falta=0.6, abre_ojo=0.6, ojera=1.0, cejas=1.0, corta=0.022, sangre=0.2, pelo_c="#a39c90", piel=CARA, iris="#8d9290", pupila=0.5, tira=ti), o, 1500)
    pelo(K, "#8f897e", largo=0.03, n=24, ancho=0.016, peina=lambda p, n: (0, -1, -0.5), mascara=lambda T: rampa(0.868, 0.856, T[:, 2]) * rampa(0.098, 0.09, T[:, 1]), casco=150, sem=2, tramos=3); return K


def reojo(i, o):
    """mujer flaca de pelo tomado, que mira de reojo y aprieta los dientes"""
    K = cabeza_real(i, dict(sem=84.7, mujer=1.0, edad=0.5, flaco=1.1, pomulo=1.0, boca=0.12, **{"gruñe": 1.8}, abre_ojo=1.0, ojera=1.2, cejas=0.6, corta=0.022, falta=0.1, sangre=0.15, labio="#5a3640", pelo_c="#17100e", piel=CARA, iris="#5d5a4c", pupila=0.9, mira=(0.55, -0.05)), o, 1500)
    pelo(K, "#17100e", largo=0.01, n=1, casco=280, sem=11, alto=-0.004); return K


def quieto(i, o):
    """hombre rapado de ojos muy abiertos que ya ni pestañea, con la boca entreabierta"""
    K = cabeza_real(i, dict(sem=88.1, edad=0.7, flaco=0.8, mandibula=0.8, nariz_ancha=0.8, boca=0.22, abre_ojo=1.8, ojera=1.4, cejas=0.4, corta=0.022, falta=0.15, sangre=0.2, barba=0.45, pelo_c="#1b1512", piel=CARA, iris="#a9aaa2", pupila=0.3, ojo="#c9c4b2"), o, 1500)
    pelo(K, "#1b1512", largo=0.01, n=1, casco=280, sem=7, alto=0.004); return K


def capucha(i, c):
    """la cara quedó debajo: cabeza humana forrada en su propio pellejo, con el tajo fruncido y dientes en los dos cantos"""
    E = _A.ESC * 1.12; jh = D_["j_m"][D_["nombres"].index("head")].astype(float); M = lambda q: (np.array(q, float) - jh) * E + c; inv = lambda Q: (Q - c) / E + jh; bn, bm_ = "x_c%d" % i, "x_m%d" % i
    G = T0.copy()
    if i == 2: G, _ = __import__("caras").abre(T0, G, 0.55, 0.0)   # debajo del cuero, grita
    G = alisa(G, ARISTAS, (16, 22, 5)[i]); us = usa_cabeza(); bm, ids = malla(M(G), QUADS, us); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0); f = F(16); f.bm = bm
    f.tubo([tuple(M((0, 0.03, 0.84))), tuple(M((0, -0.04, 0.875))), tuple(M((0.01, -0.12, 0.88 if i != 1 else 0.8)))], [0.085, 0.05, 0.012]); f.tubo([tuple(M((0, 0.05, 0.74))), tuple(M((0, 0.0, 0.69)))], [0.075, 0.095])
    for s in (1, -1): f.tubo([tuple(M((s * 0.06, 0.05, 0.75))), tuple(M((s * 0.1, 0.0, 0.7))), tuple(M((s * 0.13, -0.02, 0.64 - 0.02 * s)))], [0.05, 0.04, 0.012])
    bm = funde(f, 0.0046, 6); Q, N = datos(bm); T = inv(Q); x, y, z = T.T; fr = rampa(0.08, 0.11, y); o = (i * 3.0, 1, 2)
    tajos = {0: [((-0.052, 0.742), (0.05, 0.80))], 1: [((0.004, 0.725), (-0.006, 0.862))], 2: [((-0.016, 0.742), (0.02, 0.738)), ((-0.021, 0.728), (0.012, 0.722)), ((-0.006, 0.708), (0.018, 0.71))]}[i]
    d = 0.0045 * (cresta(T, (16, 16, 40), o, 2.2, 2.2) - 0.3) * (1 - 0.6 * fr) + 0.002 * (cresta(T, (40, 40, 90), o, 2, 2) - 0.3); pd, ve, gr = piel_esculpe(Q, N, 5 + i, venas=1.8, flaco=1.2); d = d + pd; C = piel_color(Q, N, 5 + i, ve, gr, **PIEL); C = tinte(C, "#4a2f2c", 0.5 * rampa(0.0, -0.0035, d)); lado_, lej, de = np.zeros(len(Q)), np.full(len(Q), 9.0), np.zeros(len(Q)); hondo = 0.026 if i < 2 else 0.012
    for a, b in tajos:
        a, b = np.array(a), np.array(b); ab = b - a; l = np.linalg.norm(ab); u_ = ab / l; pe_ = np.array((-u_[1], u_[0])); v = np.stack([x, z], 1) - a; u = v @ u_ / l; w = v @ pe_ + 0.0025 * np.sin(u * 9 + i); an = (0.0062 if i < 2 else 0.0038) * np.sqrt(np.clip(4 * u * (1 - u), 0, 1)); k = rampa(1.25, 0.6, np.abs(w) / an.clip(1e-5)) * (u > 0) * (u < 1) * fr; de = np.maximum(de, k)
        r = np.where((u > 0) & (u < 1), np.abs(w), 9); m = r < lej; lej = np.where(m, r, lej); lado_ = np.where(m, np.sign(w), lado_); fru = np.exp(-(np.linalg.norm(np.stack([(np.clip(u, 0, 1) - u) * l, w], 1), axis=1) / 0.02) ** 2) * fr
        d += 0.0032 * fru * (np.abs(np.sin(u * l * 380 + 2 * ruido(T, 30, o))) - 0.4) * (1 - k) + 0.0035 * np.exp(-((np.abs(w) - an * 1.5) / 0.0035) ** 2) * (u > -0.02) * (u < 1.02) * fr; C = tinte(C, "#7d3a36", 0.75 * fru)
    d -= hondo * de; C = tinte(C, "#5c1418", rampa(0.1, 0.4, de)); C = tinte(C, "#0e0304", 0.95 * rampa(0.5, 0.95, de)); ba = rampa(0.0, 0.35, ruido(T, (95, 4, 5), o) + 0.2) * fr * rampa(0.0, 0.01, (0.77 if i == 0 else 0.735) - z) * rampa(0.06, 0.03, np.abs(x)) * rampa(0.67, 0.7, z); C = tinte(C, "#2b0b0a", 0.8 * ba)
    for s in (-1, 1): C = tinte(C, "#4d3640", 0.55 * rampa(0.026, 0.01, np.hypot(x - s * 0.0305, (z - 0.819) * 1.2)) * fr)   # sombra de los ojos que ya no están
    pon(bm, Q + N * d[:, None]); bmesh.ops.triangulate(bm, faces=bm.faces[:]); arb = BVHTree.FromBMesh(bm)
    def aparte(p):
        t = inv(np.array(p[:])); g = 0.0
        for a, b in tajos[:1]:
            a, b = np.array(a), np.array(b); ab = b - a; l = np.linalg.norm(ab); u_ = ab / l; v = np.array((t[0], t[2])) - a; u = float(v @ u_) / l; w = float(v @ np.array((-u_[1], u_[0]))); g = ss(0.003, -0.004, w) * ss(0.075, 0.03, abs(w)) * ss(-0.25, 0.12, u) * ss(1.25, 0.88, u) * ss(0.05, 0.11, t[1])
        return g
    def reg(p): g = aparte(p); return {bn: 1.0} if g < 0.02 else {bn: 1 - g, bm_: g}
    parte("capucha%d" % i, bm, 1500, np.clip(C, 0, 1), reg, "carne", 1.5, rayo=0.012); random.seed(i)
    for a, b in tajos:
        a, b = np.array(a), np.array(b); ab = b - a; l = np.linalg.norm(ab); pe_ = np.array((-ab[1], ab[0])) / l; n = int(l / (0.0078 if i < 2 else 0.009))
        for k in range(n):
            for s in (1, -1):
                u = (k + 0.5 + random.uniform(-0.2, 0.2)) / n; an = 0.0058 * math.sqrt(4 * u * (1 - u)) if i < 2 else 0.0034; p0 = a + ab * u + pe_ * s * (an + 0.0035); p1 = a + ab * u - pe_ * s * an * random.uniform(-0.2, 0.7); h = arb.ray_cast(Vector(M((p0[0], 0.3, p0[1]))), Vector((0, -1, 0)))
                if h[0] is None: continue
                yy = float(inv(np.array(h[0]))[1]); pieza(F(6).cil(tuple(M((p0[0], yy - 0.007, p0[1]))), tuple(M((p1[0], yy - 0.002, p1[1]))), 0.0046 if i < 2 else 0.003, 0.0012), lambda p, n: mezcla(mezcla("#cfc09a", "#8a6d45", ss(-0.2, 0.5, nz(p * 60))), "#3d120f", 0.5 * ss(0.1, 0.5, nz(p * 40))), bn if s > 0 or i == 2 and a[1] < 0.73 else bm_, "hueso")
    if i == 1:   # puntadas de alguien que trató de cerrarlo
        for k in range(4): zz = 0.745 + k * 0.03; tubo([tuple(M((sx * 0.018, float(inv(np.array(arb.ray_cast(Vector(M((sx * 0.018, 0.3, zz))), Vector((0, -1, 0)))[0]))[1]) + 0.001, zz + 0.004 * sx))) for sx in (-1, -0.5, 0.0, 0.5, 1)][:3], 0.0016, "#1a1512", bn, mat="soga", n=2, lados=5)


def atado():
    """sábana anudada, repleta: se marcan las cosas de adentro, y por arriba asoma lo robado"""
    b = F(18); b.esf((0, -0.24, 0.78), (0.18, 0.15, 0.17)); b.esf((0.08, -0.3, 0.86), (0.115, 0.1, 0.11)); b.esf((-0.1, -0.22, 0.68), (0.11, 0.11, 0.1)); b.caja((-0.07, -0.33, 0.8), (0.13, 0.12, 0.15), 0.02, Euler((0.3, 0.4, 0.2))); b.caja((0.11, -0.26, 0.7), (0.1, 0.16, 0.08), 0.015, Euler((0.2, -0.5, 0.3))); b.cil((0.02, -0.36, 0.64), (0.06, -0.38, 0.8), 0.045); b.tubo([(0, -0.18, 0.93), (0.02, -0.14, 1.0)], [0.06, 0.028]); b.esf((0.02, -0.135, 1.015), (0.036, 0.032, 0.03))
    for p, q, w in (((0.1, -0.1, 1.05), (0.15, -0.09, 0.98), 0.02), ((-0.07, -0.13, 1.06), (-0.12, -0.14, 1.0), 0.018), ((0.03, -0.2, 1.08), (0.05, -0.26, 1.07), 0.015)): b.tubo([(0.02, -0.135, 1.015), p, q], [0.022, w, 0.006])
    sab = tela_usada("#b5aa92", "#8d826b", 8.0, 0.25, barro=0.1, gasta="#d2c9b4", dibujo=lambda Q, N, C: tinte(tinte(C, "#7a3b34", 0.6 * (np.sin((Q[:, 0] * 0.7 + Q[:, 2]) * 130) > 0.75)), "#3a4a5c", 0.5 * (np.sin((Q[:, 0] * 0.7 + Q[:, 2]) * 130 + 1.6) > 0.95)))
    nu = np.array((0.02, -0.14, 0.97))
    def jala(Q, N): v = Q - nu; r = np.linalg.norm(v, axis=1); an = np.arctan2(v[:, 0], v[:, 1]); return 0.008 * rampa(0.3, 0.04, r) * (np.abs(np.sin(an * 7 + 1.5 * ruido(Q, 9))) - 0.5)   # la tela tira hacia el nudo
    bulto_tela("atado", b, 1300, r_fijo("bul"), sab, "tela", voxel=0.0055, post=jala, pliegue=0.009, prio=1.3, suav=10, sem=9)
    for s in (1, -1): cinta("correa%d" % s, [(s * 0.1, -0.13, 0.86), (s * 0.12, -0.02, 0.765), (s * 0.12, 0.08, 0.745), (s * 0.1, 0.17, 0.66), (s * 0.03, 0.14, 0.55), (0, 0.13, 0.53)], (0.034,) * 6, lambda Q, N, h: np.tile(rgb("#7a6548"), (len(Q), 1)) * (1 + 0.5 * ruido(Q, 40))[:, None], r_fijo("pe"), tris=150, arriba=(s, 0.6, 0.2))
    vid = lambda a, b: lambda p, n: mezcla(a, b, ss(-0.2, 0.4, nz(p * 30)))
    pieza(F().torno([(0, 0), (0.034, 0.002), (0.036, 0.01), (0.036, 0.085), (0.026, 0.105), (0.013, 0.12), (0.013, 0.145), (0.016, 0.147), (0.016, 0.157), (0, 0.158)], c=(-0.13, -0.28, 0.9), n=16, rot=Euler((0.3, -0.4, 0))), vid("#4f6b3a", "#33452a"), "bul", "vidrio"); cy2(0.018, 0.14, (0.15, -0.2, 0.98), "#3a6a7a", "bul", rot=(0.2, 0.5, 0), mat="vidrio")
    box((-0.02, -0.41, 0.83), (0.12, 0.04, 0.085), "#5b2b24", "bul", bev=0.012, mat="cuero", rot=(0.2, 0.2, 0)); box((-0.02, -0.432, 0.845), (0.03, 0.01, 0.02), "#b09a50", "bul", bev=0.003, mat="plastico", rot=(0.2, 0.2, 0)); aro(0.05, 0.007, (0.2, -0.27, 0.8), "#9a8a4a", "bul", rot=(0.4, R90, 0), mat="plastico", n=20, m=6)
    box((0.07, -0.2, 1.0), (0.07, 0.012, 0.14), "#16181b", "bul", bev=0.006, mat="plastico", rot=(0.2, 0.35, 0.3)); box((0.07, -0.2075, 1.0), (0.06, 0.002, 0.12), "#2f4450", "bul", bev=0.001, mat="vidrio", rot=(0.2, 0.35, 0.3))   # un teléfono
    cuentas = curva([(0.15, -0.32, 0.8), (0.2, -0.36, 0.7), (0.17, -0.37, 0.6), (0.12, -0.36, 0.63), (0.11, -0.36, 0.74)], 5)
    for k, p in enumerate(cuentas): pieza(F(8).esf(tuple(p), 0.0095), lambda p, n: mezcla("#d8d0c0", "#8d8270", ss(0, 0.4, nz(p * 60))), "xt2", "plastico")
    for (bn, l, qs) in (("elR", "R", (0.55, 0.66, 0.77)), ("ebL", "L", (0.7, 0.82))):   # relojes ajenos, uno tras otro
        a, b_ = P_(bn), P_({"elR": "wrR", "ebL": "wbL"}[bn]); dr = b_ - a
        for k, u in enumerate(qs): p = a.lerp(b_, u); e = tuple(hacia(dr)); aro(0.0235 - 0.002 * k, 0.0038, tuple(p), ("#8a8d90", "#3a2a1e", "#9a8444")[k], bn, rot=e, mat="plastico" if k != 1 else "cuero", n=16, m=5, esc=(1, 1, 2.2)); nn = V((0, 0.3, 1)); nn = (nn - dr.normalized() * nn.dot(dr.normalized())).normalized(); cy2(0.013, 0.008, tuple(p + nn * 0.025), "#b7b4a6", bn, rot=tuple(hacia(nn)), mat="plastico")
