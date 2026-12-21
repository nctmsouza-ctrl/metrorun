# EL DE ARRIBA — torso humano estirado al doble y aplastado, con seis brazos de araña; la espalda es el pedazo de cielo raso viejo en que se quedó pegado. 1,7 m. En el juego cuelga dado vuelta.
import elenco
from vestir import *
HU = {"cuerpo": (None, (0, -0.1, 0.5)), "pe": ("cuerpo", (0, 0.3, 0.5)), "cu": ("pe", (0, 0.55, 0.46)), "ca": ("cu", (0, 0.7, 0.45)), "col": ("cuerpo", (0, -0.55, 0.48))}
PT = [(0.2, 0.42, 0.42, 0.95, 0.62, 1.3), (0.24, 0.05, 0.55, 0.1, 0.95, 0.12), (0.2, -0.36, 0.45, -0.85, 0.66, -1.2)]   # cadera(x,y) codo(x,y) punta(x,y)
PU = {"ca": (0, 0.85, 0.42), "col": (0, -0.85, 0.46)}
for k in range(6):
    s = 1 if k < 3 else -1; q = PT[k % 3]; pa = "pe" if k % 3 == 0 else "cuerpo"
    HU["f%d" % k] = (pa, (s * q[0], q[1], 0.47)); HU["t%d" % k] = ("f%d" % k, (s * q[2], q[3] * 0.82, 0.82)); HU["m%d" % k] = ("t%d" % k, (s * (q[4] * 0.95), q[5] * 0.95, 0.16)); PU["m%d" % k] = (s * q[4], q[5] * 1.05, 0.0)
for k in (0, 3):
    for a, b in (("xd", "m"), ("xe", "xd"), ("xp", "m")): HU["%s%d" % (a, k)] = ("%s%d" % (b, k), HU["m%d" % k][1])
LUG = fila_caras(elenco.TECHO, HU, y=1.2, z=1.3, raiz="cuerpo")
HU.update({"xt0": ("col", (0, -0.78, 0.47)), "xt0b": ("xt0", (0, -1.05, 0.42)), "xt1": ("cuerpo", (0.2, -0.1, 0.5)), "xt2": ("cuerpo", (-0.2, 0.1, 0.5))})
TEX = 2048
PIEL = dict(a="#cbbcae", b="#a08a80", frio="#7d8094", rojo="#8f4a48", mancha="#5a4654", sucio=0.35)   # pálida, como los jefes
alto = lambda x, y: 0.545 - 1.35 * x * x - 0.035 * np.abs(y) - 0.012 * np.cos(y * 7)   # la curva de la espalda


def cuerpo(par, dedos):
    art = {"pelvis": (0, -0.58, 0.47), "spine-3": (0, -0.3, 0.485), "spine-2": (0, -0.04, 0.495), "spine-1": (0, 0.26, 0.5), "neck": (0, 0.52, 0.475), "head": HU["ca"][1]}
    for s, l, k in ((1, "r", par), (-1, "l", par + 3)):
        d = V(PU["m%d" % k]) - V(HU["m%d" % k][1]); art.update({l + "-shoulder": HU["f%d" % k][1], l + "-elbow": HU["t%d" % k][1], l + "-hand": HU["m%d" % k][1], l + "-hand-dir": (s * 0.35 + d.x * 1.5, d.y * 2.5 if par != 1 else 0.05, -0.22), l + "-hand-dorso": (0, 0, 1), l + "-mano": 1.7, l + "-upper-leg": (s * 0.1, -0.68, 0.46), l + "-knee": (s * 0.12, -1.1, 0.45), l + "-ankle": (s * 0.12, -1.5, 0.45)})
    def ancho(P, J): P = P.copy(); P[:, 0] *= 1 + 0.18 * rampa(1.5, 1.2, P[:, 2]) * (np.abs(P[:, 0]) < 0.25); return P
    return postura("m", art, {"l": dedos, "r": dedos}, brazo=1.0, nudo=0.026, deforma=ancho)


