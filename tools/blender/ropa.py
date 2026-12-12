# Metrorunners · tools/blender/ropa.py — avíos y costuras de la ropa (personajes v8). Lo usa personajes.py.
# Dos ideas:
#  1. Costuras con relieve: la función de color de una prenda recibe (punto, normal). Al hornear la textura esa normal es la que va al
#     mapa de relieve, así que costura() la inclina ahí mismo (surco, lomos y puntadas) con nitidez de texel, sin depender del remallado.
#  2. Avíos modelados (cremallera, bolsillos con solapa, hebillas, broches): cada uno tiene una malla FINA con todo el detalle, que se
#     hornea en el relieve, y una malla de juego muy simple (detalle()).
import math
import bmesh
from mathutils import Vector, Matrix, Euler, noise
import personaje_lib as L
from personaje_lib import F, ss, mezcla, hexc

L.MATS.update({"lona": (0.88, 0.0), "niquel": (0.26, 1.0), "bronce": (0.36, 1.0), "caucho": (0.74, 0.0)})


def _lona(loc, nh, base, k, rug, met, curv, ao):   # tejido grueso a la vista y cantos gastados
    t = math.sin(loc.x * 2300 + loc.y * 900) * math.sin(loc.z * 2300 + loc.y * 900)
    k *= 1 + 0.06 * t + 0.05 * noise.noise(loc * 40.0)
    if curv > 0.12: base = mezcla(base, (0.84, 0.82, 0.76), min(0.3, (curv - 0.12) * 0.7))
    return base, k, rug, met, nh + noise.noise_vector(loc * 300.0) * 0.06


def _niquel(loc, nh, base, k, rug, met, curv, ao):   # metal de avíos: canto pulido, rincón sucio
    w = ss(0.08, 0.4, curv); base = mezcla(base, (0.9, 0.9, 0.88), 0.45 * w); rug = rug - 0.1 * w + 0.2 * max(0.0, noise.noise(loc * 60.0))
    if curv < -0.05: base = mezcla(base, (0.16, 0.13, 0.1), min(0.6, -curv * 1.6))
    return base, k * (1 + 0.06 * noise.noise(loc * 90.0)), rug, met, nh


def _caucho(loc, nh, base, k, rug, met, curv, ao):
    if curv > 0.15: base = mezcla(base, (0.6, 0.6, 0.58), min(0.25, (curv - 0.15) * 0.6))
    return base, k * (1 + 0.05 * noise.noise(loc * 50.0)), rug, met, nh + noise.noise_vector(loc * 420.0) * 0.03


L.MAT_FX.update({"lona": _lona, "niquel": _niquel, "bronce": _niquel, "caucho": _caucho})


# ---------------------------------------------------------------- costuras con relieve
def hornea(n):
    """True si 'n' es la normal del horneado (se puede inclinar); False en la pasada de color por vértice (ahí es la normal de la malla: no se toca)"""
    return n is not None and not n.is_wrapped


def inclina(n, g, pend):
    """inclina la normal del horneado: pend = pendiente del relieve en la dirección g (sube hacia g => pend > 0)"""
    if not hornea(n) or not pend: return
    g = Vector(g); g = g - n * g.dot(n)
    if g.length < 1e-6: return
    g.normalize(); n.x -= g.x * pend; n.y -= g.y * pend; n.z -= g.z * pend


def costura(c, n, d, g, t=0.0, w=0.0026, hilo="#d9cba6", prof=1.0, lados=(1,), paso=260.0):
    """costura de verdad: surco en d = 0 con la tela abultada a cada lado y, a 3 w, el pespunte (puntadas claras con su hundido).
    d = distancia con signo a la línea (m), g = hacia dónde crece d, t = avance a lo largo (m), lados = a qué lados va pespunte."""
    x = d / w
    if abs(x) > 5.5: return c
    e = math.exp(-x * x)
    pend = 0.75 * prof * (2 * x * e)                                              # surco
    for s in (-1, 1):
        u = x - s * 2.0; pend -= 0.3 * prof * (-2 * u / 1.6) * math.exp(-u * u / 1.6)   # lomos
    c = mezcla(c, "#000000", 0.36 * e)
    if hilo:
        for s in lados:
            u = (x - s * 2.6) / 0.5
            if abs(u) < 1.6:
                on = (t * paso) % 1.0 < 0.66
                if on:
                    if abs(u) < 1: c = mezcla(c, hilo, 0.75 * (1 - u * u) ** 0.5)
                    pend -= 0.35 * prof * (-2 * u) * math.exp(-u * u) / 0.55 * 0.5          # la puntada abulta
                else:
                    if abs(u) < 0.8: c = mezcla(c, "#000000", 0.25)                          # agujero entre puntadas
    inclina(n, g, pend)
    return c


