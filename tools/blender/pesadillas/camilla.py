# LA CAMILLA — tres pacientes fundidos en una sola camilla, acostados uno encima de otro. Al centro, erguido, el que perdió las piernas: de los muñones vendados
# (diabetes: el sensor en el brazo, las lapiceras de insulina metidas en la venda) le salen seis patas de fierro, calzadas con cariño, y sonríe. La silla de
# ruedas que ya no necesita cuelga rota atrás. Atrás, el viejo que quiere acostarse. Adelante, el que se tapa la cara con la sábana. 5 m de largo, 3 m con el portasueros.
import elenco
from vestir import *
from caras import usa_cabeza
from piezas import _lim
HU = {"cuerpo": (None, (0, 0, 1.5)), "peF": ("cuerpo", (0, 0.0, 1.72)), "pcF": ("peF", (0, 0.04, 2.1)), "caF": ("pcF", (0, 0.1, 2.58)),
      "peV": ("cuerpo", (0, -0.75, 1.75)), "caV": ("peV", (0, -1.75, 1.9)), "peM": ("cuerpo", (0, 0.75, 1.75)), "caM": ("peM", (0, 1.75, 1.95)),
      "por": ("cuerpo", (0.5, -1.35, 1.6)), "bo0": ("por", (0.28, -1.35, 3.0)), "bo1": ("por", (0.72, -1.35, 3.0))}
PU = {"caF": (0, 0.2, 2.85), "caV": (0, -2.15, 2.0), "caM": (0, 2.2, 2.05), "bo0": (0.28, -1.35, 2.55), "bo1": (0.72, -1.35, 2.55)}
PT = [(0.16, 1.2), (0.0, -0.05), (-0.16, -1.3)]   # nace del muñón (y) · pisa (y)
for s, n in ((1, "R"), (-1, "L")):
    HU["mu" + n] = ("cuerpo", (s * 0.2, 0.02, 1.68)); PU["mu" + n] = (s * 0.78, 0.0, 1.62)
    HU["sh" + n] = ("pcF", (s * 0.24, 0.04, 2.3)); HU["el" + n] = ("sh" + n, (s * 0.52, 0.05, 2.06)); HU["wr" + n] = ("el" + n, (s * 0.66, 0.3, 2.0)); PU["wr" + n] = (s * 0.72, 0.5, 2.0)
    HU["sv" + n] = ("peV", (s * 0.22, -1.42, 1.8)); HU["ev" + n] = ("sv" + n, (s * 0.46, -1.2, 1.86)); HU["wv" + n] = ("ev" + n, (s * 0.52, -1.5, 1.6)); PU["wv" + n] = (s * 0.52, -1.66, 1.52)
for k in range(6):
    s = 1 if k < 3 else -1; y, py = PT[k % 3]
    HU["f%d" % k] = ("mu" + ("R" if s > 0 else "L"), (s * 0.76, y, 1.62)); HU["t%d" % k] = ("f%d" % k, (s * 1.18, y + (py - y) * 0.6, 1.98)); HU["m%d" % k] = ("t%d" % k, (s * 1.28, py, 0.16)); PU["m%d" % k] = (s * 1.3, py, 0.0)
for i, (x, y) in enumerate(((0.5, 2.1), (-0.5, 2.1), (0.56, 1.0), (-0.56, 1.0))):
    HU["sa%d" % i] = ("cuerpo", (x, y, 1.45)); HU["sb%d" % i] = ("sa%d" % i, (x * 1.25, y + 0.12, 0.98)); HU["sc%d" % i] = ("sb%d" % i, (x * 1.2, y + 0.32, 0.6)); PU["sc%d" % i] = (x * 1.1, y + 0.75, 0.52)
for i, c in enumerate(("caF", "caV", "caM")): HU["x_c%d" % i] = (c, HU[c][1]); HU["x_m%d" % i] = ("x_c%d" % i, HU[c][1])
for n in "RL":
    for a, b in (("wr", "xd"), ("wv", "xf")): HU[b + n] = (a + n, HU[a + n][1]); HU[{"xd": "xe", "xf": "xg"}[b] + n] = (b + n, HU[a + n][1]); HU[{"xd": "xp", "xf": "xh"}[b] + n] = (a + n, HU[a + n][1])
HU.update({"xt0": ("cuerpo", (0.55, -1.2, 1.75)), "xt1": ("cuerpo", (-0.55, -1.2, 1.75)), "xt2": ("cuerpo", (0.55, 1.1, 1.75)), "xt3": ("cuerpo", (-0.55, 1.1, 1.75))})
TRIS = 0.7; MUGRE = 0.25; TEX = 2048
PF, PV, PM = dict(a="#bd9a86", b="#946a5a", rojo="#9d463b"), dict(a="#b5a79b", b="#87736d", frio="#6a6a76", rojo="#8a4f4b"), dict(a="#b9a69e", b="#8a7076", frio="#636078", rojo="#8c4046")
_box = box
def box(*a, **k): return _box(*a, **{"seg": 1, **k})


