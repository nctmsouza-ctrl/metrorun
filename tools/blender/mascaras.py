# Metrorunners · tools/blender/mascaras.py — máscaras de gas y respiradores de cada vocación (personajes v8). Lo llama personajes.py.
# Cada máscara se arma con las mismas piezas de taller: cuerpo de goma con labio de sellado (blando), yugo rígido con válvula de exhalación,
# cartuchos/filtros roscados con estrías y rejilla, arnés de correas elásticas con hebillas y remaches.
# Las piezas rígidas llevan DOS mallas: la fina (todo el detalle modelado → se hornea como relieve, desgaste y mugre en la textura)
# y la de juego (pocas caras, hecha a mano: no se deja al reductor automático, que deshace las piezas chicas).
import math
import bmesh
from mathutils import Vector, Euler, Matrix, noise
import personaje_lib as L
from personaje_lib import F, blando, duro, rigido, r_fijo, ss, mezcla, hexc, arbol

PI = math.pi
PRIO = 3.0
L.MATS.update({"malla": (0.36, 0.9), "carbon": (0.85, 0.0), "fieltro": (0.97, 0.0), "elastico": (0.9, 0.0)})


def _fx_malla(loc, nh, base, k, rug, met, curv, ao):   # malla de alambre tejido: cada cruce es un bulto
    f = 2 * PI / 0.0030; a = math.sin(loc.x * f) ; b = math.sin(loc.z * f)
    return base, k * (0.8 + 0.35 * max(0.0, a * b)), rug, met, nh + Vector((math.cos(loc.x * f) * b, 0, a * math.cos(loc.z * f))) * 0.4


def _fx_elastico(loc, nh, base, k, rug, met, curv, ao):   # cinta elástica: grano de tejido fino
    return base, k * (1 + 0.1 * noise.noise(loc * 900.0)), rug, met, nh + noise.noise_vector(loc * 1400.0) * 0.12


def _fx_fieltro(loc, nh, base, k, rug, met, curv, ao):    # prefiltro de fibra: superficie afelpada
    return base, k * (1 + 0.12 * noise.noise(loc * 500.0)), rug, met, nh + noise.noise_vector(loc * 700.0) * 0.16


def _fx_silicona(loc, nh, base, k, rug, met, curv, ao):   # goma moldeada: lisa, con brillo suave en los cantos
    return base, 0.5 + 0.5 * k, rug - 0.12 * max(0.0, curv), met, nh


L.MAT_FX.update({"malla": _fx_malla, "elastico": _fx_elastico, "fieltro": _fx_fieltro, "silicona": _fx_silicona, "goma": _fx_silicona})


# ------------------------------------------------------------------ taller
def _marco(c, d, arriba=(0, 0, 1)):
    """matriz local → mundo: Z local = d (hacia afuera), Y local ≈ arriba, origen en c"""
    z = Vector(d).normalized(); x = Vector(arriba).cross(z)
    if x.length < 1e-4: x = Vector((1, 0, 0))
    x.normalize(); y = z.cross(x)
    M = Matrix((x, y, z)).transposed().to_4x4(); M.translation = Vector(c); return M


def monta(nombre, alta, baja, M, color, mat, prio=PRIO, rayo=0.006, hueso="head"):
    """pieza rígida de dos mallas (fina para hornear, liviana para el juego), armadas en coordenadas locales y puestas con M.
    color(p_local, n) puede devolver (r, g, b, "material")."""
    for f in (alta, baja):
        bmesh.ops.transform(f.bm, matrix=M, verts=f.bm.verts)
        bmesh.ops.triangulate(f.bm, faces=f.bm.faces[:]); bmesh.ops.recalc_face_normals(f.bm, faces=f.bm.faces); f.bm.normal_update()
    Mi = M.inverted()
    col = (lambda p, n: color(Mi @ p, n)) if callable(color) else color
    if not L.TEXTURA: alta.bm.free()
    p = L.Parte(nombre, baja.bm, col, r_fijo(hueso), True, mat, alta.bm if L.TEXTURA else None, prio); p.cantos = True; p.rayo = rayo
    L.PARTES.append(p); return p