def puntadas(c, n, d, g, t, w=0.0012, hilo="#d9cba6", paso=250.0):
    """una fila de pespunte en d = 0 (sin surco): puntadas claras que abultan y el agujero oscuro entre una y otra"""
    u = d / w
    if abs(u) > 1.6: return c
    if (t * paso) % 1.0 < 0.66:
        inclina(n, g, 0.9 * u * math.exp(-u * u))
        return mezcla(c, hilo, 0.75 * (1 - u * u) ** 0.5) if abs(u) < 1 else c
    return mezcla(c, "#000000", 0.25) if abs(u) < 0.8 else c


def arrugas(n, p, k=1.0, fz=95.0, fxy=24.0, amp=0.0011, sem=0.0, giro=0.0):
    """arrugas finas de tela usada, solo en el relieve horneado (nitidez de texel): quiebres angostos que corren a lo ancho (giro los inclina)"""
    if not hornea(n) or k <= 0: return
    cg, sg = math.cos(giro), math.sin(giro)
    def h(q):
        x = q.x * cg + q.z * sg; z = -q.x * sg + q.z * cg
        v = Vector((x * fxy + sem, q.y * fxy + sem * 0.7, z * fz))
        a = 1 - abs(noise.noise(v)); b = 1 - abs(noise.noise(v * 2.1 + Vector((5.2, 1.3, 8.1))))
        return amp * (0.6 * noise.noise(v * 0.6) - a * a * a - 0.4 * b * b * b)
    e = 0.0006; h0 = h(p)
    g = Vector(((h(p + Vector((e, 0, 0))) - h0) / e, (h(p + Vector((0, e, 0))) - h0) / e, (h(p + Vector((0, 0, e))) - h0) / e))
    g = g - n * g.dot(n); n.x -= g.x * k; n.y -= g.y * k; n.z -= g.z * k


def canto(c, n, d, g, w=0.004, prof=1.0, osc=0.35):
    """escalón entre dos capas (una tapeta, un canesú, una solapa pintada): la capa de d > 0 monta sobre la de d < 0"""
    x = d / w
    if abs(x) > 2.5: return c
    inclina(n, g, -1.1 * prof * math.exp(-x * x))
    if x < 0: c = mezcla(c, "#000000", osc * math.exp(-x * x * 0.6))                         # sombra bajo el canto
    else: c = mezcla(c, "#ffffff", 0.06 * math.exp(-x * x))
    return c


# ---------------------------------------------------------------- avíos modelados
def detalle(nombre, baja, alta, color, regla, mat=None, prio=1.6, rayo=0.008):
    """pieza con malla de juego (baja) y malla fina (alta) hechas aparte: el relieve, el desgaste y el color salen de la fina"""
    bl = baja.bm if isinstance(baja, F) else baja
    bmesh.ops.triangulate(bl, faces=bl.faces[:]); bmesh.ops.recalc_face_normals(bl, faces=bl.faces); bl.normal_update()
    al = None
    if L.TEXTURA:
        al = alta.bm if isinstance(alta, F) else alta
        bmesh.ops.triangulate(al, faces=al.faces[:]); bmesh.ops.recalc_face_normals(al, faces=al.faces); al.normal_update()
    p = L.Parte(nombre, bl, color, regla, bool(L.TEXTURA), mat, al, prio); p.cantos = True; p.rayo = rayo; L.PARTES.append(p); return p