def blanco(p, n, sem=0.0):   # sábana de hospital: amarillenta, con aureolas y sangre vieja
    o = V((sem, 1, sem * 2)); c = mezcla("#c9c4b4", "#8f897a", ss(-0.3, 0.45, nz(p * 3 + o))); c = mezcla(c, "#8a7440", 0.5 * ss(0.2, 0.4, nz(p * 2.2 + o * 3))); q = nz(p * 2.7 + V((5, 2, 1)) + o) + 0.2 * nz(p * 14)
    return mezcla(mezcla(c, "#5a1c18", 0.8 * ss(0.22, 0.34, q)), "#1c0809", 0.85 * ss(0.36, 0.5, q))
def venda(p, n): a = abs(math.sin((p.x * 34 + nz(p * 6) * 1.5) + p.z * 6)); return mezcla(blanco(p, n, 3.0), "#4a4034", 0.55 * ss(0.3, 0.05, a))
def esmalte(p, n): c = mezcla("#b5bbb6", "#7f8884", ss(-0.2, 0.4, nz(p * 5))); return mezcla(c, "#5c3620", 0.9 * ss(0.15, 0.35, nz(p * 7 + V((2, 1, 4)))))
def suero(p, n): return mezcla("#b9c4a6", "#7d8a5e", ss(-0.3, 0.4, nz(p * 9)))


