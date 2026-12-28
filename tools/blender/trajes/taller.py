# Metrorunners · tools/blender/trajes/taller.py — taller de los trajes: estado del traje que se arma, materiales gastados, apoyo en el cuerpo y formas simples.
# Las formas (box, sph, cy2, tor, tube...) se llaman y miden como en el prototipo aprobado (prototipo/v10x.py). Cada una va a UN hueso (bn) y
# lleva bisel y desgaste horneados con personaje_lib.py. Las piezas armadas con ellas (hombreras, petos, capas...) están en piezas.py.
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix, Euler, noise
from mathutils.bvhtree import BVHTree
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import personaje_lib as L
import cuerpo as C
from personaje_lib import F, duro, banda, r_fijo, ss, hexc, mezcla

STEEL, RUB, BONE, DK, LEA = "#8a9098", "#1d1d1f", "#e4e0d6", "#2a2c30", "#5c3d27"
AC = {"atleta": "#e07a22", "ingeniero": "#d6aa35", "medica": "#3fa76c", "veterinario": "#2a9aa8", "grafitera": "#d23aa0", "cantante": "#d24aae"}
VC = {"atleta": "#d9772a", "ingeniero": "#c9a23f", "medica": "#e6e9e3", "veterinario": "#5c3d27", "grafitera": "#c8379a", "cantante": "#e6e3de"}
FY0 = {"atleta": .118, "ingeniero": .14, "medica": .175, "veterinario": .15, "grafitera": .14, "cantante": .16}
nz, nvec = noise.noise, noise.noise_vector


class Estado: pass
e = Estado()   # el traje que se está armando: voc, nivel, medidas (M), cuerpo (P, T, árbol), cadenas que cuelgan
L.HUESOS_BASE = dict(L.HUESOS)


# material -> clase de trama que le pone el juego (js/juego/gente-trama.js): la misma tela y el mismo cuero de fotos que la gente del lore. Lo que no está aquí y no es metal va liso (5)
_TRAMA = {**dict.fromkeys(("tela", "pano", "tejido", "nailon", "lona", "soga", "encerado"), 0), "ripstop": 1, "espuma": 1, "lana": 2, "cuero": 3, "piel": 4, "pelo": 6, "piel2": 6, "pelaje": 6}


def empieza(voc, nivel, G):
    L.CLASE = {k: _TRAMA.get(k, 5) * 0.08 for k, q in L.MATS.items() if q[1] < 0.5}
    L.PARTES.clear(); M = C.medidas(nivel, voc); e.voc, e.nivel, e.M, e.A, e.V, e.T = voc, nivel, M, AC[voc], VC[voc], G["T"]; e.G = G
    e.SH, e.LG, e.SX = M["sh"], M["lg"], 0.184 + M["sh"]; e.FY = FY0[voc] * (1 + 0.13 * M["f"]); e.miembros = {}; e.apoyadas = []; e.cuelgan = []; e.espalda = None
    e.P = C.ensancha(G, M); e.dom = np.array(G["huesos"])[G["J"][np.arange(len(e.P)), G["W"].argmax(1)]]
    e.arbol = BVHTree.FromPolygons([tuple(p) for p in e.P], [tuple(int(i) for i in t) for t in G["T"]], all_triangles=True)
    H = dict(L.HUESOS_BASE)
    for h, (pa, p) in list(H.items()):   # hombros y caderas del traje van más afuera: cada miembro gira sobre su propio eje
        s = -1 if h[-1] == "L" else 1
        if h[-1] in "LR" and h[:2] in ("sh", "el", "wr"): H[h] = (pa, (p[0] + s * e.SH, p[1], p[2]))
        elif h[-1] in "LR" and h[:2] in ("th", "kn", "an", "to"): H[h] = (pa, (p[0] + s * e.LG, p[1], p[2]))
    L.HUESOS, L.ORDEN = H, list(H)


def _arbol_con_cuerpo(partes=None):
    """la oclusión de las piezas cuenta también el cuerpo que tienen debajo"""
    vs, ts = [tuple(p) for p in e.P], [tuple(int(i) for i in t) for t in e.T]
    for p in (partes or L.PARTES):
        b = len(vs); vs.extend(v.co.copy() for v in p.bm.verts); ts.extend(tuple(b + v.index for v in fc.verts) for fc in p.bm.faces)
    return BVHTree.FromPolygons(vs, ts, all_triangles=True)


