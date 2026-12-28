# Metrorunners · tools/blender/trajes/medica.py — trajes v2 de la Médica: Paramédica, Rescatista, Trauma, Cirujana de campo.
# Qué cambia respecto de la v1 (niveles.py): las protecciones son cáscaras delgadas medidas sobre el brazo o la pierna (ya no esferas infladas),
# cada cosa cuelga de algo (correa, hebilla, abrazadera), nada cruza la mochila ni el tanque, y la tela suelta sigue la convención de viento
# (cadenas cinta*, capa*, panuelo*: ver cuelga() en piezas.py). Manos y muñecas quedan libres para el agarre del arma.
# Coordenadas de Blender: x derecha, y frente, z arriba. Ángulos de las cáscaras: 0 = frente, pi/2 = lado de afuera, pi = atrás.
from piezas import *
import realce as R
from formas import tirantes_bolso
from piezas import _pano, _lim
from taller import _miembro
LADOS = (1, -1)
PI = math.pi
CINTA = None   # color de las correas del traje que se arma (None: grafito)
TUNICA = {1: "#aba89d", 2: "#a8a598", 3: "#a4a194", 4: "#a4a194"}   # el mismo tono que la túnica del cuerpo en cada nivel
W, G, GD, GR, OR_, AL, CU = "#eceee6", "#3fa76c", "#1f6b45", "#2a2c30", "#d6652a", "#b9bcc0", "#2a211b"

# ------------------------------------------------------------------ materiales limpios (estilo heroico: superficies parejas, canto definido)
L.MATS.update({"esmalte": (0.36, 0.0), "ripstop": (0.84, 0.0)})


def _fx_esmalte(p, nh, base, k, rug, met, curv, ao):   # placa moldeada: color parejo, canto apenas gastado, sombra fina en los rincones
    g = nz(p * 38); w = ss(0.4, 0.8, curv + 0.2 * g); base = mezcla(mezcla(base, (0.6, 0.61, 0.62), 0.4 * w), (0.3, 0.31, 0.3), 0.3 * ss(0.62, 0.3, ao))
    return base, k * (1 + 0.025 * g), rug + 0.12 * w + 0.05 * max(0, nz(p * 90)), met, nh + nvec(p * 14) * 0.012


def _fx_ripstop(p, nh, base, k, rug, met, curv, ao):   # tela técnica: cuadrícula de refuerzo y trama fina
    c = max(ss(0.86, 0.97, abs(math.sin(p.x * 420 + p.y * 300))), ss(0.86, 0.97, abs(math.sin(p.z * 420))))
    return mezcla(base, (0.5, 0.5, 0.48), 0.1 * ss(0.2, 0.6, nz(p * 5 + Vector((2, 7, 1))))), k * (1 - 0.07 * c + 0.03 * math.sin(p.x * 2400) * math.sin(p.z * 2400)), rug, met, nh + nvec(p * 260) * 0.04 + nvec(p * 16) * 0.05


L.MAT_FX.update({"esmalte": _fx_esmalte, "ripstop": _fx_ripstop})


# ------------------------------------------------------------------ cáscaras
def placa(fn, nu, nv, gr, col, bn, mat="esmalte", inset=0.07, dentro=None, prio=1.0, regla=None, liso=False):
    """cáscara delgada: fn(u, v) -> (punto sobre el cuerpo, normal hacia afuera), u y v de 0 a 1. Cara de afuera, chaflán y pared hasta la ropa."""
    f = F(); bm = f.bm; e0, e1 = inset, 1 - inset
    def pt(u, v, h): p, n = fn(u, v); return bm.verts.new(p + n * h)
    Gd = [[pt(e0 + (e1 - e0) * i / nu, e0 + (e1 - e0) * j / nv, gr) for i in range(nu + 1)] for j in range(nv + 1)]
    for j in range(nv):
        for i in range(nu): bm.faces.new((Gd[j][i], Gd[j][i + 1], Gd[j + 1][i + 1], Gd[j + 1][i]))
    per = [(i, 0) for i in range(nu)] + [(nu, j) for j in range(nv)] + [(i, nv) for i in range(nu, 0, -1)] + [(0, j) for j in range(nv, 0, -1)]
    an = [Gd[j][i] for i, j in per]
    for h in (gr * 0.5, -0.003):
        r = [pt(i / nu, j / nv, h) for i, j in per]
        for k in range(len(per)): k2 = (k + 1) % len(per); bm.faces.new((an[k], an[k2], r[k2], r[k]))
        an = r
    p = pieza(f, col, bn, mat, liso=liso, prio=prio, regla=regla)
    if dentro is not None:   # las caras miran hacia afuera
        c = Vector(dentro); p.bm.normal_update()
        if sum((fc.calc_center_median() - c).dot(fc.normal) * fc.calc_area() for fc in p.bm.faces) < 0:
            for fc in p.bm.faces: fc.normal_flip()
            p.bm.normal_update()
    return p