def arma():
    # el catre: barandas de esmalte saltado, respaldo, colchón vencido y una rueda chica colgando que ya no sirve
    for s in (1, -1):
        tubo([(s * 0.5, -2.35, 1.5), (s * 0.52, 0, 1.46), (s * 0.5, 2.35, 1.5)], 0.035, esmalte, "cuerpo", mat="pintura", n=4, lados=8)
        for a, b in ((-2.1, -0.55), (0.6, 2.1)):
            tubo([(s * 0.53, a, 1.5), (s * 0.56, a, 1.82), (s * 0.56, b, 1.82), (s * 0.53, b, 1.5)], 0.022, tubo_metro, "cuerpo", mat="plastico", n=3, lados=6)
            for k in range(4): y = a + (b - a) * (k + 1) / 5; tubo([(s * 0.535, y, 1.5), (s * 0.56, y, 1.82)], 0.013, tubo_metro, "cuerpo", mat="plastico", n=1, lados=5)
    for y in (-2.35, -1.2, 0.0, 1.2, 2.35): tubo([(-0.5, y, 1.48), (0.5, y, 1.48)], 0.028, fierro, "cuerpo", mat="chapa", n=1, lados=6)
    for s, y in ((1, 2.35), (-1, 2.35), (1, -2.35), (-1, -2.35)):
        tubo([(s * 0.5, y, 1.5), (s * 0.5, y, 1.08)], 0.026, fierro, "cuerpo", mat="chapa", n=1, lados=6); aro(0.085, 0.028, (s * 0.5, y + 0.04, 0.98), "#1b1a19", "cuerpo", rot=(0, R90, 0.4 * s), mat="goma", n=10, m=4); cy2(0.05, 0.03, (s * 0.5, y + 0.04, 0.98), esmalte, "cuerpo", rot=(0, R90, 0.4 * s), mat="pintura")
    g = F(16)
    for k in range(9): y = -2.2 + k * 0.55; g.esf((0, y, 1.58 + 0.02 * (k % 2)), (0.49, 0.36, 0.1))
    col_ = lambda Q, N, h: tinte(tinte(tinte(np.tile(rgb("#566763"), (len(Q), 1)), "#2c3634", 0.8 * rampa(-0.2, 0.4, ruido(Q, 4))), "#1c0c0c", 0.85 * rampa(0.1, 0.35, ruido(Q, 2.6, (1, 4, 2)) + 0.1 * ruido(Q, 20))), "#8b948c", 0.3 * np.clip(h, 0, 1))
    bulto_tela("colchon", g, 1100, r_fijo("cuerpo"), col_, "cuero", voxel=0.02, pliegue=0.016, suav=5, post=lambda Q, N: -0.012 * np.exp(-((np.abs((Q[:, 1] * 1.8) % 1 - 0.5)) / 0.04) ** 2))
    pA = carne("#b7a598", "#7a6160", sem=3); pacientes()
    # muñones con vendas de hospital: de ahí salen los fierros
    for s, n in ((1, "R"), (-1, "L")):
        g = F(16); g.tubo([(s * 0.12, 0.02, 1.7), (s * 0.45, 0.01, 1.7), (s * 0.74, 0.0, 1.63)], [0.2, 0.19, 0.17]); g.esf((s * 0.78, 0, 1.62), (0.13, 0.21, 0.16)); L.blando("munon" + n, g, lambda p, nn: mezcla(venda(p, nn), "#4e1512", 0.85 * ss(0.8, 0.93, abs(p.x) + 0.08 * nz(p * 9))) if abs(p.x) > 0.36 else pA(p, nn), r_auto(["cuerpo", "mu" + n], 0.07), tris=520, voxel=0.013, suav=2, mat="lona", pliegue=L.pliegues(0.006, 24, 4))
        for k in range(5): x = s * (0.4 + k * 0.085); aro(0.195 - 0.006 * k, 0.014, (x, 0, 1.695 - 0.018 * k), venda, "mu" + n, rot=(0, R90 + 0.12 * (k % 2 - 0.5), 0.1), mat="lona", n=12, m=3)
        jirones("cv" + n, [(s * 0.5, -0.14, 1.53), (s * 0.7, 0.14, 1.5)], 0.32, venda, "mu" + n, ancho=0.035, n=3, sem=4 + s)
    P0, J0 = postura("m", {}, deforma=escala(1.42)); Z0 = J0["zona"]
    for k in range(6):
        s = 1 if k < 3 else -1; a, b, c = P_("f%d" % k), P_("t%d" % k), P_("m%d" % k); u = V((0, 1, 0)); t = V(PU["m%d" % k])
        for j in (-1, 1): tubo([a + u * j * 0.035 - V((s * 0.1, 0, 0)), a.lerp(b, 0.5) + u * j * 0.045, b + u * j * 0.035], 0.022, fierro, "f%d" % k, mat="chapa", n=2, lados=6); tubo([b + u * j * 0.035, b.lerp(c, 0.5) + u * j * 0.05 + V((s * 0.05, 0, 0)), c + u * j * 0.025], 0.02, esmalte if k % 2 else tubo_metro, "t%d" % k, mat="plastico", n=2, lados=6)
        cy2(0.055, 0.14, tuple(b), fierro, "t%d" % k, rot=(R90, 0, 0), mat="chapa"); cy2(0.05, 0.13, tuple(a), fierro, "f%d" % k, rot=(R90, 0, 0), mat="chapa"); sph(tuple(a - V((s * 0.06, 0, 0))), (0.06, 0.06, 0.06), "#5a1715", "f%d" % k, mat="carne", seg=8)
        for q in (0.3, 0.62): p = b.lerp(c, q); box(tuple(p + V((s * 0.04, 0, 0))), (0.03, 0.13, 0.04), fierro, "t%d" % k, bev=0.006, mat="chapa")
        # tres pares de zapatos distintos, bien amarrados: volvió a tener dónde ponérselos
        l = "r" if s > 0 else "l"; Pz = P0 + (np.array((c.x, c.y, 0)) - J0[l + "-ankle"] * (1, 1, 0)); zapato_real(k, Pz, Z0, l, (c.x, c.y, J0[l + "-ankle"][2]), ["t%d" % k, "m%d" % k], ("#c9c5b8", "#6b3d22", "#5f8a94")[k % 3], False, ancho=1.45)
        cy2(0.062, 0.1, (c.x, c.y - 0.01, 0.17), venda, "m%d" % k, mat="lona")
        for j in (-1, 1): tubo([(c.x, c.y + 0.06, 0.15), (c.x + j * 0.055, c.y + 0.05, 0.172), (c.x + j * 0.05, c.y + 0.1, 0.13), (c.x, c.y + 0.066, 0.15)], 0.006, "#e4e0d2", "m%d" % k, mat="soga", n=3, lados=5)
    cabezas()
    # el sensor de glucosa en el brazo y las lapiceras de insulina en la venda de cada muñón
    q_ = P_("shL").lerp(P_("elL"), 0.45); d_ = V((-0.55, 0.1, 0.85)).normalized(); cy2(0.042, 0.022, tuple(q_ + d_ * 0.066), "#e6e6e0", "shL", rot=tuple(hacia(d_)), mat="plastico"); cy2(0.01, 0.028, tuple(q_ + d_ * 0.067), "#50565a", "shL", rot=tuple(hacia(d_)), mat="plastico")
    for s, n in ((1, "R"), (-1, "L")):
        for j, col in ((0, "#c2622c"), (1, "#3f6f8c")):
            x = s * (0.52 + j * 0.09); a, b = V((x, 0.16, 1.79)), V((x + s * 0.03, 0.02, 1.99)); m_ = a.lerp(b, 0.62); tubo([tuple(a), tuple(m_)], 0.018, "#d5d6cf", "mu" + n, mat="plastico", n=1, lados=7); tubo([tuple(m_), tuple(b)], 0.02, col, "mu" + n, mat="plastico", n=1, lados=7)
    bata()
    # pulseras de espera, un color por urgencia: rojo, amarillo y verde
    for p, d, bn, r in ((P_("wrR"), P_("wrR") - P_("elR"), "elR", 0.05), (P_("wvL"), P_("wvL") - P_("evL"), "evL", 0.045), (V((0.16, 1.99, 1.955)), V((-0.1, 0.04, 0.12)), "caM", 0.05)):
        p = p - d.normalized() * 0.045; pieza(F().torno([(r, -0.014), (r + 0.004, -0.014), (r + 0.004, 0.014), (r, 0.014)], c=tuple(p), n=14, rot=hacia(d)), {"elR": "#b3402c", "evL": "#c79a35", "caM": "#4f8a52"}[bn], bn, "plastico", liso=True, prio=1.2); box(tuple(p + V((0, 0, r))), (0.03, 0.03, 0.012), "#e1ddd0", bn, bev=0.003, mat="plastico")
    sabanas()
    for y in (0.98, -1.0):
        P = [(-0.52, y, 1.55), (-0.38, y, 1.98), (0, y, 2.15), (0.38, y, 1.98), (0.52, y, 1.55)]; pieza(F().loft(curva(P, 4), [(0.075, 0.012)] * len(curva(P, 4)), 0.002, arriba=(0, 0, 1)), "#3a2c20", "cuerpo", "cuero", regla=r_auto(["cuerpo", "peM", "peV"], 0.2)); box((0, y, 2.165), (0.09, 0.1, 0.02), tubo_metro, "cuerpo", bev=0.005, mat="plastico")
    # portasueros con sus dos bolsas
    tubo([(0.5, -1.35, 1.5), (0.5, -1.35, 2.4), (0.5, -1.35, 3.04)], 0.02, tubo_metro, "por", mat="plastico", n=2, lados=7); tubo([(0.24, -1.35, 2.98), (0.28, -1.35, 3.06), (0.5, -1.35, 3.06), (0.72, -1.35, 3.06), (0.76, -1.35, 2.98)], 0.014, tubo_metro, "por", mat="plastico", n=2, lados=6); cy2(0.035, 0.07, (0.5, -1.35, 2.2), "#2a2a2a", "por", mat="plastico")
    for i, x in enumerate((0.28, 0.72)):
        g = F(14); g.esf((x, -1.35, 2.72), (0.115, 0.06, 0.16)); g.esf((x, -1.35, 2.6), (0.12, 0.072, 0.09)); L.blando("bolsa%d" % i, g, suero, r_fijo("bo%d" % i), tris=260, voxel=0.012, suav=3, mat="vidrio", prio=1.3); box((x, -1.35, 2.9), (0.13, 0.02, 0.07), "#a9ae9c", "bo%d" % i, bev=0.006, mat="plastico"); tubo([(x, -1.35, 2.9), (x, -1.35, 3.02)], 0.008, tubo_metro, "bo%d" % i, mat="plastico", n=1, lados=5); cy2(0.018, 0.08, (x, -1.35, 2.49), "#b4b8a4", "bo%d" % i, mat="plastico")
        tubo([(x, -1.35, 2.46), (x * 0.9, -1.2, 2.1), (0.45 - 0.5 * i, -0.9, 1.95), (0.3 - 0.5 * i, -0.4, 1.95)], 0.011, "#8f9477", "por", mat="plastico", n=5, lados=5, regla=r_auto(["por", "cuerpo", "peV"], 0.12))
    # atrás, colgada de una correa, la silla de ruedas que dejó: rueda doblada, rayos sueltos y el apoyapiés
    cr = V((0.04, -2.5, 1.12)); ry = (R90, 0.12, 0.2); aro(0.3, 0.022, tuple(cr), "#1b1a19", "cuerpo", rot=ry, mat="goma", n=22, m=5, esc=(1, 0.86, 1)); aro(0.25, 0.01, tuple(cr + V((0, -0.035, 0))), tubo_metro, "cuerpo", rot=ry, mat="plastico", n=20, m=4, esc=(1, 0.86, 1)); cy2(0.035, 0.09, tuple(cr), fierro, "cuerpo", rot=(R90, 0, 0), mat="chapa")
    for k in range(9):
        a = k * math.tau / 9 + 0.2; R_ = 0.29 if k % 4 else 0.17; tubo([tuple(cr), tuple(cr + V((math.cos(a) * R_, -0.015 * (k % 3), math.sin(a) * R_ * 0.87)))], 0.005, tubo_metro, "cuerpo", mat="plastico", n=1, lados=4)
    tubo([(-0.28, -2.42, 1.5), (-0.34, -2.46, 1.1), (-0.3, -2.5, 0.8)], 0.016, tubo_metro, "cuerpo", mat="plastico", n=2, lados=6); box((-0.24, -2.54, 0.79), (0.16, 0.12, 0.018), "#26282a", "cuerpo", bev=0.005, mat="plastico")
    tubo([(0.0, -2.36, 1.53), (0.03, -2.43, 1.46), (0.04, -2.5, 1.39)], 0.02, "#3a2c20", "cuerpo", mat="cuero", n=2, lados=5)
    # una cama para tres: las tres fichas colgadas a los pies y, debajo, las bolsas con lo de cada uno
    for i in range(3):
        x = (i - 1) * 0.29; z = 1.31 - 0.03 * (i % 2); g_ = (0.12, 0.1 * (i - 1), 0); box((x, 2.42, z), (0.23, 0.014, 0.31), ("#7a5a34", "#5b6468", "#6a4a2e")[i], "cuerpo", rot=g_, bev=0.004, mat="plastico"); box((x, 2.433, z - 0.015), (0.2, 0.012, 0.26), "#d9d3c0", "cuerpo", rot=g_, bev=0.002, mat="lona"); box((x, 2.442, z + 0.135), (0.1, 0.02, 0.035), tubo_metro, "cuerpo", rot=g_, bev=0.004, mat="plastico")
        for k in range(4): box((x - 0.02 * (k % 2), 2.441, z + 0.07 - k * 0.045), (0.14 - 0.03 * (k % 3), 0.004, 0.008), "#4a4a50", "cuerpo", rot=g_, bev=0, mat="plastico")
        g = F(12); y = -0.75 + i * 0.62; bx = 0.12 * (1 - 2 * (i % 2)); g.esf((bx, y, 1.1), (0.13, 0.17, 0.17)); g.esf((bx + 0.06, y + 0.08, 1.02), (0.13, 0.12, 0.1)); g.esf((bx - 0.07, y - 0.07, 1.05), (0.1, 0.13, 0.12)); g.tubo([(bx, y, 1.24), (bx, y, 1.36)], [0.06, 0.03]); L.blando("pert%d" % i, g, (lambda c1, c2: lambda p, n: mezcla(c1, c2, ss(-0.2, 0.4, nz(p * 9))))(*(("#8fa0a2", "#5c6a6c"), ("#a8a08a", "#6f6754"), ("#7c8a74", "#4c5646"))[i]), r_fijo("cuerpo"), tris=300, voxel=0.014, suav=1, mat="lona", pliegue=L.pliegues(0.02, 14, 7)); tubo([(bx, y, 1.34), (bx * 0.8, y, 1.48)], 0.012, "#3a352c", "cuerpo", mat="soga", n=1, lados=5)
    # sondas: cuatro látigos de goma con una aguja gruesa que brilla
    for i in range(4):
        a, b, c, d = P_("sa%d" % i), P_("sb%d" % i), P_("sc%d" % i), V(PU["sc%d" % i]); rg = r_auto(["sa%d" % i, "sb%d" % i, "sc%d" % i], 0.06); tubo([a, a.lerp(b, 0.5) + V((0.03, 0.03, 0)), b, b.lerp(c, 0.5), c, c.lerp(d, 0.75)], 0.021, lambda p, n: mezcla("#8c8a62", "#54382c", ss(-0.1, 0.5, nz(p * 12))), "sa%d" % i, mat="goma", n=2, lados=5, regla=rg)
        e_ = c.lerp(d, 0.75); cy2(0.032, 0.09, tuple(e_), "#a9552c", "sc%d" % i, rot=tuple(hacia(d - c)), mat="plastico"); pieza(F(7).cil(tuple(e_), tuple(d + (d - c) * 0.35), 0.014, 0.002), "#e6ebe8", "sc%d" % i, "cromo", liso=True, prio=1.4)


