# LA JAURÍA — perro callejero flaco, sin ojos, con el espinazo salido como sierra y la boca que se abre de lado a lado. El que manda arrastra una cadena (hueso cad). 0,7 m.
from comun import *
HU = {"hips": (None, (0, -0.3, 0.55)), "sp": ("hips", (0, -0.05, 0.57)), "pe": ("sp", (0, 0.2, 0.56)), "cu": ("pe", (0, 0.36, 0.6)), "ca": ("cu", (0, 0.5, 0.66)), "jaL": ("ca", (-0.025, 0.55, 0.65)), "jaR": ("ca", (0.025, 0.55, 0.65)), "ta": ("hips", (0, -0.4, 0.57)), "ta2": ("ta", (0, -0.57, 0.47)), "cad": ("cu", (0, 0.38, 0.52))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("pe", (s * 0.085, 0.22, 0.5)); HU["el" + n] = ("sh" + n, (s * 0.1, 0.14, 0.31)); HU["wr" + n] = ("el" + n, (s * 0.095, 0.2, 0.07))
    HU["th" + n] = ("hips", (s * 0.08, -0.32, 0.5)); HU["kn" + n] = ("th" + n, (s * 0.1, -0.24, 0.3)); HU["an" + n] = ("kn" + n, (s * 0.095, -0.42, 0.17))
PU = {"jaL": (-0.04, 0.78, 0.62), "jaR": (0.04, 0.78, 0.62), "ta2": (0, -0.74, 0.42), "cad": (0, -0.5, 0.02), "wrL": (-0.095, 0.25, 0.0), "wrR": (0.095, 0.25, 0.0), "anL": (-0.095, -0.36, 0.0), "anR": (0.095, -0.36, 0.0)}
TEX = 512


def arma():
    def pelaje(p, n):
        c = mezcla("#4a3c30", "#2a2320", ss(-0.2, 0.4, nz(V((p.x * 8, p.y * 8, p.z * 8))))); c = mezcla(c, "#8a6f5e", 0.8 * ss(0.12, 0.3, nz(p * 6 + V((3, 3, 1)))))   # sarna: piel pelada
        return mezcla(mezcla(c, "#14100e", 0.4 * ss(0.2, 0.6, nz(V((p.x * 90, p.y * 25, p.z * 90))))), "#4a1a18", 0.6 * ss(0.3, 0.45, nz(p * 9 + V((1, 7, 3)))))
    f = F(14); f.tubo([(0, -0.36, 0.53), (0, -0.18, 0.54), (0, 0.04, 0.5), (0, 0.22, 0.49)], [0.085, 0.052, 0.085, 0.095]); f.tubo([(0, 0.24, 0.53), (0, 0.38, 0.6), (0, 0.48, 0.65)], [0.085, 0.055, 0.05])
    for s in (1, -1):
        for k in range(6): y = 0.24 - k * 0.055; f.tubo([(s * 0.03, y, 0.585), (s * 0.085, y - 0.01, 0.5), (s * 0.045, y, 0.415)], 0.011)
        n = "LR"[s > 0]; a, b, c = (P_(q + n) for q in ("sh", "el", "wr")); f.tubo([a + V((-s * 0.02, 0.01, 0.04)), a, b, b.lerp(c, 0.5), c], [0.055, 0.048, 0.03, 0.021, 0.02]); f.tubo([c, (c.x, c.y + 0.045, 0.02)], [0.021, 0.024])
        a, b, c = (P_(q + n) for q in ("th", "kn", "an")); f.tubo([a + V((-s * 0.02, 0, 0.02)), a.lerp(b, 0.5), b, c, (c.x, c.y + 0.035, 0.05), (c.x, c.y + 0.085, 0.02)], [0.07, 0.055, 0.032, 0.02, 0.019, 0.023])
        for q in range(3): f.tubo([(c.x + (q - 1) * 0.014, c.y + 0.085, 0.018), (c.x + (q - 1) * 0.02, c.y + 0.125, 0.008)], [0.011, 0.004]); w = P_("wr" + n); f.tubo([(w.x + (q - 1) * 0.014, w.y + 0.05, 0.018), (w.x + (q - 1) * 0.02, w.y + 0.09, 0.008)], [0.011, 0.004])
    f.tubo([(0, -0.38, 0.57), (0, -0.5, 0.52), (0, -0.6, 0.45), (0, -0.74, 0.42)], [0.026, 0.016, 0.012, 0.004])
    L.blando("perro", f, pelaje, r_auto([h for h in HU if h not in ("jaL", "jaR", "cad")], 0.03), tris=1500, voxel=0.0065, suav=2, mat="carne", prio=1.2)
    for k in range(13): y = 0.36 - k * 0.063; z = 0.615 + (0.03 if k < 3 else 0) - 0.025 * (k > 9); h = 0.06 + 0.035 * math.sin(k / 12 * math.pi); b = "pe" if y > 0.12 else "sp" if y > -0.16 else "hips"; pieza(F().loft([(0, y, z - 0.02), (0, y - 0.012, z + h * 0.5), (0, y - 0.04, z + h)], [(0.02, 0.045), (0.014, 0.034), (0.003, 0.006)], 0.002, arriba=(0, 1, 0)), hueso, b, "hueso")
    g = F(12); g.esf((0, 0.52, 0.67), (0.062, 0.08, 0.06)); g.esf((0, 0.47, 0.7), (0.05, 0.05, 0.04))
    for s in (1, -1): g.tubo([(s * 0.045, 0.46, 0.72), (s * 0.075, 0.43, 0.77), (s * 0.085, 0.4, 0.8)], [0.022, 0.014, 0.004])
    L.blando("craneo", g, pelaje, r_auto(["cu", "ca"], 0.02), tris=380, voxel=0.0055, suav=2, mat="carne")
    for s in (1, -1):   # media mandíbula a cada lado: se abren como una planta carnívora
        n = "LR"[s > 0]; q = F(12); q.tubo([(s * 0.026, 0.54, 0.665), (s * 0.03, 0.66, 0.655), (s * 0.02, 0.77, 0.64)], [0.042, 0.032, 0.02]); q.tubo([(s * 0.026, 0.54, 0.625), (s * 0.03, 0.66, 0.61), (s * 0.018, 0.75, 0.61)], [0.034, 0.024, 0.016])
        L.blando("hocico" + n, q, lambda p, nn, s=s: mezcla(pelaje(p, nn), "#5a1418", ss(0.02, 0.008, p.x * s)), r_fijo("ja" + n), tris=300, voxel=0.0055, suav=2, mat="carne", post=lambda p, s=s: V((s * max(p.x * s, 0.004), p.y, p.z)))
        for k in range(6): y = 0.6 + k * 0.03; z = 0.682 - k * 0.006 if k % 2 else 0.622; pieza(F(4).cil((s * 0.02, y, z), (-s * 0.018, y + 0.006, z), 0.0075, 0.0008), hueso, "ja" + n, "hueso")
        for z in (0.69, 0.655): pieza(F(4).cil((s * 0.018, 0.735, z - 0.035), (-s * 0.028, 0.75, z - 0.035), 0.009, 0.001), hueso, "ja" + n, "hueso")
    # collar y cadena oxidada del que manda
    aro(0.072, 0.013, (0, 0.37, 0.59), "#3a2418", "cu", rot=(-0.95, 0, 0), mat="cuero"); P = curva([(0, 0.4, 0.51), (0.03, 0.3, 0.2), (0.05, 0.1, 0.02), (-0.02, -0.15, 0.015), (0.04, -0.4, 0.015)], 5)
    for k in range(len(P) - 1): d = P[k + 1] - P[k]; aro(0.032, 0.009, tuple((P[k] + P[k + 1]) / 2), fierro, "cad", rot=tuple((V(d).to_track_quat("X", "Z") @ Euler((R90 * (k % 2), 0, 0)).to_quaternion()).to_euler()), mat="chapa", n=8, m=4, esc=(1.35, 0.8, 1))