L.arbol = _arbol_con_cuerpo

# ------------------------------------------------------------------ materiales gastados (se hornean en la textura de las piezas)
L.MATS.update({"pintura": (0.42, 0.0), "chapa": (0.46, 0.75), "lona": (0.92, 0.0), "espuma": (0.72, 0.0), "cromo": (0.3, 0.9), "soga": (0.9, 0.0), "piel2": (0.95, 0.0)})


def _fx_pintura(p, nh, base, k, rug, met, curv, ao):   # plancha pintada: canto y golpes saltados hasta el metal, rayas finas, chorreo
    g = nz(p * 34 + Vector((4, 1, 8))); g2 = nz(p * 120); w = max(ss(0.22, 0.5, curv * (0.75 + 0.9 * g) + 0.12 * g2), ss(0.56, 0.62, nz(p * 13 + Vector((9, 2, 5))) + 0.28 * g2))
    ry = ss(0.62, 0.8, nz(Vector((p.x * 60 + p.z * 190, p.y * 60, p.z * 40 - p.x * 25)))) * 0.35
    k *= (1 + 0.06 * g + 0.05 * nz(p * 7)) * (1 - 0.22 * ss(0.1, 0.5, nz(Vector((p.x * 90, p.y * 90, p.z * 6)))) * ss(0.9, 0.5, ao)); base = mezcla(base, (0.75, 0.75, 0.73), ry)
    w *= {4: 0.0, 3: 0.55}.get(e.nivel, 1.0) if curv < 0.45 else {4: 0.5}.get(e.nivel, 1.0)   # el élite va impecable: solo el canto vivo se gasta
    if w > 0: base = mezcla(base, (0.36, 0.35, 0.34) if w > 0.75 else (0.16, 0.15, 0.15), min(1, w * 1.4)); met = 0.8 * ss(0.5, 0.9, w); rug += 0.08
    return base, k, rug + 0.12 * max(0, g), met, nh + nvec(p * 9) * 0.03


def _fx_chapa(p, nh, base, k, rug, met, curv, ao):     # acero recuperado: óxido, abolladuras, canto vivo
    f = nz(p * 46); ox = ss(0.2, 0.42, nz(p * 11 + Vector((2, 6, 1))) + 0.35 * f + 0.5 * (0.8 - ao)); w = ss(0.2, 0.6, curv)
    k *= 1 + 0.12 * f + 0.07 * nz(Vector((p.x * 40, p.y * 40, p.z * 360))); base = mezcla(base, (0.86, 0.87, 0.88), 0.55 * w)
    base = mezcla(base, mezcla((0.36, 0.2, 0.11), (0.5, 0.3, 0.16), 0.5 + f), 0.75 * ox * (1 - 0.6 * w))
    return base, k, rug + 0.35 * ox - 0.1 * w, met * (1 - 0.85 * ox), nh + nvec(p * 17) * 0.1


def _fx_cromo(p, nh, base, k, rug, met, curv, ao):
    base = mezcla(mezcla(base, (0.9, 0.9, 0.9), 0.4 * ss(0.2, 0.6, curv)), (0.2, 0.17, 0.15), 0.5 * ss(0.75, 0.4, ao)); return base, k * (1 + 0.1 * nz(p * 60)), rug + 0.2 * max(0, nz(p * 25)), met, nh


def _fx_lona(p, nh, base, k, rug, met, curv, ao):      # lona: trama, desteñida por tramos
    k *= 1 + 0.05 * math.sin(p.x * 2600) * math.sin(p.z * 2600) + 0.1 * nz(p * 9) + 0.06 * nz(p * 60)
    return mezcla(base, (0.6, 0.58, 0.54), 0.16 * ss(0.1, 0.5, nz(p * 6 + Vector((1, 8, 3))))), k, rug, met, nh + nvec(p * 300) * 0.05 + nvec(p * 24) * 0.09


def _fx_espuma(p, nh, base, k, rug, met, curv, ao):    # protección moldeada: grano, canto raspado
    g = nz(p * 40); return mezcla(base, (0.7, 0.7, 0.68), 0.3 * ss(0.25, 0.6, curv + 0.3 * g)), k * (1 + 0.07 * g + 0.05 * nz(p * 8)), rug, met, nh + nvec(p * 260) * 0.07


