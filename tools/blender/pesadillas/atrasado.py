# EL ATRASADO — corrió tantos años a la oficina que el maletín se le tragó la cabeza: dos tapas que abren y cierran como mandíbula, con dientes en el canto y la corbata de lengua.
# Cuerpo humano real (anatomia.py) flaco, pálido y en cuatro patas, con las rodillas al revés; del terno quedan el pantalón hecho tiras y el cuello de la camisa. Todavía mira la hora.
# La mano derecha, de tanto apretar la manilla, es un mazo de hueso. Tres maletines distintos que se sortean. Tope: 25 mil triángulos.
# blender -b -P tools/blender/pesadillas/hacer.py -- atrasado [foto.png]  y después: node tools/blender/jefes/limpiar.js modelos/trajes/t_p_atrasado.glb && npm run trajes t_p_atrasado
from vestir import *
L.MATS.update({"hueso": (0.48, 0.225), "pintura": (0.5, 0.225)})   # 0,225: le dice a jefes-piel.js que es duro y liso, no piel
HU = {"hips": (None, (0, -0.42, 1.0)), "sp": ("hips", (0, -0.2, 1.2)), "pe": ("sp", (0, 0.1, 1.32)), "cu": ("pe", (0, 0.3, 1.36)), "ca": ("cu", (0, 0.45, 1.435)), "xtC": ("ca", (0, 0.74, 1.37)), "xtCb": ("xtC", (0, 0.76, 1.17))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("pe", (s * 0.2, 0.2, 1.32)); HU["el" + n] = ("sh" + n, (s * 0.34, 0.1, 0.76)); HU["wr" + n] = ("el" + n, (s * 0.3, 0.36, 0.2))
    HU["th" + n] = ("hips", (s * 0.12, -0.42, 0.97)); HU["kn" + n] = ("th" + n, (s * 0.2, -0.82, 0.6)); HU["an" + n] = ("kn" + n, (s * 0.19, -0.52, 0.12))
    HU["xt" + n] = ("hips", (s * 0.13, -0.56, 1.0)); HU["xt" + n + "b"] = ("xt" + n, (s * 0.14, -0.6, 0.82))
for k, q in (("xdL", (-0.3, 0.42, 0.1)), ("xeL", (-0.3, 0.45, 0.05)), ("xpL", (-0.27, 0.4, 0.14))): HU[k] = ("wrL" if k != "xeL" else "xdL", q)
BIS, ABRE = (0, 0.03, 0.03), (0.3, 0.26)   # la bisagra, medida desde el cuello, y cuánto vienen abiertas la tapa de arriba y la de abajo (pesadillas-poses.js lo descuenta)
MALETAS = [dict(w=0.4, d=0.32, h=0.078, tipo="cuero"), dict(w=0.47, d=0.29, h=0.062, tipo="aluminio"), dict(w=0.33, d=0.35, h=0.1, tipo="suela")]
LUG = [((i - 1) * 0.7, 1.25, 1.76) for i in range(3)]
for i, c in enumerate(LUG): HU["x_c%d" % i] = ("hips", c); HU["x_m%d" % i] = ("x_c%d" % i, tuple(a + b for a, b in zip(c, BIS)))
PU = {"ca": (0, 0.72, 1.45), "wrL": (-0.3, 0.46, 0.03), "wrR": (0.3, 0.5, 0.06), "anL": (-0.19, -0.36, 0.02), "anR": (0.19, -0.36, 0.02)}
TEX = 2048
COL = [(0, -0.45, 0.98), (0, -0.31, 1.17), (0, -0.1, 1.31), (0, 0.12, 1.375), (0, 0.3, 1.36)]   # la columna, arqueada como la de un perro flaco
PIEL = dict(a="#cfc0b2", b="#a08c84", frio="#7f8296", rojo="#8f4a48", mancha="#5a4654", sucio=0.3)
BOCA = dict(a="#8e3634", b="#5a1a1d", rojo="#7a1518")


def lomo(Q, N, alto=0.02):
    """vértebras que empujan por la espalda"""
    ar = rampa(0.15, 0.6, N[:, 2]); y = Q[:, 1]; return alto * np.exp(-(Q[:, 0] / 0.017) ** 2) * ar * (0.25 + 0.75 * np.sin((y + 0.01) * math.pi / 0.062) ** 2) * rampa(-0.5, -0.42, y) * rampa(0.3, 0.24, y)


def hueso_viejo(nom, f, tris, regla, sem=1, voxel=0.004, suav=4, prio=1.2, veta=(16, 16, 44)):
    bm = funde(f, voxel, suav); Q, N = datos(bm); h = cresta(Q, veta, (sem, 1, 2)); pon(bm, Q + N * (0.0028 * (h - 0.4) + 0.0012 * ruido(Q, 60, (sem, 2, 2)))[:, None])
    C = np.tile(rgb("#dccfb0"), (len(Q), 1)); C = tinte(C, "#a58b62", 0.75 * rampa(-0.25, 0.4, ruido(Q, 10, (1, 5, sem)))); C = tinte(C, "#4a3122", 0.6 * rampa(0.35, 0.05, h)); C = tinte(C, "#4a1a16", 0.6 * rampa(0.1, 0.4, ruido(Q, 7, (7, sem, 2))))
    return parte(nom, bm, tris, np.clip(C, 0, 1), regla, "hueso", prio, rayo=0.012)


def arma():
    raya = lambda P, N, C: tinte(C, "#6a7080", 0.35 * rampa(0.10, 0.04, np.abs(((P[:, 0] * 1.0 + 0.2 * P[:, 2]) / 0.022) % 1 - 0.5)))
    cam = tela_usada("#cfccbd", "#8f8c80", 1.0, 0.75, gasta="#e0dccd"); pan = tela_usada("#30343d", "#1c1f27", 3.0, 0.4, dibujo=raya, gasta="#7d818a")
    art = dict(zip(("pelvis", "spine-3", "spine-2", "spine-1", "neck"), COL)); art["head"] = HU["ca"][1]
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")):
        art.update({l + "-shoulder": HU["sh" + n][1], l + "-elbow": HU["el" + n][1], l + "-hand": HU["wr" + n][1], l + "-hand-dir": (0, 0.62, -1), l + "-hand-dorso": (0, 1, 0.5), l + "-mano": 1.35, l + "-upper-leg": HU["th" + n][1], l + "-knee": HU["kn" + n][1], l + "-ankle": HU["an" + n][1]})
    def flaco(P, J):
        w = rampa(0.95, 1.1, P[:, 2]) * rampa(1.36, 1.2, P[:, 2]) * (np.abs(P[:, 0]) < 0.25); return P * np.stack([1 - 0.27 * w, 1 - 0.3 * w, 1 + 0 * w], 1)
    P, J = postura("m", art, {"l": (0.35, 0.2), "r": (1.0, 0.6)}, grueso=0.84, brazo=0.88, deforma=flaco); Z = J["zona"]; T = T0; TR = ["hips", "sp", "pe", "cu"]; PZ = {"s": ["sh"], "e": ["el"], "m": ["wr"], "d": ["wr"], "u": ["th"], "k": ["kn", "an"]}
    peso = r_zonas(P, Z, lambda z: TR if z == "t" else [b + {"l": "L", "r": "R"}[z[0]] for b in PZ[z[1]]], 0.06)
    pv = np.array(COL[0]); ej = np.array(COL[1]) - pv; ej /= np.linalg.norm(ej); cint = lambda Q: (Q - pv) @ ej
    # ---- piel: una sola pieza de hombros a cintura, con las costillas y las vértebras afuera
    def huesos(Q, N):
        lado = rampa(0.03, 0.07, np.abs(Q[:, 0])) * (Q[:, 2] > 0.98) * (np.abs(Q[:, 0]) < 0.24) * rampa(-0.32, -0.24, Q[:, 1]) * rampa(0.24, 0.16, Q[:, 1]); co = np.abs(np.sin((Q[:, 1] + 0.35 * np.abs(Q[:, 0]) + 0.25 * (Q[:, 2] - 1.2)) * math.pi / 0.044))
        return lomo(Q, N, 0.024) + 0.012 * lado * (co - 0.55) + 0.003 * (cresta(Q, (30, 30, 9), (2, 1, 1)) - 0.3) * (np.abs(Q[:, 0]) > 0.2)
    desnudo("cuerpo", P, (Z == "t") & (T[:, 2] > 0.05) & (T[:, 2] < 0.68) | np.isin(Z, ["ls", "rs", "le", "re"]) & (P[:, 2] > 0.22), 4300, peso, sem=3, post=huesos, flaco=1.4, prio=1.25, **PIEL)
    mano_piel("manoL", "l", P, J, Z, HU, "wrL", ("xdL", "xeL", "xpL"), peso, 1050, 3, **PIEL)
    for l, sem in (("l", 6), ("r", 9)): desnudo("canilla" + l, P, (Z == l + "k") | (Z == l + "u") & (np.abs(P[:, 2] - 0.62) < 0.1), 1000, peso, sem=sem, flaco=1.4, prio=1.1, post=lambda Q, N: 0.004 * (cresta(Q, (34, 34, 7), (1, 2, 2)) - 0.3), **{**PIEL, "sucio": 0.7})
    garganta("cuello", [(0, 0.17, 1.35), (0, 0.3, 1.36), (0, 0.38, 1.4), (0, 0.44, 1.42)], [0.075, 0.062, 0.052, 0.042], r_auto(["pe", "cu", "ca"], 0.04), 4, 560, **PIEL)
    # ---- púas: las vértebras le salieron
    f = F(8); q = curva(COL, 12); random.seed(4)
    for k in range(11):
        u = (k + 0.7) / 12.6; i = int(u * (len(q) - 2)); d = (q[i + 1] - q[i]).normalized(); up = Vector((1, 0, 0)).cross(d); up = up if up.z > 0 or up.y < 0 else -up; ln = 0.045 + 0.085 * math.sin(math.pi * min(1, u * 1.05)) ** 1.5 * random.uniform(0.8, 1.15); a = max(P[(np.abs(P[:, 0]) < 0.02) & (np.linalg.norm(P - np.array(q[i]), axis=1) < 0.16)] @ np.array(up)) - q[i].dot(up); b = q[i] + up * (a - 0.012); f.tubo([tuple(b), tuple(b + up * ln * 0.55 - d * ln * 0.12), tuple(b + up * ln - d * ln * 0.45)], [0.017, 0.0105, 0.003])
    hueso_viejo("puas", f, 900, peso, 3)
    # ---- pantalón: hecho tiras en la rodilla, con dos jirones que vuelan atrás
    zp = np.isin(Z, ["t", "lu", "lk", "ru", "rk"]) & (T[:, 2] < 0.15) & (P[:, 2] > 0.4)
    alto_ = np.percentile(cint(P[zp]), 99); pn = cuelga_ropa(P, QUADS, zp, aire=0.014, holgura=0.24, rigidez=5, dobla=0.05, pasos=int(55 * CALIDAD), fijo=lambda Q: np.maximum(rampa(alto_ - 0.1, alto_ - 0.04, cint(Q)), 0.8 * rampa(0.5, 0.44, Q[:, 2])))
    corte = lambda Q: 0.56 + 0.12 * ruido(Q, (24, 24, 4), (7, 1, 1)) + 0.02 * ruido(Q, 80) - Q[:, 2]; rompe(pn, corte); dobladillo(pn)
    prenda("pantalon", pn, 1900, lambda Q, N, h: tinte(pan(Q, N, h), "#160b0b", 0.6 * rampa(-0.04, -0.003, corte(Q))), peso, "lana", 0.95, n=1, sem=4, trama=0.9)
    for s, n in ((-1, "L"), (1, "R")): faldon("cola" + n, [(s * 0.02, -0.5, 1.08), (s * 0.09, -0.555, 1.05), (s * 0.15, -0.52, 1.0)], 0.42, ["hips", "xt" + n, "xt" + n + "b"], pan, 3 + s, "lana", 340, ondas=1.5, vuelo=0.05)
    cuello_camisa("", J, cam, 2.0, bn="pe", gira=giro_x(-0.85))
    # ---- mano derecha: mazo de hueso que le creció alrededor de la manilla
    w = V(HU["wrR"][1]); e_ = V(HU["elR"][1]); c = V((0.31, 0.43, 0.125)); f = F(12); f.tubo([tuple(w.lerp(e_, 0.1)), tuple(w + V((0, 0.02, -0.02))), tuple(c)], [0.026, 0.042, 0.07]); f.esf(tuple(c), (0.078, 0.105, 0.08)); random.seed(9)
    for k in range(9):
        a = k * 2.4; d = V((math.cos(a) * 0.9, 0.25 + 0.75 * math.sin(k * 1.3), -0.35 + 0.7 * math.sin(a * 0.7))).normalized(); b = c + V((d.x * 0.068, d.y * 0.095, d.z * 0.07)); f.esf(tuple(b), random.uniform(0.024, 0.036)); f.tubo([tuple(b), tuple(b + d * random.uniform(0.02, 0.045))], [0.02, 0.007])
    hueso_viejo("mazo", f, 1000, r_fijo("wrR"), 5, 0.0048, 5, veta=(24, 24, 12)); tubo([(0.245, 0.4, 0.16), (0.24, 0.45, 0.245), (0.31, 0.47, 0.27), (0.38, 0.45, 0.245), (0.375, 0.4, 0.16)], 0.011, "#2a1a14", "wrR", mat="cuero", n=4, lados=6)
    g = F(10); random.seed(8); g.tubo([tuple(w.lerp(e_, 0.16)), tuple(w)], [0.032, 0.04])
    for k in range(7): a = k / 7 * 6.283 + 0.3; x, y = math.cos(a), math.sin(a); ln = random.uniform(0.7, 1.2); g.tubo([tuple(w + V((x * 0.03, y * 0.03, 0))), tuple(c + V((x * 0.066, y * 0.085, 0.045))), tuple(c + V((x * 0.083, y * 0.115, 0.045 - 0.075 * ln)))], [0.02, 0.013, 0.004])
    bulto_carne("injerto", g, 400, r_fijo("wrR"), sem=5, voxel=0.0045, a="#a8786c", b="#7c4540")
    # ---- reloj
    e1, w1 = Vector(HU["elL"][1]), Vector(HU["wrL"][1]); q = w1.lerp(e1, 0.16); d = (e1 - w1).normalized()
    aro(0.034, 0.007, tuple(q), "#2a1c14", "elL", rot=tuple(hacia(d)), mat="cuero", n=14, m=5, esc=(0.85, 1, 1.6)); fr = d.cross(Vector((1, 0, 0))).normalized(); fr = fr if fr.y > 0 else -fr; c = q + fr * 0.038
    pieza(F(14).cil(tuple(c - fr * 0.004), tuple(c + fr * 0.007), 0.024, 0.022), "#b59a5a", "elL", "cromo", liso=True); pieza(F(12).cil(tuple(c + fr * 0.007), tuple(c + fr * 0.0078), 0.019, 0.019), "#e6e0cc", "elL", "pintura", liso=True, prio=1.4)
    # ---- la corbata, que cuelga de la boca como lengua
    co = tela_usada("#74121a", "#430a10", 6.0, 0.25, gasta="#98332f", dibujo=lambda P, N, C: tinte(C, "#4a0a10", 0.6 * rampa(0.12, 0.06, np.abs(((P[:, 0] + P[:, 2]) / 0.05) % 1 - 0.5))))
    def re(p): k = ss(1.24, 1.1, p.z); return {"xtC": 1 - k, "xtCb": k} if 0.004 < k < 0.996 else {"xtC" if k < 0.5 else "xtCb": 1.0}
    cinta("corbata", [(0, 0.6, 1.4), (0, 0.7, 1.41), (0, 0.752, 1.36), (0.012, 0.765, 1.2), (-0.012, 0.76, 1.03), (0.008, 0.765, 0.88), (0.0, 0.765, 0.82)], (0.06, 0.06, 0.062, 0.076, 0.092, 0.1, 0.008), co, re, tris=360, ondas=0.014, grosor=0.007, prio=1.2)
    for i, c in enumerate(LUG): maleta(i, c, **MALETAS[i]); print("maletín", i)


def maleta(i, c, w, d, h, tipo):
    """una cabeza: dos tapas en torno a la bisagra. Cada tapa se arma cerrada (canto en z = 0) y después se gira a como viene abierta"""
    cu, me = "x_c%d" % i, "x_m%d" % i; bi = V(c) + V(BIS); random.seed(20 + i); lata = tipo == "aluminio"; cuero = {"cuero": ("#33201a", "#1b110e", "#8a5f42"), "suela": ("#8a5a34", "#4f301c", "#c79a68"), "aluminio": ("#a9adb0", "#73787c", "#d5d8da")}[tipo]; dorado = "#b8963f" if not lata else "#3a3c40"
    for s, bn, ab in ((1, cu, ABRE[0]), (-1, me, -ABRE[1])):
        n0 = len(L.PARTES); g = 0.018; f = F(); r = 0.02 if lata else 0.03
        f.caja((0, d / 2, s * (h - g)), (w, d, g * 2), r=g * 0.95)
        for a, b in (((0, d - g / 2, s * h / 2), (w - 0.012, g, h)), ((0, g / 2, s * h / 2), (w - 0.012, g, h)), ((w / 2 - g / 2, d / 2, s * h / 2), (g, d - 0.012, h)), ((-w / 2 + g / 2, d / 2, s * h / 2), (g, d - 0.012, h))): f.caja(a, b, r=0.006)
        borde = lambda Q: np.maximum(np.abs(Q[:, 0]) / (w / 2), np.abs(Q[:, 1] - d / 2) / (d / 2))
        def post(Q, N):
            z = np.abs(Q[:, 2])
            if lata: return 0.0042 * (np.abs(np.sin(Q[:, 0] * math.pi / 0.043)) ** 6) * (z > h * 0.8) + 0.004 * (z < 0.013) * (borde(Q) > 0.93) - 0.016 * np.exp(-(np.linalg.norm(Q - (0.11, d * 0.6, s * h), axis=1) / 0.05) ** 2)
            return 0.005 * (z < 0.014) * (borde(Q) > 0.93) - 0.0026 * np.exp(-((borde(Q) - 0.84) / 0.012) ** 2) * (z > h * 0.8) * (np.sin((Q[:, 0] + Q[:, 1]) * 420) > -0.3) - 0.012 * np.exp(-(np.linalg.norm(Q - (-0.08, d * 0.55, s * h), axis=1) / 0.06) ** 2)
        def col(Q, N, hh):
            C = tela_usada(cuero[0], cuero[1], 4.0 + i, 0.35, gasta=cuero[2])(Q + (0, 0, 2), N, hh); C = tinte(C, cuero[2], 0.6 * rampa(0.93, 1.02, borde(Q)) * rampa(-0.1, 0.4, ruido(Q, 24)) * (np.abs(Q[:, 2]) > 0.02)); return tinte(C, "#4a0f10", 0.75 * rampa(0.02, 0.0, np.abs(Q[:, 2]) - 0.02 * ruido(Q, 20)) * (borde(Q) < 0.97))
        bulto_tela("tapa%d%d" % (i, s), f, 460, None, col, "chapa" if lata else "cuero", 0.0048, post, 0.001 if lata else 0.0035, 1.25, 3, 2 + i)
        # la carne de adentro y las encías
        f = F(14); f.esf((0, d / 2, s * h * 0.62), (w / 2 - 0.016, d / 2 - 0.014, h * 0.42)); e2 = [(-w / 2 + 0.024, 0.02), (-w / 2 + 0.024, d - 0.03), (-w / 2 + 0.05, d - 0.024), (w / 2 - 0.05, d - 0.024), (w / 2 - 0.024, d - 0.03), (w / 2 - 0.024, 0.02)]; f.tubo([(x, y, s * 0.02) for x, y in e2], 0.0135)
        for k in range(4): y = d * (0.2 + 0.17 * k); f.tubo([(-w * 0.32, y, s * h * 0.4), (0, y + 0.02, s * h * 0.22), (w * 0.32, y, s * h * 0.4)], [0.008, 0.013, 0.008])
        bulto_carne("boca%d%d" % (i, s), f, 300, None, sem=3 + i, voxel=0.005, **BOCA)
        # dientes: los de arriba calzan entre los de abajo
        f = F(7); nf, nl = max(6, round(w / 0.048)), 5
        for k in range(nf + (s < 0)):
            u = (k + (0.5 if s > 0 else 0)) / nf - 0.5; x = u * (w - 0.07); col_ = 1.55 if (s > 0 and k in (1, nf - 2)) or (s < 0 and k in (2, nf - 2)) else 1; ln = random.uniform(0.034, 0.05) * col_ * (1 if s > 0 else 0.85); f.tubo([(x, d - 0.024, s * 0.014), (x * 1.01, d - 0.018, -s * ln * 0.5), (x * 1.0 + random.uniform(-0.005, 0.005), d - 0.026, -s * ln)], [0.0125 if col_ > 1 else 0.0105, 0.0085, 0.0022])
        for k in range(nl):
            y = 0.06 + (k + (0.5 if s > 0 else 0)) / nl * (d - 0.11)
            for q in (1, -1): ln = random.uniform(0.022, 0.04); f.tubo([(q * (w / 2 - 0.024), y, s * 0.014), (q * (w / 2 - 0.028), y, -s * ln)], [0.0095, 0.0022])
        hueso_viejo("dientes%d%d" % (i, s), f, 520, None, 2 + i, 0.0036, 3, 1.25, (30, 30, 14))
        # herrajes, y la manilla que quedó de labio
        for x in (-w * 0.3, w * 0.3): box((x, d + 0.004, s * 0.017), (0.036, 0.012, 0.028), dorado, cu, bev=0.003, mat="cromo")
        for x in (-1, 1): box((x * (w / 2 - 0.016), d - 0.015, s * (h - 0.013)), (0.04, 0.04, 0.034), dorado, cu, bev=0.008, mat="cromo")
        if s < 0: tubo([(-0.062, d + 0.002, -h * 0.55), (-0.05, d + 0.042, -h * 0.72), (0, d + 0.052, -h * 0.76), (0.05, d + 0.042, -h * 0.72), (0.062, d + 0.002, -h * 0.55)], 0.0105, cuero[1] if not lata else "#26272a", cu, mat="cuero", n=3, lados=6)
        # la carne del cuello que lo agarra por fuera
        f = F(9)
        for k in range(5 if s > 0 else 3):
            x = ((k + 0.5) / (5 if s > 0 else 3) - 0.5) * w * 0.8; ln = random.uniform(0.35, 0.8); x2 = x * random.uniform(0.95, 1.35); f.tubo([(x * 0.55, -0.03, 0), (x * 0.9, -0.012, s * h * 0.6), (x, 0.012, s * (h + 0.006)), ((x + x2) / 2, d * ln * 0.5, s * (h + 0.007)), (x2, d * ln, s * (h + 0.001))], [0.026, 0.021, 0.018, 0.012, 0.004])
        f.tubo([(-w * 0.3, -0.012, s * 0.01), (w * 0.3, -0.012, s * 0.01)], 0.024); bulto_carne("agarre%d%d" % (i, s), f, 300, None, sem=6 + i, voxel=0.005, a="#c0a296", b="#94706a", rojo="#8a3a38")
        traslada(n0, Matrix.Translation(bi) @ Matrix.Rotation(ab, 4, "X"), r_fijo(bn))
