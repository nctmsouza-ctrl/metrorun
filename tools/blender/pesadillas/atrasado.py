# EL ATRASADO — oficinista que corre en cuatro patas con las rodillas al revés. El brazo derecho se hunde en el maletín, que usa de mazo. 1,9 m erguido.
# Cuerpo humano real doblado y estirado (anatomia.py), terno reventado por el lomo, cuatro caras de oficina que se sortean.
import elenco
from vestir import *
HU = {"hips": (None, (0, -0.42, 1.0)), "sp": ("hips", (0, -0.2, 1.2)), "pe": ("sp", (0, 0.1, 1.32)), "cu": ("pe", (0, 0.3, 1.36)), "ca": ("cu", (0, 0.45, 1.435)), "cor": ("pe", (0, 0.36, 1.27)), "cre": ("pe", (0.07, 0.34, 1.25))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("pe", (s * 0.2, 0.2, 1.32)); HU["el" + n] = ("sh" + n, (s * 0.34, 0.1, 0.76)); HU["wr" + n] = ("el" + n, (s * 0.3, 0.36, 0.2))
    HU["th" + n] = ("hips", (s * 0.12, -0.42, 0.97)); HU["kn" + n] = ("th" + n, (s * 0.2, -0.82, 0.6)); HU["an" + n] = ("kn" + n, (s * 0.19, -0.52, 0.12))
    HU["xt" + n] = ("hips", (s * 0.13, -0.56, 1.0)); HU["xt" + n + "b"] = ("xt" + n, (s * 0.14, -0.6, 0.82))
for k, q in (("xdL", (-0.3, 0.42, 0.1)), ("xeL", (-0.3, 0.45, 0.05)), ("xpL", (-0.27, 0.4, 0.14))): HU[k] = ("wrL" if k != "xeL" else "xdL", q)
LUG = fila_caras(elenco.OFICINA, HU)
PU = {"ca": (0, 0.5, 1.6), "cor": (0, 0.42, 0.75), "cre": (0.07, 0.36, 0.85), "wrL": (-0.3, 0.46, 0.03), "wrR": (0.3, 0.5, 0.06), "anL": (-0.19, -0.36, 0.02), "anR": (0.19, -0.36, 0.02)}
TEX = 2048
COL = [(0, -0.45, 0.98), (0, -0.31, 1.17), (0, -0.1, 1.31), (0, 0.12, 1.375), (0, 0.3, 1.36)]   # la columna, arqueada como la de un perro flaco


def lomo(Q, N, alto=0.02):
    """vértebras que empujan por la espalda"""
    ar = rampa(0.15, 0.6, N[:, 2]); y = Q[:, 1]; return alto * np.exp(-(Q[:, 0] / 0.017) ** 2) * ar * (0.25 + 0.75 * np.sin((y + 0.01) * math.pi / 0.062) ** 2) * rampa(-0.5, -0.42, y) * rampa(0.3, 0.24, y)


def arma():
    cam = tela_usada("#b3b1a4", "#7f7d72", 1.0, 0.75, gasta="#cfcabb"); raya = lambda P, N, C: tinte(C, "#5a6070", 0.35 * rampa(0.10, 0.04, np.abs(((P[:, 0] * 1.0 + 0.2 * P[:, 2]) / 0.022) % 1 - 0.5)))
    cha = tela_usada("#3a404c", "#20242c", 2.0, 0.45, dibujo=raya, gasta="#7d818a"); pan = tela_usada("#383d48", "#1f232b", 3.0, 0.4, dibujo=raya, gasta="#7d818a")
    art = dict(zip(("pelvis", "spine-3", "spine-2", "spine-1", "neck"), COL)); art["head"] = HU["ca"][1]
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")):
        art.update({l + "-shoulder": HU["sh" + n][1], l + "-elbow": HU["el" + n][1], l + "-hand": HU["wr" + n][1], l + "-hand-dir": (0, 0.62, -1), l + "-hand-dorso": (0, 1, 0.5), l + "-mano": 1.25, l + "-upper-leg": HU["th" + n][1], l + "-knee": HU["kn" + n][1], l + "-ankle": HU["an" + n][1]})
    def flaco(P, J):
        w = rampa(0.95, 1.1, P[:, 2]) * rampa(1.36, 1.2, P[:, 2]) * (np.abs(P[:, 0]) < 0.25); return P * np.stack([1 - 0.2 * w, 1 - 0.24 * w, 1 + 0 * w], 1)
    P, J = postura("m", art, {"l": (0.35, 0.2), "r": (1.0, 0.6)}, grueso=0.86, brazo=0.92, deforma=flaco); Z = J["zona"]; T = T0; TR = ["hips", "sp", "pe", "cu"]
    peso = r_zonas(P, Z, lambda z: TR if z == "t" else {"s": ["sh"], "e": ["el"], "m": ["wr"], "d": ["wr"], "u": ["th"], "k": ["kn", "an"]}[z[1]] and [b + {"l": "L", "r": "R"}[z[0]] for b in {"s": ["sh"], "e": ["el"], "m": ["wr"], "d": ["wr"], "u": ["th"], "k": ["kn", "an"]}[z[1]]], 0.06)
    pv = np.array(COL[0]); ej = np.array(COL[1]) - pv; ej /= np.linalg.norm(ej); cint = lambda Q: (Q - pv) @ ej; nk = np.array(HU["cu"][1])
    cod = {l: np.array(HU["el" + n][1]) for l, n in (("l", "L"), ("r", "R"))}; mu = {l: np.array(HU["wr" + n][1]) for l, n in (("l", "L"), ("r", "R"))}
    baja = lambda Q: np.max([((Q - cod[l]) @ ((mu[l] - cod[l]) / np.linalg.norm(mu[l] - cod[l]))) * (np.linalg.norm(Q - cod[l], axis=1) < 0.7) * (np.abs(Q[:, 0] - cod[l][0]) < 0.16) * (Q[:, 1] > -0.2) for l in "lr"], 0)   # cuánto va por el antebrazo
    # ---- camisa: rota por el lomo, con las vértebras afuera, y las mangas hechas tiras en el antebrazo
    zona = np.isin(Z, ["t", "ls", "le", "rs", "re", "lu", "ru"]) & (T[:, 2] > 0.06) & (T[:, 2] < 0.7 - 0.3 * np.clip(T[:, 1] - 0.03, 0, 1)) & (np.linalg.norm(P - mu["l"], axis=1) > 0.2) & (np.linalg.norm(P - mu["r"], axis=1) > 0.12)
    bajo_ = np.percentile(cint(P[zona & (Z == 't')]), 2); tela_ = cuelga_ropa(P, QUADS, zona, aire=0.013, holgura=0.24, rigidez=5, dobla=0.03, pasos=int(55 * CALIDAD), fijo=lambda Q: np.maximum(rampa(0.13, 0.08, np.linalg.norm(Q - nk, axis=1)), 0.9 * rampa(bajo_ + 0.09, bajo_ + 0.03, cint(Q)) * (np.abs(Q[:, 0]) < 0.25) * (Q[:, 1] < 0)))
    ho = [((0.015, -0.06, 1.44), 0.12, (1.5, 0.55, 0.7)), ((-0.15, 0.02, 1.2), 0.07, (1, 0.7, 1)), ((0.35, 0.09, 0.8), 0.06, (0.8, 0.8, 0.7))]
    roto = lambda Q, m=0.0: np.max([r - m - np.linalg.norm((Q - np.array(c)) * np.array(e_), axis=1) + 0.028 * ruido(Q, 20, (1, 2, 3)) + 0.015 * ruido(Q, 75) for c, r, e_ in ho], 0)
    tir = lambda Q: baja(Q) - 0.27 - 0.12 * ruido(Q, (26, 26, 5), (2, 2, 1)); rompe(tela_, lambda Q: np.maximum(roto(Q), tir(Q))); dobladillo(tela_)
    prenda("camisa", tela_, 2600, lambda Q, N, h: tinte(cam(Q, N, h), "#3a0d0d", 0.75 * rampa(-0.04, -0.004, np.maximum(roto(Q), tir(Q)))), peso, "tela", 1.0, n=1, sem=2, post=lambda Q, N: lomo(Q, N, 0.012))
    def huesos(Q, N): return lomo(Q, N, 0.024) + 0.008 * rampa(0.03, 0.06, np.abs(Q[:, 0])) * (np.abs(np.sin((Q[:, 1] + 0.35 * np.abs(Q[:, 0])) * math.pi / 0.036)) - 0.5) * (Q[:, 2] > 1.0)
    desnudo("lomo", P, (roto(P, -0.085) > 0) & ~np.isin(Z, ["lu", "ru", "lk", "rk"]), 900, peso, sem=3, post=huesos, rojo="#7a1f1d", flaco=1.2, prio=1.15)
    # ---- vestón: partido por la espalda, con las mangas arrancadas
    zv = np.isin(Z, ["t", "ls", "rs"]) & (T[:, 2] > 0.12) & (T[:, 2] < 0.665 - 0.3 * np.clip(T[:, 1] - 0.03, 0, 1)) & ~((np.abs(T[:, 0]) < 0.055 + 0.1 * np.clip(T[:, 2] - 0.35, 0, 1)) & (T[:, 1] > 0.03))
    hom = {l: np.array(HU["sh" + n][1]) for l, n in (("l", "L"), ("r", "R"))}; man = lambda Q: np.max([((Q - hom[l]) @ ((cod[l] - hom[l]) / np.linalg.norm(cod[l] - hom[l]))) * (np.abs(Q[:, 0]) > 0.17) for l in "lr"], 0)
    ves = cuelga_ropa(P, QUADS, zv, aire=0.034, holgura=0.14, rigidez=9, dobla=0.25, pasos=int(45 * CALIDAD), fijo=lambda Q: np.maximum(rampa(0.17, 0.12, np.linalg.norm(Q - nk, axis=1)), 0.95 * rampa(0.05, 0.12, Q[:, 1]) * rampa(1.36, 1.4, Q[:, 2])))
    raja = lambda Q: np.maximum(np.where((Q[:, 2] > 1.1) & (Q[:, 1] < 0.2), 0.055 + 0.05 * rampa(0.2, -0.3, Q[:, 1]) - np.abs(Q[:, 0]) + 0.035 * ruido(Q, 16, (3, 1, 1)) + 0.015 * ruido(Q, 70), -1), man(Q) - 0.24 - 0.1 * ruido(Q, (24, 24, 6), (5, 5, 5)))
    ves = encima(encima(ves, "camisa", 0.011), "camisa", 0.009); rompe(ves, raja); dobladillo(ves, 0.008); prenda("veston", ves, 2000, lambda Q, N, h: tinte(cha(Q, N, h), "#0d0c0d", 0.6 * rampa(-0.03, -0.003, raja(Q))), peso, "lana", 0.95, n=1, sem=5, trama=0.8)
    for s, n in ((-1, "L"), (1, "R")): faldon("cola" + n, [(s * 0.02, -0.47, 1.16), (s * 0.1, -0.545, 1.1), (s * 0.19, -0.5, 1.02)], 0.46, ["hips", "xt" + n, "xt" + n + "b"], cha, 3 + s, "lana", 420, ondas=1.5, vuelo=0.04)
    g = giro_x(-0.85); cuello_camisa("", J, cam, 2.0, bn="pe", gira=g); desnudo("cuello", P, (usa_cuello() | (T[:, 2] > 0.6) & (T[:, 2] < 0.7) & (Z == "t")) & (np.abs(P[:, 0]) < 0.15), 520, r_auto(["pe", "cu", "ca"], 0.035), sem=4, prio=1.1, flaco=1.3)
    f = F(14); f.esf((0, 0.3, 1.345), (0.085, 0.05, 0.07)); bulto_carne("gargante", f, 160, r_fijo("pe"), sem=3, a="#b3998b", b="#8d7064")   # bajo el cuello de la camisa no queda hueco
    # ---- pantalón: rodillas al revés, reventado bajo la rodilla; un pie descalzo
    zp = np.isin(Z, ["t", "lu", "lk", "ru", "rk"]) & (T[:, 2] < 0.18) & (P[:, 2] > 0.2)
    alto_ = np.percentile(cint(P[zp]), 99); pn = cuelga_ropa(P, QUADS, zp, aire=0.014, holgura=0.22, rigidez=5, dobla=0.05, pasos=int(55 * CALIDAD), fijo=lambda Q: np.maximum(rampa(alto_ - 0.1, alto_ - 0.04, cint(Q)), 0.8 * rampa(0.3, 0.24, Q[:, 2])))
    corte = lambda Q: 0.36 + 0.1 * ruido(Q, (24, 24, 4), (7, 1, 1)) + 0.02 * ruido(Q, 80) - Q[:, 2]; rod = lambda Q, m=0.0: 0.055 - m - np.linalg.norm((Q - (0.2, -0.88, 0.6)) * (0.8, 1, 0.8), axis=1) + 0.026 * ruido(Q, 24, (4, 4, 4)) + 0.014 * ruido(Q, 80); rp = lambda Q: np.maximum(corte(Q), rod(Q)); rompe(pn, rp); dobladillo(pn)
    prenda("pantalon", pn, 2500, lambda Q, N, h: tinte(pan(Q, N, h), "#240c0b", 0.6 * rampa(-0.04, -0.003, rp(Q))), peso, "lana", 0.95, n=1, sem=4, trama=0.9)
    desnudo("rodilla", P, rod(P, -0.08) > 0, 260, peso, sem=8, rojo="#6a1a18"); dedos_ = lambda Q, N: 0.002 * cresta(Q, (40, 12, 20))
    desnudo("canillaL", P, (Z == "lk") & (P[:, 2] < 0.52) & (P[:, 2] > 0.1), 420, peso, sem=6, flaco=1.4); desnudo("canillaR", P, (Z == "rk") & (P[:, 2] < 0.52), 1000, peso, sem=9, flaco=1.4, post=dedos_, sucio=0.9); zapato_real(1, P, Z, "l", HU["anL"][1], ["knL", "anL"], "#2b1d16")
    # ---- brazos: el izquierdo con su garra, el derecho se pierde dentro del maletín
    mano_piel("manoL", "l", P, J, Z, HU, "wrL", ("xdL", "xeL", "xpL"), peso, 1500, 2, zona=(Z == "le") | ((Z == "ls") & (P[:, 2] < 0.85)))
    desnudo("brazoR", P, ((Z == "re") | (Z == "rs") & (P[:, 2] < 0.9)) & (P[:, 2] > 0.2), 620, peso, sem=5, prio=1.1, flaco=1.3)
    maletin(); e1, w1 = Vector(HU["elL"][1]), Vector(HU["wrL"][1]); q = w1.lerp(e1, 0.16); d = (e1 - w1).normalized()   # reloj: todavía mira la hora
    aro(0.037, 0.006, tuple(q), "#2a1c14", "elL", rot=tuple(hacia(d)), mat="cuero", n=16, m=5, esc=(0.85, 1, 1.6)); fr = d.cross(Vector((1, 0, 0))).normalized(); fr = fr if fr.y > 0 else -fr; c = q + fr * 0.04
    pieza(F(14).cil(tuple(c - fr * 0.004), tuple(c + fr * 0.006), 0.019, 0.018), "#a89a70", "elL", "cromo", liso=True); pieza(F(12).cil(tuple(c + fr * 0.006), tuple(c + fr * 0.0068), 0.015, 0.015), "#d8d2be", "elL", "plastico", liso=True, prio=1.4)
    # ---- corbata y credencial, que cuelgan del cuello
    co = tela_usada("#6f2026", "#43131a", 6.0, 0.4, gasta="#a0604e", dibujo=lambda P, N, C: tinte(C, "#b7a074", 0.6 * rampa(0.1, 0.05, np.abs(((P[:, 0] + P[:, 2]) / 0.045) % 1 - 0.5))))
    cinta("nudo", [(0, 0.365, 1.285), (0, 0.385, 1.245)], (0.05, 0.034), co, r_fijo("pe"), tris=60, grosor=0.026); cinta("corbata", [(0, 0.38, 1.255), (0.012, 0.4, 1.12), (-0.012, 0.41, 0.92), (0.008, 0.415, 0.78), (0.0, 0.415, 0.735)], (0.034, 0.055, 0.075, 0.084, 0.008), co, r_fijo("cor"), tris=260, ondas=0.012)
    for s in (1, -1): tubo([(s * 0.075, 0.29, 1.37), (0.06 + s * 0.02, 0.36, 1.2), (0.07, 0.38, 0.98)], 0.004, "#2d4a6a", "cre", mat="nailon", n=4, lados=4)
    box((0.07, 0.385, 0.92), (0.075, 0.005, 0.11), lambda p, n: "#c9c4b4" if p.z < 0.955 else "#35506e", "cre", bev=0.003, mat="plastico"); box((0.07, 0.389, 0.935), (0.03, 0.004, 0.036), "#6b5a50", "cre", bev=0.002, mat="plastico")
    for i, c in enumerate(LUG): elenco.OFICINA[i](i, c); print("cara", i)


def maletin():
    """cuero viejo con tapa, costura, cantoneras y broches; la carne del brazo le creció encima"""
    M = np.array(Euler((0.25, 0.05, 0.2)).to_matrix()); c = np.array((0.31, 0.45, 0.14)); W = lambda x, y, z: V([float(q) for q in c + M @ np.array((x, y, z))]); loc = lambda Q: (Q - c) @ M
    f = F(18); f.loft([tuple(W(0, -0.2, 0)), tuple(W(0, 0.24, 0))], (0.125, 0.3), 0.022, arriba=tuple(M @ np.array((0, 0, 1)))); f.esf(tuple(W(0.03, 0.02, -0.05)), (0.06, 0.15, 0.09))
    def ta(Q): q = loc(Q); return q[:, 2] - (-0.015 + 0.5 * (q[:, 1] - 0.02) ** 2)
    def post(Q, N): q = loc(Q); la = np.abs(N @ M[:, 0]) > 0.5; t = ta(Q); return 0.004 * rampa(-0.002, 0.003, t) * la - 0.0022 * np.exp(-((t - 0.012) / 0.0018) ** 2) * la * (np.sin(q[:, 1] * 520) > -0.2) - 0.014 * np.exp(-(np.linalg.norm(q - (0.06, 0.15, -0.06), axis=1) / 0.05) ** 2)
    def col(Q, N, h): C = tela_usada("#6a3f27", "#3a2115", 4.0, 0.6, gasta="#b08a62")(Q, N, h); q = loc(Q); ca = np.maximum(np.abs(q[:, 0]) / 0.062, np.abs(q[:, 2]) / 0.15); C = tinte(C, "#a98458", 0.55 * rampa(0.93, 1.02, ca) * rampa(-0.1, 0.4, ruido(Q, 24))); return tinte(C, "#170c08", 0.7 * np.exp(-(ta(Q) / 0.004) ** 2))
    bulto_tela("maletin", f, 800, r_fijo("wrR"), col, "cuero", post=post, pliegue=0.0035, prio=1.2, suav=5)
    for y in (-0.185, 0.225):
        for z in (-0.135, 0.135): box(tuple(W(0, y, z)), (0.142, 0.046, 0.046), "#8d7a4a", "wrR", rot=tuple(Matrix(M).to_euler()), bev=0.014, mat="chapa")
    for y in (-0.08, 0.12): box(tuple(W(0.07, y, -0.01)), (0.018, 0.036, 0.05), "#a08a50", "wrR", rot=tuple(Matrix(M).to_euler()), bev=0.005, mat="cromo")
    w = V(HU["wrR"][1]); g = F(12); random.seed(8); g.tubo([tuple(w.lerp(V(HU["elR"][1]), 0.12)), tuple(w + V((0, 0.01, 0.04))), tuple(W(0, -0.02, 0.13))], [0.034, 0.05, 0.062])
    for k in range(9):
        a = k / 9 * 2 * math.pi + 0.3; x, y = math.cos(a), math.sin(a); ln = random.uniform(0.6, 1.2); g.tubo([tuple(W(x * 0.02, y * 0.03 - 0.02, 0.15)), tuple(W(x * 0.066, y * 0.09 * ln - 0.02, 0.15)), tuple(W(x * 0.074, y * 0.15 * ln - 0.02, 0.15 - 0.09 * ln * abs(x) - 0.004)), tuple(W(x * 0.07, y * 0.18 * ln - 0.02, 0.15 - 0.19 * ln * abs(x) - 0.004))], [0.03, 0.021, 0.013, 0.005])
    bulto_carne("injerto", g, 900, r_fijo("wrR"), sem=5, voxel=0.0042)