def manga(bn, z0, z1, a0, a1, off=0.006, extra=None, rfijo=None):
    """cáscara alrededor de un brazo o pierna entre z0 y z1 y los ángulos a0..a1 (número o función de v). Devuelve (fn, centro)."""
    side = -1 if bn[-1] == "L" else 1; x0, y0, r0 = eje(bn, z0, 0.025); x1, y1, r1 = eje(bn, z1, 0.025)
    if rfijo: r0, r1 = rfijo
    def fn(u, v):
        A0 = a0(v) if callable(a0) else a0; A1 = a1(v) if callable(a1) else a1; a = A0 + (A1 - A0) * u
        r = r0 + (r1 - r0) * v + off + (extra(a, v) if extra else 0.0); d = Vector((math.sin(a) * side, math.cos(a), 0))
        return Vector((x0 + (x1 - x0) * v, y0 + (y1 - y0) * v, z0 + (z1 - z0) * v)) + d * r, d
    return fn, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)


def domo(c, rad, ez, ex, th, espejo=1):
    """casquete de elipsoide: polo hacia ez, ex marca el lado largo; rad = radios en (ex, ey, ez); th(phi) = hasta dónde baja (rad) en cada rumbo"""
    ez = Vector(ez).normalized(); ex = Vector(ex); ex = (ex - ez * ex.dot(ez)).normalized(); ey = ez.cross(ex); c = Vector(c)
    def fn(u, v):
        a, b = u * 2 - 1, v * 2 - 1; x, y = a * math.sqrt(1 - b * b / 2), b * math.sqrt(1 - a * a / 2); rho = min(1.0, math.hypot(x, y)); phi = math.atan2(y, x); t = rho * th(phi)
        d = (math.sin(t) * math.cos(phi), math.sin(t) * math.sin(phi), math.cos(t))
        p = c + ex * (d[0] * rad[0]) + ey * (d[1] * rad[1]) + ez * (d[2] * rad[2]); n = (ex * (d[0] / rad[0]) + ey * (d[1] / rad[1]) + ez * (d[2] / rad[2])).normalized()
        return Vector((p.x * espejo, p.y, p.z)), Vector((n.x * espejo, n.y, n.z))
    return fn


def con_cruz(col, c, u, v, s, cc=G, fondo=None):
    """color con una cruz pintada (centro c, ejes u y v, medio largo s)"""
    c, u, v = Vector(c), Vector(u).normalized(), Vector(v).normalized(); k, kc, kf = hexc(col), hexc(cc), hexc(fondo) if fondo else None
    def f(p, n):
        q = p - c; a, b = abs(q.dot(u)), abs(q.dot(v))
        if (a < s * 0.32 and b < s) or (b < s * 0.32 and a < s): return kc
        return kf if kf and max(a, b) < s * 1.45 else k
    return f


# ------------------------------------------------------------------ tela con viento (convención del juego)
def tela(nombre, padre, pt, nu, nv, ncad, nh, col, mat="ripstop", grosor=0.0035, prio=0.7, **k):
    """paño de dos caras: pt(u, v) en reposo (v = 0 arriba, cosido al hueso padre). ncad cadenas paralelas de nh huesos, de borde a borde:
    nombre + a, b, c... La fila de arriba pesa 100 % en el padre; cada fila siguiente se reparte entre los dos huesos y las dos cadenas vecinas."""
    P = [[pt(i / nu, j / nv) for i in range(nu + 1)] for j in range(nv + 1)]
    def nor(i, j): a = P[j][min(i + 1, nu)] - P[j][max(i - 1, 0)]; b = P[min(j + 1, nv)][i] - P[max(j - 1, 0)][i]; return a.cross(b).normalized()
    f = F(); bm = f.bm; V2 = [[[bm.verts.new(P[j][i] + nor(i, j) * (grosor * (c - 0.5))) for i in range(nu + 1)] for j in range(nv + 1)] for c in (0, 1)]
    for c in (0, 1):
        for j in range(nv):
            for i in range(nu): q = (V2[c][j][i], V2[c][j][i + 1], V2[c][j + 1][i + 1], V2[c][j + 1][i]); bm.faces.new(q if c else q[::-1])
    borde = [(i, 0) for i in range(nu)] + [(nu, j) for j in range(nv)] + [(i, nv) for i in range(nu, 0, -1)] + [(0, j) for j in range(nv, 0, -1)]
    for a, b in zip(borde, borde[1:] + borde[:1]): bm.faces.new((V2[1][a[1]][a[0]], V2[1][b[1]][b[0]], V2[0][b[1]][b[0]], V2[0][a[1]][a[0]]))
    cad = [cuelga(nombre + "abcdefgh"[c], padre, [pt(c / (ncad - 1) if ncad > 1 else 0.5, i / nh) for i in range(nh + 1)], **dict(dict(rig=0.08, am=0.93, tope=1.3, viento=1.0), **k)) for c in range(ncad)]
    pesos = {}
    for j in range(nv + 1):
        for i in range(nu + 1):
            u, v = i / nu, j / nv
            if j == 0: w = {padre: 1.0}
            else:
                s = max(0.0, v * nh - 0.5); b = min(nh - 1, int(s)); q = ss(0, 1, s - b) if b < nh - 1 else 0.0; x = u * (ncad - 1); c0 = min(max(ncad - 2, 0), int(x)); t = x - c0 if ncad > 1 else 0.0; w = {}
                for cc, wc in ((c0, 1 - t), (min(c0 + 1, ncad - 1), t)):
                    for bb, wb in ((b, 1 - q), (min(b + 1, nh - 1), q)):
                        if wc * wb > 1e-4: h = cad[cc][bb]; w[h] = w.get(h, 0) + wc * wb
            for c in (0, 1): pesos[tuple(round(x, 4) for x in V2[c][j][i].co)] = w
    def regla(p): return pesos.get(tuple(round(x, 4) for x in p)) or pesos[min(pesos, key=lambda q: (Vector(q) - p).length_squared)]
    pz = pieza(f, col, padre, mat, liso=True, prio=prio, regla=regla); return pz, P