def _fx_soga(p, nh, base, k, rug, met, curv, ao): return base, k * (1 + 0.28 * math.sin((p.x + p.y + p.z) * 900) + 0.1 * nz(p * 50)), rug, met, nh + nvec(p * 200) * 0.12


def _fx_piel(p, nh, base, k, rug, met, curv, ao):
    return base, k * (1 + 0.42 * nz(Vector((p.x * 70, p.y * 70, p.z * 190))) + 0.22 * nz(p * 210)), rug, met, nh + nvec(Vector((p.x * 90, p.y * 90, p.z * 220))) * 0.35


L.MAT_FX.update({"pintura": _fx_pintura, "chapa": _fx_chapa, "cromo": _fx_cromo, "lona": _fx_lona, "espuma": _fx_espuma, "soga": _fx_soga, "piel2": _fx_piel})
_CUERO = {LEA, "#3b2618", "#1c130d", "#6b4a2e", "#4a3020", "#553722", "#3a2518", "#3f2819", "#2b1e15", "#3a2a1c", "#5a3f2b", "#4a3424"}
_POLI = {DK, "#1b1c1f", "#1c1d20", "#26282c", "#3a3d42", "#2a2b2e", "#202022", "#1c1c1e", "#3a3c41"}


def mat_de(col, metal=0.0):
    if callable(col): return "pintura"
    if col == STEEL: return "chapa"
    if metal > 0.5: return "cromo"
    if col in _CUERO: return "cuero"
    if col in (RUB, "#17171a", "#1b1b1c"): return "goma"
    if col in _POLI: return "polimero"
    return "pintura" if e.nivel >= 3 else "espuma"


_rot = Euler


def pieza(f, col, bn, mat=None, liso=False, prio=1.0, regla=None): return duro("t", f, col, regla or r_fijo(bn), liso=liso, mat=mat or mat_de(col), prio=prio)


# ------------------------------------------------------------------ apoyo en el cuerpo (ya ensanchado)
def frente(x, z, w=0.04, h=0.04, d=(0, 1, 0), q=0.85):
    """hasta dónde llega el cuerpo hacia el frente (o hacia d) en el rectángulo w×h centrado en (x, z)"""
    d = Vector(d); o = []
    for i in range(5):
        for j in range(5):
            h0 = e.arbol.ray_cast(Vector((x + (i / 4 - 0.5) * w, 0, z + (j / 4 - 0.5) * h)) + d * 0.6, -d, 0.75)
            if h0[0] is not None: o.append(h0[0].dot(d))
    o.sort(); return o[min(len(o) - 1, int(len(o) * q))] if o else 0.0


def costado(side, z):
    """ancho de la pierna hacia afuera a la altura z"""
    o = [h[0].x * side for y in (-0.04, 0, 0.04) for h in [e.arbol.ray_cast(Vector((side * 0.17, y, z)), Vector((-side, 0, 0)), 0.2)] if h[0] is not None]
    return max(o) if o else 0.15


def eje(bn, z, dz=0.03, q=90):
    """centro (x, y) y radio del brazo o la pierna a la altura z"""
    P = e.P[(e.dom == bn) & (np.abs(e.P[:, 2] - z) < dz)]
    if len(P) < 6: return (-1 if bn[-1] == "L" else 1) * (e.SX if bn[:2] in ("sh", "el", "wr") else 0.079 + e.LG), 0.0, 0.05
    c = (np.percentile(P[:, :2], 6, 0) + np.percentile(P[:, :2], 94, 0)) / 2; return float(c[0]), float(c[1]), float(np.percentile(np.hypot(P[:, 0] - c[0], P[:, 1] - c[1]), q))


def mv(bn, p): return tuple(float(c) for c in C.mueve(bn, np.array([p], float), e.M)[0])   # punto del cuerpo original llevado al cuerpo robusto


