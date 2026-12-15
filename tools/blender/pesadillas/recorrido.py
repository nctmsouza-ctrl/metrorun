# EL RECORRIDO — la micro que no para: cuerpo bajo de seis patas, lomo de respaldos como escamas, puertas laterales como branquias, dos focos amarillentos
# y un parachoques de dientes. Atrás, entre dos tapas, el corazón-motor. 9 m de largo y 4,5 m de alto. Sin letras ni número.
import elenco
from vestir import *
HU = {"cuerpo": (None, (0, -0.2, 2.2)), "del": ("cuerpo", (0, 1.3, 2.25)), "cu": ("del", (0, 2.7, 2.2)), "ca": ("cu", (0, 3.3, 2.1)), "man": ("ca", (0, 3.3, 1.6)), "tra": ("cuerpo", (0, -1.7, 2.2)), "mot": ("tra", (0, -2.35, 3.05)),
      "taL": ("tra", (-0.2, -2.35, 3.75)), "taR": ("tra", (0.2, -2.35, 3.75)), "co1": ("tra", (0, -3.1, 2.1)), "co2": ("co1", (0, -3.9, 1.75)), "co3": ("co2", (0, -4.7, 1.35))}
PU = {"ca": (0, 4.4, 2.1), "man": (0, 4.3, 1.45), "mot": (0, -2.75, 3.2), "co3": (0, -5.6, 1.1), "taL": (-0.95, -2.35, 3.1), "taR": (0.95, -2.35, 3.1)}
for s, n in ((-1, "L"), (1, "R")):
    HU["pu" + n] = ("del", (s * 1.2, 1.35, 2.2)); PU["pu" + n] = (s * 1.25, 0.4, 2.2); HU["pv" + n] = ("cuerpo", (s * 1.24, -0.45, 2.2)); PU["pv" + n] = (s * 1.25, -1.4, 2.2)
PT = [(1.9, 2.0, 2.75), (-0.05, 2.15, 0.1), (-1.95, 2.0, -2.8)]   # cadera y · codo x · pie y
for k in range(6):
    s = 1 if k < 3 else -1; y, cx, py = PT[k % 3]; pa = ("del", "cuerpo", "tra")[k % 3]
    HU["f%d" % k] = (pa, (s * 0.85, y, 1.95)); HU["t%d" % k] = ("f%d" % k, (s * cx, y * 0.75 + py * 0.25, 2.65)); HU["m%d" % k] = ("t%d" % k, (s * (cx + 0.12), py, 0.42)); PU["m%d" % k] = (s * (cx + 0.16), py + 0.3, 0.0)
KB = 4.2   # los seis brazos: cuántas veces más grandes que los de una persona
for k in range(6): HU["xd%d" % k] = ("m%d" % k, HU["m%d" % k][1]); HU["xe%d" % k] = ("xd%d" % k, HU["m%d" % k][1]); HU["xp%d" % k] = ("m%d" % k, HU["m%d" % k][1])
VE = [(1, 2.05, "del"), (-1, 2.05, "del"), (1, -1.95, "tra"), (-1, -1.95, "tra")]   # ventanas con alguien
for i, (s, y, pa) in enumerate(VE): HU["x_c%d" % i] = (pa, (s * 1.02, y - 0.05, 2.72)); HU["x_m%d" % i] = ("x_c%d" % i, HU["x_c%d" % i][1]); HU["x_b%d" % i] = (pa, (s * 1.1, y + 0.36, 2.62)); HU["x_n%d" % i] = ("x_b%d" % i, HU["x_b%d" % i][1])
TRIS = 0.62; MUGRE = 0.3; TEX = 2048
CB = dict(a="#a08678", b="#886459", rojo="#8a4a40")
_box = box
def box(*a, **k): return _box(*a, **{"seg": 1, **k})   # de este tamaño basta un chaflán
AM = ("#a8873a", "#6f5a2c")   # lata amarilla vieja


