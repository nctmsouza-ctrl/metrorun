# EL TENDIDO — los que subieron a devolver la luz y se quedaron arriba. La corriente los fundió en uno solo: ocho patas de poste que terminan en manos,
# un transformador por vientre con gente envuelta en cable, y adelante un torso blanco con los brazos amarrados a la cruceta como un santo.
# El rayo le dejó helechos de luz bajo la piel. El pelo son cables y le tapa la cara; cuando se carga, la estática lo levanta y se ve que duerme.
# De la cabeza le salen los cuernos de arco de una subestación: por ahí trepa la chispa antes de cada descarga. De la cruceta cuelgan mantas de liniero, como alas.
# Esqueleto propio (se agranda 3,6 veces): los mismos puntos que TEN_HUESOS en js/juego/jefe-tendido-vista.js.
# blender -b -P tools/blender/jefes/tendido.py -- [foto.png]   y después: node tools/blender/jefes/limpiar.js modelos/trajes/t_tendido.glb && npm run trajes t_tendido
# TEX=256: prueba rápida · MIRA=foto.png: solo la malla pintada, sin hornear · PIEZAS=torso,pelo: solo esas partes
import sys, os
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, "..", "pesadillas"))
import comun, caras as CA
from vestir import *
from piezas import _lim
L.MATS.update({"madera": (0.8, 0.0), "loza": (0.12, 0.225), "pintura": (0.42, 0.225), "cobre": (0.38, 0.75), "cable": (0.36, 0.225), "manta": (0.62, 0.225), "trafo": (0.5, 0.225)})
t3 = lambda q: tuple(float(c) for c in q)
CEN = V((0, -0.02, 1.75)); B_ = 1.3
HU = {"cuerpo": (None, (0, -0.02, 1.75)), "cintura": ("cuerpo", (0, 0.22, 1.8)), "pecho": ("cintura", (0, 0.31, 2.06)), "cuello": ("pecho", (0, 0.36, 2.4)), "cabeza": ("cuello", (0, 0.43, 2.52))}
PU = {}; PATAS = []
for k in range(8):   # las mismas patas de siempre: cadera, rodilla, tobillo y punta
    lado = 1 if k < 4 else -1; i = k % 4; a = math.radians((-64, -24, 16, 52)[i]); d = V((lado * math.cos(a), math.sin(a), 0)); alto = (0.5, 0.66, 0.78, 0.98)[i] + (0.04 if lado > 0 else -0.03) * (i % 2)
    hip = CEN + V((lado * 0.27 * math.cos(a), 0.27 * math.sin(a), -0.12)); kn = hip + d * (0.62 + 0.06 * (i in (1, 2))) + V((0, 0, alto)); ra = (1.62, 1.72, 1.7, 1.55)[i]
    an = V((d.x * ra, d.y * ra, (0.42, 0.36, 0.4, 0.62)[i])); ft = an + d * (0.32, 0.36, 0.34, 0.26)[i] - V((0, 0, an.z)); PATAS.append((hip, kn, an, ft, d))
    HU["f%d" % k] = ("cuerpo", t3(hip)); HU["t%d" % k] = ("f%d" % k, t3(kn)); HU["m%d" % k] = ("t%d" % k, t3(an)); PU["m%d" % k] = t3(ft)
for s, n in ((1, "R"), (-1, "L")):
    HU["sh" + n] = ("pecho", (s * 0.25, 0.32, 2.31)); HU["el" + n] = ("sh" + n, (s * 0.61, 0.37, 2.33)); HU["wr" + n] = ("el" + n, (s * 0.97, 0.36, 2.39)); PU["wr" + n] = (s * 1.1, 0.42, 2.24)
EC = 1.5; M_ = Matrix.Translation((0, 0.43, 2.54)) @ Matrix.Rotation(R_(-24), 4, "X") @ Matrix.Scale(EC, 4); RM = M_.to_3x3().normalized()   # la cabeza, a tamaño natural y después a su lugar, mirando adelante y abajo
HU["x_c0"] = ("cabeza", t3(M_.translation)); HU["x_m0"] = ("x_c0", t3(M_ @ V((0, 0.015, 0.015)))); PU["x_m0"] = t3(M_ @ V((0, 0.1, -0.05)))
CADENAS = []
for s, n in ((1, "R"), (-1, "L")):
    CADENAS.append(("cabeza", "mel" + n, [(s * 0.09, 0.56, 2.74), (s * 0.1, 0.65, 2.44), (s * 0.11, 0.67, 2.14), (s * 0.11, 0.68, 1.82)]))
    CADENAS.append(("pecho", "vel" + n, [(s * 0.6, 0.2, 2.38), (s * 0.62, 0.08, 2.04), (s * 0.66, -0.06, 1.66), (s * 0.7, -0.16, 1.2)]))
for pa, k, pts in CADENAS:
    for i in range(3): HU["%s%d" % (k, i)] = (pa, pts[i]); pa = "%s%d" % (k, i)
    PU[pa] = pts[3]
CAPULLOS = [(0.16, -0.1, 1.4, 0.4), (-0.17, 0.03, 1.36, 0.36), (0.0, -0.27, 1.42, 0.46)]
for i, (x, y, z, h) in enumerate(CAPULLOS): HU["cap%d" % i] = ("cuerpo", (x, y, z)); PU["cap%d" % i] = (x, y, z - h - 0.12)
BORNES = [(-0.19, -0.12, 2.36), (0.0, -0.2, 2.4), (0.19, -0.12, 2.36)]   # puntas de los tres bornes: TEN_BORNES en jefe-tendido.js
PIEL = dict(a="#c4b7a6", b="#927a6c", frio="#75778a", rojo="#94584f", mancha="#5f4a5a", sucio=0.22)


