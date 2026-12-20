# EL ARIETE — alguien a quien la multitud aplastó contra las puertas cerradas del metro, hasta que la puerta se abrió con él. Creció alrededor del golpe:
# joroba y hombros de toro, cuernos de carnero con pasamanos adentro, y la frente convertida en dos hojas de puerta, de hueso, que se abren y dejan ver su cara, dormida.
# Usa el esqueleto de los personajes (hombros +0,17 y caderas +0,085; en el juego se agranda 3,7 veces), más huesos propios: hojas, cabeza, sacos, tope, vástagos, melena y faldón.
# blender -b -P tools/blender/jefes/ariete.py -- [foto.png]   y después: node tools/blender/jefes/limpiar.js modelos/trajes/t_ariete.glb && npm run trajes t_ariete     (TEX=256: prueba rápida)
import sys, os
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, "..", "pesadillas"))
import comun, caras as CA
from vestir import *
from piezas import _lim
L.MATS.update({"hueso": (0.48, 0.225), "ambar": (0.14, 0.225), "pintura": (0.5, 0.225), "goma": (0.6, 0.225), "pelo": (0.6, 0.0)}); L.BRILLO["ambar"] = 0.2   # 0,225: le dice a jefes-piel.js que es duro y liso, no piel
SH, LG, HX, LX = 0.17, 0.085, 0.3545, 0.16375
HU = {"hips": (None, (0, 0, 0.7875)), "spine": ("hips", (0, 0, 0.855)), "chest": ("spine", (0, 0, 1.0125)), "neck": ("chest", (0, 0, 1.26))}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("chest", (s * HX, 0, 1.204)); HU["el" + n] = ("sh" + n, (s * HX, 0, 0.956)); HU["wr" + n] = ("el" + n, (s * HX, 0, 0.709))
    HU["th" + n] = ("hips", (s * LX, 0, 0.7875)); HU["kn" + n] = ("th" + n, (s * LX, 0, 0.4275)); HU["an" + n] = ("kn" + n, (s * LX, 0, 0.09))
PU = {"neck": (0, 0.14, 1.42), "wrL": (-HX, 0.02, 0.56), "wrR": (HX, 0, 0.6), "anL": (-LX, 0.12, 0.02), "anR": (LX, 0.12, 0.02)}
CARA = (0, 0.10, 1.365)
# lo que se mueve aparte: (padre, huesos, puntos en Blender; el último es solo la punta)
APARTE = [("neck", ["x_c0", "x_m0"], [CARA, CARA, (0, 0.2, 1.3)]), ("neck", ["ptaL"], [(-0.175, 0.2, 1.4), (-0.01, 0.27, 1.4)]), ("neck", ["ptaR"], [(0.175, 0.2, 1.4), (0.01, 0.27, 1.4)]),
          ("chest", ["tqL"], [(-0.14, -0.25, 1.13), (-0.14, -0.4, 1.13)]), ("chest", ["tqR"], [(0.14, -0.25, 1.13), (0.14, -0.4, 1.13)]),
          ("elR", ["tope"], [(HX, 0, 0.55), (HX, 0, 0.41)]), ("elR", ["vast"], [(HX, 0, 0.67), (HX, 0, 0.5)]), ("neck", ["mel0", "mel1"], [(0, 0.12, 1.24), (0, 0.17, 1.09), (0, 0.18, 0.95)])]
APARTE += [("hips", ["lona%s%d" % (n, i) for i in range(3)], [(0, y, z) for y, z in ((s * 0.17, 0.8), (s * 0.2, 0.66), (s * 0.2, 0.52), (s * 0.19, 0.38))]) for s, n in ((1, "L"), (-1, "R"))]   # L adelante, R atrás
for pa, hs, pts in APARTE:
    for h, p in zip(hs, pts): HU[h] = (pa, p); pa = h
    PU[hs[-1]] = pts[-1]
K_ = 1.9   # la piel se esculpe como si el cuerpo midiera esto más: el poro y la vena quedan chicos y él se ve enorme
PIEL = dict(a="#b09684", b="#80614f", frio="#6b6672", rojo="#843c34", mancha="#4f3848", sucio=0.6)