def lata(a=AM[0], b=AM[1], sem=0.0):   # pintura descascarada, óxido que chorrea y barro de abajo
    o = V((sem, 2 * sem, 1))
    def f(p, n):
        c = mezcla(a, b, ss(-0.3, 0.4, nz(p * 1.6 + o))); q = nz(V((p.x * 3, p.y * 3, p.z * 0.9)) + o) + 0.3 * nz(p * 9)
        c = mezcla(c, "#5a2f1c", 0.9 * ss(0.12, 0.3, q)); c = mezcla(c, "#2b211c", 0.8 * ss(0.36, 0.5, q)); return mezcla(c, "#2c2721", 0.7 * ss(1.9, 1.1, p.z) * (0.6 + 0.5 * nz(p * 5)))
    return f


def piel(p, n):   # carne gris verdosa y tirante, con moretones y venas gruesas
    c = mezcla("#8d7f74", "#544348", ss(-0.25, 0.4, nz(p * 1.5))); c = mezcla(c, "#3a2a3a", 0.6 * ss(0.05, 0.4, nz(p * 0.9 + V((4, 1, 2))))); v = abs(nz(V((p.x * 5, p.y * 5, p.z * 3)))) + 0.05 * nz(p * 25)
    c = mezcla(c, "#2c1420", 0.7 * ss(0.05, 0.0, v)); c = mezcla(c, "#6f332d", 0.4 * ss(0.25, 0.5, nz(p * 4 + V((1, 8, 2))))); return mezcla(c, "#26211c", 0.75 * ss(1.0, 0.1, p.z))


def vidrio(p, n): return mezcla(mezcla("#151a1c", "#2a3234", ss(-0.2, 0.5, nz(p * 2.2))), "#5b5a50", 0.5 * ss(0.3, 0.55, nz(p * 6)))
def tapiz(a, b, sem):
    o = V((sem * 1.7, sem, 3))
    def f(p, n): c = mezcla(a, b, ss(-0.3, 0.4, nz(p * 3 + o))); c = mezcla(c, "#b59f6c", 0.9 * ss(0.36, 0.42, nz(p * 4.5 + o * 2))); return mezcla(c, "#180c0c", 0.6 * ss(0.12, 0.35, nz(p * 2.4 + o * 3)))
    return f