def marco(c, d, arriba=(0, 0, 1)):
    """matriz que lleva coordenadas locales (x = derecha, y = hacia afuera, z = arriba) al punto c mirando hacia d"""
    d = Vector(d).normalized(); u = d.cross(Vector(arriba))
    if u.length < 1e-4: u = Vector((1, 0, 0))
    u.normalize(); v = u.cross(d)
    M = Matrix(((u.x, d.x, v.x, c[0]), (u.y, d.y, v.y, c[1]), (u.z, d.z, v.z, c[2]), (0, 0, 0, 1)))
    return M


def _toca(tree, c, d, lejos=0.5):
    c, d = Vector(c), Vector(d).normalized(); h = tree.ray_cast(c + d * lejos, -d, lejos * 2)
    return h[0] if h[0] is not None else c


def _local(color, M):
    """envuelve una función de color para que reciba el punto en las coordenadas locales del avío"""
    Mi = M.inverted()
    return lambda p, n: color(Mi @ p, n)


def cremallera(tree, x, z0, z1, regla, d=(0, 1, 0), cinta="#1d1f22", diente="#a9aeb2", tirador=None, nombre="cierre", paso=0.004, cursor=None, sep=0.0055, ancho=0.02):
    """cremallera modelada que sigue la superficie: dos cintas de tela, dientes metálicos trabados, cursor y tirador colgando"""
    d = Vector(d).normalized(); n = max(4, int((z1 - z0) / 0.022)); pts = []
    for i in range(n + 1):
        z = z0 + (z1 - z0) * i / n; pts.append(_toca(tree, (x, 0, z), d) + d * sep)
    for _ in range(12):   # la línea no copia cada arruga
        pts = [pts[0]] + [(pts[i - 1] + pts[i] * 2 + pts[i + 1]) / 4 for i in range(1, n)] + [pts[n]]
    u = Vector((0, 0, 1)).cross(d).normalized()
    baja = F(); bm = baja.bm; R = []
    for q in pts:
        R.append([bm.verts.new(q - u * ancho / 2 - d * 0.008), bm.verts.new(q - u * ancho * 0.36 + d * 0.0022), bm.verts.new(q + u * ancho * 0.36 + d * 0.0022), bm.verts.new(q + u * ancho / 2 - d * 0.008)])
    for i in range(n):
        for k in range(3): bm.faces.new((R[i][k], R[i][k + 1], R[i + 1][k + 1], R[i + 1][k]))
    zc = z1 - 0.035 if cursor is None else cursor
    def en(z):   # punto de la línea a la altura z
        t = max(0.0, min(0.9999, (z - z0) / (z1 - z0))) * n; i = int(t); return pts[i].lerp(pts[i + 1], t - i)
    alta = F(6)
    if L.TEXTURA:
        am = alta.bm; R = []
        for q in pts:   # cintas: dos tiras planas con un lomo junto a los dientes
            R.append([am.verts.new(q + u * (s * a) + d * h) for s, a, h in ((-1, ancho / 2, -0.008), (-1, ancho / 2, 0.0004), (-1, 0.004, 0.0006), (-1, 0.0034, 0.0014), (1, 0.0034, 0.0014), (1, 0.004, 0.0006), (1, ancho / 2, 0.0004), (1, ancho / 2, -0.008))])
        for i in range(n):
            for k in range(7): am.faces.new((R[i][k], R[i][k + 1], R[i + 1][k + 1], R[i + 1][k]))
        z = z0 + 0.004; k = 0
        while z < z1 - 0.004:   # dientes: abajo del cursor trabados (alternados), arriba abiertos en dos filas
            q = en(z); s = 1 if k % 2 else -1
            if z < zc: alta.caja(q + u * (s * 0.0011) + d * 0.0021, (0.0052, 0.0019, 0.0015), 0.0004, _rot(u, d), seg=1)
            else:
                ab = min(0.006, (z - zc) * 0.12)
                alta.caja(q + u * (s * (0.0022 + ab)) + d * 0.0021, (0.0034, 0.0019, 0.0015), 0.0004, _rot(u, d), seg=1)
            z += paso / 2 if z < zc else paso / 2; k += 1
        q = en(zc); r = _rot(u, d)
        alta.caja(q + d * 0.0034, (0.0105, 0.0042, 0.013), 0.0016, r, seg=2).caja(q + d * 0.006 + Vector((0, 0, 0.002)), (0.0046, 0.003, 0.006), 0.001, r, seg=1)   # cursor y su puente
        alta.caja(q + d * 0.0052 - Vector((0, 0, 0.014)), (0.0062, 0.0016, 0.021), 0.0012, r, seg=2)                                                              # tirador
        alta.toro(q + d * 0.0052 - Vector((0, 0, 0.02)), 0.0022, 0.0007, _rot(u, d, True), n=10, m=4)
        alta.caja(en(z0 + 0.003) + d * 0.002, (0.0075, 0.0022, 0.005), 0.0006, r, seg=1)                                                                           # tope de abajo
    tir = tirador or diente
    def col(p, nn):
        h = (p - en(p.z)).dot(d); a = abs((p - en(p.z)).dot(u))
        if h > 0.0042 and p.z < zc - 0.004 and abs(p.z - zc) < 0.03: return (*hexc(tir), "niquel")
        if h > 0.0012 and a < 0.008: return (*hexc(diente), "niquel")
        if hornea(nn): costura(cinta, nn, a - ancho * 0.36, u if (p - en(p.z)).dot(u) > 0 else -u, p.z, 0.0012, hilo=None)
        return (*hexc(mezcla(cinta, "#000000", 0.25 if a < 0.0045 else 0.0)), "nailon")
    return detalle(nombre, baja, alta, col, regla, mat="nailon", prio=2.6, rayo=0.01)