# ------------------------------------------------ colores
def loza(p, n): return mezcla(mezcla(mezcla("#e9e3d3", "#b3a890", 0.5 * ss(0.1, 0.6, nz(p * 16))), "#4e3a2a", 0.6 * ss(0.3, 0.6, nz(p * 9 + V((1, 1, 6))))), "#1a1512", 0.4 * ss(0.014, 0.0, abs(nz(p * 13 + V((4, 2, 2))))))
def cobre(p, n): return mezcla(mezcla("#c07a42", "#6e3d1f", ss(-0.2, 0.4, nz(p * 10))), "#2a1a14", 0.6 * ss(0.15, 0.5, nz(p * 17 + V((3, 3, 1)))))
def cable(p, n): return mezcla("#201d20", "#0b0a0c", 0.5 + 0.7 * nz(p * 14))
def lata(p, n):   # pintura verde gris del transformador, con chorreos de óxido y hollín
    c = mezcla("#6e7a70", "#47514a", ss(-0.3, 0.5, nz(p * 4))); c = mezcla(c, "#6e3a20", 0.85 * ss(0.05, 0.4, nz(V((p.x * 9, p.y * 9, p.z * 1.4)) + V((4, 4, 4))))); return mezcla(c, "#141212", 0.75 * ss(0.1, 0.5, nz(p * 3 + V((1, 9, 9))) + 0.6 * (1.75 - p.z)))
def madera(a, b):
    a, b = V(a), V(b); ax = (b - a).normalized(); r1 = ax.orthogonal().normalized(); r2 = ax.cross(r1)
    def f(p, n):
        q = p - a; t = q.dot(ax); an = math.atan2(q.dot(r2), q.dot(r1)); g = nz(V((math.cos(an) * 2.2, math.sin(an) * 2.2, t * 2.0))) * 0.6 + nz(V((math.cos(an) * 7, math.sin(an) * 7, t * 0.8))) * 0.4
        c = mezcla("#8a745a", "#463628", 0.5 + 0.5 * math.sin(g * 9)); c = mezcla(c, "#1d1611", 0.85 * ss(0.8, 0.97, abs(math.sin(an * 5 + g * 3)))); return mezcla(c, "#a39c8c", 0.4 * ss(0.1, 0.5, nz(p * 5 + V((5, 5, 1)))))
    return f


# ------------------------------------------------ helechos de luz: la marca que deja el rayo en la piel
def helecho(p0, d0, largo, n, sem):
    """ramas que se abren como helecho sobre un plano (x, z): lista de líneas"""
    random.seed(sem); o = []
    def rama(p, a, l, niv):
        P = [p]; m = max(3, int(l / 0.035))
        for i in range(m):
            a += random.uniform(-0.28, 0.28); p = (p[0] + math.sin(a) * l / m, p[1] + math.cos(a) * l / m); P.append(p)
            if niv < n and i and random.random() < 0.8: rama(p, a + random.choice((-1, 1)) * random.uniform(0.5, 0.95), l * (0.55 - 0.3 * i / m), niv + 1)
        o.append((P, niv))
    rama(p0, d0, largo, 0); return o
HELE = helecho((0.04, 1.8), 0.1, 0.5, 2, 4) + helecho((-0.03, 2.28), math.pi - 0.2, 0.34, 2, 9) + helecho((0.16, 2.3), 2.6, 0.26, 2, 2)


def marcas(Q, N):
    """0..1: qué tan cerca está cada punto del frente del torso de una rama"""
    o = np.zeros(len(Q)); X = Q[:, [0, 2]]
    for P, niv in HELE:
        for a, b in zip(P, P[1:]):
            a, b = np.array(a), np.array(b); ab = b - a; t = np.clip(((X - a) @ ab) / max(1e-9, ab @ ab), 0, 1); o = np.maximum(o, np.clip(1.3 - np.linalg.norm(X - (a + t[:, None] * ab), axis=1) / (0.009 - 0.002 * niv), 0, 1))
    return o * rampa(0.0, 0.3, N[:, 1])


# ------------------------------------------------ piel
def pellejo(nom, f, tris, peso, vox=0.006, P=None, usa=None, quema=None, post=None, suav=4, rayo=0.025, hele=False, tinta=None):
    """bultos de f (y, si viene, un trozo de la malla humana), fundidos, esculpidos y pintados. quema(Q) 0..1: cuánto se carbonizó"""
    if P is not None:
        bm, _ = malla(P, QUADS, usa); bmesh.ops.holes_fill(bm, edges=[q for q in bm.edges if q.is_boundary], sides=0); bm = afina(bm, 1); me = bpy.data.meshes.new("u"); bm.to_mesh(me); f.bm.from_mesh(me); bpy.data.meshes.remove(me)
    bm = funde(f, vox, suav); Q, N = datos(bm); S = Q * 1.6; d, ve, g = piel_esculpe(S, N, 3.0, venas=2.2, flaco=2.0); d = d / 1.6; fi = cresta(Q + 0.01 * ruido(Q, 9)[:, None], (28, 28, 9), (2, 2, 1), 2.0, 1.5); d = d + 0.0032 * (fi - 0.3)
    if post: d = d + post(Q, N)
    he = marcas(Q, N) if hele else 0 * d; d = d + 0.0035 * he; pon(bm, Q + N * d[:, None])
    C = piel_color(Q * 1.1, N, 3.0, ve, g, **PIEL); C = tinte(C, "#f2ece0", 0.35 * rampa(0.5, 0.95, fi)); C = tinte(C, "#7d4a4c", 0.35 * rampa(0.3, 0.0, fi)); C = tinte(C, "#8a3f30", 0.8 * rampa(0.0, 0.5, he)); C = tinte(C, "#f7c98a", rampa(0.75, 1.1, he))
    if quema is not None:   # carbón con grietas donde todavía arde cobrizo
        q = np.clip(quema(Q) + 0.22 * ruido(Q, 10) + 0.1 * ruido(Q, 30), 0, 1); C = tinte(C, "#6d4436", 0.8 * rampa(0.15, 0.4, q)); C = tinte(C, "#17120f", 0.95 * rampa(0.35, 0.65, q)); C = tinte(C, "#b5592c", 0.75 * rampa(0.6, 0.9, q) * rampa(0.8, 0.97, cresta(Q, (17, 17, 9), (7, 1, 3), 3.0, 1)))
    if tinta: C = tinta(C, Q, ve, fi)
    return parte(nom, bm, tris, np.clip(C, 0, 1), peso, "carne", 1.2, rayo=rayo)


