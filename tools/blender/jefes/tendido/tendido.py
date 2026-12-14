# EL TENDIDO — abominación de Metrorunners (concepto 2). ~9 m de alto en el juego (se arma de 2,3 m y se escala ×4).
# Un transformador de poste fundido con los liniero que murieron arreglándolo. Ocho patas de poste con crucetas y aisladores de loza,
# cabeza de faroles de calle con el liniero colgando debajo, capullos de cable con gente adentro. Vive en fachadas y en el tendido.
import sys, os, math, random
T = "/home/user/mr/tools/blender/trajes"; sys.path.insert(0, T); sys.path.insert(0, os.path.dirname(T))
from piezas import *
from piezas import _lim
import numpy as np
from mathutils import Vector, Matrix, Euler, noise
OUT = "/home/user/tendido/out"; TEX = int(os.environ.get("TEX", "2048")); nz = noise.noise; V = Vector
L.MATS.update({"madera": (0.78, 0.0), "galva": (0.5, 0.15), "loza": (0.16, 0.0), "quemado": (0.8, 0.0), "cobre": (0.42, 0.9), "gomaG": (0.55, 0.0)})
random.seed(11)
import taller as _T
def tube(pts, r, col, bn, n=1, lados=None, **kw): return _T.tube(pts, r, col, bn, n=n, lados=lados or (4 if r < 0.007 else 6 if r < 0.015 else 8), **kw)
def tor(R, r, loc, col, bn, rot=(0, 0, 0), mat=None, **kw): return pieza(F().toro(loc, R, r, _T._rot(rot), (1, 1, 1), n=10, m=4), col, bn, mat, liso=True)

# ------------------------------------------------ esqueleto propio: cuerpo, cuello, cabeza, liniero, 2 bracitos (pedipalpos) y 8 patas de 2 huesos
CEN = V((0, -0.02, 1.75)); B = 1.3; OH = V((0, 0.1, 0.22))   # B: escala del cuerpo (tarro + carne); OH: corrimiento de la cabeza
H = {"cuerpo": (None, tuple(CEN)), "cuello": ("cuerpo", tuple(V((0, 0.2, 1.86)) + OH)), "cabeza": ("cuello", tuple(V((0, 0.56, 1.7)) + OH)), "liniero": ("cabeza", tuple(V((0, 0.6, 1.42)) + OH))}
PUNTA = {"liniero": tuple(V((0, 0.62, 1.2)) + OH)}
PATAS = []
for k in range(8):
    lado = 1 if k < 4 else -1; i = k % 4
    a = math.radians((-64, -24, 16, 52)[i] + lado * 0); d = V((lado * math.cos(a), math.sin(a), 0))   # 4 por lado, de atrás hacia adelante
    alto = (0.5, 0.66, 0.78, 0.98)[i] + (0.04 if lado > 0 else -0.03) * (i % 2)                              # rodillas más altas adelante: postura de acecho
    hip = CEN + V((lado * 0.27 * math.cos(a), 0.27 * math.sin(a), -0.12)); kn = hip + d * (0.62 + 0.06 * (i in (1, 2))) + V((0, 0, alto))
    ra = (1.62, 1.72, 1.7, 1.55)[i]; an = V((d.x * ra, d.y * ra, (0.42, 0.36, 0.4, 0.62)[i])); ft = an + d * (0.32, 0.36, 0.34, 0.26)[i] - V((0, 0, an.z))
    PATAS.append((hip, kn, an, ft, d))
    H["f%d" % k] = ("cuerpo", tuple(hip)); H["t%d" % k] = ("f%d" % k, tuple(kn)); H["m%d" % k] = ("t%d" % k, tuple(an)); PUNTA["m%d" % k] = tuple(ft)
for s_, n in ((1, "R"), (-1, "L")):
    H["ps" + n] = ("cuerpo", (s_ * 0.15, 0.3, 1.55)); H["pe" + n] = ("ps" + n, (s_ * 0.32, 0.6, 1.46)); H["pw" + n] = ("pe" + n, (s_ * 0.24, 0.86, 1.24)); PUNTA["pw" + n] = (s_ * 0.21, 0.95, 1.13)

def mover(i0, M):
    """lleva las partes creadas desde i0 con la matriz M (también su malla fina de horneado)"""
    for p in L.PARTES[i0:]:
        for bm in (p.bm, p.alta):
            if bm is None: continue
            for v in bm.verts: v.co = M @ v.co
            bm.normal_update()
ESC_CUERPO = Matrix.Translation(CEN) @ Matrix.Scale(B, 4) @ Matrix.Translation(-CEN)

def segmentos(nombres):
    hijos = {}
    for h, (pa, p) in H.items():
        if pa: hijos.setdefault(pa, []).append(h)
    S = []
    for h in nombres:
        a = V(H[h][1]); bs = [V(H[c][1]) for c in hijos.get(h, []) if c in nombres] or [V(PUNTA.get(h, a + V((0, 0, 0.05))))]
        for b in bs: S.append((h, a, b))
    return S
