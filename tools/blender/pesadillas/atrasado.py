# EL ATRASADO — oficinista que corre en cuatro patas con las rodillas al revés. La mano derecha está fundida con el maletín, que usa de mazo. 1,9 m erguido.
from comun import *
HU = {"hips": (None, (0, -0.42, 1.0)), "sp": ("hips", (0, -0.2, 1.2)), "pe": ("sp", (0, 0.1, 1.32)), "cu": ("pe", (0, 0.34, 1.36)), "ca": ("cu", (0, 0.5, 1.4)), "cor": ("pe", (0, 0.33, 1.24)), "cre": ("pe", (0.06, 0.3, 1.22))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("pe", (s * 0.2, 0.2, 1.32)); HU["el" + n] = ("sh" + n, (s * 0.34, 0.1, 0.76)); HU["wr" + n] = ("el" + n, (s * 0.3, 0.36, 0.2))
    HU["th" + n] = ("hips", (s * 0.12, -0.42, 0.97)); HU["kn" + n] = ("th" + n, (s * 0.2, -0.82, 0.6)); HU["an" + n] = ("kn" + n, (s * 0.19, -0.52, 0.12))
PU = {"ca": (0, 0.66, 1.42), "cor": (0, 0.42, 0.75), "cre": (0.07, 0.36, 0.85), "wrL": (-0.3, 0.46, 0.03), "wrR": (0.3, 0.5, 0.06), "anL": (-0.19, -0.36, 0.02), "anR": (0.19, -0.36, 0.02)}
TRIS = 0.85


def arma():
    pel = carne("#a99d92", "#6a5960", sem=3, suelo=0.12); ab = L.pliegues(0.012, 16, 6)
    cam = tela("#a9a89c", "#77766c", mancha="#2a1012", cuanto=0.75, sem=1); cha = tela("#2c3038", "#191b20", cuanto=0.6, sem=2); pan = tela("#2a2d34", "#17191d", sem=3)
    # camisa: espalda arqueada como de perro flaco, con las costillas y las vértebras marcadas
    f = F(16); f.tubo([(0, -0.45, 0.98), (0, -0.22, 1.16), (0, 0.08, 1.28), (0, 0.28, 1.32)], [0.135, 0.12, 0.17, 0.13]); f.tubo([(-0.2, 0.2, 1.32), (0, 0.18, 1.37), (0.2, 0.2, 1.32)], 0.09); f.esf((0, 0.1, 1.2), (0.17, 0.2, 0.14))
    for k in range(9): y = -0.42 + k * 0.085; z = 1.085 + 0.3 * math.sin((k + 1.2) / 10.5 * math.pi * 0.62) ; f.esf((0, y - 0.02, z), (0.022, 0.028, 0.032))
    for s in (1, -1):
        for k in range(4): f.tubo([(0, 0.2 - k * 0.1, 1.4 - k * 0.025), (s * 0.16, 0.22 - k * 0.1, 1.27 - k * 0.02), (s * 0.08, 0.27 - k * 0.1, 1.12)], 0.017)
        f.tubo([P_("sh" + "LR"[s > 0]) + V((-s * 0.06, 0, 0.02)), P_("sh" + "LR"[s > 0]), P_("sh" + "LR"[s > 0]).lerp(P_("el" + "LR"[s > 0]), 0.62)], [0.08, 0.072, 0.052])
    f.toro((0, 0.36, 1.37), 0.062, 0.018, rot=Euler((-1.1, 0, 0)))
    L.blando("camisa", f, cam, r_auto(["hips", "sp", "pe", "shL", "shR"], 0.05), tris=2100, voxel=0.0085, suav=3, pliegue=L.pliegues(0.006, 20, 9), mat="tela")
    # vestón reventado por la espalda: solo quedan dos faldones
    for s in (1, -1):
        g = F(); Q = [(s * 0.1, 0.22, 1.41), (s * 0.15, 0.0, 1.37), (s * 0.16, -0.2, 1.26), (s * 0.16, -0.42, 1.05), (s * 0.19, -0.62, 0.86)]; g.loft(Q, [(0.17, 0.016), (0.2, 0.018), (0.17, 0.016), (0.16, 0.014), (0.07, 0.008)], 0.004, arriba=(s * 0.8, 0, 1))
        L.rigido("veston%d" % s, g, cha, r_auto(["hips", "sp", "pe"], 0.06), tris=240, mat="lona"); n = "LR"[s > 0]
        h = F(12); h.tubo([P_("sh" + n) + V((-s * 0.05, 0, 0.05)), P_("sh" + n) + V((s * 0.015, 0, 0)), P_("sh" + n).lerp(P_("el" + n), 0.36)], [0.085, 0.086, 0.07]); L.blando("hombro" + n, h, cha, r_auto(["pe", "sh" + n], 0.04), tris=300, voxel=0.008, suav=2, pliegue=ab, mat="lona")
        jirones("m" + n, [P_("sh" + n).lerp(P_("el" + n), 0.3) + V((-0.05, 0.05, 0)), P_("sh" + n).lerp(P_("el" + n), 0.34) + V((0.06, 0, 0)), P_("sh" + n).lerp(P_("el" + n), 0.3) + V((0, -0.06, 0))], 0.14, cha, "sh" + n, ancho=0.035, n=4, sem=3 + s)
        # brazo larguísimo
        a = F(12); e1, w1 = P_("el" + n), P_("wr" + n); a.tubo([P_("sh" + n).lerp(e1, 0.5), e1, e1.lerp(w1, 0.35), w1], [0.047, 0.044, 0.042, 0.029]); a.esf(tuple(e1 + V((s * 0.01, -0.02, 0))), 0.048)
        if s < 0: mano(a, w1, (0, 0.55, -1), (-0.1, 1, 0.4), s, 1.35, 1.6, 0.15, garra=True)
        else:   # la mano derecha se perdió dentro del asa: carne derretida sobre el cuero
            a.tubo([w1, w1 + V((0, 0.02, -0.02))], 0.045)
            for k in range(5): a.tubo([w1 + V((0, 0.0, 0.0)), w1 + V(((k - 2) * 0.03, 0.07, -0.05)), w1 + V(((k - 2) * 0.055, 0.07 + 0.02 * (k % 2), -0.16 - 0.03 * (k % 3)))], [0.03, 0.022, 0.007])
        L.blando("brazo" + n, a, pel, r_auto(["sh" + n, "el" + n, "wr" + n], 0.035), tris=820, voxel=0.0065, suav=2, mat="carne", prio=1.1)
        # pierna con la rodilla al revés, pantalón rajado bajo la rodilla
        t, k_, an = P_("th" + n), P_("kn" + n), P_("an" + n); q = F(14); q.tubo([t + V((-s * 0.02, 0.02, 0.03)), t.lerp(k_, 0.5) + V((0, 0.02, 0.02)), k_, k_.lerp(an, 0.35)], [0.11, 0.085, 0.062, 0.055]); q.esf(tuple(k_ + V((0, -0.02, 0.01))), 0.062); q.tubo([(0, -0.5, 1.02), (0, -0.4, 1.07), (s * 0.08, -0.36, 1.06)], 0.135)
        L.blando("pierna" + n, q, pan, r_auto(["hips", "th" + n, "kn" + n], 0.04), tris=620, voxel=0.0085, suav=3, pliegue=ab, mat="tela")
        c = F(12); c.tubo([k_.lerp(an, 0.2), k_.lerp(an, 0.6), an], [0.042, 0.032, 0.03]); L.blando("canilla" + n, c, pel, r_auto(["kn" + n, "an" + n], 0.03), tris=200, voxel=0.0065, suav=2, mat="carne")
        jirones("p" + n, [k_.lerp(an, 0.36) + V((-0.05, 0.04, 0)), k_.lerp(an, 0.38) + V((0.05, 0.03, 0)), k_.lerp(an, 0.36) + V((0, -0.06, 0))], 0.12, pan, "kn" + n, ancho=0.035, n=4, sem=7 + s); zapato("an" + n, an, col="#2b1d16")
    # cuello estirado y cabeza hacia adelante
    g = F(12); g.tubo([(0, 0.26, 1.33), (0, 0.4, 1.37), (0, 0.52, 1.4)], [0.062, 0.05, 0.05])
    for k in range(5): g.tubo([((k - 2) * 0.026, 0.3, 1.29 + 0.01 * abs(k - 2)), ((k - 2) * 0.018, 0.5, 1.34)], 0.01)
    L.blando("cuello", g, pel, r_auto(["pe", "cu", "ca"], 0.03), tris=300, voxel=0.0065, suav=2, mat="carne")
    cabeza("cara", "ca", (0, 0.6, 1.42), (-0.12, 0.12, 0), 1.12, carne("#b5a89b", "#6d5a5c", sem=9), "#241d18", boca=1.0, tris=1500, largo=1.12, ojo="#d9c9a0")
    # corbata, credencial con cinta y reloj
    co = tela("#6a1f24", "#3c1216", cuanto=0.4, sem=6); box((0, 0.395, 1.3), (0.045, 0.035, 0.045), co, "pe", bev=0.012, mat="tela"); pieza(F().loft([(0, 0.4, 1.29), (0.01, 0.42, 1.1), (-0.01, 0.43, 0.85), (0.0, 0.43, 0.74)], [(0.035, 0.012), (0.06, 0.012), (0.085, 0.01), (0.006, 0.006)], 0.003, arriba=(0, 1, 0)), co, "cor", "tela", liso=True)
    for s in (1, -1): tubo([(s * 0.07, 0.27, 1.42), (0.06 + s * 0.02, 0.36, 1.2), (0.07, 0.385, 0.98)], 0.005, "#2d4a6a", "cre", mat="nailon", n=3, lados=4)
    box((0.07, 0.39, 0.92), (0.075, 0.006, 0.11), lambda p, n: "#c9c4b4" if p.z < 0.955 else "#35506e", "cre", bev=0.003, mat="plastico"); box((0.07, 0.395, 0.935), (0.03, 0.004, 0.036), "#6b5a50", "cre", bev=0.002, mat="plastico")
    # el maletín: cuero, cantoneras y broches, abollado
    M = Euler((0.25, 0.05, 0.2)); c = V((0.31, 0.44, 0.12)); W = lambda x, y, z: c + M.to_matrix() @ V((x, y, z)); cu = lambda p, n: mezcla(mezcla("#5a3520", "#2c180f", ss(-0.3, 0.4, nz(p * 9))), "#180a0a", 0.7 * ss(0.15, 0.35, nz(p * 5 + V((3, 0, 0)))))
    box(tuple(W(0, 0.02, 0)), (0.13, 0.44, 0.32), cu, "wrR", rot=tuple(M), bev=0.025, mat="cuero", prio=1.2); box(tuple(W(0, 0.02, 0.045)), (0.145, 0.45, 0.02), "#1d120c", "wrR", rot=tuple(M), bev=0.006, mat="cuero")
    for y in (-0.19, 0.23):
        for z in (-0.15, 0.15): box(tuple(W(0, y, z)), (0.142, 0.05, 0.05), "#8d7a4a", "wrR", rot=tuple(M), bev=0.012, mat="cromo")
    for y in (-0.08, 0.12): box(tuple(W(0.068, y, 0.045)), (0.02, 0.04, 0.05), "#a08a50", "wrR", rot=tuple(M), bev=0.005, mat="cromo")
