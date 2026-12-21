# EL ATRASADO — salía a las seis y corría para alcanzar el metro, con la mochila puesta adelante para que no le robaran, hasta que la mochila se le tragó la cabeza: el cierre es la boca,
# con dientes de verdad, y los tirantes le cuelgan de lengua. Cuerpo humano real (anatomia.py) flaco, pálido y en cuatro patas, con las rodillas al revés; le quedan el buzo roto,
# el cuello del polerón, una zapatilla y el reloj. La mano derecha es un mazo de hueso. Tres mochilas que se sortean: escolar, de trabajo y deportiva. Tope: 25 mil triángulos.
# blender -b -P tools/blender/pesadillas/hacer.py -- atrasado [foto.png]  y después: node tools/blender/jefes/limpiar.js modelos/trajes/t_p_atrasado.glb && npm run trajes t_p_atrasado
from vestir import *
L.MATS.update({"hueso": (0.48, 0.225), "pintura": (0.5, 0.225), "mochila": (0.92, 0.0)})   # 0,225: le dice a jefes-piel.js que es duro y liso, no piel
HU = {"hips": (None, (0, -0.42, 1.0)), "sp": ("hips", (0, -0.2, 1.2)), "pe": ("sp", (0, 0.1, 1.32)), "cu": ("pe", (0, 0.3, 1.36)), "ca": ("cu", (0, 0.45, 1.435)), "xtC": ("ca", (0, 0.87, 1.36)), "xtCb": ("xtC", (0, 0.885, 1.16))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("pe", (s * 0.2, 0.2, 1.32)); HU["el" + n] = ("sh" + n, (s * 0.34, 0.1, 0.76)); HU["wr" + n] = ("el" + n, (s * 0.3, 0.36, 0.2))
    HU["th" + n] = ("hips", (s * 0.12, -0.42, 0.97)); HU["kn" + n] = ("th" + n, (s * 0.2, -0.82, 0.6)); HU["an" + n] = ("kn" + n, (s * 0.19, -0.52, 0.12))
    HU["xt" + n] = ("hips", (s * 0.13, -0.56, 1.0)); HU["xt" + n + "b"] = ("xt" + n, (s * 0.14, -0.6, 0.82))
for k, q in (("xdL", (-0.3, 0.42, 0.1)), ("xeL", (-0.3, 0.45, 0.05)), ("xpL", (-0.27, 0.4, 0.14))): HU[k] = ("wrL" if k != "xeL" else "xdL", q)
BIS, ABRE = (0, 0.03, 0.03), (0.3, 0.26)   # la bisagra, medida desde el cuello, y cuánto vienen abiertas la tapa de arriba y la de abajo (pesadillas-poses.js lo descuenta)
MOCHILAS = [dict(w=0.35, d=0.42, h=0.135, r=0.11, tela=("#2f5a94", "#1d3557", "#86a0be"), dos="#1a2740", raya="#c9c6b4"), dict(w=0.38, d=0.4, h=0.15, r=0.06, tela=("#4a4d50", "#2b2d30", "#8a8d90"), dos="#1d1e20", raya="#c98a2c"), dict(w=0.3, d=0.45, h=0.12, r=0.12, tela=("#8a2a24", "#401412", "#b0726a"), dos="#1c1c1f", raya="#d8d4c6")]
LUG = [((i - 1) * 0.7, 1.25, 1.76) for i in range(3)]
for i, c in enumerate(LUG): HU["x_c%d" % i] = ("hips", c); HU["x_m%d" % i] = ("x_c%d" % i, tuple(a + b for a, b in zip(c, BIS)))
PU = {"ca": (0, 0.8, 1.42), "wrL": (-0.3, 0.46, 0.03), "wrR": (0.3, 0.5, 0.06), "anL": (-0.19, -0.36, 0.02), "anR": (0.19, -0.36, 0.02)}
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
    pol = tela_usada("#5a5d62", "#34363a", 1.0, 0.5, gasta="#8d9095"); pan = tela_usada("#30343d", "#1c1f27", 3.0, 0.4, gasta="#7d818a")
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
    desnudo("cuerpo", P, (Z == "t") & (T[:, 2] > 0.05) & (T[:, 2] < 0.68) | np.isin(Z, ["ls", "rs", "le", "re"]) & (P[:, 2] > 0.22), 4150, peso, sem=3, post=huesos, flaco=1.4, prio=1.25, **PIEL)
    mano_piel("manoL", "l", P, J, Z, HU, "wrL", ("xdL", "xeL", "xpL"), peso, 1050, 3, **PIEL)
    for l, sem in (("l", 6), ("r", 9)): desnudo("canilla" + l, P, (Z == l + "k") & (P[:, 2] > (0.135 if l == "l" else -1)) | (Z == l + "u") & (np.abs(P[:, 2] - 0.62) < 0.1), 650 if l == "l" else 950, peso, sem=sem, flaco=1.4, prio=1.1, post=lambda Q, N: 0.004 * (cresta(Q, (34, 34, 7), (1, 2, 2)) - 0.3), **{**PIEL, "sucio": 0.7})
    garganta("cuello", [(0, 0.17, 1.35), (0, 0.3, 1.36), (0, 0.38, 1.4), (0, 0.44, 1.42)], [0.075, 0.062, 0.052, 0.042], r_auto(["pe", "cu", "ca"], 0.04), 4, 560, **PIEL)
    # ---- púas: las vértebras le salieron
    f = F(8); q = curva(COL, 12); random.seed(4)
    for k in range(11):
        u = (k + 0.7) / 12.6; i = int(u * (len(q) - 2)); d = (q[i + 1] - q[i]).normalized(); up = Vector((1, 0, 0)).cross(d); up = up if up.z > 0 or up.y < 0 else -up; ln = 0.045 + 0.085 * math.sin(math.pi * min(1, u * 1.05)) ** 1.5 * random.uniform(0.8, 1.15); a = max(P[(np.abs(P[:, 0]) < 0.02) & (np.linalg.norm(P - np.array(q[i]), axis=1) < 0.16)] @ np.array(up)) - q[i].dot(up); b = q[i] + up * (a - 0.012); f.tubo([tuple(b), tuple(b + up * ln * 0.55 - d * ln * 0.12), tuple(b + up * ln - d * ln * 0.45)], [0.017, 0.0105, 0.003])
    hueso_viejo("puas", f, 780, peso, 3)
    # ---- pantalón: hecho tiras en la rodilla, con dos jirones que vuelan atrás
    zp = np.isin(Z, ["t", "lu", "lk", "ru", "rk"]) & (T[:, 2] < 0.15) & (P[:, 2] > 0.4)
    alto_ = np.percentile(cint(P[zp]), 99); pn = cuelga_ropa(P, QUADS, zp, aire=0.014, holgura=0.24, rigidez=5, dobla=0.05, pasos=int(55 * CALIDAD), fijo=lambda Q: np.maximum(rampa(alto_ - 0.1, alto_ - 0.04, cint(Q)), 0.8 * rampa(0.5, 0.44, Q[:, 2])))
    corte = lambda Q: 0.56 + 0.12 * ruido(Q, (24, 24, 4), (7, 1, 1)) + 0.02 * ruido(Q, 80) - Q[:, 2]; rompe(pn, corte); dobladillo(pn)
    prenda("pantalon", pn, 1900, lambda Q, N, h: tinte(pan(Q, N, h), "#160b0b", 0.6 * rampa(-0.04, -0.003, corte(Q))), peso, "lana", 0.95, n=1, sem=4, trama=0.9)
    for s, n in ((-1, "L"), (1, "R")): faldon("cola" + n, [(s * 0.02, -0.5, 1.08), (s * 0.09, -0.555, 1.05), (s * 0.15, -0.52, 1.0)], 0.42, ["hips", "xt" + n, "xt" + n + "b"], pan, 3 + s, "lana", 340, ondas=1.5, vuelo=0.05)
    cuello_tejido("C", J, pol, bn="pe", gira=giro_x(-0.85)); zapato_real(1, P, Z, "l", HU["anL"][1], ["knL", "anL"], "#b9b5a8")
    # ---- mano derecha: mazo de hueso
    w = V(HU["wrR"][1]); e_ = V(HU["elR"][1]); c = V((0.31, 0.43, 0.125)); f = F(12); f.tubo([tuple(w.lerp(e_, 0.1)), tuple(w + V((0, 0.02, -0.02))), tuple(c)], [0.026, 0.042, 0.07]); f.esf(tuple(c), (0.078, 0.105, 0.08)); random.seed(9)
    for k in range(9):
        a = k * 2.4; d = V((math.cos(a) * 0.9, 0.25 + 0.75 * math.sin(k * 1.3), -0.35 + 0.7 * math.sin(a * 0.7))).normalized(); b = c + V((d.x * 0.068, d.y * 0.095, d.z * 0.07)); f.esf(tuple(b), random.uniform(0.024, 0.036)); f.tubo([tuple(b), tuple(b + d * random.uniform(0.02, 0.045))], [0.02, 0.007])
    hueso_viejo("mazo", f, 1000, r_fijo("wrR"), 5, 0.0048, 5, veta=(24, 24, 12))
    g = F(10); random.seed(8); g.tubo([tuple(w.lerp(e_, 0.16)), tuple(w)], [0.032, 0.04])
    for k in range(7): a = k / 7 * 6.283 + 0.3; x, y = math.cos(a), math.sin(a); ln = random.uniform(0.7, 1.2); g.tubo([tuple(w + V((x * 0.03, y * 0.03, 0))), tuple(c + V((x * 0.066, y * 0.085, 0.045))), tuple(c + V((x * 0.083, y * 0.115, 0.045 - 0.075 * ln)))], [0.02, 0.013, 0.004])
    bulto_carne("injerto", g, 400, r_fijo("wrR"), sem=5, voxel=0.0045, a="#a8786c", b="#7c4540")
    # ---- reloj
    e1, w1 = Vector(HU["elL"][1]), Vector(HU["wrL"][1]); q = w1.lerp(e1, 0.16); d = (e1 - w1).normalized()
    aro(0.034, 0.007, tuple(q), "#2a1c14", "elL", rot=tuple(hacia(d)), mat="cuero", n=14, m=5, esc=(0.85, 1, 1.6)); fr = d.cross(Vector((1, 0, 0))).normalized(); fr = fr if fr.y > 0 else -fr; c = q + fr * 0.038
    pieza(F(14).cil(tuple(c - fr * 0.004), tuple(c + fr * 0.007), 0.024, 0.022), "#b59a5a", "elL", "cromo", liso=True); pieza(F(12).cil(tuple(c + fr * 0.007), tuple(c + fr * 0.0078), 0.019, 0.019), "#e6e0cc", "elL", "pintura", liso=True, prio=1.4)
    # ---- los tirantes, que le cuelgan de la boca como lengua: acolchado arriba, correa y hebilla abajo
    ac = tela_usada("#8d8f93", "#55575b", 6.0, 0.3, gasta="#b9bbbe", dibujo=lambda P, N, C: tinte(C, "#3a3b3e", 0.7 * rampa(0.021, 0.025, np.abs(np.abs(P[:, 0]) - 0.095))))
    def re(p): k = ss(1.23, 1.09, p.z); return {"xtC": 1 - k, "xtCb": k} if 0.004 < k < 0.996 else {"xtC" if k < 0.5 else "xtCb": 1.0}
    for s, b in ((-1, 0.0), (1, 0.09)):
        x = s * 0.095; cinta("tirante%d" % s, [(x, 0.7, 1.39), (x, 0.82, 1.4), (x, 0.885, 1.345), (x * 1.1, 0.9, 1.2), (x * 0.95, 0.895, 1.04 + b)], (0.05, 0.056, 0.058, 0.06, 0.03), ac, re, tris=210, ondas=0.008, grosor=0.018, prio=1.1)
        cinta("correa%d" % s, [(x * 0.95, 0.895, 1.06 + b), (x * 1.05, 0.9, 0.95 + b), (x * 0.9, 0.89, 0.84 + b)], (0.022, 0.022, 0.022), ac, r_fijo("xtCb"), "nailon", tris=70, ondas=0.006, grosor=0.005); box((x * 0.95, 0.896, 1.045 + b), (0.044, 0.014, 0.034), "#1b1c1e", "xtCb", bev=0.004, mat="plastico")
    for i, c in enumerate(LUG): mochila(i, c, **MOCHILAS[i]); print("mochila", i)


def contorno(w, d, r, n=60):
    """media mochila vista de plano: base recta en la bisagra y arco adelante. n puntos repartidos, de la base izquierda a la derecha"""
    P = [(-w / 2, 0.0), (-w / 2, d - r)] + [(-w / 2 + r - r * math.cos(a), d - r + r * math.sin(a)) for a in np.linspace(0, math.pi / 2, 9)] + [(w / 2 - r + r * math.sin(a), d - r + r * math.cos(a)) for a in np.linspace(0, math.pi / 2, 9)] + [(w / 2, 0.0)]
    P = np.array(P); u = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); q = np.linspace(0, u[-1], n); return np.stack([np.interp(q, u, P[:, 0]), np.interp(q, u, P[:, 1])], 1)