def _rot(u, d, plano=False):
    """giro (Euler) que pone el eje X local en u, el Y en d (afuera) y el Z en u×d... (plano=True: Z local hacia afuera, para toros y tornos)"""
    v = Vector(u).cross(Vector(d)); v = -v if v.z < 0 else v
    if plano: M = Matrix(((u.x, v.x, d.x), (u.y, v.y, d.y), (u.z, v.z, d.z)))
    else: M = Matrix(((u.x, d.x, v.x), (u.y, d.y, v.y), (u.z, d.z, v.z)))
    if M.determinant() < 0: M = Matrix(((-M[0][0], M[0][1], M[0][2]), (-M[1][0], M[1][1], M[1][2]), (-M[2][0], M[2][1], M[2][2])))
    return M.to_euler()


AFUERA = Euler((-math.pi / 2, 0, 0))   # gira un torno (eje Z) para que mire hacia afuera (Y local de un avío)


def broche_alta(f, c, r=0.006, alto=0.003, rot=None):
    """broche de presión / botón metálico: aro, hundido y domo (en la malla fina)"""
    f.torno([(r, 0), (r, alto * 0.6), (r * 0.82, alto), (r * 0.62, alto * 0.55), (r * 0.5, alto * 0.75), (r * 0.25, alto * 1.15), (0, alto * 1.25)], c, 14, rot=rot)


