# Metrorunners · tools/blender/trajes/realce.py — placas de alto detalle para los trajes: cascos, petos, brazales, musleras, canilleras, botas (2026-12-22).
# Cada placa es una cáscara que se ajusta sola al cuerpo (rayos hacia el miembro) y lleva su dibujo pintado y grabado en el relieve: ribete, ranuras, rejillas, galones,
# pernos, pespuntes, emblema del oficio. El detalle va en la textura horneada, no en triángulos. Lo que cambia por nivel es cuántas placas lleva, de qué son y su dibujo.
from piezas import *
import taller
from ropa import canto, puntadas, inclina
RAD = math.radians
LADOS = (1, -1)


def _v(f, u): return f(u) if callable(f) else f


def arbol_de(bns, partes=()):
    """árbol de rayos: el cuerpo que manda alguno de esos huesos, más las placas o piezas ya hechas que se le digan"""
    T = e.T[np.isin(e.dom[e.T], list(bns)).any(1)]; vs = [tuple(p) for p in e.P]; ts = [tuple(int(i) for i in t) for t in T]
    for p in partes:
        p = getattr(p, "parte", p); b = len(vs); p.bm.verts.ensure_lookup_table(); p.bm.verts.index_update(); vs.extend(tuple(v.co) for v in p.bm.verts); ts.extend(tuple(b + v.index for v in fc.verts) for fc in p.bm.faces)
    return BVHTree.FromPolygons(vs, ts, all_triangles=True)


class Placa: pass