# ------------------------------------------------------------------ piezas de la médica
def tanque(n):
    """tanque de oxígeno a la espalda: cuerpo, cuello, llave con volante, regulador con manómetro, dos zunchos y base de goma"""
    col = W if n == 4 else "#7c9686"; tb = (0, math.radians(-8), 0); c = Vector(mv("chest", (0.11, -0.25, 1.22))); s8 = math.sin(math.radians(8))
    cy2(0.072, 0.52, tuple(c), col, "pack", rot=tb, bev=0.03, mat="esmalte" if n == 4 else "pintura", prio=1.1)
    for dz, cc in ((-0.15, GR), (0.13, GR)) + (((0.02, G),) if n == 4 else ()): tor(0.074, 0.006 if cc == GR else 0.012, (c.x - s8 * dz, c.y, c.z + dz), cc, "pack", rot=tb, mat="goma" if cc == GR else "esmalte")
    cy2(0.076, 0.05, (c.x + s8 * 0.245, c.y, c.z - 0.245), "#1d1d1f", "pack", rot=tb, bev=0.012, mat="goma")
    t = Vector((c.x - s8 * 0.285, c.y, c.z + 0.283)); cy2(0.03, 0.06, tuple(t), "#3a3d42", "pack", rot=tb, metal=1); cy2(0.012, 0.05, (t.x - 0.006, t.y, t.z + 0.05), "#c9cdc9", "pack", metal=1)
    tor(0.024, 0.005, (t.x - 0.008, t.y, t.z + 0.078), G if n == 4 else "#c9cdc9", "pack", mat="esmalte")   # volante de la llave
    cy2(0.017, 0.016, (t.x, t.y - 0.036, t.z), "#e4e0d6", "pack", rot=(R90, 0, 0), bev=0.003, mat="plastico"); tor(0.017, 0.003, (t.x, t.y - 0.045, t.z), "#3a3d42", "pack", rot=(R90, 0, 0), mat="cromo")   # manómetro


def estetoscopio():
    y = lambda x, z: frente(x, z, 0.02, 0.02, q=1.0) + 0.007
    for sd in LADOS: tube([(sd * 0.118, 0.045, 1.282), (sd * 0.105, y(sd * 0.105, 1.25) + 0.004, 1.252), (sd * 0.06, y(sd * 0.06, 1.2), 1.2), (0.0, y(0, 1.15), 1.148)], 0.0048, "#1b1c1f", "chest", mat="goma", n=4, lados=6); sph((sd * 0.118, 0.04, 1.287), (0.008, 0.008, 0.008), AL, "chest", seg=8, mat="cromo")
    yy = y(0, 1.1); tube([(0.0, y(0, 1.15), 1.148), (0.004, yy + 0.002, 1.115), (0.012, y(0.012, 1.085) + 0.004, 1.088)], 0.0048, "#1b1c1f", "chest", mat="goma", n=3, lados=6)
    yc = y(0.014, 1.07) + 0.006; cy2(0.021, 0.011, (0.014, yc, 1.068), AL, "chest", rot=(R90, 0, 0), bev=0.003, metal=1); tor(0.021, 0.0035, (0.014, yc + 0.004, 1.068), "#1b1c1f", "chest", rot=(R90, 0, 0), mat="goma")


def brazal(colas=2, roto=False):
    """brazal blanco con cruz en el brazo izquierdo; las puntas del nudo vuelan (cinta1a, cinta2a)"""
    z = 1.0; x, y, r = eje("shL", z, 0.03); c = (x - r - 0.01, y, z)
    f = banda(_miembro("shL"), (x, y, z), (0, 0, 1), (0, 1, 0), 0, PI2, 0.062, 0.004, 0.003, n=18, rmax=0.16); pieza(f, con_cruz(W, c, (0, 1, 0), (0, 0, 1), 0.021), "shL", "ripstop", prio=1.6)
    k = Vector((x - 0.03, y - r - 0.012, z)); sph(tuple(k), (0.017, 0.012, 0.016), W, "shL", seg=8, mat="ripstop")
    for i in range(colas):
        s = 1 - 2 * i; Lg = (0.13 if i == 0 else 0.095) * (0.75 if roto else 1)
        ribbon([tuple(k + Vector((-0.004 * s, -0.012, -0.006))), tuple(k + Vector((-0.012 * s - 0.004, -0.024, -Lg * 0.35))), tuple(k + Vector((-0.018 * s - 0.006, -0.03, -Lg * 0.7))), tuple(k + Vector((-0.02 * s - 0.008, -0.03, -Lg)))], 0.024, W, "shL", "cinta%da" % (i + 1), mat="ripstop", cara=(0.4, -1, 0))


