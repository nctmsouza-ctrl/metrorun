# Metrorunners · tools/blender/trajes/grafitera2.py — Grafitera v2: Rayadora, Brigadista, Muralista, Leyenda.
# Qué cambia respecto de niveles.grafitera (v1):
# - el faldón del abrigo es tela de verdad: dos paños con 6 cadenas "abrigoa..f" (viento), forro de color, costuras, bolsillos y salpicaduras chicas.
#   El faldón viejo del cuerpo base se quita en el juego con extras.sinHueso = ["coat"] (triángulos cuyos 3 vértices pesan en ese hueso).
# - hombreras de láminas articuladas apoyadas en el hombro (antes: cojines inflados)
# - pañuelo al cuello con dos puntas al viento ("panuelo1a", "panuelo2a") y trapo al cinto ("cinta1a")
# - nada atraviesa nada: las latas del nivel 1 van amarradas al tanque, el rodillo va detrás del tanque, el balde cuelga bajo el tanque,
#   la Leyenda lleva dos tanques chicos a los lados del grande (antes lo atravesaban) y ya no lleva la capa clavada sobre los tanques:
#   su abrigo es más largo, con dos colas y el ruedo teñido en magenta.
# - color del cuerpo (pinta): el abrigo se pinta por pieza y no por tono: sin parches ni bordes comidos; máscara y guantes no cambian.
from piezas import *
from piezas import _lim
import realce as R_
from mathutils import kdtree
rad = math.radians
T_ = "#46aebb"; AMA = "#d9b23a"; CREMA = "#e6e3de"
ABRIGO = {1: "#41434b", 2: "#2b2d33", 3: "#2b2d33", 4: "#d8d3c5"}
FORRO = {1: "#8a2a6c", 2: "#8a2a6c", 3: "#8a2a6c", 4: "#2c8793"}
Z0, CY = 0.893, -0.012
RUEDO_RODILLA = 0.565   # altura mínima del ruedo por delante en los niveles con rodilleras


from formas import arb, cinta_inclinada, r_ropa, tirantes_bolso, BVHTree

def _h(i, j, k):
    x = math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return x - math.floor(x)


def motas(a, z, dens, sem, cols):
    """salpicaduras chicas (2 a 9 mm) y algún chorreo: color o None"""
    for n, (sc, r0, r1) in enumerate(((0.021, 0.0016, 0.0048), (0.055, 0.004, 0.009))):
        i0, j0 = math.floor(a / sc), math.floor(z / sc)
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                i, j = i0 + di, j0 + dj; s = sem + n * 17
                if _h(i, j, s) > dens * (1.0 if n == 0 else 0.45): continue
                cx, cz = (i + _h(i, j, s + 1)) * sc, (j + _h(i, j, s + 2)) * sc; r = r0 + (r1 - r0) * _h(i, j, s + 3) ** 2; dz = z - cz
                if dz < 0 and _h(i, j, s + 4) < 0.22: dz /= 3.5
                if (a - cx) ** 2 + dz * dz < r * r: return cols[int(_h(i, j, s + 5) * len(cols)) % len(cols)]
    return None


def cascara(pt, nu, nv, grosor, dentro):
    """lámina o tela de dos caras: pt(i, j) por fuera y la misma corrida 'grosor' hacia dentro(i, j)"""
    f = F(); bm = f.bm; G = [[[bm.verts.new(pt(i, j) + dentro(i, j) * (grosor * k)) for i in range(nu + 1)] for j in range(nv + 1)] for k in (0, 1)]
    for k in (0, 1):
        for j in range(nv):
            for i in range(nu): q = (G[k][j][i], G[k][j][i + 1], G[k][j + 1][i + 1], G[k][j + 1][i]); bm.faces.new(q if k else q[::-1])
    for a, b in [(G[0][j], G[1][j]) for j in (0, nv)] + [([G[0][j][i] for j in range(nv + 1)], [G[1][j][i] for j in range(nv + 1)]) for i in (0, nu)]:
        for i in range(len(a) - 1): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    return f


def sin_faldon(G):
    """el cuerpo sin el faldón viejo del abrigo (el juego lo quita igual: extras.sinHueso)"""
    k = G["huesos"].index("coat"); con = ((G["J"] == k) & (G["W"] > 0)).any(1); T = G["T"][~con[G["T"]].all(1)]
    e.T = T; e.arbol = BVHTree.FromPolygons([tuple(p) for p in e.P], [tuple(int(i) for i in t) for t in T], all_triangles=True); e.miembros = {}
    fuera = np.isin(e.dom, ["kit", "pack", "shL", "shR", "elL", "elR", "wrL", "wrR"]); T2 = T[~fuera[T].any(1)]   # el faldón se mide solo contra cadera y piernas
    return BVHTree.FromPolygons([tuple(p) for p in e.P], [tuple(int(i) for i in t) for t in T2], all_triangles=True)