def arma():
    R = [cuerpo(0, (0.12, 0.0)), cuerpo(1, (0.2, 0.1)), cuerpo(2, (0.16, 0.05))]; P, J = R[0]; Z = J["zona"]; T = T0; hz = lambda k, l: k if l == "r" else k + 3
    ti = lambda P, Z: np.isin(Z, ["t", "ls", "rs"]); W = [r_zonas(P_i, J_i["zona"], lambda z, k=k: ["cuerpo", "pe", "col", "cu"] if z in ("t", "lu", "ru", "lk", "rk") else ["%s%d" % ({"s": "f", "e": "t", "m": "m", "d": "m"}[z[1]], hz(k, z[0]))], 0.07, funde=10) for k, (P_i, J_i) in enumerate(R)]
    def plano(Q, N):   # panza: costillas larguísimas, esternón y pellejo
        x, y, z = Q.T; ab = rampa(0.2, -0.3, N[:, 2]); o = 0.009 * rampa(-0.32, -0.22, y) * rampa(0.42, 0.34, y) * rampa(0.015, 0.05, np.abs(x)) * rampa(0.27, 0.22, np.abs(x)) * np.sin((y - 0.5 * np.abs(x)) * 2 * math.pi / 0.066) * np.maximum(ab, rampa(0.4, 0.8, np.abs(N[:, 0])))
        return o + 0.004 * (cresta(Q, (30, 9, 30), (2, 1, 1)) - 0.3) + 0.006 * ab * np.exp(-(x / 0.014) ** 2) * (np.abs(y - 0.12) < 0.25) * np.sin(y * 2 * math.pi / 0.05)
    cerca = lambda P, J: np.minimum(*[np.linalg.norm(P - J[l + "-hand"], axis=1) for l in "lr"]); desnudo("torso", P, (ti(P, Z) | np.isin(Z, ["le", "re"])) & (T[:, 2] < 0.67) & (cerca(P, J) > 0.025), 4600, W[0], sem=11, flaco=1.8, post=plano, **PIEL)
    f = F(16); f.esf((0, -0.68, 0.465), (0.15, 0.17, 0.068))   # donde iban las piernas: muñones que se secaron contra el yeso
    for s in (1, -1): f.tubo([(s * 0.09, -0.66, 0.46), (s * 0.12, -0.82, 0.455), (s * 0.115, -0.9, 0.46)], [0.07, 0.05, 0.02]); f.tubo([(s * 0.04, -0.74, 0.45), (s * 0.03, -0.9, 0.44)], [0.04, 0.008])
    bulto_carne("cola", f, 600, r_auto(["cuerpo", "col"], 0.08), sem=5, voxel=0.006, a="#c4b0a2", b="#9a7e74")
    for i, (Pk, Jk) in enumerate(R):
        Zk = Jk["zona"]
        for l in "lr":
            k = hz(i, l); s = 1 if l == "r" else -1; pr = ("f%d" % k, "t%d" % k, "m%d" % k); te = lambda Q, N: 0.0035 * (cresta(Q, (28, 28, 11), (k, 2, 1), 2, 2) - 0.3)
            if i: desnudo("brazo%d" % k, Pk, np.isin(Zk, [l + "s", l + "e"]) & (np.linalg.norm(Pk - Jk[l + "-hand"], axis=1) > 0.025), 900, solo(W[i], pr), sem=12 + k, flaco=1.7, post=te, **PIEL)
            mano_piel("mano%d" % k, l, Pk, Jk, Zk, HU, "m%d" % k, ("xd%d" % k, "xe%d" % k, "xp%d" % k) if i == 0 else None, solo(W[i], pr), 1250 if i == 0 else 950, 20 + k, desde=0.09, **PIEL)
            if i:   # el hombro de más: nació atravesando las costillas
                a, b = V(HU["f%d" % k][1]), V(HU["t%d" % k][1]); f = F(14); f.tubo([V((s * 0.1, a.y, 0.46)), a, a.lerp(b, 0.2), a.lerp(b, 0.42)], [0.085, 0.068, 0.05, 0.028]); random.seed(k)
                for q in range(8): an = q * 0.785; v = V((-s * 0.02, math.cos(an) * 0.1, math.sin(an) * 0.05)); f.tubo([a + v * 0.5, a + v * 1.15 + V((-s * 0.05, 0, 0))], [0.022, 0.006])
                bulto_carne("hombro%d" % k, f, 480, r_auto(["cuerpo", "f%d" % k], 0.05), sem=k, voxel=0.005, a="#c4b0a2", b="#9a7e74", rojo="#8a3f3b")
    f = F(12)
    for k in range(6): x = (k - 2.5) * 0.026; f.tubo([(x * 2.2, 0.44, 0.44), (x * 1.3, 0.56, 0.425), (x, 0.69, 0.425)], [0.014, 0.0095, 0.011])
    f.tubo([(0, 0.4, 0.475), (0, 0.55, 0.46), (0, 0.69, 0.45)], [0.07, 0.044, 0.05]); bulto_carne("cuello", f, 700, r_auto(["pe", "cu", "ca"], 0.035), sem=3, voxel=0.0045, a="#c8b6a8", b="#9c847a", rojo="#8a3f3b")
    techo(); colgajos()
    for i, c in enumerate(LUG): elenco.TECHO[i](i, c); print("cara", i)