def r_auto(nombres=None, sig=0.05):
    S = segmentos(nombres or list(H))
    def f(p):
        d = []
        for h, a, b in S:
            ab = b - a; t = max(0.0, min(1.0, (p - a).dot(ab) / max(1e-9, ab.length_squared))); d.append(((a + ab * t - p).length, h))
        d.sort(); o = {}
        for q, h in d[:3]: o[h] = o.get(h, 0) + math.exp(-(q - d[0][0]) / sig)
        t = sum(o.values()); return _lim({h: w / t for h, w in o.items()})
    return f
RA = None

# ------------------------------------------------ colores (se hornean a la textura)
def quemada(p, n):
    v = 0.5 + 0.5 * nz(p * 7); c = mezcla("#4a352c", "#140f0d", 0.7 * v)
    c = mezcla(c, "#8d8379", 0.6 * ss(0.15, 0.6, nz(p * 4 + V((3, 1, 7)))))           # ceniza
    c = mezcla(c, "#93473f", 0.7 * ss(0.3, 0.7, nz(p * 2.5 + V((9, 4, 2)))))          # carne viva al descubierto
    c = mezcla(c, "#b88a74", 0.35 * ss(0.55, 0.8, nz(p * 9 + V((4, 4, 9)))))          # ampollas
    g = abs(nz(V((p.x * 26, p.y * 26, p.z * 26)) + V((1, 5, 3))))
    if g < 0.06: c = mezcla(c, "#5e1814", 0.8 * (1 - g / 0.06))                        # grietas de la quemadura
    v2 = abs(nz(V((p.x * 40, p.y * 40, p.z * 12))))
    if v2 < 0.04: c = mezcla(c, "#120c0b", 0.6)
    return c
def piel_muerta(p, n):
    c = mezcla("#8a8076", "#4f4840", 0.5 + 0.5 * nz(p * 9)); c = mezcla(c, "#4a3a3e", 0.5 * ss(0.4, 0.8, nz(p * 5 + V((2, 7, 1)))))
    return mezcla(c, "#2a2420", 0.5 * ss(0.55, 0.85, nz(p * 14)))
def pintura_trafo(p, n):
    c = mezcla("#6f7a6c", "#56604f", 0.4 * ss(-0.3, 0.6, nz(p * 4)))
    chorro = nz(V((p.x * 9, p.y * 9, p.z * 1.3)) + V((4, 4, 4)))
    c = mezcla(c, "#6e3a20", 0.75 * ss(0.15, 0.55, chorro) * ss(1.95, 1.4, p.z))         # chorreo de óxido hacia abajo
    c = mezcla(c, "#3b3a37", 0.85 * ss(0.62, 0.7, nz(p * 22 + V((7, 1, 1)))))           # pintura saltada
    c = mezcla(c, "#1b1a18", 0.6 * ss(0.4, 0.9, nz(p * 3 + V((1, 9, 9)))) * ss(1.55, 1.3, p.z))   # hollín de la explosión
    return c
def madera(a, b):
    a, b = V(a), V(b); ax = (b - a).normalized(); ref = ax.orthogonal().normalized(); ref2 = ax.cross(ref)
    def f(p, n):
        q = p - a; t = q.dot(ax); ang = math.atan2(q.dot(ref2), q.dot(ref))
        g = nz(V((math.cos(ang) * 2.2, math.sin(ang) * 2.2, t * 2.0))) * 0.6 + nz(V((math.cos(ang) * 7, math.sin(ang) * 7, t * 0.8))) * 0.4
        c = mezcla("#6a5640", "#3d3022", 0.5 + 0.5 * math.sin(g * 9))                    # veta larga del poste impregnado
        c = mezcla(c, "#2b231a", 0.7 * ss(0.85, 0.97, abs(math.sin(ang * 6 + g * 3))))      # grietas a lo largo
        c = mezcla(c, "#5b5a52", 0.35 * ss(0.3, 0.8, nz(p * 3 + V((5, 5, 1)))))             # sol y lluvia (gris)
        return mezcla(c, "#16110d", 0.55 * ss(0.5, 0.9, nz(p * 6 + V((2, 2, 8)))) * (1 if t < 0.15 else 0.3))   # quemado cerca de la carne
    return f
def galva(p, n):
    c = mezcla("#a3a7a3", "#73777a", 0.5 + 0.5 * nz(p * 18)); c = mezcla(c, "#c0c3bf", 0.3 * ss(0.5, 0.8, nz(p * 40)))   # escarcha del galvanizado
    c = mezcla(c, "#6b3f24", 0.6 * ss(0.45, 0.75, nz(p * 6 + V((3, 3, 3)))))
    return mezcla(c, "#2c2a27", 0.5 * ss(0.5, 0.9, nz(p * 9 + V((8, 1, 2)))) * ss(0.4, 0.0, p.z))
def loza(p, n):
    c = mezcla("#d8d2c2", "#a69f8e", 0.4 * ss(0.2, 0.8, nz(p * 30))); c = mezcla(c, "#5b4a3a", 0.5 * ss(0.55, 0.8, nz(p * 12 + V((1, 1, 6)))))
    return mezcla(c, "#2a241e", 0.7 * ss(0.68, 0.74, nz(p * 60)))   # loza trizada