def escala(k):
    def f(P, J):
        for n in J: J[n] = J[n] * k
        return P * k
    return f


CU = {}
def pacientes():
    """los tres cuerpos, de verdad y a su tamaño; se funden en el bulto cosido del medio"""
    art = {"pelvis": (0, 0.02, 1.72), "spine-3": (0, 0.03, 1.86), "spine-2": (0, 0.05, 2.0), "spine-1": (0, 0.04, 2.17), "neck": (0, 0.05, 2.4), "head": HU["caF"][1]}; art2 = {"pelvis": (0, -0.12, 1.78), "spine-3": (0, -0.42, 1.8), "spine-2": (0, -0.75, 1.83), "spine-1": (0, -1.1, 1.85), "neck": (0, -1.5, 1.88), "head": HU["caV"][1]}; art3 = {**art2, "head": (0, -1.75, 1.95)}
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")):
        art.update({l + "-shoulder": HU["sh" + n][1], l + "-elbow": HU["el" + n][1], l + "-hand": HU["wr" + n][1], l + "-hand-dir": (s * 0.2, 1, 0.1), l + "-hand-dorso": (0, 0, 1), l + "-mano": 1.15}); art2.update({l + "-shoulder": HU["sv" + n][1], l + "-elbow": HU["ev" + n][1], l + "-hand": HU["wv" + n][1], l + "-hand-dir": (0, -0.8, -0.6), l + "-hand-dorso": (s, 0, 0.3), l + "-mano": 1.1})
        art3.update({l + "-shoulder": (s * 0.24, -1.42, 1.82), l + "-elbow": (s * 0.44, -1.72, 1.76), l + "-hand": (s * 0.2, -2.0, 1.98), l + "-hand-dir": (-s * 0.35, -0.2, 1), l + "-hand-dorso": (s * 0.3, -1, 0), l + "-mano": 1.05})
        for a in (art, art2, art3): y = 0.05 if a is art else -0.1; a.update({l + "-upper-leg": (s * 0.14, y, 1.72), l + "-knee": (s * 0.4, y, 1.68), l + "-ankle": (s * 0.6, y, 1.66)})
    A = postura("m", art, {"l": (0.1, 0.0), "r": (0.16, 0.05)}, brazo=1.0, deforma=escala(1.5)); B = postura("m", art2, {"l": (0.85, 0.6), "r": (0.9, 0.5)}, brazo=0.85, deforma=escala(1.42)); C = postura("f", art3, {"l": (0.75, 0.3), "r": (0.8, 0.3)}, brazo=0.9, deforma=escala(1.45)); gi = np.array((-1.0, -1.0, 1.0)); C = (C[0] * gi, {k: (v * gi if isinstance(v, np.ndarray) and v.shape == (3,) else v) for k, v in C[1].items()}); C[1]["dorso"] = {k: (R, d * gi) for k, (R, d) in C[1]["dorso"].items()}; CU.update(A=A, B=B, C=C)
    def flaco(q):
        def f(Q, N): y = np.abs(Q[:, 1]); u = Q[:, 2] if q == "F" else y; lad = rampa(0.15, 0.6, np.abs(N[:, 0])) if q == "F" else rampa(0.0, 0.3, np.abs(Q[:, 0])) * (N[:, 2] > -0.3); z0, z1 = (1.95, 2.28) if q == "F" else (0.75, 1.36); return 0.009 * rampa(z0, z0 + 0.05, u) * rampa(z1, z1 - 0.05, u) * lad * (np.abs(Q[:, 0]) < 0.36) * np.sin((u + 0.35 * np.abs(Q[:, 0])) * 2 * math.pi / 0.072) + 0.004 * (cresta(Q, (14, 14, 30), (2, 1, 1)) - 0.3)
        return f
    T = T0
    for q, (P, J), col, H_, sem in (("F", A, PF, ("sh", "el", "wr", ["peF", "pcF"]), 3), ("V", B, PV, ("sv", "ev", "wv", ["cuerpo", "peV"]), 8), ("M", C, PM, None, 14)):
        Z = J["zona"]; lado = {"l": "L", "r": "R"}; mapa = (lambda z: ["cuerpo"] + H_[3] if z in ("t", "lu", "ru", "lk", "rk") else [H_[{"s": 0, "e": 1, "m": 2, "d": 2}[z[1]]] + lado[z[0]]]) if H_ else (lambda z: ["cuerpo", "peM"] if z in ("t", "lu", "ru", "lk", "rk") else ["peM", "caM"]); w = r_zonas(P, Z, mapa, 0.09, funde=10); ma = np.minimum(*[np.linalg.norm(P - J[l + "-hand"], axis=1) for l in "lr"])
        desnudo("cuerpo" + q, P, np.isin(Z, ["t", "ls", "rs", "le", "re"]) & (T[:, 2] < 0.665) & (ma > 0.045), 3600, w, sem=sem, flaco=1.5, post=flaco(q), **col)
        for l, n in (("l", "L"), ("r", "R")):
            ded = {"F": ("xd" + n, "xe" + n, "xp" + n), "V": ("xf" + n, "xg" + n, "xh" + n), "M": None}[q]; mano_piel("mano%s%s" % (q, n), l, P, J, Z, HU, (H_[2] + n) if H_ else "caM", ded, solo(w, tuple(h + n for h in H_[:3])) if H_ else r_auto(["peM", "caM"], 0.05), 1000, sem + (n == "R"), desde=0.11, **col)
    f = F(20); f.esf((0, 0, 1.74), (0.42, 0.5, 0.24)); f.tubo([(0, 0.1, 1.74), (0, 0.65, 1.78)], [0.33, 0.25]); f.tubo([(0, -0.1, 1.74), (0, -0.65, 1.78)], [0.33, 0.25]); random.seed(3)   # donde los tres se vuelven uno
    for k in range(26): a = random.uniform(-1.4, 1.4); d = random.choice((-1, 1)); y = random.uniform(0.35, 0.6); f.tubo([(math.sin(a) * 0.33, d * y, 1.76 + math.cos(a) * 0.25), (math.sin(a + 0.1) * 0.3, d * (y + 0.16), 1.78 + math.cos(a + 0.1) * 0.23), (math.sin(a + 0.1) * 0.27, d * (y + random.uniform(0.25, 0.45)), 1.79 + math.cos(a) * 0.2)], [0.04, 0.026, 0.006])
    bulto_carne("union", f, 1900, r_auto(["cuerpo", "peF", "peV", "peM"], 0.09), sem=6, voxel=0.011, a="#a98a7c", b="#7a544c", rojo="#7c2c2a"); t = BVHTree.FromBMesh(L.PARTES[-1].alta)
    for y in (0.46, -0.46):   # puntos gruesos donde los cosieron
        for k in range(11):
            a = (k - 5) * 0.25; q = []
            for dy in (-0.075, -0.04, 0, 0.04, 0.075):
                o = Vector((0, y + dy, 1.76)); u = Vector((math.sin(a), 0, math.cos(a))); h = t.ray_cast(o + u * 0.8, -u)
                if h[0] is not None: q.append(tuple(h[0] + u * (0.012 - 0.018 * (abs(dy) > 0.07))))
            if len(q) > 2: tubo(q, 0.0075, "#140d0c", "cuerpo", mat="soga", n=2, lados=5, regla=r_auto(["cuerpo", "peF", "peV", "peM"], 0.09))


