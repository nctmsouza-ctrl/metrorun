# EL DE ARRIBA — cuerpo plano y largo con patas de araña; la espalda es un pedazo de cielo raso viejo con manchas de humedad. 1,7 m. En el juego cuelga dado vuelta.
from comun import *
HU = {"cuerpo": (None, (0, -0.1, 0.5)), "pe": ("cuerpo", (0, 0.3, 0.5)), "cu": ("pe", (0, 0.55, 0.46)), "ca": ("cu", (0, 0.68, 0.43)), "col": ("cuerpo", (0, -0.55, 0.48))}
PT = [(0.2, 0.42, 0.42, 0.95, 0.62, 1.3), (0.24, 0.05, 0.55, 0.1, 0.95, 0.12), (0.2, -0.36, 0.45, -0.85, 0.66, -1.2)]   # cadera(x,y) codo(x,y) punta(x,y)
PU = {"ca": (0, 0.85, 0.42), "col": (0, -0.85, 0.46)}
for k in range(6):
    s = 1 if k < 3 else -1; q = PT[k % 3]; pa = "pe" if k % 3 == 0 else "cuerpo"
    HU["f%d" % k] = (pa, (s * q[0], q[1], 0.47)); HU["t%d" % k] = ("f%d" % k, (s * q[2], q[3] * 0.82, 0.82)); HU["m%d" % k] = ("t%d" % k, (s * (q[4] * 0.95), q[5] * 0.95, 0.16)); PU["m%d" % k] = (s * q[4], q[5] * 1.05, 0.0)
TRIS = 0.9