def torso():
    """torso humano estirado, con las costillas a la vista y los brazos abiertos sobre la cruceta"""
    art = {"pelvis": (0, 0.13, 1.66), "spine-3": (0, 0.19, 1.78), "spine-2": (0, 0.25, 1.93), "spine-1": (0, 0.3, 2.1), "neck": (0, 0.345, 2.36), "head": (0, 0.41, 2.47)}
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")):
        art.update({l + "-shoulder": HU["sh" + n][1], l + "-elbow": HU["el" + n][1], l + "-hand": HU["wr" + n][1], l + "-hand-dir": (s * 0.55, 0.3, -0.75), l + "-hand-dorso": (s * 0.6, 0.3, 0.6), l + "-mano": 1.6, l + "-upper-leg": (s * 0.12, 0.1, 1.6), l + "-knee": (s * 0.14, -0.1, 1.5), l + "-ankle": (s * 0.1, -0.2, 1.5)})
    P, J = postura("m", art, {"l": (0.32, 0.2), "r": (0.32, 0.2)}, grueso=0.9, brazo=1.05, nudo=0.035); Z = J["zona"]; P = P.copy(); t = Z == "t"; P[:, 0] *= 1 + t * (0.12 - 0.24 * np.exp(-((P[:, 2] - 1.9) / 0.12) ** 2))
    L_ = {"l": "L", "r": "R"}; pa = {"s": ["sh"], "e": ["el"], "m": ["wr"], "d": ["wr"]}; p0 = r_zonas(P, Z, lambda z: ["cuerpo", "cintura", "pecho", "cuello"] if z == "t" or z[1] in "uk" else [b + L_[z[0]] for b in pa[z[1]]], 0.05, funde=12)
    vivo = (T0[:, 2] < 0.665) & ~np.isin(Z, ["lk", "rk", "lu", "ru"]); br = lambda l: np.isin(Z, [l + q for q in "sem"] + [l + "d%d" % q for q in range(1, 6)]); f = F(18)
    C1 = [(0, 0.32, 2.3), (0, 0.36, 2.42), (0, 0.42, 2.51)]; f.tubo(C1, [0.085, 0.062, 0.06])
    for k in range(6): a = k * 1.047; f.tubo([(0.06 * math.sin(a + i * 0.3), y, z + 0.0) if i < 0 else (x + (0.066 - 0.008 * i) * math.sin(a + i * 0.3), y + (0.06 - 0.006 * i) * math.cos(a + i * 0.3), z) for i, (x, y, z) in enumerate(C1)], [0.02, 0.016, 0.015])
    for s in (1, -1):
        f.tubo([(s * 0.05, 0.3, 2.37), (s * 0.15, 0.28, 2.36), (s * 0.25, 0.3, 2.33)], [0.05, 0.045, 0.06]); f.tubo([(s * 0.03, 0.4, 2.31), (s * 0.13, 0.39, 2.335), (s * 0.23, 0.35, 2.34)], [0.02, 0.017, 0.024])
        f.tubo([(s * 0.06, 0.26, 1.93), (s * 0.1, 0.1, 1.78), (s * 0.16, -0.05, 1.66)], [0.05, 0.075, 0.09])   # los costados se abren y se hunden en la lata
    f.esf((0, 0.12, 1.7), (0.15, 0.16, 0.14))
    def cos(Q, N):   # costillas, esternón y el hueco de la panza
        x = np.abs(Q[:, 0]); z = Q[:, 2]; to = rampa(1.9, 2.0, z) * rampa(2.32, 2.24, z) * rampa(0.23, 0.2, x); c = np.sin((z + 0.45 * x - 0.15 * (Q[:, 1] - 0.3)) * 2 * math.pi / 0.056)
        return 0.0085 * to * rampa(0.02, 0.07, x) * c - 0.02 * np.exp(-((z - 1.88) / 0.07) ** 2 - (x / 0.09) ** 2) * (N[:, 1] > 0.2) + 0.006 * to * np.exp(-(x / 0.018) ** 2) * (N[:, 1] > 0.3)
    pellejo("torso", f, 2200, solo(p0, ("cuerpo", "cintura", "pecho", "cuello", "sh")), 0.0052, P, vivo & ~br("l") & ~br("r"), lambda Q: rampa(1.86, 1.64, Q[:, 2]), cos, hele=True)
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")):
        f = F(14); f.esf((s * 0.26, 0.32, 2.315), (0.062, 0.06, 0.064)); f.tubo([(s * 0.19, 0.31, 2.335), (s * 0.28, 0.322, 2.318), (s * 0.4, 0.337, 2.318)], [0.05, 0.06, 0.042]); e0, w0 = V(HU["el" + n][1]), V(HU["wr" + n][1])
        for k in range(4): a = k * 1.57 + 0.4; o = V((0, math.cos(a), math.sin(a))) * 0.026; f.tubo([t3(e0 + o), t3(e0.lerp(w0, 0.45) + o * 1.1), t3(w0 + o * 0.6)], [0.011, 0.013, 0.008])
        pellejo("brazo" + n, f, 1000, solo(p0, ("sh" + n, "el" + n, "wr" + n)), 0.0042, P, br(l), lambda Q: rampa(0.68, 1.05, np.abs(Q[:, 0])))