def hormigon(p, n):
    c = mezcla("#8e8a80", "#5f5c55", 0.5 + 0.5 * nz(p * 10)); c = mezcla(c, "#3b3832", 0.6 * ss(0.5, 0.0, p.z))
    return mezcla(c, "#6b3f24", 0.4 * ss(0.55, 0.8, nz(p * 7)))
CABLE, CABLE2, COBRE, GOMAO = "#17181a", "#2a2b2c", "#9a5b33", "#8a6a2c"
eje = lambda a, b: (V(b) - V(a)).to_track_quat("Z", "Y").to_euler()
def caten(a, b, sag, n=9):
    a, b = V(a), V(b); return [tuple(a.lerp(b, i / (n - 1)) - V((0, 0, sag * 4 * (i / (n - 1)) * (1 - i / (n - 1))))) for i in range(n)]
def cable(pts, r, bn="cuerpo", col=CABLE, mat="goma", n=1):
    return tube(pts, r, col, bn, mat=mat, n=n)

# ------------------------------------------------ piezas
def aislador_pin(c, bn, s=1.0, up=V((0, 0, 1))):   # aislador de loza de 3 faldas, sobre perno galvanizado
    c = V(c); q = up.to_track_quat("Z", "Y").to_euler(); cy2(0.006 * s, 0.03 * s, tuple(c - up * 0.012 * s), "#8e928f", bn, rot=tuple(q), bev=0.001, mat="galva")
    pr = [(0.008 * s, 0), (0.03 * s, 0.004 * s), (0.034 * s, 0.01 * s), (0.016 * s, 0.014 * s), (0.026 * s, 0.02 * s), (0.028 * s, 0.026 * s), (0.013 * s, 0.03 * s), (0.02 * s, 0.036 * s), (0.02 * s, 0.042 * s), (0.012 * s, 0.05 * s), (0.0, 0.052 * s)]
    L.rigido("aisl", F(18).torno(pr, c=tuple(c), n=18, rot=q), loza, L.r_fijo(bn), tris=100, mat="loza", prio=1.3)
def cadena_aisl(c, bn, n=4, s=1.0):   # cadena de suspensión: discos de loza colgando
    c = V(c)
    for i in range(n):
        z = c + V((0, 0, -0.018 * s * i - 0.012 * s))
        L.rigido("disco", F(16).torno([(0.004 * s, 0.008 * s), (0.026 * s, 0.003 * s), (0.03 * s, -0.002 * s), (0.012 * s, -0.004 * s), (0.006 * s, -0.008 * s)], c=tuple(z), n=16), loza, L.r_fijo(bn), tris=40, mat="loza", prio=1.3)
    cy2(0.004 * s, 0.012 * s, tuple(c + V((0, 0, -0.018 * s * n - 0.012 * s))), "#8e928f", bn, mat="galva")
    return c + V((0, 0, -0.018 * s * n - 0.02 * s))

def transformador():
    c = CEN + V((0, -0.02, 0.06)); rot = Euler((math.radians(-12), 0, 0)); M = Matrix.Translation(c) @ rot.to_matrix().to_4x4(); P = lambda x, y, z: M @ V((x, y, z))
    L.rigido("trafo", F(32).torno([(0.0, -0.27), (0.2, -0.27), (0.22, -0.25), (0.22, 0.2), (0.235, 0.21), (0.235, 0.235), (0.2, 0.25), (0.12, 0.28), (0.0, 0.29)], c=tuple(c), n=32, rot=rot), pintura_trafo, L.r_fijo("cuerpo"), tris=700, mat="pintura")
    for k in range(22):   # aletas de refrigeración (la cara trasera)
        a = math.radians(110 + k * 6.6); r = 0.235
        box(tuple(P(math.cos(a) * r, math.sin(a) * r, -0.03)), (0.006, 0.05, 0.4), pintura_trafo, "cuerpo", rot=tuple((rot.to_matrix() @ Matrix.Rotation(a, 3, "Z")).to_euler()), bev=0.002, mat="pintura")
    for z in (0.12, -0.18): tor(0.226, 0.009, tuple(P(0, 0, z)), "#4a4e48", "cuerpo", rot=tuple(rot), mat="chapa")      # zunchos
    for k in range(14):   # pernos de la tapa
        a = k * 2 * math.pi / 14; sph(tuple(P(math.cos(a) * 0.222, math.sin(a) * 0.222, 0.238)), (0.008,)*3, "#3e423d", "cuerpo", seg=6, mat="chapa")
    for k, x in enumerate((-0.09, 0.0, 0.09)):   # 3 bornes de loza arriba, con los cables que se meten a la carne
        b = P(x, 0.04, 0.27)
        L.rigido("borne", F(18).torno([(0.02, 0), (0.032, 0.006), (0.024, 0.014), (0.03, 0.022), (0.022, 0.03), (0.027, 0.038), (0.018, 0.046), (0.022, 0.054), (0.012, 0.064), (0.0, 0.066)], c=tuple(b), n=18, rot=rot), loza, L.r_fijo("cuerpo"), tris=200, mat="loza", prio=1.3)
        tip = b + V((0, 0, 0.07)); cy2(0.006, 0.02, tuple(tip), COBRE, "cuerpo", mat="cobre")
        cable([tuple(tip), tuple(tip + V((x * 0.6, 0.12, 0.02))), tuple(P(x * 1.6, 0.26, 0.05))], 0.009)
    # chapa de peligro: rayo pintado, sin texto
    pl = P(0.0, 0.226, -0.02)
    def senal(p, n):
        q = M.inverted() @ p; x, z = q.x / 0.05, (q.z + 0.02) / 0.05
        rayo = abs(x - 0.35 * math.copysign(1, z) * min(1, abs(z) * 2) + 0.15 * z) < 0.18 and abs(z) < 0.8
        return mezcla("#c9a43a" if not rayo else "#141414", "#5a3a22", 0.5 * ss(0.4, 0.8, nz(p * 30)))
    box(tuple(pl), (0.1, 0.004, 0.1), senal, "cuerpo", rot=tuple(rot), bev=0.002, mat="pintura", prio=1.4)
    # caja de medidor fundida a un costado
    box(tuple(P(0.2, -0.12, -0.12)), (0.09, 0.12, 0.16), "#5d625a", "cuerpo", rot=tuple(rot), bev=0.008, mat="pintura")
    cy2(0.03, 0.01, tuple(P(0.247, -0.12, -0.09)), "#2a2a28", "cuerpo", rot=(0, R90, 0), bev=0.002, mat="vidrio")