def hueso_viejo(nom, bm, tris, regla, surco, prio=1.2, rayo=0.02, oscuro=0.0, post=None):
    """hueso de cuerno: surco(Q) 0..1 es lo alto del estriado"""
    Q, N = datos(bm); h = surco(Q); S = Q * K_; d = 0.006 * (h - 0.5) + 0.002 * ruido(S, 22) + 0.0016 * (cresta(S, (30, 30, 8), (2, 1, 1)) - 0.3)
    if post: d = d + post(Q, N)
    pon(bm, Q + N * d[:, None]); C = np.tile(rgb("#d8c8a6"), (len(Q), 1)); C = tinte(C, "#9c8258", 0.8 * rampa(-0.25, 0.4, ruido(S, 5, (1, 5, 2)))); C = tinte(C, "#4a3122", 0.85 * rampa(0.42, 0.05, h)); C = tinte(C, "#3a1714", 0.65 * rampa(0.1, 0.4, ruido(S, 3.3, (7, 2, 2)))); C = tinte(C, "#1d1411", oscuro * rampa(0.0, 0.3, ruido(S, 9, (4, 4, 1)) + 0.15))
    return parte(nom, bm, tris, np.clip(C, 0, 1), regla, "hueso", prio, rayo=rayo)


def oxido(p, n): return mezcla(tubo_metro(p, n), "#6d3a20", 0.8 * ss(0.0, 0.35, nz(p * 14 + V((5, 2, 2)))))
def larga(a, b, k=8): a, b = V(a), V(b); return [a.lerp(b, i / k) for i in range(k + 1)]


def cuerpo():
    """anatomía de verdad (la malla humana) llevada a medidas de toro: se agranda, se le suman joroba, trapecios y cuello, y se funde en una sola piel"""
    art = {"pelvis": (0, -0.01, 0.80), "spine-3": (0, -0.02, 0.88), "spine-2": (0, -0.04, 0.98), "spine-1": (0, -0.07, 1.10), "neck": (0, -0.04, 1.27), "head": (0, 0.04, 1.38)}
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")):
        art.update({l + "-shoulder": (s * HX, 0, 1.204), l + "-elbow": (s * HX, 0, 0.956), l + "-hand": (s * HX, 0, 0.715), l + "-hand-dir": (0, 0.1, -1), l + "-hand-dorso": (s * 0.5, 1, 0), l + "-mano": 1.55, l + "-upper-leg": (s * LX, 0, 0.77), l + "-knee": (s * LX, 0.01, 0.4275), l + "-ankle": (s * LX, -0.01, 0.09)})
    P, J = postura("m", art, {"l": (0.5, 0.3), "r": (0.5, 0.3)}, grueso=1.36, brazo=2.05, nudo=0.03); Z = J["zona"]; P = P.copy(); t = Z == "t"
    k = rampa(0.84, 1.1, P[:, 2]) * t; P[:, 0] *= 1 + 0.16 * k * rampa(0.3, 0.2, np.abs(P[:, 0])); P[:, 1] = -0.02 + (P[:, 1] + 0.02) * (1 + 0.3 * k + 0.12 * t)
    L_ = {"l": "L", "r": "R"}; pa = {"s": ["sh"], "e": ["el"], "m": ["wr"], "d": ["wr"], "u": ["th"], "k": ["kn", "an"]}; p0 = r_zonas(P, Z, lambda z: ["hips", "spine", "chest", "neck"] if z == "t" else [b + L_[z[0]] for b in pa[z[1]]], 0.05, funde=12)
    def peso(p):
        o = dict(p0(p)); q = ss(0.0, 0.08, p.y) * ss(1.27, 1.34, p.z) * ss(0.22, 0.14, abs(p.x)); h = ss(-0.06, -0.12, p.y) * ss(1.1, 1.2, p.z) * ss(0.28, 0.2, abs(p.x)) * (1 - q); o = {b: w * (1 - q - h) for b, w in o.items()}; o["neck"] = o.get("neck", 0) + q; o["chest"] = o.get("chest", 0) + h; return _lim({b: w for b, w in o.items() if w > 0.004})
    f = F(20); f.esf((0, -0.16, 1.25), (0.26, 0.175, 0.19)); f.esf((0, -0.12, 1.40), (0.17, 0.15, 0.10))   # joroba
    for s in (1, -1):
        f.tubo([(s * 0.09, -0.1, 1.43), (s * 0.22, -0.07, 1.345), (s * 0.35, -0.02, 1.26)], [0.095, 0.115, 0.1]); f.tubo([(s * 0.1, -0.05, 1.38), (s * 0.085, 0.05, 1.40), (s * 0.085, 0.12, 1.38)], [0.1, 0.085, 0.062]); f.tubo([(s * 0.09, 0.0, 1.27), (s * 0.06, 0.1, 1.25)], [0.09, 0.05])   # trapecio y cuello, hacia adelante
        f.tubo([(s * 0.2, 0.06, 1.19), (s * 0.1, 0.135, 1.13)], [0.07, 0.055]); f.tubo([(s * 0.12, 0.0, 1.17), (s * 0.31, 0, 1.2)], [0.13, 0.115])
    vivo = (T0[:, 2] < 0.665) & (P[:, 2] > 0.055); de = lambda l: np.isin(Z, [l + q for q in "sem"] + [l + "d%d" % q for q in range(1, 6)])
    pellejo("cuerpo", P, vivo & ~de("l") & ~de("r"), f, 5200, solo(peso, ("hips", "spine", "chest", "neck", "sh", "th", "kn", "an")))
    # los brazos van en piezas aparte: en reposo rozan los muslos y fundidos en una sola quedarían pegados
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")):
        f = F(20); f.esf((s * 0.375, -0.01, 1.19), (0.125, 0.14, 0.135)); usa = de(l)
        if s > 0:
            usa = usa & ~np.isin(Z, ["rm"] + ["rd%d" % q for q in range(1, 6)]); f.tubo([(HX, 0, 0.97), (HX, 0, 0.84), (HX, 0, 0.68)], [0.09, 0.108, 0.1])
            for k in range(7): a = k * 0.9; f.tubo([(HX + 0.09 * math.cos(a), 0.09 * math.sin(a), 0.97), (HX + 0.108 * math.cos(a + 0.25), 0.108 * math.sin(a + 0.25), 0.82), (HX + 0.1 * math.cos(a + 0.5), 0.1 * math.sin(a + 0.5), 0.655)], [0.02, 0.024, 0.012])   # tendones que bajan agarrando el fierro
        pellejo("brazo" + n, P, usa, f, 1900 if s < 0 else 1300, solo(peso, ("sh" + n, "el" + n, "wr" + n)))