def rostro():
    i0 = len(L.PARTES); CA.cabeza_real(0, dict(sem=77.2, mujer=0.7, edad=0.1, flaco=0.6, boca=0.1, labios=1.15, abre_ojo=-1.25, sin_ojo=(-1, 1), ojera=1.0, cejas=0.3, pelo_c="#1c1a1c", labio="#8a5a5c", sangre=0.0, piel=dict(a="#e8e2d6", b="#c0b2a8", frio="#8a8ea0", rojo="#a07070", mancha="#6f6078", sucio=0.04)), (0, 0, 0), tris=1700); traslada(i0, M_)


def cruceta():
    """la cruceta del poste cargada a la espalda: aisladores arriba, cadenas de loza en las puntas y los brazos amarrados con alambre"""
    c = V((0, 0.235, 2.41)); a, b = c + V((-1.16, 0, 0.0)), c + V((1.16, 0, 0.0)); bm = afina(F(8).caja(t3(c), (2.32, 0.075, 0.1), r=0.012).bm, 3); L.rigido("cruceta", bm, madera(a, b), r_fijo("pecho"), tris=170, mat="madera", prio=1.2)
    for s in (1, -1):
        for x, e_ in ((0.42, 1.0), (0.76, 1.15), (1.08, 1.0)): aislador((s * x, 0.235, 2.46), V((0, 0, 1)), 1.5 * e_, "pecho")
        for x in (0.5, 0.86):   # amarras
            aro(0.075, 0.007, (s * x, 0.3, 2.375), cobre, "pecho", rot=(0, R_(90), 0), mat="cobre", n=12, m=4, esc=(1, 1.3, 1)); aro(0.077, 0.006, (s * (x + 0.02), 0.3, 2.375), cobre, "pecho", rot=(0.1, R_(84), 0), mat="cobre", n=12, m=4, esc=(1, 1.3, 1))
        q = V((s * 1.12, 0.235, 2.35)); tubo([t3(q + V((0, 0, 0.04))), t3(q + V((0, 0, -0.36)))], 0.007, fierro, "pecho", n=1, lados=4)
        for i in range(5): pieza(F(12).torno([(0.0, -0.014), (0.02, -0.008), (0.05, -0.006), (0.04, 0.004), (0.0, 0.014)], c=t3(q + V((0, 0, -0.03 - 0.045 * i))), n=12), loza, "pecho", "loza", liso=True, prio=1.2)
        tubo([t3(q + V((0, 0, -0.3))), t3(q + V((s * 0.02, -0.02, -0.6))), t3(q + V((s * 0.05, 0.03, -0.95)))], 0.0085, cable, "pecho", mat="cable", n=3, lados=5)
        tubo([(s * 0.03, 0.22, 2.1), (s * 0.3, 0.22, 2.25), (s * 0.62, 0.225, 2.37)], 0.014, fierro, "pecho", n=3, lados=5)   # riostra


def aislador(c, up, s, bn):
    q = up.to_track_quat("Z", "Y").to_euler(); pr = [(0.008, 0), (0.034, 0.003), (0.035, 0.011), (0.014, 0.019), (0.027, 0.027), (0.027, 0.035), (0.012, 0.042), (0.019, 0.049), (0.017, 0.058), (0.0, 0.062)]
    pieza(F(12).torno([(r * s, z * s) for r, z in pr], c=t3(c), n=12, rot=q), loza, bn, "loza", liso=True, prio=1.3)   # torneado directo: al reducirlo desde una malla fina quedaba como plato quebrado


def cuernos():
    """los cuernos de arco: dos varas de cobre que se abren en V desde la cabeza, sobre aisladores"""
    for s in (1, -1):
        b = M_ @ V((s * 0.062, -0.015, 0.16)); aislador(b, V((s * 0.35, -0.1, 1)).normalized(), 1.5, "cabeza")
        tubo([t3(b + V((0, 0, 0.07))), t3(b + V((s * 0.03, -0.01, 0.2))), t3(b + V((s * 0.1, -0.03, 0.34))), t3(b + V((s * 0.21, -0.05, 0.45))), t3(b + V((s * 0.38, -0.07, 0.5)))], 0.017, cobre, "cabeza", mat="cobre", n=5, lados=7)
        pieza(F(8).esf(t3(b + V((s * 0.385, -0.071, 0.501))), 0.025), cobre, "cabeza", "cobre", liso=True)
        tubo([t3(b + V((0, 0, 0.0))), t3(b + V((s * 0.04, -0.12, -0.04))), t3(b + V((s * 0.02, -0.2, -0.22))), (s * 0.05, 0.22, 2.3)], 0.011, cable, "cabeza", mat="cable", n=4, lados=5, regla=r_auto(["cabeza", "cuello", "pecho"], 0.04))


