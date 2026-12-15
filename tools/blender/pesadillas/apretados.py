# LOS APRETADOS — tres pasajeros fundidos hombro con hombro y atravesados por un pasamanos del metro. 2,2 m; cuatro piernas para los tres.
# Cada cuerpo cuelga de su propio hueso (toL, toC, toR): si muere el del medio, el juego esconde una parte y quedan dos mitades cojas.
from comun import *
HU = {"hips": (None, (0, 0, 1.0)), "barra": ("hips", (0, 0, 1.46))}
for n, x, al in (("L", -0.42, -0.03), ("C", 0.0, 0.05), ("R", 0.42, 0.0)):
    HU["to" + n] = ("hips", (x, 0, 1.02 + al)); HU["pe" + n] = ("to" + n, (x, 0.0, 1.32 + al)); HU["cu" + n] = ("pe" + n, (x + 0.02, 0.03, 1.66 + al)); HU["ca" + n] = ("cu" + n, (x + 0.06, 0.06, 1.77 + al))
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("pe" + n, (s * 0.64, 0, 1.56)); HU["el" + n] = ("sh" + n, (s * 0.76, -0.02, 1.2)); HU["wr" + n] = ("el" + n, (s * 0.78, 0.14, 0.9))
for k, x in enumerate((-0.52, -0.2, 0.2, 0.52)):
    pa = "toL" if k < 2 else "toR"; y = (0.04, -0.04, 0.05, -0.03)[k]
    HU["th%d" % k] = (pa, (x, y, 0.96)); HU["kn%d" % k] = ("th%d" % k, (x * 1.04, y + 0.05, 0.52)); HU["an%d" % k] = ("kn%d" % k, (x * 1.08, y - 0.02, 0.1))
PU = {"caL": (-0.34, 0.08, 1.95), "caC": (0.08, 0.08, 2.05), "caR": (0.5, 0.08, 1.98), "barra": (0.9, 0, 1.46), "wrL": (-0.78, 0.2, 0.8), "wrR": (0.78, 0.2, 0.8)}
for k in range(4): PU["an%d" % k] = (HU["an%d" % k][1][0], HU["an%d" % k][1][1] + 0.14, 0.03)
TRIS = 0.6
TOR = {"L": ["toL", "peL", "cuL"], "C": ["toC", "peC", "cuC"], "R": ["toR", "peR", "cuR"]}