def pellejo(nom, P, usa, f, tris, peso):
    """un trozo de la malla humana más los bultos de f, fundidos, esculpidos y pintados. Todo depende del lugar, así las piezas calzan donde se juntan"""
    bm, _ = malla(P, QUADS, usa); bmesh.ops.holes_fill(bm, edges=[q for q in bm.edges if q.is_boundary], sides=0); bm = afina(bm, 1)
    me = bpy.data.meshes.new("u"); bm.to_mesh(me); f.bm.from_mesh(me); bpy.data.meshes.remove(me); bm = funde(f, 0.0056, 5)
    Q, N = datos(bm); W = Q * 1.6; d, ve, g = piel_esculpe(W, N, 4.0, venas=3.0, flaco=1.8); zb = rampa(0.24, 0.3, np.abs(Q[:, 0])); fa = np.abs(Q[:, 0])
    fi = cresta(Q + 0.012 * ruido(Q, 9)[:, None], (34, 34, 9), (2, 2, 1), 2.0, 1.5) * np.maximum(zb, rampa(0.75, 0.6, Q[:, 2])) + cresta(Q + 0.012 * ruido(Q, 9)[:, None], (9, 9, 34), (1, 6, 3), 2.0, 1.5) * (1 - zb) * rampa(0.95, 1.1, Q[:, 2])   # fibra: a lo largo en los miembros, hacia el hombro en el tronco
    ra = np.max([1 - np.abs(lejos(Q, c, 6) + 0.006 * ruido(Q, 30)) / w for c, w in RAJAS], 0); ra = np.clip(ra, 0, 1)
    d = d / 1.6 + 0.0042 * (fi - 0.3) - 0.013 * rampa(0.25, 0.8, ra) + 0.006 * np.exp(-((ra - 0.12) / 0.12) ** 2) * (ra > 0)
    cu = np.exp(-((Q[:, 0] / 0.105) ** 4 + ((Q[:, 2] - 1.4) / 0.13) ** 4)) * (Q[:, 1] > 0.04); bo = np.exp(-(((np.abs(Q[:, 0]) - 0.14) / 0.085) ** 4 + ((Q[:, 2] - 1.13) / 0.14) ** 4)) * (Q[:, 1] < -0.1); d = d - 0.05 * cu - 0.06 * bo; pon(bm, Q + N * d[:, None])
    C = piel_color(Q * 1.1, N, 4.0, ve, g, **PIEL); C = tinte(C, "#7d4640", 0.45 * rampa(0.45, 0.0, fi) * rampa(-0.2, 0.3, ruido(Q, 5))); C = tinte(C, "#cdb59c", 0.3 * rampa(0.5, 0.95, fi)); C = tinte(C, "#2e2420", 0.55 * rampa(0.1, 0.45, ruido(Q, (13, 13, 3.2), (6, 1, 2)) + 0.12 * ruido(Q, 40))); C = tinte(C, "#9a3a36", rampa(0.0, 0.25, ra)); C = tinte(C, "#4a0f12", rampa(0.3, 0.8, ra))
    C = tinte(C, "#54161a", 0.85 * np.maximum(cu, bo)); C = tinte(C, "#7c3b3c", 0.6 * rampa(0.80, 0.66, Q[:, 2]) * (Q[:, 0] > 0.24)); C = tinte(C, "#2b2320", 0.85 * rampa(0.36, 0.04, Q[:, 2] + 0.06 * ruido(Q, 9)))
    parte(nom, bm, tris, np.clip(C, 0, 1), peso, "carne", 1.2, rayo=0.03)