def vientre():
    """el transformador que se tragó la carne: lata, aletas como costillas, y arriba los tres bornes de loza"""
    c = CEN + V((0, -0.08, 0.07)); rot = Euler((R_(-12), 0, 0)); RR = rot.to_matrix(); P = lambda x, y, z: c + RR @ V((x, y, z)) * B_
    L.rigido("trafo", afina(F(32).torno([(0.0, -0.27), (0.2, -0.27), (0.22, -0.25), (0.22, -0.1), (0.225, 0.05), (0.22, 0.2), (0.235, 0.21), (0.235, 0.235), (0.2, 0.25), (0.12, 0.28), (0.0, 0.29)], c=(0, 0, 0), n=36).bm, 1), lambda p, n: lata(P(*p), n), r_fijo("cuerpo"), tris=420, mat="trafo")
    M = Matrix.Translation(c) @ RR.to_4x4() @ Matrix.Scale(B_, 4); p = L.PARTES[-1]
    for b in {id(b): b for b in (p.bm, p.alta) if b is not None}.values(): bmesh.ops.transform(b, matrix=M, verts=b.verts); b.normal_update()
    p.color = lata
    for k in range(13):   # aletas
        a = math.radians(188 + k * 13.6); r = 0.262; box(t3(P(math.cos(a) * r, math.sin(a) * r, -0.02)), (0.1, 0.011, 0.46), lata, "cuerpo", rot=tuple((RR @ Matrix.Rotation(a, 3, "Z")).to_euler()), bev=0.004, mat="trafo")
    for x, y, z in BORNES:
        q = V((x, y, z)); base_ = q + V((-x * 0.25, 0.02, -0.28)); up = (q - base_).normalized(); e_ = up.to_track_quat("Z", "Y").to_euler(); pr = [(0.0, 0), (0.05, 0.0)]
        for i in range(5): w = 0.066 - 0.007 * i; h = 0.02 + 0.042 * i; pr += [(w * 0.55, h), (w, h + 0.008), (w * 1.02, h + 0.016), (w * 0.55, h + 0.026)]
        L.rigido("borne", F(20).torno(pr + [(0.02, 0.235), (0.0, 0.24)], c=t3(base_), n=20, rot=e_), loza, r_fijo("cuerpo"), tris=260, mat="loza", prio=1.4); cy2(0.015, 0.05, t3(q - up * 0.02), cobre, "cuerpo", rot=tuple(e_), mat="cobre", bev=0.003)
        tubo([t3(q), t3(q + V((x * 0.5, 0.06, 0.05))), (x * 1.6, 0.14, 2.38), (x * 2.2, 0.225, 2.44)], 0.011, cable, "cuerpo", mat="cable", n=4, lados=5, regla=r_auto(["cuerpo", "pecho"], 0.1))
    f = F(16); f.esf(t3(CEN + V((0, -0.02, -0.33))), (0.27, 0.28, 0.17)); f.esf((0, -0.08, 1.36), (0.16, 0.17, 0.12)); f.esf((0, 0.16, 1.62), (0.2, 0.15, 0.16))
    for hip, kn, an, ft, d in PATAS: f.tubo([t3(CEN + V((0, 0, -0.26))), t3(hip.lerp(CEN, 0.3) + V((0, 0, -0.05))), t3(hip + (kn - hip).normalized() * 0.1)], [0.1, 0.085, 0.062])
    for k in range(9):   # dedos de carne que suben por la lata
        a = math.radians(165 + k * 26); s_ = 0.1 * math.sin(k * 2.4); f.tubo([t3(P(math.cos(a) * 0.19, math.sin(a) * 0.19, -0.26)), t3(P(math.cos(a) * 0.232, math.sin(a) * 0.232, -0.1)), t3(P(math.cos(a + s_) * 0.234, math.sin(a + s_) * 0.234, 0.1 + 0.07 * math.sin(k * 3.1)))], [0.05, 0.026, 0.008])
    pellejo("vientre", f, 1700, r_auto(["cuerpo"] + ["f%d" % k for k in range(8)], 0.03), 0.0075, quema=lambda Q: 0.95 * rampa(1.46, 1.64, Q[:, 2]), suav=5)