def cabezas():
    garganta("cuelloF", [(0, 0.04, 2.33), (0, 0.06, 2.45), (0, 0.09, 2.57), (0, 0.1, 2.64)], [0.13, 0.093, 0.095, 0.105], r_auto(["pcF", "caF"], 0.04), 4, voxel=0.007, **PF); garganta("cuelloV", [(0, -1.4, 1.88), (0, -1.58, 1.9), (0, -1.72, 1.93), (0, -1.76, 1.99)], [0.11, 0.075, 0.075, 0.09], r_auto(["peV", "caV"], 0.04), 9, voxel=0.007, **PV); garganta("cuelloM", [(0, 1.4, 1.88), (0, 1.58, 1.92), (0, 1.72, 1.97), (0, 1.76, 2.04)], [0.11, 0.08, 0.08, 0.095], r_auto(["peM", "caM"], 0.04), 15, voxel=0.007, **PM)
    for i, (h, rot, k) in enumerate((("caF", (0.1, 0.06, 0), 1.6), ("caV", (0.3, 0, math.pi), 1.5), ("caM", (0.05, 0, 0), 1.5))):
        n0 = len(L.PARTES); K = elenco.CAMILLA[i](i, (0, 0, 0)); M = Matrix.Translation(V(HU[h][1])) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Scale(k, 4); HU["x_m%d" % i] = ("x_c%d" % i, tuple(M @ V((0, 0.02, 0.01)))); H.update(HU); L.HUESOS.update(H)
        if i == 2: tapada(K)
        traslada(n0, M); print("cara", i)