def forro(bn, od, inv, U, V, col, tree, g=0.010, sep=0.004, nu=12, nv=8, bulto=None, mat=None, prio=1.2, rmax=0.3, regla=None, r0=0.06, suave=3, rtope=None):
    """cáscara ajustada: od(a, b) = (origen, dirección); inv(p) = (a, b); U = (a0, a1); V = (b0, b1), números o funciones de u. col: color o dibujo (ver dis)"""
    be = 0.06; us = [0.0, be] + [be + (1 - 2 * be) * i / (nu - 1) for i in range(1, nu - 1)] + [1 - be, 1.0]; vs = [0.0, be] + [be + (1 - 2 * be) * i / (nv - 1) for i in range(1, nv - 1)] + [1 - be, 1.0]
    NU, NV = len(us), len(vs); R0 = np.full((NU, NV), np.nan); O = {}
    ab = lambda u, v: (U[0] + (U[1] - U[0]) * u, _v(V[0], u) + (_v(V[1], u) - _v(V[0], u)) * v)
    for i, u in enumerate(us):
        for j, v in enumerate(vs):
            o, d = od(*ab(u, v)); O[i, j] = (Vector(o), Vector(d).normalized()); h = tree.ray_cast(O[i, j][0] + O[i, j][1] * rmax, -O[i, j][1], rmax)
            if h[0] is not None: R0[i, j] = rmax - h[3]
    R0[np.isnan(R0)] = np.nanmin(R0) if not np.isnan(R0).all() else r0; R = R0.copy()
    for k in range(suave):
        q = np.pad(R, 1, mode="edge"); R = (q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:] + R) / 5; R = np.maximum(R, R0)
    q = np.pad(R, 1, mode="edge"); R = np.maximum((q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:] + R) / 5, R0)
    if rtope: R = np.minimum(R, np.maximum(R0, rtope - sep - g))
    def pto(i, j, extra=0.0):
        k = 0.35 if i in (0, NU - 1) or j in (0, NV - 1) else 1.0; b = bulto(us[i], vs[j]) if bulto and k == 1.0 else 0.0; o, d = O[i, j]; return o + d * (R[i, j] + sep + g * k + b + extra)
    f = F(); bm = f.bm; G = [[bm.verts.new(pto(i, j)) for j in range(NV)] for i in range(NU)]
    for i in range(NU - 1):
        for j in range(NV - 1): bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]))
    borde = [(i, 0) for i in range(NU - 1)] + [(NU - 1, j) for j in range(NV - 1)] + [(i, NV - 1) for i in range(NU - 1, 0, -1)] + [(0, j) for j in range(NV - 1, 0, -1)]
    bajo = [bm.verts.new(pto(i, j, -(R[i, j] - R0[i, j]) - g * 0.35 - min(sep, 0.004) - 0.003)) for i, j in borde]
    for k in range(len(borde)): k2 = (k + 1) % len(borde); bm.faces.new((G[borde[k][0]][borde[k][1]], bajo[k], bajo[k2], G[borde[k2][0]][borde[k2][1]]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.faces.ensure_lookup_table(); bm.normal_update(); m = bm.faces[(NU // 2) * (NV - 1) + NV // 2 - 1]
    if m.normal.dot(O[NU // 2, NV // 2][1]) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    o = Placa(); M = [[pto(i, j) for j in range(NV)] for i in range(NU)]
    largo_v = [sum((M[i][j + 1] - M[i][j]).length for j in range(NV - 1)) for i in range(NU)]; largo_u = [sum((M[i + 1][j] - M[i][j]).length for i in range(NU - 1)) for j in range(NV)]
    def loc(p):
        a, b = inv(p); u = (a - U[0]) / (U[1] - U[0]); u = max(0.0, min(1.0, u)); b0, b1 = _v(V[0], u), _v(V[1], u); v = max(0.0, min(1.0, (b - b0) / (b1 - b0) if abs(b1 - b0) > 1e-6 else 0.5)); i = min(NU - 2, max(1, int(u * NU))); j = min(NV - 2, max(1, int(v * NV)))
        tu = (M[min(NU - 1, i + 1)][j] - M[i - 1][j]).normalized(); tv = (M[i][min(NV - 1, j + 1)] - M[i][j - 1]).normalized(); return u, v, float(np.interp(v, vs, largo_u)), float(np.interp(u, us, largo_v)), tu, tv
    o.parte = pieza(f, (lambda p, m: col(loc(p), p, m)) if hasattr(col, "dibujo") else col, bn, mat, liso=True, prio=prio, regla=regla)
    def pt(u, v, extra=0.0): i = min(range(NU), key=lambda k: abs(us[k] - u)); j = min(range(NV), key=lambda k: abs(vs[k] - v)); return pto(max(1, min(NU - 2, i)), max(1, min(NV - 2, j)), extra), O[i, j][1]
    o.pt, o.bn = pt, bn; return o


# ------------------------------------------------------------------ el dibujo de una placa
def _emb(k, x, y):
    """emblemas de plantilla (x, y en -1..1)"""
    r = math.hypot(x, y)
    if k == "cruz": return (abs(x) < 0.3 and abs(y) < 0.9) or (abs(y) < 0.3 and abs(x) < 0.9)
    if k == "huella": return math.hypot(x, (y + 0.35) * 1.15) < 0.48 or any(math.hypot((x - a) * 1.25, y - b) < 0.24 for a, b in ((-0.68, 0.18), (-0.25, 0.62), (0.25, 0.62), (0.68, 0.18)))
    if k == "rayo":   # polígono: cruza a la derecha un número impar de lados
        Q = ((0.35, 1.0), (-0.62, -0.12), (-0.08, -0.12), (-0.3, -1.0), (0.62, 0.18), (0.08, 0.18)); return sum((a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] for a, b in zip(Q, Q[1:] + Q[:1])) % 2 == 1
    if k == "tuerca": return 0.36 < r and max(abs(y), abs(x) * 0.866 + abs(y) * 0.5) < 0.82
    if k == "gota": return (y < 0.05 and math.hypot(x, y + 0.3) < 0.58) or (y >= -0.05 and abs(x) < 0.52 * (1 - y))
    if k == "onda": return abs(abs(x) - 0.15) < 0.09 and abs(y) < 0.9 or abs(abs(x) - 0.48) < 0.09 and abs(y) < 0.6 or abs(abs(x) - 0.8) < 0.09 and abs(y) < 0.3
    if k == "corona": return abs(x) < 0.85 and -0.7 < y < max(-0.35, 0.75 - 2.4 * abs(((x + 0.85) / 0.5667) % 1.0 - 0.5) * 1.0)
    return False


def dis(col, vivo=None, borde=0.007, surco=0.007, nervios=None, rejilla=None, galon=None, linea=None, peligro=None, pernos=True, emblema=None, cuero=False, campo=None, tachas=False, mv=None, abajo=None):
    """dibujo de una placa, en metros sobre ella (s: a lo ancho desde el centro, t: a lo alto desde el centro):
    vivo: ribete del canto · surco: ranura tras el ribete · nervios (t0, t1, n) · rejilla (s0, s1, t0, t1, n) · galon [(t, alto, pendiente, color)] · linea (ancho, color) al centro ·
    peligro (t0, t1) · emblema (cuál, s, t, tamaño, color) · cuero: pespunte doble · campo (color): panel interior de otro color · tachas: hilera de tachas en el canto · abajo (alto, color)"""
    C1 = hexc(col); CV = hexc(vivo) if vivo else None; OS = mezcla(col, "#000000", 0.55)
    def f(L_, p, m):
        u, v, W, H, tu, tv = L_; s, t = (u - 0.5) * W, (v - 0.5) * H; ds, dt = W / 2 - abs(s), H / 2 - abs(t); d = min(ds, dt); gd = tu * (-1 if s > 0 else 1) if ds < dt else tv * (-1 if t > 0 else 1); c = C1; mt = None; di = d - (borde if vivo else 0)
        if campo and di > surco + 0.004: c = hexc(campo)
        if abajo and t < -H / 2 + abajo[0]: c = hexc(abajo[1])
        if galon:
            for (tg, al, pen, cc) in galon:
                q = t - tg - pen * abs(s)
                if di > surco * 0.6: c = canto(hexc(cc) if abs(q) < al / 2 else c, m, al / 2 - abs(q), tv * (-1 if q > 0 else 1), 0.0018, 0.8)
        if linea and di > 0: q = linea[0] / 2 - abs(s); c = canto(hexc(linea[1]) if q > 0 else c, m, q, tu * (-1 if s > 0 else 1), 0.0018, 0.8)
        if peligro and peligro[0] < t < peligro[1] and di > 0: c = hexc("#d6aa35") if int(math.floor((s + t * 0.8) / 0.018)) % 2 == 0 else hexc("#1b1b1c")
        if nervios and nervios[0] < t < nervios[1] and ds > 0.02:
            q = (t - nervios[0]) / (nervios[1] - nervios[0]) * nervios[2]; w = q % 1.0 - 0.5; inclina(m, tv, -0.9 * math.sin(w * PI2) * ss(0.02, 0.03, ds)); c = mezcla(c, "#000000", 0.3 * ss(0.32, 0.5, abs(w)))
        if rejilla:
            for sg_ in ((1, -1) if rejilla[0] > 0 else (1,)):
                a0, a1, b0, b1, n = rejilla; x = s * sg_
                if a0 < x < a1 and b0 < t < b1:
                    w = ((t - b0) / (b1 - b0) * n) % 1.0; q = min(x - a0, a1 - x)
                    if 0.25 < w < 0.75 and q > 0.002: c = mezcla(OS, "#000000", 0.6); inclina(m, tv, 0.8 if w < 0.4 else -0.8 if w > 0.6 else 0); mt = "polimero"
        if cuero:
            for k in (0.004, 0.008): c = puntadas(c, m, di - k, gd, s if ds >= dt else t, w=0.0011, hilo="#d2b27c")
            c = mezcla(c, "#120b07", 0.4 * ss(0.1, 0.5, nz(p * 10)) + 0.25 * ss(0.0035, 0.0, di))
        elif surco:
            q = di - surco; x = q / 0.0016
            if abs(x) < 2.6: inclina(m, gd, 1.6 * x * math.exp(-x * x)); c = mezcla(c, "#000000", 0.5 * math.exp(-x * x))
        if vivo and d < borde: c = CV; mt = mv
        if vivo: c = canto(c, m, borde - d, -gd, 0.0022, 0.9)
        if emblema:
            k, es, et, tam, ec = emblema; x, y = (s - es) / tam, (t - et) / tam
            if abs(x) < 1 and abs(y) < 1 and _emb(k, x, y): c = hexc(ec)
        pp = []
        if pernos: k = (borde if vivo else 0) + surco + 0.007; pp = [(W / 2 - k - 0.002, H / 2 - k)]
        for (ps, pt_) in pp:
            x, y = abs(s) - ps, abs(t) - pt_; r = math.hypot(x, y)
            if r < 0.0052:
                q = tu * (x if s > 0 else -x) + tv * (y if t > 0 else -y); c = mezcla("#aeb2b6", "#000000", 0.55 if r > 0.0042 else (0.5 if abs(x + y * 0.4) < 0.0006 and r < 0.003 else 0)); mt = "cromo"
                if q.length > 1e-6: inclina(m, q, -1.0 * r / 0.0045)
        if tachas and abs(di - 0.0065) < 0.0042:
            along, eje_ = (s, tu) if ds >= dt else (t, tv); w = (along / 0.017) % 1.0 - 0.5; x, y = w * 0.017, di - 0.0065; r = math.hypot(x, y)
            if r < 0.004: c = hexc("#b9bcc0"); mt = "cromo"; q = eje_ * x + gd * y; inclina(m, q, -1.0 * r / 0.004) if q.length > 1e-6 else None
        return (*c, mt) if mt else c
    f.dibujo = True; return f


# ------------------------------------------------------------------ dónde va cada placa
def _cil(bn, z0, z1, cen=None):
    """cáscara alrededor del eje vertical del miembro (a: vuelta, 0 = frente, + a la derecha; b: altura)"""
    if cen is None:
        if bn[-1] in "LR": ea, eb = eje(bn, z0 + 0.02, 0.03), eje(bn, z1 - 0.02, 0.03); cen = lambda z: (ea[0] + (eb[0] - ea[0]) * max(0, min(1, (z - z0) / (z1 - z0))), ea[1] + (eb[1] - ea[1]) * max(0, min(1, (z - z0) / (z1 - z0))))
        else: cen = lambda z: (0.0, 0.0)
    def od(a, z): c = cen(z); return (c[0], c[1], z), (math.sin(a), math.cos(a), 0)
    def inv(p): c = cen(p.z); return math.atan2(p.x - c[0], p.y - c[1]), p.z
    def inv2(p): a, z = inv(p); return (a + PI2 if a < 0 else a), z
    return od, inv, inv2


def tubo(bn, z0, z1, a0, a1, col, partes=(), tree=None, zmin=None, zmax=None, **k):
    """placa en un brazo, una pierna o el torso, entre los ángulos a0 y a1 (grados; 0 = frente, + a la derecha)"""
    lo, hi = (min(_v(z0, x / 8) for x in range(9)), max(_v(z1, x / 8) for x in range(9))); od, inv, inv2 = _cil(bn, zmin or lo, zmax or hi)
    if tree is None:
        s = bn[-1] if bn[-1] in "LR" else ""; g = {"sh": ("sh", "el"), "el": ("el", "sh"), "th": ("th", "kn"), "kn": ("kn", "an", "th"), "an": ("an", "kn", "to")}.get(bn[:2]) if s else None
        tree = arbol_de([h + s for h in g] if g else ("hips", "spine", "chest", "neck"), partes)
    return forro(bn, od, inv2 if a1 > 180 or a0 > 90 else inv, (RAD(a0), RAD(a1)), (z0, z1), col, tree, **k)


def lad(sd, a0, a1): return (a0, a1) if sd > 0 else (-a1, -a0)   # ángulos hacia afuera del cuerpo, en espejo


def cabeza_arbol(partes=()): return arbol_de(("head", "ant"), partes)


CAB = (0.0, -0.008, 1.50)
def gorra(a0, a1, b0, b1, col, tree, bn="head", c=CAB, **k):
    """cáscara de casco: a = vuelta (0 = frente), b = altura (90 = coronilla), en grados"""
    def od(a, b): return c, (math.cos(b) * math.sin(a), math.cos(b) * math.cos(a), math.sin(b))
    def inv(p): a = math.atan2(p.x - c[0], p.y - c[1]); return (a + PI2 if a < RAD(a0) - 0.3 else a), math.atan2(p.z - c[2], math.hypot(p.x - c[0], p.y - c[1]))
    r = lambda f: (lambda u: RAD(f(u))) if callable(f) else RAD(f); return forro(bn, od, inv, (RAD(a0), RAD(a1)), (r(b0), r(b1)), col, tree, **dict(dict(rmax=0.26, r0=0.12), **k))


def cresta(col, tree, a0=-10, a1=150, ancho=0.014, alto=0.035, bn="head", mat=None, forma=None, c=CAB):
    """aleta o cresta de adelante hacia atrás sobre la coronilla. Ángulos: 0 = frente, 90 = arriba, 180 = nuca"""
    f = F(); bm = f.bm; n = 14; R = []
    for i in range(n + 1):
        t = i / n; a = RAD(a0 + (a1 - a0) * t); d = Vector((0, math.cos(a), math.sin(a))); h = tree.ray_cast(Vector(c) + d * 0.3, -d, 0.3); r = 0.3 - h[3] if h[0] is not None else 0.12; al = alto * (forma(t) if forma else math.sin(math.pi * min(1, t * 1.15 + 0.08)) ** 0.7); w = ancho / 2
        q = [Vector(c) + d * rr + Vector((x, 0, 0)) for x, rr in ((-w, r - 0.012), (-w, r + al * 0.55), (-w * 0.35, r + al), (w * 0.35, r + al), (w, r + al * 0.55), (w, r - 0.012))]; R.append([bm.verts.new(p) for p in q])
    for a, b in zip(R, R[1:]):
        for j in range(5): bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
    bm.faces.new(R[0]); bm.faces.new(R[-1][::-1]); return pieza(f, col, bn, mat, prio=1.1)


# ------------------------------------------------------------------ conjuntos que usan todas las figuras (cada una con su paleta y su dibujo)
def pierna(sd, P, n, lisa=False):
    """rodillera articulada, canillera y (nivel 3+) protector de pantorrilla. P: paleta {a, b, v, mat, matb, em}"""
    b = lado(sd); kn, th = "kn" + b, "th" + b; tk = arbol_de((kn, th, "an" + b)); X = dict(cuero=P.get("cuero"), tachas=P.get("tachas"))
    can = tubo(kn, lambda u: 0.172 + 0.02 * abs(2 * u - 1) ** 2, lambda u: 0.392 - 0.035 * abs(2 * u - 1) ** 1.5, -78, 78, dis(P["a"], P["v"], mv=P.get("mv"), galon=[(0.045, 0.012, -0.35, P["v"]), (0.022, 0.006, -0.35, P["v"])] if n != 3 else None, nervios=(-0.075, -0.005, 5), peligro=(0.03, 0.05) if P.get("peligro") else None, **X), tree=tk, mat=P["mat"], g=0.010 + 0.002 * (n > 2), nu=13, nv=8, bulto=lambda u, v: 0.009 * max(0.0, 1 - abs(u - 0.5) / 0.14) + 0.004 * v)
    if n > 2: tubo(kn, 0.20, 0.375, 118, 242, dis(P["b"], P["v"] if n > 3 else None, mv=P.get("mv"), rejilla=(0.012, 0.034, -0.05, 0.05, 6), **X), tree=tk, mat=P["matb"], g=0.009, nu=10, nv=6)
    else:
        for zz in (0.34, 0.23): cinta(kn, zz, ancho=0.018, mat="cuero" if P.get("cuero") else "nailon", hebilla=sd * -1.95)
    # rodilla: tres láminas montadas (la de abajo va con la pierna, la de arriba con el muslo) y casquete al centro
    tubo(th, 0.497, 0.545, -52, 52, dis(P["b"], P["v"] if n > 2 else None, borde=0.005, surco=0, pernos=False, **X), tree=tk, mat=P["matb"], g=0.007, nu=9, nv=4, prio=1.0)
    ca = tubo(kn, lambda u: 0.398 + 0.02 * abs(2 * u - 1) ** 2, lambda u: 0.515 - 0.026 * abs(2 * u - 1) ** 2, -62, 62, dis(P["a"], P["v"], mv=P.get("mv"), emblema=(P["em"], 0, 0.004, 0.017, P.get("ec") or P["v"]) if n > 1 else None, **X), tree=tk, partes=(), mat=P["mat"], g=0.014, sep=0.008, nu=11, nv=8, prio=1.4, bulto=lambda u, v: 0.017 * max(0.0, 1 - ((u - 0.5) / 0.42) ** 2 - ((v - 0.52) / 0.5) ** 2))
    cinta(kn, 0.375, ancho=0.018, mat="nailon", grosor=0.003); return can, ca


def muslo(sd, P, n, z0=0.555, z1=0.74, a=(-38, 74)):
    """muslera por fuera; en nivel 3+ son dos láminas y cuelga del cinto"""
    b = lado(sd); th = "th" + b; t = arbol_de((th, "kn" + b)); a0, a1 = lad(sd, *a); X = dict(cuero=P.get("cuero"), tachas=P.get("tachas")); sg_ = sd
    m = tubo(th, lambda u: z0 + 0.03 * abs(2 * u - 1) ** 2, lambda u: z1 - 0.02 * abs(2 * u - 1) ** 2, a0, a1, dis(P["a"], P["v"], mv=P.get("mv"), campo=P.get("campo"), emblema=(P["em"], 0.0, 0.03, 0.022, P.get("ec") or P["v"]) if n in (2, 3) else None, galon=[(-0.012 + 0.0, 0.016, -0.4, P["b"]), (-0.036, 0.007, -0.4, P["v"])] if n > 3 else None, rejilla=(0.018, 0.045, 0.03, 0.07, 5) if n > 3 else None, nervios=(-0.075, -0.02, 4) if n < 4 else None, **X), tree=t, mat=P["mat"], g=0.010, nu=12, nv=8, bulto=lambda u, v: 0.005 * math.sin(math.pi * u) * math.sin(math.pi * v))
    if n > 2: m2 = tubo(th, z1 - 0.045, z1 + 0.035, a0 + 6, a1 - 6, dis(P["b"], P["v"], mv=P.get("mv"), **X), tree=arbol_de((th,), (m,)), mat=P["matb"], g=0.008, sep=0.002, nu=11, nv=5, prio=1.1)
    for zz in (z0 + 0.045, z1 - 0.055): cinta(th, zz, ancho=0.02, mat="cuero" if P.get("cuero") else "nailon", grosor=0.003)
    return m


def brazo(sd, P, n, z0=0.768, z1=0.93):
    """brazal de antebrazo. Regla del agarre: radio máximo 6,5 cm, termina 4 cm antes de la muñeca, sin reborde en la punta"""
    bn = "el" + lado(sd); a0, a1 = lad(sd, -45, 215); X = dict(cuero=P.get("cuero"), tachas=P.get("tachas"))
    o = tubo(bn, z0, z1, a0, a1, dis(P["a"], P["v"], mv=P.get("mv"), borde=0.006, galon=[(0.03, 0.012, 0.12, P["v"])] if n != 3 else None, nervios=(-0.06, -0.01, 4), rejilla=(0.02, 0.05, -0.002, 0.018, 3) if n > 3 else None, **X), tree=arbol_de((bn, "sh" + bn[-1])), mat=P["mat"], g=0.006, sep=0.002, nu=15, nv=7, rtope=0.064)
    if n < 4:
        for zz in (z0 + 0.03, z1 - 0.035): cinta(bn, zz, ancho=0.014, mat="cuero" if P.get("cuero") else "nailon", grosor=0.002, sep=0.001)
    return o


def codo(sd, P, n):
    bn = "el" + lado(sd); return tubo(bn, 0.925, 0.985, 130, 230, dis(P["b"], P["v"], borde=0.005, surco=0, pernos=False), tree=arbol_de((bn, "sh" + bn[-1])), mat=P["matb"], g=0.009, nu=9, nv=6, bulto=lambda u, v: 0.010 * max(0.0, 1 - ((u - 0.5) / 0.45) ** 2 - ((v - 0.5) / 0.5) ** 2))


def peto(P, n, z0=1.075, z1=1.292, a=58, partes=(), v_cuello=0.05, **k):
    """peto que sigue el pecho: escote en V, arista y pectorales; dibujo del oficio"""
    bul = lambda u, v: 0.006 * max(0.0, 1 - abs(u - 0.5) / 0.05) + 0.010 * math.exp(-((abs(u - 0.5) - 0.23) / 0.14) ** 2 - ((v - 0.5) / 0.3) ** 2); X = dict(cuero=P.get("cuero"), tachas=P.get("tachas"))
    d = dict(dict(campo=P.get("campo"), emblema=(P["em"], 0.075, 0.03, 0.024, P.get("ec") or P["v"]), galon=[(-0.052, 0.014, 0.42, P["v"]), (-0.075, 0.007, 0.42, P["b"])] if n != 3 else None, rejilla=(0.06, 0.11, -0.085, -0.055, 3)), **k.pop("dibujo", {}))
    return tubo("chest", lambda u: z0 + 0.02 * abs(2 * u - 1) ** 2, lambda u: z1 - v_cuello * max(0.0, 1 - abs(2 * u - 1) / 0.42) ** 1.3, -a, a, dis(P["a"], P["v"], mv=P.get("mv"), **d, **X), tree=k.pop("tree", None) or arbol_de(("hips", "spine", "chest"), partes), mat=P["mat"], g=0.014, sep=0.005, nu=19, nv=10, bulto=bul, prio=1.6, **k)


def vientre(P, n, laminas=3, z=1.085, alto=0.07, a=48, partes=(), tree=None):
    o = []; t = tree or arbol_de(("hips", "spine", "chest"), partes)
    for i in range(laminas):
        zt = z - i * (alto - 0.014); A = a - 4 * i; X = dict(cuero=P.get("cuero"), tachas=P.get("tachas"))
        o.append(tubo("spine", lambda u, zt=zt: zt - alto + 0.014 * abs(2 * u - 1) ** 2, zt, -A, A, dis(P["b"] if i % 2 == 0 else P["a"], P["v"] if n > 3 else None, mv=P.get("mv"), borde=0.005, linea=(0.012, P["v"]), pernos=True, **X), tree=t, mat=P["matb"], g=0.008, sep=0.012 - 0.0035 * i, nu=13, nv=5, prio=1.1, bulto=lambda u, v: 0.004 * max(0.0, 1 - abs(u - 0.5) / 0.06)))
    return o


def cinto(P, n, z=0.835, h=0.06, tree=None, lados=True, frente_=True):
    """cinturón de placas: hebilla grande al frente y una placa por lado"""
    t = tree or arbol_de(("hips", "spine", "kit")); X = dict(cuero=P.get("cuero")); r = []
    if frente_: r.append(tubo("hips", lambda u: z - h * (0.55 + 0.35 * (1 - abs(2 * u - 1))), z + h * 0.5, -21, 21, dis(P["a"], P["v"], mv=P.get("mv"), emblema=(P["em"], 0, 0.004, 0.02, P.get("ec") or P["v"]), pernos=False, **X), tree=t, mat=P["mat"], g=0.012, sep=0.006, nu=9, nv=6, prio=1.4))
    if lados:
        for sd in LADOS: a0, a1 = lad(sd, 26, 62); r.append(tubo("hips", z - h * 0.5, z + h * 0.45, a0, a1, dis(P["b"], P["v"], mv=P.get("mv"), borde=0.005, rejilla=(-0.02, 0.02, -0.012, 0.012, 3), **X), tree=t, mat=P["matb"], g=0.010, sep=0.005, nu=8, nv=5))
    return r


def bota(sd, P, n):
    """puntera (dobla con los dedos), láminas del empeine, talonera y tobillera. Nivel 2: puntera y tobillera; 3 y 4: la bota completa"""
    b = lado(sd); T = arbol_de(("an" + b, "to" + b)); q = e.P[e.dom == "to" + b]; x0 = float((q[:, 0].min() + q[:, 0].max()) / 2); y0, y1 = 0.104, float(q[:, 1].max()) - 0.055; z0 = 0.028; X = dict(cuero=P.get("cuero"), tachas=P.get("tachas"))
    def od(a, w):   # w 0..1: a lo largo del pie; 1..2: gira hacia la punta
        if w <= 1: return (x0, y0 + (y1 - y0) * w, z0), (math.sin(a), 0, math.cos(a))
        k = (w - 1) * RAD(82); return (x0, y1, z0), (math.sin(a) * math.cos(k), math.sin(k), math.cos(a) * math.cos(k))
    def inv(p):
        a = math.atan2(p.x - x0, p.z - z0); return (a, (p.y - y0) / (y1 - y0)) if p.y < y1 else (a, 1 + math.atan2(p.y - y1, math.hypot(p.x - x0, p.z - z0)) / RAD(82))
    forro("to" + b, od, inv, (RAD(-88), RAD(88)), (0.02, 2.0), dis(P["a"], P["v"], mv=P.get("mv"), linea=(0.014, P["v"]) if n > 3 else None, nervios=None, **X), T, mat=P["mat"], g=0.007, sep=0.003, nu=12, nv=10, rmax=0.2, prio=1.1)
    if n > 2:
        for i, (ya, yb) in enumerate(((0.035, 0.075), (0.066, 0.106))):
            od2 = lambda a, y: ((x0, y, z0), (math.sin(a), 0, math.cos(a))); inv2 = lambda p: (math.atan2(p.x - x0, p.z - z0), p.y)
            forro("an" + b, od2, inv2, (RAD(-80), RAD(80)), (ya, yb), dis(P["b"] if i == 0 else P["a"], P["v"] if n > 3 else None, borde=0.004, surco=0, **X), T, mat=P["matb"], g=0.007, sep=0.004 - 0.001 * i, nu=11, nv=4, rmax=0.2)
        tubo("an" + b, 0.018, 0.118, 112, 248, dis(P["a"], P["v"], mv=P.get("mv"), nervios=(-0.03, 0.02, 3), **X), tree=arbol_de(("an" + b,)), mat=P["mat"], g=0.008, nu=11, nv=6)
    zt = 0.135; cc = "cuero" if P.get("cuero") else "nailon"
    for k in range(2): cinta("kn" + b, zt + 0.03 * k, P.get("correa"), ancho=0.02, mat=cc, hebilla=sd * 1.5, sep=0.003)


def hombro(sd, P, n, lam=3, s=1.0, cuadrada=0.0, cols=None, peso=None):
    """hombrera de láminas con canto y dibujo; cuadrada: 0 redonda … 1 de esquinas (la silueta del ingeniero).
    peso: cuánto sigue cada lámina al brazo, de arriba abajo; lo demás es del pecho. Así la de arriba se queda sobre el hombro y no se va con el brazo (más de 0,5: con menos, el juego la pasa entera al brazo).
    Sin peso, el de las chaquetas (hombro_ropa.py): un poco más chica y más baja, porque esa manga ya no es una almohada"""
    bn = "sh" + lado(sd); baja = 0.0 if peso else 0.008; s *= 1.0 if peso else 0.9; peso = peso or (0.55, 0.75, 0.95); C0 = Vector((sd * (e.SX + 0.004), 0, 1.178 - baja)); B = [(86, 26), (36, -8), (4, -36)][:lam]; t0 = arbol_de((bn, "el" + bn[-1])); hechas = []; X = dict(cuero=P.get("cuero"), tachas=P.get("tachas"))
    ex = 2.0 + 2.2 * cuadrada; base = Vector((0.090, 0.108, 0.094)) * s
    for k in range(lam - 1, -1, -1):
        b0, b1 = B[k]; fm = (108, 94, 72)[k]; esc = 1 + 0.07 * (lam - 1 - k)
        def rr(d, esc=esc): return esc / ((abs(d.x) / base.x) ** ex + (abs(d.y) / base.y) ** ex + (abs(d.z) / base.z) ** ex) ** (1 / ex)
        def dr(a, be): return Vector((sd * math.cos(be) * math.cos(a), math.cos(be) * math.sin(a), math.sin(be)))
        class Arb:   # superficie ideal del hombro, o la ropa si sobresale
            def ray_cast(s_, o, d, r, rr=rr):
                h = t0.ray_cast(o, d, r); q = r - rr(-d); return h if h[0] is not None and h[3] < q else (o + d * q, -d, 0, q)
        od = lambda a, be: (tuple(C0), dr(a * (1 - 0.0 * be), be)); inv = lambda p: (lambda q: (math.atan2(q.y, sd * q.x), math.asin(max(-1, min(1, q.z)))))((p - C0).normalized())
        cp = (cols[k] if cols else (P["a"] if k == 0 else P["b"] if k == 1 else P["a"]))
        o = forro(bn, od, inv, (RAD(-fm), RAD(fm)), (RAD(b1), lambda u, b0=b0, k=k: RAD(b0 - (10 if k else 0) * abs(2 * u - 1) ** 2)), dis(cp, P["v"], mv=P.get("mv"), emblema=(P["em"], 0, 0.0, 0.026, P.get("ec") or P["v"]) if k == 0 and n in (2, 3) else None, linea=(0.02, P["v"]) if k == 0 and n > 3 else None, peligro=(-0.02, 0.0) if P.get("peligro") and k == 1 else None, **X), Arb(), mat=P["mat"] if k != 1 else P["matb"], g=0.009, sep=0.003, nu=14, nv=7, suave=0, prio=1.35 if k == 0 else 1.1, regla=lambda p, w=peso[k]: {bn: w, "chest": 1 - w}); hechas.append(o)
    cinta(bn, 1.095, ancho=0.022, hebilla=0.35 * sd, mat="cuero" if P.get("cuero") else "nailon"); return hechas


def orejera(sd, r, c1, c2, tree, z=1.475, y=-0.012, mat="plastico", luz=False, sale=0.0, en=None):
    """disco sobre la oreja (comunicador, protector, bisagra del casco). en: a cuánto del centro va, si ya hay una almohadilla donde encajarlo"""
    h = tree.ray_cast(Vector((sd * 0.3, y, z)), Vector((-sd, 0, 0)), 0.3); x = sd * (0.3 - h[3] if h[0] is not None else 0.11) + sd * sale if en is None else sd * en; R = (0, R90, 0)
    cy2(r, 0.026, (x + sd * 0.008, y, z), c1, "head", rot=R, bev=0.006, mat=mat, prio=1.1); tor(r * 0.86, 0.004, (x + sd * 0.021, y, z), c2, "head", rot=R, mat=mat); cy2(r * 0.55, 0.012, (x + sd * 0.024, y, z), c2, "head", rot=R, bev=0.003, mat=mat)
    if luz: lbind((x + sd * 0.03, y, z), "head", 0.007, d=(sd, 0, 0))
    return x


def luces(o, uvs, bn, r=0.007):
    for u, v in uvs: p, d = o.pt(u, v, 0.001); lbind(tuple(p), bn, r, d=tuple(d))


def apoya():
    """el apoyo de correas y bolsos pasa a contar las piezas ya hechas: nada queda hundido bajo una placa"""
    vs, ts = [tuple(p) for p in e.P], [tuple(int(i) for i in t) for t in e.T]
    for p in L.PARTES: p.bm.verts.index_update(); b = len(vs); vs.extend(tuple(v.co) for v in p.bm.verts); ts.extend(tuple(b + v.index for v in fc.verts) for fc in p.bm.faces)
    e.arbol = BVHTree.FromPolygons(vs, ts, all_triangles=True); e.apoyadas = list(L.PARTES); e.miembros.pop("tronco", None)


def conjunto(P, n, partes="hombro brazo muslo pierna bota", lados=LADOS, **k):
    """las placas de brazos y piernas de un nivel, de una vez. P: una paleta, o una función del lado"""
    for sd in lados:
        Q = P(sd) if callable(P) else P
        for q in partes.split(): (hombro(sd, Q, n, **k) if q == "hombro" else globals()[q](sd, Q, n))


def casco(P, n, frente_=42, lado_=12, nuca=-12, tree=None, dibujo=None, **k):
    """casco que calza sobre lo que haya en la cabeza (pelo, gorro, capucha): canto alto al frente, bajo en la nuca"""
    t = tree or cabeza_arbol(); lo = lambda u: (lambda w: lado_ + (frente_ - lado_) * ss(0.55, 0.12, w) + (nuca - lado_) * ss(0.55, 0.95, w))(abs(2 * u - 1)); o = []
    for s in (1, -1):   # dos medios cascos que se juntan en la cresta: el dibujo queda en espejo y no hay costura rara en la coronilla
        a0, a1 = (0, 180) if s > 0 else (-180, 0); u2 = (lambda u: 0.5 + u / 2) if s > 0 else (lambda u: u / 2)
        o.append(gorra(a0, a1, lambda u, u2=u2: lo(u2(u)), 89, dis(P["a"], P["v"], mv=P.get("mv"), cuero=P.get("cuero"), pernos=False, surco=0.008, **(dibujo or {})), t, mat=P["mat"], g=0.010, sep=0.004, nu=14, nv=9, prio=1.4, **k))
    return o


def mejillas(P, a=(62, 112), b=(-42, 14), tree=None, **k):
    r = []
    for sd in LADOS:
        a0, a1 = lad(sd, *a); r.append(gorra(a0, a1, b[0], b[1], dis(P["b"], P["v"], mv=P.get("mv"), rejilla=(-0.018, 0.018, -0.03, 0.0, 4), pernos=False), tree or cabeza_arbol(), mat=P["matb"], g=0.008, sep=0.004, nu=8, nv=7, **k))
    return r


def diadema(col, r=0.009, x=0.118, z=1.475, y=-0.012, alto=0.19, mat="plastico", ancho=None):
    """arco de oreja a oreja por sobre la cabeza"""
    t = cabeza_arbol(); P = []
    for i in range(13):
        a = math.pi * i / 12; d = Vector((math.cos(a), 0, math.sin(a))); c = Vector((0, y, z)); h = t.ray_cast(c + d * 0.4, -d, 0.4); P.append(c + d * (max(0.4 - h[3] if h[0] is not None else 0.1, 0.09) + r * 0.8 + 0.003))
    for _ in range(3): P = [P[0]] + [(P[i - 1] + P[i] * 2 + P[i + 1]) / 4 + Vector((0, 0, 0.001)) for i in range(1, 12)] + [P[-1]]
    pieza(F().loft(P, (ancho or r * 3.2, r * 1.6), r * 0.5, arriba=(0, 1, 0)), col, "head", mat, liso=False, prio=1.1); return P