# por donde se le abrió la piel al crecer: (línea, ancho)
RAJAS = [([(0.02, 0.17, 1.2), (-0.03, 0.2, 1.08), (0.02, 0.17, 0.95)], 0.03), ([(-0.36, 0.12, 1.28), (-0.42, 0.1, 1.17), (-0.4, 0.1, 1.06)], 0.026), ([(0.43, -0.05, 1.28), (0.47, 0.02, 1.16), (0.44, 0.07, 1.04)], 0.032),
         ([(0.2, 0.1, 0.72), (0.23, 0.1, 0.62), (0.2, 0.1, 0.52)], 0.028), ([(-0.25, -0.06, 0.7), (-0.27, 0.0, 0.6)], 0.024), ([(0.22, -0.2, 1.36), (0.28, -0.14, 1.26), (0.27, -0.12, 1.12)], 0.026), ([(-0.17, -0.1, 0.36), (-0.2, -0.08, 0.26)], 0.02)]


def ariete():
    """el tope: cabeza de hueso con dos cuernitos enroscados y anillos de fierro de vagón; se clava con los vástagos"""
    R = 0.15; g = F().torno([(0, 0.0), (0.075, 0.002), (0.12, 0.018), (R, 0.05), (R + 0.006, 0.085), (R - 0.012, 0.12), (0.1, 0.145), (0.0, 0.15)], c=(HX, 0, 0.405), n=48); bm = afina(g.bm, 1)
    def surco(Q): a = np.arctan2(Q[:, 1], Q[:, 0] - HX); r = np.hypot(Q[:, 0] - HX, Q[:, 1]); return np.where(Q[:, 2] < 0.45, 0.5 + 0.5 * np.sin(r * 2 * math.pi / 0.034 + a), 0.5 + 0.5 * np.sin(a * 13 + 6 * Q[:, 2]))
    hueso_viejo("tope", bm, 720, r_fijo("tope"), surco, 1.5, oscuro=0.5, post=lambda Q, N: 0.012 * ruido(Q, 9))
    aro(R + 0.008, 0.013, (HX, 0, 0.50), fierro, "tope", n=20, m=5); aro(0.128, 0.016, (HX, 0, 0.69), fierro, "elR", n=20, m=5); aro(0.142, 0.012, (HX, 0, 0.80), oxido, "elR", n=20, m=5)
    for k in range(5):
        a = k * 1.2566 + 0.3; x, y = HX + 0.082 * math.cos(a), 0.082 * math.sin(a); tubo([(x, y, 0.5), (x, y, 0.69)], 0.02, oxido if k % 2 else hueso, "vast", n=1, lados=8)
    for s in (1, -1):   # costillas del antebrazo que lo abrochan al tope
        tubo([(HX + s * 0.11, -0.04, 0.9), (HX + s * 0.165, -0.02, 0.8), (HX + s * 0.15, 0.0, 0.66), (HX + s * 0.105, 0.0, 0.6)], 0.016, hueso, "elR", n=3, lados=6)


