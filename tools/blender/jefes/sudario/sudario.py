# EL SUDARIO — abominación gigante de Metrorunners (concepto). ~10 m en el juego (se arma de 2 m y se escala ×5).
# Un gigante encorvado envuelto en cientos de láminas de plástico de cuarentena cosidas; en vez de cara, un racimo de máscaras antigás
# de los que se tragó, con mangueras colgando como pelo. Brazos larguísimos que arrastra; dos bracitos sujetan el sudario desde dentro.
import sys, os, math
T = "/home/user/mr/tools/blender/trajes"; sys.path.insert(0, T); sys.path.insert(0, os.path.dirname(T))
from piezas import *
from piezas import _lim
import cuerpo as C, numpy as np
from ingeniero import tela
from mathutils import Vector, Matrix, Euler, noise
OUT = "/home/user/sudario/out"; TEX = int(os.environ.get("TEX", "1024"))
nz = noise.noise
PIEL, PIEL2, VENA, HUESO, PLAS, PLAS2, LONAO, GOMA, FILT, OXI = "#7f8072", "#4d4a45", "#3d2f3a", "#cfc6ae", "#9a9886", "#5f5c4d", "#34322b", "#1b1c1e", "#7d7034", "#6b4630"

H = {"hips": (None, (0, -0.02, 0.98)), "spine": ("hips", (0, 0.0, 1.18)), "chest": ("spine", (0, 0.07, 1.46)), "neck": ("chest", (0, 0.2, 1.70)), "head": ("neck", (0, 0.30, 1.80))}
for s, n in ((1, "R"), (-1, "L")):
    H["th" + n] = ("hips", (s * 0.13, -0.02, 0.95)); H["kn" + n] = ("th" + n, (s * 0.17, 0.14, 0.52)); H["an" + n] = ("kn" + n, (s * 0.16, -0.06, 0.12)); H["to" + n] = ("an" + n, (s * 0.16, 0.06, 0.03))
    H["sh" + n] = ("chest", (s * 0.25, 0.06, 1.60)); H["el" + n] = ("sh" + n, (s * 0.43, 0.12, 1.14)); H["wr" + n] = ("el" + n, (s * 0.50, 0.22, 0.62))
    H["bs" + n] = ("chest", (s * 0.11, 0.17, 1.40)); H["be" + n] = ("bs" + n, (s * 0.2, 0.25, 1.24)); H["bw" + n] = ("be" + n, (s * 0.24, 0.2, 1.1))
# puntas (para pesos): hijo implícito de cada hueso terminal
PUNTA = {"head": (0, 0.36, 1.9), "toR": (0.16, 0.18, 0.02), "toL": (-0.16, 0.18, 0.02), "wrR": (0.54, 0.34, 0.1), "wrL": (-0.54, 0.34, 0.1), "bwR": (0.26, 0.16, 1.02), "bwL": (-0.26, 0.16, 1.02)}

def segmentos(nombres):
    hijos = {}
    for h, (pa, p) in H.items():
        if pa: hijos.setdefault(pa, []).append(h)
    S = []
    for h in nombres:
        a = Vector(H[h][1]); bs = [Vector(H[c][1]) for c in hijos.get(h, []) if c in nombres] or [Vector(PUNTA.get(h, a + Vector((0, 0, 0.05))))]
        for b in bs: S.append((h, a, b))
    return S

def r_auto(nombres, sig=0.05):
    S = segmentos(nombres)
    def f(p):
        d = []
        for h, a, b in S:
            ab = b - a; t = max(0.0, min(1.0, (p - a).dot(ab) / max(1e-9, ab.length_squared))); d.append(((a + ab * t - p).length, h))
        d.sort(); o = {}
        for q, h in d[:3]: o[h] = o.get(h, 0) + math.exp(-(q - d[0][0]) / sig)
        t = sum(o.values()); return _lim({h: w / t for h, w in o.items()})
    return f