def bolsillo(tree, c, d, regla, w=0.085, h=0.09, fondo=0.016, color="#888888", color2=None, nombre="bolsillo", solapa=0.36, broche="#8f959a", fuelle=True, hilo="#d9cba6", mat="tela", inclin=0.0, pega=0.75):
    """bolsillo de parche con fuelle, solapa con grosor, pespunte y broche. c = punto cerca de la superficie, d = hacia afuera."""
    d = Vector(d).normalized(); h0 = tree.ray_cast(Vector(c) + d * 0.5, -d, 1.0); q = h0[0] if h0[0] is not None else Vector(c)
    if h0[0] is not None and pega:   # se apoya en la superficie (normal promediada en el ancho del bolsillo: una sola cara de la malla liviana lo dejaba torcido)
        u0 = d.cross(Vector((0, 0, 1))).normalized(); nm = Vector((0, 0, 0)); qs = []
        for a, b in ((0, 0), (-0.4, 0.3), (0.4, 0.3), (-0.4, -0.3), (0.4, -0.3)):
            hh = tree.ray_cast(Vector(c) + u0 * (a * w) + Vector((0, 0, b * h)) + d * 0.5, -d, 1.0)
            if hh[0] is not None: nm += hh[1]; qs.append((hh[0] - q).dot(d))
        if nm.length > 1e-6: d = (d * (1 - pega) + nm.normalized() * pega).normalized()
        if qs: q = q + d * (min(qs) * 0.6)   # y se hunde hasta donde la superficie se aleja
    M = marco(q, d)
    if inclin: M = M @ Matrix.Rotation(inclin, 4, "Y")
    color2 = color2 or mezcla(color, "#000000", 0.14); hs = h * solapa
    baja = F(); baja.caja((0, fondo / 2 - 0.004, -h * 0.04), (w, fondo + 0.008, h * 0.92), 0.004, seg=1)
    baja.caja((0, fondo + 0.0035, h / 2 - hs / 2 + 0.004), (w + 0.007, 0.0075, hs), 0.003, seg=1)
    baja.bm.transform(M)
    alta = F(8)
    if L.TEXTURA:
        alta.caja((0, fondo / 2 - 0.004, -h * 0.04), (w, fondo + 0.008, h * 0.92), 0.0045, seg=3)
        if fuelle:   # tabla central y fuelles a los lados
            alta.caja((0, fondo + 0.0005, -h * 0.06), (w * 0.3, 0.004, h * 0.9), 0.0018, seg=2)
            for s in (-1, 1): alta.caja((s * w * 0.5, fondo * 0.35, -h * 0.04), (0.004, fondo * 0.5, h * 0.86), 0.0015, seg=1)
        alta.caja((0, fondo + 0.0035, h / 2 - hs / 2 + 0.004), (w + 0.007, 0.0075, hs), 0.0032, seg=3)                      # solapa
        alta.caja((0, fondo + 0.0035, h / 2 + 0.002), (w + 0.007, 0.009, 0.007), 0.003, seg=2)                              # lomo de arriba (donde va cosida)
        if broche: broche_alta(alta, (0, fondo + 0.007, h / 2 - hs + 0.016), 0.0058, 0.0028, rot=AFUERA)
        alta.bm.transform(M)
    zs = h / 2 - hs + 0.004; R3 = M.to_3x3()
    def col(p, n):
        if broche and p.y > fondo + 0.006 and math.hypot(p.x, p.z - (h / 2 - hs + 0.016)) < 0.0062: return (*hexc(broche), "niquel")
        if p.y > fondo + 0.0045 and p.z > zs:                                                                               # cara de la solapa
            dd = min(w / 2 + 0.0035 - abs(p.x), p.z - zs)
            g = (0, 0, 1) if (p.z - zs) < (w / 2 + 0.0035 - abs(p.x)) else ((-1 if p.x > 0 else 1), 0, 0)
            c2 = costura(color2, n, dd - 0.0055, R3 @ Vector(g), p.x + p.z, 0.0011, hilo, 0.8, lados=(), paso=300)
            if abs(dd - 0.0055) < 0.0011 and ((p.x + p.z) * 300) % 1 < 0.66: c2 = mezcla(c2, hilo, 0.7)
            return (*hexc(c2), mat)
        cc = color
        if p.y > fondo - 0.002:                                                                                             # cara del bolsillo: pespunte del borde
            dd = min(w / 2 - abs(p.x), p.z + h * 0.5)
            if abs(dd - 0.006) < 0.001 and ((p.x + p.z) * 300) % 1 < 0.66: cc = mezcla(cc, hilo, 0.7)
            if p.z < zs: cc = mezcla(cc, "#000000", 0.3 * ss(zs - 0.012, zs, p.z))                                           # sombra bajo la solapa
        return (*hexc(cc), mat)
    return detalle(nombre, baja, alta, _local(col, M), regla, mat=mat, prio=1.7, rayo=0.012)


