# EL BALÓN — cuerpo hinchado y tirante como manguera vieja, con tres balones de gas en la espalda y una válvula que silba en el pecho. 2 m de ancho.
from comun import *
HU = {"hips": (None, (0, 0, 0.72)), "pan": ("hips", (0, 0.04, 1.0)), "pe": ("pan", (0, 0, 1.5)), "cu": ("pe", (0, 0.2, 1.86)), "ca": ("cu", (0, 0.3, 1.92)), "val": ("pe", (0, 0.7, 1.42)), "bal": ("pe", (0, -0.5, 1.3))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("pe", (s * 0.6, 0.05, 1.62)); HU["el" + n] = ("sh" + n, (s * 0.98, 0.2, 1.3)); HU["wr" + n] = ("el" + n, (s * 0.95, 0.55, 1.1))
    HU["th" + n] = ("hips", (s * 0.27, 0, 0.7)); HU["kn" + n] = ("th" + n, (s * 0.31, 0.07, 0.4)); HU["an" + n] = ("kn" + n, (s * 0.32, 0, 0.1))
PU = {"ca": (0, 0.42, 2.0), "val": (0, 0.85, 1.42), "bal": (0, -0.6, 1.7), "wrL": (-0.93, 0.7, 1.05), "wrR": (0.93, 0.7, 1.05), "anL": (-0.32, 0.18, 0.02), "anR": (0.32, 0.18, 0.02)}
TRIS = 0.8


def piel(p, n):   # manguera vieja: naranja quemado, reseca, con grietas negras que la recorren
    c = mezcla("#a3623c", "#6e3a2a", ss(-0.3, 0.4, nz(p * 2.6))); c = mezcla(c, "#b99a86", 0.6 * ss(0.05, 0.45, nz(p * 1.7 + V((4, 2, 0))))); g = abs(nz(V((p.x * 9, p.y * 9, p.z * 5)))) + 0.05 * nz(p * 45)
    c = mezcla(c, "#1d0d0c", 0.85 * ss(0.05, 0.0, g)); v = abs(nz(p * 5 + V((7, 1, 3)))); return mezcla(c, "#4a2340", 0.6 * ss(0.05, 0.0, v))


def arma():
    f = F(24); f.esf((0, 0.08, 1.12), (0.66, 0.62, 0.56)); f.esf((0, 0.04, 1.5), (0.58, 0.5, 0.4)); f.esf((0, 0.0, 0.78), (0.42, 0.38, 0.24))
    for s in (1, -1): n = "LR"[s > 0]; f.tubo([(s * 0.4, 0.02, 1.64), P_("sh" + n) + V((s * 0.06, 0.02, 0))], [0.26, 0.2]); f.esf((s * 0.34, 0.32, 1.5), (0.22, 0.18, 0.17))
    def ciñe(p):   # zunchos que aprietan: la carne se hunde bajo cada uno
        r = V((p.x, p.y, 0)); k = sum(math.exp(-((p.z - z - 0.05 * p.y) / 0.028) ** 2) for z in (0.95, 1.3)); bul = 0.02 * math.sin(p.z * 40 + 3 * nz(p * 3)) * 0.35
        return p - r.normalized() * (0.05 * k - bul) if r.length > 0.2 else p
    L.blando("cuerpo", f, piel, r_auto(["hips", "pan", "pe", "shL", "shR"], 0.13), tris=2700, voxel=0.016, suav=5, post=ciñe, mat="carne")
    for z, b, rx, ry in ((0.95, "pan", 0.625, 0.585), (1.3, "pan", 0.64, 0.6)): pieza(F().torno([(1.0, -0.022), (1.02, -0.02), (1.02, 0.02), (1.0, 0.022)], c=(0, 0.075, z), n=36, esc=(rx, ry), rot=Euler((-0.05, 0, 0))), fierro, b, "chapa"); box((0.25, 0.075 + ry * 0.93, z + 0.03), (0.1, 0.05, 0.06), fierro, b, bev=0.01, mat="chapa", rot=(0, 0, -0.35))
    # camiseta reventada y pantalón corto de faena
    T = tela("#7d7a6c", "#4c4a42", sem=2); jirones("cam", [(-0.5, 0.34, 1.62), (-0.28, 0.5, 1.62), (0, 0.56, 1.66), (0.28, 0.5, 1.62), (0.5, 0.34, 1.62)], 0.3, T, "pe", ancho=0.11, n=8, sem=5, afuera=0.05)
    g = F(16); g.esf((0, 0.0, 0.7), (0.43, 0.39, 0.2))
    for s in (1, -1): n = "LR"[s > 0]; t, k, a = P_("th" + n), P_("kn" + n), P_("an" + n); g.tubo([t, k + V((0, 0, 0.03))], [0.25, 0.19])
    L.blando("pantalon", g, tela("#3b4453", "#20262f", sem=4), r_auto(["hips", "thL", "thR", "knL", "knR"], 0.07), tris=900, voxel=0.013, suav=3, pliegue=L.pliegues(0.014, 13, 5), mat="lona")
    for s in (1, -1):
        n = "LR"[s > 0]; k, a = P_("kn" + n), P_("an" + n); q = F(14); q.tubo([k + V((0, 0, 0.04)), k.lerp(a, 0.5), a + V((0, 0, 0.0))], [0.15, 0.14, 0.11]); L.blando("pantorrilla" + n, q, piel, r_auto(["kn" + n, "an" + n], 0.05), tris=240, voxel=0.011, suav=3, mat="carne"); zapato("an" + n, a, col="#3a2c1c", esc=1.75)
        b = F(14); S_, E_, W_ = P_("sh" + n), P_("el" + n), P_("wr" + n); b.tubo([S_ + V((s * 0.03, 0, 0)), S_.lerp(E_, 0.5), E_, E_.lerp(W_, 0.5), W_], [0.19, 0.17, 0.125, 0.12, 0.075]); mano(b, W_, (-s * 0.15, 1, -0.2), (s * 0.2, 0.2, 1), -s, 1.9, 0.85, 0.35)
        L.blando("brazo" + n, b, piel, r_auto(["sh" + n, "el" + n, "wr" + n], 0.06), tris=1000, voxel=0.011, suav=3, mat="carne", prio=1.1); aro(0.14, 0.02, tuple(S_.lerp(E_, 0.72)), fierro, "sh" + n, rot=tuple(hacia(E_ - S_)), mat="chapa")
    # cuello tragado por el cuerpo y cabeza chica
    c = F(14); c.esf((0, 0.2, 1.8), (0.24, 0.22, 0.12)); c.tubo([(0, 0.16, 1.8), (0, 0.28, 1.92)], [0.14, 0.085])
    for k in range(3): c.toro((0, 0.2 + k * 0.025, 1.84 + k * 0.035), 0.14 - k * 0.025, 0.03, rot=Euler((-0.6, 0, 0)))
    L.blando("cuello", c, piel, r_auto(["pe", "cu", "ca"], 0.05), tris=420, voxel=0.01, suav=3, mat="carne")
    cabeza("cara", "ca", (0, 0.37, 2.0), (-0.1, 0, 0), 1.16, carne("#b08a72", "#6e3f34", sem=4), None, boca=0.8, tris=1200)
    # tres balones de 15 kg amarrados a la espalda
    def gas(a, b): return lambda p, n: mezcla(mezcla(a, b, ss(-0.2, 0.4, nz(p * 6))), "#6b3a20", 0.8 * ss(0.22, 0.5, nz(p * 8 + V((5, 5, 0)))))
    for k, (x, y, z, rx, a, b) in enumerate(((-0.34, -0.62, 1.3, 0.1, "#8f9296", "#5f6266"), (0.0, -0.74, 1.42, 0.06, "#a08434", "#6c5620"), (0.34, -0.62, 1.27, -0.1, "#6f8a86", "#46605c"))):
        R = Euler((-0.12, rx, 0)); Q = lambda u, v, w: tuple(V((x, y, z)) + R.to_matrix() @ V((u, v, w)))
        pieza(F().torno([(0, -0.36), (0.1, -0.355), (0.15, -0.31), (0.158, -0.2), (0.158, -0.01), (0.16, 0.0), (0.158, 0.01), (0.158, 0.2), (0.145, 0.29), (0.09, 0.345), (0.04, 0.36), (0.035, 0.4), (0, 0.4)], c=(x, y, z), n=16, rot=R), gas(a, b), "bal", "pintura", prio=1.1)
        pieza(F().torno([(0.1, 0.33), (0.108, 0.34), (0.108, 0.46), (0.1, 0.465), (0.094, 0.46), (0.094, 0.34)], c=(x, y, z), n=14, rot=R), gas(a, b), "bal", "pintura"); pieza(F().torno([(0.12, -0.4), (0.13, -0.4), (0.13, -0.32), (0.12, -0.32)], c=(x, y, z), n=14, rot=R), fierro, "bal", "chapa"); cy2(0.02, 0.07, Q(0, 0, 0.42), "#9a7a3a", "bal", rot=tuple(R), mat="cromo")
        tubo([Q(0, 0.0, 0.43), Q(0, 0.12, 0.5), (x * 0.8, -0.3, 1.86 - 0.06 * k), (x * 0.5, -0.12 + 0.03 * k, 1.84)], 0.017, "#8a4a26", "bal", mat="goma", n=3, lados=6, regla=r_auto(["bal", "pe"], 0.1))
    for z in (1.1, 1.48): tubo([(-0.56, -0.4, z), (-0.5, -0.74, z), (0, -0.92, z + 0.1), (0.5, -0.74, z), (0.56, -0.4, z)], 0.018, "#4a4640", "bal", mat="soga", n=4, lados=6)
    # la válvula del pecho: placa, caño, llave y el agujero por donde silba
    cy2(0.13, 0.05, (0, 0.56, 1.42), fierro, "val", rot=(R90, 0, 0), mat="chapa"); cy2(0.05, 0.2, (0, 0.66, 1.42), "#8d7338", "val", rot=(R90, 0, 0), mat="cromo"); cy2(0.075, 0.05, (0, 0.74, 1.42), "#a3863f", "val", rot=(R90, 0, 0), mat="cromo"); aro(0.1, 0.016, (0, 0.79, 1.42), "#8c2a20", "val", rot=(R90, 0, 0), mat="pintura", n=16)
    for k in range(3): obox((0, 0.79, 1.42), (math.sin(k * 2.094) * 0.1, 0.79, 1.42 + math.cos(k * 2.094) * 0.1), 0.02, 0.014, "#8c2a20", "val", mat="pintura")
    rv([(math.sin(k * 1.047) * 0.1, 0.588, 1.42 + math.cos(k * 1.047) * 0.1) for k in range(6)], "val", 0.013)
    for s in (1, -1): tubo([(s * 0.05, 0.66, 1.42), (s * 0.3, 0.66, 1.5), (s * 0.55, 0.3, 1.76), (s * 0.4, -0.15, 1.86), (s * 0.25, -0.45, 1.8)], 0.022, "#8a4a26", "pe", mat="goma", n=4, lados=6, regla=r_auto(["pe", "bal", "val"], 0.08))