def hombrera(side, col=W, vivo=G, s=1.0, mat="esmalte", luz=False, cruz=False, laminas=1, mat2=None):
    """casquete sobre el deltoides + láminas que bajan por fuera del brazo, con remaches y correa bajo la axila"""
    bn = "sh" + lado(side); x, y, r = eje("shR", 1.14, 0.03); t = math.radians(24); ez = (math.sin(t), 0, math.cos(t)); ex = (math.cos(t), 0, -math.sin(t)); c = (x - 0.006, y, 1.16)
    rad = (0.094 * s, 0.103 * s, 0.107 * s); th = lambda phi: math.radians(70 + 27 * math.cos(phi) - 7 * math.cos(2 * phi))
    cc = con_cruz(col, (side * (x + 0.075), y, 1.215), (0, 1, 0), ez, 0.022, vivo) if cruz else col
    fn = domo(c, rad, ez, ex, th, side); placa(fn, 8, 8, 0.007, cc, bn, mat, inset=0.05, dentro=(side * x, y, 1.14), prio=1.2)
    for i in range(laminas):
        z1 = 1.118 - i * 0.05; z0 = z1 - 0.062; q = 1.18 - 0.1 * i
        a0 = lambda v, q=q: PI / 2 - q * (0.82 + 0.18 * v); a1 = lambda v, q=q: PI / 2 + q * (0.82 + 0.18 * v)
        fn, cen = manga(bn, z0, z1, a0, a1, off=0.015 - 0.003 * i, extra=lambda a, v: 0.006 * (1 - v)); placa(fn, 7, 2, 0.006, vivo if i == laminas - 1 else col, bn, mat2 or mat, inset=0.06, dentro=cen, prio=1.0)
    xr = x + 0.094 * s * math.cos(t) * 0.86
    rv([(side * (xr - 0.012), y + sy * 0.074 * s, 1.165) for sy in (1, -1)], bn, 0.0055, d=(side * 0.7, 0, 0.3))
    cinta(bn, 1.085 - 0.05 * max(0, laminas - 1), ancho=0.02, mat="nailon", grosor=0.003, col=CINTA)   # por fuera la tapan las láminas
    if luz: lightbar((side * (xr + 0.004), y - 0.04, 1.178), (side * (xr + 0.004), y + 0.04, 1.178), bn, 0.0045)


def manga_tunica(sd, n):
    """manga corta y ancha de la túnica: gira entera con el hombro, así la tela no se estira ni se cruza al mover el brazo. Arriba cierra como un domo
    alrededor de la articulación (al girar queda en su sitio) y por dentro se pierde bajo la túnica del cuerpo, que ya no se deforma"""
    bn = "sh" + lado(sd); T = R.arbol_de((bn, "el" + bn[-1])); cx, cy, ra = eje(bn, 1.1, 0.04); zc, z0, NA, gr = 1.158, 1.04, 28, 0.0035
    ang = [PI2 * i / NA for i in range(NA)]; filas = [("t", v) for v in (0.0, 0.07, 0.2, 0.36, 0.52, 0.68, 0.84, 1.0)] + [("d", b) for b in (0.22, 0.45, 0.68, 0.92, 1.18)]
    def base(a, k, t):
        ca, sa = math.cos(a), math.sin(a)
        if k == "t": o, d = Vector((cx, cy, z0 + (zc - z0) * t)), Vector((sa, ca, 0)); r = ra + 0.008 + (0.012 if n == 1 else 0.009) * (1 - t) ** 1.4
        else: o, d = Vector((cx, cy, zc)), Vector((sa * math.cos(t), ca * math.cos(t), math.sin(t))); r = (ra + 0.008) * (1 - 0.04 * math.sin(t))
        h = T.ray_cast(o + d * 0.2, -d, 0.2); q = 0.2 - h[3] + 0.007 if h[0] is not None else 0.0; return o, d, max(r, min(q, r + 0.014))
    def pliegue(a, z): w = ss(zc + 0.03, z0, z); return w * (0.006 * math.sin(a * 5 + sd * 0.7 + 9 * (z - z0)) + 0.0035 * math.sin(a * 8 + 2.0 - 14 * z)) + 0.0035 * nz(Vector((a * 1.5, z * 30, sd * 4)))
    RR = np.array([[base(a, k, t)[2] for a in ang] for k, t in filas])
    for _ in range(2): RR = np.maximum(RR, (np.roll(RR, 1, 1) + np.roll(RR, -1, 1) + RR) / 3)
    f = F(); bm = f.bm
    def anillo(i, dentro=0.0): k, t = filas[i]; o = []; [o.append(bm.verts.new(base(a, k, t)[0] + base(a, k, t)[1] * (RR[i][m] + pliegue(a, base(a, k, t)[0].z + base(a, k, t)[1].z * RR[i][m]) - dentro))) for m, a in enumerate(ang)]; return o
    G_ = [anillo(3, gr), anillo(1, gr)] + [anillo(i) for i in range(len(filas))]   # el ruedo da la vuelta hacia adentro: tiene grosor y no se ve hueco
    for A, B in zip(G_, G_[1:]):
        for m in range(NA): m2 = (m + 1) % NA; bm.faces.new((A[m], A[m2], B[m2], B[m]))
    p = Vector((cx, cy, zc + (ra + 0.008) * 0.96)); h = T.ray_cast(p + Vector((0, 0, 0.1)), Vector((0, 0, -1)), 0.2); c = bm.verts.new((p.x, p.y, max(p.z, (h[0].z if h[0] is not None else 0) + 0.007)))
    for m in range(NA): bm.faces.new((G_[-1][m], G_[-1][(m + 1) % NA], c))
    def col(q, nn):
        k = hexc(TUNICA[n]); a = math.atan2(q.x - cx, q.y - cy)
        if abs(q.z - z0 - 0.017) < 0.0011: return mezcla(k, "#4d4a42", 0.5)
        if abs(q.z - z0 - 0.021) < 0.0009 and int((a + 4) * 34) % 2: return mezcla(k, "#4d4a42", 0.35)   # dobladillo y pespunte, como los de la túnica
        k = mezcla(k, "#8c897c", 0.30 * ss(0.05, 0.5, nz(q * 13 + Vector((3, sd, 7)))))
        return mezcla(k, "#77756c", 0.35 * ss(0.03, 0.0, q.z - z0) * ss(-0.1, 0.4, nz(q * 30))) if n < 4 else k
    m = pieza(f, col, bn, "tela", liso=True, prio=1.2); e.miembros[bn] = R.arbol_de((bn, "el" + bn[-1]), [m]); return m