def carne_cuerpo():
    f = F(16)
    f.esf(tuple(CEN + V((0, 0.02, -0.28))), (0.27, 0.24, 0.18))                        # vientre que abraza el tarro
    f.esf(tuple(CEN + V((0, 0.16, -0.2))), (0.2, 0.16, 0.22))                          # pecho del liniero fundido
    for i in range(5):   # costillas del liniero, abiertas como fauces hacia adelante
        z = CEN.z - 0.1 - i * 0.045; w = 0.17 - i * 0.012
        for s in (1, -1): f.tubo([(s * 0.03, 0.31, z + 0.02), (s * w * 0.6, 0.35 + 0.01 * i, z), (s * w, 0.3, z - 0.025), (s * (w + 0.02), 0.2, z - 0.04)], [0.012, 0.011, 0.01, 0.009])
    f.tubo([(0, 0.3, CEN.z - 0.06), (0, 0.32, CEN.z - 0.3)], 0.022)   # esternón
    for i in range(7): f.esf((0.0, -0.27 + 0.01 * math.sin(i), CEN.z - 0.05 - i * 0.05), (0.03, 0.026, 0.022))   # columna por la espalda
    for k, (hip, kn, an, ft, d) in enumerate(PATAS):   # músculo que sale a tomar cada poste (coordenadas antes de escalar el cuerpo)
        hp = CEN + (hip - CEN) / B
        f.tubo([tuple(CEN + V((0, 0, -0.18))), tuple(hp.lerp(CEN, 0.35)), tuple(hp + d * 0.06 + V((0, 0, 0.02)))], [0.065, 0.055, 0.045])
    f.esf(tuple(CEN + V((0, -0.05, -0.42))), (0.13, 0.13, 0.08))                       # hilera: de aquí salen los cables de los capullos
    L.blando("carne", f, quemada, RA, tris=7000, voxel=0.0065, suav=4, pliegue=L.pliegues(0.003, 26, 10), mat="quemado")

def pedipalpos():
    for n in ("R", "L"):   # brazos del liniero, con guantes dieléctricos: con ellos agarra y lanza
        f = F(12); a, b, c = H["ps" + n][1], H["pe" + n][1], H["pw" + n][1]
        f.tubo([tuple(V(a) - V((0, 0.08, 0))), a, b, c], [0.055, 0.048, 0.038, 0.03]); f.esf(b, 0.042)
        L.blando("brazo" + n, f, quemada, r_auto(["cuerpo", "ps" + n, "pe" + n, "pw" + n]), tris=1200, voxel=0.006, suav=4, pliegue=L.pliegues(0.0015, 30, 12), mat="quemado")
    for s, n in ((1, "R"), (-1, "L")):
        w = V(H["pw" + n][1]); d = (V(PUNTA["pw" + n]) - w).normalized()
        g = F(12).esf(tuple(w + d * 0.03), (0.046, 0.04, 0.055)).cil(w - d * 0.06, w + d * 0.01, 0.045, 0.034)   # puño del guante, ancho
        for j in range(4):
            a = w + d * 0.06 + V((s * (j - 1.5) * 0.017, 0, 0)); b = a + d * 0.05 + V((0, 0.02, -0.01)); c = b + d * 0.03 + V((0, -0.01, -0.035))
            g.tubo([tuple(a), tuple(b), tuple(c)], [0.011, 0.01, 0.008])
        g.tubo([tuple(w + V((-s * 0.03, 0.02, 0))), tuple(w + V((-s * 0.05, 0.06, -0.02))), tuple(w + V((-s * 0.04, 0.09, -0.05)))], [0.012, 0.011, 0.009])
        L.blando("guante" + n, g, lambda p, n_: mezcla(mezcla(GOMAO, "#4a3a1a", 0.5 * ss(0.2, 0.8, nz(p * 12))), "#1a1512", 0.5 * ss(0.5, 0.9, nz(p * 20))), r_auto(["pe" + n, "pw" + n]), tris=900, voxel=0.004, suav=3, pliegue=L.pliegues(0.0012, 40, 20), mat="gomaG")

