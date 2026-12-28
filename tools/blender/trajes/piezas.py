# Metrorunners · tools/blender/trajes/piezas.py — las piezas de los trajes (hombreras, petos, faldones, espinilleras, exoesqueleto, capas, cintas, mangueras).
# Mismos nombres y medidas que el prototipo aprobado (prototipo/v10x.py), pero apoyadas en el cuerpo de verdad (no quedan medio hundidas) y con correas, hebillas,
# remaches y costuras. Cada pieza rígida va a UN hueso: no se estira. Lo que se mueve solo lleva su propia cadena de huesos: cuelga(), que simula js/juego/trajes-fisica.js.
from taller import *
R90 = math.radians(90)
PI2 = 2 * math.pi


def lado(side): return "R" if side > 0 else "L"


def pauld(side, col, kind="round", trim=None, s=1.0):
    bn = "sh" + lado(side); x = side * (e.SX + 0.012)
    if kind == "round":
        a = side * math.radians(16); sph((x + side * 0.012, 0, 1.205), (0.112 * s, 0.118 * s, 0.05 * s), trim or col, bn, rot=(0, side * math.radians(24), 0), seg=18)
        sph((x, 0, 1.24), (0.098 * s, 0.108 * s, 0.048 * s), col, bn, rot=(0, a, 0), seg=18, prio=1.15)
        tor(0.092 * s, 0.0045, (x + side * 0.003, 0, 1.235), DK, bn, rot=(0, a, 0), esc=(1.0, 1.1, 1), mat="goma")   # junta de goma entre las dos capas
        for d in (1, -1): rv([(x + dx * s, d * 0.101 * s, 1.226 - side * dx * 0.3) for dx in (-0.035, 0.035)], bn, 0.006, d=(0, d * 0.8, 0.5))
    else:
        R = side * math.radians(14); box((x, 0, 1.235), (0.17 * s, 0.19 * s, 0.085), col, bn, rot=(0, R, 0), bev=0.022, prio=1.15); box((x + side * 0.011, 0, 1.278), (0.11 * s, 0.13 * s, 0.012), col, bn, rot=(0, R, 0), bev=0.005)
        if trim: box((x + side * 0.01, 0, 1.20), (0.175 * s, 0.195 * s, 0.022), trim, bn, rot=(0, R, 0), bev=0.004)
    cinta(bn, 1.11, ancho=0.024, hebilla=0.35 * side, mat="cuero" if e.voc in ("veterinario", "ingeniero") else "nailon")


def fguard(side, col, trim="#1c1c1e"):
    """antebrazo: canuto centrado en el brazo, con dos correas y cantos"""
    bn = "el" + lado(side); x, y, r = eje(bn, 0.885, 0.02); r = min(0.08, max(0.062, r + 0.005)); x2, y2, r2 = eje(bn, 0.785, 0.02); r2 = min(0.077, max(0.058, r2 + 0.006)); x, y = (x + x2) / 2, (y + y2) / 2
    cy2(r2, 0.16, (x, y, 0.845), col, bn, r2=r, bev=0.004, prio=1.15); cy2(r + 0.004, 0.018, (x, y, 0.917), trim, bn, bev=0.003); cy2(r2 + 0.004, 0.018, (x, y, 0.778), trim, bn, bev=0.003)
    for zz in (0.872, 0.822): rr = r2 + (r - r2) * (zz - 0.765) / 0.16; cy2(rr + 0.0028, 0.013, (x, y, zz), "#26211d", bn, bev=0.001, mat="cuero"); box((x + side * (rr + 0.004), y, zz), (0.006, 0.02, 0.018), "#9a9ea2", bn, bev=0.0015, mat="cromo")
    return x, y, r