def tapada(K):
    """la sábana tirada sobre los ojos: se le marcan la nariz y las cuencas"""
    M = K["M"]; G = alisa(T0.copy(), ARISTAS, 5); us = (T0[:, 2] > 0.775 - 0.1 * np.clip(0.09 - T0[:, 1], 0, 1)) & usa_(); bm, ids = malla(np.array([M(q)[:] for q in G]), QUADS, us); bm = afina(bm, 1); orilla(bm, 10); Q, N = datos(bm); Q = Q + N * 0.011; pon(bm, Q); Q, N = datos(bm); c0 = np.array(M((0, 0.1, 0.8))[:]); d = 0.006 * (cresta(Q - c0, (18, 12, 42), (1, 1, 2), 2, 2) - 0.2) + 0.003 * (cresta(Q, (50, 40, 90), (3, 1, 2), 2, 2) - 0.3); Q = Q + N * d[:, None]; pon(bm, Q); dobladillo(bm, 0.01)
    Q, N = datos(bm); parte("sabanaM", bm, 900, np.clip(hospital(2.0)(Q, N, np.clip(np.concatenate((d, np.zeros(len(Q) - len(d)))) / 0.004, -1, 1)), 0, 1), r_fijo("x_c2"), "tela", 1.3, rayo=0.015)
    faldon("cofia", [tuple(M(q)) for q in ((-0.085, 0.06, 0.8), (-0.075, -0.02, 0.8), (0, -0.07, 0.8), (0.075, -0.02, 0.8), (0.085, 0.06, 0.8))], 0.17, ["x_c2", "x_c2"], hospital(2.0), 4, "tela", 420, vuelo=0.04)