def escudo():
    """hoja de puerta de metro que le creció en el antebrazo izquierdo: pintura crema saltada, ventana rota y goma negra en el canto"""
    c, R = V((-0.475, -0.03, 0.80)), (0, 0.06, 0.12)
    def pinta(p, n):
        q = p - c; b = mezcla(mezcla("#8d8a78", "#5c584b", ss(-0.2, 0.4, nz(p * 9))), "#5d2f1b", 0.9 * ss(0.12, 0.34, 0.6 * nz(p * 17 + V((3, 1, 2))) + 0.35 * nz(p * 48) + 0.3 * ss(0.13, 0.18, abs(q.y)) + 0.35 * ss(0.22, 0.32, abs(q.z))))
        if abs(q.z + 0.12) < 0.022: b = mezcla(b, "#6d2230", 0.8)
        if abs(q.y) < 0.095 and 0.0 < q.z < 0.21: b = mezcla("#14181a", "#59666a", 0.8 * ss(0.05, 0.0, abs(nz(p * 19))) + 0.25 * ss(0.0, 0.2, q.z))
        return mezcla(b, "#121112", ss(0.165, 0.172, abs(q.y)))
    placa(tuple(c), (0.035, 0.36, 0.64), "#8d8a78", "elL", rot=R, tris=260, abolla=1.3, r=0.012, sem=4, prio=1.5); p = L.PARTES[-1]; p.color = pinta
    for z in (0.93, 0.79, 0.67):   # dedos de hueso que la sujetan desde el brazo
        tubo([(-0.39, -0.12, z), (-0.46, -0.215, z + 0.01), (-0.515, -0.19, z), (-0.52, -0.11, z - 0.015)], 0.015, hueso, "elL", n=2, lados=5); tubo([(-0.4, 0.09, z), (-0.46, 0.165, z), (-0.515, 0.14, z - 0.01), (-0.52, 0.07, z - 0.02)], 0.013, hueso, "elL", n=2, lados=5)


def pezunas():
    for s, n in ((-1, "L"), (1, "R")):
        x = s * LX; f = F(14)
        for q in (1, -1): f.tubo([(x + q * 0.032, 0.0, 0.11), (x + q * 0.043, 0.055, 0.06), (x + q * 0.044, 0.14, 0.024)], [0.064, 0.062, 0.03])
        f.esf((x, -0.04, 0.055), (0.07, 0.055, 0.055)); hueso_viejo("pezuna" + n, amolda_piso(f), 230, r_fijo("an" + n), lambda Q: 0.5 + 0.5 * np.sin(Q[:, 2] * 2 * math.pi / 0.02 + Q[:, 1] * 30), 1.0, oscuro=0.9)


def amolda_piso(f):
    bm = funde(f, 0.0055, 4)
    for v in bm.verts: v.co.z = max(v.co.z, 0.002)
    bm.normal_update(); return bm


def cuernos():
    """espirales de carnero: salen de la frente, van atrás, bajan y vuelven adelante, con un pasamanos de metro crecido adentro"""
    for s, n in ((-1, "L"), (1, "R")):
        P = []; m = 46
        for i in range(m + 1):
            u = i / m; a = 1.05 + u * 7.2; r = 0.2 * (1 - 0.55 * u) * (0.55 + 0.45 * ss(0, 0.16, u)); P.append(V((s * (0.075 + 0.17 * math.sin(min(1, u * 2.4) * 1.57) + 0.17 * u ** 1.4), -0.02 + r * math.cos(a), 1.45 + r * math.sin(a) - 0.05 * u)))
        ra = [(0.07 * (1 - (i / m) ** 1.5) + 0.006) * (0.7 + 0.3 * min(1, i / 6)) for i in range(m + 1)]; f = F(18); f.tubo([tuple(p) for p in P], ra); bm = funde(f, 0.0052, 3); kd = KDTree(len(P)); [kd.insert(p, i) for i, p in enumerate(P)]; kd.balance()
        def surco(Q, kd=kd):
            o = []
            for q in Q: (c1, i1, d1), (c2, i2, d2) = kd.find_n(V(q), 2); o.append((i1 * d2 + i2 * d1) / (d1 + d2 + 1e-9))
            return np.abs(np.sin(np.array(o) / m * math.pi * 24)) ** 0.8
        hueso_viejo("cuerno" + n, bm, 1150, r_fijo("neck"), surco, 1.4, post=lambda Q, N, g=surco: 0.014 * (g(Q) - 0.6))
        T = [P[i] + V((s * 0.052 * (1 - i / m), 0, 0.0)) * 1.15 for i in (3, 9, 15, 21, 27)]; tubo([tuple(T[0] + V((-s * 0.05, 0.05, 0.07)))] + [tuple(p) for p in T] + [tuple(T[-1] + V((s * 0.09, 0.05, -0.02))), tuple(T[-1] + V((s * 0.12, 0.12, -0.03)))], 0.014, oxido, "neck", n=3, lados=7)