def knee(side, col, trim=None):
    bn = "kn" + lado(side); x = eje(bn, 0.42, 0.03)[0]; yf = max(0.058, frente(x, 0.455, 0.05, 0.08) + 0.002)
    sph((x, yf, 0.455), (0.06, 0.034, 0.072), col, bn, prio=1.1); tor(0.048, 0.004, (x, yf + 0.012, 0.455), trim or DK, bn, rot=(R90, 0, 0), esc=(1, 1.2, 1), mat="goma")
    if trim: box((x, yf - 0.026, 0.455), (0.15, 0.085, 0.022), trim, bn, bev=0.006)
    cinta(bn, 0.395, ancho=0.018, mat="nailon" if e.nivel > 1 else "cuero")


def collar(col, R=0.088, r=0.04, z=1.315): tor(R, r, (0, -0.005, z), col, "chest", mat="lona" if r < 0.027 else None)


def pouch(x, z, col, size=(0.075, 0.045, 0.095), bn="hips", y=0.125):
    y = max(y, frente(x, z, size[0], size[2]) + size[1] * 0.35); box((x, y, z), size, col, bn, bev=0.012); box((x, y + 0.004, z + size[2] * 0.3), (size[0] * 1.05, size[1] * 1.02, size[2] * 0.42), col, bn, bev=0.008)
    box((x, y + size[1] * 0.52 + 0.004, z + size[2] * 0.12), (0.014, 0.005, 0.02), "#9a9ea2", bn, bev=0.0015, mat="cromo")


def thigh(side, col):
    bn = "th" + lado(side); y = eje(bn, 0.62, 0.04)[1]; xo = side * (costado(side, 0.62) + 0.018)
    box((xo, y + 0.01, 0.62), (0.05, 0.1, 0.14), col, bn, bev=0.014); box((xo + side * 0.002, y + 0.01, 0.668), (0.052, 0.104, 0.05), col, bn, bev=0.01); box((xo + side * 0.029, y + 0.01, 0.648), (0.005, 0.02, 0.022), "#9a9ea2", bn, bev=0.0015, mat="cromo")
    for zz in (0.655, 0.585): cinta(bn, zz, ancho=0.02, mat="nailon")


def chest(col, trim=None, stripe=None, w=0.30, h=0.25, z=1.12, abd=True):
    """peto: placa curva con marco, hombreras con hebilla, correas a los costados y, abajo, tres láminas"""
    top = z + h / 2; y = max(e.FY - 0.004, frente(0, top - 0.07, w * 0.8, 0.12, q=0.9) + 0.012); box((0, y, top - 0.07), (w, 0.055, 0.14), col, "chest", bev=0.02, curva=0.9, panel=True, prio=1.3)
    if trim: box((0, y + 0.024, top - 0.012), (w * 0.86, 0.02, 0.022), trim, "chest", bev=0.005, curva=0.9)
    for sd in (1, -1):
        box((sd * w * 0.33, y - 0.031, top + 0.06), (0.05, 0.05, 0.16), trim or col, "chest", rot=(math.radians(28), 0, 0), bev=0.008); box((sd * w * 0.33, y + 0.016, top + 0.015), (0.04, 0.012, 0.026), "#9a9ea2", "chest", rot=(math.radians(22), 0, 0), bev=0.002, mat="cromo")
    rv([(sx * w * 0.42, y + 0.014, top - zz) for sx in (1, -1) for zz in (0.025, 0.115)], "chest")
    if stripe: box((w * 0.2, y + 0.022, top - 0.075), (0.03, 0.012, 0.12), stripe, "chest", rot=(0, math.radians(18), 0), bev=0.003, prio=1.2)
    for zz in (top - 0.05, top - 0.11): cinta("chest", zz, ancho=0.026, mat="nailon", a0=0.9, a1=PI2 - 0.9, cx=0.0, rmax=0.3)
    if abd:
        for i in range(3):
            zl = top - 0.165 - i * 0.062; wl = w * (0.9 - i * 0.09); yl = max(e.FY - 0.012 - i * 0.008, frente(0, zl, wl * 0.7, 0.06) + 0.008)
            box((0, yl, zl), (wl, 0.045, 0.075), col, "spine", bev=0.014, curva=0.9, prio=1.1); rv([(sx * wl * 0.42, yl + 0.013, zl) for sx in (1, -1)], "spine", 0.0052)
    return y