# ------------------------------------------------------------------ faldón con viento
class Faldon:
    def __init__(s, n, arb):
        s.n, s.el = n, n == 4; NT = 72
        def rc(th, z):
            d = Vector((math.sin(th), math.cos(th), 0)); h = arb.ray_cast(Vector((0, CY, z)) + d * 0.6, -d, 0.6); return 0.6 - h[3] if h[0] is not None else 0.1
        s.ZS = [0.90 - 0.03 * k for k in range(22)]; tb = [[rc(i * PI2 / NT, z) for i in range(NT)] for z in s.ZS]
        for row in tb:
            for _ in range(2): row[:] = [max(row[i], (row[i - 1] + row[i] + row[(i + 1) % NT]) / 3) for i in range(NT)]
        for k in range(1, len(tb)): tb[k] = [max(tb[k][i], tb[k - 1][i] if k > 1 else 0) for i in range(NT)]   # la tela cae a plomo desde lo más ancho: nunca se mete hacia adentro
        s.tb, s.NT = tb, NT

    def cuerpo(s, th, z):
        k = max(0.0, min(len(s.ZS) - 1.001, (0.90 - z) / 0.03)); i = int(k); t = k - i; return s._i(s.tb[i], th) * (1 - t) + s._i(s.tb[i + 1], th) * t

    def _i(s, L_, th): x = (th % PI2) / PI2 * s.NT; i = int(x) % s.NT; t = x - int(x); return L_[i] * (1 - t) + L_[(i + 1) % s.NT] * t
    def z1(s, th):
        b = (1 - math.cos(th)) / 2; z = 0.525 - 0.215 * b ** 2.2 if s.el else 0.535 - 0.085 * b
        if s.n < 2: return z
        return z + (max(z, RUEDO_RODILLA) - z) * (1 - ss(0.2, 0.45, b))   # por delante el ruedo queda sobre las rodilleras (tope 0,527): si no, se cruzaban con él
    def borde(s, v): return rad(9 + 9 * v)

    def pt(s, u, v, lado_):
        the = s.borde(v); th = the + u * (PI2 - 2 * the) + lado_ * ss(0.3, 1.0, v) * rad(2.0) * (1 - abs(u - 0.5) * 2) ** 4; b = (1 - math.cos(th)) / 2
        z = Z0 + (s.z1(th) - Z0) * v + 0.006 * v * math.sin(5 * th + 0.7)
        r = s.cuerpo(th, z) + 0.002 + 0.010 * ss(0.0, 0.12, v) + v * (0.014 + 0.05 * b) + v * (0.011 * math.sin(9 * th + 1.3) + 0.005 * math.sin(23 * th + 0.4))
        if s.el: r += 0.03 * ss(0.6, 1.0, v) * b   # las colas se abren
        return Vector((math.sin(th) * r, CY + math.cos(th) * r, z)), th

    def radio(s, th, z): v = max(0.0, min(1.0, (Z0 - z) / (Z0 - s.z1(th)))); p, _ = s.pt(((th % PI2) - s.borde(v)) / (PI2 - 2 * s.borde(v)), v, 0); return math.hypot(p.x, p.y - CY)

    def arma(s):
        n = s.n; N = 4; nu = 18; nv = 16 if s.el else 13; K = ABRIGO[n]; kd = kdtree.KDTree(2 * 2 * (nu + 1) * (nv + 1)); dat = []; US = ((0.05, 0.25, 0.45), (0.55, 0.75, 0.95)); cad = []
        for pn, lado_ in ((0, -1), (1, 1)):
            for c, u in enumerate(US[pn]): cad.append(cuelga("abrigo" + "abcdef"[pn * 3 + c], "hips", [s.pt(u, 0.05 + 0.95 * i / N, lado_)[0] for i in range(N + 1)], rig=0.1, am=0.92, tope=1.1, viento=0.7))
        def regla(p):
            u, v, pn = dat[kd.find(p)[1]]; k = ss(0.07, 0.0, v); q0 = max(0.0, (v - 0.05) / 0.95 * N - 0.5); i = min(N - 1, int(q0)); q = ss(0, 1, q0 - i) if i < N - 1 else 0.0; us = US[pn]; cs = cad[pn * 3:pn * 3 + 3]
            if u <= us[0]: par = [(cs[0], 1.0)]
            elif u >= us[2]: par = [(cs[2], 1.0)]
            else: a = 0 if u < us[1] else 1; t = ss(0, 1, (u - us[a]) / (us[a + 1] - us[a])); par = [(cs[a], 1 - t), (cs[a + 1], t)]
            o = {}
            for c, w in par:
                o[c[i]] = o.get(c[i], 0) + w * (1 - q) * (1 - k)
                if q > 0: o[c[i + 1]] = o.get(c[i + 1], 0) + w * q * (1 - k)
            if k > 0: o["hips"] = k
            return _lim(o)
        for pn, lado_ in ((0, -1), (1, 1)):
            u0 = pn * 0.5; g = {}
            def P(i, j):
                if (i, j) not in g: g[(i, j)] = s.pt(u0 + 0.5 * i / nu, j / nv, lado_)
                return g[(i, j)]
            f = cascara(lambda i, j: P(i, j)[0], nu, nv, 0.006, lambda i, j: Vector((-math.sin(P(i, j)[1]), -math.cos(P(i, j)[1]), 0)))
            for vt in f.bm.verts: pass
            for j in range(nv + 1):
                for i in range(nu + 1):
                    p, th = P(i, j); din = Vector((-math.sin(th), -math.cos(th), 0))
                    for k in (0, 1): kd.insert(p + din * 0.006 * k, len(dat)); dat.append((u0 + 0.5 * i / nu, j / nv, pn))
            pieza(f, s.pinta, "hips", "lona", liso=True, prio=1.5, regla=regla)
        kd.balance(); s.kd = kd

    def pinta(s, p, nrm=None):
        n = s.n; K = hexc(ABRIGO[n]); th = math.atan2(p.x, p.y - CY) % PI2; r = math.hypot(p.x, p.y - CY); z1 = s.z1(th); v = max(0.0, min(1.0, (Z0 - p.z) / (Z0 - z1))); a = th * 0.25
        dentro = nrm is not None and (nrm.x * math.sin(th) + nrm.y * math.cos(th)) < -0.15
        if dentro: return mezcla(FORRO[n], "#120d12", 0.25 + 0.3 * ss(0.2, 0.6, nz(p * 9)))
        dh = (1 - v) * (Z0 - z1); the = s.borde(v); df = min(th - the, PI2 - the - th) * r; ds = abs(th - math.pi) * r if v > 0.3 else 1.0; d = min(dh, df, ds)
        punt = math.sin((a * 1.0 + p.z) * 620) > -0.15; hilo = mezcla(K, "#efe6d2", 0.55) if n < 4 else mezcla(K, "#3a3530", 0.6)
        c = mezcla(K, "#0e0e10" if n < 4 else "#8d8779", 0.22 * ss(0.3, 0.7, nz(Vector((a * 7, p.z * 7, 2.0)))) + 0.10 * ss(0.2, 0.8, nz(Vector((a * 90, p.z * 9, 5.0)))))   # desteñido y trama gruesa
        if n == 4:   # ruedo teñido: magenta que sube con chorreos
            vb = 0.60 + 0.07 * nz(Vector((th * 2.3, 1.0, 4.0))) - 0.16 * max(0.0, nz(Vector((th * 21, 3.0, 7.0))) - 0.25) * (1.0 + 2.0 * ss(0.4, 0.7, nz(Vector((th * 55, 0.0, 2.0)))))
            if v > vb: c = mezcla(mezcla("#d23aa0", "#7d1f5e", ss(0.75, 1.0, v) * 0.6), c, 0.12 * ss(0.05, 0.0, v - vb))
            elif v > vb - 0.012: c = mezcla(c, "#a02b7c", 0.55)
        if d < 0.017: c = mezcla(c, "#0c0c0e" if n < 4 else "#5c574d", 0.16)                      # dobladillo
        if 0.017 < d < 0.0195 and punt: return hilo                                                  # pespunte
        for ths in (rad(90), rad(270)):                                                              # costuras de costado
            q = abs(th - ths) * r
            if q < 0.0018: c = mezcla(c, "#08080a" if n < 4 else "#4c483f", 0.5)
            elif 0.006 < q < 0.008 and punt: return hilo
        for sg in (1, -1):                                                                           # bolsillo de cartera
            q = (th - (rad(52) if sg > 0 else PI2 - rad(52))) * r; zz = p.z
            if abs(q) < 0.058 and 0.672 < zz < 0.812:
                e1 = min(0.058 - abs(q), zz - 0.672, 0.812 - zz)
                if zz > 0.775: c = mezcla(c, "#ffffff" if n < 4 else "#000000", 0.05 if n < 4 else 0.06)   # cartera
                if 0.004 < e1 < 0.006 and punt: return hilo
                if abs(zz - 0.775) < 0.0012: c = mezcla(c, "#000000", 0.5)
                if q * q + (zz - 0.787) ** 2 < 0.007 ** 2: return hexc("#9a9ea2") + ("cromo",)
        m = motas(a, p.z, 0.05 + 0.30 * v * v, 3 + n, ("#d23aa0", "#d23aa0", T_, CREMA, AMA) if n < 4 else ("#d23aa0", T_, AMA, "#2b2d33", T_))
        if m and d > 0.004: return mezcla(m, c, 0.08)
        return c