def antebrazo(side, col=W, vivo=G, mat="esmalte", luz=False, barras=False):
    """protección de antebrazo: cáscara por fuera, abierta por dentro, con dos correas; deja libre la muñeca"""
    bn = "el" + lado(side); z0, z1 = 0.762, 0.925; rf = (min(eje(bn, z0, 0.025)[2], 0.054), min(eje(bn, z1, 0.025)[2], 0.058))   # regla común: radio total de 6,5 cm como máximo, 4 cm libres antes de la muñeca, sin reborde en la punta
    if barras:   # chatarra: tres pletinas de acero remachadas a dos correas
        x, y, r = eje(bn, 0.85, 0.03)
        for a in (PI / 2 - 0.75, PI / 2, PI / 2 + 0.75):
            fn, cen = manga(bn, z0, z1, a - 0.27, a + 0.27, off=0.003, rfijo=rf); placa(fn, 2, 4, 0.004, col, bn, mat, inset=0.1, dentro=cen)
            for zz in (0.80, 0.89): xa, ya, ra = eje(bn, zz, 0.02); rv([(xa + side * math.sin(a) * (min(ra, 0.057) + 0.007), ya + math.cos(a) * (min(ra, 0.057) + 0.007), zz)], bn, 0.005, d=(side * math.sin(a), math.cos(a), 0))
    else:
        w = lambda v: 1.95 - 0.5 * (1 - v) ** 2   # más envolvente arriba, en punta hacia la muñeca
        fn, cen = manga(bn, z0, z1, lambda v: PI / 2 - w(v), lambda v: PI / 2 + w(v), off=0.003, rfijo=rf)
        placa(fn, 10, 5, 0.004, col, bn, mat, inset=0.05, dentro=cen, prio=1.1)
        fn, cen = manga(bn, z1 - 0.034, z1 - 0.012, PI / 2 - 1.5, PI / 2 + 1.5, off=0.0045, rfijo=(rf[1], rf[1])); placa(fn, 8, 1, 0.0035, vivo, bn, mat, inset=0.08, dentro=cen)   # franja de color cerca del codo (al ras)
        if luz: xa, ya, ra = eje(bn, 0.85, 0.02); lightbar((xa + side * (min(ra, 0.056) + 0.0085), ya, 0.81), (xa + side * (min(ra, 0.056) + 0.0085), ya, 0.88), bn, 0.003)
    for zz in (0.80, 0.89): cinta(bn, zz, ancho=0.017, mat="nailon", grosor=0.002, sep=0.001, a0=PI / 2 + 1.7 if side > 0 else -PI / 2 + 1.7, a1=PI / 2 + PI2 - 1.7 if side > 0 else -PI / 2 + PI2 - 1.7)   # solo por dentro del brazo


def rodillera(side, col=W, vivo=G, mat="esmalte", blanda=False):
    bn = "kn" + lado(side); x = eje(bn, 0.40, 0.03)[0]; yf = frente(x, 0.45, 0.05, 0.07, q=0.9); c = (x, yf - 0.046, 0.452)
    th = lambda phi: math.radians(72 + 9 * math.cos(phi))
    fn = domo(c, (0.07, 0.058, 0.05) if blanda else (0.078, 0.064, 0.056), (0, 1, 0), (0, 0, -1), th); placa(fn, 6, 6, 0.006, col, bn, "goma" if blanda else mat, inset=0.06, dentro=(x, yf - 0.06, 0.45), prio=1.1)
    if not blanda:
        fn = domo((x, yf - 0.022, 0.462), (0.03, 0.03, 0.036), (0, 1, 0), (0, 0, -1), lambda phi: math.radians(50)); placa(fn, 4, 4, 0.005, vivo, bn, mat, inset=0.08, dentro=(x, yf - 0.06, 0.45))
    cinta(bn, 0.36, ancho=0.02, mat="nailon", grosor=0.003, col=CINTA)   # bajo la articulación (z 0,42): encima, al doblar la rodilla quedaba como un aro suelto