def gorget(col, r=0.105, h=0.07, z=1.315):
    cy2(r, h, (0, 0.0, z), col, "chest", bev=0.012, prio=1.1); tor(r * 0.97, 0.007, (0, 0, z + h * 0.42), DK, "chest", mat="goma"); rv([(math.sin(a) * r, math.cos(a) * r, z - h * 0.12) for a in (-0.7, 0.7)], "chest", 0.006)


def tasset(side, col, trim=None, w=0.125, x=None):
    """faldón: cuelga del cinturón con dos correas; va fijo al muslo"""
    bn = "th" + lado(side); x = side * (0.079 + e.LG + 0.035) if x is None else x; y = max(0.125, frente(x, 0.69, w * 0.8, 0.18) + 0.014); r = (math.radians(-5), 0, 0)
    box((x, y, 0.69), (w, 0.04, 0.2), col, bn, rot=r, bev=0.014, curva=2.2, panel=True, prio=1.15); rv([(x + dx * w / 0.125, y + 0.018, 0.772) for dx in (-0.04, 0.04)], bn, 0.0055)
    for dx in (-0.034, 0.034): box((x + dx * w / 0.125, y - 0.004, 0.805), (0.02, 0.008, 0.06), "#2a211b", bn, rot=r, bev=0.002, mat="cuero")
    if trim: box((x, y + 0.004, 0.602), (w + 0.005, 0.042, 0.02), trim, bn, rot=r, bev=0.004, curva=2.2)
    return x, y


def shin(side, col, trim=None):
    bn = "kn" + lado(side); x = eje(bn, 0.30, 0.06)[0]; y = max(0.05, frente(x, 0.30, 0.07, 0.17) + 0.010)
    box((x, y, 0.30), (0.105, 0.045, 0.21), col, bn, bev=0.018, curva=3.5, panel=True, prio=1.15); rv([(x + dx, y + 0.018, zz) for dx in (-0.037, 0.037) for zz in (0.215, 0.375)], bn, 0.0055)
    if trim: box((x, y + 0.005, 0.395), (0.11, 0.05, 0.02), trim, bn, bev=0.004, curva=3.5)
    for zz in (0.345, 0.245): cinta(bn, zz, ancho=0.02, mat="cuero" if e.voc == "veterinario" else "nailon", hebilla=side * -1.9)
    return x, y


def pauld3(side, col, under, stripe=None, s=1.0, kind="round"):
    pauld(side, col, kind, under, s); bn = "sh" + lado(side); x = side * (e.SX + 0.03)
    if kind == "round": sph((x + side * 0.02, 0, 1.15), (0.085 * s, 0.1 * s, 0.05 * s), col, bn, rot=(0, side * math.radians(40), 0))
    if stripe: box((x - side * 0.01, 0.085 * s, 1.225), (0.11 * s, 0.02, 0.03), stripe, bn, rot=(0, side * math.radians(16), 0), bev=0.004)