def usa_(): return usa_cabeza()


def hospital(sem): return tela_usada("#cfcabb", "#989282", sem, 0.42, gasta="#e2dece", dibujo=lambda Q, N, C: tinte(tinte(C, "#8a7440", 0.45 * rampa(0.15, 0.4, ruido(Q, 2.4, (sem, 1, 1)))), "#6f8b8e", 0.55 * (np.abs(Q[:, 0] % 0.46 - 0.23) < 0.012)))


def sabanas():
    """dos sábanas que caen sobre los cuerpos y por encima de las barandas"""
    for j, (q, y0, y1, hs) in enumerate((("B", -1.95, -0.42, ("peV", "xt0", "xt1")), ("C", 0.42, 1.72, ("peM", "xt2", "xt3")))):
        P = CU[q][0]; nu, nv = 64, 44; G = [(-0.92 + 1.84 * a / nu, y0 + (y1 - y0) * b / nv, 2.16 + 0.02 * math.sin(a * 0.9) * math.sin(b * 0.7)) for b in range(nv + 1) for a in range(nu + 1)]; FA = [(b * (nu + 1) + a, b * (nu + 1) + a + 1, (b + 1) * (nu + 1) + a + 1, (b + 1) * (nu + 1) + a) for b in range(nv) for a in range(nu)]
        caja = [(s * 0.6, y, z) for y in (-2.4, 2.4) for s, z in ((-1, 1.45), (-1, 1.82), (-0.75, 1.84), (0.75, 1.84), (1, 1.82), (1, 1.45))]; nb = len(P); CC = list(QUADS) + [tuple(nb + i for i in f) for f in ((0, 6, 7, 1), (1, 7, 8, 2), (2, 8, 9, 3), (3, 9, 10, 4), (4, 10, 11, 5))]
        sa = cuelga_ropa(np.array(G), FA, np.ones(len(G), bool), aire=0.0, holgura=0.02, rigidez=8, dobla=0.06, pasos=int(60 * CALIDAD), cuerpo=(np.concatenate((P, np.array(caja))), CC), masa=0.4, n=0)
        ro = lambda Q, j=j: np.max([1.36 + 0.2 * ruido(Q, (0.1, 5, 0.1), (j, 3, 1)) + 0.03 * ruido(Q, 30) - Q[:, 2], 0.07 - np.linalg.norm((Q - (0.2 - 0.4 * j, (y0 + y1) / 2 + 0.2, 1.95)) * (1, 0.7, 0.4), axis=1) + 0.06 * ruido(Q, 11), np.where(np.abs(Q[:, 1] - (y0 + y1) / 2) < 0.0, 0, -1)], 0); rompe(sa, ro); dobladillo(sa, 0.012)
        def w(p, hs=hs, q=0): k = ss(1.8, 1.45, p.z) * ss(0.45, 0.58, abs(p.x)) * 0.85; return _lim({"cuerpo": (1 - k) * 0.5, hs[0]: (1 - k) * 0.5, hs[1] if p.x > 0 else hs[2]: k + 1e-4})
        prenda("sabana%d" % j, sa, 2600, lambda Q, N, h, j=j: tinte(hospital(4.0 + 3 * j)(Q, N, h), "#6b6450", 0.35 * rampa(-0.04, 0.0, ro(Q))), w, "tela", 1.0, n=1, sem=3 + j, trama=1.6)