# ------------------------------------------------------------------ hombrera de láminas
def hombrera(side, cols, trim, s=1.0, mat="espuma", lam=3, chorreo=None):
    """láminas que se montan una sobre otra y siguen el hombro; cols: color de cada lámina (de arriba hacia abajo)"""
    bn = "sh" + lado(side); C0 = Vector((side * (e.SX + 0.006), 0, 1.185)); rx, ry, rz = 0.086 * s, 0.102 * s, 0.092 * s
    B = [(84, 30), (42, -6), (8, -36)][:lam]; FM = [80, 72, 62]
    for k in range(lam):
        b0, b1 = B[k]; fm = FM[k]; c = C0 + Vector((side * 0.005 * k, 0, -0.014 * k)); esc = 1 + 0.075 * (lam - 1 - k); sep = 0.005 + 0.0045 * (lam - 1 - k)
        def dr(a, t, c=c, b0=b0, b1=b1, fm=fm, esc=esc, sep=sep):
            phi = rad(fm) * a * (1 - 0.12 * t); be = rad(b0 + (b1 - b0) * t - 7 * t * (1 - a * a)); d = Vector((side * math.cos(be) * math.cos(phi), math.cos(be) * math.sin(phi), math.sin(be)))
            r = esc / math.sqrt((d.x / rx) ** 2 + (d.y / ry) ** 2 + (d.z / rz) ** 2); h = e.arbol.ray_cast(c + d * 0.5, -d, 0.5)
            if h[0] is not None: r = max(r, 0.5 - h[3] + sep)
            return d, r
        nu, nv = 12, 5; g = {}
        def P(i, j, dr=dr, g=g, c=c):
            if (i, j) not in g: d, r = dr(i / nu * 2 - 1, j / nv); g[(i, j)] = (c + d * r, d)
            return g[(i, j)]
        f = cascara(lambda i, j: P(i, j)[0], nu, nv, 0.007, lambda i, j: -P(i, j)[1]); col = cols[min(k, len(cols) - 1)]
        def pin(p, nrm=None, c=c, b0=b0, b1=b1, fm=fm, col=col, k=k):
            d = (p - c).normalized(); be = math.degrees(math.asin(max(-1, min(1, d.z)))); phi = math.degrees(math.atan2(d.y, side * d.x)); t = (be - b0) / (b1 - b0 - 7 * (1 - (phi / fm) ** 2))
            if t > 0.87 or abs(phi) > fm * (1 - 0.12 * t) - 4.5: return hexc(trim)
            if chorreo and k > 0 and t < 0.75 and nz(Vector((phi * 0.11, 5.0 + side, 1.0))) > 0.18 + t * 0.55: return hexc(chorreo)
            return hexc(col)
        pieza(f, pin, bn, mat, liso=True, prio=1.2)
        for a in (-0.82, 0.82): d, r = dr(a, 0.55); q = c + d * (r + 0.001); rv([tuple(q)], bn, 0.0055, d=tuple(d))
    cinta(bn, 1.105, ancho=0.024, hebilla=0.35 * side, mat="nailon")


def antebrazo(side, col, trim):
    """protección de antebrazo: radio máximo 6,5 cm, termina 4 cm antes de la muñeca, sin rebordes en la punta (regla del agarre)"""
    bn = "el" + lado(side); x, y, r = eje(bn, 0.885, 0.02); x2, y2, r2 = eje(bn, 0.79, 0.02); r = min(0.062, max(0.054, r + 0.004)); r2 = min(0.058, max(0.05, r2 + 0.004)); x, y = (x + x2) / 2, (y + y2) / 2
    def pin(p, nrm=None): return hexc(trim) if (p.z > 0.905 or 0.842 < p.z < 0.852) else hexc(col)
    cy2(r2, 0.165, (x, y, 0.8425), pin, bn, r2=r, bev=0.005, mat=mat_de(col), prio=1.15)
    for zz in (0.88, 0.80): rr = r2 + (r - r2) * (zz - 0.76) / 0.165; cy2(rr + 0.0022, 0.012, (x, y, zz), "#26211d", bn, bev=0.001, mat="cuero"); box((x + side * (rr + 0.003), y, zz), (0.005, 0.018, 0.016), "#9a9ea2", bn, bev=0.0015, mat="cromo")
    return x, y, r