def exo(col, jc, arms=True, columna=True):
    """exoesqueleto: barras con pistón fino y articulaciones justo en el eje de cadera, rodilla, hombro y codo; columna en la espalda"""
    Y = (0, R90, 0)
    for side in (1, -1):
        b = lado(side); x = side * max(0.079 + e.LG + 0.092, costado(side, 0.6) + 0.014)
        cy2(0.045, 0.03, (x, 0, 0.80), jc, "hips", rot=Y); cy2(0.018, 0.04, (x, 0, 0.80), "#b9bcc0", "hips", rot=Y, metal=1); cy2(0.014, 0.31, (x, 0, 0.635), col, "th" + b, metal=1); cy2(0.007, 0.26, (x, -0.026, 0.63), "#b9bcc0", "th" + b, metal=1)
        box((x, -0.012, 0.53), (0.026, 0.05, 0.018), jc, "th" + b, bev=0.003); cy2(0.04, 0.03, (x - side * 0.01, 0, 0.455), jc, "kn" + b, rot=Y); cy2(0.016, 0.04, (x - side * 0.01, 0, 0.455), "#b9bcc0", "kn" + b, rot=Y, metal=1)
        cy2(0.013, 0.28, (x - side * 0.012, 0, 0.295), col, "kn" + b, metal=1); cinta("th" + b, 0.6, ancho=0.026, mat="nailon"); box((x - side * 0.016, 0, 0.6), (0.026, 0.04, 0.03), jc, "th" + b, bev=0.005)
        box((x - side * 0.03, 0.03, 0.135), (0.09, 0.14, 0.025), col, "an" + b, bev=0.006, metal=1); box((x - side * 0.014, 0, 0.15), (0.03, 0.04, 0.05), jc, "an" + b, bev=0.006)
        if arms:
            xa = side * (abs(eje("el" + b, 0.955, 0.04)[0]) + 0.072); cy2(0.012, 0.2, (xa, 0, 1.075), col, "sh" + b, metal=1); cy2(0.034, 0.028, (xa, 0, 0.955), jc, "el" + b, rot=Y)
            cy2(0.013, 0.036, (xa, 0, 0.955), "#b9bcc0", "el" + b, rot=Y, metal=1); cy2(0.011, 0.17, (xa, 0, 0.85), col, "el" + b, metal=1)
    if not columna: return
    y = -0.215 - 0.02 * e.M["f"]
    for i in range(7): h = "chest" if i < 4 else "spine"; box((0, y, 1.24 - i * 0.066), (0.07 - 0.004 * i, 0.04, 0.052), col, h, bev=0.008, metal=1); cy2(0.01, 0.046, (0, y, 1.24 - i * 0.066), jc, h, rot=(R90, 0, 0), bev=0.002)


def spk(loc, r, bn, col=None):
    """parlante redondo: caja, aro, cono y centro"""
    x, y, z = loc; R = (R90, 0, 0); cy2(r, 0.05, (x, y - 0.006, z), "#1b1c1f", bn, rot=R, bev=0.006); tor(r * 0.88, 0.0055, (x, y + 0.021, z), col or e.A, bn, rot=R, mat="pintura")
    sph((x, y + 0.014, z), (r * 0.42, 0.016, r * 0.42), "#55585e", bn, seg=12, mat="polimero"); tor(r * 0.62, 0.007, (x, y + 0.018, z), "#2c2f33", bn, rot=R, mat="goma"); rv([(x + math.cos(a) * r * 0.97, y + 0.019, z + math.sin(a) * r * 0.97) for a in (0.8, 2.36, 3.93, 5.5)], bn, 0.004)


def correa(a, b, w, col="#3a2518", bn="chest", mat="cuero", hebilla=True):
    """correa cruzada entre dos puntos, apoyada en la ropa del frente; devuelve sus puntos"""
    a, b = Vector(a), Vector(b); Q = [a.lerp(b, i / 8) for i in range(9)]; Q = [Vector((p.x, frente(p.x, p.z, 0.02, 0.02) + 0.006, p.z)) for p in Q]
    for _ in range(3): Q = [Q[0]] + [Vector((Q[i].x, max(Q[i].y, (Q[i - 1].y + Q[i].y + Q[i + 1].y) / 3), Q[i].z)) for i in range(1, 8)] + [Q[-1]]
    pieza(F().loft(Q, (w, 0.007), 0.002, arriba=(0, 1, 0)), col, bn, mat)
    if hebilla: m = Q[3]; d = Q[4] - Q[2]; box((m.x, m.y + 0.005, m.z), (w * 1.25, 0.007, 0.03), "#9a9ea2", bn, rot=(0, math.atan2(d.x, d.z), 0), bev=0.002, mat="cromo")
    return Q