def yeso(Q, N):
    """pintura vieja amarillenta, aureolas de humedad, hongos, grietas; el canto roto muestra el yeso blanco y el cartón"""
    x, y, z = Q.T; C = np.tile(rgb("#c6bfac"), (len(Q), 1)); C = tinte(C, "#a59b84", 0.8 * rampa(-0.2, 0.4, ruido(Q, 4)))
    for (a, b, r) in ((0.08, 0.15, 0.2), (-0.12, -0.3, 0.24), (0.1, -0.55, 0.13), (-0.1, 0.4, 0.1)):
        d = np.hypot(x - a, y - b) / r + 0.22 * ruido(Q, 9, (a, 1, 2)) + 0.06 * ruido(Q, 40, (a, 1, 2)); C = tinte(C, "#94713f", 0.45 * rampa(1.0, 0.75, d)); C = tinte(C, "#4f331a", 0.8 * np.clip(1 - np.abs(d - 0.95) / 0.08, 0, 1)); C = tinte(C, "#6b5130", 0.5 * np.clip(1 - np.abs(d - 0.66) / 0.06, 0, 1)); C = tinte(C, "#4d3c28", 0.45 * rampa(0.5, 0.1, d))
    ho = ruido(Q, 7, (2, 9, 1)) + 0.3 * ruido(Q, 60, (1, 1, 2)) + 0.2 * ruido(Q, 140); C = tinte(C, "#1f231c", 0.85 * rampa(0.3, 0.5, ho)); g = np.abs(ruido(Q + 0.02 * ruido(Q, 14)[:, None], (6, 6, 1), (1, 1, 4))); C = tinte(C, "#241e18", 0.9 * rampa(0.02, 0.004, g)); ca = rampa(0.55, 0.3, N[:, 2]); C = tinte(C, "#d9d4c8", 0.9 * ca); return tinte(C, "#6b4a32", 0.5 * ca * rampa(0.1, 0.4, ruido(Q, 30, (3, 3, 3))))