def puertas():
    """la frente: dos hojas de hueso que calzan como puertas de metro. Cerradas dejan una rendija; abiertas se ve la cara"""
    for s, n in ((-1, "L"), (1, "R")):
        G = []; nu, nv = 14, 22
        for j in range(nv + 1):
            v = j / nv; z = 1.235 + 0.35 * v
            for i in range(nu + 1):
                u = i / nu; an = 0.175 * (1 - 0.42 * abs(2 * v - 1.05) ** 3.2); x = 0.012 + (an - 0.012) * u; y = 0.272 - 0.06 * (u ** 2.2) - 0.05 * (2 * v - 0.9) ** 2 + 0.012 * math.exp(-((u - 0.1) / 0.1) ** 2); G.append((s * x, y, z))
        me = bpy.data.meshes.new("h"); me.from_pydata(G, [], [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]); bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        if sum(f_.normal.y for f_ in bm.faces) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
        bmesh.ops.solidify(bm, geom=bm.faces[:] + bm.edges[:] + bm.verts[:], thickness=0.026); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); fo = F(); fo.bm.free(); fo.bm = afina(bm, 1); bm = funde(fo, 0.0042, 3)
        def gol(Q): return 0.5 + 0.5 * np.sin((Q[:, 2] + 0.25 * np.abs(Q[:, 0])) * 2 * math.pi / 0.026 + 2 * ruido(Q, 12))
        def rel(Q, N): return 0.014 * np.exp(-((np.hypot(np.abs(Q[:, 0]) - 0.085, Q[:, 2] - 1.43) - 0.05) / 0.011) ** 2) * (N[:, 1] > 0.2) - 0.008 * rampa(0.75, 0.95, cresta(Q, 7, (s, 3, 1), 2.4, 1)) + 0.005 * ruido(Q, 20)   # el marco de la ventana, recordado en hueso, y grietas
        hueso_viejo("hoja" + n, bm, 700, r_fijo("pta" + n), gol, 1.6, oscuro=0.35, post=rel)
        tubo([(s * 0.014, 0.278, 1.27), (s * 0.014, 0.287, 1.4), (s * 0.014, 0.262, 1.55)], 0.011, "#1a1718", "pta" + n, mat="goma", n=4, lados=6)   # la goma del canto
        f = F(10)
        for k in range(5): z = 1.28 + k * 0.06; f.tubo([(s * 0.18, 0.15, z), (s * 0.172, 0.2, z + 0.006), (s * 0.13, 0.215, z + 0.01)], [0.02, 0.014, 0.004])
        bulto_carne("bisagra" + n, f, 180, lambda p, n=n: {"neck": 1 - ss(0.16, 0.2, p.y), "pta" + n: ss(0.16, 0.2, p.y) + 1e-4}, sem=s + 5, voxel=0.0045, a="#b08a7c", b="#83544c", rojo="#7a2c2c")


def rostro():
    CA.cabeza_real(0, dict(sem=33.1, mujer=0.35, edad=0.25, flaco=0.7, boca=0.05, labios=1.1, abre_ojo=-1.25, sin_ojo=(-1, 1), ojera=1.2, cejas=0.6, pelo_c="#1c1512", labio="#74343c", sangre=0.25, piel=dict(a="#d8c5b4", b="#b08f80", frio="#8a8396", rojo="#9c5450", mancha="#6a5068", sucio=0.15)), CARA, tris=1900)


def sacos():
    """dos pulmones de ámbar entre las costillas de la espalda: ahí respira, ahí se rompe"""
    for s, n in ((-1, "L"), (1, "R")):
        c = V((s * 0.14, -0.3, 1.13)); f = F(18); f.esf(tuple(c), (0.092, 0.095, 0.15)); f.esf(tuple(c + V((s * 0.02, -0.015, -0.07))), (0.08, 0.085, 0.08)); f.esf(tuple(c + V((-s * 0.01, 0.0, 0.1))), (0.06, 0.065, 0.06)); bm = funde(f, 0.005, 8); Q, N = datos(bm); S = Q * K_
        ve = cresta(S + 0.02 * ruido(S, 8)[:, None], (7, 7, 5), (s, 3, 1), 4.5, 1.2); lu = rampa(-0.3, 0.4, ruido(S, 4, (s, 1, 1)) - 1.6 * (Q[:, 2] - 1.13)); pon(bm, Q + N * (0.005 * ve + 0.004 * ruido(S, 6))[:, None])
        fi = cresta(S + 0.01 * ruido(S, 14)[:, None], (34, 34, 9), (s, 5, 2), 2.2, 1); C = np.tile(rgb("#8f4a14"), (len(Q), 1)); C = tinte(C, "#dd9433", lu); C = tinte(C, "#7a2f12", 0.35 * fi); C = tinte(C, "#f3c26a", 0.7 * rampa(0.6, 1, lu) * rampa(0.4, 0.9, -N[:, 1])); C = tinte(C, "#5a1a16", 0.9 * ve); parte("saco" + n, bm, 760, np.clip(C, 0, 1), r_fijo("tq" + n), "ambar", 1.1, rayo=0.015)
        for k in range(5):   # costillas que los enjaulan sin taparlos
            z = 1.255 - k * 0.062; w = 0.245 - 0.012 * abs(k - 1.5); tubo([(s * 0.035, -0.25, z + 0.02), (s * 0.09, -0.40 + 0.008 * k, z + 0.012), (s * 0.19, -0.385 + 0.012 * k, z - 0.01), (s * w, -0.27, z - 0.03), (s * (w + 0.03), -0.15, z - 0.02)], 0.0125, hueso, "chest", n=2, lados=6)
    f = F(12)
    for k in range(9): z = 0.9 + k * 0.062; y = -0.235 - 0.12 * math.exp(-((z - 1.24) / 0.2) ** 2); f.esf((0, y, z), (0.03, 0.035, 0.02)); f.tubo([(0, y, z), (0, y - 0.06 - 0.02 * math.sin(k), z + 0.025)], [0.022, 0.006])   # espinazo
    f.tubo([(0, -0.22, 0.88), (0, -0.335, 1.12), (0, -0.33, 1.3), (0, -0.24, 1.42)], 0.02); hueso_viejo("espinazo", funde(f, 0.0048, 3), 520, r_auto(["spine", "chest"], 0.04), lambda Q: 0.5 + 0.5 * np.sin(Q[:, 2] * 2 * math.pi / 0.03))