# ------------------------------------------------------------------ cosas que se mueven solas: cadenas de huesos
def cuelga(nombre, padre, pts, rig=0.25, am=0.9, g=1.0, tope=1.2, fin=None, choca=1, viento=0.0):
    """agrega huesos a lo largo de pts (el último punto es solo la punta) · rig: cuánto vuelve a su forma · am: cuánto conserva la velocidad · g: gravedad ·
    tope: ángulo máximo (rad) entre un tramo y su forma · fin: hueso del que cuelga también la punta (mangueras) · choca: no atraviesa el cuerpo"""
    pa = padre; hs = []
    for i, p in enumerate(pts[:-1]): h = "%s%d" % (nombre, i); L.HUESOS[h] = (pa, tuple(p)); hs.append(h); pa = h
    L.ORDEN[:] = list(L.HUESOS); e.cuelgan.append({"p": padre, "h": hs, "x": [[round(c, 4) for c in (q[0], q[2], -q[1])] for q in map(Vector, pts)], "r": rig, "a": am, "g": g, "t": tope, "f": fin, "c": choca, "v": viento}); return hs


def r_cadena(hs, pts):
    P = [Vector(p) for p in pts]; n = len(hs)
    def f(p):
        mejor, t = 1e9, 0.0
        for i in range(n):
            d = P[i + 1] - P[i]; u = max(0.0, min(1.0, (p - P[i]).dot(d) / d.length_squared)); q = (P[i] + d * u - p).length
            if q < mejor - 1e-7: mejor, t = q, i + u
        s = t - 0.5
        if s <= 0: return {hs[0]: 1.0}
        i = min(n - 1, int(s)); u = ss(0, 1, s - i); return {hs[i]: 1.0} if i >= n - 1 or u <= 0 else {hs[i]: 1 - u, hs[i + 1]: u}
    return f


def _reparte(pts, n): Q = curva(pts, 6); return [Q[round(i * (len(Q) - 1) / n)] for i in range(n + 1)]


def ribbon(pts, w, col, bn, nombre=None, mat="lona", cara=(0, 1, 0), n=4, **k):
    """cinta plana de tela con su cadena de huesos y la punta cortada en diagonal"""
    P = _reparte(pts, n); hs = cuelga(nombre or "ci%d" % len(e.cuelgan), bn, P, **dict(dict(rig=0.1, am=0.93, tope=1.5, viento=1.0), **k)); Q = curva(pts, 4); f = F(); bm = f.bm; R = []; c = Vector(cara); m = len(Q) - 1; gr = 0.00175
    for i, p in enumerate(Q):
        t = (Q[min(i + 1, m)] - Q[max(i - 1, 0)]).normalized(); u = t.cross(c).normalized(); v = u.cross(t).normalized(); hw = w / 2 * (0.82 + 0.18 * min(1, i / m * 3)); q = t * (w * 0.5) if i == m else Vector()
        R.append([bm.verts.new(p + u * hw + v * gr + q), bm.verts.new(p - u * hw + v * gr), bm.verts.new(p - u * hw - v * gr), bm.verts.new(p + u * hw - v * gr + q)])
    for a, b in zip(R, R[1:]):
        for j in range(4): bm.faces.new((a[j], a[(j + 1) % 4], b[(j + 1) % 4], b[j]))
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1]); return pieza(f, col, bn, mat, regla=r_cadena(hs, P))


def hose(pts, r, col, bn, fin=None, nombre="man", n=5, **k):
    """manguera que cuelga entre dos huesos"""
    P = _reparte(pts, n); hs = cuelga(nombre, bn, P, **dict(dict(rig=0.12, am=0.85, g=0.8, tope=2.2, fin=fin), **k)); return tube(pts, r, col, bn, regla=r_cadena(hs, P), n=4)


