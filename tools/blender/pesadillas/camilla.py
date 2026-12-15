# LA CAMILLA — tres pacientes fundidos en una sola camilla, acostados uno encima de otro. Al centro, erguido, el que perdió las piernas: de los muñones vendados
# (diabetes: el sensor en el brazo, las lapiceras de insulina metidas en la venda) le salen seis patas de fierro, calzadas con cariño, y sonríe. La silla de
# ruedas que ya no necesita cuelga rota atrás. Atrás, el viejo que quiere acostarse. Adelante, el que se tapa la cara con la sábana. 5 m de largo, 3 m con el portasueros.
from comun import *
HU = {"cuerpo": (None, (0, 0, 1.5)), "peF": ("cuerpo", (0, 0.0, 1.72)), "pcF": ("peF", (0, 0.04, 2.1)), "caF": ("pcF", (0, 0.1, 2.58)),
      "peV": ("cuerpo", (0, -0.75, 1.75)), "caV": ("peV", (0, -1.75, 1.9)), "peM": ("cuerpo", (0, 0.75, 1.75)), "caM": ("peM", (0, 1.75, 1.95)),
      "por": ("cuerpo", (0.5, -1.35, 1.6)), "bo0": ("por", (0.28, -1.35, 3.0)), "bo1": ("por", (0.72, -1.35, 3.0)), "jaF": ("caF", (0, 0.14, 2.56))}