def arma():
    ab = L.pliegues(0.011, 15, 5); pel = carne(sem=2.0)
    ROPA = {"L": tela("#5b6470", "#343a44", sem=1), "C": tela("#7a5a34", "#4a3622", sem=2), "R": tela("#3f5046", "#26322c", sem=3)}
    for n, x, al in (("L", -0.42, -0.03), ("C", 0.0, 0.05), ("R", 0.42, 0.0)):   # tres torsos aplastados entre sí
        f = F(16); z = al; f.esf((x, 0, 1.02 + z), (0.2, 0.15, 0.15)); f.esf((x, 0.01, 1.2 + z), (0.21, 0.155, 0.2)); f.esf((x, 0, 1.42 + z), (0.245, 0.165, 0.2)); f.esf((x, -0.05, 1.54 + z), (0.2, 0.12, 0.11))
        f.tubo([(x - 0.2, 0, 1.55 + z), (x, -0.01, 1.6 + z), (x + 0.2, 0, 1.55 + z)], 0.075); f.toro((x + 0.012, 0.0, 1.63 + z), 0.072, 0.026, esc=(1, 1, 1.3))   # hombros y cuello de la ropa
        f.tubo([(x - 0.19, 0.02, 0.96 + z), (x, 0.06, 0.94 + z), (x + 0.19, 0.02, 0.96 + z)], 0.06)
        if n != "C":   # brazo de afuera, colgando
            s = -1 if n == "L" else 1; f.tubo([P_("sh" + n) + V((-s * 0.05, 0, 0.01)), P_("sh" + n) + V((s * 0.01, 0, -0.03)), P_("el" + n), P_("el" + n).lerp(P_("wr" + n), 0.85)], [0.085, 0.08, 0.062, 0.05])
        else:   # mangas del medio, alzadas hacia el fierro de arriba
            for s in (-1, 1): f.tubo([(x + s * 0.17, -0.02, 1.6 + z), (x + s * 0.25, -0.1, 1.82), (x + s * 0.2, -0.13, 2.02)], [0.072, 0.056, 0.046])
        reg = r_auto(TOR[n] + (["sh" + n, "el" + n, "wr" + n] if n != "C" else []), 0.05)
        L.blando("torso" + n, f, ROPA[n], reg, tris=1750, voxel=0.009, suav=4, pliegue=ab, mat="lona" if n == "C" else "tela")
        g = F(14); g.tubo([P_("cu" + n) + V((-0.02, -0.02, -0.06)), P_("cu" + n), P_("ca" + n)], [0.058, 0.05, 0.05])   # cuello quebrado
        for k in range(4): g.tubo([(x + (k - 1.5) * 0.03, 0.05, 1.58 + z), tuple(P_("ca" + n) + V(((k - 1.5) * 0.02, 0.03, 0.0)))], 0.011)
        L.blando("cuello" + n, g, pel, r_auto(["pe" + n, "cu" + n, "ca" + n], 0.03), tris=260, voxel=0.007, suav=2, mat="carne")
    # carne que los une: costura gruesa y húmeda entre cuerpo y cuerpo
    for s, a, b in ((-1, "L", "C"), (1, "R", "C")):
        f = F(12); x = s * 0.21
        for k in range(7): z = 1.0 + k * 0.095; f.tubo([(x - 0.09, 0.12 - 0.02 * (k % 2), z), (x, 0.165, z + 0.03 * (-1) ** k), (x + 0.09, 0.12, z + 0.02)], [0.016, 0.03, 0.016]); f.tubo([(x - 0.09, -0.1, z), (x, -0.16, z + 0.03), (x + 0.09, -0.1, z)], [0.016, 0.03, 0.016])
        f.tubo([(x, 0.14, 0.98), (x, 0.15, 1.3), (x, 0.11, 1.6)], [0.05, 0.055, 0.04]); f.tubo([(x, -0.13, 0.98), (x, -0.14, 1.3), (x, -0.1, 1.6)], 0.05)
        L.blando("union%d" % s, f, lambda p, n: mezcla(pel(p, n), "#4a1418", 0.5 + 0.4 * nz(p * 18)), r_auto(TOR[a][:2] + TOR[b][:2], 0.08), tris=620, voxel=0.008, suav=3, mat="carne")
    # cabezas: las tres caídas al mismo lado
    W1 = cabeza("caraL", "caL", P_("caL") + V((0.03, 0.02, 0.1)), (0.15, 0.5, -0.1), 1.06, carne(sem=1), "#3a2c20", boca=0.75, tris=900)
    cabeza("caraC", "caC", P_("caC") + V((0.03, 0.02, 0.1)), (0.1, 0.58, 0.12), 1.1, carne("#a8998c", "#66565a", sem=5), "#1c1a1a", boca=1.0, tris=950)
    cabeza("caraR", "caR", P_("caR") + V((0.03, 0.02, 0.1)), (0.22, 0.5, 0.0), 1.04, carne("#8f7a6a", "#553f3d", sem=7), "#5a5450", boca=0.6, tris=900)
    # manos
    for s, n in ((-1, "L"), (1, "R")):
        f = F(12); f.tubo([P_("el" + n).lerp(P_("wr" + n), 0.75), P_("wr" + n)], [0.036, 0.032]); mano(f, P_("wr" + n), (0, 0.35, -1), (s, 0.1, 0), s, 1.25, 1.35, 0.35)
        L.blando("mano" + n, f, pel, r_auto(["el" + n, "wr" + n], 0.03), tris=420, voxel=0.006, suav=2, mat="carne", prio=1.1)
    f = F(12)
    for s in (-1, 1): f.tubo([(s * 0.21, -0.12, 1.98), (s * 0.19, -0.13, 2.09)], [0.036, 0.03]); mano(f, (s * 0.19, -0.13, 2.07), (0.02, 0.25, 1), (0, -1, 0.2), s, 1.15, 1.2, 0.85)
    L.blando("manosC", f, pel, r_fijo("peC"), tris=560, voxel=0.006, suav=2, mat="carne")
    # piernas y zapatos
    PANT = [tela("#33363d", "#1f2126", sem=4), tela("#4a4238", "#2a2520", sem=5), tela("#38404a", "#20252c", sem=6), tela("#2e2c2c", "#1a1919", sem=7)]
    for k in range(4):
        th, kn, an = P_("th%d" % k), P_("kn%d" % k), P_("an%d" % k); f = F(14)
        f.tubo([th + V((0, 0, 0.05)), th.lerp(kn, 0.5), kn, kn.lerp(an, 0.5), an + V((0, 0, 0.05))], [0.115, 0.1, 0.076, 0.072, 0.062]); f.esf(tuple(kn + V((0, 0.03, 0))), 0.06)
        L.blando("pierna%d" % k, f, PANT[k], r_auto(["th%d" % k, "kn%d" % k, "an%d" % k] + (["toL"] if k < 2 else ["toR"]), 0.04), tris=560, voxel=0.009, suav=3, pliegue=L.pliegues(0.009, 17, 5, sem=k), mat="tela"); zapato("an%d" % k, an, col=("#2a1f18", "#1b1b1d", "#4a4a4c", "#241d19")[k])
    # el pasamanos: los atraviesa por el pecho, sube detrás y cruza por arriba
    tb = dict(mat="cromo", n=3, lados=8)
    tubo([(-0.95, 0.02, 1.4), (-0.4, 0.0, 1.45), (0.4, 0.0, 1.47), (0.98, -0.02, 1.54)], 0.021, tubo_metro, "barra", **tb)
    tubo([(-0.34, -0.2, 0.86), (-0.33, -0.21, 1.5), (-0.31, -0.2, 2.06), (-0.24, -0.14, 2.17), (0.0, -0.12, 2.19), (0.34, -0.12, 2.16), (0.52, -0.16, 2.02)], 0.019, tubo_metro, "barra", **tb)
    for q in ((-0.95, 0.02, 1.4), (0.98, -0.02, 1.54)): pieza(F(8).esf(q, 0.026), negra, "barra", "negra", liso=True)
    for x, n in ((-0.655, "L"), (0.655, "R")): L.blando("herida" + n, F(12).toro((x, 0.0, 1.44 if x < 0 else 1.5), 0.034, 0.02, rot=Euler((0, R90, 0))), negra, r_fijo("pe" + n), tris=120, voxel=0.006, suav=2, mat="negra")
    for x in (-0.12, 0.3):   # manillas de cuero que cuelgan del fierro
        aro(0.045, 0.009, (x, -0.12, 2.02), "#3a3a3c", "barra", rot=(0, 0, 0.3), mat="goma", esc=(1, 1, 1)); tubo([(x, -0.12, 2.18), (x, -0.12, 2.06)], 0.009, "#2a211b", "barra", mat="cuero", n=1)
    # la mochila por delante, como se lleva en el metro; tarjeta y bolsa
    box((0.0, 0.215, 1.27), (0.27, 0.13, 0.34), tela("#39465c", "#232b38", sem=8), "peC", bev=0.04, mat="lona", rot=(-0.06, 0, 0.03), prio=1.1); box((0.0, 0.285, 1.2), (0.2, 0.05, 0.15), tela("#2f3a4c", "#1d242f", sem=9), "peC", bev=0.018, mat="lona", rot=(-0.06, 0, 0.03))
    for s in (-1, 1): tubo([(s * 0.1, 0.2, 1.42), (s * 0.13, 0.14, 1.6), (s * 0.13, -0.03, 1.69)], 0.016, "#1f2124", "peC", mat="nailon", n=3, lados=4)
    tubo([(-0.02, 0.285, 1.41), (0.02, 0.29, 1.41)], 0.006, "#9a9ea2", "peC", mat="cromo", n=1)
    jirones("ruL", [(-0.62, 0.12, 0.98), (-0.42, 0.17, 0.95), (-0.24, 0.15, 0.96)], 0.2, ROPA["L"], "toL", n=5, sem=2); jirones("ruR", [(0.24, 0.15, 0.98), (0.42, 0.17, 0.96), (0.62, 0.1, 1.0)], 0.26, ROPA["R"], "toR", n=6, sem=3)
    jirones("ruE", [(0.6, -0.1, 0.98), (0.0, -0.17, 0.97), (-0.6, -0.1, 0.96)], 0.22, ROPA["C"], "hips", n=7, sem=4)