def piel(p, n):
    v = 0.5 + 0.5 * nz(p * 6); c = mezcla(PIEL, PIEL2, 0.55 * v)
    vena = abs(nz(Vector((p.x * 30, p.y * 30, p.z * 9)) + Vector((4, 2, 7))))
    if vena < 0.08: c = mezcla(c, VENA, 0.75 * (1 - vena / 0.08))
    c = mezcla(c, "#5a5048", 0.4 * ss(0.0, 0.6, nz(p * 12)))
    c = mezcla(c, "#4a3a40", 0.5 * ss(0.35, 0.8, nz(p * 3 + Vector((1, 8, 3)))))   # moretones
    return c

def plastico(base, oscuro):
    def f(p, n):
        a = math.atan2(p.x, p.y); c = mezcla(base, oscuro, 0.45 * ss(0.0, 0.7, nz(Vector((p.x * 4, p.y * 4, p.z * 1.2)))))   # chorreos verticales de mugre
        if abs(math.sin(a * 6 + nz(p * 3) * 0.8)) < 0.07: c = mezcla(c, "#2a2924", 0.55)          # costuras
        c = mezcla(c, "#c9c39a", 0.25 * ss(0.55, 0.75, nz(p * 9 + Vector((2, 2, 2)))))            # cinta y parches
        c = mezcla(c, "#5e6a2c", 0.35 * ss(0.62, 0.8, nz(p * 5 + Vector((7, 1, 4)))) * ss(1.0, 0.3, p.z))
        c = mezcla(c, "#2c2a22", 0.6 * ss(0.5, 0.0, p.z))   # ruedo sucio, arrastrado
        c = mezcla(c, "#3a2a24", 0.4 * ss(0.6, 0.85, nz(p * 7 + Vector((3, 9, 1)))))   # manchas de contaminación abajo
        return c
    return f

def cuerpo():
    f = F(14); sp = [(0, -0.02, 0.98), (0, 0.0, 1.18), (0, 0.06, 1.38), (0, 0.12, 1.55), (0, 0.2, 1.69)]
    f.tubo(sp, [0.1, 0.075, 0.13, 0.16, 0.08])
    f.esf((0, 0.07, 1.47), (0.2, 0.15, 0.17)); f.esf((0, -0.06, 1.5), (0.17, 0.12, 0.16))                    # pecho hundido y joroba
    for i in range(7):                                                                                        # costillas que asoman
        z = 1.53 - i * 0.045; w = 0.19 - i * 0.008
        for s in (1, -1): f.tubo([(0, 0.17 - i * 0.006, z), (s * w * 0.7, 0.14, z - 0.01), (s * w, 0.0, z - 0.03), (s * w * 0.8, -0.13, z - 0.02)], 0.012)
    for i in range(9): f.esf((0, -0.15 - 0.03 * math.sin(i * 0.35), 1.62 - i * 0.07), 0.026)                 # vértebras de la espalda
    f.tubo([(0, 0.2, 1.69), (0, 0.27, 1.77), (0, 0.31, 1.82)], [0.07, 0.06, 0.07])                              # cuello largo
    f.esf((0, 0.34, 1.86), (0.12, 0.12, 0.11))
    for s in (1, -1):
        f.esf((s * 0.22, 0.05, 1.6), 0.07)
        f.tubo([(s * 0.25, 0.06, 1.6), (s * 0.43, 0.12, 1.14), (s * 0.50, 0.22, 0.62)], [0.055, 0.045, 0.035])  # brazo largo
        f.esf((s * 0.43, 0.12, 1.14), 0.052)
        f.esf((s * 0.505, 0.24, 0.57), (0.055, 0.04, 0.07))                                                    # palma
        for k, (dx, ln) in enumerate(((-0.035, 0.3), (-0.012, 0.36), (0.012, 0.34), (0.035, 0.26))):        # dedos larguísimos con nudillos
            a = Vector((s * (0.5 + dx), 0.26, 0.53)); b = a + Vector((s * dx * 1.5, 0.05, -ln * 0.5)); c = b + Vector((s * dx, 0.06, -ln * 0.5))
            f.tubo([tuple(a), tuple(b), tuple(c)], [0.014, 0.012, 0.006]); f.esf(tuple(b), 0.015)
        f.tubo([(s * 0.11, 0.17, 1.40), (s * 0.2, 0.25, 1.24), (s * 0.24, 0.2, 1.1)], [0.03, 0.024, 0.02])   # bracitos del pecho
        f.tubo([(s * 0.13, -0.02, 0.95), (s * 0.17, 0.14, 0.52), (s * 0.16, -0.06, 0.12), (s * 0.16, 0.12, 0.03)], [0.07, 0.05, 0.035, 0.03])  # piernas de garza
    L.blando("cuerpo", f, piel, r_auto([h for h in H if not h.startswith("to")] + ["toR", "toL"]), tris=9000, voxel=0.0075, suav=6, pliegue=L.pliegues(0.0012, 18, 8), mat="piel")