# ------------------------------------------------------------------ pañuelo, trapo, latas
def panuelo(col="#b9308c", raya=CREMA):
    # vuelta de tela que descansa en los hombros y ciñe el cuello (antes era un aro de radio parejo, a una sola altura, que flotaba)
    cy, NT = -0.005, 48; ropa = arb("chest", ("pack", "kit", "head")); vec = lambda th: Vector((math.sin(th), math.cos(th), 0))
    def cuello_(th):
        d = vec(th); h = e.arbol.ray_cast(Vector((0, cy, 1.345)) + d * 0.11, -d, 0.11); return 0.11 - h[3] if h[0] is not None else 0.06
    def piso_(th, r):
        h = ropa.ray_cast(Vector((0, cy, 1.36)) + vec(th) * r, Vector((0, 0, -1)), 0.2); return h[0].z if h[0] is not None else 1.27
    suave = lambda L_, k: L_ if k == 0 else suave([(L_[i - 1] + 2 * L_[i] + L_[(i + 1) % NT]) / 4 for i in range(NT)], k - 1); A_ = [i * PI2 / NT for i in range(NT)]
    rn = suave([min(0.075, max(0.052, cuello_(a))) for a in A_], 4); zb = suave([max(piso_(a, rn[i] + 0.036), piso_(a, rn[i] + 0.022) - 0.012) for i, a in enumerate(A_)], 3)
    def en(L_, th): x = (th % PI2) / PI2 * NT; i = int(x) % NT; t = x - int(x); return L_[i] * (1 - t) + L_[(i + 1) % NT] * t
    perf = [(0.004, -0.25), (0.030, -0.12), (0.043, -0.02), (0.048, 0.14), (0.045, 0.32), (0.036, 0.50), (0.034, 0.56), (0.037, 0.66), (0.033, 0.82), (0.022, 0.96), (0.012, 1.0), (0.005, 0.90), (0.003, 0.6)]   # dos vueltas: la de abajo más ancha (en el nivel 3 va por dentro de la gorguera)
    def plie(th, t): q = (th * 11 / PI2 * 1.0 + t * 0.9 + 0.35 * math.sin(th * 3 + 1.0)) % 1.0; return 1 - abs(q * 2 - 1) ** 0.7
    def df(p):
        th = math.atan2(p.x, p.y); q = math.hypot(p.x, p.y) * (0.5 if e.nivel == 3 else 1); r0, z0 = en(rn, th), en(zb, th); alto = max(0.032, 1.352 - 0.010 * max(0.0, math.cos(th)) - z0); k = 0.010 * (plie(th, p.z) - 0.6) * ss(0.012, 0.04, q)
        return (math.sin(th) * (r0 + q + k), cy + math.cos(th) * (r0 + q + k), z0 + 0.003 + alto * p.z + 0.4 * k)
    def pin0(p, nrm=None):
        th = math.atan2(p.x, p.y - cy); t = (p.z - en(zb, th)) / 0.06; return mezcla(col, "#3a0f2e", 0.55 * ss(0.5, 0.0, plie(th, t)) + 0.25 * ss(0.10, 0.0, abs(t - 0.52)) + 0.15 * ss(0.2, 0.7, nz(p * 20)))
    pieza(F().torno(perf, n=NT, deforma=df), pin0, "chest", "pano", liso=True, prio=1.3)
    nu, nv = 8, 6
    def pt(i, j):
        u, v = i / nu * 2 - 1, j / nv; hw = 0.082 * (1 - v) ** 0.8 + 0.004; x = u * hw; z = 1.322 - 0.151 * v + 0.012 * u * u * (1 - v)
        return Vector((x, frente(x, min(z, 1.29), 0.02, 0.02) + 0.005 + 0.004 * math.sin(u * 7 + v * 6) * (1 - v) - 0.9 * max(0.0, z - 1.292), z))   # arriba se mete bajo la vuelta
    def pin(p, nrm=None):
        v = max(0.0, min(1.0, (1.322 - p.z) / 0.151)); ed = (0.082 * (1 - v) ** 0.8 - abs(p.x)) * 0.8
        if 0.008 < ed < 0.0115: return hexc(raya)
        if 0.016 < ed < 0.0175 and math.sin(p.z * 900) > 0: return hexc(raya)
        return mezcla(col, "#3a0f2e", 0.35 * ss(0.2, 0.7, nz(p * 20)))
    f = piezas_pano(pt, nu, nv, Vector((0, 0.005, 0))); pieza(f, pin, "chest", "pano", liso=True, prio=1.3)
    yb = lambda x, z: -(frente(x, z, 0.03, 0.03, d=(0, -1, 0)) + 0.016)
    th = rad(152); k = vec(th) * (en(rn, th) + 0.05); sph((k.x, cy + k.y, en(zb, th) + 0.022), (0.02, 0.016, 0.017), col, "chest", mat="pano", seg=10)   # nudo
    for i, (dx, dz, lg) in enumerate(((0.0, 0.0, 1.0), (0.028, -0.006, 0.78))):
        Q = [(0.066 + dx, 1.305 + dz), (0.115 + dx, 1.305 + dz - 0.055 * lg), (0.148 + dx, 1.305 + dz - 0.13 * lg), (0.162 + dx, 1.305 + dz - 0.21 * lg), (0.168 + dx, 1.305 + dz - 0.29 * lg)]
        ribbon([(x, min(yb(x, z), -0.12) - 0.008 * i, z) for x, z in Q], 0.036, col, "chest", "panuelo%da" % (i + 1), mat="pano", cara=(0, 1, 0), n=4, rig=0.08, am=0.93, tope=1.5, viento=1.0)