def pata(k, hip, kn, an, ft, d):
    """poste de madera agarrado por la carne, rodilla con cruceta chica, canilla de hueso y una mano larga que se afirma de lo que pisa"""
    f_, t_, m_ = "f%d" % k, "t%d" % k, "m%d" % k; ax = (kn - hip).normalized(); side = d.cross(V((0, 0, 1))).normalized(); bx = ax.cross(side).normalized()
    b = kn + ax * 0.09; L.rigido("poste", afina(F(14).cil(hip + ax * 0.04, b, 0.05, 0.038).bm, 1), madera(hip, b), r_fijo(f_), tris=80, mat="madera"); aro(0.045, 0.008, t3(hip.lerp(kn, 0.8)), fierro, f_, rot=hacia(ax), n=10, m=4)
    f = F(12)
    for j in range(3):   # tendones que suben enroscados por el poste
        a0 = j * 2.1 + k; f.tubo([t3(hip + ax * (u * (kn - hip).length) + (side * math.cos(a0 + u * 4.2) + bx * math.sin(a0 + u * 4.2)) * (0.052 - 0.012 * u)) for u in [q * (0.62 + 0.1 * j) / 6 for q in range(7)]], [0.03, 0.027, 0.023, 0.02, 0.016, 0.011, 0.005])
    pellejo("tendon%d" % k, f, 230, r_fijo(f_), 0.0065, quema=lambda Q: 0.95 * rampa(0.4, 0.1, np.linalg.norm(Q - np.array(hip), axis=1)), suav=3)
    up = (ax + (kn - an).normalized()).normalized(); zz = (up - side * up.dot(side)).normalized(); cr = kn + zz * 0.07; L.rigido("cruz", F().caja(t3(cr), (0.34, 0.045, 0.05), r=0.007, rot=Matrix((side, zz.cross(side), zz)).transposed().to_euler()), madera(cr - side * 0.17, cr + side * 0.17), r_fijo(t_), tris=44, mat="madera")
    for s in (1, -1): aislador(cr + side * 0.125 * s + zz * 0.022, zz, 1.35, t_)
    f = F(12); sh = (an - kn).normalized(); co = sh.cross(side).normalized(); L1 = (an - kn).length; pm = lambda u, r: t3(kn + sh * (u * L1) + co * r)   # canilla: apenas curva, con su filo
    f.esf(t3(kn), 0.062); f.tubo([t3(kn - ax * 0.12), t3(kn), pm(0.12, 0.005), pm(0.35, 0.012), pm(0.65, 0.01), pm(1.0, 0)], [0.044, 0.056, 0.047, 0.036, 0.026, 0.028]); f.tubo([pm(0.04, -0.03), pm(0.22, -0.045), pm(0.5, -0.02)], [0.03, 0.03, 0.01])
    mt = (ft - an); base_ = an + mt * 0.6; f.esf(t3(an), 0.037); f.tubo([t3(an), t3(an + mt * 0.3), t3(base_)], [0.032, 0.024, 0.034]); side2 = side
    for j in range(5):   # la mano: cuatro dedos abiertos hacia adelante y un pulgar atrás
        g = (-0.75, -0.28, 0.2, 0.68, 2.7)[j]; u = (d * math.cos(g) + side2 * math.sin(g)).normalized(); l = (0.2, 0.25, 0.25, 0.2, 0.15)[j]; z0 = base_.z; g0 = base_ + u * 0.02
        f.tubo([t3(g0), t3(g0 + u * l * 0.42 + V((0, 0, -z0 * 0.12 + 0.02))), t3(g0 + u * l * 0.8 + V((0, 0, -z0 * 0.55))), t3(g0 + u * l + V((0, 0, -z0 + 0.012)))], [0.021, 0.0165, 0.014, 0.006]); f.esf(t3(g0 + u * l * 0.42 + V((0, 0, -z0 * 0.12 + 0.02))), 0.02)
    regla = r_auto([f_, t_, m_], 0.018)
    def pierna(C, Q, ve, fi):   # rodilla amoratada, venas que bajan y la quemadura que sube desde la mano
        u = (Q - np.array(kn)) @ np.array(sh) / L1; m = rampa(0.16, 0.0, np.abs(u)) + 0.5 * rampa(0.1, 0.45, ruido(Q, (10, 10, 4), (k, 2, 2))); C = tinte(C, "#5c3e52", 0.6 * np.clip(m, 0, 1)); C = tinte(C, "#352a44", 0.7 * rampa(0.3, 0.9, ve)); return tinte(C, "#3a2019", 0.6 * rampa(0.35, 0.95, u + 0.25 * ruido(Q, 9)) * rampa(0.5, 0.1, fi))
    pellejo("canilla%d" % k, f, 600, lambda p: regla(p) if p.z > an.z * 0.95 else {m_: 1.0}, 0.0058, quema=lambda Q: rampa(1.2, 0.35, Q[:, 2]), suav=3, tinta=pierna, post=lambda Q, N: 0.004 * cresta(Q, (40, 40, 6), (k, 1, 1), 2.0, 1.5))
    s = math.copysign(1, d.x); tubo([t3(CEN + V((s * 0.1, 0.0, 0.3))), t3(hip.lerp(cr, 0.35) + V((0, 0, -0.02)) + side * 0.1), t3(hip.lerp(cr, 0.75) + V((0, 0, 0.0)) + side * 0.14), t3(cr + side * 0.12 + zz * 0.1)], 0.011, cable, f_, mat="cable", n=4, lados=5, regla=r_auto(["cuerpo", f_, t_], 0.05))
    random.seed(k + 20); q = cr - side * 0.15 - zz * 0.02; l = random.uniform(0.35, 0.65); tubo([t3(q), t3(q + V((0.02, 0.02, -l * 0.5))), t3(q + V((0.05, -0.01, -l)))], 0.007, cable, t_, mat="cable", n=2, lados=4)


def patas():
    for k in range(8): pata(k, *PATAS[k])


def pelo():
    """cables que le nacen de la cabeza y le caen por la cara, partidos al medio; los de atrás, por la espalda"""
    random.seed(8); cr = next((p for p in L.PARTES if p.nombre == "cara0"), None); cr = cr and cr.datos.t
    for s, n in ((1, "R"), (-1, "L")):
        C = [V(p) for p in next(c[2] for c in CADENAS if c[1] == "mel" + n)]
        def regla(p, n=n, C=C):
            t = max(0.0, min(2.999, (C[0].z - p.z) / 0.31)); i = int(t); u = ss(0.5, 1, t - i); o = {"mel%s%d" % (n, i): 1 - u}; b = "mel%s%d" % (n, min(2, i + 1)); o[b] = o.get(b, 0) + u; k = ss(2.72, 2.8, p.z); o = {b: w * (1 - k) for b, w in o.items()}; o["cabeza"] = k; return _lim({b: w for b, w in o.items() if w > 0.003})
        HB = []
        for k in range(26):
            u = k / 25; a = 0.06 + u * 1.75; h = V((s * math.sin(a * 0.5) * 0.05, 0.05 - 0.05 * u, 0.2)); h = cr.find_nearest(h)[0] if cr else h; p0 = M_ @ h; l = random.uniform(0.34, 1.0) ** 0.8 * 0.95 * (1.0 - 0.2 * u); x = s * (0.018 + 0.155 * u + random.uniform(-0.01, 0.01)); y = 0.665 - 0.2 * u ** 2 + random.uniform(-0.02, 0.02)
            P = [p0, p0 + V((s * 0.02, 0.03 - 0.03 * u, 0.035)), V((x * 0.95, y, 2.66)), V((x, y + 0.012, 2.64 - l * 0.28)), V((x * 1.06 + random.uniform(-0.035, 0.035), y + random.uniform(-0.02, 0.035), 2.64 - l * 0.62)), V((x * 1.14 + random.uniform(-0.06, 0.06), y + random.uniform(-0.03, 0.04), 2.64 - l))]
            r = random.choice((0.0045, 0.0055, 0.007, 0.0095)); HB.append(([t3(q) for q in P], r, r, 3, (0, 1, 0)))
            if k % 3 == 0: cy2(0.0045, 0.034, t3(P[-1] - V((0, 0, 0.02))), cobre, None, mat="cobre", regla=regla)
        hebras(HB, cable, regla, "cable", m=3, punta=5.0)
        for k in range(7):
            a = 2.0 + k * 0.17; h = V((s * math.sin(a) * 0.08, 0.02 + math.cos(a) * 0.09, 0.175)); h = cr.find_nearest(h)[0] if cr else h; p0 = M_ @ h
            tubo([t3(p0), t3(p0 + V((s * 0.03, -0.06, 0.0))), (s * (0.05 + 0.02 * k), 0.24 - 0.01 * k, 2.4), (s * (0.04 + 0.03 * k), 0.17, 2.12 - 0.03 * k)], 0.011, cable, None, mat="cable", n=2, lados=4, regla=r_auto(["cabeza", "cuello", "pecho"], 0.05))