def cabeza():
    # cuello: brazo de farol galvanizado que sale del tarro, se curva y cae
    pts = [tuple(V((0, 0.1, 1.9))), (0, 0.24, 1.98), (0, 0.42, 2.0), (0, 0.55, 1.88), (0, 0.58, 1.74)]
    tube(pts, 0.026, galva, "cuello", mat="galva")
    for t in pts[1:4]: tor(0.03, 0.006, t, "#5e625f", "cuello", mat="galva")
    cable([pts[0], (0.04, 0.26, 2.0), (0.03, 0.44, 2.02), (0.02, 0.56, 1.86)], 0.007, "cuello")
    # racimo de focos de faena (reflector redondo con vidrio al frente) en una barra: son los ojos de araña, dos grandes y cuatro chicos
    bar = V((0, 0.58, 1.7)); tube([(-0.17, 0.56, 1.74), (0, 0.6, 1.71), (0.17, 0.56, 1.74)], 0.012, "#5e625f", "cabeza", mat="galva")
    tube([(-0.1, 0.6, 1.62), (0, 0.62, 1.6), (0.1, 0.6, 1.62)], 0.01, "#5e625f", "cabeza", mat="galva")
    def carcasa(p, n_):
        c = mezcla("#5f665f", "#3a3f3b", 0.5 * ss(0.1, 0.8, nz(p * 25))); c = mezcla(c, "#6b3f24", 0.6 * ss(0.45, 0.75, nz(p * 11 + V((3, 1, 1)))))
        return mezcla(c, "#141513", 0.5 * ss(0.5, 0.9, nz(p * 6 + V((1, 7, 2)))))
    for k, (x, z, yaw, pit, r) in enumerate(((0.065, 1.66, 12, 22, 0.055), (-0.065, 1.66, -12, 22, 0.055), (0.15, 1.73, 40, 12, 0.032), (-0.15, 1.73, -40, 12, 0.032), (0.06, 1.75, 8, 6, 0.026), (-0.06, 1.75, -8, 6, 0.026))):
        d = V((math.sin(math.radians(yaw)), math.cos(math.radians(yaw)) * math.cos(math.radians(pit)), -math.sin(math.radians(pit)))).normalized(); q = d.to_track_quat("Z", "Y").to_euler(); o = V((x, 0.62 + 0.02 * (r > 0.04), z))
        L.rigido("foco", F(20).torno([(0.0, -r * 0.9), (r * 0.55, -r * 0.85), (r * 0.95, -r * 0.35), (r * 1.05, 0.0), (r * 1.12, r * 0.08), (r * 1.0, r * 0.12)], c=tuple(o), n=20, rot=q), carcasa, L.r_fijo("cabeza"), tris=160, mat="pintura")
        encendido = k in (0, 3)
        pieza(F(16).esf(tuple(o + d * r * 0.06), (r * 0.98, r * 0.98, r * 0.18), rot=q), "#f3e7c4" if encendido else "#5a5848", "cabeza", "luz" if encendido else "vidrio", liso=True, prio=1.5)
        if not encendido:
            for j in (-1, 0, 1): box(tuple(o + d * r * 0.15 + (Euler(q).to_matrix() @ V((0, j * r * 0.45, 0)))), (r * 2, 0.004, 0.004), "#2e2c26", "cabeza", rot=tuple(q), bev=0.001, mat="pintura")   # rejilla
        tube([tuple(o - d * r * 0.8), tuple(o - d * r * 1.6 + V((0, 0, 0.02))), (x * 0.6, 0.58, 1.72 if z > 1.7 else 1.62)], 0.006, CABLE, "cabeza", mat="goma")
    # el liniero: cabeza quemada colgando bajo los faroles, casco trizado, cables entrando por la boca
    h = (V(H["liniero"][1]) - OH) + V((0, 0.02, -0.06))
    f = F(14).esf(tuple(h), (0.075, 0.085, 0.095)).esf(tuple(h + V((0, 0.05, -0.06))), (0.05, 0.05, 0.035))   # cráneo + mandíbula caída
    f.tubo([tuple(h + V((0, -0.02, 0.07))), tuple((V(H["liniero"][1]) - OH) + V((0, -0.01, 0.12)))], 0.03)
    f.esf(tuple(h + V((0, 0.06, 0.035))), (0.07, 0.03, 0.03))   # frente bajo la careta
    L.blando("liniero", f, quemada, L.r_fijo("liniero"), tris=1600, voxel=0.004, suav=3, pliegue=L.pliegues(0.001, 50, 30), mat="quemado")
    for j in range(10):   # dientes al aire: los labios se quemaron
        x = -0.03 + j * 0.0067; yy = 0.1 - 0.012 * (abs(j - 4.5) / 4.5) ** 2
        pieza(F(6).cil(h + V((x, yy, -0.05)), h + V((x, yy + 0.002, -0.064)), 0.003, 0.0024), "#b3a37a" if j % 3 else "#6e6048", "liniero", "plastico", liso=True)
    for j in range(8):
        x = -0.024 + j * 0.0068; yy = 0.094 - 0.012 * (abs(j - 3.5) / 3.5) ** 2
        pieza(F(6).cil(h + V((x, yy, -0.085)), h + V((x, yy + 0.002, -0.071)), 0.003, 0.0024), "#b3a37a", "liniero", "plastico", liso=True)
    def casco(p, n_):
        c = mezcla("#c49a2c", "#7a5c1a", 0.5 * ss(0.2, 0.8, nz(p * 14))); c = mezcla(c, "#1a1612", 0.7 * ss(0.4, 0.8, nz(p * 7 + V((5, 5, 5)))))
        if abs(nz(p * 30)) < 0.03: c = mezcla(c, "#0e0c0a", 0.9)   # trizaduras
        return c
    cq = Euler((math.radians(18), math.radians(-14), 0))
    L.rigido("casco", F(20).casquete(tuple(h + V((0, 0.0, 0.03))), (0.095, 0.105, 0.085), 0.0, 1.0, rot=cq), casco, L.r_fijo("liniero"), tris=500, mat="plastico", prio=1.4)
    L.rigido("ala", F(20).toro(tuple(h + V((0, 0.012, 0.03))), 0.1, 0.008, rot=cq, esc=(1, 1.12, 0.4)), casco, L.r_fijo("liniero"), tris=200, mat="plastico", prio=1.4)
    box(tuple(h + V((0, 0.0, 0.118))), (0.02, 0.17, 0.012), casco, "liniero", rot=tuple(cq), bev=0.005, mat="plastico")
    def visor(p, n_):
        c = mezcla("#22302a", "#0e1411", 0.5 * ss(0.2, 0.8, nz(p * 20)))
        if abs(nz(p * 45 + V((2, 2, 2)))) < 0.025: c = mezcla(c, "#9aa69a", 0.8)   # trizaduras
        return mezcla(c, "#3a2a1a", 0.5 * ss(0.55, 0.85, nz(p * 12)))
    vq = Euler((math.radians(-78), 0, 0)); vc = h + V((0, 0.025, -0.005))
    box(tuple(h + V((0, 0.092, 0.02))), (0.15, 0.007, 0.072), visor, "liniero", rot=(math.radians(-12), 0, 0), bev=0.003, curva=9.0, mat="vidrio", prio=1.5)
    box(tuple(h + V((0, 0.088, 0.058))), (0.155, 0.014, 0.012), "#2a2620", "liniero", rot=(math.radians(-12), 0, 0), bev=0.004, curva=9.0, mat="plastico")
    for sg in (1, -1): cy2(0.012, 0.012, tuple(h + V((sg * 0.09, 0.0, 0.02))), "#2a2620", "liniero", rot=(0, R90, 0), bev=0.003, mat="plastico")   # pivotes
    for k in range(3): cable([tuple(h + V((0.025 * (k - 1), -0.06, 0.02))), tuple(h + V((0.03 * (k - 1), -0.12, 0.08))), (0.03 * (k - 1), 0.5, 1.7)], 0.006, "liniero")   # cables por la nuca
    for k in range(3): cable([tuple(h + V((0.03 * (k - 1), 0.0, 0.1))), (0.02 * (k - 1), 0.56, 1.66)], 0.006, "cabeza")