def piezas_pano(pt, nu, nv, d):
    from piezas import _pano
    return _pano(pt, nu, nv, d)


def trapo(F_, th=rad(100)):
    """trapo manchado colgando del cinto, por fuera del faldón"""
    def pin(p, nrm=None):
        m = motas(p.x * 2 + p.y, p.z, 0.5, 11, ("#d23aa0", T_, AMA, "#d23aa0")); return mezcla(m, CREMA, 0.1) if m else mezcla("#a39d8c", "#55514a", 0.6 * ss(0.2, 0.7, nz(p * 30)))
    P = []
    for z in (0.875, 0.835, 0.79, 0.745, 0.705): r = F_.radio(th, z) + 0.017; P.append((math.sin(th) * r, CY + math.cos(th) * r, z))
    d = (-math.sin(th), -math.cos(th), 0); ribbon(P, 0.075, pin, "hips", "cinta1a", mat="lona", cara=d, n=4, rig=0.08, am=0.93, tope=1.4, viento=0.8)
    box((P[0][0], P[0][1], 0.885), (0.03, 0.012, 0.03), "#9a9ea2", "hips", rot=(0, 0, -th), bev=0.003, mat="cromo")   # mosquetón


def lata(c, col, bn, r=0.027, h=0.11, rot=(0, 0, 0), regla=None):
    """lata de aerosol: cuerpo, hombro, válvula y tapa de color"""
    M = Euler(rot).to_matrix(); c = Vector(c); u = M @ Vector((0, 0, 1)); k = dict(rot=rot, regla=regla)
    cy2(r, h, tuple(c), "#b9bcc0", bn, metal=.8, bev=0.004, **k); cy2(r + 0.0008, h * 0.42, tuple(c - u * h * 0.08), col, bn, bev=0, mat="pintura", **k)
    cy2(r * 0.8, 0.012, tuple(c + u * (h / 2 + 0.004)), "#d6d8da", bn, bev=0.003, metal=.8, r2=r * 0.55, **k); cy2(r * 0.62, 0.026, tuple(c + u * (h / 2 + 0.022)), col, bn, bev=0.003, mat="plastico", **k)


def latas_cinto(xs, cols, z=0.842, r=0.026):
    for x, c in zip(xs, cols):
        y = frente(x, z, 0.04, 0.1) + r + 0.012; lata((x, y, z), c, "hips", r); cy2(r + 0.004, 0.02, (x, y, z + 0.012), "#26211d", "hips", bev=0.002, mat="cuero"); box((x, y - r * 0.6, z + 0.045), (0.022, r, 0.04), "#26211d", "hips", bev=0.002, mat="cuero")


def cruzada(a, b, w, col, mat="cuero", hebilla=False):
    """bandolera que da la vuelta entera al torso (antes era una tabla al frente, cortada en la cintura). `piso` deja fuera el cinturón: si la correa lo mide, queda abierta en la cadera. Devuelve los puntos de adelante, para lo que cuelga de ella"""
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); cinta_inclinada(tuple((a + b) / 2), (-d.z, 0, d.x), w, col, mat=mat, n=56, sep=0.0115, rmax=0.45, sin=("pack", "kit"), piso=0.935, regla=r_ropa(("pack", "kit")))
    Q = [a.lerp(b, i / 8) for i in range(9)]; Q = [Vector((p.x, frente(p.x, p.z, 0.02, 0.02) + 0.0125, p.z)) for p in Q]
    for _ in range(3): Q = [Q[0]] + [Vector((Q[i].x, max(Q[i].y, (Q[i - 1].y + Q[i].y + Q[i + 1].y) / 3), Q[i].z)) for i in range(1, 8)] + [Q[-1]]
    if hebilla: m = Q[5]; box((m.x, m.y + 0.011, m.z), (w * 1.25, 0.007, 0.03), "#9a9ea2", "chest", rot=(0, math.atan2(d.x, d.z), 0), bev=0.002, mat="cromo")
    return Q


# lo que el juego saca del cuerpo base: los tirantes de la bombona, cortados a mitad del pecho y sueltos atrás, y su manguera de tramos rectos
BORRA = {"cajas": [[[-0.096, -0.162, 1.065], [-0.05, 0.118, 1.334]], [[0.05, -0.162, 1.065], [0.096, 0.118, 1.334]], [[0.005, -0.215, 0.885], [0.19, 0.003, 1.31]]], "salva": []}


def bombona(n):
    """tirantes de la bombona, de su hombro a la cincha (con peto terminan en su borde), y la manguera que baja a la pistola del cinto"""
    def ropa(hs): q = np.isin(e.dom[e.T], hs).all(1); return BVHTree.FromPolygons([tuple(p) for p in e.P], [tuple(int(i) for i in k) for k in e.T[q]], all_triangles=True)
    K = dict(x=0.083, gira=-0.36, alisa=3, sep=0.004, ancho=0.034, tree=ropa(["hips", "spine", "chest", "shL", "shR", "neck"]), gb=108, paso=((0.142, 1.255), (0.122, 1.205)), ancla=(0.066, -0.155, 1.165))
    if n < 3: tirantes_bolso("#3a2a1c", "cuero", gf=-30, cinta=1.06, talle=(ropa(["hips", "spine", "chest"]), r_ropa(("pack", "kit"))), **K)
    else: tirantes_bolso("#3a2a1c", "cuero", gf=44, **K)
    box((0, -0.128, 1.115), (0.165, 0.05, 0.25), "#26282c", "pack", bev=0.016, mat="nailon", prio=0.9)   # respaldo acolchado: sin él la bombona flota detrás de la espalda
    for z in (1.115,) if n == 1 else (0.965, 1.115): tor(0.093 if n < 3 else 0.0985, 0.0055, (0, -0.226, z), "#3a2a1c", "pack", esc=(1, 1, 2.4), mat="cuero")   # dos correas la abrazan contra el respaldo
    if n < 4: hose([(0.018, -0.2, 1.29), (0.06, -0.2, 1.295), (0.115, -0.18, 1.235), (0.158, -0.145, 1.1), (0.176, -0.085, 0.975), (0.166, -0.012, 0.9)], 0.007, "#1b1c1f", "pack", fin="hips", nombre="pistola", n=3)
    else: hose([(0.172, -0.196, 0.905), (0.178, -0.17, 0.872), (0.186, -0.1, 0.862), (0.182, -0.04, 0.88), (0.166, -0.012, 0.9)], 0.007, "#1b1c1f", "pack", fin="hips", nombre="pistola", n=3)