def tails(col, n=2, Lg=1.0, bn="head", z=1.555):
    z0 = 0.01
    for i in range(n): ribbon([(0.085, -0.09, z - i * z0), (0.085 + 0.1 * Lg, -0.14, z - 0.05 - i * 0.03), (0.085 + 0.17 * Lg, -0.16, z - 0.16 - i * 0.05), (0.085 + 0.2 * Lg, -0.14, z - 0.3 - i * 0.07)], 0.027, col, bn, "cola%d" % i)
    sph((0.088, -0.088, z - 0.006), (0.018, 0.014, 0.018), col, bn, mat="lona", seg=10)   # nudo


def _pano(pt, nu, nv, d):
    """tela de dos caras a partir de pt(i, j); d: grosor (vector)"""
    f = F(); bm = f.bm; G = [[[bm.verts.new(pt(i, j) + d * k) for i in range(nu + 1)] for j in range(nv + 1)] for k in (0, 1)]
    for k in (0, 1):
        for j in range(nv):
            for i in range(nu): q = (G[k][j][i], G[k][j][i + 1], G[k][j + 1][i + 1], G[k][j + 1][i]); bm.faces.new(q if k else q[::-1])
    for a, b in [(G[0][j], G[1][j]) for j in (0, nv)] + [([G[0][j][i] for j in range(nv + 1)], [G[1][j][i] for j in range(nv + 1)]) for i in (0, nu)]:
        for i in range(len(a) - 1): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    return f


_lim = lambda o: {h: w for h, w in sorted(o.items(), key=lambda x: -x[1])[:4] if w > 1e-3}


def cape(col, z0=1.33, z1=0.52, w0=0.17, w1=0.3, y0=-0.14, bn="chest", flare=0.1, nombre="capa", borde=None):
    """capa: tres cadenas de cuatro huesos; ruedo gastado y pespunte"""
    nu, nv, N = 14, 13, 4; y0 = min(y0, -frente(0, z0 - 0.06, w0 * 1.6, 0.1, d=(0, -1, 0)) - 0.012)
    def pt(u, v):
        x = u * (w0 + (w1 - w0) * v); y = y0 - flare * v - 0.05 * (1 - u * u) * (0.4 + v) + 0.018 * math.sin(u * 10 + v * 3) * v + 0.03 * abs(u) ** 3; return Vector((x, y, z0 + (z1 - z0) * v + (0.012 * math.sin(u * 8) + 0.014 * nz(Vector((u * 9, 3, 1)))) * v))
    f = _pano(lambda i, j: pt(i / nu * 2 - 1, j / nv), nu, nv, Vector((0, 0.008, 0))); cad = [cuelga(nombre + "abc"[c], bn, [pt(u, 0.04 + 0.96 * i / N) for i in range(N + 1)], rig=0.07, am=0.93, tope=1.25, viento=0.6) for c, u in enumerate((-0.72, 0.0, 0.72))]
    def regla(p):
        v = max(0.0, min(1.0, (p.z - z0) / (z1 - z0))); u = max(-1.0, min(1.0, p.x / (w0 + (w1 - w0) * v))); s = max(0.0, (v - 0.04) / 0.96 * N - 0.5); i = min(N - 1, int(s)); q = ss(0, 1, s - i) if i < N - 1 else 0
        t = ss(0, 1, abs(u) / 0.72); a, b = cad[1], cad[0 if u < 0 else 2]; o = {a[i]: (1 - t) * (1 - q), b[i]: t * (1 - q)}
        if q > 0: o[a[i + 1]] = (1 - t) * q; o[b[i + 1]] = t * q
        k = ss(0.07, 0.0, v); o = {h: w * (1 - k) for h, w in o.items()}; o[bn] = o.get(bn, 0) + k; return _lim(o)
    c1, c2 = hexc(col), mezcla(col, "#1a1714", 0.55)
    def pinta(p, n):
        v = (p.z - z0) / (z1 - z0); w = w0 + (w1 - w0) * v; canto = (1 - abs(p.x) / max(w, 1e-3)) * w; abajo = (1 - v) * (z0 - z1)
        if borde and (canto < 0.016 or abajo < 0.02): return hexc(borde)
        for d in (canto, abajo):
            if 0.02 < d < 0.0225 and math.sin((p.x + p.z) * 700) > -0.2: return mezcla(col, "#f2ead8", 0.5)
        return mezcla(c1, c2, 0.22 * ss(0.16, 0.0, abajo) + 0.05 * ss(0.15, 0.5, nz(p * 5.5 + Vector((3, 1, 9)))))   # limpia: polvo parejo solo en el ruedo (las manchas se leían como tela apolillada)
    p = pieza(f, pinta, bn, "lona", liso=True, prio=0.62, regla=regla)
    for sd in (1, -1): q = pt(sd * 0.8, 0.02); cy2(0.015, 0.012, (q.x, q.y - 0.006, q.z), "#b9bcc0", bn, rot=(R90, 0, 0), bev=0.003, metal=1)   # broches
    return p