def mantas():
    """mantas de goma naranja de los linieros, colgadas de la cruceta como alas: chamuscadas y en tiras abajo"""
    for s, n in ((1, "R"), (-1, "L")):
        C = [V(p) for p in next(c[2] for c in CADENAS if c[1] == "vel" + n)]; G = []; nu, nv = 64, 62
        for j in range(nv + 1):
            v = j / nv; i = min(2, int(v * 3)); c = C[i].lerp(C[i + 1], v * 3 - i)
            for k in range(nu + 1):
                u = k / nu; x = 0.2 + 0.88 * u; cae = 0.045 * abs(math.sin(u * math.pi * 3)) * (1 - v); pl = (0.012 + 0.05 * v) * math.sin(u * 22 + 1.5 * v) + 0.014 * math.sin(u * 51 + 2); G.append((s * (x + 0.1 * v * (u - 0.35)), c.y - 0.03 + pl - 0.07 * math.sin(v * 3.1) * math.sin(u * 3.1), 2.375 + (c.z - C[0].z) - cae - 0.05 * v * math.cos(u * 4)))
        me = bpy.data.meshes.new("v"); me.from_pydata(G, [], [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i)[::-s] for j in range(nv) for i in range(nu)]); bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me); bm = afina(bm, 1)
        def roto(Q, s=s): x = np.abs(Q[:, 0]); c = np.stack([x, 0 * x + s, 0 * x], 1); la = 1.42 + 0.3 * ruido(c, 7, (3, 1, 1)) + 0.12 * ruido(c, 31, (1, 2, 1)) + 0.3 * np.abs(x - 0.62); ra = cresta(c + 0.02 * ruido(Q, 7)[:, None], (11, 1, 1), (6, 2, 1), 6, 1) - 0.3 - rampa(1.6, 2.1, Q[:, 2] + 0.2 * ruido(c, 10)); return np.max([la - Q[:, 2], ra * 0.2, 0.16 * ruido(Q, 8, (3, 1, 8)) - 0.075], 0)
        rompe(bm, roto); orilla(bm, 4); dobladillo(bm, 0.008); base_ = tela_usada("#ee7d1c", "#b04c14", 4.0 + s, 0.0, barro=0.2, gasta="#ffb060")
        def color(P, N, h, base_=base_): C = base_(P, N, h); q = rampa(2.05, 1.45, P[:, 2] + 0.22 * ruido(P, 6)); C = tinte(C, "#4a2a1c", 0.8 * rampa(0.2, 0.6, q)); return tinte(C, "#120e0d", 0.95 * rampa(0.6, 0.95, q))
        prenda("manta" + n, bm, 850, color, r_auto(["pecho", "vel%s0" % n, "vel%s1" % n, "vel%s2" % n], 0.07), "manta", 1.1, n=0, sem=9 + s, trama=0.7)


def capullos():
    """los compañeros: envueltos en cable, colgando de la panza"""
    for i, (x, y, z, h) in enumerate(CAPULLOS):   # cuelgan de los pies: piernas juntas, caderas, hombros, cabeza y un brazo que se les soltó
        bn = "cap%d" % i; w = lambda u, dx=0.0, dy=0.0: (x + dx, y + dy, z - 0.08 - h * u); f = F(12); f.tubo([w(0.0, 0, 0.03), w(0.05), w(0.28), w(0.46), w(0.58), w(0.72)], [0.018, 0.028, 0.04, 0.055, 0.047, 0.06]); f.tubo([w(0.75, -0.055), w(0.75, 0.055)], 0.034); f.tubo([w(0.78), w(0.86)], 0.024); f.esf(w(0.93, 0, 0.012), (0.036, 0.042, 0.048))
        bm = funde(f, 0.005, 4); Q, N = datos(bm); a = np.arctan2(Q[:, 1] - y, Q[:, 0] - x); ve = np.sin(a + Q[:, 2] * 2 * math.pi / 0.026 + 3 * ruido(Q, 11)); pon(bm, Q + N * (0.0012 * ve + 0.005 * ruido(Q, 18))[:, None]); C = np.tile(rgb("#d6ccb8"), (len(Q), 1)); C = tinte(C, "#6b5848", rampa(0.1, -0.9, ve)); C = tinte(C, "#6a4232", 0.5 * rampa(0.1, 0.4, ruido(Q, 7))); C = tinte(C, "#1b1412", 0.9 * rampa(-0.02, -0.2, Q[:, 2] - z + 0.08 * ruido(Q, 9) + 0.02) * 0 + 0.9 * rampa(0.18, 0.0, z - Q[:, 2] + 0.08 * ruido(Q, 9))); parte("capullo%d" % i, bm, 460, np.clip(C, 0, 1), r_fijo(bn), "manta", 1.0)
        s = 1 if i % 2 else -1; f = F(10); f.tubo([w(0.77, s * 0.07), w(0.95, s * 0.09, 0.02), w(1.12, s * 0.08, 0.03)], [0.02, 0.015, 0.011]); mano(f, w(1.12, s * 0.08, 0.03), (0, 0.1, -1), (s, 0, 0), s, 0.62); pellejo("suelto%d" % i, f, 240, r_fijo(bn), 0.0045, suav=2, quema=lambda Q: rampa(0.05, -0.1, Q[:, 2] - z + h * 1.1))
        P = []
        for q in range(20): u = q / 19; a = u * 4.5 * 2 * math.pi; r = float(np.interp(u, [0, 0.3, 0.55, 0.75, 1], [0.034, 0.05, 0.064, 0.057, 0.072])); P.append(w(0.04 + 0.7 * u, math.cos(a) * r, math.sin(a) * r))
        tubo(P, 0.0065, cable, bn, mat="cable", n=1, lados=3); tubo([(x * 0.7, y * 0.8, z + 0.04), (x, y, z - 0.03), w(0.06)], 0.012, cable, bn, mat="cable", n=2, lados=4)