# ------------------------------------------------------------------ formas
def box(loc, size, col, bn, rot=(0, 0, 0), bev=0.012, metal=0, mat=None, rough=None, curva=0.0, panel=False, prio=1.0, regla=None, seg=None):
    """caja de cantos redondos · curva: la dobla hacia atrás en los costados (m por m²) · panel: marco con el centro hundido"""
    r = min(bev, min(size) * 0.45); t = bmesh.new(); bmesh.ops.create_cube(t, size=1); bmesh.ops.scale(t, vec=Vector(size), verts=t.verts)
    if panel:
        fr = max(t.faces, key=lambda q: q.calc_center_median().y); bmesh.ops.inset_region(t, faces=[fr], thickness=min(max(min(size[0], size[2]) * 0.16, r + 0.004), min(size[0], size[2]) * 0.36), depth=0)   # más ancho que el bisel del canto: si no, la malla se dobla sobre sí misma y la placa sale negra
        bmesh.ops.inset_region(t, faces=[fr], thickness=min(0.004, min(size[0], size[2]) * 0.1), depth=-min(0.0045, size[1] * 0.2))
        bmesh.ops.inset_region(t, faces=[fr], thickness=min(0.007, min(size[0], size[2]) * 0.12), depth=0)   # anillo: la sombra del rincón no se corre a todo el paño
    if r > 0.0008:
        plano = lambda ed: sum(all(abs(v.co[k] - s * size[k] / 2) < 1e-6 for v in ed.verts) for k in range(3) for s in (-1, 1))
        bmesh.ops.bevel(t, geom=[ed for ed in t.edges if plano(ed) == 2], offset=r, segments=seg or (2 if r > 0.0115 else 1), profile=0.5, affect="EDGES")
    if panel:   # un corte cerca de cada extremo: la sombra del ribete que lo tapa no se estira por toda la placa
        for z in (-0.34, 0.34): bmesh.ops.bisect_plane(t, geom=t.verts[:] + t.edges[:] + t.faces[:], plane_co=(0, 0, z * size[2]), plane_no=(0, 0, 1))
    if curva:
        for x in (-0.25, 0.0, 0.25) if size[0] > 0.12 and size[2] > 0.06 else (0.0,): bmesh.ops.bisect_plane(t, geom=t.verts[:] + t.edges[:] + t.faces[:], plane_co=(x * size[0], 0, 0), plane_no=(1, 0, 0))
        for v in t.verts: v.co.y -= curva * v.co.x ** 2
    bmesh.ops.transform(t, matrix=Matrix.Translation(loc) @ _rot(rot).to_matrix().to_4x4(), verts=t.verts); f = F(); f._une(t)
    return pieza(f, col, bn, mat or mat_de(col, metal), prio=prio, regla=regla)


def sph(loc, size, col, bn, rot=(0, 0, 0), metal=0, mat=None, rough=None, seg=16, prio=1.0, regla=None): return pieza(F(seg).esf(loc, tuple(size), _rot(rot)), col, bn, mat or mat_de(col, metal), liso=True, prio=prio, regla=regla)


def cy2(r, d, loc, col, bn, rot=(0, 0, 0), bev=0.006, metal=0, mat=None, rough=None, r2=None, prio=1.0, regla=None):
    """cilindro de cantos redondos (r abajo, r2 arriba)"""
    n = 8 if r < 0.012 else 12 if r < 0.03 else 18; b = min(bev, r * 0.4, d * 0.4); r2 = r if r2 is None else r2; h = d / 2
    perf = [(0, -h), (r - b, -h), (r, -h + b), (r2, h - b), (r2 - b, h), (0, h)] if b > 0.0005 else [(0, -h), (r, -h), (r2, h), (0, h)]
    if r >= 0.045 and d > 0.1:   # dos anillos más: la sombra de los cantos tapados no oscurece todo el canuto
        i = len(perf) // 2; a, z = perf[i - 1], perf[i]; perf[i:i] = [(a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t) for t in (0.25, 0.75)]
    return pieza(F().torno(perf, c=loc, n=n, rot=_rot(rot)), col, bn, mat or mat_de(col, metal), prio=prio, regla=regla)


def tor(R, r, loc, col, bn, rot=(0, 0, 0), metal=0, mat=None, rough=None, esc=(1, 1, 1), prio=1.0, regla=None):
    return pieza(F().toro(loc, R, r, _rot(rot), esc, n=20 if R > 0.05 else 14, m=8 if r > 0.02 else 6), col, bn, mat or mat_de(col, metal), liso=True, prio=prio, regla=regla)


def cone(r, h, loc, col, bn, rot=(0, 0, 0)): return pieza(F().torno([(r, -h / 2), (r * 0.5, 0), (0, h / 2)], c=loc, n=7, rot=_rot(rot)), col, bn, "cromo", liso=True)


