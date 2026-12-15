# LA SIRENA — altísima, en punta de pies; el cuello termina en un embudo de hueso como megáfono y las costillas abiertas son la rejilla del parlante. 2,6 m.
from comun import *
HU = {"hips": (None, (0, -0.02, 1.36)), "sp": ("hips", (0, -0.06, 1.58)), "pe": ("sp", (0, -0.03, 1.82)), "cu": ("pe", (0, 0.0, 2.1)), "cu2": ("cu", (0, 0.05, 2.26)), "em": ("cu2", (0, 0.12, 2.4)), "coL": ("pe", (-0.05, 0.12, 1.86)), "coR": ("pe", (0.05, 0.12, 1.86))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("pe", (s * 0.19, -0.03, 2.03)); HU["el" + n] = ("sh" + n, (s * 0.28, -0.08, 1.52)); HU["wr" + n] = ("el" + n, (s * 0.26, 0.06, 1.02))
    HU["th" + n] = ("hips", (s * 0.1, -0.02, 1.32)); HU["kn" + n] = ("th" + n, (s * 0.11, 0.06, 0.78)); HU["an" + n] = ("kn" + n, (s * 0.11, -0.05, 0.25))
PU = {"em": (0, 0.5, 2.46), "wrL": (-0.25, 0.1, 0.68), "wrR": (0.25, 0.1, 0.68), "anL": (-0.11, 0.05, 0.0), "anR": (0.11, 0.05, 0.0), "coL": (-0.16, 0.1, 1.7), "coR": (0.16, 0.1, 1.7)}
TRIS = 0.9


def arma():
    pel = carne("#b9aca2", "#7b6a70", lividez="#453a52", sem=6, suelo=0.2)
    f = F(16); f.tubo([(0, -0.02, 1.3), (0, -0.06, 1.5), (0, -0.07, 1.66)], [0.115, 0.075, 0.09]); f.esf((0, -0.02, 1.36), (0.135, 0.09, 0.08)); f.esf((0, -0.1, 1.86), (0.15, 0.075, 0.22)); f.tubo([(-0.19, -0.03, 2.03), (0, -0.05, 2.07), (0.19, -0.03, 2.03)], [0.055, 0.062, 0.055])
    for k in range(13): z = 1.32 + k * 0.066; f.esf((0, -0.12 - 0.05 * math.sin(k / 12 * math.pi), z), (0.02, 0.026, 0.026))
    L.blando("torso", f, pel, r_auto(["hips", "sp", "pe", "shL", "shR"], 0.05), tris=1350, voxel=0.0085, suav=3, mat="carne")
    # costillas abiertas hacia afuera y, adentro, el cono del parlante
    for s in (1, -1):
        n = "LR"[s > 0]
        for k in range(7):
            z = 2.0 - k * 0.06; w = 0.17 - 0.008 * abs(k - 2); tubo([(s * 0.05, -0.12, z), (s * w, -0.06, z - 0.01), (s * (w + 0.03), 0.07, z - 0.03), (s * 0.12, 0.175, z - 0.045), (s * 0.06, 0.2, z - 0.04)], 0.0125, hueso, "pe", mat="hueso", n=3, lados=6, regla=r_auto(["pe", "co" + n], 0.05))
    M = Euler((-R90, 0, 0)); cono = lambda p, n: mezcla(mezcla("#4a1a1e", "#16080a", ss(0.13, 0.03, math.hypot(p.x, p.z - 1.83))), "#7d3a36", 0.5 * ss(0.4, 0.9, math.sin(math.hypot(p.x, p.z - 1.83) * 260)))
    pieza(F().torno([(0.0, -0.06), (0.03, -0.055), (0.035, -0.04), (0.07, 0.0), (0.12, 0.05), (0.128, 0.052), (0.125, 0.06), (0.1, 0.02), (0.04, -0.07), (0, -0.07)][::-1], c=(0, 0.02, 1.83), n=22, esc=(1, 1.35), rot=M), cono, "pe", "carne", liso=True, prio=1.2)
    # cuello: tendones y tráquea
    g = F(12); g.tubo([(0, -0.03, 2.04), (0, 0.0, 2.16), (0, 0.05, 2.28), (0, 0.13, 2.4)], [0.062, 0.04, 0.042, 0.06])
    for k in range(6): a = k * 1.047; g.tubo([(math.sin(a) * 0.07, -0.03 + math.cos(a) * 0.05, 2.03), (math.sin(a + 0.4) * 0.036, 0.0 + math.cos(a + 0.4) * 0.036, 2.17), (math.sin(a + 0.8) * 0.055, 0.12 + math.cos(a + 0.8) * 0.03, 2.4)], 0.012)
    L.blando("cuello", g, pel, r_auto(["pe", "cu", "cu2", "em"], 0.035), tris=560, voxel=0.0065, suav=2, mat="carne")
    # el embudo de hueso: campana abierta al frente con el borde astillado, y la garganta roja al fondo (punto débil)
    c = V((0, 0.1, 2.42)); R = Euler((-R90 + 0.1, 0, 0))
    per = [(0, -0.05), (0.05, -0.045), (0.062, 0.0), (0.066, 0.08), (0.085, 0.17), (0.13, 0.27), (0.21, 0.36), (0.262, 0.4), (0.268, 0.41), (0.258, 0.412), (0.2, 0.372), (0.12, 0.285), (0.072, 0.18), (0.05, 0.1), (0, 0.095)]
    def borde(p, *a): an = math.atan2(p.y, p.x); k = max(0, p.z - 0.3) / 0.11; return V((p.x, p.y, p.z)) * 1 + V((0, 0, k * (0.03 * math.sin(an * 7) + 0.025 * math.sin(an * 13 + 1) + 0.03 * math.sin(an * 3 + 2))))
    g = F().torno(per, n=30, esc=(1, 1.06))
    for v in g.bm.verts: v.co = borde(v.co)
    bmesh.ops.transform(g.bm, matrix=Matrix.Translation(c) @ R.to_matrix().to_4x4(), verts=g.bm.verts); Ri = R.to_matrix().inverted()
    def embudo(p, n): q = Ri @ (p - c); r = math.hypot(q.x, q.y); b = mezcla(hueso(p, n), "#5c4a38", 0.5 * ss(0.0, 0.5, nz(V((math.atan2(q.y, q.x) * 5, q.z * 4, 1))))); d = (R.to_matrix() @ V((-q.x, -q.y, 0))).dot(n); return mezcla(b, "#4a0f12", ss(0.2, 0.05, r) * (d > 0)) if d > 0 else b
    L.duro("embudo", g, embudo, r_fijo("em"), liso=True, mat="hueso", prio=1.5); sph((0, 0.215, 2.43), (0.047, 0.03, 0.047), "#b03a2a", "em", mat="carne", seg=12)
    f = F(12)   # lo que queda de cara: piel tirada por encima del embudo, con los ojos cosidos
    f.tubo([(0, 0.06, 2.46), (0, 0.16, 2.505), (0, 0.27, 2.53)], [0.06, 0.05, 0.03]); f.esf((0, 0.08, 2.43), (0.085, 0.09, 0.085))
    for s in (1, -1): f.tubo([(s * 0.03, 0.1, 2.5), (s * 0.075, 0.22, 2.5), (s * 0.12, 0.33, 2.55)], [0.04, 0.026, 0.008]); f.tubo([(s * 0.06, 0.05, 2.38), (s * 0.085, 0.2, 2.36), (s * 0.13, 0.31, 2.3)], [0.04, 0.024, 0.008])
    L.blando("cara", f, pel, r_fijo("em"), tris=620, voxel=0.0065, suav=3, mat="carne")
    for s in (1, -1): tubo([(s * 0.02, 0.16, 2.552), (s * 0.065, 0.15, 2.53)], 0.006, "#150c0c", "em", mat="soga", n=1)
    h = F(12)   # pelo largo y mojado por la espalda
    random.seed(4)
    for k in range(13): a = (k - 6) / 6 * 1.5; x = math.sin(a) * 0.085; h.tubo([(x * 0.6, 0.08, 2.5), (x, 0.0, 2.46), (x * 1.25, -0.07, 2.3), (x * 1.5, -0.12 - 0.02 * random.random(), 2.1 - 0.2 * random.random())], [0.026, 0.026, 0.016, 0.004])
    L.blando("pelo", h, lambda p, n: mezcla("#17120f", "#322a22", 0.5 + 0.5 * nz(V((p.x * 70, p.y * 30, p.z * 6)))), r_auto(["em", "cu2", "cu", "pe"], 0.04), tris=560, voxel=0.0075, suav=2, mat="pelo")
    for s in (1, -1):
        n = "LR"[s > 0]; S_, E_, W_ = P_("sh" + n), P_("el" + n), P_("wr" + n); a = F(12); a.tubo([S_, S_.lerp(E_, 0.45), E_, E_.lerp(W_, 0.3), W_], [0.054, 0.034, 0.034, 0.033, 0.022]); mano(a, W_, (0, 0.12, -1), (s, 0, 0), s, 1.5, 2.2, 0.12, garra=True)
        L.blando("brazo" + n, a, pel, r_auto(["sh" + n, "el" + n, "wr" + n], 0.03), tris=820, voxel=0.0065, suav=2, mat="carne", prio=1.1); k, an = P_("kn" + n), P_("an" + n)
        q = F(12); q.tubo([P_("th" + n), P_("th" + n).lerp(k, 0.45), k, k.lerp(an, 0.3) + V((0, -0.015, 0)), an], [0.062, 0.05, 0.042, 0.042, 0.027]); q.esf(tuple(k + V((0, 0.015, 0))), 0.04); q.tubo([an + V((0, -0.015, 0)), an + V((0, 0.02, -0.1)), (an.x, 0.015, 0.06), (an.x, 0.06, 0.022)], [0.034, 0.029, 0.032, 0.026])
        for j in range(4): q.tubo([(an.x + (j - 1.5) * 0.017, 0.04, 0.03), (an.x + (j - 1.5) * 0.024, 0.085, 0.012)], [0.014, 0.008])
        L.blando("pierna" + n, q, pel, r_auto(["th" + n, "kn" + n, "an" + n], 0.03), tris=700, voxel=0.0065, suav=2, mat="carne")
    # vestido de fiesta hecho tiras, y un cable de parlante que le cuelga de la espalda
    T = tela("#3d2a38", "#1d141c", cuanto=0.5, suelo=0.3, sem=5); v = F(); v.falda(0.86, 1.46, (0.235, 0.19), (0.15, 0.105), -math.pi, math.pi, grosor=0.012, ondas=(9, 0.004, 0.03), cy=-0.03, n=34, m=6, irreg=0.07)
    L.rigido("vestido", v, T, r_auto(["hips", "thL", "thR"], 0.07), tris=640, mat="tela"); jirones("ved", [(-0.17, 0.08, 0.9), (0, 0.15, 0.9), (0.17, 0.08, 0.9), (0.16, -0.12, 0.9), (0, -0.2, 0.9), (-0.16, -0.12, 0.9)], 0.4, T, "hips", ancho=0.06, n=10, sem=3, regla=r_auto(["hips", "thL", "thR"], 0.07))
    tubo([(0, -0.17, 1.95), (0.1, -0.22, 1.7), (-0.04, -0.2, 1.45), (0.06, -0.21, 1.1), (0.05, -0.2, 0.8)], 0.008, "#141416", "sp", mat="goma", n=4, lados=5); tubo([(0, -0.17, 1.95), (-0.09, -0.2, 1.75), (0.02, -0.19, 1.5), (-0.07, -0.2, 1.25)], 0.008, "#5a1d1a", "sp", mat="goma", n=4, lados=5)