def arma():
    TOD = ["cuerpo", "del", "tra", "cu", "co1"]
    f = F(26); f.tubo([(0, 2.9, 2.2), (0, 1.9, 2.3), (0, 0.6, 2.4), (0, -0.8, 2.45), (0, -2.0, 2.4), (0, -3.1, 2.1)], [0.72, 0.98, 1.1, 1.14, 1.08, 0.62])
    for k in range(9):   # costillas que empujan la piel, y la panza que cuelga entre ellas
        y = 2.2 - k * 0.56; f.tubo([(0.25, y, 1.25), (0.95, y, 1.6), (1.13, y - 0.05, 2.3), (0.8, y - 0.1, 3.15), (0, y - 0.12, 3.5)], 0.11); f.tubo([(-0.25, y, 1.25), (-0.95, y, 1.6), (-1.13, y - 0.05, 2.3), (-0.8, y - 0.1, 3.15), (0, y - 0.12, 3.5)], 0.11)
    for s in (1, -1):
        for k in range(3): y = PT[k][0]; f.esf((s * 0.78, y, 2.0), (0.42, 0.5, 0.42))
    carnaza("torso", f, 6500, r_auto(TOD, 0.35), 2.6, 2, 0.034, **CB)
    # flancos: planchas de lata con ventanas negras, hundidas en la carne
    for s in (1, -1):
        for k, (y, w) in enumerate(((2.05, 0.95), (-0.0, 0.62), (-1.95, 0.8))):
            rg = r_auto(["del", "cuerpo", "tra"], 0.3); L_ = lata(sem=k + s); R = (0, s * 0.1, 0)
            placa((s * 1.11, y, 1.72), (0.09, w, 0.6), AM[0], "cuerpo", sem=k * 3 + s + 2, rot=R, regla=rg)
            if k == 1: placa((s * 1.1, y, 3.06), (0.09, w, 0.24), AM[0], "cuerpo", sem=k * 3 + s + 2, rot=(0, -s * 0.5, 0), regla=rg)
            if k == 1: box((s * 1.13, y, 2.46), (0.05, w - 0.1, 0.78), vidrio, "cuerpo", bev=0.04, mat="vidrio", rot=(0, -s * 0.12, 0), regla=rg)
            for q in (-1, 1): placa((s * 1.15, y + q * (w / 2 - 0.02), 2.4), (0.1, 0.09, 1.05), AM[0], "cuerpo", sem=k * 3 + s + 2, rot=(0, -s * 0.1, 0), regla=rg)
            for q in range(3): pieza(F(6).esf((s * 1.19, y + (q - 1) * w * 0.3, 1.5), 0.028), fierro, "cuerpo", "chapa", regla=rg)
        # branquias: hueco rojo con pasamanos como costillas y dos hojas de puerta
        for b, pa, y in (("pu" + "LR"[s > 0], "del", 0.88), ("pv" + "LR"[s > 0], "cuerpo", -0.92)):
            g = F(12); g.esf((s * 1.06, y, 2.2), (0.13, 0.44, 0.82)); L.blando("hueco" + b, g, lambda p, n: mezcla("#5a1216", "#120506", ss(-0.2, 0.5, nz(p * 5))), r_fijo(pa), tris=260, voxel=0.04, suav=2, mat="negra")
            for q in range(4): tubo([(s * 1.02, y - 0.33 + q * 0.22, 1.5), (s * 1.2, y - 0.3 + q * 0.2, 2.2), (s * 1.0, y - 0.33 + q * 0.22, 2.95)], 0.022, pasamano, pa, mat="plastico", n=2, lados=5)
            for q in range(2):
                yy = y + 0.23 - q * 0.46; placa((s * 1.25, yy, 2.2), (0.06, 0.44, 1.5), "#8f7436", b, sem=q + 3 * s); box((s * 1.285, yy, 2.36), (0.03, 0.3, 0.95), vidrio, b, bev=0.015, mat="vidrio"); box((s * 1.27, yy - 0.215, 2.2), (0.07, 0.03, 1.46), "#17130f", b, bev=0.01, mat="goma")
            for q in range(6): pieza(F(5).cil((s * 1.25, y - 0.43, 1.6 + q * 0.23), (s * 1.22, y - 0.62, 1.58 + q * 0.23), 0.035, 0.006), hueso, b, "hueso", liso=True)
    # el lomo: respaldos de asiento como escamas, encimados hacia atrás y más altos al medio
    random.seed(21); CO = [("#37505a", "#22323a"), ("#4b3f52", "#2c2532"), ("#3e5044", "#26332b")]
    for k in range(8):
        y = 2.35 - k * 0.56
        if k == 7: continue
        for c in (-1, 0, 1):
            if c == 0 and k >= 6: continue
            if c and k >= 7: continue
            al = (0.95 if c == 0 else 0.7) * (0.78 + 0.22 * math.sin((k + 1) / 8 * math.pi)) * random.uniform(0.92, 1.06); z = (3.46 if c == 0 else 3.08) - 0.05 * abs(k - 3.5); x = c * 0.66; R = Euler((0.62 + random.uniform(-0.08, 0.08), c * 0.55, random.uniform(-0.08, 0.08))); Q = R.to_matrix()
            W = lambda u, v, w: tuple(V((x, y, z)) + Q @ V((u, v, w))); rg = r_auto(["del", "cuerpo", "tra"], 0.3); a, b = CO[(k + c) % 3]
            n0 = len(L.PARTES); g = F(12)
            for qx in (-1, 0, 1):
                for qz in (-1, 0, 1): g.esf((qx * 0.15, 0, qz * al * 0.3), (0.15, 0.085, al * 0.22))
            g.caja((0, -0.02, 0), (0.5, 0.1, al * 0.92)); ta = tela_usada(a, b, k * 3 + c + 1, 0.55, barro=-9 if False else 0.45, gasta="#9c9480", dibujo=lambda Q, N, C, a=a: tinte(tinte(C, "#7a6a44", 0.5 * (np.abs(((Q[:, 0] + Q[:, 2]) * 11) % 1 - 0.5) < 0.1)), "#c9a860", 0.95 * rampa(0.3, 0.36, ruido(Q, 5, (k, c, 2)) + 0.25 * ruido(Q, 25))))
            bulto_tela("asiento", g, 130, r_fijo("cuerpo"), lambda Q, N, h, ta=ta: ta(Q + (0, 0, 3.0), N, h), "cuero", voxel=0.016, post=lambda Q, N: -0.02 * rampa(0.3, 0.36, ruido(Q, 5, (k, c, 2)) + 0.25 * ruido(Q, 25)) - 0.014 * np.exp(-((np.abs(Q[:, 0]) - 0.085) / 0.012) ** 2), pliegue=0.005, suav=4, sem=k * 3 + c); traslada(n0, Matrix.Translation(V(W(0, 0, al * 0.45))) @ Q.to_4x4(), rg)
            tubo([W(-0.24, -0.02, al * 0.85), W(-0.22, -0.05, al * 1.06), W(0.22, -0.05, al * 1.06), W(0.24, -0.02, al * 0.85)], 0.026, pasamano, "cuerpo", mat="plastico", n=2, lados=5, regla=rg)
    # cuello de tendones y cabeza: frente de lata, dos focos hundidos y el parachoques de dientes
    g = F(18); g.tubo([(0, 2.4, 2.25), (0, 3.0, 2.2), (0, 3.5, 2.15)], [0.86, 0.72, 0.74])
    for k in range(9): a = k * 0.698; g.tubo([(math.sin(a) * 0.82, 2.4, 2.25 + math.cos(a) * 0.82), (math.sin(a) * 0.66, 3.0, 2.2 + math.cos(a) * 0.64), (math.sin(a) * 0.74, 3.5, 2.15 + math.cos(a) * 0.66)], 0.07)
    carnaza("cuello", g, 1300, r_auto(["del", "cu", "ca"], 0.22), 2.4, 5, 0.03, **CB)
    h = F(22); h.esf((0, 3.6, 2.3), (0.98, 0.62, 0.72)); h.esf((0, 3.95, 2.0), (1.02, 0.42, 0.42)); h.tubo([(-0.95, 3.7, 2.72), (0, 3.95, 2.86), (0.95, 3.7, 2.72)], 0.2)
    for s in (1, -1): h.tubo([(s * 0.95, 3.3, 2.3), (s * 1.08, 3.75, 2.15), (s * 0.95, 4.05, 1.95)], [0.25, 0.24, 0.2]); h.toro((s * 0.66, 4.2, 2.2), 0.23, 0.085, rot=Euler((R90, 0, 0))); h.tubo([(s * 1.0, 4.0, 2.66), (s * 0.6, 4.28, 2.5), (s * 0.1, 4.3, 2.16)], [0.1, 0.14, 0.1]); h.tubo([(s * 0.1, 4.2, 2.1), (s * 0.35, 4.28, 1.98), (s * 0.95, 4.05, 2.0)], 0.07)
    def cuenca(p):
        for s in (1, -1): d = math.hypot(p.x - s * 0.66, p.z - 2.2); p = p - V((0, 0.22, 0)) * math.exp(-(d / 0.17) ** 4) * (p.y > 3.9)
        return p - V((0, 0.35, 0)) * math.exp(-((p.z - 1.66) / 0.16) ** 4 - (p.x / 0.8) ** 8) * (p.y > 3.9)
    bh = L._evalua(h.bm, [("REMESH", dict(mode="VOXEL", voxel_size=0.028, use_smooth_shade=True)), ("SMOOTH", dict(factor=0.6, iterations=4))])
    for v in bh.verts: v.co = cuenca(v.co)
    h.bm = bh; carnaza("cabeza", h, 3800, r_fijo("ca"), 2.2, 7, 0.022, **CB)
    z = F(16); z.esf((0, 3.75, 1.72), (0.85, 0.5, 0.2)); carnaza("paladar", z, 260, r_fijo("ca"), 2, 9, 0.03, a="#5c1d1e", b="#250a0c", rojo="#7a2320"); z = F(14); z.tubo([(0, 3.3, 1.5), (0.02, 3.8, 1.47), (0.05, 4.15, 1.42), (0.1, 4.42, 1.36)], [0.3, 0.32, 0.26, 0.12]); carnaza("lengua", z, 420, r_fijo("man"), 2, 3, 0.025, a="#8a4340", b="#5a2224", rojo="#a03a34")
    z = F(12); z.tubo([(-0.95, 3.75, 1.84), (-0.55, 4.2, 1.82), (0, 4.28, 1.81), (0.55, 4.2, 1.82), (0.95, 3.75, 1.84)], 0.12); carnaza("encia", z, 420, r_fijo("ca"), 1.6, 4, 0.02, a="#86403e", b="#4a1a1c", rojo="#9c3530")
    for s in (1, -1):
        M = Euler((-R90, 0, 0)); c = (s * 0.66, 4.04, 2.2); pieza(F().torno([(0.0, -0.06), (0.1, -0.03), (0.165, 0.06), (0.2, 0.15), (0.222, 0.15), (0.2, 0.02), (0.1, -0.08), (0, -0.09)], c=c, n=20, rot=M), pasamano, "ca", "cromo", liso=True); pieza(F(14).esf((s * 0.66, 4.12, 2.2), (0.15, 0.07, 0.15)), "#d8b25a", "ca", "luz", liso=True, prio=0.8)
        for k in range(3): obox((s * 0.66 + (k - 1) * 0.11, 4.27, 2.02), (s * 0.66 + (k - 1) * 0.11, 4.27, 2.38), 0.018, 0.018, fierro, "ca", mat="chapa")
        tubo([(s * 0.95, 3.5, 2.75), (s * 1.35, 3.75, 2.85), (s * 1.42, 3.85, 2.6)], 0.028, fierro, "ca", mat="chapa", n=3, lados=6); box((s * 1.42, 3.88, 2.42), (0.22, 0.07, 0.42), "#15171a", "ca", bev=0.03, mat="goma"); box((s * 1.42, 3.84, 2.42), (0.17, 0.02, 0.34), "#6f7677", "ca", bev=0.01, mat="vidrio")   # espejos como antenas
    def trizado(p, n): g = min(abs(nz(V((p.x * 5, p.z * 5, 1.0)))), abs(nz(V((p.x * 9 + 4, p.z * 9, 3.0))))); return mezcla(vidrio(p, n), "#8d9388", 0.8 * ss(0.03, 0.0, g))
    for s in (1, -1):   # parabrisas trizado en dos paños, hundido bajo una visera de lata
        R = (-0.5, 0, -s * 0.3); box((s * 0.44, 3.92, 2.86), (0.84, 0.07, 0.56), trizado, "ca", bev=0.03, mat="vidrio", rot=R)
        placa((s * 0.45, 3.76, 3.16), (0.96, 0.3, 0.09), "#a8873a", "ca", sem=s, rot=R); placa((s * 0.47, 4.05, 2.58), (0.92, 0.12, 0.1), "#a8873a", "ca", sem=s + 3, rot=R); placa((s * 0.9, 3.76, 2.86), (0.11, 0.16, 0.64), "#a8873a", "ca", sem=s + 5, rot=R)
    placa((0, 4.0, 2.86), (0.1, 0.12, 0.62), "#a8873a", "ca", sem=8, rot=(-0.5, 0, 0))
    box((0, 3.6, 3.32), (1.15, 0.2, 0.26), "#0e0f10", "ca", bev=0.05, mat="goma", rot=(-0.3, 0, 0)); tubo([(-0.6, 3.72, 3.3), (0.6, 3.72, 3.3)], 0.02, fierro, "ca", mat="chapa", n=1, lados=5)   # el letrero de recorrido, apagado y vacío
    def barra(z, y, bn, r): P = [(-1.2, y - 0.75, z + 0.03), (-1.1, y - 0.28, z), (-0.6, y - 0.03, z), (0, y, z), (0.6, y - 0.03, z), (1.1, y - 0.28, z), (1.2, y - 0.75, z + 0.03)]; tubo(P, r, lambda p, n: mezcla(pasamano(p, n), "#6a3a22", 0.7 * ss(0.05, 0.35, nz(p * 4))), bn, mat="plastico", n=3, lados=8); return P
    barra(1.86, 4.36, "ca", 0.115); random.seed(4)
    j = F(14); j.tubo([(-0.9, 3.35, 1.6), (-1.0, 3.95, 1.3), (-0.55, 4.22, 1.2), (0, 4.3, 1.17), (0.55, 4.22, 1.2), (1.0, 3.95, 1.3), (0.9, 3.35, 1.6)], [0.2, 0.17, 0.15, 0.15, 0.15, 0.17, 0.2]); j.esf((0, 3.75, 1.3), (0.72, 0.45, 0.12)); carnaza("mandibula", j, 1500, r_fijo("man"), 2.2, 11, 0.024, **CB)
    for k in range(15):   # dientes: fierros torcidos y hueso, arriba y abajo
        x = (k - 7) * 0.145; y = 4.34 - 0.2 * abs(x) ** 2.2; l = random.uniform(0.3, 0.52); pieza(F(6).cil((x, y, 1.82), (x + random.uniform(-0.03, 0.03), y + 0.03, 1.82 - l), 0.072, 0.008), hueso if k % 3 else fierro, "ca", "hueso" if k % 3 else "chapa", liso=True)
        if k % 14: pieza(F(6).cil((x + 0.07, y - 0.02, 1.22), (x + 0.07, y + 0.04, 1.22 + l * 0.8), 0.062, 0.008), hueso if k % 4 else fierro, "man", "hueso" if k % 4 else "chapa", liso=True)
    # el corazón-motor: músculo entre fierros calientes, tapado por dos puertas de motor
    g = F(16); g.esf((0, -2.4, 3.15), (0.42, 0.46, 0.4)); g.esf((0.16, -2.2, 3.34), (0.24, 0.24, 0.22)); g.tubo([(-0.1, -2.2, 3.35), (-0.16, -2.0, 3.6), (-0.02, -1.85, 3.5)], 0.1)
    for k in range(9): a = k * 0.7; g.tubo([(math.sin(a) * 0.38, -2.4 + math.cos(a) * 0.4, 2.9), (math.sin(a + 0.5) * 0.4, -2.4 + math.cos(a + 0.5) * 0.42, 3.2), (math.sin(a + 0.9) * 0.14, -2.3 + math.cos(a + 0.9) * 0.16, 3.5)], [0.05, 0.04, 0.025])
    carnaza("corazon", g, 1300, r_fijo("mot"), 2.0, 13, 0.02, a="#a8321f", b="#4a0c0e", rojo="#d8502a")
    for k in range(4): y = -2.1 - k * 0.2; tubo([(-0.62, y, 2.95), (-0.44, y, 3.25), (-0.3, y, 3.42)], 0.045, fierro, "tra", mat="chapa", n=2, lados=6); tubo([(0.62, y, 2.95), (0.44, y, 3.25), (0.3, y, 3.42)], 0.045, fierro, "tra", mat="chapa", n=2, lados=6)
    cy2(0.2, 0.16, (0, -2.95, 2.95), fierro, "tra", rot=(R90, 0, 0), mat="chapa"); aro(0.2, 0.03, (0, -3.04, 2.95), "#19120f", "tra", rot=(R90, 0, 0), mat="goma")
    for s, n in ((-1, "L"), (1, "R")):
        for k in range(4): placa((s * (0.3 + 0.2 * k), -2.4, 3.8 - 0.09 * k - 0.05 * k * k), (0.22, 1.05, 0.07), "#a8873a", "ta" + n, sem=k + 7, rot=(0, s * (0.35 + 0.16 * k), 0))
        tubo([(s * 0.2, -1.95, 3.86), (s * 0.2, -2.9, 3.84)], 0.035, fierro, "ta" + n, mat="chapa", n=1, lados=6); tubo([(s * 0.72, -2.7, 2.9), (s * 0.8, -2.95, 3.5), (s * 0.82, -3.05, 4.1)], 0.08, fierro, "tra", mat="chapa", n=3, lados=8)   # escapes
    # cola: fuelle de micro articulada que termina en un mazo de pasamanos
    C = [(0, -2.8, 2.15), (0, -3.4, 2.0), (0, -4.0, 1.72), (0, -4.7, 1.38), (0, -5.1, 1.25)]; P = curva(C, 5); n = len(P); rc = r_auto(["tra", "co1", "co2", "co3"], 0.22)
    g = F(16); g.tubo(C, [0.6, 0.48, 0.36, 0.27, 0.2]); carnaza("cola", g, 1000, rc, 2.4, 15, 0.028, **CB)
    for k in range(15):
        i = 1 + k * (n - 3) / 14; a = P[int(i)].lerp(P[min(n - 1, int(i) + 1)], i % 1); d = (P[min(n - 1, int(i) + 1)] - P[int(i)]).normalized(); r = 0.66 - 0.028 * k; pieza(F().toro(a, r, 0.06, hacia(d), (1, 1, 1), n=12, m=4), lambda p, nn: mezcla("#1d1b1a", "#4a4139", 0.6 * ss(0, 0.5, nz(p * 5))), "co1", "goma", liso=True, regla=rc)
    for k in range(7): a = k * 0.898; R_0 = 0.1 if k else 0; tubo([(math.sin(a) * R_0, -4.95, 1.28 + math.cos(a) * R_0), (math.sin(a) * 0.3, -5.35, 1.2 + math.cos(a) * 0.3), (math.sin(a) * (0.16 if k % 2 else 0.42), -5.75, 1.14 + math.cos(a) * (0.2 if k % 2 else 0.36))], 0.038, pasamano if k % 3 else fierro, "co3", mat="plastico", n=2, lados=6)
    brazos(); pasajeros()


