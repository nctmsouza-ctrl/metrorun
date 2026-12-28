# Metrorunners · tools/blender/trajes/cantante_v2.py — retoque de los 4 trajes de la Cantante (Telonera, Vocalista, Gira, Estelar).
# Reemplaza a cantante() y a la caja de mas("cantante") de niveles.py. Uso: python3 hacer_cantante.py piezas|color|lamina (ver ese archivo).
# Qué cambia: el amplificador de espalda del cuerpo base se borra (extras.borra) y cada nivel trae el suyo, bien apoyado en la espalda;
# telas con caída modelada, pespunte y ribete pintados; todo lo que flota usa cadenas con los nombres de viento (panuelo, cinta, abrigo, capa).
# Élite rehecho desde cero: alas de parlantes en línea, capa partida a los lados del equipo (ya no pasa por encima de la caja), coraza y cuello alto.
from niveles import *
from piezas import _pano, _lim
import niveles as NV
import realce as R
from mathutils.bvhtree import BVHTree
import numpy as np
from formas import _hombros, arb, r_ropa, tirantes_bolso
MG, MG2, K, HUESO, GR = "#c63f9e", "#7d2a66", "#1b1c1f", "#e6e1d6", "#3a3d42"
BORRA = {"cajas": [[[-0.24, -0.33, 0.84], [0.24, -0.128, 1.36]]] + [[[a, -0.125, 1.06], [b, 0.112, 1.33]] for a, b in ((-0.115, -0.066), (0.066, 0.115))], "salva": []}   # cajas (x, fondo, alto) del parlante del cuerpo base y de sus dos tirantes, que hacían un arco en el aire
TAPAS = [[[a, -0.05, 1.415], [b, 0.04, 1.503]] for a, b in ((-0.147, -0.122), (0.122, 0.147))]   # las tapas de los audífonos del cuerpo base: desde el nivel 2 el traje pone las suyas en la misma almohadilla
def borra(n): return BORRA if n < 2 else dict(BORRA, cajas=BORRA["cajas"] + TAPAS)
COPA = dict(y=-0.004, z=1.459, en=0.128)   # el centro de esa almohadilla
RX = lambda a=90: (math.radians(a), 0, 0)


def atras(x, z, w=0.04, h=0.04): return -frente(x, z, w, h, d=(0, -1, 0))   # y de la espalda en ese punto


def fuera(sd, zs, ys=(-0.04, 0.0, 0.04)):
    """hasta dónde llega el cuerpo hacia el costado (sin contar brazos ni manos, que cuelgan por ahí): cuenta lo que lleva colgado en la cadera"""
    if getattr(e, "_sb", None) is not e.P:
        br = np.array([h[:2] in ("sh", "el", "wr") for h in e.dom]); T = e.T[~br[e.T].any(1)]; e.sinbrazos = BVHTree.FromPolygons([tuple(p) for p in e.P], [tuple(int(i) for i in t) for t in T], all_triangles=True); e._sb = e.P
    o = [h[0].x * sd for z in (zs if isinstance(zs, (list, tuple)) else (zs,)) for y in ys for h in [e.sinbrazos.ray_cast(Vector((sd * 0.5, y, z)), Vector((-sd, 0, 0)), 0.5)] if h[0] is not None]
    return max(o) if o else 0.16


