# EL ATRASADO — salía a las seis y corría para alcanzar el metro; nunca llegó y nunca paró. Cuerpo humano real (anatomia.py) flaco, pálido y en cuatro patas, con las rodillas al revés;
# le quedan el buzo roto, una zapatilla y el reloj. La mano derecha es un mazo de hueso. La cara va a la vista: nada de objetos por cabeza.
# Tres caras que se sortean, de la más a la menos deforme: la que el viento dejó atrás, la que se quedó sin aire y la que no ha dormido. Tope: 25 mil triángulos.
# blender -b -P tools/blender/pesadillas/hacer.py -- atrasado [foto.png]  y después: node tools/blender/jefes/limpiar.js modelos/trajes/t_p_atrasado.glb && npm run trajes t_p_atrasado
from vestir import *
from piezas import _lim
L.MATS.update({"hueso": (0.48, 0.225), "pintura": (0.5, 0.225)})   # 0,225: le dice a jefes-piel.js que es duro y liso, no piel
HU = {"hips": (None, (0, -0.42, 1.0)), "sp": ("hips", (0, -0.2, 1.2)), "pe": ("sp", (0, 0.1, 1.32)), "cu": ("pe", (0, 0.3, 1.36)), "ca": ("cu", (0, 0.45, 1.435))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("pe", (s * 0.2, 0.2, 1.32)); HU["el" + n] = ("sh" + n, (s * 0.34, 0.1, 0.76)); HU["wr" + n] = ("el" + n, (s * 0.3, 0.36, 0.2))
    HU["th" + n] = ("hips", (s * 0.12, -0.42, 0.97)); HU["kn" + n] = ("th" + n, (s * 0.2, -0.82, 0.6)); HU["an" + n] = ("kn" + n, (s * 0.19, -0.52, 0.12))
    HU["xt" + n] = ("hips", (s * 0.13, -0.56, 1.0)); HU["xt" + n + "b"] = ("xt" + n, (s * 0.14, -0.6, 0.82))
for k, q in (("xdL", (-0.3, 0.42, 0.1)), ("xeL", (-0.3, 0.45, 0.05)), ("xpL", (-0.27, 0.4, 0.14))): HU[k] = ("wrL" if k != "xeL" else "xdL", q)
LUG = fila_caras(range(3), HU)
PU = {"ca": (0, 0.5, 1.6), "wrL": (-0.3, 0.46, 0.03), "wrR": (0.3, 0.5, 0.06), "anL": (-0.19, -0.36, 0.02), "anR": (0.19, -0.36, 0.02)}
TEX = 2048
COL = [(0, -0.45, 0.98), (0, -0.31, 1.17), (0, -0.1, 1.31), (0, 0.12, 1.375), (0, 0.3, 1.36)]   # la columna, arqueada como la de un perro flaco
PIEL = dict(a="#cfc0b2", b="#a08c84", frio="#7f8296", rojo="#8f4a48", mancha="#5a4654", sucio=0.3)


def lomo(Q, N, alto=0.02):
    """vértebras que empujan por la espalda"""
    ar = rampa(0.15, 0.6, N[:, 2]); y = Q[:, 1]; return alto * np.exp(-(Q[:, 0] / 0.017) ** 2) * ar * (0.25 + 0.75 * np.sin((y + 0.01) * math.pi / 0.062) ** 2) * rampa(-0.5, -0.42, y) * rampa(0.3, 0.24, y)


def hueso_viejo(nom, f, tris, regla, sem=1, voxel=0.004, suav=4, prio=1.2, veta=(16, 16, 44)):
    bm = funde(f, voxel, suav); Q, N = datos(bm); h = cresta(Q, veta, (sem, 1, 2)); pon(bm, Q + N * (0.0028 * (h - 0.4) + 0.0012 * ruido(Q, 60, (sem, 2, 2)))[:, None])
    C = np.tile(rgb("#dccfb0"), (len(Q), 1)); C = tinte(C, "#a58b62", 0.75 * rampa(-0.25, 0.4, ruido(Q, 10, (1, 5, sem)))); C = tinte(C, "#4a3122", 0.6 * rampa(0.35, 0.05, h)); C = tinte(C, "#4a1a16", 0.6 * rampa(0.1, 0.4, ruido(Q, 7, (7, sem, 2))))
    return parte(nom, bm, tris, np.clip(C, 0, 1), regla, "hueso", prio, rayo=0.012)


def arma():
    pan = tela_usada("#30343d", "#1c1f27", 3.0, 0.4, gasta="#7d818a")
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
    rcu = r_auto(["pe", "cu", "ca"], 0.035)
    def piel_(p):   # hombros, espalda y cuello en una sola piel: el cuello se dobla con la cabeza sin que se abra una junta
        k = ss(0.22, 0.32, p.y) * ss(0.16, 0.1, abs(p.x)); o = {h: w * (1 - k) for h, w in peso(p).items()}
        for h, w in rcu(p).items(): o[h] = o.get(h, 0) + w * k
        return _lim(o)
    desnudo("cuerpo", P, (Z == "t") & (T[:, 2] > 0.05) & (T[:, 2] < 0.7) | usa_cuello() | np.isin(Z, ["ls", "rs", "le", "re"]) & (P[:, 2] > 0.22), 4100, piel_, sem=3, post=huesos, flaco=1.4, prio=1.25, **PIEL)
    mano_piel("manoL", "l", P, J, Z, HU, "wrL", ("xdL", "xeL", "xpL"), peso, 1050, 3, **PIEL)
    for l, sem in (("l", 6), ("r", 9)): desnudo("canilla" + l, P, (Z == l + "k") & (P[:, 2] > (0.135 if l == "l" else -1)) | (Z == l + "u") & (np.abs(P[:, 2] - 0.62) < 0.1), 650 if l == "l" else 950, peso, sem=sem, flaco=1.4, prio=1.1, post=lambda Q, N: 0.004 * (cresta(Q, (34, 34, 7), (1, 2, 2)) - 0.3), **{**PIEL, "sucio": 0.7})
    garganta("nuca", [(0, 0.15, 1.34), (0, 0.28, 1.345), (0, 0.38, 1.355), (0, 0.445, 1.39), (0, 0.455, 1.44)], [0.1, 0.09, 0.083, 0.08, 0.062], r_auto(["pe", "cu", "ca"], 0.04), 4, 620, n=0, **PIEL)   # envuelve la base de la cabeza: sin juntas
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
    zapato_real(1, P, Z, "l", HU["anL"][1], ["knL", "anL"], "#b9b5a8")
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
    for i, c in enumerate(LUG): (corrida, sin_aire, desvelado)[i](i, c); print("cara", i)


CARA = dict(a="#d3c4b6", b="#b09a90", frio="#8b8c9c", rojo="#94544f", mancha="#8a7078", sucio=0.12)   # más limpia y pálida que el cuerpo: es lo que se mira


def corrida(i, o):
    """corrió tanto que la cara se le quedó atrás: labios, párpados y mejillas estirados hacia la nuca, dientes siempre a la vista, el pelo pegado para atrás"""
    ti = []
    for s in (-1, 1): ti += [((s * 0.027, 0.148, 0.751), (0.014, 0.022, 0.012), (s * 0.010, -0.014, 0.007)), ((s * 0.045, 0.128, 0.77), (0.02, 0.03, 0.022), (s * 0.002, -0.013, 0.006)), ((s * 0.045, 0.145, 0.822), (0.013, 0.02, 0.01), (s * 0.004, -0.007, 0.004))]
    ti += [((0, 0.165, 0.757), (0.022, 0.02, 0.006), (0, -0.003, 0.007)), ((0, 0.16, 0.742), (0.022, 0.02, 0.006), (0, -0.003, -0.006)), ((0, 0.175, 0.785), (0.016, 0.02, 0.016), (0, -0.008, 0.003))]
    K = cabeza_real(i, dict(sem=41.3, edad=0.3, flaco=0.5, pomulo=0.8, boca=0.16, labios=-0.6, abre_ojo=1.7, ojera=0.7, cejas=0.35, falta=0.0, diente="#cfc4a4", sangre=0.2, corta=0.022, torcida=0.3, frente=0.4, pelo_c="#1a1411", piel=CARA, iris="#5d6b70", pupila=0.7, tira=ti), o, 1800)
    pelo(K, "#1b1512", largo=0.01, n=1, casco=340, sem=21, alto=0.014); return K


def sin_aire(i, o):
    """mujer que se quedó sin aire: la mandíbula desencajada hasta el cuello, mejillas chupadas, el pelo mojado de sudor pegado a la cara"""
    K = cabeza_real(i, dict(sem=45.9, mujer=1.0, edad=0.4, flaco=0.8, pomulo=0.7, cuenca=0.7, boca=0.85, corre=0.006, corta=0.022, torcida=0.8, abre_ojo=1.0, ojera=1.0, cejas=0.5, falta=0.08, diente="#b9ab84", sangre=0.4, lengua=0.8, labio="#5a3640", pelo_c="#17100e", piel=CARA, iris="#8d9290", pupila=0.5, mira=(0.0, 0.35)), o, 1750)
    pelo(K, "#17100e", largo=0.2, n=36, ancho=0.026, peina=lambda p, n: (n.x * 1.1 + (0.4 if p.x > o[0] else -0.4), n.y * 0.3 - 0.3, -0.6), cae=4.0, desorden=0.14, sem=23, casco=230, tramos=6, vuela=0.003, grosor=0.004); return K


def desvelado(i, o):
    """casi una persona: cincuentón que no ha dormido en años, boca cerrada y ojos hundidos. Lo malo es cuando la abre"""
    K = cabeza_real(i, dict(sem=52.7, edad=0.9, flaco=0.5, nariz_larga=0.6, caballete=0.6, pomulo=0.6, cuenca=1.4, cuelga=0.8, orejas=0.5, boca=0.05, corta=0.022, torcida=0.7, abre_ojo=-0.4, ojera=1.2, cejas=0.8, barba=0.4, falta=0.1, sangre=0.1, pelo_c="#3a332c", piel=CARA, iris="#a9aaa2", pupila=0.25, ojo="#c9c4b2"), o, 1750)
    pelo(K, "#37302a", largo=0.01, n=1, casco=320, sem=25, alto=0.004); return K