def fauces():
    # el pecho se abre en vertical: costillas como colmillos alrededor de una cavidad oscura
    pieza(F(14).esf((0, 0.16, 1.36), (0.09, 0.05, 0.2)), "#1d0e10", "chest", "piel", liso=True, prio=1.2)
    for k in range(7):
        z = 1.48 - k * 0.04
        for s in (1, -1):
            a = Vector((s * 0.085, 0.165, z + 0.04)); b = a + Vector((-s * 0.06, 0.08, -0.025))
            pieza(F(8).cil(a, b, 0.014, 0.002), HUESO if k % 2 else "#b7ab8c", "chest", "plastico", liso=True, prio=1.3)

def mascaras():
    c = Vector((0, 0.34, 1.86)); S_ = 1.55; rng = [(0.0, 0.25), (0.6, 0.15), (-0.6, 0.15), (1.2, 0.05), (-1.2, 0.05), (0.35, -0.25), (-0.35, -0.25), (0.0, 0.62), (0.9, -0.35), (-0.9, -0.35)]
    for k, (yaw, pit) in enumerate(rng):
        d = Vector((math.sin(yaw) * math.cos(pit), math.cos(yaw) * math.cos(pit), math.sin(pit))).normalized(); p = c + d * 0.13
        q = d.to_track_quat("Y", "Z").to_euler(); rot = (q.x, q.y, q.z)
        box(tuple(p), (0.07 * S_, 0.04 * S_, 0.06 * S_), GOMA if k % 3 else "#2f3a2e", "head", rot=rot, bev=0.018, mat="goma")
        for sx in (1, -1):
            o = Matrix.Rotation(q.z, 3, "Z") @ Matrix.Rotation(q.x, 3, "X") @ Vector((sx * 0.028, 0.031, 0.018))
            cy2(0.017, 0.012, tuple(p + o), "#14120f", "head", rot=(q.x + R90, q.y, q.z), bev=0.002, mat="plastico")
        o = Matrix.Rotation(q.z, 3, "Z") @ Matrix.Rotation(q.x, 3, "X") @ Vector((0, 0.045, -0.028))
        cy2(0.025, 0.032, tuple(p + o), FILT if k % 2 else "#6e7366", "head", rot=(q.x + R90, q.y, q.z), bev=0.004, mat="pintura")
        if k in (1, 2, 5, 6, 8, 9):   # mangueras que cuelgan como pelo
            a = p + o; hose([tuple(a), tuple(a + Vector((d.x * 0.06, d.y * 0.03, -0.06))), tuple(a + Vector((d.x * 0.1, 0.02, -0.25))), tuple(a + Vector((d.x * 0.11, 0.0, -0.5))), tuple(a + Vector((d.x * 0.1, -0.02, -0.7)))], 0.011, "#26282b", "head", nombre="pelo%d" % k)