def bata():
    """la bata del hospital, abierta y caída de un hombro"""
    P, J = CU["A"]; Z = J["zona"]; alto = lambda Q: 2.2 + 0.42 * np.clip(Q[:, 0], -0.4, 0.22)
    zo = np.isin(Z, ["t", "rs", "ls"]) & (T0[:, 2] < 0.66) & (P[:, 2] < alto(P)) & (P[:, 2] > 1.8) & (np.abs(P[:, 0]) < 0.4)
    ba = cuelga_ropa(P, QUADS, zo, aire=0.018, holgura=0.16, rigidez=5, dobla=0.04, pasos=int(45 * CALIDAD), fijo=lambda Q: rampa(-0.07, -0.02, Q[:, 2] - alto(Q))); encima(ba, "cuerpoF", 0.01); encima(ba, "union", 0.012); dobladillo(ba, 0.012)
    prenda("bata", ba, 1500, tela_usada("#a9bcb9", "#6d807e", 7.0, 0.5, gasta="#d5ddd6", dibujo=lambda Q, N, C: tinte(C, "#4b6f78", 0.7 * (((Q[:, 0] * 22 + np.round(Q[:, 2] * 22) * 0.5) % 1 - 0.5) ** 2 + ((Q[:, 2] * 22) % 1 - 0.5) ** 2 < 0.03))), r_auto(["peF", "pcF"], 0.09), "tela", 1.0, n=1, sem=7, trama=1.4)