def _toca(tree, c, d, lejos=0.3):
    c, d = Vector(c), Vector(d).normalized(); h = tree.ray_cast(c + d * lejos, -d, lejos * 2)
    return h[0] if h[0] is not None else c


def _tira(f, pts, nors, ancho, grosor):
    """cinta plana que pasa por pts; nors = hacia afuera en cada punto"""
    bm = f.bm; R = []; n = len(pts)
    for i in range(n):
        tg = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized(); u = nors[i].cross(tg).normalized() * (ancho / 2); o = nors[i] * grosor
        R.append([bm.verts.new(pts[i] - u), bm.verts.new(pts[i] + u), bm.verts.new(pts[i] + u + o), bm.verts.new(pts[i] - u + o)])
    for i in range(n - 1):
        for k in range(4): bm.faces.new((R[i][k], R[i][(k + 1) % 4], R[i + 1][(k + 1) % 4], R[i + 1][k]))
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1]); return f


def _vuelta(tree, c, eje, ref, a0, a1, n=22, sep=0.0015, rmax=0.3, ancho=0.012):
    """puntos de una correa que rodea la cabeza apoyada en la superficie (cabeza y pelo): devuelve (puntos, normales)"""
    c, eje, ref = Vector(c), Vector(eje).normalized(), Vector(ref).normalized(); dirs, rad = [], []
    for i in range(n + 1):
        d = Matrix.Rotation(a0 + (a1 - a0) * i / n, 3, eje) @ ref; r = 0.0
        for o in (-0.5, 0, 0.5):
            h = tree.ray_cast(c + eje * (o * ancho) + d * rmax, -d, rmax)
            if h[0] is not None: r = max(r, rmax - h[3])
        dirs.append(d); rad.append(r)
    for _ in range(2):
        q = rad[:]
        for i in range(n + 1): rad[i] = max(q[i], (q[max(0, i - 1)] + q[i] + q[min(n, i + 1)]) / 3)
    return [c + d * (r + sep) for d, r in zip(dirs, rad)], dirs


def cartucho(R, Lg, cuello=0.011, estrias=28, tipo="rejilla", nb=18):
    """filtro roscado, eje Z local de la rosca (z<0) a la cara de afuera (z=Lg). tipo: rejilla (aros y rayos), disco (P100 plano, nervios radiales), prefiltro (tapa lisa con retenedor)"""
    a = F(12)
    def flu(p):
        if 0.0035 < p.z < Lg - 0.0045 and estrias:
            g = max(0.0, math.cos(math.atan2(p.y, p.x) * estrias)) ** 2; k = 1 - 0.035 * g
            return (p.x * k, p.y * k, p.z)
        return p
    a.torno([(0, 0), (R * 0.86, 0), (R, 0.0025), (R, Lg - 0.003), (R * 0.965, Lg), (R * 0.82, Lg), (R * 0.8, Lg - 0.002), (0, Lg - 0.002)], n=estrias * 4 if estrias else 56, deforma=flu)
    a.torno([(0, -0.009), (cuello, -0.009), (cuello * 1.25, -0.0015), (cuello * 1.25, 0.0005), (0, 0.0005)], n=24)                      # cuello de la rosca
    for z in (-0.0035, -0.0055, -0.0075): a.toro((0, 0, z), cuello * 1.02, 0.0011, n=24, m=6)                                        # hilos
    a.toro((0, 0, 0.0032), R * 1.0, 0.0011, n=48, m=6).toro((0, 0, Lg - 0.0042), R * 1.0, 0.0011, n=48, m=6)                         # cordones del cuerpo
    zf = Lg - 0.002
    if tipo == "rejilla":
        for fr in (0.25, 0.44, 0.63): a.toro((0, 0, zf + 0.0004), R * fr, 0.0012, n=40, m=6)
        for i in range(8):
            an = i * PI / 4; a.caja((math.cos(an) * R * 0.45, math.sin(an) * R * 0.45, zf + 0.0006), (R * 0.62, 0.0022, 0.0018), 0.0005, Euler((0, 0, an)))
        a.torno([(R * 0.16, zf), (R * 0.16, zf + 0.0022), (R * 0.11, zf + 0.003), (0, zf + 0.003)], n=16)
    elif tipo == "disco":
        for i in range(16):
            an = i * PI / 8; a.caja((math.cos(an) * R * 0.5, math.sin(an) * R * 0.5, zf + 0.0004), (R * 0.52, 0.0018, 0.0016), 0.0005, Euler((0, 0, an)))
        a.torno([(R * 0.24, zf), (R * 0.24, zf + 0.002), (R * 0.19, zf + 0.0028), (0, zf + 0.0028)], n=20)
        a.toro((0, 0, zf + 0.0003), R * 0.74, 0.001, n=40, m=6)
    else:   # prefiltro: almohadilla de fibra sujeta por un retenedor de aro con cuatro pestañas
        a.torno([(0, zf), (R * 0.76, zf), (R * 0.74, zf + 0.0014), (0, zf + 0.0018)], n=32)
        a.toro((0, 0, Lg + 0.0006), R * 0.9, 0.0022, n=48, m=8)
        for i in range(4):
            an = i * PI / 2 + PI / 4; a.caja((math.cos(an) * R * 0.98, math.sin(an) * R * 0.98, Lg - 0.004), (0.0045, 0.008, 0.01), 0.001, Euler((0, 0, an)))
    b = F(8); b.torno([(0, -0.009), (cuello, -0.009), (cuello * 1.2, 0), (R, 0.0012), (R, Lg - 0.0025), (R * 0.93, Lg + 0.0006), (0, Lg + 0.0006)], n=nb)
    return a, b