def luces():
    """las ramas más gruesas del helecho, encendidas apenas: el juego las sube cuando se carga"""
    t = next((p for p in L.PARTES if p.nombre == "torso"), None)
    if not t: return
    t = t.datos.t
    for P, niv in HELE:
        if niv > 1: continue
        Q = []
        for x, z in P:
            h = t.ray_cast(V((x, 1.2, z)), V((0, -1, 0)))
            if h[0] is not None and h[1].y > 0.15: Q.append(t3(h[0] + h[1] * 0.002))
        if len(Q) > 2: tubo(Q, 0.0042 if niv == 0 else 0.003, "#bfe0ff", "pecho", mat="luz", n=1, lados=3, regla=r_auto(["cuerpo", "cintura", "pecho"], 0.05))


TODO = dict(torso=torso, rostro=rostro, cruceta=cruceta, cuernos=cuernos, vientre=vientre, patas=patas, pelo=pelo, mantas=mantas, capullos=capullos, luces=luces)
def arma():
    for n in os.environ.get("PIEZAS", ",".join(TODO)).split(","): TODO[n]()
    c = {}
    for p in L.PARTES: c[p.nombre] = c.get(p.nombre, 0) + sum(len(q.verts) - 2 for q in p.bm.faces)
    print("TRIS", sum(c.values()), c)
    if os.environ.get("MIRA"): mira(os.environ["MIRA"]); sys.stdout.flush(); os._exit(0)


def mira(png):
    """foto rápida de la malla fina con su color por vértice"""
    sc = bpy.context.scene; mat = bpy.data.materials.new("m"); mat.use_nodes = True; nt = mat.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); at = nt.nodes.new("ShaderNodeVertexColor"); at.layer_name = "c"; nt.links.new(at.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.5; G = []
    for p in L.PARTES:
        bm = p.alta or p.bm; me = bpy.data.meshes.new("p"); bm.normal_update(); bm.to_mesh(me); ca = me.color_attributes.new("c", "FLOAT_COLOR", "POINT"); co = p.color
        for v in me.vertices: q = co(v.co, v.normal) if callable(co) else hexc(co); ca.data[v.index].color = (*[float(x) ** 2.2 for x in q[:3]], 1)
        me.materials.append(mat)
        for q in me.polygons: q.use_smooth = True
        G.append(me)
    for nom, en, rot, col in (("k", 3.0, (0.85, 0, 0.6), (1, 0.95, 0.88)), ("f", 1.0, (1.1, 0, -1.0), (0.75, 0.85, 1)), ("c", 2.0, (-1.2, 0, 0.3), (0.7, 0.8, 1))): q = bpy.data.lights.new(nom, "SUN"); q.energy = en; q.color = col; lo = bpy.data.objects.new(nom, q); lo.rotation_euler = rot; sc.collection.objects.link(lo)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; next(n for n in w.node_tree.nodes if n.type == "BACKGROUND").inputs[0].default_value = (0.1, 0.11, 0.14, 1)
    an = float(os.environ.get("ANCHO", "4.4"))
    for k, g in enumerate((math.pi + 0.45, 0.6)):
        for me in G: o = bpy.data.objects.new("o", me); o.location = ((k - 0.5) * an, 0, 0); o.rotation_euler = (0, 0, g); sc.collection.objects.link(o)
    cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = an * 2; co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); co.location = (0, -12, float(os.environ.get("ALTO", "1.45")) + 1.2); co.rotation_euler = (math.pi / 2 - 0.1, 0, 0); sc.camera = co
    sc.render.resolution_x, sc.render.resolution_y = 1700, 800; sc.render.filepath = png; sc.render.engine = "BLENDER_EEVEE"; sc.view_settings.view_transform = "Standard"; bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    print("TEN_HUESOS", {h: [pa, *[round(c, 3) for c in comun.a_juego(p)]] for h, (pa, p) in HU.items()})
    comun.hacer("tendido", arma, tex=2048, huesos=HU, punta=PU, foto=a[0] if a else None, sal=os.environ.get("SAL") or os.path.join(AQUI, "..", "..", "..", "modelos", "trajes", "t_tendido.glb"), extras={"cuelgan": [], "jefe": "tendido"})
