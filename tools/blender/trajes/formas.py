# Metrorunners · trajes-v2/atleta/formas.py — formas nuevas para los trajes v2 (encima de tools/blender/trajes/piezas.py, que no se toca).
# - concha(): placa que envuelve el brazo, la pierna o el torso siguiendo su forma (ya no cajas apoyadas): canto redondeado y sin atravesar el cuerpo
# - lamina(): chapa plana con contorno propio (señal, aletas) · domo(): hombrera de casquete con labio · neumatico(): trozo de neumático con dibujo
# - tela(): cinta de tela con filas cada ≤3,5 cm y su cadena de huesos (convención de viento: nombres capa/cinta/panuelo...; cola* también sirve)
# - cuello(): tela enrollada al cuello con pliegues · detras(): hasta dónde llega el cuerpo hacia atrás (para colgar telas con aire entre medio)
from piezas import *
from piezas import _lim
import numpy as np
from mathutils import kdtree
RAD = math.radians
_TORSO = {}


def arb(bn, sin=(), piso=0.0):
    """árbol de rayos del miembro de ese hueso; para el torso, sin brazos ni piernas (ni los huesos de `sin`, como el tanque: "pack"), y solo lo que está sobre la altura `piso`"""
    if bn[-1] in "LR" and bn[:2] in ("sh", "el", "th", "kn"): return taller._miembro(bn)
    k = (id(e.P), sin, piso)
    if k not in _TORSO:
        fuera = list(sin) + [h + s for h in ("sh", "el", "wr", "th", "kn", "an", "to") for s in "LR"]; T = e.T[~np.isin(e.dom[e.T], fuera).any(1)]; T = T[(e.P[T][:, :, 2] > piso).all(1)]
        _TORSO[k] = BVHTree.FromPolygons([tuple(p) for p in e.P], [tuple(int(i) for i in t) for t in T], all_triangles=True)
    return _TORSO[k]


import taller


def _v(f, u): return f(u) if callable(f) else f


class Concha:
    pass