def color_cartucho(R, Lg, cuerpo, fondo="#16181b", barra=None, etiqueta=None, tipo="rejilla", mat="plastico", fibra="#e9e6dc", salp=None):
    zf = Lg - 0.002
    def c(p, n):
        r = math.hypot(p.x, p.y)
        if p.z < 0.0003: return (*hexc("#2a2c2f"), "plastico")
        if r < R * 0.81 and p.z > zf - 0.0008:
            if tipo == "prefiltro":
                col = (*mezcla(fibra, "#8a8478", 0.35 * max(0.0, noise.noise(p * 260.0)) + 0.3 * ss(0.3, 0.8, r / R)), "fieltro")
            elif p.z > zf + 0.0009: col = (*hexc(barra or cuerpo), mat)
            else: col = (*hexc(fondo), "carbon")
        else:
            col = hexc(cuerpo)
            if etiqueta and r > R * 0.9 and abs(p.z - Lg * 0.52) < Lg * 0.2:     # banda de la etiqueta: color de clase del filtro, con letras chicas
                col = hexc(etiqueta); u = math.atan2(p.y, p.x) * R
                if abs(p.z - Lg * 0.52) < Lg * 0.07 and int(u * 420) % 3 and int(u * 60) % 4: col = mezcla(etiqueta, "#101214", 0.75)
                if abs(abs(p.z - Lg * 0.52) - Lg * 0.2) < 0.0006: col = mezcla(etiqueta, "#000000", 0.5)
            col = (*col, mat)
        if salp:
            s = salp(p)
            if s: col = (*hexc(s), "plastico")
        return col
    return c


def valvula(Rv, alto=0.0095, nb=10):
    """válvula de exhalación con tapa de lamas, eje Z local hacia afuera"""
    a = F(12)
    a.torno([(0, 0), (Rv * 1.12, 0), (Rv * 1.12, 0.002), (Rv, 0.003), (Rv, alto * 0.62), (Rv * 0.93, alto * 0.82), (Rv * 0.72, alto * 0.82), (Rv * 0.7, alto * 0.66), (0, alto * 0.66)], n=40)
    for i in (-2, -1, 0, 1, 2):
        w = 2 * Rv * 0.68 * math.sqrt(max(0.05, 1 - (i * 0.3) ** 2)); a.caja((0, i * Rv * 0.3, alto * 0.78), (w, Rv * 0.17, alto * 0.3), 0.0005, Euler((0.5, 0, 0)))   # lamas inclinadas
    a.toro((0, 0, 0.0022), Rv * 1.12, 0.0009, n=36, m=6)
    b = F(8); b.torno([(0, 0), (Rv * 1.12, 0), (Rv * 1.05, alto * 0.45), (Rv * 0.9, alto * 0.86), (0, alto * 0.86)], n=nb)
    return a, b


