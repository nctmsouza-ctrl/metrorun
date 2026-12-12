# Metrorunners · tools/blender/gafas.py — gafas, antiparras y visores de cada vocación (personajes v8). Lo llama personajes.py.
# Cada par se arma con: marco rígido con todo el detalle (rigido(): el relieve se hornea), junta de espuma o goma contra la cara,
# lente aparte (piezas "cristal…", material "cristal": en el juego va transparente con tinte y reflejo del entorno), un fondo oscuro
# mate detrás del lente (nunca se ven ojos), correa elástica tejida con hebillas y pasadores, tornillos y ventilaciones.
# Medidas de modelado (antes de CV_CABEZA): ojos en (±0.034, 0.072, 1.4735); X = derecha, Y = frente, Z = arriba.
import math
from mathutils import Vector, Euler, Matrix, Quaternion, noise
import bmesh
import personaje_lib as L
from personaje_lib import F, blando, duro, rigido, r_fijo, ss, mezcla, hexc

PI = math.pi
RXF, RYF, CYF = 0.086, 0.107, -0.004   # elipse que envuelve la cara a la altura de los ojos (d = 0: ras de las cejas)
CAB = r_fijo("head")
ACERO, LATON, NEGRO = "#8d9399", "#b08a3c", "#1c1e21"

L.MATS.update({"espuma": (1.0, 0.0), "acetato": (0.32, 0.0)})   # acetato: plástico liso y brillante de montura, sin cantos blanqueados


def _tejido(loc, nh, base, k, rug, met, curv, ao):
    """elástico tejido: canales a lo largo de la correa (alrededor de la cabeza) y trama fina cruzada"""
    a = math.atan2(loc.x, loc.y + 0.01) * 0.1; c1 = math.sin(loc.z * 3900.0); c2 = math.sin(a * 5200.0 + 1.5 * math.sin(loc.z * 3900.0))
    k *= 1 + 0.16 * c1 + 0.07 * c2
    nh = nh + Vector((0, 0, 0.28 * math.cos(loc.z * 3900.0))) + Vector((loc.y, -loc.x, 0)).normalized() * (0.1 * c2)
    return base, k, min(1.0, rug + 0.05 * c1), met, nh


def _espuma(loc, nh, base, k, rug, met, curv, ao):
    g = noise.noise(loc * 900.0); g2 = noise.noise(loc * 2300.0)
    return base, k * (1 + 0.16 * g + 0.1 * g2), 1.0, 0.0, nh + noise.noise_vector(loc * 1400.0) * 0.22


L.MAT_FX["tejido"] = _tejido
L.MAT_FX["espuma"] = _espuma


def S(a, z, d=0.0):
    """punto sobre la elipse de la cara: a = ángulo desde el frente (+ hacia la derecha), d = cuánto se separa hacia afuera"""
    return Vector((math.sin(a) * (RXF + d), CYF + math.cos(a) * (RYF + d), z))


def ang(p): return math.atan2(p.x * (RYF / RXF), p.y - CYF)


def marco_local(tan, fuera):
    """giro que lleva X a 'tan', Y a 'fuera' y Z a su perpendicular (para cajas pegadas a una superficie)"""
    t = Vector(tan).normalized(); o = Vector(fuera).normalized(); u = t.cross(o).normalized(); o = u.cross(t)
    return Matrix((t, o, u)).transposed().to_euler()


class Contorno:
    """borde del lente de una pieza, dibujado sobre la elipse de la cara: superelipse de ancho A (rad) y media altura 'alto',
    que se angosta hacia las sienes (caida) y sube sobre la nariz (muesca)."""
    def __init__(s, A, alto, zc, n=3.6, caida=0.3, muesca=0.45, anar=0.2, bajo=1.0):
        s.A, s.alto, s.zc, s.n, s.caida, s.muesca, s.anar, s.bajo = A, alto, zc, n, caida, muesca, anar, bajo

    def H(s, a): return s.alto * (1 - s.caida * min(1.0, abs(a) / s.A) ** 2)

    def nar(s, a): return 1 - s.muesca * math.exp(-(a / s.anar) ** 2)

    def lim(s, a, inset=0.0):
        u = min(1.0, abs(a) / max(1e-6, s.A - inset / RXF)); k = max(0.0, 1 - u ** s.n) ** (1 / s.n); H = s.H(a) - inset
        return s.zc - H * k * s.bajo * s.nar(a), s.zc + H * k

    def lazo(s, N=96):
        P = []
        for i in range(N):
            t = 2 * PI * i / N; c, si = math.cos(t), math.sin(t)
            a = s.A * math.copysign(abs(c) ** (2 / s.n), c); h = s.H(a) * abs(si) ** (2 / s.n)
            P.append((a, s.zc + h if si >= 0 else s.zc - h * s.bajo * s.nar(a)))
        out = []
        for i in range(N):
            a0, z0 = P[i - 1]; a1, z1 = P[(i + 1) % N]; tx, tz = (a1 - a0) * RXF, z1 - z0; q = math.hypot(tx, tz) or 1.0
            out.append((P[i][0], P[i][1], tz / q, -tx / q))   # normal hacia afuera del contorno (el lazo va contra el reloj visto de frente)
        return out