def marcadores(Q, cols, bn="chest", t0=0.28, dt=0.085):
    """plumones en las trabillas de la correa"""
    for i, c in enumerate(cols):
        t = (t0 + dt * i) * 8; k = min(7, int(t)); p = Q[k].lerp(Q[k + 1], t - k); d = (Q[k + 1] - Q[k]).normalized(); a = math.atan2(d.x, d.z); rot = (0, a + R90, 0); y = p.y + 0.012
        cy2(0.0085, 0.085, (p.x, y, p.z), "#1b1c1f", bn, rot=rot, bev=0.002, mat="plastico"); u = Vector((math.sin(a + R90), 0, math.cos(a + R90))); q = Vector((p.x, y, p.z)) + u * 0.05
        cy2(0.0092, 0.022, tuple(q), c, bn, rot=rot, bev=0.002, mat="plastico"); cy2(0.011, 0.012, (p.x, y, p.z), "#26211d", bn, rot=rot, bev=0.001, mat="cuero")


# ------------------------------------------------------------------ los cuatro trajes
def grafitera(n, G=None):
    A = e.A; C5 = ["#c8379a", T_, CREMA, AMA, "#c8379a"]; arb = sin_faldon(e.G); Fd = Faldon(n, arb); Fd.arma(); panuelo("#b9308c" if n < 4 else "#c8379a", CREMA if n < 4 else "#2b2d33"); bombona(n)
    TY, TZ = -0.226, 1.10   # tanque del cuerpo base (hueso pack), ya ensanchado: radio ~0,09
    if n == 1:   # Rayadora: liviana. Dos latas amarradas al tanque, plumones en la bandolera, trapo al cinto
        for sd, c in ((1, A), (-1, T_)): lata((sd * 0.126, TY + 0.012, 1.0), c, "pack")
        tor(0.158, 0.0055, (0, TY + 0.012, 1.012), "#1f2124", "pack", esc=(1, 0.66, 2.2), mat="nailon")
        Q = cruzada((0.135, 0, 1.275), (-0.132, 0, 0.998), 0.036, "#26282c", "nailon", True); marcadores(Q, [A, T_, AMA]); trapo(Fd)
    if n == 2:   # Brigadista: una hombrera, antebrazo, rodilleras, latas al cinto, bandolera con bolsillo
        P = lambda sd: dict(a="#33363d", b=DK, v=A if sd > 0 else T_, mat="espuma", matb="polimero", mv="plastico", em="gota"); t = R_.cabeza_arbol(); R_.conjunto(P, 2, "hombro codo brazo pierna bota", s=1.02); R_.diadema("#1b1c1f", ancho=0.034)
        for sd in LADOS_: R_.orejera(sd, 0.036, "#1b1c1f", A if sd > 0 else T_, t, sale=0.004)
        latas_cinto([-0.095, -0.03, 0.035], C5)
        Q = cruzada((0.135, 0, 1.275), (-0.132, 0, 0.998), 0.042, "#26282c", "nailon"); marcadores(Q, [A, T_, AMA, CREMA], t0=0.2, dt=0.075)
        p = Q[6]; box((p.x, p.y + 0.02, p.z), (0.075, 0.035, 0.09), "#2a2b2e", "chest", rot=(0, rad(-38), 0), bev=0.008, panel=True); trapo(Fd)
    if n == 3:   # Muralista: acero recuperado, rodillo y balde
        P = lambda sd: dict(a=STEEL if sd > 0 else A, b=A if sd > 0 else STEEL, v="#1b1c1f", mat="chapa" if sd > 0 else "pintura", matb="pintura" if sd > 0 else "chapa", mv="goma", em="gota"); t = R_.cabeza_arbol(); R_.conjunto(P, 3, "hombro codo brazo pierna bota", s=1.14)
        R_.peto(dict(P(1), v=A, mv="pintura", ec=T_), 3, tree=arb, dibujo=dict(rejilla=None, galon=[(-0.05, 0.02, -0.5, A), (-0.078, 0.008, -0.5, T_)])); R_.cinto(P(1), 3, tree=arb, lados=False)
        for s in (1, -1): a = (0, 180) if s > 0 else (-180, 0); R_.gorra(a[0], a[1], 6, 24, R_.dis(STEEL, "#6f757c", mv="chapa", borde=0.005, surco=0, tachas=True, pernos=False), t, mat="chapa", g=0.008, nu=16, nv=5)   # aro de acero remachado sobre el gorro
        R_.cresta(STEEL, t, 20, 160, 0.03, 0.014, mat="chapa", forma=lambda q: 1.0)
        for sd in LADOS_: R_.orejera(sd, 0.034, "#1b1c1f", A if sd > 0 else T_, t, sale=0.012)
        gorget(RUB); q = rad(-10); yp = TY - 0.107; px = -0.085; cy2(0.011, 0.74, (px, yp, 1.32), "#8a6a44", "pack", rot=(0, q, 0), bev=0, mat="madera")   # palo del rodillo: detrás del tanque, sujeto con dos abrazaderas
        for zz in (1.0, 1.24): box((px + math.tan(q) * (zz - 1.32), yp + 0.008, zz), (0.05, 0.034, 0.022), "#1f2124", "pack", bev=0.004, mat="nailon")
        tp = Vector((px + math.sin(q) * 0.37, yp, 1.32 + math.cos(q) * 0.37)); ra = rad(-108); u = Vector((math.sin(ra), 0, math.cos(ra))); c = tp + Vector((-0.085, 0, 0.045)); cy2(0.035, 0.2, tuple(c), A, "pack", rot=(0, ra, 0), bev=0.006, mat="lona", prio=1.1)
        for k in (-1, 1): cy2(0.026, 0.012, tuple(c + u * k * 0.106), "#2a2c30", "pack", rot=(0, ra, 0), bev=0.002)
        fin = c - u * 0.118; tube([tuple(tp), (tp.x + 0.004, yp, tp.z + 0.05), (fin.x + 0.012, yp, fin.z + 0.012), tuple(fin)], 0.0045, "#9aa0a6", "pack", metal=1, lados=5)
        y = -(Fd.radio(math.pi, 0.74) + 0.085); x = 0.0; L_ = [(x, y, 0.885), (x, y, 0.82), (x, y, 0.66)]; hs = cuelga("balde", "hips", L_, rig=0.08, am=0.93, tope=0.5); fj = r_fijo(hs[1])   # balde bajo el tanque
        cy2(0.054, 0.12, (x, y, 0.72), "#9aa0a6", "hips", bev=0.003, metal=.9, r2=0.065, regla=fj, prio=1.1); cy2(0.058, 0.008, (x, y, 0.7815), A, "hips", bev=0, mat="pintura", regla=fj); tor(0.065, 0.004, (x, y, 0.78), "#b9bcc0", "hips", metal=1, regla=fj)
        tube([(x - 0.064, y, 0.775), (x - 0.045, y, 0.84), (x, y, 0.868), (x + 0.045, y, 0.84), (x + 0.064, y, 0.775)], 0.003, "#b9bcc0", "hips", metal=1, regla=fj, lados=5); box((x, y + 0.03, 0.885), (0.02, 0.07, 0.012), "#9a9ea2", "hips", bev=0.003, mat="cromo")
        for a in (3.6, 4.4, 5.3): obox((x + math.cos(a) * 0.067, y + math.sin(a) * 0.067, 0.78), (x + math.cos(a) * 0.061, y + math.sin(a) * 0.061, 0.72 - 0.012 * a), 0.012, 0.004, A, "hips", bev=0.001, mat="pintura", regla=fj)
        latas_cinto([0.0, 0.065, 0.13], C5)
    if n == 4:   # peto de dos colores y corona de grafiti sobre el gorro
        t = R_.cabeza_arbol(); R_.peto(dict(a="#1b1c1f", b=T_, v=CREMA, mat="polimero", matb="pintura", mv="esmalte", em="corona", ec=AMA), 4, tree=arb, dibujo=dict(galon=[(-0.045, 0.022, 0.45, A), (-0.072, 0.010, 0.45, T_)], rejilla=None)); R_.cinto(dict(a=CREMA, b="#1b1c1f", v=A, mat="esmalte", matb="polimero", em="corona", ec=AMA), 4, tree=arb, lados=False); corona(t)
    if n == 4:   # Leyenda: abrigo claro de colas largas con el ruedo teñido, tres tanques, bandolera de latas
        for sd in LADOS_:
            c = A if sd > 0 else T_; P = dict(a=c, b="#1b1c1f", v=CREMA, mat="pintura", matb="polimero", mv="esmalte", em="gota"); R_.conjunto(P, 4, "hombro codo brazo pierna bota", (sd,), s=1.2); R_.orejera(sd, 0.036, CREMA, c, t, mat="esmalte", luz=True, sale=0.012)
            x = sd * 0.172; y = TY + 0.03; cy2(0.046, 0.40, (x, y, 1.10), c, "pack", bev=0.02, mat="pintura", prio=1.1); cy2(0.017, 0.04, (x, y, 1.318), "#b9bcc0", "pack", metal=1); cy2(0.024, 0.012, (x, y, 1.345), "#3a3d42", "pack", metal=1)
            for dz in (-0.12, 0.1): tor(0.048, 0.0045, (x, y, 1.10 + dz), "#2a2c30", "pack", mat="goma")
            tube([(x, y, 1.34), (x * 0.75, y - 0.02, 1.375), (sd * 0.05, TY, 1.36), (sd * 0.02, TY, 1.33)], 0.0065, "#b08d57", "pack", metal=1, lados=6)   # colector al tanque grande
            for zz in (0.99, 1.2): box((sd * 0.118, y + 0.02, zz), (0.07, 0.03, 0.026), "#1f2124", "pack", bev=0.004, mat="nailon")
        x, y, r = eje("elR", 0.88, 0.02)
        hose([(0.172, TY + 0.03, 1.35), (0.25, -0.2, 1.40), (0.35, -0.11, 1.2), (x + 0.09, -0.02, 0.98), (x + r + 0.012, 0.0, 0.87)], 0.008, RUB, "pack", fin="elR", tope=3.0); box((x + r + 0.012, 0, 0.86), (0.022, 0.03, 0.03), "#b9bcc0", "elR", bev=0.004, mat="cromo")
        Q = cruzada((-0.14, 0, 1.25), (0.135, 0, 0.978), 0.06, "#3a2a1c")
        for i, c in enumerate(C5):
            t = (i + 0.9) / 5.9 * 8; k = min(7, int(t)); p = Q[k].lerp(Q[k + 1], t - k); d = (Q[k + 1] - Q[k]).normalized(); a = math.atan2(d.x, d.z) + R90
            lata((p.x, p.y + 0.024, p.z), c, "chest", r=0.02, h=0.07, rot=(0, a, 0)); cy2(0.0235, 0.012, (p.x, p.y + 0.024, p.z), "#2a211b", "chest", rot=(0, a, 0), bev=0, mat="cuero")
        latas_cinto([-0.10, -0.035, 0.03, 0.095], C5, r=0.025)