PU = {"caF": (0, 0.2, 2.85), "caV": (0, -2.15, 2.0), "caM": (0, 2.2, 2.05), "bo0": (0.28, -1.35, 2.55), "bo1": (0.72, -1.35, 2.55), "jaF": (0, 0.26, 2.5)}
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
TRIS = 0.55; MUGRE = 0.25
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
            tubo([(s * 0.53, a, 1.5), (s * 0.56, a, 1.82), (s * 0.56, b, 1.82), (s * 0.53, b, 1.5)], 0.022, tubo_metro, "cuerpo", mat="cromo", n=3, lados=6)
            for k in range(4): y = a + (b - a) * (k + 1) / 5; tubo([(s * 0.535, y, 1.5), (s * 0.56, y, 1.82)], 0.013, tubo_metro, "cuerpo", mat="cromo", n=1, lados=5)
    for y in (-2.35, -1.2, 0.0, 1.2, 2.35): tubo([(-0.5, y, 1.48), (0.5, y, 1.48)], 0.028, fierro, "cuerpo", mat="chapa", n=1, lados=6)
    for s, y in ((1, 2.35), (-1, 2.35), (1, -2.35), (-1, -2.35)):
        tubo([(s * 0.5, y, 1.5), (s * 0.5, y, 1.08)], 0.026, fierro, "cuerpo", mat="chapa", n=1, lados=6); aro(0.085, 0.028, (s * 0.5, y + 0.04, 0.98), "#1b1a19", "cuerpo", rot=(0, R90, 0.4 * s), mat="goma", n=10, m=4); cy2(0.05, 0.03, (s * 0.5, y + 0.04, 0.98), esmalte, "cuerpo", rot=(0, R90, 0.4 * s), mat="pintura")
    g = F(16)
    for k in range(9): y = -2.2 + k * 0.55; g.esf((0, y, 1.58 + 0.02 * (k % 2)), (0.49, 0.36, 0.1))
    L.blando("colchon", g, lambda p, n: mezcla(mezcla("#4b5a57", "#2c3634", ss(-0.2, 0.4, nz(p * 4))), "#1c0c0c", 0.8 * ss(0.1, 0.35, nz(p * 2.6 + V((1, 4, 2))))), r_fijo("cuerpo"), tris=700, voxel=0.028, suav=3, mat="cuero")
    # el bulto donde se funden los tres: piel con piel, sin borde
    pA, pB, pC = carne("#b7a598", "#7a6160", sem=3), carne("#a8a094", "#665f62", sem=8), carne("#b5aaa2", "#70606c", sem=14)
    f = F(22); f.esf((0, 0, 1.76), (0.46, 0.55, 0.26)); f.tubo([(0, 0.1, 1.76), (0, 0.8, 1.83), (0, 1.4, 1.87)], [0.33, 0.3, 0.29]); f.tubo([(0, -0.1, 1.76), (0, -0.8, 1.83), (0, -1.45, 1.85)], [0.33, 0.28, 0.26])
    for y in (1.42, -1.42): f.tubo([(-0.25, y, 1.8), (0, y, 1.86), (0.25, y, 1.8)], 0.095)
    for s in (1, -1):
        for k in range(5):
            for d in (1, -1): y = d * (1.3 - k * 0.13); f.tubo([(s * 0.03, y, 2.1 if d > 0 else 2.07), (s * 0.22, y - d * 0.03, 2.02), (s * 0.31, y - d * 0.06, 1.8)], 0.02)
    f.tubo([(0, 0.02, 1.8), (0, 0.06, 2.0), (0, 0.04, 2.26)], [0.3, 0.23, 0.25]); f.tubo([(-0.3, 0.03, 2.32), (0, 0.03, 2.36), (0.3, 0.03, 2.32)], 0.1); f.esf((0, 0.07, 2.18), (0.28, 0.19, 0.22))
    for s in (1, -1):
        for k in range(6): z = 2.24 - k * 0.055; f.tubo([(s * 0.03, 0.245, z), (s * 0.18, 0.2, z - 0.02), (s * 0.27, 0.04, z)], 0.019)
    def tono(p, n): return mezcla(pA(p, n), mezcla(pC(p, n), pB(p, n), ss(0.2, -0.2, p.y)), ss(0.3, 0.6, abs(p.y)) * ss(2.1, 1.95, p.z))
    def costura(p, n):
        c = tono(p, n)
        for y in (0.48, -0.48): c = mezcla(c, "#5e1c1c", 0.9 * ss(0.05, 0.015, abs(p.y - y + 0.1 * nz(p * 6)) if p.z < 2.05 else 1))
        return c
    L.blando("cuerpos", f, costura, r_auto(["cuerpo", "peF", "pcF", "peV", "peM", "shL", "shR"], 0.09), tris=3600, voxel=0.0135, suav=3, mat="carne", pliegue=L.pliegues(0.004, 18, 8))
    for y in (0.48, -0.48):   # puntos gruesos donde los cosieron
        for k in range(7): a = (k - 3) * 0.36; x, z = math.sin(a) * 0.35, 1.8 + math.cos(a) * 0.31; tubo([(x, y - 0.07, z), (x * 1.06, y, z + 0.03), (x, y + 0.07, z)], 0.0075, "#140d0c", "cuerpo", mat="soga", n=2, lados=4)
    # muñones con vendas de hospital: de ahí salen los fierros
    for s, n in ((1, "R"), (-1, "L")):
        g = F(16); g.tubo([(s * 0.12, 0.02, 1.7), (s * 0.45, 0.01, 1.7), (s * 0.74, 0.0, 1.63)], [0.2, 0.19, 0.17]); g.esf((s * 0.78, 0, 1.62), (0.13, 0.21, 0.16)); L.blando("munon" + n, g, lambda p, nn: mezcla(venda(p, nn), "#4e1512", 0.85 * ss(0.8, 0.93, abs(p.x) + 0.08 * nz(p * 9))) if abs(p.x) > 0.36 else pA(p, nn), r_auto(["cuerpo", "mu" + n], 0.07), tris=520, voxel=0.013, suav=2, mat="lona", pliegue=L.pliegues(0.006, 24, 4))
        for k in range(5): x = s * (0.4 + k * 0.085); aro(0.195 - 0.006 * k, 0.014, (x, 0, 1.695 - 0.018 * k), venda, "mu" + n, rot=(0, R90 + 0.12 * (k % 2 - 0.5), 0.1), mat="lona", n=12, m=3)
        jirones("cv" + n, [(s * 0.5, -0.14, 1.53), (s * 0.7, 0.14, 1.5)], 0.32, venda, "mu" + n, ancho=0.035, n=3, sem=4 + s)
    for k in range(6):
        s = 1 if k < 3 else -1; a, b, c = P_("f%d" % k), P_("t%d" % k), P_("m%d" % k); u = V((0, 1, 0)); t = V(PU["m%d" % k])
        for j in (-1, 1): tubo([a + u * j * 0.035 - V((s * 0.1, 0, 0)), a.lerp(b, 0.5) + u * j * 0.045, b + u * j * 0.035], 0.022, fierro, "f%d" % k, mat="chapa", n=2, lados=6); tubo([b + u * j * 0.035, b.lerp(c, 0.5) + u * j * 0.05 + V((s * 0.05, 0, 0)), c + u * j * 0.025], 0.02, esmalte if k % 2 else tubo_metro, "t%d" % k, mat="cromo", n=2, lados=6)
        cy2(0.055, 0.14, tuple(b), fierro, "t%d" % k, rot=(R90, 0, 0), mat="chapa"); cy2(0.05, 0.13, tuple(a), fierro, "f%d" % k, rot=(R90, 0, 0), mat="chapa"); sph(tuple(a - V((s * 0.06, 0, 0))), (0.06, 0.06, 0.06), "#5a1715", "f%d" % k, mat="carne", seg=8)
        for q in (0.3, 0.62): p = b.lerp(c, q); box(tuple(p + V((s * 0.04, 0, 0))), (0.03, 0.13, 0.04), fierro, "t%d" % k, bev=0.006, mat="chapa")
        # tres pares de zapatos distintos, bien amarrados: volvió a tener dónde ponérselos
        zapato("m%d" % k, tuple(c), s, ("#c9c5b8", "#6b3d22", "#5f8a94")[k % 3], 1.5); cy2(0.07, 0.05, tuple(c + V((0, 0, 0.0))), ("#d8d4c6", "#3d4a5c", "#d8d4c6")[k % 3], "m%d" % k, mat="lona")
        for q in range(3): y = c.y + 0.03 + q * 0.045; tubo([(c.x - 0.05, y, 0.085 - q * 0.004), (c.x, y + 0.01, 0.125 - q * 0.011), (c.x + 0.05, y, 0.085 - q * 0.004)], 0.007, "#e4e0d2", "m%d" % k, mat="soga", n=1, lados=4)
        for j in (-1, 1): tubo([(c.x, c.y + 0.03, 0.13), (c.x + j * 0.055, c.y + 0.02, 0.15), (c.x + j * 0.05, c.y + 0.06, 0.115), (c.x, c.y + 0.035, 0.13)], 0.006, "#e4e0d2", "m%d" % k, mat="soga", n=2, lados=4)
    # 1 · el del centro: erguido, feliz, con los brazos abiertos
    N = F(12); N.tubo([(0, 0.05, 2.34), (0, 0.07, 2.48), (0, 0.11, 2.62)], [0.1, 0.075, 0.08]); L.blando("cuelloF", N, pA, r_auto(["pcF", "caF"], 0.03), tris=200, voxel=0.01, suav=2, mat="carne")
    W = cabeza("caraF", "caF", (0, 0.14, 2.74), (0.12, 0, 0.06), 1.68, pA, "#2c241e", boca=0.55, tris=1700, ojo="#d8ccb0", largo=1.05)
    for s in (1, -1): tubo([W(s * 0.028, 0.094, -0.066), W(s * 0.05, 0.08, -0.05), W(s * 0.064, 0.055, -0.026)], 0.0065, "#3c0f10", "caF", mat="carne", n=3, lados=5)   # la sonrisa que sigue más allá de la boca
    for s, n in ((1, "R"), (-1, "L")):
        S_, E_, W_ = P_("sh" + n), P_("el" + n), P_("wr" + n); b = F(13); b.tubo([S_ - V((s * 0.04, 0, 0)), S_.lerp(E_, 0.5), E_, E_.lerp(W_, 0.5), W_], [0.09, 0.068, 0.056, 0.053, 0.035]); mano(b, W_, (s * 0.2, 1, 0.1), (0, 0, 1), -s, 1.55, 1.25, 0.1); L.blando("brazoF" + n, b, pA, r_auto(["sh" + n, "el" + n, "wr" + n], 0.03), tris=720, voxel=0.0085, suav=2, mat="carne")
    # el sensor de glucosa en el brazo y las lapiceras de insulina en la venda de cada muñón
    q_ = P_("shL").lerp(P_("elL"), 0.45); d_ = V((-0.55, 0.1, 0.85)).normalized(); cy2(0.042, 0.022, tuple(q_ + d_ * 0.066), "#e6e6e0", "shL", rot=tuple(hacia(d_)), mat="plastico"); cy2(0.01, 0.028, tuple(q_ + d_ * 0.067), "#50565a", "shL", rot=tuple(hacia(d_)), mat="plastico")
    for s, n in ((1, "R"), (-1, "L")):
        for j, col in ((0, "#c2622c"), (1, "#3f6f8c")):
            x = s * (0.52 + j * 0.09); a, b = V((x, 0.16, 1.79)), V((x + s * 0.03, 0.02, 1.99)); m_ = a.lerp(b, 0.62); tubo([tuple(a), tuple(m_)], 0.018, "#d5d6cf", "mu" + n, mat="plastico", n=1, lados=7); tubo([tuple(m_), tuple(b)], 0.02, col, "mu" + n, mat="plastico", n=1, lados=7)
    L.duro("bataF", F().torno([(0.215, -0.14), (0.235, -0.02), (0.225, 0.1), (0.2, 0.17), (0.19, 0.17), (0.21, 0.1), (0.22, -0.02), (0.2, -0.14)], c=(0, 0.05, 2.02), n=20, esc=(1.36, 1.16)), lambda p, n: mezcla(blanco(p, n, 7.0), "#6f8b8e", 0.55 * (math.sin(p.x * 70) > 0.75 or math.sin(p.z * 70) > 0.8)), r_auto(["peF", "pcF"], 0.08), liso=True, mat="lona"); jirones("bata", [(-0.25, 0.26, 1.9), (0, 0.31, 1.9), (0.25, 0.26, 1.9)], 0.22, lambda p, n: blanco(p, n, 7.0), "peF", ancho=0.07, n=5, sem=8)
    # 2 · el viejo de atrás: flaco, la boca hundida, se agarra a la baranda
    N = F(12); N.tubo([(0, -1.42, 1.9), (0, -1.64, 1.97), (0, -1.84, 2.03)], [0.09, 0.064, 0.07]); L.blando("cuelloV", N, pB, r_auto(["peV", "caV"], 0.03), tris=180, voxel=0.01, suav=2, mat="carne")
    cabeza("caraV", "caV", (0, -2.0, 2.1), (0.25, 0, math.pi), 1.6, pB, "#b9b5aa", boca=0.75, tris=1500, dientes=False, ojo="#a9a596", largo=1.12)
    for s, n in ((1, "R"), (-1, "L")):
        S_, E_, W_ = P_("sv" + n), P_("ev" + n), P_("wv" + n); b = F(13); b.tubo([S_ - V((s * 0.04, 0, 0)), S_.lerp(E_, 0.5), E_, E_.lerp(W_, 0.5), W_], [0.075, 0.053, 0.05, 0.042, 0.03]); mano(b, W_, (0, -0.8, -0.6), (s, 0, 0.3), s, 1.4, 1.1, 0.85); L.blando("brazoV" + n, b, pB, r_auto(["sv" + n, "ev" + n, "wv" + n], 0.03), tris=560, voxel=0.0085, suav=2, mat="carne")
    # 3 · el de adelante: se tira la sábana sobre los ojos; debajo queda una sonrisa de puro susto
    N = F(12); N.tubo([(0, 1.42, 1.9), (0, 1.64, 1.98), (0, 1.84, 2.05)], [0.095, 0.068, 0.072]); L.blando("cuelloM", N, pC, r_auto(["peM", "caM"], 0.03), tris=180, voxel=0.01, suav=2, mat="carne")
    R3 = (-0.1, 0, 0); c3 = V((0, 2.0, 2.12)); WM = cabeza("caraM", "caM", tuple(c3), R3, 1.64, pC, None, boca=0.62, tris=1500)
    for s in (1, -1): tubo([WM(s * 0.028, 0.094, -0.068), WM(s * 0.052, 0.078, -0.05), WM(s * 0.066, 0.05, -0.028)], 0.0065, "#3c0f10", "caM", mat="carne", n=3, lados=5)
    g = F(18); g.esf(WM(0, -0.005, 0.05), (0.162, 0.19, 0.158)); g.tubo([WM(-0.07, 0.085, 0.015), WM(0, 0.118, 0.018), WM(0.07, 0.085, 0.015)], 0.026)
    for s in (1, -1): g.tubo([WM(s * 0.085, 0.03, 0.02), WM(s * 0.14, -0.02, -0.08), WM(s * 0.17, -0.1, -0.16)], [0.04, 0.034, 0.02])
    g.tubo([WM(0, -0.08, 0.06), WM(0, -0.17, -0.06), WM(0, -0.3, -0.12)], [0.1, 0.09, 0.07])
    L.blando("sabanaM", g, lambda p, n: blanco(p, n, 2.0), r_auto(["caM", "peM"], 0.05), tris=1000, voxel=0.009, suav=2, mat="lona", pliegue=L.pliegues(0.009, 22, 6), prio=1.2)
    for s in (1, -1): b = F(13); b.tubo([(s * 0.24, 1.42, 1.82), (s * 0.34, 1.72, 1.8), (s * 0.26, 2.0, 1.94), WM(s * 0.092, 0.06, -0.02)], [0.075, 0.055, 0.044, 0.032]); mano(b, WM(s * 0.09, 0.055, -0.01), (-s * 0.35, 0.25, 1), (s * 0.3, 1, 0), s, 1.45, 1.05, 0.7); L.blando("brazoM%d" % s, b, pC, r_auto(["peM", "caM"], 0.05), tris=560, voxel=0.0085, suav=2, mat="carne")
    # pulseras de espera, un color por urgencia: rojo, amarillo y verde
    for p, d, bn, r in ((P_("wrR"), P_("wrR") - P_("elR"), "elR", 0.05), (P_("wvL"), P_("wvL") - P_("evL"), "evL", 0.045), (V((0.16, 1.99, 1.955)), V((-0.1, 0.04, 0.12)), "caM", 0.05)):
        p = p - d.normalized() * 0.045; pieza(F().torno([(r, -0.014), (r + 0.004, -0.014), (r + 0.004, 0.014), (r, 0.014)], c=tuple(p), n=14, rot=hacia(d)), {"elR": "#b3402c", "evL": "#c79a35", "caM": "#4f8a52"}[bn], bn, "plastico", liso=True, prio=1.2); box(tuple(p + V((0, 0, r))), (0.03, 0.03, 0.012), "#e1ddd0", bn, bev=0.003, mat="plastico")
    # sábana que cuelga a los lados, amarrada con correas
    def cuelga_sabana(nom, s, y0, y1, largo, sem):
        m = F(); bm = m.bm; nu, nv = 12, 5; random.seed(sem); B = [largo * random.uniform(0.62, 1.1) * (0.55 if i % 5 == 3 else 1) for i in range(nu + 1)]; C = []
        for d in (0, 0.012):
            C.append([[bm.verts.new((s * (0.555 + d + 0.045 * math.sin(i * 1.9 + sem) * (j / nv) + 0.05 * j / nv), y0 + (y1 - y0) * i / nu, 1.84 - (B[i] + 0.2) * j / nv)) for i in range(nu + 1)] for j in range(nv + 1)])
        A, D = C
        for j in range(nv):
            for i in range(nu): bm.faces.new((A[j][i], A[j][i + 1], A[j + 1][i + 1], A[j + 1][i])); bm.faces.new((D[j][i], D[j + 1][i], D[j + 1][i + 1], D[j][i + 1]))
        for i in range(nu): bm.faces.new((A[nv][i], A[nv][i + 1], D[nv][i + 1], D[nv][i])); bm.faces.new((A[0][i], D[0][i], D[0][i + 1], A[0][i + 1]))
        for j in range(nv): bm.faces.new((A[j][0], A[j + 1][0], D[j + 1][0], D[j][0])); bm.faces.new((A[j][nu], D[j][nu], D[j + 1][nu], A[j + 1][nu]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); L.duro(nom, m, lambda p, n: blanco(p, n, sem * 1.0), r_fijo("cuerpo"), liso=True, mat="lona")
    for s in (1, -1): cuelga_sabana("sab%d" % s, s, -2.1, -0.45, 0.62, 3 + s); cuelga_sabana("sac%d" % s, s, 0.5, 1.75, 0.55, 8 + s)
    for y in (0.98, -1.0):
        P = [(-0.52, y, 1.55), (-0.38, y, 1.98), (0, y, 2.15), (0.38, y, 1.98), (0.52, y, 1.55)]; pieza(F().loft(curva(P, 4), [(0.075, 0.012)] * len(curva(P, 4)), 0.002, arriba=(0, 0, 1)), "#3a2c20", "cuerpo", "cuero", regla=r_auto(["cuerpo", "peM", "peV"], 0.2)); box((0, y, 2.165), (0.09, 0.1, 0.02), tubo_metro, "cuerpo", bev=0.005, mat="cromo")
    # portasueros con sus dos bolsas
    tubo([(0.5, -1.35, 1.5), (0.5, -1.35, 2.4), (0.5, -1.35, 3.04)], 0.02, tubo_metro, "por", mat="cromo", n=2, lados=7); tubo([(0.24, -1.35, 2.98), (0.28, -1.35, 3.06), (0.5, -1.35, 3.06), (0.72, -1.35, 3.06), (0.76, -1.35, 2.98)], 0.014, tubo_metro, "por", mat="cromo", n=2, lados=6); cy2(0.035, 0.07, (0.5, -1.35, 2.2), "#2a2a2a", "por", mat="plastico")
    for i, x in enumerate((0.28, 0.72)):
        g = F(14); g.esf((x, -1.35, 2.72), (0.115, 0.06, 0.16)); g.esf((x, -1.35, 2.6), (0.12, 0.072, 0.09)); L.blando("bolsa%d" % i, g, suero, r_fijo("bo%d" % i), tris=260, voxel=0.012, suav=3, mat="vidrio", prio=1.3); box((x, -1.35, 2.9), (0.13, 0.02, 0.07), "#a9ae9c", "bo%d" % i, bev=0.006, mat="plastico"); tubo([(x, -1.35, 2.9), (x, -1.35, 3.02)], 0.008, tubo_metro, "bo%d" % i, mat="cromo", n=1, lados=5); cy2(0.018, 0.08, (x, -1.35, 2.49), "#b4b8a4", "bo%d" % i, mat="plastico")
        tubo([(x, -1.35, 2.46), (x * 0.9, -1.2, 2.1), (0.45 - 0.5 * i, -0.9, 1.95), (0.3 - 0.5 * i, -0.4, 1.95)], 0.011, "#8f9477", "por", mat="plastico", n=5, lados=5, regla=r_auto(["por", "cuerpo", "peV"], 0.12))
    # atrás, colgada de una correa, la silla de ruedas que dejó: rueda doblada, rayos sueltos y el apoyapiés
    cr = V((0.04, -2.5, 1.12)); ry = (R90, 0.12, 0.2); aro(0.3, 0.022, tuple(cr), "#1b1a19", "cuerpo", rot=ry, mat="goma", n=22, m=5, esc=(1, 0.86, 1)); aro(0.25, 0.01, tuple(cr + V((0, -0.035, 0))), tubo_metro, "cuerpo", rot=ry, mat="cromo", n=20, m=4, esc=(1, 0.86, 1)); cy2(0.035, 0.09, tuple(cr), fierro, "cuerpo", rot=(R90, 0, 0), mat="chapa")
    for k in range(9):
        a = k * math.tau / 9 + 0.2; R_ = 0.29 if k % 4 else 0.17; tubo([tuple(cr), tuple(cr + V((math.cos(a) * R_, -0.015 * (k % 3), math.sin(a) * R_ * 0.87)))], 0.005, tubo_metro, "cuerpo", mat="cromo", n=1, lados=4)
    tubo([(-0.28, -2.42, 1.5), (-0.34, -2.46, 1.1), (-0.3, -2.5, 0.8)], 0.016, tubo_metro, "cuerpo", mat="cromo", n=2, lados=6); box((-0.24, -2.54, 0.79), (0.16, 0.12, 0.018), "#26282a", "cuerpo", bev=0.005, mat="plastico")
    tubo([(0.0, -2.36, 1.53), (0.03, -2.43, 1.46), (0.04, -2.5, 1.39)], 0.02, "#3a2c20", "cuerpo", mat="cuero", n=2, lados=5)
    # una cama para tres: las tres fichas colgadas a los pies y, debajo, las bolsas con lo de cada uno
    for i in range(3):
        x = (i - 1) * 0.29; z = 1.31 - 0.03 * (i % 2); g_ = (0.12, 0.1 * (i - 1), 0); box((x, 2.42, z), (0.23, 0.014, 0.31), ("#7a5a34", "#5b6468", "#6a4a2e")[i], "cuerpo", rot=g_, bev=0.004, mat="plastico"); box((x, 2.433, z - 0.015), (0.2, 0.012, 0.26), "#d9d3c0", "cuerpo", rot=g_, bev=0.002, mat="lona"); box((x, 2.442, z + 0.135), (0.1, 0.02, 0.035), tubo_metro, "cuerpo", rot=g_, bev=0.004, mat="cromo")
        for k in range(4): box((x - 0.02 * (k % 2), 2.441, z + 0.07 - k * 0.045), (0.14 - 0.03 * (k % 3), 0.004, 0.008), "#4a4a50", "cuerpo", rot=g_, bev=0, mat="plastico")
        g = F(12); y = -0.75 + i * 0.62; bx = 0.12 * (1 - 2 * (i % 2)); g.esf((bx, y, 1.1), (0.13, 0.17, 0.17)); g.esf((bx + 0.06, y + 0.08, 1.02), (0.13, 0.12, 0.1)); g.esf((bx - 0.07, y - 0.07, 1.05), (0.1, 0.13, 0.12)); g.tubo([(bx, y, 1.24), (bx, y, 1.36)], [0.06, 0.03]); L.blando("pert%d" % i, g, (lambda c1, c2: lambda p, n: mezcla(c1, c2, ss(-0.2, 0.4, nz(p * 9))))(*(("#8fa0a2", "#5c6a6c"), ("#a8a08a", "#6f6754"), ("#7c8a74", "#4c5646"))[i]), r_fijo("cuerpo"), tris=300, voxel=0.014, suav=1, mat="lona", pliegue=L.pliegues(0.02, 14, 7)); tubo([(bx, y, 1.34), (bx * 0.8, y, 1.48)], 0.012, "#3a352c", "cuerpo", mat="soga", n=1, lados=5)
    # sondas: cuatro látigos de goma con una aguja gruesa que brilla
    for i in range(4):
        a, b, c, d = P_("sa%d" % i), P_("sb%d" % i), P_("sc%d" % i), V(PU["sc%d" % i]); rg = r_auto(["sa%d" % i, "sb%d" % i, "sc%d" % i], 0.06); tubo([a, a.lerp(b, 0.5) + V((0.03, 0.03, 0)), b, b.lerp(c, 0.5), c, c.lerp(d, 0.75)], 0.021, lambda p, n: mezcla("#8c8a62", "#54382c", ss(-0.1, 0.5, nz(p * 12))), "sa%d" % i, mat="goma", n=2, lados=5, regla=rg)
        e_ = c.lerp(d, 0.75); cy2(0.032, 0.09, tuple(e_), "#a9552c", "sc%d" % i, rot=tuple(hacia(d - c)), mat="plastico"); pieza(F(7).cil(tuple(e_), tuple(d + (d - c) * 0.35), 0.014, 0.002), "#e6ebe8", "sc%d" % i, "cromo", liso=True, prio=1.4)