def techo():
    """planchas de yeso cartón quebradas y encimadas, con la pintura descascarada; entremedio asoma el músculo que las sujeta"""
    PL = [(0, 0.37, 0.5, 0.27, 0.05), (-0.14, 0.1, 0.29, 0.31, -0.06), (0.15, 0.08, 0.28, 0.28, 0.07), (0.0, -0.18, 0.52, 0.27, 0.03), (-0.12, -0.43, 0.28, 0.27, 0.1), (0.135, -0.43, 0.26, 0.29, -0.08), (0.01, -0.69, 0.32, 0.25, 0.05)]; random.seed(12)
    for k, (x, y, a, b, g) in enumerate(PL):
        n = 22; pl = []
        for i in range(n): an = i * 2 * math.pi / n; u, v = math.cos(an), math.sin(an); q = min(1.18, 1 / max(abs(u), abs(v))) * random.choice((1.02, 0.98, 0.9, 0.8, 1.0)); pl.append((x + (u * a * math.cos(g) - v * b * math.sin(g)) / 2 * q, y + (u * a * math.sin(g) + v * b * math.cos(g)) / 2 * q))
        bm = bmesh.new(); A = [bm.verts.new((p[0], p[1], -0.009)) for p in pl]; B = [bm.verts.new((p[0], p[1], 0.009)) for p in pl]; bm.faces.new(A[::-1]); bm.faces.new(B)
        for i in range(n): j = (i + 1) % n; bm.faces.new((A[i], A[j], B[j], B[i]))
        f = F(); f.bm = bm; bm = funde(f, 0.0042, 2); Q, N = datos(bm); can = rampa(0.6, 0.3, np.abs(N[:, 2])); arr = N[:, 2] > 0.5; pe = rampa(0.18, 0.22, ruido(Q, 8, (k, 1, 5)) + 0.15 * ruido(Q, 35, (1, k, 1))); gr = np.abs(ruido(Q + 0.02 * ruido(Q, 14)[:, None], (6, 6, 1), (1, 1, 4)))
        d = 0.005 * can * ruido(Q, 45, (k, 1, 1)) + 0.0022 * ruido(Q, 12, (k, 2, 2)) - 0.0018 * pe * arr - 0.006 * rampa(0.022, 0.0, gr) * arr + 0.0004 * ruido(Q, 260); C = yeso(Q, N); C = tinte(C, "#cfc9ba", 0.7 * pe * arr); C = tinte(C, "#57483a", 0.8 * arr * np.clip(1 - np.abs(pe - 0.5) / 0.4, 0, 1)); sa = rampa(0.28, 0.4, ruido(Q, 9, (4, k, 8))) * can; C = tinte(C, "#4a1512", 0.85 * sa); Q = Q + N * d[:, None]; Q[:, 2] += alto(Q[:, 0], Q[:, 1]) + 0.006 * (k % 3) + 0.06 * g * (Q[:, 0] - x); pon(bm, Q); parte("yeso%d" % k, bm, 460, np.clip(C, 0, 1), r_auto(["cuerpo", "pe", "col"], 0.1), "ceniza", 1.4, rayo=0.015)
    f = F(12); random.seed(3)   # carne que trepa por las junturas y muerde los cantos
    for k in range(30):
        s = random.choice((-1, 1)); y = random.uniform(-0.72, 0.48); x0 = random.uniform(0.17, 0.25); x1 = x0 - random.uniform(0.06, 0.14); z = lambda x, y: float(alto(x, y)); f.tubo([(s * (x0 + 0.02), y, z(x0, y) - 0.045), (s * x0, y + 0.01, z(x0, y) + 0.012), (s * (x0 + x1) / 2, y + 0.02, z((x0 + x1) / 2, y) + 0.018), (s * x1, y + random.uniform(-0.03, 0.05), z(x1, y) + 0.012)], [0.02, 0.013, 0.008, 0.003])
    for y in (0.235, -0.04, -0.31, -0.57): f.tubo([(x, y + 0.012 * math.sin(x * 30), float(alto(x, y)) - 0.004) for x in (-0.24, -0.12, 0, 0.12, 0.24)], [0.02, 0.016, 0.014, 0.016, 0.02])
    bulto_carne("raices", f, 1500, r_auto(["cuerpo", "pe", "col"], 0.1), sem=9, voxel=0.005, a="#7f423c", b="#4f2422", rojo="#3a1010")