def concha(bn, z0, z1, a0, a1, col, g=0.012, sep=0.004, nu=10, nv=7, bulto=None, mat=None, prio=1.15, cen=None, rmax=0.3, alisa=None, be=0.07, regla=None, radio=None, liso=True, recto=False, sobre=None, rtope=None):
    """placa curva alrededor del eje vertical del miembro: de z0 a z1 (números o funciones de u) y del ángulo a0 al a1 (rad; 0 = frente, + a la derecha).
    Superficie dura: el radio se suaviza (no copia cada arruga) y se levanta lo justo para no atravesar nada; el canto baja hasta la ropa.
    g: grosor · sep: aire · bulto(u, v): relieve (aristas, domos) · recto: generatrices rectas · sobre: otra concha sobre la que se apoya (franjas, ribetes) · rtope: radio máximo"""
    us = [0.0, be] + [be + (1 - 2 * be) * i / (nu - 1) for i in range(1, nu - 1)] + [1 - be, 1.0]; vs = [0.0, be] + [be + (1 - 2 * be) * i / (nv - 1) for i in range(1, nv - 1)] + [1 - be, 1.0]
    zs = [min(_v(z0, u) for u in (0, 0.5, 1)), max(_v(z1, u) for u in (0, 0.5, 1))]
    if sobre is not None: cen = sobre.cen
    elif cen is None:
        if bn[-1] in "LR": ea, eb = eje(bn, zs[0] + 0.02, 0.03), eje(bn, zs[1] - 0.02, 0.03); cen = lambda z: tuple(ea[k] + (eb[k] - ea[k]) * max(0, min(1, (z - zs[0]) / max(1e-6, zs[1] - zs[0]))) for k in (0, 1))
        else: cen = lambda z: (0.0, 0.0)
    NU, NV = len(us), len(vs); R0 = np.full((NU, NV), np.nan); D = []; Z = np.zeros((NU, NV)); tree = None if sobre is not None else arb(bn)
    for i, u in enumerate(us):
        a = a0 + (a1 - a0) * u; d = Vector((math.sin(a), math.cos(a), 0)); D.append(d)
        for j, v in enumerate(vs):
            z = _v(z0, u) + (_v(z1, u) - _v(z0, u)) * v; Z[i, j] = z; c = cen(z)
            if sobre is not None: R0[i, j] = sobre.rad(a, z); continue
            h = tree.ray_cast(Vector((c[0], c[1], z)) + d * rmax, -d, rmax)
            if h[0] is not None: R0[i, j] = rmax - h[3]
    if np.isnan(R0).all(): R0[:] = 0.06
    R0[np.isnan(R0)] = np.nanmean(R0); R = R0.copy()
    if sobre is None:
        for _ in range((3 if bn[-1] in "LR" else 7) if alisa is None else alisa):
            q = np.pad(R, 1, mode="edge"); R = (q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:] + R) / 5
        if recto:
            for i in range(NU): a, b = R[i, 1], R[i, NV - 2]; R[i] = a + (b - a) * (np.arange(NV) - 1) / (NV - 3)
        R = R + max(0.0, float((R0 - R).max()))
        if rtope: R = np.minimum(R, np.maximum(R0, rtope - sep - g))
    cae = (R - R0) + g * 0.3 + min(sep, 0.004) + 0.002 if sobre is None else np.full((NU, NV), g * 0.3 + 0.003)
    f = F(); bm = f.bm; G = [[None] * NV for _ in range(NU)]; o = Concha(); o.us, o.vs, o.cen = us, vs, cen
    def punto(i, j, extra=0.0):
        u, v = us[i], vs[j]; k = 0.3 if i in (0, NU - 1) or j in (0, NV - 1) else 1.0; r = R[i, j]
        if radio: r = radio(u, v, r)
        c = cen(Z[i, j]); return Vector((c[0], c[1], Z[i, j])) + D[i] * (r + sep + g * k + (bulto(u, v) if bulto else 0.0) * (0.0 if k < 1 else 1.0) + extra)
    for i in range(NU):
        for j in range(NV): G[i][j] = bm.verts.new(punto(i, j))
    for i in range(NU - 1):
        for j in range(NV - 1): bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]))
    borde = [(i, 0) for i in range(NU - 1)] + [(NU - 1, j) for j in range(NV - 1)] + [(i, NV - 1) for i in range(NU - 1, 0, -1)] + [(0, j) for j in range(NV - 1, 0, -1)]
    bajo = [bm.verts.new(punto(i, j, -float(cae[i, j]))) for i, j in borde]
    for k in range(len(borde)):
        k2 = (k + 1) % len(borde); bm.faces.new((G[borde[k][0]][borde[k][1]], bajo[k], bajo[k2], G[borde[k2][0]][borde[k2][1]]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.faces.ensure_lookup_table(); bm.normal_update(); mid = bm.faces[(NU // 2) * (NV - 1) + NV // 2 - 1]
    if mid.normal.dot(D[NU // 2]) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    o.parte = pieza(f, col, bn, mat, liso=liso, prio=prio, regla=regla); UA, VA = np.array(us), np.array(vs); RO = R + sep + g
    if bulto: RO = RO + np.array([[bulto(u, v) if 0 < i < NU - 1 and 0 < j < NV - 1 else 0.0 for j, v in enumerate(vs)] for i, u in enumerate(us)])
    def rad(a, z):
        """radio de la cara de afuera en (ángulo, altura): para apoyar otra pieza encima"""
        u = max(0.0, min(1.0, (a - a0) / (a1 - a0))); za, zb = _v(z0, u), _v(z1, u); v = max(0.0, min(1.0, (z - za) / max(1e-6, zb - za)))
        col_ = np.array([np.interp(v, VA, RO[i]) for i in range(NU)]); return float(np.interp(u, UA, col_))
    def pt(u, v, extra=0.0):
        """punto sobre la placa (u, v en 0..1) y su dirección hacia afuera"""
        i = min(range(NU), key=lambda k: abs(us[k] - u)); j = min(range(NV), key=lambda k: abs(vs[k] - v)); i = max(1, min(NU - 2, i)); j = max(1, min(NV - 2, j)); return punto(i, j, extra), D[i]
    o.pt, o.rad, o.a0, o.a1, o.bn = pt, rad, a0, a1, bn; return o


def franja(o, z0, z1, col, u0=0.0, u1=1.0, g=0.004, mat=None, nu=10, nv=3, be=0.18, prio=0.9, bn=None):
    """franja o ribete apoyado sobre la concha o: de z0 a z1 (números o funciones de u de la franja), entre las fracciones u0..u1 del ancho de o"""
    a0 = o.a0 + (o.a1 - o.a0) * u0; a1 = o.a0 + (o.a1 - o.a0) * u1; return concha(bn or o.bn, z0, z1, a0, a1, col, g=g, sep=0.0, nu=nu, nv=nv, be=be, mat=mat, prio=prio, sobre=o)


def remaches(o, uv, bn, r=0.006, col="#b9bcc0"):
    for u, v in uv: p, d = o.pt(u, v, 0.0005); rv([tuple(p)], bn, r, col, d=tuple(d))


def lamina(cont, th, M, col, bn, bev=0.003, mat=None, prio=1.0, regla=None):
    """chapa plana: cont = contorno [(x, z)...] en su plano; grosor th hacia su Y; M la lleva a su lugar"""
    f = F(); bm = f.bm; n = len(cont); cx = sum(p[0] for p in cont) / n; cz = sum(p[1] for p in cont) / n; R = []
    for y, k in ((th / 2, 1), (th / 2 - bev, 0), (-th / 2 + bev, 0), (-th / 2, 1)):
        fila = []
        for x, z in cont:
            dx, dz = x - cx, z - cz; l = math.hypot(dx, dz) or 1; q = bev * k * 1.2; fila.append(bm.verts.new(M @ Vector((x - dx / l * q, y, z - dz / l * q))))
        R.append(fila)
    for a, b in zip(R, R[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return pieza(f, col, bn, mat, prio=prio, regla=regla)


def redondo(pts, r=0.02, n=4):
    """contorno con las esquinas redondeadas"""
    P = [Vector((p[0], p[1])) for p in pts]; o = []; m = len(P)
    for i in range(m):
        a, b, c = P[i - 1], P[i], P[(i + 1) % m]; d1, d2 = (a - b).normalized(), (c - b).normalized(); rr = min(r, (a - b).length * 0.45, (c - b).length * 0.45); p1, p2 = b + d1 * rr, b + d2 * rr
        for k in range(n + 1): t = k / n; o.append(tuple((p1 * (1 - t) ** 2 + b * 2 * t * (1 - t) + p2 * t * t)))
    return o


def domo(c, rx, ry, h, col, bn, rot=(0, 0, 0), cresta=0.0, cola=0.0, n=20, mat=None, prio=1.1, labio=0.012):
    """hombrera: casquete con labio en el canto · cresta: arista a lo largo de x · cola: cuánto se alarga y afina hacia atrás"""
    perf = [(0, -0.12), (0.8, -0.12), (0.93, -0.1), (1.0, 0.0), (1.0, labio / h), (0.955, labio / h * 1.6), (0.9, 0.42), (0.74, 0.7), (0.52, 0.88), (0.27, 0.975), (0, 1.0)]
    def df(p):
        x, y, z = p.x * rx, p.y * ry, p.z * h
        if cresta: z += cresta * math.exp(-(y / (ry * 0.2)) ** 2) * max(0.0, p.z) ** 0.5
        if cola and y < 0: t = -y / ry; y *= 1 + cola * t; x *= 1 - 0.35 * t * t; z *= 1 - 0.25 * t * t
        return (x, y, z)
    return pieza(F().torno(perf, c=c, n=n, rot=Euler(rot), deforma=df), col, bn, mat, liso=True, prio=prio)


def neumatico(side, col="#17171a", s=1.0, a0=-108, a1=108, tilt=30, dentro=0.0):
    """medio neumático sobre el hombro: banda de rodado con tacos en espiga, flancos y talón; va abulonado a una base de acero"""
    bn = "sh" + lado(side); c = Vector((side * (e.SX + 0.02 - dentro), 0, 1.172)); Rm = Euler((0, side * RAD(tilt), 0)).to_matrix(); Rr, w, t = 0.102 * s, 0.07 * s, 0.046 * s
    sec = [(-1.0, 0.0), (-1.0, 0.45), (-0.93, 0.8), (-0.72, 1.0), (-0.36, 1.0), (0.0, 1.0), (0.36, 1.0), (0.72, 1.0), (0.93, 0.8), (1.0, 0.45), (1.0, 0.0), (0.55, -0.12), (-0.55, -0.12)]   # (a lo ancho, radial)
    nb = 13; pasos = nb * 4; f = F(); bm = f.bm; rings = []
    for k in range(pasos + 1):
        ph = RAD(a0 + (a1 - a0) * k / pasos); fase = (k / 4) % 1.0; fila = []
        for (sx, sr) in sec:
            taco = 0.0
            if sr >= 1.0:   # dibujo: tacos en V
                q = (k / 4 + abs(sx) * 0.55) % 1.0; taco = 0.0075 * s if q < 0.62 else 0.0
                if abs(sx) < 0.1: taco = 0.0075 * s * 0.0   # surco central
            r = Rr + (sr - 1) * t + taco; x = sx * w; fila.append(bm.verts.new(c + Rm @ Vector((x, r * math.sin(ph), r * math.cos(ph)))))
        rings.append(fila)
    m = len(sec)
    for a, b in zip(rings, rings[1:]):
        for i in range(m): bm.faces.new((a[i], a[(i + 1) % m], b[(i + 1) % m], b[i]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    pieza(f, col, bn, "goma", liso=False, prio=1.25)
    def pt(deg, sx, extra=0.0): ph = RAD(deg); r = Rr + extra; return c + Rm @ Vector((sx * w, r * math.sin(ph), r * math.cos(ph)))
    return pt, Rm, c


def detras(x, z, w=0.05, h=0.05, aire=0.018):
    """y (negativa) justo detrás del cuerpo en (x, z), con aire"""
    return -frente(x, z, w, h, d=(0, -1, 0), q=0.98) - aire


def cuelga_recta(x0, z0, z1, n=6, dx=0.0, aire=0.02, y0=None):
    """puntos de una tela que cuelga en reposo desde (x0, z0) hasta z1 por detrás del cuerpo, sin tocarlo: nunca vuelve hacia adelante más de lo que cuelga"""
    P = []; y = y0 if y0 is not None else detras(x0, z0, aire=aire)
    zs = [z0 + (z1 - z0) * i / n for i in range(n + 1)]; ys = [min(detras(x0 + dx * i / n, zz, 0.07, 0.06, aire), -0.02) for i, zz in enumerate(zs)]
    for i in range(n + 1): ys[i] = min(ys[i:])   # si más abajo hay algo más salido (mochila, cadera), la tela ya viene por fuera
    ys[0] = min(ys[0], y)
    for i in range(n + 1): P.append((x0 + dx * i / n, ys[i] if i else y, zs[i]))
    return P


def tela(pts, w, col, bn, nombre, n=4, mat="lona", cara=(0, 1, 0), w1=None, paso=0.033, ribete=None, corte=0.5, grosor=0.003):
    """cinta de tela de dos caras con su cadena de n huesos: filas cada ≤3,5 cm, tres vértices a lo ancho (leve canal), punta en diagonal;
    la fila de arriba va entera al hueso padre. Parámetros de física: los pone el juego según el prefijo del nombre."""
    Q0 = curva(pts, 10); L_ = [0.0]
    for a, b in zip(Q0, Q0[1:]): L_.append(L_[-1] + (b - a).length)
    tot = L_[-1]; filas = max(n * 2, int(math.ceil(tot / paso))); Q = []
    for i in range(filas + 1):
        s = tot * i / filas; k = max(1, next((j for j, l in enumerate(L_) if l >= s), len(L_) - 1)); t = (s - L_[k - 1]) / max(1e-9, L_[k] - L_[k - 1]); Q.append(Q0[k - 1].lerp(Q0[k], t))
    P = [Q[round(i * filas / n)] for i in range(n + 1)]; hs = cuelga(nombre, bn, P, rig=0.1, am=0.93, tope=1.5, viento=1.0)
    f = F(); bm = f.bm; c = Vector(cara); m = len(Q) - 1; R = []; w1 = w if w1 is None else w1
    for i, p in enumerate(Q):
        tg = (Q[min(i + 1, m)] - Q[max(i - 1, 0)]).normalized(); u = tg.cross(c).normalized(); v = u.cross(tg).normalized(); hw = (w + (w1 - w) * i / m) / 2 * (0.55 + 0.45 * ss(0.0, 0.22, i / m)); fila = []
        for cc, sg in ((1, 1), (0, 1), (-1, 1), (-1, -1), (0, -1), (1, -1)):
            q = tg * (w * corte * (cc + 1) / 2) if i == m else Vector(); onda = 0.007 * math.sin(i * 0.8 + 1.3 + w * 40) * (i / m)
            fila.append(bm.verts.new(p + u * (hw * cc) + v * (sg * grosor / 2 + (0.006 * ss(0.05, 0.35, i / m) if cc == 0 else 0.0) + onda) + q))
        R.append(fila)
    for a, b in zip(R, R[1:]):
        for j in range(6): bm.faces.new((a[j], a[(j + 1) % 6], b[(j + 1) % 6], b[j]))
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    rc = r_cadena(hs, P); top = Q[0]; eje_ = [(Q[i], Q[i + 1]) for i in range(m)]
    def regla(p):
        if (p - top).length < w * 0.75 and (p - top).dot((Q[1] - Q[0]).normalized()) < paso * 0.5: return {bn: 1.0}
        return rc(p)
    c1 = hexc(col); c2 = mezcla(col, "#15120f", 0.5); cr = hexc(ribete) if ribete else None
    def pinta(p, nrm):
        best, s, lat = 1e9, 0.0, 0.0
        for i, (a, b) in enumerate(eje_):
            d = b - a; t = max(0.0, min(1.0, (p - a).dot(d) / d.length_squared)); q = a + d * t; l = (p - q).length
            if l < best: best, s, lat = l, (i + t) / m, l
        hw = (w + (w1 - w) * s) / 2; canto = hw - lat
        if cr and canto < w * 0.16: return cr
        if 0.0035 < canto < 0.0055 and math.sin(s * tot * 900) > -0.3: return mezcla(col, "#f2ead8", 0.45)   # pespunte
        return mezcla(c1, c2, min(0.8, 0.55 * ss(0.78, 1.0, s + 0.06 * nz(p * 30)) + 0.3 * ss(0.15, 0.5, nz(p * 7 + Vector((3, 1, 9))))))
    return pieza(f, pinta, bn, mat, liso=True, prio=0.8, regla=regla)


def cuello(col, z=1.305, R=0.094, h=0.075, bn="chest", pico=0.0, mat="lona", ribete=None, cy=-0.004, vueltas=3.0):
    """tela enrollada al cuello (braga o pañuelo): rollo con pliegues en diagonal bien marcados; pico: cuánto cae al frente en punta"""
    perf = [(0.78, -0.5), (0.93, -0.49), (1.02, -0.36), (1.05, -0.18), (1.04, 0.0), (1.05, 0.18), (1.01, 0.36), (0.92, 0.48), (0.80, 0.5), (0.74, 0.44)]
    def plie(a, zz): t = (a * vueltas / math.pi + zz * 1.6) % 1.0; return 1 - abs(t * 2 - 1) ** 0.6   # 0 en el surco, 1 en el lomo
    def df(p):
        a = math.atan2(p.x, p.y); r = math.hypot(p.x, p.y); zz = p.z * h; k = R * (1 + 0.045 * (plie(a, p.z) - 0.5) * (1 if r > 0.9 else 0.3)); fr = max(0.0, math.cos(a))
        if pico and p.z < 0.2: zz -= pico * fr ** 3 * (0.2 - p.z) / 0.7; k *= 1 + 0.2 * fr ** 3 * (0.2 - p.z)
        return (math.sin(a) * r * k, math.cos(a) * r * k * 1.06, zz)
    c1 = hexc(col); c2 = mezcla(col, "#15120f", 0.5)
    def pinta(p, nrm):
        if ribete and (p.z - z) / h > 0.36: return hexc(ribete)
        return mezcla(c1, c2, 0.5 * ss(0.45, 0.0, plie(math.atan2(p.x, p.y - cy), (p.z - z) / h)))
    return pieza(F().torno(perf, c=(0, cy, z), n=40, deforma=df), pinta, bn, mat, liso=True, prio=1.0)


def r_ropa(sin=()):
    """pesos copiados de la ropa que hay debajo (promedio de los puntos vecinos): la correa se dobla con la cintura y no se despega al correr"""
    fuera = set(sin) | {"coat"} | {h + s for h in ("sh", "el", "wr", "th", "kn", "an", "to") for s in "LR"}; H = e.G["huesos"]; I = np.unique(e.T[~np.isin(e.dom[e.T], list(fuera)).any(1)]); kd = kdtree.KDTree(len(I))
    for i in I: kd.insert(e.P[i], int(i))
    kd.balance()
    def f(p):
        w = {}
        for _, i, d in kd.find_n(p, 14):
            for j, x in zip(e.G["J"][i], e.G["W"][i]):
                if x > 0 and H[j] in ("hips", "spine", "chest"): w[H[j]] = w.get(H[j], 0) + float(x) / (d + 0.01)
        t = sum(w.values()); return _lim({k: v / t for k, v in w.items()}) if t else {"chest": 1.0}
    return f


def cinta_inclinada(c, eje_, ancho, col, bn="chest", mat="nailon", a0=0.0, a1=PI2, grosor=0.005, sep=0.003, n=40, rmax=0.4, sin=(), piso=0.0, regla=None):
    """correa que da la vuelta al torso en un plano inclinado (bandolera): pegada a la ropa, por delante y por detrás"""
    f = banda(arb(bn, sin, piso), c, eje_, (0, 1, 0), a0, a1, ancho, grosor, sep, n=n, rmax=rmax, alisa=3); return pieza(f, col, bn, mat, liso=True, prio=0.9, regla=regla or (lambda p: L.cadena(p.z, [("spine"), ("chest", 1.0125, 0.07)])))


def r_hombro(sin=("pack", "kit")):
    """como r_ropa, pero también con el hombro: lo que pasa por encima se levanta con la ropa cuando sube el brazo"""
    H = e.G["huesos"]; I = np.unique(e.T[~np.isin(e.dom[e.T], list(sin) + ["coat", "head", "hair", "elL", "elR"]).any(1)]); kd = kdtree.KDTree(len(I))
    for i in I: kd.insert(e.P[i], int(i))
    kd.balance()
    def f(p):
        w = {}
        for _, i, d in kd.find_n(p, 14):
            for j, x in zip(e.G["J"][i], e.G["W"][i]):
                if x > 0 and H[j] in ("hips", "spine", "chest", "shL", "shR"): w[H[j]] = w.get(H[j], 0) + float(x) / (d + 0.01)
        t = sum(w.values()); return _lim({k: v / t for k, v in w.items()}) if t else {"chest": 1.0}
    return f


def _hombros(alto=1.31, mas=()):
    """la ropa del tronco y la raíz de los brazos, sin capucha, mangueras ni nada que pase del alto dado (medido en el cuerpo base).
    mas=("neck",): en la atleta y el músico el tope del hombro pesa en el cuello; sin él la correa queda enterrada"""
    q = np.isin(e.dom[e.T], ["hips", "spine", "chest", "shL", "shR", *mas]).all(1) & (e.G["P"][e.T][:, :, 2] < alto).all(1); return BVHTree.FromPolygons([tuple(p) for p in e.P], [tuple(int(i) for i in t) for t in e.T[q]], all_triangles=True)


def tirantes_bolso(col, mat="nailon", x=0.11, ancho=0.036, gf=-28, gb=165, z=1.13, tree=None, cinta=None, hebilla="#9a9ea2", gira=0.0, lados=(-1, 1), regla=None, alisa=2, ancla=None, talle=None, sep=None, remate=None, paso=()):
    """los dos tirantes de lo que se lleva a la espalda: nacen del bolso, pasan sobre el hombro pegados a la ropa y bajan por el pecho.
    x: a cuánto del centro van a la altura z · gira: cuánto se abren hacia arriba; así apoyan planos en la caída del hombro (con 0 quedan parados como asa).
    gf, gb: dónde terminan adelante y atrás (grados: 0 al frente, 90 arriba, 180 atrás) · cinta: alto de la cincha que los une y da la vuelta al torso
    talle: (árbol, pesos) de la cincha si no son los de los tirantes: sin los brazos, para que no los abrace ni se mueva con ellos
    remate: color de la placa que cose la punta de cada tirante a la cincha
    paso: [(x, z), ...] por donde baja pegado a la espalda antes de llegar al bolso; sirve para rodear una capucha
    ancla: (x, y, z) donde se cosen al bolso; sin ella terminan pegados a la espalda"""
    t = tree or _hombros(); reg = regla or r_hombro(); sep = sep or 0.002 * alisa
    x0 = x
    for sd in lados:
        c = (sd * x0, 0, z); pieza(banda(t, c, (1, 0, sd * gira), (0, 1, 0), RAD(gf), RAD(gb), ancho, 0.006, sep, n=34, rmax=0.36, alisa=alisa), col, "chest", mat, liso=True, prio=0.95, regla=reg)
        if ancla:   # el último tramo deja la espalda y sube al bolso
            Q = []
            for g in (gb - 9, gb - 4, gb):
                d = Vector((-sd * gira * math.sin(RAD(g)), math.cos(RAD(g)), math.sin(RAD(g)))); h = t.ray_cast(Vector(c) + d * 0.36, -d, 0.36); Q.append(tuple((h[0] if h[0] is not None else Vector(c) + d * 0.1) + d * (0.003 + sep)))
            for px, pz in paso: h = t.ray_cast(Vector((sd * px, -0.4, pz)), Vector((0, 1, 0)), 0.4); Q.insert(-1, (sd * px, (h[0].y if h[0] is not None else -0.1) - 0.004 - sep, pz))
            pieza(F().loft(curva(Q[:-1] + [(sd * ancla[0], ancla[1], ancla[2])], 4), (ancho, 0.006), 0.002, arriba=(0, -1, 1.1 if paso else 0.4)), col, "chest", mat, prio=0.9, **(dict(regla=reg) if paso else {}))
            if paso and hebilla: a, b = Vector(Q[0]), Vector(Q[1]); u = (b - a).normalized(); m = u.to_track_quat("Y", "Z").to_euler(); box(tuple(b + (u.cross(Vector((1, 0, 0))) * -0.004)), (ancho * 1.3, 0.03, 0.009), hebilla, "chest", rot=tuple(m), bev=0.003, mat="cromo", regla=reg)   # el pasador tapa la unión
        if remate and cinta:   # donde el eje del tirante cruza la cincha, por fuera de los dos
            x = sd * (x0 + gira * (z - cinta)); h = t.ray_cast(Vector((x, 0.36, cinta)), Vector((0, -1, 0)), 0.36)
            if h[0] is not None: box((x, h[0].y + sep + 0.0085, cinta), (ancho * 1.35, 0.009, ancho * 1.15), remate, "chest", rot=(0, 0, -math.atan2(h[1].x, max(0.2, h[1].y))), bev=0.003, mat="polimero", regla=reg)
        if not hebilla: continue
        d = Vector((0, math.cos(RAD(gf + 16)), math.sin(RAD(gf + 16)))); h = t.ray_cast(Vector(c) + d * 0.36, -d, 0.36)
        if h[0] is not None: p = h[0] + d * 0.013; box(tuple(p), (ancho * 1.25, 0.007, 0.03), hebilla, "chest", rot=(RAD(gf + 16), 0, 0), bev=0.002, mat="cromo")
    if cinta: pieza(banda((talle or (t,))[0], (0, 0, cinta), (0, 0, 1), (0, 1, 0), 0.0, PI2, ancho * 0.85, 0.005, 0.003, n=52, rmax=0.4, alisa=3), col, "chest", mat, liso=True, prio=0.9, regla=talle[1] if talle else reg)


def lomo(x, g, sep=0.007, z=1.15):
    """punto sobre la ropa del torso a g grados: 0 al frente, 90 arriba del hombro, 180 atrás. Para cables y mangueras que pasan sobre el hombro"""
    o = Vector((x, 0, z)); d = Vector((0, math.cos(math.radians(g)), math.sin(math.radians(g)))); h = arb("chest").ray_cast(o + d * 0.3, -d, 0.3); return tuple(o + d * ((0.3 - h[3] if h[0] is not None else 0.12) + sep))