def obox(p1, p2, w, t, col, bn, bev=0.004, **k):
    a, b = Vector(p1), Vector(p2); d = b - a; q = Vector((0, 0, 1)).rotation_difference(d.normalized()); return box(tuple((a + b) / 2), (w, t, d.length), col, bn, rot=tuple(q.to_euler()), bev=bev, **k)


def rv(pts, bn, r=0.0065, col="#b9bcc0", d=(0, 1, 0)):
    """remaches: cabezas bajas de seis lados mirando hacia d"""
    f = F(6); d = Vector(d).normalized()
    for p in pts:
        t = bmesh.new(); bmesh.ops.create_cone(t, cap_ends=True, segments=6, radius1=r, radius2=r * 0.55, depth=r * 1.3, matrix=Matrix.Translation(Vector(p)) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4())
        t.normal_update(); bmesh.ops.delete(t, geom=[fc for fc in t.faces if len(fc.verts) == 6 and (fc.calc_center_median() - Vector(p)).dot(d) < 0], context="FACES"); f._une(t)
    p = pieza(f, col, bn, "cromo", liso=True, prio=0.7)
    for fc in p.bm.faces:   # (abiertas por debajo: se asegura que miren hacia afuera)
        if fc.normal.dot(d) < -0.1: fc.normal_flip()
    p.bm.normal_update(); return p


def spikes(c, R, n, bn, z=None, r=0.014, h=0.05, col="#b9bcc0", a0=0, a1=360):
    for i in range(n):
        th = math.radians(a0 + (a1 - a0) * i / max(n - 1, 1) if a1 - a0 < 360 else 360 * i / n); cone(r, h, (c[0] + math.sin(th) * R, c[1] + math.cos(th) * R, c[2]), col, bn, rot=(math.radians(-90), 0, -th))


def curva(pts, n=6):
    """puntos de una curva suave que pasa por pts"""
    P = [Vector(p) for p in pts]; o = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for k in range(n): t = k / n; o.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o + [P[-1]]


def tube(pts, r, col, bn, metal=0, mat=None, rough=None, regla=None, n=5, lados=None):
    """tubo continuo a lo largo de una curva"""
    Q = curva(pts, n) if len(pts) > 2 else [Vector(p) for p in pts]; m = lados or (6 if r < 0.012 else 8); f = F(); bm = f.bm; R = []; up = None
    for i, p in enumerate(Q):
        t = (Q[min(i + 1, len(Q) - 1)] - Q[max(i - 1, 0)]).normalized(); up = t.orthogonal().normalized() if up is None else (up - t * up.dot(t)).normalized(); v = t.cross(up)
        R.append([bm.verts.new(p + (up * math.cos(a) + v * math.sin(a)) * r) for a in (k * 2 * math.pi / m for k in range(m))])
    for a, b in zip(R, R[1:]):
        for k in range(m): bm.faces.new((a[k], a[(k + 1) % m], b[(k + 1) % m], b[k]))
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1]); return pieza(f, col, bn, mat or mat_de(col, metal), liso=True, regla=regla)


def lbind(loc, bn, r=0.012, d=(0, 1, 0)):
    """foco chico: aro oscuro y lente blanca (luz sobria, sin neón)"""
    p, d = Vector(loc), Vector(d).normalized(); pieza(F(10).cil(p - d * r * 0.6, p + d * r * 0.35, r * 1.35), "#2a2c30", bn, "polimero", prio=0.7); return pieza(F(10).esf(p + d * r * 0.3, (r, r, r)), "#ffffff", bn, "luz", liso=True, prio=0.5)


def lightbar(p1, p2, bn, r=0.006):
    a, b = Vector(p1), Vector(p2); d = (b - a).normalized(); pieza(F(8).cil(a, b, r * 0.8), "#ffffff", bn, "luz", liso=True, prio=0.5)
    for p, s in ((a, -1), (b, 1)): pieza(F(8).cil(p, p + d * s * 0.01, r * 1.5), "#2a2c30", bn, "polimero", prio=0.6)
    o = Vector((0, r * 1.1, 0)); pieza(F().loft([a - o, b - o], (r * 3.2, r * 1.4), 0.002, arriba=(0, 1, 0)), "#2a2c30", bn, "polimero", prio=0.6)