def canillera(side, col=W, vivo=G, mat="esmalte"):
    """espinillera con arista al centro, punta arriba bajo la rodilla y dos correas atrás"""
    bn = "kn" + lado(side); z0, z1 = 0.175, 0.385; w = lambda v: 1.2 - 0.45 * v ** 2
    fn, cen = manga(bn, z0, z1, lambda v: -w(v), lambda v: w(v), off=0.009, extra=lambda a, v: 0.008 * math.exp(-(a / 0.3) ** 2) + 0.006 * v)
    placa(fn, 8, 6, 0.006, col, bn, mat, inset=0.05, dentro=cen, prio=1.1)
    fn, cen = manga(bn, z0 - 0.004, z0 + 0.03, -1.1, 1.1, off=0.014); placa(fn, 6, 1, 0.005, vivo, bn, mat, inset=0.08, dentro=cen)
    for zz in (0.34, 0.235): cinta(bn, zz, ancho=0.018, mat="nailon", a0=1.0, a1=PI2 - 1.0, grosor=0.003, col=CINTA)


def muslera(side, col=W, vivo=G, mat="esmalte"):
    """placa de muslo al frente y por fuera, colgada del cinturón con dos tirantes"""
    bn = "th" + lado(side); z0, z1 = 0.545, 0.735
    fn, cen = manga(bn, z0, z1, lambda v: -0.25 - 0.1 * v, lambda v: PI / 2 + 0.55 - 0.25 * (1 - v), off=0.011, extra=lambda a, v: 0.004 * math.sin(PI * v))
    placa(fn, 8, 5, 0.006, col, bn, mat, inset=0.05, dentro=cen, prio=1.1)
    fn, cen = manga(bn, z0 - 0.004, z0 + 0.028, -0.2, PI / 2 + 0.25, off=0.016); placa(fn, 6, 1, 0.005, vivo, bn, mat, inset=0.08, dentro=cen)
    for a in (0.25, 1.35):
        p0, d0 = manga(bn, z1 - 0.01, z1, a, a, off=0.018)[0](0, 0); p1, d1 = manga(bn, 0.775, 0.785, a, a, off=0.016)[0](0, 1)
        obox(tuple(p0), tuple(p1), 0.022, 0.005, CU, bn, bev=0.0015, mat="nailon"); rv([tuple(p0 + d0 * 0.002 + Vector((0, 0, -0.012)))], bn, 0.005, d=tuple(d0))
    cinta(bn, 0.60, ancho=0.02, mat="nailon", grosor=0.003, col=CINTA)


def botiquin_muslo(side):
    """botiquín de pierna: caja con tapa, cruz pintada, cierre y dos correas"""
    bn = "th" + lado(side); y = eje(bn, 0.62, 0.04)[1]; xo = side * (costado(side, 0.62) + 0.02)
    box((xo, y + 0.005, 0.615), (0.046, 0.105, 0.135), con_cruz(W, (xo + side * 0.023, y + 0.005, 0.60), (0, 1, 0), (0, 0, 1), 0.02), bn, bev=0.012, mat="ripstop", prio=1.5)
    box((xo + side * 0.003, y + 0.005, 0.668), (0.05, 0.109, 0.04), GD, bn, bev=0.009, mat="ripstop"); box((xo + side * 0.028, y + 0.005, 0.652), (0.005, 0.022, 0.02), "#9a9ea2", bn, bev=0.0015, mat="cromo")
    for zz in (0.655, 0.582): cinta(bn, zz, ancho=0.02, mat="nailon", grosor=0.003, col=CINTA)
    obox((xo - side * 0.004, y + 0.005, 0.68), (side * (costado(side, 0.79) + 0.004), y, 0.795), 0.024, 0.005, CU, bn, bev=0.0015, mat="nailon")   # tirante al cinturón


def bolsillos(xs=(0.15, -0.15), col=W):
    for x in xs: pouch(x, 0.80, col, y=0.10)


def tijeras(x=0.062):
    """tijeras de trauma en su funda, al cinturón"""
    y = frente(x, 0.81, 0.03, 0.06) + 0.012; box((x, y, 0.80), (0.034, 0.016, 0.085), GR, "hips", bev=0.005, mat="nailon")
    for dx in (-0.008, 0.008): tor(0.0085, 0.003, (x + dx, y + 0.002, 0.853), OR_ if dx > 0 else GR, "hips", rot=(R90, 0, 0), mat="plastico")


def foco(n=1):
    """linterna frontal en la capucha: luz blanca, sin neón"""
    z = 1.572; y = frente(0, z, 0.04, 0.02, q=1.0) + 0.004; box((0, y - 0.004, z), (0.05 + 0.04 * (n > 1), 0.014, 0.026), GR, "head", bev=0.004, curva=2.5, mat="polimero"); lbind((0, y + 0.006, z), "head", 0.011)
    if n > 1:
        for sx in LADOS: lbind((sx * 0.034, y + 0.002, z - 0.001), "head", 0.006)


def radio():
    """radio en el pecho, lado izquierdo: caja, antena corta, rejilla y luz piloto"""
    x, z = -0.105, 1.185; y = frente(x, z, 0.04, 0.07, q=1.0) + 0.014; box((x, y, z), (0.044, 0.026, 0.08), GR, "chest", bev=0.007, mat="polimero"); cy2(0.0035, 0.085, (x - 0.012, y, z + 0.08), "#1b1b1c", "chest", bev=0, mat="goma")
    box((x, y + 0.0135, z - 0.012), (0.03, 0.003, 0.034), "#17181a", "chest", bev=0.001, mat="tela"); lbind((x + 0.012, y + 0.014, z + 0.027), "chest", 0.004)