def pata(k, hip, kn, an, ft, d):
    f, t, m = "f%d" % k, "t%d" % k, "m%d" % k; lado = math.copysign(1, d.x); side = d.cross(V((0, 0, 1))).normalized()
    # tramo de arriba: poste de madera impregnada con escalones de fierro, placa y abrazaderas
    a = hip + (kn - hip).normalized() * 0.04; b = kn + V((0, 0, 0.04)); ax = (b - a).normalized(); Ln = (b - a).length
    L.rigido("poste", F(14).cil(a, b, 0.052, 0.042), madera(a, b), r_auto([f]), tris=180, mat="madera")
    for i in range(6):   # escalones de liniero, alternados
        tt = 0.22 + i * 0.11; pz = a + ax * Ln * tt; sd = side * (1 if i % 2 else -1)
        tube([tuple(pz + sd * 0.04), tuple(pz + sd * 0.09), tuple(pz + sd * 0.09 + ax * 0.03)], 0.0055, "#5e5a54", f, mat="galva")
    pp = a + ax * Ln * 0.5 + V((0, 0, 0.0)) + ax.cross(side).normalized() * 0.046
    box(tuple(pp), (0.035, 0.004, 0.05), lambda p, n_: mezcla("#9a9c94", "#54504a", 0.6 * ss(0.3, 0.8, nz(p * 60))), f, rot=tuple(ax.to_track_quat("Z", "X").to_euler()), bev=0.002, mat="galva")
    for tt in (0.1, 0.82): tor(0.05 - 0.008 * tt, 0.006, tuple(a + ax * Ln * tt), "#4e4c48", f, rot=tuple(eje(a, b)), mat="galva")
    # rodilla: cruceta con aisladores de pin y dos cadenas de suspensión, con su riostra
    up = ((kn - hip).normalized() + (kn - an).normalized()).normalized(); zz = (up - side * up.dot(side)).normalized()
    cr = kn + zz * 0.07; cq = Matrix((side, zz.cross(side), zz)).transposed().to_euler()
    box(tuple(cr), (0.5, 0.055, 0.06), madera(cr - side * 0.25, cr + side * 0.25), t, rot=tuple(cq), bev=0.008, mat="madera")
    for sg in (1, -1): tube([tuple(kn - ax * 0.12), tuple(cr + side * 0.15 * sg - V((0, 0, 0.03)))], 0.006, "#6a6e6b", t, mat="galva")
    for x in (-0.16, 0.0, 0.16): aislador_pin(cr + side * x + zz * 0.032, t, 1.0 if x else 1.15, zz)
    L.blando("rodilla%d" % k, F(10).esf(tuple(kn), (0.06, 0.06, 0.06)).tubo([tuple(kn.lerp(hip, 0.06)), tuple(kn), tuple(kn.lerp(an, 0.06))], 0.05), quemada, r_auto([f, t]), tris=260, voxel=0.005, suav=3, pliegue=L.pliegues(0.0015, 34, 14), mat="quemado")
    for sg in (1, -1): box(tuple(kn + side * 0.062 * sg), (0.012, 0.11, 0.11), "#5c605d", t, rot=tuple(cq), bev=0.006, mat="galva"); cy2(0.022, 0.03, tuple(kn + side * 0.072 * sg), "#3e403e", t, rot=tuple(side.to_track_quat("Z", "Y").to_euler()), bev=0.004, mat="galva")
    puntas = []
    for sg in (1, -1): puntas.append(cadena_aisl(cr + side * 0.23 * sg - V((0, 0, 0.03)), t, 4))
    # canilla: tubo galvanizado ahusado de la rodilla al tobillo, con brida apernada
    L.rigido("tubo", F(14).cil(kn - V((0, 0, 0.02)), an, 0.042, 0.032), galva, L.r_fijo(t), tris=120, mat="galva")
    br = kn.lerp(an, 0.1); qb = eje(kn, an); cy2(0.06, 0.02, tuple(br), "#6c706d", t, rot=tuple(qb), bev=0.004, mat="galva")
    for j in range(6):
        aa = j * math.pi / 3; o = Euler(qb).to_matrix() @ V((math.cos(aa) * 0.05, math.sin(aa) * 0.05, 0.012)); sph(tuple(br + o), (0.006,)*3, "#3e403e", t, seg=6, mat="galva")
    for j in (0.45, 0.7): tor(0.038, 0.005, tuple(kn.lerp(an, j)), "#55524c", t, rot=tuple(qb), mat="galva")
    cable([tuple(kn + side * 0.05), tuple(kn.lerp(an, 0.5) + side * 0.06), tuple(an + side * 0.04)], 0.007, t)
    # tobillo: nudo de carne y cable con la abrazadera del poste
    L.blando("tobillo%d" % k, F(10).esf(tuple(an), (0.055, 0.055, 0.06)).tubo([tuple(an.lerp(kn, 0.08)), tuple(an.lerp(ft, 0.12))], [0.045, 0.04]), quemada, r_auto([t, m]), tris=260, voxel=0.005, suav=3, pliegue=L.pliegues(0.0015, 34, 14), mat="quemado")
    for sg in (1, -1): tube([tuple(an.lerp(kn, 0.06) + side * 0.045 * sg), tuple(an + side * 0.06 * sg), tuple(an.lerp(ft, 0.1) + side * 0.045 * sg)], 0.006, "#5e5a54", t, mat="galva", regla=r_auto([t, m]))
    # metatarso: riel de acero oxidado, más delgado, que termina en pie de hormigón con fierros = garras (se clavan en muros)
    base = ft + V((0, 0, 0.06)) - d * 0.03
    L.rigido("riel", F(10).cil(an, base + V((0, 0, 0.03)), 0.03, 0.022), lambda p, n_: mezcla(mezcla("#5a4030", "#2e2620", 0.5 * ss(0.2, 0.8, nz(p * 14))), "#7a4a28", 0.5 * ss(0.5, 0.8, nz(p * 30))), L.r_fijo(m), tris=90, mat="chapa")
    L.rigido("pie", F(10).caja(tuple(base), (0.1, 0.09, 0.08), r=0.02, rot=Euler((random.uniform(-0.3, 0.3), random.uniform(-0.3, 0.3), random.uniform(0, 3)))), hormigon, L.r_fijo(m), tris=120, mat="pintura")
    for j in range(4):
        aa = math.atan2(d.y, d.x) + (j - 1.5) * 0.55; o = V((math.cos(aa), math.sin(aa), 0))
        tube([tuple(base + o * 0.02 + V((0, 0, 0.02))), tuple(base + o * 0.08 + V((0, 0, 0.01))), tuple(base + o * 0.13 + V((0, 0, -0.03))), tuple(base + o * 0.14 + V((0, 0, -0.065)))], 0.0065, "#5a3a24", m, mat="chapa", n=3)
    for j in range(3):
        aa = j * 2.1 + 1.0; o = V((math.cos(aa), math.sin(aa), 0))
        cable([tuple(base + V((0, 0, 0.05))), tuple(base + o * 0.07 + V((0, 0, 0.02))), tuple(base + o * 0.11 + V((0, 0, -0.05)))], 0.006, m)
    # carne que traga el poste en la cadera, con cables
    L.blando("cadera%d" % k, F(12).esf(tuple(hip + d * 0.07), (0.075, 0.075, 0.07)).tubo([tuple(hip + d * 0.02), tuple(hip + (kn - hip) * 0.22)], [0.07, 0.05]), quemada, r_auto([f, "cuerpo"]), tris=320, voxel=0.006, suav=3, pliegue=L.pliegues(0.0015, 30, 12), mat="quemado")
    # alimentación: cable grueso del cuerpo a la cruceta, con comba
    cable(caten(CEN + V((lado * 0.06, 0.02, 0.18)), cr + side * 0.16 + V((0, 0, 0.06)), 0.12, 8), 0.011, f)
    return cr, side, puntas

