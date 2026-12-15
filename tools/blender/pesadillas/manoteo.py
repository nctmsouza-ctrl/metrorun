# EL MANOTEO — chico, encorvado, con cuatro brazos larguísimos y una capucha de piel sin cara: solo un tajo. Lleva un atado de cosas robadas en la espalda. 0,9 m.
from comun import *
HU = {"hips": (None, (0, -0.1, 0.4)), "pe": ("hips", (0, 0.04, 0.62)), "cu": ("pe", (0, 0.17, 0.74)), "ca": ("cu", (0, 0.25, 0.78)), "bul": ("pe", (0, -0.16, 0.72))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("pe", (s * 0.16, 0.1, 0.7)); HU["el" + n] = ("sh" + n, (s * 0.42, 0.06, 0.62)); HU["wr" + n] = ("el" + n, (s * 0.4, 0.42, 0.3))
    HU["sb" + n] = ("pe", (s * 0.14, 0.02, 0.6)); HU["eb" + n] = ("sb" + n, (s * 0.4, -0.1, 0.46)); HU["wb" + n] = ("eb" + n, (s * 0.42, 0.2, 0.1))
    HU["th" + n] = ("hips", (s * 0.09, -0.1, 0.38)); HU["kn" + n] = ("th" + n, (s * 0.19, 0.1, 0.32)); HU["an" + n] = ("kn" + n, (s * 0.16, -0.1, 0.08))
PU = {"ca": (0, 0.36, 0.84), "bul": (0, -0.3, 0.95), "wrL": (-0.38, 0.62, 0.24), "wrR": (0.38, 0.62, 0.24), "wbL": (-0.42, 0.36, 0.02), "wbR": (0.42, 0.36, 0.02), "anL": (-0.16, 0.06, 0.0), "anR": (0.16, 0.06, 0.0)}


def arma():
    pel = carne("#a3907f", "#6a5048", sem=14, suelo=0.1); T = tela("#5a4632", "#33271c", sem=3, suelo=0.2)
    f = F(14); f.tubo([(0, -0.12, 0.38), (0, -0.06, 0.52), (0, 0.04, 0.64), (0, 0.1, 0.68)], [0.1, 0.095, 0.12, 0.1]); f.tubo([(-0.15, 0.09, 0.7), (0, 0.07, 0.73), (0.15, 0.09, 0.7)], 0.052)
    for s in (1, -1):
        for k in range(4): f.tubo([(s * 0.03, -0.06 + k * 0.01, 0.7 - k * 0.05), (s * 0.12, 0.05, 0.64 - k * 0.045), (s * 0.04, 0.14, 0.58 - k * 0.04)], 0.012)
    L.blando("torso", f, pel, r_auto(["hips", "pe", "shL", "shR", "sbL", "sbR"], 0.04), tris=800, voxel=0.0075, suav=3, mat="carne")
    # capucha de piel que cae sobre los hombros, sin cara: un tajo
    g = F(14); g.esf((0, 0.26, 0.82), (0.098, 0.115, 0.108)); g.tubo([(0, 0.2, 0.86), (0, 0.12, 0.93), (0, 0.04, 0.95)], [0.075, 0.045, 0.012]); g.tubo([(0, 0.2, 0.76), (0, 0.1, 0.72)], [0.095, 0.1])
    for s in (1, -1): g.tubo([(s * 0.08, 0.22, 0.8), (s * 0.12, 0.12, 0.74), (s * 0.15, 0.06, 0.68)], [0.04, 0.035, 0.014])
    def tajo(p): d = abs((p.z - 0.81) - 0.55 * p.x); k = math.exp(-(d / 0.013) ** 2) * ss(0.085, 0.05, abs(p.x)) * (p.y > 0.28); return p - V((0, 0.05 * k, 0))
    def capu(p, n): c = mezcla(pel(p, n), "#3d2a26", 0.6 * ss(0.0, 0.5, nz(p * 10 + V((1, 1, 1))))); d = abs((p.z - 0.81) - 0.55 * p.x); return mezcla(c, "#1a0507", ss(0.024, 0.012, d) * ss(0.1, 0.06, abs(p.x)) * (p.y > 0.28))
    L.blando("capucha", g, capu, r_auto(["pe", "cu", "ca"], 0.04), tris=1000, voxel=0.0055, suav=2, post=tajo, pliegue=L.pliegues(0.006, 22, 14), mat="carne", prio=1.4)
    for k in range(6): x = -0.055 + k * 0.022; z = 0.81 + 0.55 * x; pieza(F(4).cil((x, 0.35, z + 0.016), (x + 0.004, 0.36, z - 0.012), 0.006, 0.001), hueso, "ca", "hueso")
    for s in (1, -1):
        n = "LR"[s > 0]
        for p_, w, d in (("", 0.036, (0, 1, -0.35)), ("b", 0.032, (0, 0.9, -0.6))):
            a, b, c = P_(("sh" if not p_ else "sb") + n), P_(("el" if not p_ else "eb") + n), P_(("wr" if not p_ else "wb") + n); q = F(12); q.tubo([a + V((-s * 0.03, 0, 0)), a.lerp(b, 0.5), b, b.lerp(c, 0.4), c], [w * 1.25, w * 0.85, w * 0.9, w * 0.8, w * 0.55]); mano(q, c, d, (0, 0.3, 1), -s, 1.1, 1.75, 0.2, garra=True)
            L.blando("brazo" + p_ + n, q, pel, r_auto([("sh" if not p_ else "sb") + n, ("el" if not p_ else "eb") + n, ("wr" if not p_ else "wb") + n], 0.025), tris=520, voxel=0.006, suav=2, mat="carne")
        t, k_, an = P_("th" + n), P_("kn" + n), P_("an" + n); q = F(12); q.tubo([t, k_, k_.lerp(an, 0.5), an], [0.07, 0.048, 0.035, 0.028]); q.tubo([an, (an.x, an.y + 0.06, 0.025), (an.x, an.y + 0.13, 0.015)], [0.03, 0.026, 0.016]); L.blando("pierna" + n, q, pel, r_auto(["hips", "th" + n, "kn" + n, "an" + n], 0.03), tris=300, voxel=0.0065, suav=2, mat="carne")
    v = F(); v.falda(0.24, 0.46, (0.17, 0.17), (0.115, 0.12), -math.pi, math.pi, grosor=0.012, ondas=(7, 0.004, 0.02), cy=-0.09, n=26, m=4, irreg=0.05); L.rigido("trapo", v, T, r_auto(["hips", "thL", "thR"], 0.05), tris=300, mat="lona")
    # el atado: sábana anudada llena de cosas, monedas cosidas y lo que asoma
    b = F(16); b.esf((0, -0.24, 0.78), (0.2, 0.17, 0.19)); b.esf((0.08, -0.3, 0.86), (0.12, 0.11, 0.12)); b.esf((-0.1, -0.22, 0.68), (0.12, 0.12, 0.11)); b.tubo([(0, -0.18, 0.96), (0.02, -0.14, 1.02)], [0.05, 0.03]); b.tubo([(0.02, -0.14, 1.0), (0.1, -0.12, 1.04)], [0.025, 0.012]); b.tubo([(0.02, -0.14, 1.0), (-0.07, -0.15, 1.05)], [0.025, 0.012])
    raya = lambda p, n, c: mezcla(c, "#7a3b34", 0.75) if math.sin((p.x * 0.7 + p.z) * 85) > 0.55 else c
    L.blando("atado", b, tela("#a39a86", "#6e6554", raya=raya, sem=8, suelo=0.1), r_fijo("bul"), tris=900, voxel=0.0075, suav=3, pliegue=L.pliegues(0.012, 15, 9), mat="lona", prio=1.2)
    for s in (1, -1): tubo([(s * 0.1, -0.16, 0.9), (s * 0.13, 0.02, 0.8), (s * 0.1, 0.16, 0.66), (0, 0.15, 0.56)], 0.017, "#6b4a2c", "pe", mat="soga", n=3, lados=5)
    cy2(0.035, 0.12, (-0.13, -0.28, 0.96), "#7d8a52", "bul", rot=(0.3, -0.4, 0), mat="pintura"); cy2(0.018, 0.14, (0.15, -0.2, 0.98), "#3a6a7a", "bul", rot=(0.2, 0.5, 0), mat="vidrio"); box((-0.02, -0.4, 0.83), (0.12, 0.05, 0.08), "#5b2b24", "bul", bev=0.012, mat="cuero", rot=(0.2, 0.2, 0)); aro(0.05, 0.007, (0.2, -0.27, 0.8), "#9a8a4a", "bul", rot=(0.4, R90, 0), mat="cromo", n=12)
    random.seed(9)
    for k in range(9): a = random.uniform(-1.4, 1.4); cy2(0.017, 0.005, (math.sin(a) * 0.15, 0.1 - abs(a) * 0.05, 0.5 + random.uniform(-0.03, 0.05)), "#b39a4e", "pe", rot=(R90, 0, -a), mat="cromo", bev=0)