def frontcloth(col, z0, z1, w0, w1, bn="spine", wrap=0.07, nombre="del"):
    """peto o delantal de cuero pegado al frente; si pasa de la cadera, la parte de abajo cuelga de dos cadenas (las piernas la empujan)"""
    y0 = e.FY + 0.012; nu, nv, corte = 10, 12, 0.86
    def pt(i, j): u, v = i / nu * 2 - 1, j / nv; z = z0 + (z1 - z0) * v; x = u * (w0 + (w1 - w0) * v); return Vector((x, max(y0 - wrap * u * u + 0.006 * math.sin(u * 6 + v * 9), frente(x, z, 0.02, 0.02) + 0.008), z))
    P = [[pt(i, j) for i in range(nu + 1)] for j in range(nv + 1)]; f = _pano(lambda i, j: P[j][i], nu, nv, Vector((0, 0.011, 0))); rt = None
    if z1 < 0.7:
        cad = []
        for c, x in enumerate((-0.085, 0.085)): Q = [Vector((x, y0, corte - (corte - z1) * i / 3)) for i in range(4)]; cad.append((r_cadena(cuelga(nombre + "ab"[c], "hips", Q, rig=0.2, am=0.88, tope=1.4), Q), x))
        def rt(p):
            t = ss(corte + 0.05, corte - 0.03, p.z); u = ss(-0.07, 0.07, p.x); a = ss(1.1, 0.95, p.z); o = {"spine": (1 - t) * a, "chest": (1 - t) * (1 - a)}
            for (r, x), w in zip(cad, (1 - u, u)):
                for h, q in r(Vector((x, y0, p.z))).items(): o[h] = o.get(h, 0) + q * w * t
            return _lim(o)
    def pinta(p, n):
        v = (p.z - z0) / (z1 - z0); w = w0 + (w1 - w0) * v; d = min((1 - abs(p.x) / max(w, 1e-3)) * w, (1 - v) * (z0 - z1), v * (z0 - z1))
        if 0.011 < d < 0.0135 and math.sin((p.x + p.z) * 650) > -0.1: return (*hexc("#c9ac7c"), "lona")
        return mezcla(col, "#120c08", 0.5) if d < 0.006 else mezcla(col, "#1b120c", 0.5 * ss(0.1, 0.5, nz(p * 8)) + 0.25 * ss(0.15, 0.5, nz(Vector((p.x * 40, p.y, p.z * 5)))))
    return pieza(f, pinta, bn, "cuero", liso=True, prio=1.05, regla=rt)


def back_w(nombre, side, hueso="chest"):
    """arma larga cruzada a la espalda: el juego cuelga ahí el arma de verdad cuando no está en las manos (no pesa en el traje)"""
    M = Euler([math.radians(a) for a in (90, side * -30, 0)]).to_matrix(); B = Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0))); q = (B @ M @ B.transposed()).to_quaternion()
    e.espalda = {"arma": nombre[2:], "h": hueso, "p": [side * 0.05, 0.98, round(0.26 + 0.02 * e.M["f"], 4)], "q": [round(c, 5) for c in (q.x, q.y, q.z, q.w)]}