def fierros():
    """pasamanos que se le quedaron adentro cuando el tren partió"""
    tubo([(0.3, -0.18, 1.2), (0.33, -0.27, 1.36), (0.2, -0.3, 1.5), (-0.06, -0.26, 1.54), (-0.24, -0.2, 1.45), (-0.3, -0.12, 1.33)], 0.0165, oxido, "chest", n=5, lados=8)
    for x, z, l in ((0.12, 1.515, 0.15), (0.0, 1.54, 0.18), (-0.13, 1.515, 0.14)):   # asas que todavía cuelgan
        y = -0.285; tubo([(x, y, z), (x, y - 0.018, z - l * 0.6)], 0.0075, "#2a2522", "chest", mat="cuero", n=1, lados=5); aro(0.036, 0.0075, (x, y - 0.02, z - l * 0.6 - 0.036), "#b7a98a", "chest", rot=(R_(90), 0, 0.2), mat="plastico", n=12, m=5)
    for s in (1, -1): tubo([(s * 0.26, 0.06, 1.28), (s * 0.31, 0.2, 1.23), (s * 0.27, 0.235, 1.15), (s * 0.2, 0.16, 1.06)], 0.0135, oxido, "chest", n=4, lados=7)


def pelos():
    col = lambda p, n: mezcla("#2a1c17", "#0a0707", 0.5 + 0.9 * nz(V((p.x * 170, p.y * 170, p.z * 9)))); random.seed(4); ra = []; t = next(p for p in L.PARTES if p.nombre == "cuerpo").datos.t
    for k in range(370):
        a = random.uniform(-2.5, 2.5); q = V((math.sin(a) * 0.2, -0.06 - math.cos(a) * 0.19, random.uniform(1.3, 1.5))); h = t.find_nearest(q)
        if h[0].y < 0.09 and not (h[0].z < 1.3 and abs(h[0].x) < 0.25 and h[0].y < -0.2): ra.append((h[0], h[1]))
    mechas("melena", ra, lambda p: (p.x * 2.2, -0.5 if p.y < 0 else 0.5, -0.9), lambda p: 0.2 if p.y < -0.15 else 0.28, 0.0115, col, r_auto(["chest", "neck"], 0.05), cae=0.9, abre_=0.42, sem=3, tramos=4, grosor=0.005, desorden=0.42, mat="pelo")
    ba = []   # la barba nace en todo el mentón y sube por la quijada: en una sola línea parecía una escoba
    for k in range(130): a = random.uniform(-1.6, 1.6); q = random.random(); ba.append((V((math.sin(a) * 0.13 * (0.7 + 0.3 * q), 0.1 + math.cos(a) * 0.07 * (0.45 + 0.55 * q), 1.222 + 0.034 * q + 0.06 * math.sin(a) ** 2)), V((math.sin(a) * 0.6, math.cos(a), -0.35)).normalized()))
    mechas("barba", ba, lambda p: (p.x * 0.6, 0.12, -1), lambda p: (0.33 - 1.15 * abs(p.x)) * (0.75 + 0.5 * abs(nz(p * 60))), 0.0105, col, lambda p: _lim({"neck": ss(1.18, 1.25, p.z) + 1e-4, "mel0": ss(1.25, 1.18, p.z) * ss(1.03, 1.12, p.z), "mel1": ss(1.12, 1.03, p.z)}), cae=1.0, abre_=0.12, sem=9, tramos=6, grosor=0.005, desorden=0.34, mat="pelo")