def tendido_cables(R):
    # conductores colgando entre crucetas vecinas, y cortados que cuelgan con el cobre al aire
    orden = [0, 1, 2, 3, 7, 6, 5, 4]
    for i in range(len(orden) - 1):
        a, b = R[orden[i]], R[orden[i + 1]]
        if i == 3: continue
        for sg in (1, -1):
            pa, pb = a[0] + a[1] * 0.16 * sg + V((0, 0, 0.09)), b[0] + b[1] * 0.16 * sg + V((0, 0, 0.09))
            cable(caten(pa, pb, 0.18 + 0.05 * sg, 10), 0.0045, "t%d" % orden[i], col=CABLE2)
    for k, (cr, side, puntas) in enumerate(R):
        for j, p in enumerate(puntas):
            if (k + j) % 2 == 0:
                ln = 0.35 + 0.25 * random.random(); q = [tuple(p), tuple(p + V((0.03, 0.02, -ln * 0.5))), tuple(p + V((0.05, 0.0, -ln)))]
                cable(q, 0.0045, "t%d" % k, col=CABLE2)
                for m in range(4): tube([q[-1], tuple(V(q[-1]) + V((random.uniform(-0.02, 0.02), random.uniform(-0.02, 0.02), -0.03)))], 0.0012, COBRE, "t%d" % k, mat="cobre")