LADOS_ = (1, -1)


def corona(t):
    """corona de plantilla (la firma de los grafiteros): seis puntas abiertas, amarilla, con chorreo de pintura"""
    def pin(L_, p, m):
        u, v = L_[0], L_[1]; k = nz(Vector((p.x * 90, p.y * 90, 2.0))); return hexc("#d23aa0") if v < 0.16 + 0.25 * max(0, k) else hexc("#efe2b0") if v > 0.9 else hexc(AMA)
    pin.dibujo = True
    for s in (1, -1):
        a = (0, 180) if s > 0 else (-180, 0); R_.gorra(a[0], a[1], 20, lambda u: 34 + 30 * (1 - abs(((u * 3) % 1.0) * 2 - 1)) ** 1.0, pin, t, mat="esmalte", g=0.010, sep=0.010, nu=26, nv=6, prio=1.5, suave=6, bulto=lambda u, v: 0.012 * v)


# ------------------------------------------------------------------ color del cuerpo
def pinta(G, nivel, ruta):
    """imagen de color del cuerpo: el abrigo se elige por pieza (torso y mangas), no por tono"""
    np_ = np; tex = C.imagen(G, 0); R = tex.shape[0]; A_, ok = C.raster(G, R); P, vc = A_[..., :3], A_[..., 3:]; X, Y, Z = P[..., 0], P[..., 1], P[..., 2]
    Pv, T = G["P"], G["T"]; r = np_.arange(len(Pv)); key = {}; ig = np_.array([key.setdefault(tuple(np_.round(p, 4)), i) for i, p in enumerate(Pv)])
    def Rz(i):
        while r[i] != i: r[i] = r[r[i]]; i = r[i]
        return i
    for a, b, c in ig[T]: x, y, z = Rz(a), Rz(b), Rz(c); r[y] = x; r[Rz(z)] = Rz(x)
    raiz = np_.array([Rz(i) for i in ig]); H = np_.array(G["huesos"]); dom = H[G["J"][np_.arange(len(Pv)), G["W"].argmax(1)]]; fl = np_.zeros(len(Pv), np_.float32)
    for k in set(raiz):
        m = raiz == k; n = m.sum(); lo, hi = Pv[m].min(0), Pv[m].max(0)
        torso = n > 2000 and hi[2] > 1.2 and lo[2] < 0.6; manga = 400 < n < 900 and hi[2] > 1.15 and lo[2] < 0.8 and abs(lo[0] + hi[0]) > 0.3
        if torso or manga: fl[m] = 1
    A2, _ = C.raster(dict(G, col=np_.repeat(fl[:, None], 3, 1)), R); ab = (A2[..., 3] > 0.5) & ok
    lin = tex ** 2.2; bw = lin @ np_.array([0.2126, 0.7152, 0.0722], np_.float32); out = lin * vc
    for z, col, d in C.recetas("grafitera", min(nivel, 3), *C._hsv(np_.clip(tex, 0, 1)), X, Y, Z):   # lo que no es abrigo: igual que antes
        z = z & ok & ~ab
        if z.sum() > 60: out[z] = (C.hx(col) * ((1 - d) + d * bw[z] * 0.3 / max(bw[z].mean(), 0.01))[:, None])
    if nivel == 4: z = ok & ~ab & (Z > 0.16) & (Z < 0.78) & (np_.abs(X) < 0.2) & (bw < 0.4); out[z] = C.hx("#25272b") * (0.6 + bw[z] * 2)[:, None]
    med = C._caja(bw * ab, 10) / np_.maximum(C._caja(ab.astype(np_.float32), 10), 1e-3); det = np_.clip(bw / np_.maximum(med, 1e-3), 0.86, 1.12)   # costuras y arrugas del dibujo original, sin sus manchas
    rng = np_.random.default_rng(5); ru = np_.zeros_like(Z)
    for n, a in ((9, 0.6), (31, 0.4)): g = rng.random((n, n)).astype(np_.float32); ru += a * g[(X * n * 2.1 + Z * n * 0.7).astype(int) % n, (Z * n * 1.9 + Y * n * 1.3).astype(int) % n]
    K = C.hx(ABRIGO[nivel]); c = K * (det * (0.93 + 0.14 * C._caja(ru, 6)))[..., None]; out[ab] = c[ab]   # (el color por vértice traía las manchas grandes: no se usa en el abrigo)
    cols = ["#d23aa0", "#d23aa0", T_, CREMA, AMA] if nivel < 4 else ["#d23aa0", T_, AMA, "#2b2d33", T_]; rng = np_.random.default_rng(4 + nivel)
    fr = [t for t in T if fl[t].all() and Pv[t, 2].mean() > 0.84]; w8 = np_.array([1.0 + 2.0 * (Pv[t, 2].mean() < 1.05) + 1.5 * (abs(Pv[t, 0].mean()) > 0.2) for t in fr]); w8 /= w8.sum()
    for k, i in enumerate(rng.choice(len(fr), 110, replace=False, p=w8)):
        c = Pv[fr[i]].mean(0); rr = rng.uniform(0.002, 0.0065); largo = 3.0 if rng.random() < 0.2 else 1.0; lo = np_.array([c[0] - 0.03, c[2] - 0.05]); sel = ab & (np_.abs(X - c[0]) < 0.03) & (np_.abs(Z - c[2]) < 0.05) & (np_.abs(Y - c[1]) < 0.03)
        if not sel.any() or (0.12 < abs(c[0]) < 0.25 and 1.03 < c[2] < 1.20): continue   # en la axila la gota se ve como un hoyo
        dz = Z[sel] - c[2]; d2 = (X[sel] - c[0]) ** 2 + (Y[sel] - c[1]) ** 2 + np_.where(dz < 0, dz / largo, dz) ** 2; w = C._ss(rr * 1.1, rr * 0.9, np_.sqrt(d2)) * 0.95
        out[sel] += (C.hx(cols[k % len(cols)]) * 0.9 - out[sel]) * w[:, None]
    w = np_.clip(1 - Z / 0.30, 0, 1) * 0.2 * ok; out += (C.hx("#8f8d5a") - out) * w[..., None]
    q = ok.copy(); out[~ok] = 0
    for _ in range(8):
        s = np_.zeros_like(out); n = np_.zeros((R, R), np_.float32)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): mk = np_.roll(q, (dy, dx), (0, 1)); n += mk; s += np_.roll(out, (dy, dx), (0, 1)) * mk[..., None]
        nv = ~q & (n > 0); out[nv] = s[nv] / n[nv][:, None]; q |= nv
    C.guarda(np_.clip(out, 0, 1) ** (1 / 2.2), ruta); print("==", ruta)