def sudario():
    # capa exterior: láminas de plástico de cuarentena cosidas, del hombro al suelo, con ruedo roto
    zt = 1.62
    def pt(u, v, R0=0.32, R1=0.62, sem=0.0):
        a = math.pi + u * 2.5; L_ = 1.62 - 0.22 * abs(nz(Vector((u * 4 + sem, 0, 0)))) - 0.25 * max(0, math.cos(a)) ** 2 + 0.12 * max(0, -math.cos(a))   # abierto por delante, cola atrás
        z = zt - L_ * v; arr = max(0.0, 0.03 - z); z = max(0.02, z)
        r = R0 + (R1 - R0) * v ** 0.85 + (0.06 * math.sin(a * 13 + v * 2) + 0.03 * math.sin(a * 29)) * v ** 1.3 + 0.025 * nz(Vector((u * 5, v * 4, sem))) + arr * 1.5
        return Vector((math.sin(a) * r, math.cos(a) * r * 0.85 - 0.08, z))
    us = [-1.0, -0.6, -0.25, 0.25, 0.6, 1.0]
    tela("sudario", "chest", lambda u, v: pt(u, v), us, 4, 30, 16, plastico(PLAS, PLAS2), mat="plastico", grosor=0.006, u0=-1.0, u1=1.0, fija=0.08,
         nor=lambda u, v: Vector((math.sin(math.pi + u * 2.5), math.cos(math.pi + u * 2.5), 0)))
    # capa interior: lona oscura más corta, se ve por los rotos de delante
    tela("lonai", "chest", lambda u, v: pt(u, v, 0.24, 0.5, 5.0) - Vector((0, 0, 0.0)) * v, [-1.0, -0.5, 0.0, 0.5, 1.0], 3, 22, 10, plastico(LONAO, "#1c1b17"), mat="lona", grosor=0.005, u0=-1.0, u1=1.0, fija=0.1,
         nor=lambda u, v: Vector((math.sin(math.pi + u * 2.5), math.cos(math.pi + u * 2.5), 0)))
    # capucha de plástico sobre la joroba
    tela("capucha", "neck", lambda u, v: Vector((math.sin(math.pi + u * 1.8) * (0.1 + 0.2 * v), 0.32 + math.cos(math.pi + u * 1.8) * (0.1 + 0.2 * v) - 0.16 * v, 1.99 - 0.42 * v + 0.04 * math.sin(u * 7) * v)), [-1.0, 0.0, 1.0], 2, 18, 8, plastico(PLAS, PLAS2), mat="plastico", grosor=0.005, u0=-1.0, u1=1.0, fija=0.15,
         nor=lambda u, v: Vector((math.sin(math.pi + u * 1.8), math.cos(math.pi + u * 1.8), 0.3)))

def fierros():
    # fierros de construcción clavados en la espalda y cinta de peligro enredada
    for k, (x, z, dx, dz) in enumerate(((0.06, 1.55, 0.1, 0.3), (-0.08, 1.45, -0.15, 0.25), (0.02, 1.35, 0.05, 0.35), (-0.03, 1.62, -0.05, 0.28))):
        a = Vector((x, -0.17, z)); b = a + Vector((dx, -0.18, dz)); tube([tuple(a), tuple(b)], 0.008, OXI, "chest", mat="chapa")
    for s in (1, -1):
        for k in range(3): tor(0.05 - 0.008 * k, 0.006, (s * (0.47 - 0.02 * k), 0.17, 0.85 - 0.05 * k), "#3a3226", "el" + ("R" if s > 0 else "L"), rot=(0.3, s * 0.4, 0), mat="lona")

if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    L.PARTES.clear(); L.HUESOS.clear(); L.HUESOS.update(H); L.ORDEN[:] = list(H); L.HUESOS_BASE = dict(H)
    e.cuelgan = []; e.voc, e.nivel = "sudario", 4; e.P = np.zeros((3, 3)); e.T = np.array([[0, 1, 2]])
    L.TEXTURA = TEX; L.LADOS = {"color": TEX, "relieve": TEX, "material": TEX // 2}; L.SEM, L.LADO = (3.0, 1.0, 7.0), 0.0
    cuerpo(); fauces(); mascaras(); sudario(); fierros()
    L.terminar(os.path.join(OUT, "sudario.glb"), extras={"cuelgan": e.cuelgan, "jefe": "sudario"}, mugre=0.3)
    print("## sudario", sum(len(p.bm.faces) for p in L.PARTES), "caras")