def bolsa(f, O, d, niveles, s):
    """cáscara cerrada: niveles = [(cuánto se achica hacia el centro, altura)], de un canto al otro; el primero y el último se cierran con tapa"""
    c = np.array((0, d / 2)); bm = f.bm; R = []
    for k, z in niveles: q = c + (O - c) * k; R.append([bm.verts.new((x, y, s * z)) for x, y in q])
    n = len(O)
    for a, b in zip(R, R[1:]):
        for j in range(n): bm.faces.new((a[j], a[(j + 1) % n], b[(j + 1) % n], b[j]))
    nu = [q for r_ in (R[0], R[-1]) for q in [bm.faces.new(r_)]]; bmesh.ops.recalc_face_normals(bm, faces=list({fa for r_ in R for v in r_ for fa in v.link_faces})); return nu


def mochila(i, c, w, d, h, r, tela, dos, raya):
    """una cabeza: la mochila acostada, abierta por el cierre. Arriba el respaldo, abajo el frente con su bolsillo: en el juego va parada sobre el cuello y el frente cae como mandíbula. Cada mitad se arma cerrada (cierre en z = 0) y después se gira a como viene abierta"""
    cu, me = "x_c%d" % i, "x_m%d" % i; bi = V(c) + V(BIS); random.seed(20 + i); O = contorno(w, d, r); cen = np.array((0, d / 2))
    for s, bn, ab in ((1, cu, ABRE[0]), (-1, me, -ABRE[1])):
        n0 = len(L.PARTES); fr = s < 0; H_ = h if fr else 0.055; f = F(16); g = 0.018
        bolsa(f, O, d, [(0.55, H_), (0.86, H_ * 0.96), (0.97, H_ * 0.72), (1.03, H_ * 0.36), (1.0, 0.004), (0.94, 0.0), (0.93, H_ * 0.35), (0.86, H_ * 0.66), (0.5, H_ - g)], s)
        if fr:
            bolsa(f, contorno(w * 0.76, d * 0.55, min(r * 0.7, 0.06)) + (0, d * 0.1), d * 0.75, [(0.7, H_ + 0.05), (0.93, H_ + 0.045), (1.0, H_ + 0.012), (0.99, H_ * 0.75)], s)
            if i < 2: f.tubo([(w / 2 + 0.012, 0.05, -H_ * 0.52), (w / 2 + 0.016, 0.15, -H_ * 0.52)], 0.036)   # bolsillo del costado, con su botella
        else:
            for x in (-0.24, 0.24): f.tubo([(x * w, d * 0.22, H_), (x * w, d * 0.72, H_)], 0.022)   # acolchado del respaldo
        bor = lambda Q: np.min(np.linalg.norm(Q[:, None, :2] - O[None], axis=2), 1)
        by0, by1, bx = d * 0.13, d * 0.65, w * 0.37
        def post(Q, N):
            z = np.abs(Q[:, 2]); q = 0.0045 * np.exp(-((z - 0.02) / 0.005) ** 2) * (bor(Q) < 0.03)   # vivo del cierre
            if fr: q = q - 0.004 * np.exp(-((Q[:, 1] - by1 + 0.05) / 0.004) ** 2) * (np.abs(Q[:, 0]) < bx * 0.85) * (z > h) + 0.004 * np.exp(-((bor(Q) - 0.0) / 0.012) ** 2) * (z > h * 0.55) * (z < h * 0.7) - 0.012 * np.exp(-(np.linalg.norm(Q - (0.07, d * 0.82, h), axis=1) / 0.055) ** 2)
            return q
        def col(Q, N, hh):
            z = np.abs(Q[:, 2]); C = tela_usada(tela[0], tela[1], 4.0 + i, 0.08, gasta=tela[2])(Q + (0, 0, 2), N, hh)
            if not fr: C = tela_usada(dos, "#0e0f11", 5.0 + i, 0.3, gasta="#55585d")(Q + (0, 0, 2), N, hh)
            else:
                C = tinte(C, dos, 0.65 * np.maximum(rampa(d * 0.1, d * 0.08, Q[:, 1] + 0.004 * ruido(Q, 30)), rampa(h + 0.004, h + 0.012, z) * (Q[:, 1] < d * 0.67)))
                if raya: C = tinte(C, raya, 0.8 * (np.abs(Q[:, 1] - d * 0.3) < 0.012) * (z > h + 0.01) * rampa(-0.35, 0.0, ruido(Q, 40)))
                C = tinte(C, "#0c0c0d", 0.85 * np.exp(-((Q[:, 1] - by1 + 0.05) / 0.005) ** 2) * (np.abs(Q[:, 0]) < bx * 0.85) * (z > h))
            C = tinte(C, "#0d0d0f", 0.8 * rampa(0.017, 0.011, z) * (bor(Q) < 0.03)); return tinte(C, "#4a0f10", 0.75 * rampa(0.05, 0.0, z - 0.03 * ruido(Q, 20)) * (bor(Q) > 0.012) * (N[:, 2] * s < 0.3))
        bulto_tela("bolsa%d%d" % (i, s), f, 780 if fr else 340, None, col, "mochila", 0.005, post, 0.004, 1.3, 3, 2 + i)
        # la carne de adentro y las encías, que siguen el cierre
        f = F(14); f.esf((0, d * 0.47, s * H_ * 0.66), (w / 2 - 0.022, d / 2 - 0.02, H_ * 0.42)); E = cen + (O - cen) * 0.885; f.tubo([(x, y, s * 0.014) for x, y in E[3:-3:3]], 0.0125)
        for k in range(4): y = d * (0.18 + 0.16 * k); f.tubo([(-w * 0.3, y, s * H_ * 0.42), (0, y + 0.02, s * H_ * 0.26), (w * 0.3, y, s * H_ * 0.42)], [0.008, 0.013, 0.008])
        bulto_carne("boca%d%d" % (i, s), f, 320, None, sem=3 + i, voxel=0.005, **BOCA)
        # el cierre: dientes parejos por todo el arco, con colmillos de vez en cuando; los de arriba calzan entre los de abajo
        f = F(6); D_n = 25; u = np.linspace(4, len(O) - 5, D_n) + (0 if s > 0 else (len(O) - 9) / D_n / 2)
        for k, q in enumerate(u[:D_n if s > 0 else D_n - 1]):
            x, y = [float(np.interp(q, range(len(O)), E[:, a])) for a in (0, 1)]; me_ = abs(k - (D_n - 1) / 2) / (D_n / 2); col_ = k % 5 == (2 if s > 0 else 0) and me_ < 0.8; ln = random.uniform(0.024, 0.034) * (1.75 if col_ else 1) * (1.05 - 0.35 * me_); ad = (cen - (x, y)) * 0.04
            f.tubo([(x, y, s * 0.012), (x - ad[0] * 0.3, y - ad[1] * 0.3, -s * ln * 0.5), (x + ad[0], y + ad[1], -s * ln)], [0.0115 if col_ else 0.0095, 0.0085 if col_ else 0.0072, 0.0022 if col_ else 0.0032])
        hueso_viejo("dientes%d%d" % (i, s), f, 510, None, 2 + i, 0.0036, 3, 1.25, (30, 30, 14))
        # los dos carros del cierre con su tirador, la manilla de arriba y la carne del cuello que lo agarra por fuera
        if fr:
            for x in (-1, 1): box((x * (w / 2 + 0.006), 0.05, 0.0), (0.016, 0.03, 0.022), "#8f9296", cu, bev=0.004, mat="cromo"); tubo([(x * (w / 2 + 0.014), 0.055, 0), (x * (w / 2 + 0.022), 0.06, -0.03), (x * (w / 2 + 0.016), 0.062, -0.075)], 0.0055, "#1a1a1c", cu, mat="nailon", n=2, lados=4)
            box((bx * 0.6, by1 - 0.05, -h - 0.05), (0.012, 0.03, 0.01), "#8f9296", cu, bev=0.003, mat="cromo")
            if i < 2: pieza(F(8).cil((w / 2 + 0.018, 0.1, -H_ * 0.52), (w / 2 + 0.018, 0.29, -H_ * 0.52), 0.03, 0.028), "#a9cdd6", cu, "plastico", liso=True); pieza(F(8).cil((w / 2 + 0.018, 0.29, -H_ * 0.52), (w / 2 + 0.018, 0.32, -H_ * 0.52), 0.016, 0.016), "#2458a8", cu, "plastico", liso=True)
        else: tubo([(-0.05, d - 0.006, 0.03), (-0.042, d + 0.045, 0.034), (0.042, d + 0.045, 0.034), (0.05, d - 0.006, 0.03)], 0.011, "#1a1a1c", cu, mat="nailon", n=2, lados=5)
        f = F(9); n = 3 if fr else 5
        for k in range(n):
            x = ((k + 0.5) / n - 0.5) * w * 0.8; ln = random.uniform(0.2, 0.42); x2 = x * random.uniform(0.95, 1.3); f.tubo([(x * 0.55, -0.03, 0), (x * 0.9, -0.014, s * H_ * 0.6), (x, 0.02, s * (H_ + 0.004)), ((x + x2) / 2, d * ln * 0.55, s * (H_ + 0.01)), (x2, d * ln, s * (H_ + 0.004))], [0.026, 0.021, 0.018, 0.012, 0.004])
        f.tubo([(-w * 0.3, -0.012, s * 0.01), (w * 0.3, -0.012, s * 0.01)], 0.024); bulto_carne("agarre%d%d" % (i, s), f, 300, None, sem=6 + i, voxel=0.005, a="#c0a296", b="#94706a", rojo="#8a3a38")
        traslada(n0, Matrix.Translation(bi) @ Matrix.Rotation(ab, 4, "X"), r_fijo(bn))