def faldon():
    """lo que le queda de ropa: el abrigo con que iba a trabajar, hecho tiras. L adelante, R atrás"""
    lana = tela_usada("#5d3038", "#2a161b", 5.0, 0.6, barro=0.5, gasta="#9a6a68")
    for s, n in ((1, "L"), (-1, "R")):
        hs = ["lona%s%d" % (n, i) for i in range(3)]; G = []; nu, nv = 44, 34
        def regla(p, hs=hs): t = max(0.0, min(2.0, (0.73 - p.z) / 0.14)); i = min(1, int(t)); u = t - i; return {hs[i]: 1 - u, hs[i + 1]: u} if 0 < u < 1 else {hs[i + int(u)]: 1.0}
        for j in range(nv + 1):
            v = j / nv
            for i in range(nu + 1): u = i / nu * 2 - 1; a = u * 1.15; q = 0.205 + 0.03 * math.sin(min(1, v * 3) * 1.57) + 0.016 * v * math.sin(u * 13 + s) + 0.009 * v ** 0.5 * math.sin(u * 29); G.append((math.sin(a) * q * 1.12, s * math.cos(a) * q * 0.95 - 0.01, 0.855 - 0.5 * v))
        me = bpy.data.meshes.new("f"); me.from_pydata(G, [], [(j * (nu + 1) + i, (j + 1) * (nu + 1) + i, (j + 1) * (nu + 1) + i + 1, j * (nu + 1) + i + 1)[::s] for j in range(nv) for i in range(nu)]); bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me); bm = afina(bm, 1)
        def roto(Q, s=s): x = Q[:, 0]; c = np.stack([x, 0 * x + s, 0 * x], 1); la = 0.44 + 0.22 * ruido(c, 9, (3, 1, 1)) + 0.06 * ruido(c, 40, (1, 2, 1)) + 0.5 * np.abs(x); ra = cresta(c + 0.012 * ruido(Q, 10)[:, None], (15, 1, 1), (6, 2, 1), 7, 1) - 0.35 - rampa(0.6, 0.8, Q[:, 2] + 0.12 * ruido(c, 12)); return np.max([la - Q[:, 2], ra * 0.2, 0.02 - np.linalg.norm(Q - (0.06 * s, 0.2 * s, 0.63), axis=1) + 0.03 * ruido(Q, 25)], 0)
        rompe(bm, roto); dobladillo(bm, 0.007); prenda("faldon" + n, bm, 1000, lana, regla, "lana", 1.0, n=1, sem=5 + s, trama=1.0)
    tubo([(0.222 * math.sin(a), -0.012 + 0.2 * math.cos(a), 0.852 + 0.01 * math.sin(a * 3)) for a in [k * 2 * math.pi / 14 for k in range(15)]], 0.019, "#2a1a14", "hips", mat="cuero", n=1, lados=6)


def arma():
    cuerpo(); ariete(); escudo(); pezunas(); cuernos(); rostro(); puertas(); sacos(); fierros(); pelos(); faldon()
    if os.environ.get("ABRE"):   # solo para mirar la cara en la foto: hojas abiertas
        for p in L.PARTES:
            for s, n in ((-1, "L"), (1, "R")):
                if p.nombre in ("hoja" + n,) or (p.mat == "goma" and abs(p.bm.verts[:][0].co.x - s * 0.014) < 0.02):
                    for b in {id(b): b for b in (p.bm, p.alta) if b is not None}.values(): c = V(HU["pta" + n][1]); M = Matrix.Translation(c) @ Matrix.Rotation(-s * 1.75, 4, "Z") @ Matrix.Translation(-c); bmesh.ops.transform(b, matrix=M, verts=b.verts); b.normal_update()
    for p in L.PARTES: print("%-12s %5d" % (p.nombre, sum(len(q.verts) - 2 for q in p.bm.faces)))


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []; aj = comun.a_juego
    ex = {"cuerpo": {"sh": SH, "lg": LG}, "cuelgan": [{"p": pa, "h": hs, "x": [aj(p) for p in pts], "r": 0.1, "a": 0.9, "g": 0, "t": 1, "f": None, "c": 0, "v": 0} for pa, hs, pts in APARTE]}
    comun.hacer("ariete", arma, tex=2048, huesos=HU, punta=PU, foto=a[0] if a else None, sal=os.environ.get("SAL") or os.path.join(AQUI, "..", "..", "..", "modelos", "trajes", "t_ariete.glb"), extras=ex)