def color_valvula(Rv, alto, cuerpo, fondo="#101113", lama=None, mat="plastico"):
    def c(p, n):
        r = math.hypot(p.x, p.y)
        if r < Rv * 0.71 and p.z < alto * 0.7: return (*hexc(fondo), "goma")
        if r < Rv * 0.72: return (*hexc(lama or cuerpo), mat)
        return (*hexc(cuerpo), mat)
    return c


def yugo(w, h, g=0.011, orejas=True, ranuras=False):
    """tapa rígida central, ovalada y abombada (porta la válvula). Local: X ancho, Y alto, Z hacia afuera. ranuras = rejilla de lamas al frente"""
    R = w / 2; e = (1, h / w)
    a = F(10); a.torno([(0, -0.003), (R, -0.003), (R, g * 0.3), (R * 0.95, g * 0.56), (R * 0.84, g * 0.76), (R * 0.66, g * 0.88), (0, g * 0.92)], n=64, esc=e)
    a.toro((0, 0, g * 0.3), R, 0.0012, None, (1, h / w, 1), n=64, m=6)                                        # cordón del canto
    for sx in (-1, 1):
        a.torno([(0, 0), (0.0023, 0), (0.0023, 0.0012), (0, 0.0012)], (sx * R * 0.78, 0, g * 0.74), 12, rot=Euler((0, sx * 0.5, 0)))   # tornillos
        if orejas: a.caja((sx * (R + 0.002), 0, g * 0.05), (0.008, h * 0.42, g * 0.5), 0.0015)                # pestaña de cierre
    if ranuras:
        for i in (-2, -1, 0, 1, 2):
            ww = 2 * R * 0.5 * math.sqrt(max(0.1, 1 - (i * 0.36) ** 2)); a.caja((0, i * h * 0.105, g * 0.9), (ww, h * 0.06, g * 0.22), 0.0006, Euler((0.45, 0, 0)))
    b = F(6); b.torno([(0, -0.003), (R * 1.02, -0.003), (R * 1.02, g * 0.34), (R * 0.84, g * 0.8), (0, g * 0.95)], n=14, esc=e)
    return a, b


def color_yugo(w, h, g, cuerpo, mat="plastico", metal="#9aa0a6", salp=None, ranuras=False, fondo="#111214"):
    R = w / 2
    def c(p, n):
        col = (*hexc(cuerpo), mat)
        for sx in (-1, 1):
            d = math.hypot(p.x - sx * R * 0.78, p.y)
            if d < 0.0024 and p.z > g * 0.5: col = (*hexc("#1a1b1d" if abs(p.y) < 0.0004 else metal), "acero")   # tornillo con ranura
        if ranuras and math.hypot(p.x / (R * 0.56), p.y / (h * 0.3)) < 1 and p.z < g * 0.93: col = (*hexc(fondo), "carbon")
        if salp:
            s = salp(p)
            if s: col = (*hexc(s), "plastico")
        return col
    return c


def hebilla():
    """pasador de correa: marco de alambre plano con travesaño. Local: X a lo largo de la correa, Y ancho, Z afuera"""
    a = F(6)
    for sy in (-1, 1): a.caja((0, sy * 0.0085, 0.0012), (0.016, 0.0022, 0.0024), 0.0008)
    for x in (-0.007, 0.0, 0.007): a.caja((x, 0, 0.0012 + (0.0008 if x == 0 else 0)), (0.0022, 0.019, 0.0024), 0.0008)
    b = F(6); b.caja((0, 0, 0.0012), (0.0165, 0.0195, 0.0032), 0.0, seg=1)
    return a, b


def color_hebilla(metal, cinta):
    def c(p, n):
        if abs(p.y) < 0.0072 and min(abs(p.x - x) for x in (-0.007, 0.0, 0.007)) > 0.0013 and p.z < 0.0022: return (*hexc(mezcla(cinta, "#000000", 0.25)), "elastico")
        return (*hexc(metal), "acero")
    return c