def brazos():
    """seis brazos de persona, enormes, que pisan con la palma"""
    cu_ = lambda a: tuple(q / KB for q in a)
    for p in range(3):
        art = {"pelvis": (0, PT[p][0] / KB, -0.05), "spine-3": (0, PT[p][0] / KB, 0.1), "spine-2": (0, PT[p][0] / KB, 0.22), "spine-1": (0, PT[p][0] / KB, 0.38), "neck": (0, PT[p][0] / KB, 0.5), "head": (0, PT[p][0] / KB, 0.6)}; ded = {}
        for s, l, k in ((1, "r", p), (-1, "l", p + 3)):
            art.update({l + "-shoulder": cu_(HU["f%d" % k][1]), l + "-elbow": cu_(HU["t%d" % k][1]), l + "-hand": cu_(HU["m%d" % k][1]), l + "-hand-dir": (s * 0.15, 0.88, -0.42), l + "-hand-dorso": (0, 0.42, 0.9), l + "-upper-leg": (s * 0.1, 0, -0.1), l + "-knee": (s * 0.1, 0, -0.5), l + "-ankle": (s * 0.1, 0, -0.9), l + "-mano": 1.05}); ded[l] = (0.12, 0.05)
        P, J = postura("m", art, ded, brazo=1.15); Z = J["zona"]
        for s, l, k in ((1, "r", p), (-1, "l", p + 3)):
            hs = ["f%d" % k, "t%d" % k, "m%d" % k]; re_ = r_auto(hs, 0.16); n0 = len(L.PARTES); ma = np.linalg.norm(P - J[l + "-hand"], axis=1); ma_l = lambda q, re_=re_: re_(V(q) * KB)
            de = ("xd%d" % k, "xe%d" % k, "xp%d" % k); mano_piel("garra%d" % k, l, P, J, Z, HU, "m%d" % k, de, ma_l, 1750, k * 3 + 2, desde=0.08, zona=np.isin(Z, [l + "s", l + "e"]), **CB)
            for b in de: HU[b] = (HU[b][0], tuple(q * KB for q in HU[b][1]))
            H.update(HU); L.HUESOS.update(H); traslada(n0, Matrix.Scale(KB, 4))
    for k in range(6):   # lo que le atornillaron: hombrera de lata, pasamanos por la canilla y abrazaderas
        s = 1 if k < 3 else -1; a, b, c = P_("f%d" % k), P_("t%d" % k), P_("m%d" % k); d = (b - a).normalized()
        placa(tuple(a.lerp(b, 0.6) + V((0, 0, 0.27))), (0.66, 0.46, 0.08), AM[0], "f%d" % k, rot=(0, -s * math.atan2(d.z, abs(d.x)), 0), sem=k + 20, tris=70)
        for j in (-1, 1): tubo([b + V((s * 0.2, j * 0.13, 0.1)), b.lerp(c, 0.5) + V((s * 0.24, j * 0.12, 0)), c + V((s * 0.17, j * 0.1, 0.12))], 0.03, pasamano, "t%d" % k, mat="plastico", n=2, lados=7)
        for u in (0.22, 0.72): p = b.lerp(c, u); aro(0.25 - 0.06 * u, 0.03, tuple(p), fierro, "t%d" % k, rot=tuple(hacia(c - b)), mat="chapa", n=16, m=5)