# ------------------------------------------------------------------ tela con viento
def tela(nombre, bn, pt, us, largo, nu=6, N=4, col=MG, forro=None, mat="lona", grosor=0.006, pinta=None, prio=0.62, d=(0, 1, 0)):
    """paño de dos caras. pt(u, v): u -1..1 de borde a borde, v 0..1 de arriba abajo. us: en qué u va cada cadena (nombre+a, b, c...).
    Filas cada ≤4 cm; la fila de arriba pesa 100 % en bn. pinta(u, v, p, afuera) -> color; si no, color liso con ribete y pespunte."""
    nv = max(4, int(math.ceil(largo / 0.038))); ad = d if callable(d) else (lambda p, _d=Vector(d): _d); G = [[pt(i / nu * 2 - 1, j / nv) for i in range(nu + 1)] for j in range(nv + 1)]
    f = _pano2(lambda i, j: G[j][i], nu, nv, lambda p: ad(p) * grosor); v0 = 1.0 / nv * 0.5
    cad = [cuelga(nombre + ("abcdef"[c] if len(us) > 1 else ""), bn, [pt(u, v0 + (1 - v0) * i / N) for i in range(N + 1)]) for c, u in enumerate(us)]
    vs = [tuple(p) for fila in G for p in fila]; ts = []; W = nu + 1
    for j in range(nv):
        for i in range(nu): a = j * W + i; ts += [(a, a + 1, a + W + 1), (a, a + W + 1, a + W)]
    arb = BVHTree.FromPolygons(vs, ts, all_triangles=True); UV = [(i / nu * 2 - 1, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
    def uv(p):
        q, _n, k, _d = arb.find_nearest(p)
        if q is None: return 0.0, 0.0
        t = ts[k]; A, B, Cc = (Vector(vs[i]) for i in t); v0_, v1_, v2_ = B - A, Cc - A, q - A; d00, d01, d11, d20, d21 = v0_.dot(v0_), v0_.dot(v1_), v1_.dot(v1_), v2_.dot(v0_), v2_.dot(v1_); den = d00 * d11 - d01 * d01 or 1e-12
        b = (d11 * d20 - d01 * d21) / den; c = (d00 * d21 - d01 * d20) / den; a = 1 - b - c; return tuple(a * UV[t[0]][k2] + b * UV[t[1]][k2] + c * UV[t[2]][k2] for k2 in (0, 1))
    def regla(p):
        u, v = uv(p)
        if v <= 0.5 / nv: return {bn: 1.0}
        s = max(0.0, (v - v0) / (1 - v0) * N - 0.5); i = min(N - 1, int(s)); q = ss(0, 1, s - i) if i < N - 1 else 0; o = {}
        if len(us) == 1: pares = [(cad[0], 1.0)]
        else:
            k = max(0, min(len(us) - 2, sum(1 for x in us[1:-1] if u > x))); t = max(0.0, min(1.0, (u - us[k]) / (us[k + 1] - us[k]))); pares = [(cad[k], 1 - t), (cad[k + 1], t)]
        for c, w in pares:
            o[c[i]] = o.get(c[i], 0) + w * (1 - q)
            if q > 0: o[c[i + 1]] = o.get(c[i + 1], 0) + w * q
        k = ss(1.6 / nv, 0.6 / nv, v); o = {h: w * (1 - k) for h, w in o.items()}; o[bn] = o.get(bn, 0) + k; return _lim(o)
    c1 = hexc(col); fo = hexc(forro or mezcla(col, "#141216", 0.6))
    def color(p, n):
        u, v = uv(p); afuera = n.dot(ad(p)) < 0
        if pinta:
            r = pinta(u, v, p, afuera)
            if r is not None: return r
        if not afuera: return fo
        return mezcla(c1, "#141216", 0.28 * ss(0.3, 0.0, 1 - v) + 0.22 * ss(0.1, 0.5, nz(p * 6 + Vector((3, 1, 9)))))
    return pieza(f, color, bn, mat, liso=True, prio=prio, regla=regla), uv


def _pano2(pt, nu, nv, dfun):
    """como _pano, pero el grosor va hacia donde diga dfun(p) en cada punto"""
    f = F(); bm = f.bm; G = [[[bm.verts.new(pt(i, j) + dfun(pt(i, j)) * k) for i in range(nu + 1)] for j in range(nv + 1)] for k in (0, 1)]
    for k in (0, 1):
        for j in range(nv):
            for i in range(nu): q = (G[k][j][i], G[k][j][i + 1], G[k][j + 1][i + 1], G[k][j + 1][i]); bm.faces.new(q if k else q[::-1])
    for a, b in [(G[0][j], G[1][j]) for j in (0, nv)] + [([G[0][j][i] for j in range(nv + 1)], [G[1][j][i] for j in range(nv + 1)]) for i in (0, nu)]:
        for i in range(len(a) - 1): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    return f




def ribete(u, v, ancho_u, ancho_v, col, base=None, hilo="#efe7d6"):
    """ribete en los cantos y el ruedo + pespunte; devuelve color o None"""
    du, dv = 1 - abs(u), 1 - v
    if du < ancho_u or dv < ancho_v: return hexc(col)
    if (ancho_u * 1.25 < du < ancho_u * 1.5 or ancho_v * 1.25 < dv < ancho_v * 1.5) and math.sin(v * 420 + u * 260) > -0.15: return hexc(hilo)
    return None


# ------------------------------------------------------------------ parlantes y equipo de espalda
def woofer(c, r, bn="pack", tapa=MG, aro="#2c2f33", luz=False, m=1.0):
    """parlante mirando hacia atrás: canasto, suspensión de goma, cono hundido y tapa de color"""
    x, y, z = c; R = RX(90)
    E = Euler(R); n = 16 if r > 0.06 else 12
    pieza(F().toro((x, y - 0.002, z), r, r * 0.085, E, n=n, m=5), aro, bn, "polimero", liso=True); pieza(F().toro((x, y + 0.003, z), r * 0.8, r * 0.13, E, n=n, m=5), "#17171a", bn, "goma", liso=True)
    pieza(F().torno([(r * 0.26, -r * 0.2), (r * 0.5, -r * 0.14), (r * 0.74, 0.0)], c=(x, y + 0.002, z), n=n, rot=Euler(RX(90))), "#34373c", bn, "polimero", liso=True, prio=0.8)
    sph((x, y + r * 0.17, z), (r * 0.3, r * 0.16, r * 0.3), tapa, bn, seg=8, mat="espuma", prio=0.9)
    if luz: pieza(F().toro((x, y - 0.006, z), r * 1.13, 0.0042, E, n=20, m=4), "#ffffff", bn, "luz", liso=True, prio=0.5)
    if r > 0.06:
        for a in (0.6, 2.2, 3.75, 5.3): rv([(x + math.cos(a) * r * 1.0, y - 0.003, z + math.sin(a) * r * 1.0)], bn, 0.0042, d=(0, -1, 0))


def esquinas(c, tam, bn="pack", r=0.017, col="#b9bcc0", bola=False):
    for sx in (-1, 1):
        for sy in (-1,):   # solo las de atrás: las de adelante quedan contra la espalda
            for sz in (-1, 1):
                p = (c[0] + sx * tam[0] / 2, c[1] + sy * tam[1] / 2, c[2] + sz * tam[2] / 2)
                if bola: sph(tuple(p[i] - (sx, sy, sz)[i] * r * 0.45 for i in range(3)), (r, r, r), col, bn, mat="cromo", seg=8)
                else: box(tuple(p[i] - (sx, sy, sz)[i] * r * 0.72 for i in range(3)), (r * 2, r * 2, r * 2), col, bn, bev=r * 0.45, mat="cromo", prio=0.7)


def asa(c, ancho, bn="pack", alto=0.03):
    x, y, z = c; tube([(x - ancho / 2, y, z), (x - ancho * 0.36, y, z + alto), (x + ancho * 0.36, y, z + alto), (x + ancho / 2, y, z)], 0.0085, "#2b1e15", bn, mat="cuero", n=3)
    for s in (-1, 1): cy2(0.013, 0.01, (x + s * ancho / 2, y, z + 0.002), "#b9bcc0", bn, bev=0.002, metal=1)


def perillas(c, n, paso, bn="pack", eje_=(0, 0, 1)):
    x, y, z = c
    for i in range(n):
        q = (x + (i - (n - 1) / 2) * paso, y, z); cy2(0.0095, 0.012, q, "#d8d4c6" if i % 2 else MG, bn, bev=0.002, mat="plastico", rot=(0, 0, 0) if eje_[2] else RX(90))


def arnes(yb, z0, z1, bn="pack", ancho=0.26):
    """lo que une el equipo con la espalda: dos tubos, respaldo acolchado y apoyo lumbar"""
    for s in (-1, 1): tube([(s * ancho / 2, yb - 0.022, z0), (s * ancho / 2, yb - 0.016, (z0 + z1) / 2), (s * ancho / 2, yb - 0.022, z1)], 0.009, "#9aa0a6", bn, metal=1, n=2)
    box((0, yb + 0.008, (z0 + z1) / 2 + 0.005), (ancho * 0.9, 0.062, (z1 - z0) * 0.84), "#232428", bn, bev=0.02, mat="espuma", prio=0.6)   # se hunde un poco en la espalda: así no queda aire entre los dos
    box((0, yb - 0.014, z0 + 0.02), (ancho * 1.02, 0.026, 0.05), "#232428", bn, bev=0.012, mat="espuma", prio=0.6)


def carga(n):
    """los tirantes del equipo: en el 1 bajan a una cincha; en los demás terminan en el arnés cruzado o en el borde del peto"""
    K = dict(x=0.09, gira=-0.3, alisa=2, sep=0.0045, tree=_hombros(mas=("neck",)), ancho=0.034, gb=132, ancla=(0.1, min(atras(0, 1.2, 0.2, 0.2), atras(0, 1.0, 0.2, 0.1)) - 0.028, 1.262))
    if n == 1: tirantes_bolso("#26282c", gf=-36, cinta=1.045, remate="#1b1c1f", talle=(arb("chest", ("pack",)), r_ropa(("pack",))), **K)
    else: tirantes_bolso("#1c130d", "cuero", gf=62 if n == 2 else 40, hebilla=None, **K)


def combo(n):
    """amplificador combo a la espalda (niveles 1 y 2): caja de tolex con ribete, un parlante grande y dos chicos, esquineros, asa y perillas"""
    yb = min(atras(0, 1.2, 0.2, 0.2), atras(0, 1.0, 0.2, 0.1)); w, dp, h = 0.31, 0.125, 0.37; c = (0, yb - 0.03 - dp / 2, 1.135); yf = c[1] - dp / 2
    def tolex(p, nn):
        if p.y < yf + 0.004 and abs(p.x) < w / 2 - 0.02 and abs(p.z - c[2]) < h / 2 - 0.02:   # frente: tela de parlante
            return (*mezcla("#2a2c30", "#4a4d52", 0.5 + 0.5 * math.sin(p.x * 1500) * math.sin(p.z * 1500)), "lona")
        b = min(w / 2 - abs(p.x), h / 2 - abs(p.z - c[2]))
        if p.y < yf + 0.012 and 0.012 < b < 0.02: return (*hexc(MG), "plastico")   # ribete del frente
        return hexc("#1d1e21")
    box(c, (w, dp, h), tolex, "pack", bev=0.022, mat="polimero", prio=1.3); esquinas(c, (w, dp, h))
    woofer((0, yf - 0.004, c[2] - 0.06), 0.092); woofer((-0.075, yf - 0.004, c[2] + 0.115), 0.038, tapa="#d8d4c6"); woofer((0.075, yf - 0.004, c[2] + 0.115), 0.038, tapa="#d8d4c6")
    for zz in (-0.1, -0.02): tube([(-0.105, yf - 0.02, c[2] + zz), (0, yf - 0.03, c[2] + zz - 0.004), (0.105, yf - 0.02, c[2] + zz)], 0.0045, "#b9bcc0", "pack", metal=1, n=3)   # barras que protegen el cono
    top = c[2] + h / 2; box((0, c[1] + 0.012, top + 0.006), (w * 0.8, dp * 0.42, 0.014), "#b9bcc0", "pack", bev=0.003, mat="cromo"); perillas((0, c[1] + 0.012, top + 0.018), 5, 0.044); asa((0, c[1] - 0.03, top), 0.13)
    arnes(yb, 0.975, 1.3)
    x = w / 2 + 0.004; P = [(x, c[1], 1.0), (x + 0.03, c[1] + 0.03, 0.9), (x - 0.02, -0.05, 0.84)]   # cable enchufado que baja al cinturón
    cy2(0.011, 0.03, (x + 0.006, c[1], 1.0), "#b9bcc0", "pack", rot=(0, R90, 0), bev=0.003, metal=1); hose(P, 0.0055, "#17171a", "pack", fin="hips", nombre="cable", n=3)
    if n == 2:   # cabezal arriba, con antena y banderín
        hz = top + 0.062; box((0, c[1], hz), (w * 0.86, dp * 0.9, 0.085), tolex, "pack", bev=0.016, mat="polimero", prio=1.2)
        box((0, yf + 0.004, hz), (w * 0.72, 0.01, 0.045), "#b9bcc0", "pack", bev=0.003, mat="cromo")
        for i in range(6): cy2(0.008, 0.012, ((i - 2.5) * 0.036, yf - 0.004, hz), "#d8d4c6" if i % 2 else MG, "pack", bev=0.002, mat="plastico", rot=RX(90))
        esquinas((0, c[1], hz), (w * 0.86, dp * 0.9, 0.085), r=0.012)
        ax, ay = -w * 0.36, c[1] + 0.02; tube([(ax, ay, hz + 0.04), (ax - 0.01, ay, hz + 0.2), (ax - 0.03, ay - 0.01, hz + 0.36)], 0.004, "#9aa0a6", "pack", metal=1, n=3); cy2(0.009, 0.03, (ax, ay, hz + 0.05), "#2a2c30", "pack", bev=0.002)
        banderin((ax - 0.028, ay - 0.01, hz + 0.345), "pack")
    return yb, c


def banderin(p, bn, largo=0.26, nombre="cinta"):
    x, y, z = p
    def pt(u, v): return Vector((x - 0.004 - v * largo * 0.97 - 0.01 * math.sin(v * 7), y - 0.02 * v + 0.012 * math.sin(v * 9 + u), z - (0.5 + 0.5 * u) * 0.055 * (1 - 0.75 * v) - 0.07 * v * v + 0.004))
    tela(nombre, bn, pt, [0.0], largo, nu=2, N=3, col=MG, pinta=lambda u, v, q, af: hexc(HUESO) if 0.12 < v < 0.2 or 0.28 < v < 0.32 else None, d=(0, 1, 0), grosor=0.004)


# ------------------------------------------------------------------ cosas de todos los niveles
def auricular():
    """micrófono de cintillo: sale del audífono izquierdo; las manos quedan libres para el arma"""
    tube([(-0.137, 0.01, 1.435), (-0.135, 0.075, 1.4), (-0.1, 0.135, 1.383), (-0.06, 0.158, 1.384)], 0.0042, "#1b1c1f", "head", mat="polimero", n=4, lados=6)
    sph((-0.052, 0.161, 1.384), (0.015, 0.013, 0.013), "#26282c", "head", seg=10, mat="espuma"); cy2(0.012, 0.016, (-0.141, 0.006, 1.437), MG, "head", rot=(0, R90, 0), bev=0.003, mat="plastico")


def cinturon(hebilla="disco", z=0.852, col="#1c130d"):
    cinta("hips", z, col=col, ancho=0.045, cx=0.0, rmax=0.3, grosor=0.006); y = frente(0, z, 0.04, 0.04) + 0.012
    for a in (-2.4, -1.2, 1.2, 2.4):   # ojetillos y remaches
        d = Vector((math.sin(a), math.cos(a), 0)); h = e.arbol.ray_cast(Vector((0, 0, z)) + d * 0.3, -d, 0.3)
        if h[0] is not None: rv([tuple(h[0] + d * 0.009)], "hips", 0.006, d=tuple(d))
    if hebilla == "disco":   # hebilla de disco: vinilo con etiqueta de color
        cy2(0.043, 0.012, (0, y + 0.002, z), "#141416", "hips", rot=RX(90), bev=0.003, mat="plastico", prio=1.2); cy2(0.017, 0.014, (0, y + 0.004, z), MG, "hips", rot=RX(90), bev=0.002, mat="pintura"); cy2(0.004, 0.02, (0, y + 0.006, z), "#b9bcc0", "hips", rot=RX(90), metal=1)
        for r in (0.026, 0.034): tor(r, 0.0012, (0, y + 0.0085, z), "#3a3d42", "hips", rot=RX(90), mat="plastico")
    else: box((0, y + 0.002, z), (0.07, 0.012, 0.055), "#b9bcc0", "hips", bev=0.004, mat="cromo", panel=True)
    return y


def panuelo(sd=-1, largo=0.3, col=MG, nombre="panuelo"):
    """pañuelo de color amarrado al cinturón: cuelga por fuera del muslo y flota con el viento"""
    z = 0.84; y0 = -0.085; yy = (y0 - 0.04, y0, y0 + 0.04); x0 = sd * (fuera(sd, (0.84, 0.82, 0.8), yy) + 0.02); xs = fuera(sd, (0.8, 0.75, 0.7, 0.65, 0.6, 0.55), (y0 - 0.07, y0 - 0.04, y0, y0 + 0.04)) + 0.024
    def pt(u, v):
        zz = z - v * largo * (1 - 0.22 * abs(u)) - 0.02 * (u + 1) * v; out = abs(x0) + (xs - abs(x0)) * ss(0, 0.35, v) + 0.03 * v + 0.006 * math.sin(u * 5 + v * 8) * v
        return Vector((sd * out, y0 + u * (0.02 + 0.04 * ss(0, 0.5, v)) - 0.02 * v, zz))
    def pinta(u, v, p, af):
        r = ribete(u, v, 0.1, 0.03, HUESO)
        if r: return r
        if af and abs((v * 9 + u * 1.4) % 1 - 0.5) < 0.08 and 0.15 < v < 0.9: return hexc(MG2)   # franjas
        return None
    tela(nombre, "hips", pt, [-0.6, 0.6], largo, nu=4, N=3, col=col, pinta=pinta, d=(sd, 0, 0), grosor=0.005)
    sph((x0 + sd * 0.004, y0, z + 0.002), (0.02, 0.028, 0.022), col, "hips", mat="lona", seg=10)   # nudo


def emisor(sd=1):
    """emisor inalámbrico en la cadera, con su antena corta"""
    x = sd * (fuera(sd, (0.84, 0.8, 0.76), (-0.06, -0.035, -0.01)) + 0.016); box((x, -0.035, 0.8), (0.03, 0.062, 0.088), "#232428", "hips", bev=0.008, mat="polimero"); box((x + sd * 0.016, -0.035, 0.812), (0.004, 0.036, 0.03), "#9fb6a4", "hips", bev=0.001, mat="plastico")
    cy2(0.004, 0.06, (x, -0.052, 0.87), "#17171a", "hips", bev=0.001, mat="goma"); lbind((x + sd * 0.016, -0.018, 0.775), "hips", 0.004, d=(sd, 0, 0))


def brazal(sd, z=1.046, col=MG):
    """una sola cinta con sus dos ribetes montados en el borde. Más arriba la manga se dobla con el hombro y la cinta, que es rígida, se despegaba"""
    bn = "sh" + lado(sd); cinta(bn, z, col=col, ancho=0.05, mat="tela", grosor=0.004)
    for d in (0.0225, -0.0225): cinta(bn, z + d, col=HUESO, ancho=0.007, mat="tela", grosor=0.0052)


def munequera(sd, tachas=True, z=0.782, ancho=0.05):
    """muñequera de cuero con tachas bajas; termina 4 cm antes de la muñeca (no estorba el agarre). Con brazal (nivel 2) va angosta y más abajo: debajo de él se cruzaban"""
    bn = "el" + lado(sd); x, y, r = eje(bn, z, 0.02); cinta(bn, z, col="#1c130d", ancho=ancho, mat="cuero", grosor=0.004, hebilla=sd * -1.6)
    if tachas:
        for a in range(0, 360, 45):
            d = Vector((math.sin(math.radians(a)), math.cos(math.radians(a)), 0)); h = _arb(bn).ray_cast(Vector((x, y, z)) + d * 0.16, -d, 0.16)
            if h[0] is not None and abs(a - (270 if sd > 0 else 90)) > 30: rv([tuple(h[0] + d * 0.0075)], bn, 0.006, d=tuple(d))


def antebrazo(sd, col, trim, luz=False):
    """protección de antebrazo: media caña por fuera, radio ≤ 6,5 cm, reborde solo hacia el codo y nada cerca de la muñeca"""
    bn = "el" + lado(sd); x, y, r = eje(bn, 0.9, 0.02); x2, y2, r2 = eje(bn, 0.79, 0.02); ra = min(0.065, r + 0.006); rb = min(0.062, r2 + 0.006); x, y = (x + x2) / 2, (y + y2) / 2
    cy2(rb, 0.135, (x, y, 0.8475), col, bn, r2=ra, bev=0.004, prio=1.15); cy2(min(0.065, ra + 0.003), 0.016, (x, y, 0.912), trim, bn, bev=0.003)
    for zz in (0.878, 0.822): rr = rb + (ra - rb) * (zz - 0.78) / 0.135; cy2(min(0.065, rr + 0.0022), 0.012, (x, y, zz), "#26211d", bn, bev=0.001, mat="cuero")
    if luz: lightbar((x + sd * (rb + 0.002), y, 0.81), (x + sd * (ra + 0.001), y, 0.885), bn, 0.0035)
    return x, y, ra


def _arb(bn):
    from taller import _miembro
    return _miembro(bn)


def base_comun(n):
    auricular()
    if n in (1, 3): panuelo(-1, 0.3 if n < 3 else 0.24)   # (el 2 lleva banderín; el 4, capa)


# ------------------------------------------------------------------ nivel 1 · Telonera (traje inicial)
def telonera():
    carga(1); combo(1); cinturon("disco"); emisor(1); brazal(-1); munequera(1); munequera(-1, tachas=False); rodillera(-1, DK, MG); thigh(1, DK)
    pouch(0.105, 0.79, "#2a211b", size=(0.07, 0.04, 0.085))


# ------------------------------------------------------------------ piezas nuevas
def caja_p(loc, size, bn, pinta, rot=(0, 0, 0), bev=0.012, mat=None, prio=1.0, **k):
    """caja cuyo color se pinta en sus propias coordenadas: pinta(q) con q medido desde el centro de la caja"""
    Mi = Euler(rot).to_matrix().inverted(); c = Vector(loc); return box(loc, size, lambda p, n: pinta(Mi @ (p - c)), bn, rot=rot, bev=bev, mat=mat or ("esmalte" if e.nivel == 4 else "pintura"), prio=prio, **k)


L.MATS["perfil"] = (0.38, 0.35)   # perfil de aluminio de las cajas de gira: claro aunque el entorno sea oscuro


def gira(size, col=K, canto=0.013):
    """pintura de caja de gira: tablero negro con perfil de aluminio en todas las aristas"""
    def f(q):
        cerca = sum(1 for i in range(3) if size[i] / 2 - abs(q[i]) < canto)
        if cerca >= 2: return (*hexc("#c6cacf"), "perfil")
        return hexc(col)
    return f


def hombrera(sd, col, trim, lames=2, s=1.0, luz=False, mat=None):
    """hombrera de láminas: cada una es un casco bajo con labio de color; la de abajo sale por debajo de la de arriba"""
    bn = "sh" + lado(sd); x = sd * (e.SX + 0.012)
    for i in reversed(range(lames)):
        R = (0.107 - 0.004 * i) * s; H = (0.058 - 0.004 * i) * s; c = Vector((x + sd * (0.006 + 0.03 * i) * s, 0, 1.216 - 0.05 * i * s)); rot = Euler((0, sd * math.radians(16 + 17 * i), 0)); Mi = rot.to_matrix().inverted()
        perf = [(0, 0.0), (R - 0.014, 0.0), (R, 0.004), (R + 0.002, 0.012), (R - 0.002, 0.018)] + [(R * 0.985 * math.cos(a), 0.018 + H * math.sin(a)) for a in (math.radians(g) for g in (18, 42, 66, 90))]
        def pinta(p, n, c=c, Mi=Mi, R=R):
            q = Mi @ (p - c)
            if q.z < 0.0195: return hexc(trim)
            if abs(q.y) < 0.006 * s and q.z > 0.03: return hexc(trim)   # nervio de adelante hacia atrás
            return hexc(col)
        pieza(F().torno(perf, c=c, n=14, esc=(1, 1.1), rot=rot), pinta, bn, mat or ("esmalte" if e.nivel == 4 else "espuma"), liso=True, prio=1.15 - 0.1 * i)
    for d in (1, -1): rv([(x + sd * 0.004, d * 0.112 * s, 1.238)], bn, 0.0065, d=(0, d, 0.25))
    if luz: lightbar((x + sd * 0.085 * s, -0.05, 1.19), (x + sd * 0.085 * s, 0.05, 1.19), bn, 0.0045)
    cinta(bn, 1.1, ancho=0.024, hebilla=0.35 * sd, mat="nailon")


def casco(c, R, H, rot, bn, col, trim, esc=(1, 1), n=14, prio=1.1, mat=None):
    """placa abombada con labio de color (rodilleras, caderas): la misma forma de las hombreras, mirando hacia donde diga rot"""
    c = Vector(c); rot = Euler(rot); Mi = rot.to_matrix().inverted()
    perf = [(0, 0.0), (R - 0.012, 0.0), (R, 0.004), (R + 0.002, 0.011), (R - 0.002, 0.016)] + [(R * 0.985 * math.cos(a), 0.016 + H * math.sin(a)) for a in (math.radians(g) for g in (20, 45, 68, 90))]
    return pieza(F().torno(perf, c=c, n=n, esc=esc, rot=rot), lambda p, nn: hexc(trim) if (Mi @ (p - c)).z < 0.0175 else hexc(col), bn, mat or ("esmalte" if e.nivel == 4 else "espuma"), liso=True, prio=prio)


def rodillera(sd, col, trim):
    bn = "kn" + lado(sd); x = eje(bn, 0.42, 0.03)[0]; yf = max(0.058, frente(x, 0.455, 0.05, 0.08) + 0.002)
    casco((x, yf - 0.012, 0.458), 0.052, 0.03, (math.radians(-90), 0, 0), bn, col, trim, esc=(1, 1.3)); rv([(x + dx, yf + 0.004, 0.458) for dx in (-0.04, 0.04)], bn, 0.0055)
    cinta(bn, 0.4, ancho=0.018, mat="nailon"); cinta("th" + lado(sd), 0.5, ancho=0.018, mat="nailon")


def cadera(sd, col, trim):
    """placa de cadera por fuera del muslo, colgada del cinturón"""
    bn = "th" + lado(sd); x = sd * (fuera(sd, (0.78, 0.72, 0.66)) + 0.004); casco((x, 0.0, 0.715), 0.07, 0.026, (0, sd * math.radians(96), 0), bn, col, trim, esc=(1.45, 1.0))
    for dy in (-0.03, 0.03): box((x + sd * 0.012, dy, 0.815), (0.008, 0.018, 0.06), "#2a211b", bn, bev=0.002, mat="cuero")
    cinta(bn, 0.66, ancho=0.02, mat="nailon")


def vocalista():
    P = dict(a=e.V, b=DK, v=MG, mat="espuma", matb="polimero", mv="plastico", em="onda"); t = R.cabeza_arbol()
    carga(2); combo(2); cinturon("disco"); emisor(1); munequera(1, z=0.752, ancho=0.024); munequera(-1, False, z=0.752, ancho=0.024)
    for sd in LADOS: R.orejera(sd, 0.043, K, MG, t, **COPA); cadera(sd, e.V, MG)
    R.conjunto(P, 2, "hombro codo brazo pierna bota"); R.peto(P, 2, z0=1.12, dibujo=dict(rejilla=None, galon=[(-0.035, 0.012, 0.4, MG)])); R.apoya()
    Q = correa((-0.13, 0, 1.27), (0.12, 0, 0.93), 0.034, col="#1c130d", hebilla=False); correa((0.13, 0, 1.27), (-0.12, 0, 0.93), 0.034, col="#1c130d", hebilla=False)   # arnés cruzado con argolla
    m = Q[4]; tor(0.03, 0.007, (0, m.y + 0.012, m.z), "#b9bcc0", "chest", rot=RX(90), metal=1); cy2(0.02, 0.008, (0, m.y + 0.01, m.z), MG, "chest", rot=RX(90), bev=0.002, mat="pintura")


# ------------------------------------------------------------------ nivel 3 · Gira (cajas de gira: negro con perfil de aluminio)
def gira_traje():
    carga(3); P = dict(a=K, b="#33363c", v="#c6cacf", mat="polimero", matb="polimero", mv="cromo", em="onda", ec=MG); t = R.cabeza_arbol(); R.cinto(dict(P, ec=MG), 3, frente_=False)
    fr = R.gorra(-62, 62, 22, 40, R.dis(K, "#c6cacf", mv="cromo", borde=0.005, surco=0, pernos=False, linea=(0.012, MG)), t, mat="polimero", g=0.010, nu=13, nv=5); R.luces(fr, [(0.2, 0.5), (0.35, 0.5), (0.65, 0.5), (0.8, 0.5)], "head", 0.008)   # frontal con focos de escenario
    yb = min(atras(0, 1.2, 0.2, 0.2), atras(0, 1.0, 0.2, 0.1)); S = (0.33, 0.14, 0.44); c = (0, yb - 0.03 - S[1] / 2, 1.15); yf = c[1] - S[1] / 2
    caja_p(c, S, "pack", gira(S), bev=0.008, prio=1.3); esquinas(c, S, r=0.021, bola=True); arnes(yb, 0.965, 1.33)
    for sx in LADOS: woofer((sx * 0.078, yf - 0.004, c[2] + 0.1), 0.066)
    woofer((0, yf - 0.004, c[2] - 0.075), 0.088); box((0, yf - 0.003, c[2] - 0.19), (0.2, 0.01, 0.022), "#0e0e10", "pack", bev=0.003, mat="goma")   # boca de graves
    for zz in (0.05, -0.14):   # cierres de mariposa en los costados
        for sx in LADOS: box((sx * (S[0] / 2 + 0.003), c[1], c[2] + zz), (0.008, 0.05, 0.06), "#b9bcc0", "pack", bev=0.003, mat="cromo", panel=False); cy2(0.012, 0.012, (sx * (S[0] / 2 + 0.008), c[1], c[2] + zz), "#8a9098", "pack", rot=(0, R90, 0), bev=0.002, metal=1)
    asa((0, c[1], c[2] + S[2] / 2), 0.14)
    for k in range(3): tor(0.07 - 0.003 * k, 0.011, (0, c[1] + 0.0, c[2] + S[2] / 2 + 0.018 + 0.019 * k), RUB, "pack", mat="goma")   # rollo de cable amarrado arriba
    box((0.06, c[1], c[2] + S[2] / 2 + 0.04), (0.03, 0.17, 0.075), "#2a211b", "pack", bev=0.004, mat="cuero")
    for sd in LADOS:
        b = lado(sd); x = sd * (e.SX + 0.012); Rr = (0, sd * math.radians(14), 0); Sp = (0.160, 0.176, 0.076); caja_p((x, 0, 1.226), Sp, "sh" + b, gira(Sp, canto=0.011), rot=Rr, bev=0.007, prio=1.15, regla=lambda p, b=b: {"sh" + b: 0.55, "chest": 0.45})   # apoyada en el hombro, no en el brazo: al apuntar se iba con él y quedaba en el aire
        for dy in (-1, 1):
            for dx in (-1, 1): sph((x + dx * 0.067, dy * 0.076, 1.258 - sd * dx * 0.017), (0.015, 0.015, 0.015), "#b9bcc0", "sh" + b, mat="cromo", seg=8, regla=lambda p, b=b: {"sh" + b: 0.55, "chest": 0.45})
        cinta("sh" + b, 1.1, ancho=0.024, hebilla=0.35 * sd, mat="nailon"); R.conjunto(P, 3, "codo brazo muslo pierna bota", (sd,)); R.orejera(sd, 0.044, K, STEEL, t, mat="polimero", **COPA); x = sd * 0.128; cy2(0.0045, 0.17, (x, -0.02, 1.60), "#b9bcc0", "head", rot=(0, sd * 0.14, 0), bev=0.001, metal=1); sph((x + sd * 0.012, -0.02, 1.69), (0.009, 0.009, 0.009), MG, "head", seg=8, mat="plastico")
    Sc = (0.27, 0.05, 0.16); yp = max(e.FY - 0.004, frente(0, 1.17, 0.2, 0.12, q=0.9) + 0.012); g0 = gira(Sc, canto=0.012)
    caja_p((0, yp, 1.17), Sc, "chest", lambda q: hexc(MG) if abs(q.x * 0.6 + q.z - 0.02) < 0.011 and abs(q.x) < 0.11 and abs(q.z) < 0.062 else g0(q), bev=0.008, curva=0.9, prio=1.3)
    for sd in LADOS:
        box((sd * 0.1, yp + 0.012, 1.248), (0.042, 0.012, 0.024), "#b9bcc0", "chest", bev=0.003, mat="cromo")
        box((sd * 0.139, yp - 0.012, 1.17), (0.008, 0.03, 0.05), "#b9bcc0", "chest", bev=0.002, mat="cromo")   # cierre de mariposa
        for dz in (-1, 1): sph((sd * 0.127, yp + 0.012 - 0.014, 1.17 + dz * 0.072), (0.014, 0.014, 0.014), "#b9bcc0", "chest", mat="cromo", seg=8)
    for zz in (1.2, 1.14): cinta("chest", zz, ancho=0.026, mat="nailon", a0=0.9, a1=PI2 - 0.9, cx=0.0, rmax=0.3)
    cinturon("placa")
    x = fuera(1, (0.8, 0.74, 0.7)) + 0.03   # rollos de cinta de escenario colgando del cinturón
    for k, (r, cc) in enumerate(((0.04, "#b9b6ad"), (0.034, MG), (0.03, "#1b1b1c"))): tor(r, 0.013, (x + 0.004, -0.02 + 0.03 * k, 0.74 + 0.004 * k), cc, "hips", rot=(R90, 0, R90), mat="lona")
    tube([(x - 0.02, 0.0, 0.845), (x + 0.004, -0.02, 0.79), (x + 0.004, 0.05, 0.775), (x - 0.02, 0.03, 0.845)], 0.004, "#b9bcc0", "hips", metal=1, n=3)
    yc = yp + 0.045   # credencial colgando del cuello
    def pt(u, v): return Vector((u * 0.011 + 0.05 * (1 - v) ** 2 * 1.0, yc - 0.02 * (1 - v) ** 3 + 0.004 * v, 1.325 - 0.2 * v))
    tela("cinta", "chest", pt, [0.0], 0.2, nu=1, N=3, col=MG, grosor=0.003, d=(0, -1, 0)); box((0, yc + 0.004, 1.085), (0.06, 0.005, 0.085), lambda p, n: hexc(HUESO) if abs(p.z - 1.085) < 0.03 and abs(p.x) < 0.022 else hexc(MG2), "chest", bev=0.002, mat="plastico", regla=r_fijo("cinta2"))


# ------------------------------------------------------------------ nivel 4 · Estelar (rehecho desde cero)
def ala(sd, S0, yw):
    """ala de parlantes en línea: cinco cajas colgadas de un mismo borde, cada una más abierta que la anterior (como un arreglo de concierto)"""
    cur = Vector(S0); th = math.radians(30); pts = []
    for i in range(5):
        th_i = th + math.radians(11) * i; d = Vector((sd * math.sin(th_i), 0, math.cos(th_i))); px = Vector((sd * math.cos(th_i), 0, -math.sin(th_i))); lg = 0.1 - 0.004 * i; w = 0.175 - 0.016 * i; dp = 0.066 - 0.004 * i
        c = cur + d * (lg / 2) + px * (w / 2); rot = (0, sd * th_i, 0)
        def pinta(q, w=w, dp=dp, lg=lg, i=i):
            qx = q.x * sd
            if q.y < -dp / 2 + 0.004:   # cara de atrás: rejilla con dos conos
                if w / 2 - abs(q.x) < 0.01 or lg / 2 - abs(q.z) < 0.008: return hexc(HUESO)
                for s_ in (-1, 1):
                    r = math.hypot(q.x - s_ * w * 0.22, q.z)
                    if r < 0.009: return hexc(MG)
                    if r < lg * 0.33: return (*hexc("#44474d" if r > lg * 0.27 or r < lg * 0.17 else "#1a1b1e"), "polimero")
                return (*mezcla("#17181b", "#2c2e33", 0.5 + 0.5 * math.sin(q.x * 1700) * math.sin(q.z * 1700)), "polimero")
            if q.y > dp / 2 - 0.004 and abs(qx - 0.01) < w * 0.32 and abs(abs(qx - 0.01) * 0.8 - q.z - 0.012) < 0.007: return hexc(MG)   # galón al frente
            if qx > w / 2 - 0.004 and abs(q.z) < lg * 0.36: return hexc(MG)   # canto de afuera
            return hexc(HUESO)
        caja_p(tuple(c), (w, dp, lg), "pack", pinta, rot=rot, bev=0.01, prio=1.25 - 0.06 * i); pts.append(cur.copy()); cur = cur + d * (lg + 0.004)
        if i == 4: tip = c + px * (w / 2 + 0.006); lightbar(tuple(tip - d * 0.035 + Vector((0, -0.004, 0))), tuple(tip + d * 0.035 + Vector((0, -0.004, 0))), "pack", 0.005)
    pts.append(cur); tube([tuple(p + Vector((0, 0.012, 0))) for p in pts], 0.011, "#9aa0a6", "pack", metal=1, n=2)   # el riel del que cuelgan
    tube([(sd * 0.08, yw + 0.02, 1.25), (sd * 0.1, yw + 0.016, 1.31), tuple(S0 + Vector((0, 0.012, 0)))], 0.013, "#9aa0a6", "pack", metal=1, n=3); cy2(0.021, 0.07, tuple(S0 + Vector((0, 0.008, 0))), GR, "pack", rot=RX(90), bev=0.004)


def capa_lado(sd, k, ytop):
    """media capa: nace detrás del hombro, baja por fuera del equipo y se cierra hacia el centro bajo él; punta larga afuera"""
    zt, largo = 1.3, 1.0
    def pt(u, v):
        t = (u + 1) / 2; z = zt - v * (0.86 + 0.14 * t); xi = 0.15 - 0.128 * ss(0.3, 0.62, v); xo = 0.262 + 0.2 * v ** 0.8; x = xi + (xo - xi) * t
        y = ytop - 0.02 * math.sin(t * math.pi) - (0.1 + 0.05 * t) * v - 0.012 * math.sin(t * 9.4 + 1.2) * ss(0.02, 0.4, v) + 0.03 * ss(0.3, 1.0, v) * (1 - t)
        return Vector((sd * x, y, z))
    alt = [0.35, 0.7, 0.5, 0.95, 0.6, 0.8, 0.4, 0.65, 0.3]
    def pinta(u, v, p, af):
        if not af: return hexc("#43183a")
        r = ribete(u, v, 0.07, 0.022, HUESO)
        if r: return r
        t = (u + 1) / 2 * 9; i = min(8, int(t)); fr = t - i
        if 0.2 < fr < 0.8 and 0.05 < (1 - v) < 0.05 + 0.2 * alt[i] and int((1 - v) * 90) % 2 == 0: return hexc(HUESO)   # ecualizador en el ruedo
        return mezcla(MG, "#3a1232", 0.45 * ss(0.5, -0.8, math.sin((u + 1) / 2 * 9.4 + 1.2)) + 0.2 * ss(0.1, 0.5, nz(p * 5 + Vector((3, 1, 9)))))
    tela("capa%d" % k, "chest", pt, [-0.7, 0.0, 0.7], largo, nu=7, N=5, col=MG, pinta=pinta, d=(0, 1, 0), grosor=0.007)
    q = pt(0.55, 0.0); cy2(0.024, 0.014, (q.x, q.y - 0.004, q.z + 0.004), "#b9bcc0", "chest", rot=RX(90), bev=0.004, metal=1); cy2(0.012, 0.018, (q.x, q.y - 0.006, q.z + 0.004), MG, "chest", rot=RX(90), bev=0.003, mat="esmalte")


def coraza():
    """peto de dos placas con el emblema de parlante al centro, y tres láminas en V sobre el abdomen"""
    S = (0.26, 0.05, 0.15); yp = max(e.FY - 0.004, frente(0, 1.2, 0.2, 0.12, q=0.9) + 0.012)
    def pinta(q):
        if abs(q.z + 0.03 - abs(q.x) * 0.75) < 0.008 and abs(q.x) > 0.05: return hexc(MG)   # galón
        if S[0] / 2 - abs(q.x) < 0.012 and q.y > -0.01: return hexc(MG)
        return hexc(HUESO)
    caja_p((0, yp, 1.2), S, "chest", pinta, bev=0.022, curva=0.9, prio=1.3)
    for sd in LADOS:
        box((sd * 0.1, yp + 0.012, 1.268), (0.042, 0.012, 0.024), "#b9bcc0", "chest", bev=0.003, mat="cromo"); rv([(sd * 0.105, yp + 0.012, 1.25), (sd * 0.105, yp + 0.012, 1.15)], "chest")
    for zz in (1.215, 1.16): cinta("chest", zz, ancho=0.026, mat="nailon", a0=0.9, a1=PI2 - 0.9, cx=0.0, rmax=0.3)
    y = yp + 0.03   # emblema: parlante mirando al frente, con aro de luz blanca
    cy2(0.046, 0.022, (0, y - 0.006, 1.2), "#b9bcc0", "chest", rot=RX(90), bev=0.005, metal=1, prio=1.3); cy2(0.035, 0.012, (0, y + 0.006, 1.2), "#1a1b1e", "chest", rot=RX(90), bev=0.003, mat="polimero")
    sph((0, y + 0.011, 1.2), (0.016, 0.008, 0.016), MG, "chest", seg=10, mat="espuma"); tor(0.041, 0.0035, (0, y + 0.006, 1.2), "#ffffff", "chest", rot=RX(90), mat="luz", prio=0.5)
    for i in range(3):
        z = 1.085 - i * 0.058; w = 0.125 - 0.014 * i
        for sd in LADOS:
            ya = max(e.FY - 0.02, frente(sd * 0.01, z, 0.02, 0.04)) + 0.016; yb2 = max(e.FY - 0.05, frente(sd * w, z + 0.03, 0.03, 0.04)) + 0.012
            obox((sd * -0.004, ya, z), (sd * w, yb2, z + 0.034), 0.05, 0.016, HUESO if i != 1 else MG, "spine", bev=0.006, mat="esmalte", prio=1.15 - 0.05 * i)
        rv([(0, max(e.FY - 0.02, frente(0, z, 0.02, 0.04)) + 0.026, z + 0.002)], "spine", 0.006)


L.MATS["esmalte"] = (0.36, 0.0)
def _fx_esmalte(p, nh, base, k, rug, met, curv, ao):   # placa esmaltada del élite: limpia, con el canto apenas gastado y roce fino
    g = nz(p * 30 + Vector((4, 1, 8))); w = ss(0.45, 0.8, curv * (0.8 + 0.6 * g))
    if w > 0: base = mezcla(base, (0.3, 0.3, 0.31), 0.7 * w); met = 0.6 * w
    return base, k * (1 + 0.035 * g + 0.03 * nz(p * 6)), rug + 0.1 * max(0, nz(p * 90)), met, nh + nvec(p * 9) * 0.015
L.MAT_FX["esmalte"] = _fx_esmalte


def estelar():
    import taller as TL
    m0 = TL.mat_de; TL.mat_de = lambda col, metal=0.0: "esmalte" if m0(col, metal) == "pintura" else m0(col, metal)
    try: _estelar()
    finally: TL.mat_de = m0


def tiara(t):
    """frontal de estrella: placa en V con luz y cinco rayos que se abren sobre la frente"""
    fr = R.gorra(-66, 66, lambda u: 20 + 8 * abs(2 * u - 1), lambda u: 44 - 14 * abs(2 * u - 1), R.dis(HUESO, MG, borde=0.005, pernos=False, linea=(0.016, MG)), t, mat="esmalte", g=0.010, nu=15, nv=6); R.luces(fr, [(0.5, 0.45)], "head", 0.009)
    for i, (a, l) in enumerate(((-56, 0.075), (-29, 0.105), (0, 0.14), (29, 0.105), (56, 0.075))):
        q = math.radians(a); b = math.radians(40 - abs(a) * 0.12); d = Vector((math.sin(q) * math.cos(b), math.cos(q) * math.cos(b), math.sin(b))); h = t.ray_cast(Vector(R.CAB) + d * 0.3, -d, 0.3); p = (h[0] if h[0] is not None else Vector(R.CAB) + d * 0.12) + d * 0.006; up = Vector((math.sin(q) * 0.75, -0.15, 1.0)).normalized()
        pieza(F().loft([p - up * 0.012, p + up * l * 0.5, p + up * l], [(0.026, 0.009), (0.017, 0.007), (0.005, 0.004)], 0.003, arriba=(math.sin(q), math.cos(q), 0)), HUESO if i % 2 == 0 else MG, "head", "esmalte", prio=1.3)


def _estelar():
    carga(4); P = dict(a=HUESO, b="#2b2830", v=MG, mat="esmalte", matb="polimero", mv="esmalte", em="onda"); t = R.cabeza_arbol(); R.cinto(P, 4, frente_=False)
    yb = min(atras(0, 1.2, 0.2, 0.2), atras(0, 1.0, 0.2, 0.1)); S = (0.25, 0.115, 0.42); c = (0, yb - 0.028 - S[1] / 2, 1.16); yf = c[1] - S[1] / 2
    def pinta(q):
        if q.y < -S[1] / 2 + 0.004:
            if abs(q.x) > S[0] / 2 - 0.016 or abs(q.z) > S[2] / 2 - 0.016: return hexc(HUESO)
            return hexc(MG) if abs(abs(q.x) - 0.085) < 0.006 and q.z < -0.09 else hexc("#1d1e21")
        return hexc(MG) if abs(q.z + 0.06) < 0.012 else hexc(HUESO)
    caja_p(c, S, "pack", pinta, bev=0.035, prio=1.3); arnes(yb, 0.975, 1.32, ancho=0.2)
    woofer((0, yf - 0.004, c[2] + 0.055), 0.1, luz=True); woofer((0, yf - 0.004, c[2] - 0.125), 0.05, tapa=HUESO)
    for sd in LADOS:
        ala(sd, Vector((sd * 0.105, c[1] - 0.004, 1.375)), c[1]); capa_lado(sd, 1 if sd < 0 else 2, min(atras(0.19, 1.24, 0.14, 0.14), atras(-0.19, 1.24, 0.14, 0.14), yb) - 0.032)
        b = lado(sd); R.conjunto(P, 4, "hombro codo brazo muslo pierna bota", (sd,), s=1.16); R.orejera(sd, 0.044, HUESO, MG, t, mat="esmalte", luz=True, **COPA)
    tiara(t); coraza(); cinturon("disco", col="#e6e1d6")


VOC["cantante"] = lambda n: (base_comun(n), {1: telonera, 2: vocalista, 3: gira_traje, 4: estelar}[n]())
_mas0 = NV.mas
def mas(v):
    if v != "cantante": _mas0(v)


# ------------------------------------------------------------------ color de la ropa del cuerpo (c_cantante_<12|3|4>.webp)
_rec0 = C.recetas
def _recetas(v, nivel, H, S, V, X, Y, Z):
    o = _rec0(v, nivel, H, S, V, X, Y, Z)
    if v == "cantante" and nivel == 4:   # élite: chaqueta casi negra; el blanco y el magenta quedan para la coraza, las alas y la capa
        G = (H >= 285) & (H <= 345) & (S > 0.3) & (Z < 1.42) & (Z > 0.8); o.append((G, "#2b2830", 0.85)); o.append(((S < 0.2) & (V > 0.5) & (Z > 0.95) & (Z < 1.4), "#4a4850", 0.8))
    return o
C.recetas = _recetas