def color_correa(c0, eje, base, lista=None, borde=0.3, ancho=0.012):
    """elástico: orillas más oscuras, canalé a lo largo y una lista de color al centro"""
    c0, eje = Vector(c0), Vector(eje).normalized()
    def c(p, n):
        v = (p - c0).dot(eje) / (ancho / 2); col = hexc(base)
        if lista and abs(v) < 0.22: col = hexc(lista)
        if abs(v) > 0.8: col = mezcla(col, "#000000", borde)
        return (*col, "elastico")
    return c


def _cabeza_tree():
    return arbol([p for p in L.PARTES if p.nombre in ("cabeza", "pelo")])


def cuerpo_goma(tree, color, mat="goma", esc=1.0, hocico=1.0, tris=400, nombre="mascara", extra=None, labio=None, menton=1.0):
    """pieza facial de goma: copa sobre nariz y boca, con el labio de sellado apoyado en la cara (sube al puente de la nariz, baja bajo el mentón)"""
    f = F(14)
    f.esf((0, 0.064, 1.421), (0.054 * esc, 0.05, 0.047)).cap((0, 0.088, 1.462), (0, 0.108, 1.436), 0.0135, 0.025 * hocico).esf((0, 0.099, 1.451), (0.02, 0.0215, 0.02))
    f.esf((0, 0.094 + 0.006 * hocico, 1.416), (0.035 * hocico, 0.024 * hocico + 0.004, 0.033 * hocico)).esf((0, 0.06, 1.384), (0.04 * esc, 0.036, 0.022 * menton))
    pts = []; NL = 44
    for i in range(NL):   # labio: sigue el contacto con la cara, del puente de la nariz a debajo del mentón
        t = i * 2 * PI / NL; cz = math.cos(t); x = 0.054 * esc * math.sin(t) * (1 - 0.6 * max(0.0, cz) ** 1.5); z = 1.418 + (0.05 if cz > 0 else 0.046 * menton) * cz
        q = _toca(tree, (x, 0.0, z), (0, 1, 0.05)); pts.append(Vector((x, max(q.y, 0.03) + 0.0055, z)))
    for _ in range(2): pts = [(pts[i - 1] + pts[i] * 2 + pts[(i + 1) % NL]) / 4 for i in range(NL)]
    for i in range(NL): f.cap(pts[i] - Vector((0, 0.004, 0)), pts[(i + 1) % NL] - Vector((0, 0.004, 0)), 0.005, 0.005)   # relleno bajo el labio
    # labio de sellado: pestaña barrida a lo largo del contacto (pieza propia, lisa: el reductor de mallas la dejaba a mordiscos)
    g = F(); bm = g.bm; rings = []; cen = Vector((0, 0.06, 1.418)); K = 6
    for i in range(0, NL, 2):
        pt = pts[i]; tg = (pts[(i + 2) % NL] - pts[i - 2]).normalized(); u = (pt - cen); u -= tg * u.dot(tg); u.normalize(); v = tg.cross(u)
        rings.append([bm.verts.new(pt + u * (0.0078 * math.cos(k * 2 * PI / K)) + v * (0.0052 * math.sin(k * 2 * PI / K))) for k in range(K)])
    for i in range(len(rings)):
        A, B = rings[i], rings[(i + 1) % len(rings)]
        for k in range(K): bm.faces.new((A[k], A[(k + 1) % K], B[(k + 1) % K], B[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if extra: extra(f)
    lab = hexc(labio or mezcla(color, "#ffffff", 0.1))
    def col(p, n):
        c = color(p, n) if callable(color) else hexc(color)
        if len(c) == 4: return c
        dmin = min((p - q).length for q in pts)
        if dmin < 0.0068: c = lab
        d = math.hypot(p.x / (0.036 * hocico), (p.z - 1.416) / (0.034 * hocico))
        if p.y > 0.085 and abs(d - 1.0) < 0.035: c = mezcla(c, "#000000", 0.3)                                 # línea de molde alrededor del hocico
        return (*hexc(c), mat)
    duro("labioM", g, (*lab, mat), r_fijo("head"), liso=True, mat=mat, prio=PRIO * 0.7)
    return blando(nombre, f, col, r_fijo("head"), tris=tris, voxel=0.0026, suav=3, mat=mat, prio=PRIO * 0.8)


def arnes(tree, anclas, base, lista=None, metal="#9aa0a6", zbaja=1.409, alta=True, a0=44, ancho=0.012, n=16, incl=0.16):
    """correas: una baja que rodea la nuca y una alta que sube a la coronilla; cada punta va a su ancla en el yugo con una hebilla.
    anclas = {(lado, 'b'|'a'): punto} en el mundo."""
    vueltas = [("b", (0, -0.004, zbaja), Vector((0, -math.sin(incl), math.cos(incl))), Vector((0, math.cos(incl), math.sin(incl))), a0, n)]
    if alta:
        d = Vector((0, -0.66, 0.75)); vueltas.append(("a", (0, -0.012, 1.492), Vector((1, 0, 0)).cross(d), -d, 47, max(10, n - 6)))
    for k, c, eje, ref, ang, nn in vueltas:
        pts, nors = _vuelta(tree, c, eje, ref, math.radians(ang), math.radians(360 - ang), nn, ancho=ancho)
        f = F(); _tira(f, pts, nors, ancho, 0.0024)
        for s, i in ((1, 0), (-1, -1)):
            an = anclas.get((s, k))
            if an is None: continue
            an = Vector(an); p0 = pts[i]; nr = nors[i]; mid = (p0 + an) / 2 + nr * 0.004
            seq = [an, mid, p0]; _tira(f, seq, [nr, nr, nr] if s > 0 else [nr, nr, nr], ancho, 0.0024)
            x = (p0 - an).normalized(); M = _marco(mid + nr * 0.0022, nr, x.cross(nr) * -1)
            a, b = hebilla(); monta("hebillaM", a, b, M, color_hebilla(metal, base), "acero", prio=PRIO * 0.8, rayo=0.004)
        bmesh.ops.recalc_face_normals(f.bm, faces=f.bm.faces)
        duro("correaM", f, color_correa(c, eje, base, lista, ancho=ancho), r_fijo("head"), liso=False, mat="elastico", prio=2.3)


def salpicado(cols, sem=0.0, dens=0.3, esc=70.0):
    """gotas y salpicones de pintura (en coordenadas del mundo)"""
    def s(p):
        for i, c in enumerate(cols):
            v = noise.noise(p * esc + Vector((sem + i * 7.3, i * 3.1, 1.7 * i)))
            if v > 0.5 - dens * 0.4 + 0.1 * i: return c
        return None
    return s


def respirador(goma, mat_goma="goma", yg=None, val=None, filtros=None, correa="#2a2c30", lista=None, metal="#9aa0a6", esc=1.0, hocico=1.0, salp=None, alta=True,
               zbaja=1.409, labio=None, hombros=True):
    """arma un respirador de media cara. yg = dict(w, h, g, color[, mat]) · val = dict(R, color[, lama, pos, dir]) · filtros = dict(R, L, tipo, color, ...)."""
    tree = _cabeza_tree()
    gcol = goma
    if salp:
        def gcol(p, n, g=goma):
            s = salp(p); return (*hexc(s), "plastico") if s else hexc(g)
    def ext(f):
        if filtros and hombros:
            for s in (-1, 1): f.cap((s * 0.03, 0.09, 1.412), (s * 0.05, 0.1, 1.409), 0.019, 0.016)             # hombros de goma donde entra cada filtro
    cuerpo_goma(tree, gcol, mat_goma, esc, hocico, extra=ext, labio=labio or mezcla(goma, "#ffffff", 0.1))
    frente = 0.094 + 0.006 * hocico + 0.024 * hocico + 0.004
    D = Vector((0, 1, -0.1)).normalized()
    anclas = {}
    for s in (-1, 1):   # las correas salen de la goma, por detrás de los filtros
        anclas[(s, "a")] = _toca(tree, (s * 0.05 * esc, 0.0, 1.44), (0, 1, 0)) + Vector((s * 0.004, 0.006, 0)); anclas[(s, "b")] = _toca(tree, (s * 0.05 * esc, 0.0, 1.398), (0, 1, 0)) + Vector((s * 0.004, 0.008, 0))
    if yg:
        w, h, g = yg["w"], yg["h"], yg.get("g", 0.011); C = Vector((0, frente - g * 0.5, 1.416)); M = _marco(C, D)
        sw = (lambda q, M=M: salp(M @ q)) if salp else None
        a, b = yugo(w, h, g, yg.get("orejas", True), yg.get("ranuras", False))
        monta("yugo", a, b, M, color_yugo(w, h, g, yg["color"], yg.get("mat", "plastico"), metal, sw, yg.get("ranuras", False)), yg.get("mat", "plastico"))
        vc = C + D * (g * 0.86)
    else: vc = Vector((0, frente - 0.002, 1.416))
    if val:
        Rv = val["R"]; al = val.get("alto", 0.0095)
        for pos, dr in val.get("donde", [(vc, D)]):
            a, b = valvula(Rv, al); monta("valvulaM", a, b, _marco(pos, dr), color_valvula(Rv, al, val["color"], lama=val.get("lama"), mat=val.get("mat", "plastico")), val.get("mat", "plastico"))
    if filtros:
        R, Lg = filtros["R"], filtros["L"]
        for s in (-1, 1):
            d = Vector(filtros.get("dir", (0.8, 0.56, -0.14))); d.x *= s; d.normalize()
            c = Vector(filtros.get("pos", (0.05, 0.098, 1.409))); c.x *= s
            M = _marco(c + d * 0.009, d)
            sw = (lambda q, M=M: salp(M @ q)) if salp else None
            a, b = cartucho(R, Lg, filtros.get("cuello", 0.0115), filtros.get("estrias", 28), filtros.get("tipo", "rejilla"))
            monta("filtro" + ("R" if s > 0 else "L"), a, b, M, color_cartucho(R, Lg, filtros["color"], barra=filtros.get("barra"), etiqueta=filtros.get("etiqueta"), tipo=filtros.get("tipo", "rejilla"),
                                                                              mat=filtros.get("mat", "plastico"), fibra=filtros.get("fibra", "#e9e6dc"), salp=sw), filtros.get("mat", "plastico"))
    arnes(tree, anclas, correa, lista, metal, zbaja=zbaja, alta=alta)
    return tree, anclas, frente


# ------------------------------------------------------------------ vocaciones
def ingeniero():
    """máscara industrial: goma gris oscura, yugo negro con válvula central y dos cartuchos grandes roscados con banda amarilla"""
    respirador("#3d4146", yg=dict(w=0.054, h=0.042, g=0.012, color="#22252a"), val=dict(R=0.0145, color="#2e3238", lama="#3c4148"),
               filtros=dict(R=0.031, L=0.03, color="#5b6068", barra="#7a808a", etiqueta="#c99a2e", pos=(0.052, 0.099, 1.408), dir=(0.84, 0.5, -0.16)), correa="#383c41", lista="#c99a2e")


def medica():
    """media máscara clínica: silicona clara, discos P100 rosados de perfil bajo y válvula blanca"""
    respirador("#bcd3cf", "silicona", yg=dict(w=0.046, h=0.036, g=0.01, color="#e9ecea"), val=dict(R=0.013, color="#f1f3f0", lama="#cfd6d2"),
               filtros=dict(R=0.034, L=0.014, tipo="disco", color="#d9739f", barra="#f0c3d6", etiqueta=None, estrias=0, pos=(0.05, 0.097, 1.408), dir=(0.74, 0.64, -0.12)),
               correa="#e4e6df", lista="#2f8f63", labio="#d6e6e2")


def atleta():
    """respirador deportivo: bajo y fino, dos válvulas chicas a los lados, frente con rejilla, elástico naranja"""
    O = "#ee7422"
    tree, anclas, fr = respirador("#2c3035", yg=dict(w=0.046, h=0.03, g=0.008, color="#3a3f45", orejas=False, ranuras=True), hocico=0.78, esc=0.96,
                                  val=dict(R=0.0125, alto=0.0075, color="#3a3f45", lama=O, donde=[(Vector((s * 0.04, 0.097, 1.408)), Vector((s * 0.72, 0.68, -0.1))) for s in (-1, 1)]),
                                  correa="#2a2e33", lista=O, alta=False)


def grafitera():
    """respirador de pintor: cartuchos de carbón con prefiltro de fibra y retenedor, todo salpicado de pintura"""
    sp = salpicado(["#c2358f", "#e2e0d6", "#3aa6a0", "#e0b23a"], 4.0, 0.34, 85.0)
    respirador("#34373d", yg=dict(w=0.048, h=0.038, g=0.011, color="#4b4e58"), val=dict(R=0.014, color="#4b4e58", lama="#2a2c31"),
               filtros=dict(R=0.029, L=0.025, tipo="prefiltro", color="#2a2c31", etiqueta="#c2358f", pos=(0.051, 0.098, 1.408), dir=(0.8, 0.56, -0.14)), correa="#e2e0d6", lista="#c2358f", salp=sp)


def cantante():
    """máscara de escenario: copa negra con bola de micrófono al frente (malla de alambre con su aro), dos válvulas chicas y correas"""
    K, Fc = "#1f2125", "#c2478f"
    tree, anclas, fr = respirador(K, hocico=0.95, val=dict(R=0.0125, alto=0.008, color="#2c2f34", lama=Fc, donde=[(Vector((s * 0.044, 0.094, 1.404)), Vector((s * 0.8, 0.58, -0.15))) for s in (-1, 1)]),
                                  correa=K, lista=Fc)
    R = 0.029; C = Vector((0, fr - 0.012, 1.417)); M = _marco(C, (0, 1, -0.08))
    a = F(24); a.casquete((0, 0, 0), (R, R, R * 0.86), z0=0.0)
    a.toro((0, 0, 0.0005), R * 1.02, 0.0034, n=48, m=8).toro((0, 0, R * 0.42), R * 0.925, 0.0019, n=48, m=8)                              # aro de la base y aro del ecuador
    for i in range(6):
        an = i * PI / 3; a.torno([(0, 0), (0.0019, 0), (0.0019, 0.0009), (0, 0.0009)], (math.cos(an) * R * 1.02, math.sin(an) * R * 1.02, 0.0036), 8)
    b = F(10); b.casquete((0, 0, 0), (R * 1.03, R * 1.03, R * 0.88), z0=0.0); b.torno([(R * 1.12, -0.003), (R * 1.14, 0.003), (R * 1.03, 0.0045)], n=10)
    def col(p, n):
        r = math.hypot(p.x, p.y)
        if p.z < 0.0052 and r > R * 0.9:
            for i in range(6):
                an = i * PI / 3
                if math.hypot(p.x - math.cos(an) * R * 1.02, p.y - math.sin(an) * R * 1.02) < 0.002 and p.z > 0.003: return (*hexc("#b9bec4"), "acero")
            return (*hexc(Fc), "plastico")
        if abs(p.z - R * 0.42) < 0.0024 and r > R * 0.86: return (*hexc("#8d9399"), "acero")
        w = M @ p; f = PI / 0.0042   # malla de alambre: hilos de acero oscuro y huecos negros (antes dominaba el hilo claro y la bola se leía blanca)
        return (*hexc("#737a81" if (abs(math.sin(w.x * f)) < 0.42 or abs(math.sin(w.z * f)) < 0.42) else "#0d0e10"), "malla")
    monta("rejillaMic", a, b, M, col, "malla", prio=PRIO * 1.1)


def veterinario():
    """media máscara de goma café bajo el pañuelo de arriero: solo asoman, a cada lado y por debajo de la banda, los dos cartuchos verde oliva"""
    respirador("#4a3d32", hocico=0.5, esc=0.94, hombros=False,
               filtros=dict(R=0.025, L=0.026, color="#5d6447", barra="#7a8262", etiqueta="#d6cbae", pos=(0.05, 0.072, 1.39), dir=(0.9, 0.36, -0.24), mat="plastico"),
               correa="#4f3524", alta=False, zbaja=1.4)


def mascara(voc):
    """arma las piezas de la vocación 'voc' sobre la cabeza (medidas de modelado, antes del ajuste CV_CABEZA)"""
    fn = VOC.get(voc)
    if fn: fn()


VOC = {"ingeniero": ingeniero, "medica": medica, "atleta": atleta, "grafitera": grafitera, "cantante": cantante, "veterinario": veterinario}