def cuerda(side=-1):
    """cuerda de rescate enrollada al cinturón, con mosquetón"""
    x = side * (costado(side, 0.76) + 0.03); y = -0.035
    for k, t in enumerate((0, 14, -12)): tor(0.058 - 0.004 * k, 0.0095, (x + side * 0.011 * k, y, 0.735), G if k == 1 else W, "hips", rot=(0, R90, math.radians(t)), mat="soga")
    box((x + side * 0.012, y, 0.795), (0.04, 0.02, 0.03), CU, "hips", bev=0.004, mat="nailon"); tor(0.017, 0.0035, (x + side * 0.03, y + 0.03, 0.80), AL, "hips", rot=(0, R90, 0), esc=(1, 0.65, 1), mat="cromo")


def camilla():
    """camilla enrollable: lona naranja enrollada en sus dos varas, tres amarras, sujeta al costado izquierdo de la mochila (no cruza el tanque)"""
    x, y, z = -0.185, -0.342, 1.19; q = math.radians(7); rot = (0, q, 0); ax = Vector((math.sin(q), 0, math.cos(q))); c = Vector((x, y, z))
    def lona(p, n): d = (p - c).dot(ax); return hexc("#a84c1c") if abs((d * 9 + math.atan2(p.y - y, p.x - x) / PI2) % 1 - 0.5) > 0.46 else hexc(OR_)
    cy2(0.05, 0.60, (x, y, z), lona, "pack", rot=rot, bev=0.012, mat="lona", prio=1.3)
    for dx in (-0.019, 0.019):
        cy2(0.011, 0.84, (x + dx, y, z), AL, "pack", rot=rot, bev=0.002, metal=1)
        for k in (-1, 1): cy2(0.0155, 0.085, tuple(Vector((x + dx, y, z)) + ax * k * 0.385), "#1d1d1f", "pack", rot=rot, bev=0.004, mat="goma")
    for dz in (-0.21, 0.0, 0.21):
        p = c + ax * dz; tor(0.0515, 0.0055, tuple(p), CU, "pack", rot=rot, mat="nailon"); box((p.x - 0.03, p.y - 0.045, p.z), (0.03, 0.007, 0.026), "#9a9ea2", "pack", rot=(0, q, math.radians(-30)), bev=0.002, mat="cromo")
    for zz, (xa, ya) in ((1.175, (-0.15, -0.262)), (0.99, (-0.115, -0.268))):   # amarras al saco de dormir y a la mochila
        p = c + ax * (zz - z); obox((p.x + 0.02, p.y + 0.04, zz), (xa, ya, zz), 0.03, 0.006, CU, "pack", bev=0.002, mat="nailon")
    ribbon([tuple(c + ax * -0.21 + Vector((-0.04, -0.035, -0.01))), tuple(c + ax * -0.27 + Vector((-0.055, -0.045, -0.03))), tuple(c + ax * -0.33 + Vector((-0.065, -0.045, -0.04))), tuple(c + ax * -0.39 + Vector((-0.07, -0.04, -0.05)))], 0.024, CU, "pack", "cinta3a", mat="nailon", cara=(0.5, -1, 0))   # punta suelta de la amarra


def capa():
    """capa blanca con ribete verde (capaa..c): va abrochada arriba de la mochila, por detrás del tanque y del asta, y cae hasta la pantorrilla"""
    cape(W, z0=1.24, z1=0.36, w0=0.22, w1=0.42, y0=-0.385, bn="pack", flare=0.08, borde=G)


def estandarte():
    """estandarte de punto de reunión: asta en el costado izquierdo de la mochila con dos abrazaderas, travesaño y paño con cruz (panueloa, panuelob)"""
    x, y = -0.2, -0.335; z0, z1 = 0.86, 1.86
    def asta(p, n): return hexc(G) if (p.z - 0.9) % 0.26 < 0.045 else hexc(W)
    cy2(0.009, z1 - z0, (x, y, (z0 + z1) / 2), asta, "pack", bev=0.001, mat="esmalte", prio=1.4); cy2(0.013, 0.05, (x, y, z0 + 0.02), GR, "pack", bev=0.004, mat="goma")
    zc = 1.815; cy2(0.006, 0.26, (x - 0.115, y, zc), AL, "pack", rot=(0, R90, 0), bev=0.001, metal=1); sph((x, y, z1 + 0.012), (0.016, 0.016, 0.022), G, "pack", seg=10, mat="esmalte")
    for xx in (x - 0.245, x + 0.014): sph((xx, y, zc), (0.01, 0.01, 0.01), AL, "pack", seg=8, mat="cromo")
    for zz, (xa, ya) in ((1.175, (-0.16, -0.262)), (0.99, (-0.115, -0.272))):
        box((x, y, zz), (0.036, 0.036, 0.032), GR, "pack", bev=0.006, mat="polimero"); obox((x + 0.012, y + 0.016, zz), (xa, ya, zz), 0.028, 0.008, GR, "pack", bev=0.002, mat="polimero")
    xa, xb, zt, zb = x - 0.232, x - 0.022, zc - 0.008, 1.45
    def pt(u, v): return Vector((xa + (xb - xa) * u, y - 0.004 + 0.007 * v * math.sin(u * 5 + 0.8), zt + (zb + 0.055 * (1 - abs(2 * u - 1)) - zt) * v))   # cola de golondrina
    cx, cz = (xa + xb) / 2, 1.655
    def pinta(p, n):
        a, b = abs(p.x - cx), abs(p.z - cz)
        if (a < 0.021 and b < 0.066) or (b < 0.021 and a < 0.066): return hexc(G)
        if min(p.x - xa, xb - p.x) < 0.011 or zt - p.z < 0.016: return hexc(G)
        return mezcla(W, "#b9beb4", 0.3 * ss(0.15, 0.55, nz(p * 9)))
    tela("panuelo", "pack", pt, 6, 10, 2, 4, pinta, grosor=0.003, prio=1.3, choca=0)