def barrido(lazo, perfil):
    """perfil cerrado [(o, d)...] (o = hacia afuera del contorno, d = hacia afuera de la cara) barrido a lo largo del lazo"""
    f = F(); bm = f.bm; R = []
    for (a, z, na, nz) in lazo:
        R.append([bm.verts.new(S(a + o * na / (RXF + d), z + o * nz, d)) for (o, d) in perfil])
    n, m = len(R), len(perfil)
    for i in range(n):
        A, B = R[i], R[(i + 1) % n]
        for j in range(m): bm.faces.new((A[j], A[(j + 1) % m], B[(j + 1) % m], B[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return f


def pantalla(con, d, inset=0.002, nx=14, nz=4, curva=0.0015):
    """lámina curva que llena el contorno (lente o fondo), una sola cara mirando hacia afuera"""
    f = F(); bm = f.bm; G = []; A = con.A - inset / RXF
    for i in range(nx + 1):
        a = -A + 2 * A * i / nx; a = A * math.sin(a / A * PI / 2) if True else a   # más columnas hacia las sienes, donde el borde gira
        z0, z1 = con.lim(a, inset); fila = []
        for j in range(nz + 1):
            v = j / nz; fila.append(bm.verts.new(S(a, z0 + (z1 - z0) * v, d + curva * 4 * v * (1 - v))))
        G.append(fila)
    for i in range(nx):
        for j in range(nz): bm.faces.new((G[i][j], G[i][j + 1], G[i + 1][j + 1], G[i + 1][j]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.normal_update()
    for fc in bm.faces:
        c = fc.calc_center_median()
        if fc.normal.dot(Vector((c.x, c.y - CYF, 0))) < 0: fc.normal_flip()
    return f


def tinte(col, zc=1.476, alto=0.024, polvo=0.25, sem=0.0):
    """color de un lente: el tinte, algo más oscuro hacia abajo, con polvo en los bordes y rayas finas (los brillos los pone el juego)"""
    def c(p, n):
        t = max(0.0, min(1.0, (p.z - zc) / alto * 0.5 + 0.5)); q = mezcla(mezcla(col, "#000000", 0.28), col, t)
        r = max(0.0, noise.noise(Vector((p.x * 60 + sem, p.y * 60, p.z * 1500))) - 0.55) + max(0.0, noise.noise(Vector((p.x * 1100 + p.z * 700, sem, p.z * 90))) - 0.6)
        q = mezcla(q, "#d9d4c8", min(0.5, 1.2 * r))
        q = mezcla(q, "#8a8273", polvo * max(0.0, noise.noise(p * 45.0 + Vector((sem, 2, 5)))) * ss(0.35, 1.0, abs(p.z - zc) / alto))
        return (*hexc(q), "cristal")
    return c


class Tornillos:
    """cabezas de tornillo: se modelan como cilindros bajos y su ranura se pinta"""
    def __init__(s): s.T = []

    def pon(s, f, c, eje, r=0.0017, alto=0.0012, giro=0.0, seg=10):
        c, eje = Vector(c), Vector(eje).normalized(); sg = f.seg; f.seg = seg
        f.cil(c - eje * 0.001, c + eje * alto, r * 1.05, r * 0.9); f.seg = sg
        u = eje.orthogonal().normalized(); u = Quaternion(eje, giro) @ u; s.T.append((c, eje, r, u))

    def color(s, base, metal=ACERO, mat="acero"):
        def c(p, n):
            for (c0, eje, r, u) in s.T:
                v = p - c0
                if abs(v.x) > r * 1.3 or abs(v.y) > r * 1.3 + 0.002 or abs(v.z) > r * 1.3 + 0.002: continue
                h = v.dot(eje); w = v - eje * h
                if w.length < r * 1.08 and h > -0.0015:
                    if abs(w.dot(u)) < r * 0.2 and w.length < r * 0.82: return (*hexc("#17181a"), mat)   # ranura
                    return (*hexc(mezcla(metal, "#000000", 0.25 * ss(r * 0.7, r * 1.08, w.length))), mat)
            return base(p, n) if callable(base) else base
        return c


def correa(nombre, a0, z0, rx, ry, cy, z1, color, ancho=0.022, grosor=0.0028, d0=0.012, n=26, franja=None, mezcla_a=0.45):
    """elástico de las gafas: sale del costado del marco (ángulo a0, altura z0, a d0 de la cara) y rodea la cabeza por fuera del pelo
    o del tocado (elipse rx, ry centrada en y = cy), subiendo o bajando hasta z1 en la nuca. Devuelve los puntos del recorrido."""
    f = F(); bm = f.bm; R = []; P = []
    c0 = (1 - math.cos(a0)) / 2
    for i in range(n + 1):
        a = a0 + (2 * PI - 2 * a0) * i / n; b = a if a <= PI else 2 * PI - a
        t = ss(a0, a0 + mezcla_a, b); e = Vector((math.sin(a) * rx, cy + math.cos(a) * ry, 0)); s0 = S(a, 0, d0)
        p = s0.lerp(e, t); p.z = z0 + (z1 - z0) * ((1 - math.cos(a)) / 2 - c0) / (1 - c0)
        P.append(p)
    for i, p in enumerate(P):
        tg = (P[min(i + 1, n)] - P[max(i - 1, 0)]).normalized(); o = Vector((p.x, (p.y - cy) * (rx / ry) ** 2, 0)).normalized(); u = tg.cross(o).normalized()
        if u.z < 0: u = -u
        o = u.cross(tg).normalized()
        if o.dot(Vector((p.x, p.y - cy, 0))) < 0: o = -o
        R.append([bm.verts.new(p - u * ancho / 2), bm.verts.new(p + u * ancho / 2), bm.verts.new(p + u * ancho / 2 + o * grosor), bm.verts.new(p - u * ancho / 2 + o * grosor)])
    for i in range(n):
        A, B = R[i], R[i + 1]
        for k in range(4): bm.faces.new((A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k]))
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    def col(p, nn):
        c = color(p, nn) if callable(color) else color
        if franja:   # dos listas a lo largo de la correa
            i = min(range(n), key=lambda k: ((P[k] + P[k + 1]) / 2 - p).length_squared); a, b = P[i], P[i + 1]
            t = max(0.0, min(1.0, (p - a).dot(b - a) / (b - a).length_squared)); q = a.lerp(b, t); tg = (b - a).normalized()
            o = Vector((q.x, (q.y - cy) * (rx / ry) ** 2, 0)).normalized(); u = tg.cross(o).normalized(); h = abs((p - q).dot(u)) / (ancho / 2)
            if 0.3 < h < 0.62: c = franja
        return c
    duro(nombre, f, col, CAB, mat="tejido", prio=2.2)
    return P


def pieza(nombre, baja, alta, color, mat, prio=2.6, rayo=0.006):
    """pieza rígida con dos mallas hechas a mano: 'baja' (la que va al juego, limpia y de pocos triángulos) y 'alta' (con todo el detalle:
    tornillos, nervios, moleteado, costillas), que solo sirve para hornear relieve, desgaste y color en la textura."""
    def lista(f):
        bm = f.bm; bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update(); return bm
    bm = lista(baja); al = lista(alta) if L.TEXTURA else None
    p = L.Parte(nombre, bm, color, CAB, bool(L.TEXTURA), mat, al, prio); p.cantos = True; p.rayo = rayo; L.PARTES.append(p); return p


def herrajes(nombre, P, idx, ancho=0.022, color=ACERO, mat="acero", cy=-0.01, pasador=NEGRO, correa_col=NEGRO):
    """sobre la correa (puntos P): hebilla de tres pasos en cada índice de idx, y un pasador de goma un poco más atrás"""
    f = F(8); b = F(8); info = []
    for i in idx:
        p = P[i]; tg = (P[i + 1] - P[i - 1]).normalized(); o = Vector((p.x, p.y - cy, 0)).normalized(); rot = marco_local(tg, o); M = rot.to_matrix()
        q = p + o * 0.0042; w = ancho + 0.007
        for sz in (-1, 1): f.caja(q + M @ Vector((0, 0, sz * w / 2)), (0.016, 0.0034, 0.0034), 0.0012, rot)          # travesaños de arriba y abajo
        for sx in (-1, 0, 1): f.caja(q + M @ Vector((sx * 0.0064, 0.0 if sx else 0.001, 0)), (0.003, 0.0034, w), 0.0012, rot)   # tres barras: la correa pasa por la del medio
        f.caja(q - o * 0.0016, (0.0155, 0.001, w - 0.001), 0.0, rot)                                                  # la correa vista entre las barras
        b.caja(q + o * 0.0004, (0.0165, 0.0042, w + 0.0034), 0.0, rot)
        j = i + (2 if i < len(P) / 2 else -2); p2 = P[j]; tg2 = (P[j + 1] - P[j - 1]).normalized(); o2 = Vector((p2.x, p2.y - cy, 0)).normalized(); r2 = marco_local(tg2, o2)
        f.caja(p2 + o2 * 0.0022, (0.0055, 0.0062, ancho + 0.004), 0.0018, r2); b.caja(p2 + o2 * 0.0022, (0.0055, 0.0062, ancho + 0.004), 0.0, r2)   # pasador
        info.append((q, o, P[j]))
    def col(p, n):
        for (q, o, pj) in info:
            if (p - pj).length < ancho * 0.6 + 0.004 and (p - pj).length < (p - q).length: return (*hexc(pasador), "goma")
            if (p - q).length < ancho and (p - q).dot(o) < -0.0007: return (*hexc(correa_col(p, n) if callable(correa_col) else correa_col)[:3], "tejido")
        return color
    pieza(nombre, b, f, col, mat, 2.6, 0.005)


def salpica(base, cols, sem=0.0, esc=38.0, umbral=0.32):
    """salpicaduras de pintura sobre un color (la grafitera)"""
    def c(p, n):
        b = base(p, n) if callable(base) else base
        for k, cc in enumerate(cols):
            v = noise.noise(p * esc + Vector((sem + k * 7.3, k * 3.1, 1.7))) + 0.35 * noise.noise(p * esc * 3.1 + Vector((k, sem, 4.0)))
            if v > umbral: return (*hexc(cc), "plastico")
        return b
    return c


def monolente(con, marco, lente_col, dl=0.021, mat="plastico", junta="#1b1c1e", junta_mat="espuma", borde=0.0065, fondo_col="#0b0c0e",
              vent=None, tornillos=(), nasal=None, labio=0.002, sufijo="", nb=44, ranura="#0a0b0c"):
    """gafas de una sola pantalla: marco alrededor del contorno, junta contra la cara, lente y fondo oscuro. vent = (a0, a1, cada) ranuras arriba."""
    T = Tornillos()
    perfil = [(-0.003, dl + labio), (borde * 0.55, dl + labio + 0.0006), (borde, dl - 0.0015), (borde + 0.0008, dl - 0.0105), (borde - 0.001, dl - 0.012), (-0.003, dl - 0.012)]
    baja = barrido(con.lazo(nb), [(-0.003, dl + labio), (borde * 0.6, dl + labio + 0.0006), (borde + 0.0006, dl - 0.002), (borde + 0.0012, dl - 0.0115), (-0.003, dl - 0.012)])
    lz = con.lazo(120); f = barrido(lz, perfil)
    f.bm.from_mesh(_malla(barrido(lz, [(borde + 0.0004, dl - 0.0052), (borde + 0.0016, dl - 0.0046), (borde + 0.0016, dl - 0.0074), (borde + 0.0004, dl - 0.008)])))   # nervio que rodea el marco
    f.bm.from_mesh(_malla(barrido(lz, [(-0.0032, dl + labio - 0.0002), (-0.0016, dl + labio + 0.0007), (0.0002, dl + labio + 0.0002), (0.0002, dl + labio - 0.001)])))   # filete que pisa el lente
    ranuras = []
    if vent:   # costillas de ventilación en el canto de arriba (entre ellas se pinta la ranura oscura)
        a = vent[0]
        while a <= vent[1] + 1e-6:
            for sg in (-1, 1):
                zt = con.lim(sg * a)[1]; p = S(sg * a, zt + borde + 0.0006, dl - 0.006); tg = Vector((math.cos(sg * a), -math.sin(sg * a), 0))
                f.caja(p, (vent[2] * RXF * 0.4, 0.0085, 0.0018), 0.0005, marco_local(tg, Vector((math.sin(sg * a), math.cos(sg * a), 0))), seg=1)
            a += vent[2]
        ranuras = [vent[0] - vent[2] * 0.5, vent[1] + vent[2] * 0.5]
    for (a, lado) in tornillos:   # tornillos en el frente del marco: lado 1 = arriba, -1 = abajo
        z0, z1 = con.lim(a); z = (z1 + borde * 0.42) if lado > 0 else (z0 - borde * 0.42)
        T.pon(f, S(a, z, dl + labio + 0.0003), Vector((math.sin(a), math.cos(a), 0)), giro=a * 7 + lado)
    def cm(p, n):
        if ranuras:
            a = abs(ang(p)); zt = con.lim(ang(p))[1]
            if ranuras[0] < a < ranuras[1] and p.z > zt + borde * 0.8 and abs(((a - vent[0]) / vent[2] + 0.5) % 1.0 - 0.5) > 0.22:
                return (*hexc(ranura), "goma")
        return marco(p, n) if callable(marco) else marco
    pieza("marcoG" + sufijo, baja, f, T.color(cm), mat, 3.0, 0.006)
    jp = [(-0.0025, dl - 0.0115), (borde - 0.0008, dl - 0.0115), (borde - 0.0012, -0.007), (-0.0025, -0.007)]
    g = barrido(con.lazo(96), jp); gb = barrido(con.lazo(20), jp)
    for k in range(3): g.bm.from_mesh(_malla(barrido(con.lazo(96), [(borde - 0.001, dl - 0.014 - k * 0.004), (borde - 0.0002, dl - 0.015 - k * 0.004), (borde - 0.001, dl - 0.016 - k * 0.004)])))   # capas de la junta
    if nasal:   # almohadillas nasales
        for sx in (-1, 1): g.esf(S(sx * nasal[0], nasal[1], dl - 0.013), (0.0042, 0.006, 0.0075))
    pieza("juntaG" + sufijo, gb, g, junta, junta_mat, 1.8, 0.006)
    duro("cristal" + (sufijo or "G"), pantalla(con, dl, 0.0015), lente_col, CAB, liso=True, mat="cristal", prio=3.0)
    duro("fondoG" + sufijo, pantalla(con, dl - 0.0075, -0.001, nx=10, nz=3, curva=0.0), fondo_col, CAB, liso=True, mat="goma", prio=0.6)


def _malla(f):
    import bpy
    me = bpy.data.meshes.new("t"); f.bm.to_mesh(me); f.bm.free(); return me


def oreja(nombre, con, dl, color, a0, largo=0.02, alto=0.02, mat="plastico", z=None):
    """orejeta donde la correa entra al marco, a cada lado: placa con ranura y remache"""
    f = F(8); b = F(8); T = Tornillos(); z = con.zc if z is None else z
    for sg in (-1, 1):
        a = sg * a0; p = S(a, z, dl - 0.0085); tg = Vector((math.cos(a), -math.sin(a), 0)) * sg; o = Vector((math.sin(a), math.cos(a), 0)); rot = marco_local(tg, o)
        f.caja(p + tg * (largo * 0.35), (largo, 0.0048, alto), 0.0018, rot); b.caja(p + tg * (largo * 0.4), (largo * 1.12, 0.0052, alto + 0.002), 0.0, rot)
        f.caja(p + tg * (largo * 0.8) + o * 0.001, (0.0032, 0.0056, alto + 0.003), 0.0012, rot)   # barra donde da la vuelta la correa
        f.caja(p + tg * (largo * 0.52) + o * 0.0016, (0.0016, 0.003, alto * 0.8), 0.0005, rot)    # nervio
        T.pon(f, p + tg * (largo * 0.14) + o * 0.0024, o, 0.002, giro=sg)
    pieza(nombre, b, f, T.color(color), mat, 2.6, 0.005)


# ------------------------------------------------------------------ gafas de dos copas (arriero, soldador)
def copas(r, y0, largo, z, abre, cuerpo, cuerpo_mat, aro, aro_mat, lente_col, fuelle=0, cose=None, bisagra=False, valvulas=False, baja=0.0, x0=0.035, n_torn=4):
    """dos copas redondas: cuerpo (cuero cosido o goma con fuelle), aro metálico moleteado con tornillos, lente y fondo oscuro.
    Devuelve por lado (centro del frente, eje, giro)."""
    fc, fa, fl, ff, bc, ba = F(24), F(24), F(14), F(10), F(8), F(8); T = Tornillos(); T2 = Tornillos(); datos = []
    for s in (-1, 1):
        d = Vector((s * math.sin(abre), math.cos(abre), -baja)).normalized(); a = Vector((s * x0, y0, z)); b = a + d * largo
        q = d.to_track_quat("Z", "Y"); rot = q.to_euler(); datos.append((b, d, q))
        per = [(r * 1.26, -0.004), (r * 1.3, 0.002), (r * 1.2, 0.008)]
        if fuelle:
            for k in range(fuelle):
                t0 = 0.008 + (largo - 0.016) * k / fuelle; t1 = 0.008 + (largo - 0.016) * (k + 0.5) / fuelle
                per += [(r * 1.12, t0 + 0.001), (r * 1.2, t1)]
        else: per += [(r * 1.12, largo * 0.45), (r * 1.1, largo * 0.5), (r * 1.1, largo * 0.62)]
        per += [(r * 1.07, largo - 0.007), (r * 1.07, largo - 0.003), (r * 0.9, largo - 0.003)]
        fc.torno(per, a, 40, rot=rot)
        bc.torno([(r * 1.27, -0.004), (r * 1.3, 0.003), (r * 1.17 if fuelle else r * 1.13, largo * 0.5), (r * 1.08, largo - 0.006)], a, 14, rot=rot)
        if not fuelle: fc.toro(a + d * (largo * 0.5), r * 1.115, 0.0016, rot, n=40, m=6)   # costura con vivo alrededor de la copa
        if valvulas:   # respiraderos con tapa a los lados de la copa
            ov = q @ Vector((s, 0, 0)); pv = a + d * (largo * 0.52) + ov * (r * 1.14)
            sg0 = fc.seg; fc.seg = 16; fc.cil(pv - ov * 0.003, pv + ov * 0.0045, 0.0078, 0.007); fc.cil(pv + ov * 0.0045, pv + ov * 0.006, 0.005, 0.0044); fc.seg = sg0
            for k in range(6):
                av = k * PI / 3; T2.pon(fc, pv + ov * 0.0045 + (q @ Vector((0, math.cos(av), math.sin(av)))) * 0.0061, ov, 0.0007, 0.0005, seg=6)
            bc.seg = 8; bc.cil(pv - ov * 0.003, pv + ov * 0.0052, 0.0078, 0.0062)
        # aro: canto moleteado y cara plana con tornillos
        fa.torno([(r * 0.9, largo - 0.0035), (r * 0.9, largo + 0.0022), (r * 0.94, largo + 0.004), (r * 1.07, largo + 0.004), (r * 1.115, largo + 0.002), (r * 1.115, largo - 0.0075), (r * 1.06, largo - 0.0085)], a, 48, rot=rot)
        ba.torno([(r * 0.9, largo - 0.003), (r * 0.92, largo + 0.0036), (r * 1.08, largo + 0.004), (r * 1.125, largo + 0.0015), (r * 1.125, largo - 0.0078), (r * 1.06, largo - 0.0085)], a, 16, rot=rot)
        for k in range(40):
            av = 2 * PI * k / 40; pv = a + d * (largo - 0.0028) + q @ Vector((math.cos(av), math.sin(av), 0)) * (r * 1.118)
            fa.caja(pv, (0.0012, 0.0014, 0.0085), 0.0003, (q @ Quaternion((0, 0, 1), av + PI / 2)).to_euler(), seg=1)
        for k in range(n_torn):
            av = 2 * PI * (k + 0.5) / n_torn; T.pon(fa, a + d * (largo + 0.004) + q @ Vector((math.cos(av), math.sin(av), 0)) * (r * 1.005), d, 0.0015, 0.0008, giro=k * 1.3 + s)
        if bisagra:   # bisagra del lente abatible, arriba, y uña para levantarlo, abajo
            pv = a + d * (largo - 0.001) + Vector((0, 0, r * 1.15))
            fa.caja(pv, (0.014, 0.008, 0.006), 0.0015, rot); sg0 = fa.seg; fa.seg = 12; fa.cil(pv + Vector((-0.009, 0, 0.0022)), pv + Vector((0.009, 0, 0.0022)), 0.0026); fa.seg = sg0
            ba.caja(pv + Vector((0, 0, 0.0008)), (0.017, 0.008, 0.008), 0.0, rot)
            pu = a + d * (largo + 0.002) + Vector((0, 0, -r * 1.14)); fa.caja(pu, (0.008, 0.006, 0.006), 0.0012, rot); ba.caja(pu, (0.008, 0.006, 0.006), 0.0, rot)
        fl.torno([(r * 0.915, 0), (r * 0.6, 0.0022), (0, 0.003)], b - d * 0.0012, 14, rot=rot)
        # fondo oscuro en cuenco (disco + pared que sube hasta el lente): mirando de lado tampoco se ve la cara
        R1 = [ff.bm.verts.new(a + d * (largo - 0.0015) + q @ Vector((math.cos(2 * PI * k / 12), math.sin(2 * PI * k / 12), 0)) * (r * 0.93)) for k in range(12)]
        R0 = [ff.bm.verts.new(a + d * (largo - 0.0062) + q @ Vector((math.cos(2 * PI * k / 12), math.sin(2 * PI * k / 12), 0)) * (r * 0.93)) for k in range(12)]
        vc = ff.bm.verts.new(a + d * (largo - 0.0062)); eje0 = a + d * (largo - 0.007)
        for k in range(12):
            k2 = (k + 1) % 12
            for cara, hacia in ((ff.bm.faces.new((R1[k], R1[k2], R0[k2], R0[k])), None), (ff.bm.faces.new((R0[k], R0[k2], vc)), d)):
                cara.normal_update(); c = cara.calc_center_median()
                if cara.normal.dot(hacia if hacia is not None else (eje0 - c)) < 0: cara.normal_flip()
    def ccu(p, n):
        c = cuerpo(p, n) if callable(cuerpo) else cuerpo
        if cose:   # pespunte a los dos lados del vivo
            for (b, d, q) in datos:
                v = p - (b - d * largo); h = v.dot(d); w = (v - d * h)
                if w.length < r * 1.4 and 0.004 < h < largo and abs(abs(h - largo * 0.5) - 0.0042) < 0.0007 and math.sin(math.atan2(w.dot(q @ Vector((0, 1, 0))), w.dot(q @ Vector((1, 0, 0)))) * 34) > -0.2: return cose
        return c
    pieza("copasG", bc, fc, T2.color(ccu, "#0b0b0c", "goma") if valvulas else ccu, cuerpo_mat, 3.0, 0.007)
    pieza("arosG", ba, fa, T.color(aro, mezcla(aro, "#ffffff", 0.25), aro_mat), aro_mat, 3.2, 0.005)
    duro("cristalG", fl, lente_col, CAB, liso=True, mat="cristal", prio=3.0)
    bmesh.ops.triangulate(ff.bm, faces=ff.bm.faces[:]); ff.bm.normal_update()   # (sin recalcular normales: las caras miran hacia adentro del cuenco a propósito)
    L.PARTES.append(L.Parte("fondoG", ff.bm, "#0b0c0e", CAB, True, "goma", None, 0.6))
    return datos


# ------------------------------------------------------------------ vocaciones
def atleta():
    """visor deportivo envolvente: una pantalla naranja espejada, marco fino oscuro con ventilaciones arriba y almohadillas nasales"""
    D, O = "#24272b", "#ee7422"
    con = Contorno(1.2, 0.0225, 1.4765, n=3.2, caida=0.42, muesca=0.5, anar=0.2)
    def cm(p, n): return (*hexc(O), "plastico") if (abs(ang(p)) > 0.95 and abs(p.z - 1.4765) < 0.003 and p.y > 0.02) else D   # acento naranja en la sien
    monolente(con, cm, tinte("#e0701f", 1.4765, 0.0225, 0.18, 1.0), dl=0.0185, borde=0.0048, vent=(0.12, 0.66, 0.09), tornillos=((-1.02, 1), (1.02, 1)),
              nasal=(0.105, 1.4665), junta="#17181a", junta_mat="silicona", mat="acetato")
    oreja("orejaG", con, 0.0185, D, 1.22, largo=0.018, alto=0.017, mat="acetato")
    cc = lambda p, n: D
    P = correa("correaG", 1.36, 1.4765, 0.0975, 0.1155, -0.012, 1.468, D, ancho=0.019, d0=0.011, franja=O)
    herrajes("hebillaG", P, (5, 21), 0.019, "#3a3f45", "acetato", cy=-0.012, pasador=O, correa_col=D)


def medica():
    """antiparras clínicas de seguridad: pantalla ancha azul claro, marco blanco con ventilación indirecta y correa blanca sobre la capucha"""
    P_, V1 = "#e4e6df", "#2f8f6a"
    con = Contorno(1.04, 0.0245, 1.478, n=4.2, caida=0.22, muesca=0.4, anar=0.2)
    monolente(con, "#dfe3e1", tinte("#8fc4d8", 1.478, 0.0245, 0.14, 2.0), dl=0.022, borde=0.0072, vent=(0.16, 0.66, 0.1), tornillos=((-0.8, 1), (0.8, 1)),
              junta="#c9d3d0", junta_mat="silicona", mat="acetato", ranura="#59635f")
    # ventilación indirecta: tapas redondas con ranuras a cada lado del marco
    f = F(16); b = F(8); C = []
    for sg in (-1, 1):
        for dz in (-0.0095, 0.0095):
            a = sg * 0.99; o = Vector((math.sin(a), math.cos(a), 0)); p = S(a, 1.478 + dz, 0.0215)
            f.cil(p - o * 0.002, p + o * 0.003, 0.006, 0.0054); f.cil(p + o * 0.003, p + o * 0.0038, 0.0034, 0.0028); b.cil(p - o * 0.002, p + o * 0.0032, 0.006, 0.0052)
            C.append((p + o * 0.003, o))
    def cv(p, n):
        for (c, o) in C:
            w = p - c; h = w.dot(o); w = w - o * h
            if 0.0037 < w.length < 0.0052 and h > -0.0006 and int(math.atan2(w.z, w.dot(Vector((0, 0, 1)).cross(o))) * 8 / PI + 16.5) % 2: return (*hexc("#1a1c1d"), "goma")
        return "#b9c4c0"
    pieza("ventG", b, f, cv, "acetato", 2.6, 0.005)
    oreja("orejaG", con, 0.022, "#dfe3e1", 1.07, largo=0.016, alto=0.02, mat="acetato")
    Pp = correa("correaG", 1.2, 1.478, 0.1095, 0.1135, -0.03, 1.486, P_, ancho=0.022, d0=0.016, franja=V1, mezcla_a=0.3)
    herrajes("hebillaG", Pp, (5, 21), 0.022, "#c9cdc9", "acetato", cy=-0.03, pasador="#9aa39f", correa_col=P_)


def grafitera():
    """máscara de nieve grande salpicada de pintura: lente espejado verde azulado, marco grueso, correa ancha clara por sobre el gorro"""
    D2, M = "#33363c", "#c93a8c"; SP = ("#e58ac0", "#e2e0d6", "#2f8f8a")
    con = Contorno(1.14, 0.0285, 1.469, n=4.0, caida=0.24, muesca=0.5, anar=0.21, bajo=0.72)
    monolente(con, salpica(D2, SP, 31.0, 40.0, 0.36), tinte("#1f8f88", 1.469, 0.0285, 0.3, 3.0), dl=0.029, borde=0.0085, vent=(0.08, 0.86, 0.06), tornillos=((-0.98, -1), (0.98, -1)),
              junta="#101113", junta_mat="espuma")
    oreja("orejaG", con, 0.029, salpica(D2, SP, 12.0, 40.0, 0.4), 1.17, largo=0.022, alto=0.026, z=1.476)
    cc = salpica("#e2e0d6", ("#c93a8c", "#2f8f8a"), 5.0, 30.0, 0.42)
    P = correa("correaG", 1.3, 1.476, 0.1215, 0.141, -0.006, 1.512, cc, ancho=0.03, d0=0.02, franja=None, mezcla_a=0.4)
    herrajes("hebillaG", P, (5, 21), 0.03, "#2a2c30", "plastico", cy=-0.006, pasador=M, correa_col=cc)


def cantante():
    """visor de escenario: pantalla alta de tinte rosado oscuro con marco blanco arriba (ceja) y patillas que se meten bajo los auriculares"""
    K, Fc, D = "#e9e6ee", "#d94fa5", "#2a2c31"
    con = Contorno(1.06, 0.0235, 1.4775, n=5.0, caida=0.12, muesca=0.32, anar=0.19)
    dl = 0.021
    def cm(p, n):
        zt = con.lim(ang(p))[1]
        if p.z > zt - 0.001: return K
        return D
    monolente(con, cm, tinte("#7a2a55", 1.4775, 0.0235, 0.12, 4.0), dl=dl, borde=0.0062, tornillos=((-0.9, 1), (0.9, 1), (0.0, 1)), junta="#17181a", junta_mat="silicona", labio=0.0026, mat="acetato")
    # patillas anchas hacia los auriculares, con un remache y un filete rosado
    f = F(8); b = F(8); T = Tornillos()
    for sg in (-1, 1):
        pts = [S(sg * 1.02, 1.4795, dl - 0.006), S(sg * 1.3, 1.4805, 0.011), Vector((sg * 0.0915, 0.012, 1.481)), Vector((sg * 0.09, -0.012, 1.48))]
        tam = [(0.0042, 0.019), (0.004, 0.016), (0.0036, 0.013), (0.0032, 0.011)]
        f.loft(pts, tam, 0.0014, arriba=(0, 0, 1)); b.loft(pts, tam, 0.0014, arriba=(0, 0, 1))
        a = sg * 1.12; o = Vector((math.sin(a), math.cos(a), 0)); T.pon(f, S(a, 1.4798, 0.0165), o, 0.0021, giro=sg)
        f.caja(S(sg * 1.2, 1.4802, 0.0142), (0.012, 0.0016, 0.0034), 0.0006, marco_local(Vector((math.cos(sg * 1.2), -math.sin(sg * 1.2), 0)), Vector((math.sin(sg * 1.2), math.cos(sg * 1.2), 0))))   # filete en relieve
    def cp(p, n): return (*hexc(Fc), "plastico") if (abs(p.z - 1.4802) < 0.0017 and 1.14 < abs(ang(p)) < 1.27 and p.y > 0.015) else K
    pieza("patillaG", b, f, T.color(cp), "acetato", 2.4, 0.005)


def veterinario():
    """gafas de arriero: copas de cuero cosido, aros de latón moleteado con tornillos, lente ámbar, puente de cuero remachado, protección lateral con ojetillos"""
    CU, CU2, CU3 = "#6b4a32", "#4f3524", "#3f2b1d"
    r, y0, lg, z, ab = 0.0262, 0.066, 0.04, 1.476, 0.2
    D = copas(r, y0, lg, z, ab, CU2, "cuero", LATON, "laton", tinte("#a8641c", z, r, 0.3, 5.0), cose="#d8c8a0")
    f = F(10); b = F(8); T = Tornillos()
    bl, br = D[0][0], D[1][0]
    pl = bl - D[0][1] * 0.012 + Vector((r * 1.0, 0, 0.004)); pr = br - D[1][1] * 0.012 + Vector((-r * 1.0, 0, 0.004)); pm = (pl + pr) / 2 + Vector((0, 0.004, 0.002))
    f.loft([pl, pm, pr], (0.0042, 0.013), 0.0016, arriba=(0, 0, 1)); b.loft([pl, pm, pr], (0.0042, 0.013), 0.0016, arriba=(0, 0, 1))
    for q in (pl.lerp(pm, 0.4), pr.lerp(pm, 0.4)): T.pon(f, q + Vector((0, 0.0022, 0)), (0, 1, 0), 0.0021, 0.001)
    ojet = []
    for sg, (bb, d, q) in zip((-1, 1), D):   # protección lateral: lengüeta de cuero curva hacia la sien, con ribete y tres ojetillos de latón
        a0 = bb - d * (lg * 0.7) + Vector((sg * r * 1.1, 0, 0)); a1 = Vector((sg * 0.0875, 0.026, z + 0.002)); am = a0.lerp(a1, 0.5) + Vector((sg * 0.007, 0.004, 0))
        tam = [(0.004, r * 1.4), (0.0038, r * 1.25), (0.0036, r * 0.85)]
        f.loft([a0, am, a1], tam, 0.0016, arriba=(0, 0, 1)); b.loft([a0, am, a1], tam, 0.0016, arriba=(0, 0, 1))
        o = Vector((sg * 0.8, 0.6, 0)).normalized()
        for k in (-1, 0, 1):
            c = am + o * 0.0021 + Vector((0, 0, k * 0.0105)); f.toro(c, 0.0027, 0.001, o.to_track_quat("Z", "Y").to_euler(), n=14, m=6); ojet.append(c)
        f.loft([a0 + o * 0.0016 + Vector((0, 0, r * 0.65)), am + o * 0.0016 + Vector((0, 0, r * 0.57)), a1 + o * 0.0014 + Vector((0, 0, r * 0.37))], (0.0018, 0.0022), 0.0008, arriba=(0, 0, 1))   # ribete de arriba
        f.loft([a0 + o * 0.0016 - Vector((0, 0, r * 0.65)), am + o * 0.0016 - Vector((0, 0, r * 0.57)), a1 + o * 0.0014 - Vector((0, 0, r * 0.37))], (0.0018, 0.0022), 0.0008, arriba=(0, 0, 1))   # y de abajo
    def cpu(p, n):
        for c in ojet:
            dd = (p - c).length
            if dd < 0.0019: return (*hexc("#0c0b0a"), "goma")
            if dd < 0.0042: return (*hexc(LATON), "laton")
        dz = abs(p.z - (z + 0.004))
        if abs(p.x) < r * 0.75 and abs(dz - 0.0048) < 0.0006 and int(p.x * 900) % 2: return "#d8c8a0"   # pespunte del puente
        return CU3 if abs(p.x) > r * 0.9 else CU
    pieza("puenteG", b, f, T.color(cpu, LATON, "laton"), "cuero", 2.6, 0.006)
    P = correa("correaG", 1.33, z + 0.002, 0.0955, 0.1125, -0.012, 1.47, CU2, ancho=0.017, grosor=0.0032, d0=0.006, mezcla_a=0.3)
    L.PARTES[-1].mat = "cuero"   # la correa del arriero es de cuero, no elástica
    herrajes("hebillaG", P, (5, 21), 0.017, LATON, "laton", cy=-0.012, pasador=CU, correa_col=CU2)


def ingeniero():
    """antiparras de soldar: copas de goma con fuelle y respiraderos, aros de acero con lente verde oscuro abatible (bisagra arriba), puente de cadena y correa por fuera del casco"""
    G2 = "#33373c"
    r, y0, lg, z, ab = 0.028, 0.066, 0.043, 1.4745, 0.19
    D = copas(r, y0, lg, z, ab, G2, "goma", ACERO, "acero", tinte("#24523c", z, r, 0.35, 6.0), fuelle=3, bisagra=True, valvulas=True, n_torn=3)
    f = F(8); b = F(8); T = Tornillos()
    pl = D[0][0] - D[0][1] * 0.006 + Vector((r * 1.1, 0, 0.002)); pr = D[1][0] - D[1][1] * 0.006 + Vector((-r * 1.1, 0, 0.002))
    for k in range(5):   # puente: eslabones de cadena
        c = pl.lerp(pr, (k + 0.5) / 5) + Vector((0, 0.002, 0)); f.toro(c, 0.0026, 0.0008, Euler((PI / 2 if k % 2 else 0.25, 0, PI / 2)), (1.5, 1, 1), n=10, m=4)
    b.caja((pl + pr) / 2 + Vector((0, 0.002, 0)), ((pr - pl).length, 0.004, 0.0056), 0.0)
    for q in (pl, pr): f.caja(q, (0.005, 0.006, 0.007), 0.0012)
    lug = []
    for sg, (bb, d, q) in zip((-1, 1), D):   # orejeta de la correa en el costado de la copa
        a0 = bb - d * (lg * 0.5) + Vector((sg * r * 1.2, -0.012, 0)); o = Vector((sg, 0.25, 0)).normalized(); rot = marco_local(Vector((-sg * 0.25, 1, 0)), o)
        f.caja(a0, (0.014, 0.0036, 0.026), 0.0015, rot); b.caja(a0, (0.014, 0.004, 0.026), 0.0, rot); T.pon(f, a0 + o * 0.0018 + Vector((0, 0.004, 0)), o, 0.0022, giro=sg); lug.append(a0)
    pieza("puenteG", b, f, T.color(ACERO), "acero", 2.4, 0.005)
    P = correa("correaG", 1.25, z + 0.004, 0.1165, 0.14, 0.0, 1.535, G2, ancho=0.024, d0=0.014, franja="#c99a2e", mezcla_a=0.5)
    herrajes("hebillaG", P, (6, 20), 0.024, ACERO, "acero", cy=0.0, correa_col=G2)


def gafas(voc):
    """arma las piezas de la vocación 'voc' sobre la cabeza (medidas de modelado, antes del ajuste CV_CABEZA)"""
    fn = VOC.get(voc)
    if fn: fn()


VOC = {"atleta": atleta, "medica": medica, "grafitera": grafitera, "cantante": cantante, "veterinario": veterinario, "ingeniero": ingeniero}