def hazard(p1, p2, n, w, bn, t=0.012):
    """franja de peligro: una sola tira con las bandas pintadas en diagonal"""
    a, b = Vector(p1), Vector(p2); u = (b - a).normalized(); largo = (b - a).length; lado = Vector((0, 1, 0)).cross(u)
    def col(p, _n): return hexc("#d6aa35") if int(math.floor(((p - a).dot(u) + 0.6 * (p - a).dot(lado)) / largo * n)) % 2 == 0 else hexc("#1b1b1c")
    return obox(p1, p2, w, t, col, bn, bev=0.002, mat="pintura", prio=1.3)


def plate(loc, bn, col="#d8d4c6", rot=(0, 0, 0)):
    """patente recuperada: chapa clara con guiones oscuros (sin letras)"""
    R = _rot(rot).to_matrix().inverted(); c = Vector(loc)
    def pinta(p, n):
        q = R @ (p - c); b = 0.004 < abs(q.x) < 0.043 and abs(q.z) < 0.009 and (q.x + 0.045) % 0.0145 < 0.0095; return hexc("#25272b") if b or abs(q.x) > 0.053 or abs(q.z) > 0.0165 else hexc(col)
    return box(loc, (0.115, 0.009, 0.04), pinta, bn, rot=rot, bev=0.003, mat="pintura", prio=1.5)


def _miembro(bn):
    """árbol con solo ese brazo, esa pierna o el torso: la correa de una pierna no se apoya en la otra"""
    g = {"sh": ("sh", "el"), "el": ("sh", "el"), "th": ("th", "kn"), "kn": ("kn", "an")}.get(bn[:2])
    if bn[-1] not in "LR" or not g:   # torso: sin los brazos (en la pose de armado las manos cuelgan junto a la cadera y el cinturón las rodeaba también)
        if "tronco" not in e.miembros:
            T = e.T[~np.isin(np.char.ljust(e.dom.astype(str), 2).astype("U2")[e.T], ("sh", "el", "wr")).any(1)]; vs = [tuple(p) for p in e.P]; ts = [tuple(int(i) for i in t) for t in T]
            for p in e.apoyadas:
                q = p.regla(p.bm.verts[0].co) if len(p.bm.verts) else {}
                if max(q, key=q.get, default="")[:2] in ("sh", "el", "wr"): continue
                b = len(vs); vs.extend(tuple(v.co) for v in p.bm.verts); ts.extend(tuple(b + v.index for v in fc.verts) for fc in p.bm.faces)
            e.miembros["tronco"] = BVHTree.FromPolygons(vs, ts, all_triangles=True)
        return e.miembros["tronco"]
    if bn not in e.miembros: T = e.T[np.isin(e.dom[e.T], [h + bn[-1] for h in g]).any(1)]; e.miembros[bn] = BVHTree.FromPolygons([tuple(p) for p in e.P], [tuple(int(i) for i in t) for t in T], all_triangles=True)
    return e.miembros[bn]


def cinta(bn, z, col=None, ancho=0.022, a0=0.0, a1=2 * math.pi, mat="cuero", hebilla=None, grosor=0.004, cx=None, sep=0.002, rmax=0.16):
    """correa que da la vuelta al brazo, la pierna o el torso, pegada a la ropa"""
    x, y = eje(bn, z)[:2] if cx is None else (cx, 0.0)
    arb = _miembro(bn); f = banda(arb, (x, y, z), (0, 0, 1), (0, 1, 0), a0, a1, ancho, grosor, sep, n=16 if abs(a1 - a0) > 4 else 10, rmax=rmax)
    bmesh.ops.delete(f.bm, geom=[fc for fc in f.bm.faces if len(fc.verts) == 4 and (fc.normal if fc.normal.length > 0.5 else Vector()).dot(fc.calc_center_median() - Vector((x, y, z))) < -0.4 * (fc.calc_center_median() - Vector((x, y, z))).length], context="FACES")   # la cara de adentro no se ve
    pieza(f, col or ("#3a2518" if mat == "cuero" else "#1f2124"), bn, mat, prio=0.9)
    if hebilla is not None:
        d = Matrix.Rotation(hebilla, 3, "Z") @ Vector((0, 1, 0)); h = arb.ray_cast(Vector((x, y, z)) + d * rmax, -d, rmax)
        if h[0] is not None: box(tuple(h[0] + d * (grosor + sep + 0.002)), (ancho * 1.15, 0.005, ancho * 1.25), "#9a9ea2", bn, rot=(0, 0, hebilla), bev=0.0015, mat="cromo", prio=0.8)