def gola(col=W, vivo=G):
    """cuello rígido con ribete sobre la base de la capucha"""
    gorget(col, 0.112, 0.07, 1.318); tor(0.114, 0.007, (0, 0, 1.352), vivo, "chest", mat="esmalte")


def suero(sd): pouch_suero_v2(sd)


def pouch_suero_v2(sd):
    x = sd * 0.16; y = max(0.11, frente(x, 0.74, 0.06, 0.1) + 0.02); P = [(x, y, 0.85), (x, y, 0.795), (x, y, 0.69)]; hs = cuelga("suero" + lado(sd), "hips", P, rig=0.05, am=0.95, tope=0.9); rg = r_cadena(hs, P); f = r_fijo(hs[1])
    tube([P[0], P[1]], 0.003, "#cfd3cf", "hips", mat="goma", regla=rg, lados=5); box((x, y, 0.74), (0.064, 0.03, 0.1), "#cfe3df", "hips", bev=0.014, mat="silicona", regla=f, prio=1.1)
    box((x, y + 0.0155, 0.735), (0.04, 0.003, 0.045), W, "hips", bev=0.001, mat="lona", regla=f); box((x, y, 0.793), (0.05, 0.012, 0.01), G, "hips", bev=0.002, mat="plastico", regla=f)


# ------------------------------------------------------------------ los cuatro niveles
def medica(n):
    global CINTA
    CINTA = "#aeb3ab" if n == 4 else None; tanque(n)
    for sd in LADOS: manga_tunica(sd, n)
    if n < 4: tirantes_bolso(GR, x=0.1, gira=-0.18, cinta=1.035)   # el bolso y el tanque cuelgan de los hombros; en el 4 los tapa la capa
    if n == 1:   # Paramédica (traje inicial): liviana, todo a mano
        estetoscopio(); brazal(2); bolsillos(); tijeras(); botiquin_muslo(1)
        for sd in LADOS: rodillera(sd, GR, GR, blanda=True)
    if n == 2:   # Rescatista: protección blanca moldeada, cuerda y radio
        P = dict(a=W, b=GR, v=G, mat="esmalte", matb="polimero", em="cruz"); t = R.cabeza_arbol(); R.conjunto(P, 2, "hombro brazo codo pierna bota"); R.muslo(-1, P, 2)
        c = R.casco(P, 2, 52, 14, -6, t, dict(emblema=("cruz", 0.0, 0.035, 0.03, G))); R.cresta(G, t, 35, 160, 0.03, 0.016, mat="esmalte")
        brazal(2); bolsillos(); tijeras(); botiquin_muslo(1); cuerda(-1); radio(); foco(1)
    if n == 3:   # Trauma: acero recuperado y esmalte saltado, camilla enrollable a la espalda
        P = lambda sd: dict(a=BONE if sd < 0 else STEEL, b=STEEL if sd < 0 else BONE, v=G, mat="pintura" if sd < 0 else "chapa", matb="chapa" if sd < 0 else "pintura", mv="pintura", em="cruz"); Q = P(-1); t = R.cabeza_arbol()
        R.conjunto(P, 3, "hombro brazo codo muslo pierna bota", s=1.12); R.peto(Q, 3, z0=1.09, dibujo=dict(peligro=(-0.095, -0.075), rejilla=None)); gola(STEEL, GD); R.casco(P(1), 3, 50, 6, -18, t, dict(emblema=("cruz", 0.0, 0.035, 0.03, "#e8ebe6"))); R.mejillas(Q, tree=t); R.cresta(OR_, t, 30, 165, 0.03, 0.02, mat="pintura"); R.cinto(Q, 3, frente_=False); R.apoya()
        brazal(2, roto=True); bolsillos(); tijeras(); camilla(); suero(1); radio(); foco(1)
    if n == 4:   # Cirujana de campo: blanca entera, ribetes verdes, luces blancas, capa y estandarte
        P = dict(a=W, b="#24483a", v=G, mat="esmalte", matb="polimero", em="cruz"); t = R.cabeza_arbol(); R.conjunto(P, 4, "hombro brazo codo muslo pierna bota", s=1.2); pe = R.peto(P, 4, z0=1.09); R.cinto(P, 4)
        R.casco(P, 4, 46, 2, -30, t, dict(galon=[(0.03, 0.018, 0.25, G)])); R.mejillas(P, tree=t); R.cresta(G, t, 30, 180, 0.022, 0.05, mat="esmalte", forma=lambda q: 0.35 + 0.65 * math.sin(math.pi * q))
        for sd in LADOS: R.orejera(sd, 0.034, W, G, t, mat="esmalte", luz=True, sale=0.014); suero(sd)
        R.luces(pe, [(0.2, 0.82), (0.8, 0.82)], "chest", 0.008); R.apoya()
        gola(); capa(); estandarte(); foco(3); tijeras()