def hebilla(c, d, regla, w=0.056, h=0.05, metal="#8b9197", cuero="#4f3524", nombre="hebilla", doble=True, arriba=(0, 0, 1), mat="niquel", matc="cuero"):
    """hebilla de cinturón o de correa: marco de alambre grueso, hebijón, y la correa pasando por dentro con sus agujeros (arriba = a lo ancho de la correa)"""
    M = marco(c, d, arriba); g = min(0.0055, h * 0.16)
    baja = F(); baja.caja((0, 0.004, 0), (w, 0.009, h), 0.003, seg=1); baja.bm.transform(M)
    alta = F(8)
    if L.TEXTURA:
        alta.caja((0, 0.0005, 0), (w + 0.03, 0.004, h - 0.012), 0.0015, seg=1)                                             # el cinturón por dentro
        for s in (-1, 1):
            alta.cap((s * (w / 2 - g / 2), 0.0045, -h / 2 + g / 2), (s * (w / 2 - g / 2), 0.0045, h / 2 - g / 2), g / 2)
            alta.cap((-w / 2 + g / 2, 0.0045, s * (h / 2 - g / 2)), (w / 2 - g / 2, 0.0045, s * (h / 2 - g / 2)), g / 2)
        if doble: alta.cap((0.002, 0.0045, -h / 2 + g / 2), (0.002, 0.0045, h / 2 - g / 2), g * 0.42)                       # travesaño
        alta.cap((0.002, 0.0062, 0), (w / 2 - 0.002, 0.0072, 0), 0.0021, 0.0016)                                           # hebijón
        for x in (-0.014, 0.012): alta.cil((x - 0.004, 0.002, 0), (x - 0.004, 0.0031, 0), 0.0026)
        alta.bm.transform(M)
    def col(p, n):
        if p.y > 0.0028: return (*hexc(metal), mat)
        cc = cuero
        for x in (-0.018, 0.008):
            r = math.hypot(p.x - x, p.z)
            if r < 0.0024: cc = "#0c0a08"
            elif r < 0.0036: return (*hexc(metal), mat)                                                                     # ojetillo
        if abs(abs(p.z) - (h / 2 - 0.0105)) < 0.0009 and (p.x * 300) % 1 < 0.66: cc = mezcla(cc, "#d9cba6", 0.6)
        return (*hexc(cc), matc) if matc else cc
    return detalle(nombre, baja, alta, _local(col, M), regla, mat=mat, prio=2.2, rayo=0.012)


def botones(tree, pts, regla, d=(0, 1, 0), r=0.0085, color="#2a2c2e", nombre="boton", mat="plastico", ojal=None):
    """botones cosidos de cuatro agujeros con reborde (malla fina) sobre un disco simple"""
    baja = F(8); alta = F(8); C = []
    for c in pts:
        q = _toca(tree, c, d) + Vector(d).normalized() * 0.001; M = marco(q, d); C.append(M.inverted())
        b = F(8); b.torno([(r, 0), (r, 0.003), (r * 0.6, 0.0042), (0, 0.0042)], (0, 0, 0), 12, rot=AFUERA); b.bm.transform(M); baja._une(b.bm)
        if L.TEXTURA:
            a = F(8); a.torno([(r, 0), (r, 0.0026), (r * 0.9, 0.0038), (r * 0.72, 0.0034), (r * 0.62, 0.0022), (0, 0.0022)], (0, 0, 0), 20, rot=AFUERA)
            a.bm.transform(M); alta._une(a.bm)
    def col(p, n):
        for Mi in C:
            l = Mi @ p
            if abs(l.y) < 0.02 and math.hypot(l.x, l.z) < r * 1.2:
                for sx in (-1, 1):
                    for sz in (-1, 1):
                        if math.hypot(l.x - sx * r * 0.22, l.z - sz * r * 0.22) < r * 0.11: return (*hexc("#0b0b0c"), mat)
                if abs(abs(l.x) - abs(l.z)) < r * 0.07 and max(abs(l.x), abs(l.z)) < r * 0.3: return (*hexc("#d9cba6"), "tela")   # hilo en cruz
                break
        return (*hexc(color), mat)
    return detalle(nombre, baja, alta, col, regla, mat=mat, prio=2.4, rayo=0.01)