def pasajeros():
    """los que todavía quieren bajarse: asoman por las ventanas rotas con una mano afuera"""
    GE = [elenco.OFICINA[1], elenco.TECHO[0], elenco.CARAS[3], elenco.TECHO[1]]
    for i, (s, y, pa) in enumerate(VE):
        g = F(14); g.esf((s * 0.95, y, 2.72), (0.14, 0.42, 0.36)); carnaza("nicho%d" % i, g, 240, r_fijo(pa), 2, i + 30, 0.035, a="#4a1718", b="#180708", rojo="#651f1c")
        n0 = len(L.PARTES); GE[i](i, (0, 0, 0)); M = Matrix.Translation(V(HU["x_c%d" % i][1])) @ Euler((0.0, 0, -s * R90 + s * 0.25)).to_matrix().to_4x4() @ Matrix.Scale(2.15, 4); HU["x_m%d" % i] = ("x_c%d" % i, tuple(M @ V((0, 0.02, 0.01)))); H.update(HU); L.HUESOS.update(H); traslada(n0, M)
        c = V(HU["x_c%d" % i][1]); garganta("cogote%d" % i, [tuple(c + V((-s * 0.3, 0, -0.32))), tuple(c + V((-s * 0.12, 0, -0.16))), tuple(c + V((s * 0.0, 0, 0.0)))], [0.2, 0.14, 0.14], r_auto([pa, "x_c%d" % i], 0.08), i + 3, 260, voxel=0.014, **CB)
        # la mano: antebrazo que sale por el marco y cuelga tanteando la lata
        l = "r"; P, J = postura("f" if i in (0, 3) else "m", {"r-elbow": (0.3, 0.0, 1.2), "r-hand": (0.3, 0.2, 1.14), "r-hand-dir": (0.05, 0.75, -0.66), "r-hand-dorso": (0, 0.66, 0.75)}, {"r": (0.35 + 0.1 * i, 0.25)}); Z = J["zona"]; M = Matrix.Translation(V(HU["x_b%d" % i][1])) @ Euler((0, 0, -s * R90)).to_matrix().to_4x4() @ Matrix.Scale(2.1, 4) @ Matrix.Translation(V((-0.3, 0.0, -1.2)))
        HU["x_n%d" % i] = ("x_b%d" % i, tuple(M @ V(J["r-hand"]))); H.update(HU); L.HUESOS.update(H); n0 = len(L.PARTES); mano_piel("sale%d" % i, l, P, J, Z, HU, "x_n%d" % i, None, r_fijo("x_b%d" % i), 900, i + 40, zona=(Z == "re"), **CB); traslada(n0, M)