def colgajos():
    for a, b in (((-0.2, 0.55, 0.5), (-0.14, -0.78, 0.5)), ((0.19, 0.5, 0.5), (0.1, -0.85, 0.48))):   # perfiles galvanizados del cielo falso
        g = F(); p = [tuple(V(a).lerp(V(b), t) + V((0, 0, 0.075 * math.sin(t * math.pi)))) for t in (0, 0.25, 0.5, 0.75, 1)]; g.loft(p, (0.026, 0.004), 0.001); g.loft([(q[0] + 0.012, q[1], q[2] - 0.01) for q in p], (0.003, 0.022), 0.001); pieza(g, fierro, None, "chapa", regla=r_auto(["cuerpo", "pe", "col"], 0.1))
    rc = lambda p: {"col": 1.0} if p.y > -0.8 else {"xt0": 1.0} if p.y > -1.05 else {"xt0b": 1.0}
    tubo([(0, -0.68, 0.5), (0.05, -0.92, 0.46), (-0.03, -1.12, 0.39), (0.02, -1.3, 0.3)], 0.008, "#1a1a1c", "col", mat="goma", n=7, lados=7, regla=rc); pieza(F().torno([(0, 0.03), (0.02, 0.03), (0.034, 0.015), (0.036, -0.03), (0.03, -0.034), (0, -0.034)], c=(0.02, -1.31, 0.28), n=16), lambda p, n: mezcla("#b5ab94", "#5d5140", ss(0, 0.4, nz(p * 40))), "xt0b", "plastico"); pieza(F().torno([(0, 0.0), (0.016, 0.0), (0.018, -0.02), (0.033, -0.05), (0.036, -0.07), (0.028, -0.095), (0, -0.104)], c=(0.02, -1.31, 0.247), n=16), lambda p, n: mezcla("#b3a67c", "#4f4630", ss(-0.1, 0.4, nz(p * 35))), "xt0b", "vidrio")
    for k, (pts, c) in enumerate((([(0.2, 0.2, 0.52), (0.27, 0.05, 0.5), (0.25, -0.12, 0.42), (0.3, -0.2, 0.33)], "#6b1f1a"), ([(0.19, -0.05, 0.53), (0.26, -0.15, 0.47), (0.24, -0.28, 0.38)], "#1f3a5a"), ([(-0.2, 0.3, 0.52), (-0.27, 0.15, 0.49), (-0.25, 0.05, 0.4), (-0.31, 0.0, 0.3)], "#1b1b1d"))): tubo(pts, 0.0055, c, "cuerpo", mat="goma", n=5, lados=6, regla=lambda p, b=("xt1", "xt1", "xt2")[k]: {"cuerpo": 1.0} if p.z > 0.49 else {b: 1.0})
    lana = lambda Q, N, h: tinte(tinte(np.tile(rgb("#b08a6a"), (len(Q), 1)), "#8a5f52", 0.7 * rampa(-0.2, 0.4, ruido(Q, 18))), "#3a2c24", 0.6 * rampa(0.0, 0.4, ruido(Q, 9, (3, 1, 1))))   # aislante que se asoma entre las planchas
    for k, (x, y, r) in enumerate(((0.2, -0.16, 0.05), (-0.22, -0.06, 0.055), (0.17, 0.24, 0.045), (-0.14, -0.6, 0.05))): f = F(12); f.esf((x, y, float(alto(x, y)) - 0.004), (r, r * 1.5, 0.024)); f.esf((x * 1.15, y + r * 0.6, float(alto(x * 1.15, y)) - 0.012), (r * 0.7, r, 0.02)); bulto_tela("lana%d" % k, f, 170, r_auto(["cuerpo", "pe", "col"], 0.1), lana, "lana", voxel=0.005, pliegue=0.012, suav=4, sem=k)