def capullos():
    for k, (x, y, z, h) in enumerate(((0.12, -0.12, 0.98, 0.42), (-0.14, 0.0, 1.05, 0.38), (0.0, -0.24, 0.9, 0.44), (0.1, 0.1, 1.08, 0.3))):
        c = V((x, y, z)); f = F(12)
        f.esf(tuple(c + V((0, 0, h * 0.42))), (0.045, 0.05, 0.055))                     # cabeza, inclinada
        f.esf(tuple(c + V((0, 0, h * 0.22))), (0.075, 0.06, 0.1))                        # hombros y pecho
        f.cil(c + V((0, 0, h * 0.18)), c + V((0, 0, -h * 0.3)), 0.07, 0.045)
        L.blando("cap%d" % k, f, piel_muerta, L.r_fijo("cuerpo"), tris=700, voxel=0.006, suav=3, pliegue=L.pliegues(0.002, 28, 10), mat="piel")
        pts = []
        for i in range(30):   # el cable lo envuelve en espiral
            tt = i / 29; a = tt * 9 * math.pi; zz = c.z + h * 0.48 - tt * h * 0.82; rr = (0.055 if zz > c.z + h * 0.34 else 0.08 - 0.03 * max(0, -(zz - c.z) / h)) + 0.006
            pts.append((c.x + math.cos(a) * rr, c.y + math.sin(a) * rr * 0.85, zz))
        cable(pts, 0.0065, n=1)
        for s in (1, -1): box(tuple(c + V((s * 0.022, 0.012, -h * 0.36))), (0.03, 0.06, 0.035), "#211b16", "cuerpo", bev=0.01, mat="goma")   # botas que asoman
        cable([tuple(c + V((0, 0, h * 0.5))), tuple(c.lerp(CEN + V((0, -0.05, -0.45)), 0.5) + V((0.02, 0, 0))), tuple(CEN + V((0, -0.05, -0.45)))], 0.006)

if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    L.PARTES.clear(); L.HUESOS.clear(); L.HUESOS.update(H); L.ORDEN[:] = list(H); L.HUESOS_BASE = dict(H)
    e.cuelgan = []; e.voc, e.nivel = "tendido", 4; e.P = np.zeros((3, 3)); e.T = np.array([[0, 1, 2]])
    L.TEXTURA = TEX; L.LADOS = {"color": TEX, "relieve": TEX, "material": TEX // 2}; L.SEM, L.LADO = (3.0, 1.0, 7.0), 0.0
    RA = r_auto()
    i0 = len(L.PARTES); transformador(); carne_cuerpo(); mover(i0, ESC_CUERPO)
    i0 = len(L.PARTES); cabeza(); mover(i0, Matrix.Translation(OH))
    pedipalpos()
    R = [pata(k, *PATAS[k]) for k in range(8)]
    tendido_cables(R); capullos()
    L.terminar(os.path.join(OUT, "tendido.glb"), extras={"cuelgan": [], "jefe": "tendido"}, mugre=0.35)
    print("## tendido", sum(len(p.bm.faces) for p in L.PARTES), "caras")