def arma():
    pel = carne("#a59a90", "#6b5c5c", sem=11)
    def yeso(p, n):   # cielo raso: pintura blanca amarillenta, aureolas de humedad, hongos y junta de planchas
        c = mezcla("#c3bca9", "#a59b84", ss(-0.2, 0.4, nz(p * 4)))
        for (x, y, r) in ((0.08, 0.15, 0.2), (-0.12, -0.3, 0.24), (0.1, -0.55, 0.13)):
            d = math.hypot(p.x - x, p.y - y) / r + 0.22 * nz(V((p.x * 9, p.y * 9, x))); c = mezcla(c, "#8a6a3c", 0.45 * ss(1.0, 0.75, d)); c = mezcla(c, "#54381c", 0.7 * max(0, 1 - abs(d - 0.95) / 0.1)); c = mezcla(c, "#5d4a30", 0.4 * ss(0.5, 0.1, d))
        c = mezcla(c, "#23261f", 0.8 * ss(0.3, 0.5, nz(p * 7 + V((2, 9, 1))) + 0.2 * nz(p * 50))); g = abs(nz(V((p.x * 6, p.y * 6, 4.0)))); return mezcla(c, "#2a241d", 0.85 * ss(0.022, 0.0, g))
    f = F(20); f.esf((0, 0.1, 0.48), (0.27, 0.42, 0.085)); f.esf((0, -0.35, 0.48), (0.23, 0.36, 0.08)); f.tubo([(-0.23, 0.4, 0.48), (0, 0.42, 0.49), (0.23, 0.4, 0.48)], 0.065)
    for s in (1, -1):
        for k in range(8): y = 0.36 - k * 0.11; f.tubo([(s * 0.03, y + 0.02, 0.42), (s * 0.18, y, 0.425), (s * 0.25, y - 0.02, 0.47)], 0.017)
    L.blando("cuerpo", f, pel, r_auto(["cuerpo", "pe", "col"], 0.08), tris=1500, voxel=0.0085, suav=3, mat="carne")
    # la espalda: placas de yeso quebradas, encimadas, con los cantos rotos
    random.seed(12)
    PL = [(0, 0.36, 0.46, 0.26, 0.05), (-0.13, 0.1, 0.27, 0.3, -0.06), (0.14, 0.08, 0.26, 0.27, 0.07), (0.0, -0.17, 0.5, 0.25, 0.03), (-0.11, -0.42, 0.26, 0.26, 0.1), (0.13, -0.42, 0.24, 0.28, -0.08), (0.01, -0.68, 0.3, 0.24, 0.05)]
    for k, (x, y, a, b, g) in enumerate(PL):
        m = F(); n = 11; cx = [(math.cos(i * 2 * math.pi / n), math.sin(i * 2 * math.pi / n)) for i in range(n)]; z = 0.552 - 0.16 * (abs(x) / 0.3) ** 2 - 0.02 * abs(y) + 0.004 * k; bm = m.bm; A, B = [], []
        for (u, v) in cx: q = 1 / max(abs(u), abs(v)) ** 0.75 * random.uniform(0.86, 1.06); A.append((x + u * a / 2 * q, y + v * b / 2 * q))
        for (u, v) in A: B.append((bm.verts.new((u, v, z - 0.14 * abs(u - x) * (1 if x * u > 0 else 0) - 0.02)), bm.verts.new((u, v, z - 0.14 * abs(u - x) * (1 if x * u > 0 else 0)))))
        bm.faces.new([q[1] for q in B]); bm.faces.new([q[0] for q in B][::-1])
        for i in range(n): j = (i + 1) % n; bm.faces.new((B[i][0], B[j][0], B[j][1], B[i][1]))
        L.duro("yeso%d" % k, m, yeso, r_auto(["cuerpo", "pe", "col"], 0.1), mat="hormigon" if "hormigon" in L.MATS else "ceniza", prio=1.3)
    for a, b in (((-0.2, 0.55, 0.5), (-0.14, -0.75, 0.5)), ((0.19, 0.5, 0.5), (0.1, -0.82, 0.48))): tubo([a, tuple(V(a).lerp(V(b), 0.5) + V((0, 0, 0.065))), b], 0.008, fierro, "cuerpo", mat="chapa", n=3, lados=5, regla=r_auto(["cuerpo", "pe", "col"], 0.1))   # perfiles del cielo falso
    tubo([(0, -0.7, 0.5), (0.05, -0.95, 0.46), (-0.04, -1.15, 0.38), (0.02, -1.3, 0.3)], 0.009, "#1a1a1c", "col", mat="goma", n=4, lados=5); cy2(0.035, 0.05, (0.02, -1.31, 0.28), "#8a8270", "col", mat="plastico"); sph((0.02, -1.32, 0.24), (0.032, 0.032, 0.042), "#6a6252", "col", mat="vidrio", seg=10)   # el soquete con su ampolleta
    g = F(12); g.tubo([(0, 0.42, 0.47), (0, 0.56, 0.45), (0, 0.7, 0.43)], [0.075, 0.048, 0.05])
    for k in range(4): g.tubo([((k - 1.5) * 0.04, 0.45, 0.43), ((k - 1.5) * 0.026, 0.68, 0.4)], 0.011)
    L.blando("cuello", g, pel, r_auto(["pe", "cu", "ca"], 0.03), tris=320, voxel=0.0065, suav=2, mat="carne")
    cabeza("cara", "ca", (0, 0.8, 0.43), (0.1, 0, 0), 1.12, carne("#b0a59a", "#6b5a5a", sem=12), "#2b2723", boca=1.0, tris=1350, largo=1.15, ojo="#c8b890")
    for k in range(6):
        s = 1 if k < 3 else -1; a, b, c = P_("f%d" % k), P_("t%d" % k), P_("m%d" % k); d = V(PU["m%d" % k]) - c; q = F(12); q.tubo([a + V((-s * 0.06, 0, 0)), a.lerp(b, 0.4) + V((0, 0, 0.02)), b, b.lerp(c, 0.4), c], [0.062, 0.046, 0.04, 0.036, 0.022]); q.esf(tuple(b), 0.044)
        mano(q, c, d, V((0, 0, 1)) + V((d.x, d.y, 0)) * 3, s, 1.15, 1.5, -0.12, garra=True); L.blando("pata%d" % k, q, pel, r_auto(["f%d" % k, "t%d" % k, "m%d" % k], 0.03), tris=620, voxel=0.0065, suav=2, mat="carne")
        if k % 3 != 1: tubo([a.lerp(b, 0.3) + V((0, 0, 0.05)), a.lerp(b, 0.75) + V((0, 0, 0.05))], 0.014, yeso, "f%d" % k, mat="ceniza", n=1, lados=5)
