# Metrorunners · tools/blender/npc/ruben.py — Rubén Balacera, operador de radio de PM-01 (NPC). Hecho con el taller de personajes.py.
# Uso (desde la raíz del repo):
#   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P tools/blender/npc/ruben.py -- <carpeta .glb> [carpeta fotos]
# Sale npc_ruben.glb (va en modelos/trajes/ y después: npm run trajes npc_ruben): una malla con pesos para los huesos del juego (como p_<vocación>.glb), así usa las mismas posturas.
# Look aprobado por Matías (2026-12-14): calcado de su personaje de rol. 60 años, gordo, moreno, trenzas y barba blancas, tatuajes,
# cadenas, chaleco inflado verde agua, musculosa, jeans anchos rotos y zapatillas impecables. Cara tapada con lentes oscuros y máscara.
import sys, os, math
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, ".."))
import bpy, bmesh
from mathutils import Vector, Euler, Matrix, noise
import personaje_lib as L
import personajes as P
import ropa as RO
import gafas as GAF, mascaras as MASC
from personaje_lib import F, blando, duro, rigido, banda, parche, arbol, pliegues, ss, mezcla, hexc, AX, LX, r_fijo, r_torso, r_piernas, r_brazo

PI = math.pi
PIEL, PIEL2 = "#87573a", "#683f28"
TINTA = "#161a24"
BLANCO_PELO = "#e9e5dc"
TEAL, TEAL2, TEAL3 = "#2f9fcf", "#1b5f8a", "#6cc6ea"
ORO, ORO2 = "#c9a24a", "#8f6f2a"
PLATA = "#c3c6c8"
JEAN, JEAN2 = "#8ea7bc", "#5f7a93"
TANK = "#f1ede3"
SN, SN2 = "#f3f1ec", "#e3e0d8"


# ------------------------------------------------------------------ tatuajes (tinta vieja: azul negruzca, algo corrida)
def _linea(d, w): return max(0.0, 1 - abs(d) / w)


def _disco(r, R, borde=0.0016): return 1.0 if r < R - borde else _linea(r - R, borde)


def _rosa(u, v, R):
    """rosa de tatuaje negro y gris: pétalos en espiral con relleno degradado, contorno grueso y dos hojas"""
    r = math.hypot(u, v); th = math.atan2(v, u); k = 0.0
    if r < R:
        for ring, giro in ((1.0, 0.0), (0.74, 0.7), (0.5, 1.5), (0.28, 2.4)):
            rr = R * ring * (0.82 + 0.18 * math.cos(4 * th + giro))
            k = max(k, _linea(r - rr, 0.0022))
            if r < rr: k = max(k, 0.25 + 0.45 * ss(rr * 0.55, rr, r))   # sombra: más oscura hacia el borde de cada pétalo
    k = max(k, _linea(r - R * (0.82 + 0.18 * math.cos(4 * th)), 0.0026))
    for sg in (-1, 1):
        lu, lv = u - sg * R * 1.15, v + R * 0.62; ang = 0.7 * sg; qu, qv = lu * math.cos(ang) + lv * math.sin(ang), -lu * math.sin(ang) + lv * math.cos(ang)
        e = (qu / (R * 0.62)) ** 2 + (qv / (R * 0.26)) ** 2
        if e < 1.15: k = max(k, _linea(e - 1, 0.15), 0.45 * (e < 1) * ss(-0.2, 1.0, qv / (R * 0.26)), _linea(qv, 0.0016) * (e < 1))
    return min(1.0, k)


def _reloj(u, v, R):
    r = math.hypot(u, v); th = math.atan2(v, u); k = max(_linea(r - R, 0.0028), _linea(r - R * 0.88, 0.0014))
    if R * 0.72 < r < R * 0.84 and abs(((th / (2 * PI)) * 12) % 1 - 0.5) > 0.44: k = 1.0
    for ang, lg in ((1.15, 0.52), (-0.35, 0.78)):
        ux, vx = math.cos(ang), math.sin(ang); t = u * ux + v * vx
        if -0.003 < t < R * lg: k = max(k, _linea(-u * vx + v * ux, 0.0018))
    if R * 0.88 < r < R: k = max(k, 0.55)
    elif r < R * 0.7: k = max(k, 0.14 + 0.2 * ss(0.0, R * 0.7, r))
    return min(1.0, k)


def _estrella(u, v, R):
    th = math.atan2(v, u); r = math.hypot(u, v); rr = R * 0.5 / max(0.35, math.cos(((th + PI / 2) % (2 * PI / 5)) - PI / 5))
    rr = min(rr, R)
    return min(1.0, _linea(r - rr, 0.0018) + (r < rr) * (0.35 + 0.4 * (u > 0)))


def _dados(u, v, L2):
    k = 0.0
    for (cu, cv, g, pips) in ((0.0, 0.0, 0.35, ((0, 0), (-1, -1), (1, 1))), (L2 * 0.95, -L2 * 0.45, -0.3, ((-1, -1), (1, 1), (-1, 1), (1, -1)))):
        du, dv = u - cu, v - cv; qu, qv = du * math.cos(g) + dv * math.sin(g), -du * math.sin(g) + dv * math.cos(g)
        m = max(abs(qu), abs(qv))
        if m < L2 / 2 + 0.002:
            k = max(k, _linea(m - L2 / 2, 0.0024), 0.18 + 0.25 * ss(-L2 / 2, L2 / 2, qu))
            for (pu, pv) in pips: k = max(k, _disco(math.hypot(qu - pu * L2 * 0.27, qv - pv * L2 * 0.27), L2 * 0.09, 0.001))
    return min(1.0, k)


def _telarana(u, v, R):
    r = math.hypot(u, v); th = math.atan2(v, u)
    if r > R: return 0.0
    k = max(0.0, _linea(((th / (2 * PI) * 10) % 1 - 0.5) * r * 2 * PI / 10, 0.0012) * 0)
    sec = (th / (2 * PI) * 10) % 1
    k = max(k, _linea(min(sec, 1 - sec) * 2 * PI * r / 10, 0.0012))
    for ring in (0.3, 0.55, 0.8, 1.0):
        rr = R * ring * (1 - 0.12 * math.sin(sec * PI)); k = max(k, _linea(r - rr, 0.0013))
    return min(1.0, k)


def _rosario(u, v, u0, v0, v1, vueltas=0.9, R=0.0046):
    """cuentas de rosario que suben en espiral por el antebrazo y terminan en una cruz"""
    k = 0.0; per = 2 * PI * 0.055
    for i in range(30):
        t = i / 29; bu = (u0 + t * vueltas * per + per / 2) % per - per / 2; bv = v0 + (v1 - v0) * t
        du = (u - bu + per / 2) % per - per / 2
        k = max(k, _disco(math.hypot(du, v - bv), R, 0.0012) * (0.55 + 0.45 * (du < 0)))
    du = (u - u0 + per / 2) % per - per / 2; dv = v - (v0 - 0.022)
    if (abs(du) < 0.0032 and abs(dv) < 0.017) or (abs(du) < 0.011 and abs(dv - 0.006) < 0.0032): k = 1.0
    return k


def _humo(p, sem):
    """humo negro y gris de relleno: bandas suaves que se enroscan"""
    q = Vector((p.x * 14 + sem, p.y * 14, p.z * 9)); n = noise.noise(q) + 0.5 * noise.noise(q * 2.3)
    return 0.38 * ss(0.0, 0.18, n) * (1 - ss(0.22, 0.42, n)) + 0.28 * _linea(n - 0.2, 0.014)


def tinta(c, k, p):
    if k <= 0.01: return c
    return mezcla(c, TINTA, min(0.88, k * 0.92))


def piel_brazo(s):
    """piel del brazo con la manga de tatuajes negro y gris completa (motivos grandes: se leen de lejos)"""
    def c(p, n):
        b = hexc(PIEL); b = mezcla(b, PIEL2, 0.25 * ss(-0.02, -0.06, p.y) + 0.08 * noise.noise(p * 30))
        a = math.atan2(p.y, (p.x - s * 0.205) * s); u = a * 0.055; v = p.z; k = 0.0
        if 0.768 < v < 0.79: k = max(k, _linea(v - 0.771, 0.0015), _linea(v - 0.787, 0.0015), ((abs((u * 90) % 1 - 0.5) < 0.22 + 0.25 * (v - 0.771) / 0.016) and 0.772 < v < 0.786) * 0.9)
        if s > 0: fig = max(_rosa(u - 0.03, v - 1.1, 0.044), _dados(u - 0.035, v - 0.9, 0.032), _estrella(u + 0.06, v - 1.02, 0.016), _estrella(u - 0.1, v - 0.995, 0.012), _telarana(u + 0.086, v - 0.965, 0.03))
        else: fig = max(_reloj(u - 0.035, v - 1.095, 0.042), _rosario(u, v, 0.03, 0.82, 0.97), _estrella(u + 0.055, v - 1.0, 0.014), _telarana(u + 0.086, v - 0.965, 0.03))
        if 0.8 < v < 1.2: k = max(k, _humo(p, s * 5.0) * ss(0.8, 0.84, v) * ss(1.21, 1.16, v) * (1 - min(1.0, fig * 4)))
        k = max(k, fig)
        return (*tinta(b, k, p), "piel")
    return c


def piel_mano(p, n):
    b = hexc(PIEL); k = 0.0
    s = 1 if p.x > 0 else -1
    if p.z > 0.69 and abs(p.y - 0.0) < 0.06: k = max(k, _estrella((p.y - 0.012) * 1.0, p.z - 0.705, 0.008) if s < 0 else 0.0)
    if p.z > 0.715: k = max(k, _linea(p.z - 0.73, 0.0012) * 0.8)
    return (*tinta(b, k, p), "piel")


# ------------------------------------------------------------------ piezas
def musculosa():
    """musculosa blanca de algodón acanalado sobre la guata"""
    def ext(f):
        f.esf((0, 0.08, 0.96), (0.178, 0.168, 0.168)).esf((0, 0.05, 0.875), (0.17, 0.14, 0.085))     # guata
        f.esf((0, -0.02, 1.0), (0.17, 0.11, 0.14))                                                      # cintura ancha
        for s in (-1, 1): f.esf((s * 0.1, 0.07, 1.16), (0.085, 0.06, 0.06))                             # pecho caído
    def col(p, n):
        ax = abs(p.x); sc = None
        if p.y > -0.01 and p.z > 1.235 - 0.07 * max(0.0, 1 - (ax / 0.095) ** 2) and ax < 0.095: sc = True          # escote
        if ax > 0.112 and p.z > 1.085: sc = True                                                                   # sisas hondas
        if p.y < -0.01 and ax < 0.085 and p.z > 1.255: sc = True
        if sc:
            b = mezcla(PIEL, PIEL2, 0.15)
            k = 0.0
            if p.y > 0.02 and 1.2 < p.z < 1.29:   # golondrinas en el pecho, bajo las clavículas
                for sg in (-1, 1):
                    u, v = p.x - sg * 0.07, p.z - 1.225; k = max(k, _estrella(u, v, 0.01) * 0.0, _linea(math.hypot(u * 1.3, v * 2.6) - 0.016, 0.0016), (math.hypot(u * 1.3, v * 2.6) < 0.016) * 0.55)
            return (*tinta(hexc(b), k, p), "piel")
        c = hexc(TANK)
        c = mezcla(c, "#000000", 0.06 * (math.sin(math.atan2(p.x, p.y) * 260) > 0.3))   # acanalado
        return (*c, "tela")
    def caida(p):
        d = 0.0
        if p.y > 0.04: d += 0.0022 * math.sin((p.z - 0.9) * 70 + abs(p.x) * 30) * ss(1.08, 0.98, p.z) * ss(0.86, 0.92, p.z)   # tela que se arruga sobre la guata
        d += 0.0016 * math.sin(math.atan2(p.x, p.y) * 9 + p.z * 20) * ss(0.9, 0.84, p.z)                                       # ruedo que cae suelto
        return d
    return P.torso(col, sw=0.19, fondo=0.13, bajo=0.83, cuello=0.0, amp=0.0, plg=caida, tris=3200, sem=4.0, extra=ext, ruedo=0.007, costuras=False, pecho=0.6, cintura=1.25, cadera=1.15, sisa=0, canesu=0, dobladillo=0, nombre="musculosa")


def chaleco():
    """chaleco inflado verde agua brillante, holgado, abierto adelante, cuello alto, con un parche de cinta y una etiqueta en blanco"""
    def gajo(p):
        u = ((p.z - 0.86) / 0.054) % 1.0; d = min(u, 1 - u) * 0.054                       # distancia a la costura más cercana
        puf = 0.0105 * (1 - math.exp(-(d / 0.0075) ** 2)) - 0.005 + 0.0007 * math.sin(p.x * 90 + p.z * 40) * (1 - math.exp(-(d / 0.012) ** 2))
        lado = math.exp(-(((abs(p.x) - 0.2) if p.y < 0 else 9) / 0.01) ** 2) * 0.004       # costura del costado
        return (puf - lado) * ss(0.86, 0.9, p.z) * ss(1.3, 1.25, p.z)
    def ext(f):
        f.esf((0, 0.085, 0.97), (0.205, 0.188, 0.18)).esf((0, 0.055, 0.89), (0.2, 0.162, 0.085)).esf((0, -0.02, 1.02), (0.2, 0.135, 0.15))
        for s in (-1, 1): f.esf((s * 0.12, 0.06, 1.16), (0.1, 0.085, 0.08))
    def col(p, n):
        u = ((p.z - 0.86) / 0.054) % 1.0; d = min(u, 1 - u) * 0.054
        c = mezcla(TEAL, TEAL2, 0.55 * math.exp(-(d / 0.0045) ** 2))   # azul más oscuro en cada costura de los gajos
        c = mezcla(c, TEAL2, 0.35 * ss(0.4, -0.4, math.sin((p.z - 0.84) * 21 * 2 / 2 * 2)) * 0)  # (sombra de gajos: la pone el relieve)
        if p.y > 0.05 and 1.07 < p.z < 1.105 and 0.085 < p.x < 0.145: return (*hexc("#e2dccb"), "tela")   # etiqueta en blanco (sin marca)
        if p.y > 0.04:   # bolsillos de mano con cierre, en diagonal
            for sg in (-1, 1):
                t = ((p.x * sg - 0.1) * 0.55 + (p.z - 0.93)); w = abs((p.x * sg - 0.1) * 0.85 - (p.z - 0.93) * 0.5)
                if abs(t) < 0.0035 and w < 0.05: return (*hexc("#9aa0a4" if int(w * 900) % 2 else "#1b1d1e"), "metal")
                if abs(t) < 0.007 and w < 0.053: return (*hexc(TEAL2), "nailon")
        return (*c, "nailon")
    pt = P.torso(col, sw=0.212, fondo=0.155, bajo=0.875, cuello=0.034, amp=0.0, tris=4200, sem=2.0, extra=ext, plg=gajo, ruedo=0.012, costuras=False, pecho=0.5, cintura=1.3, cadera=1.12, sisa=0, canesu=0, dobladillo=0, nombre="chaleco")
    abre = lambda z: 0.04 + 0.1 * ss(1.3, 0.9, z)
    fina = pt.alta if pt.alta is not None else pt.bm
    borra = [fc for fc in fina.faces if fc.calc_center_median().y > 0.02 and abs(fc.calc_center_median().x) < abre(fc.calc_center_median().z)]
    bmesh.ops.delete(fina, geom=borra, context="FACES"); fina.edges.ensure_lookup_table()
    for _ in range(2):
        for v in {v for e in fina.edges if e.is_boundary for v in e.verts}:
            if v.co.y > 0.0 and v.co.z < 1.33: v.co.x = math.copysign(abre(v.co.z), v.co.x)
    n = sum(len(fc.verts) - 2 for fc in fina.faces)
    pt.bm = L._evalua(fina.copy(), [("DECIMATE", dict(decimate_type="COLLAPSE", ratio=3800 / n))]); bmesh.ops.triangulate(pt.bm, faces=pt.bm.faces[:]); pt.bm.normal_update()
    # vivo grueso que cierra cada borde de la abertura (el chaleco tiene cuerpo, no es de papel)
    tv = arbol([pt]); f = F(12); f2 = F(12)
    for s in (-1, 1):
        pts = []
        for i in range(30):
            z = 0.872 + (1.315 - 0.872) * i / 29; x = s * abre(z)
            h = tv.ray_cast(Vector((x + s * 0.004, 0.4, z)), Vector((0, -1, 0)), 0.5)
            if h[0] is not None: pts.append(h[0] + Vector((-s * 0.002, -0.004, 0)))
        if len(pts) > 3: f.tubo(pts, 0.0092); f2.tubo(pts, 0.0092)
    con_alta("vivo", f, f2, (*hexc(TEAL2), "nailon"), r_torso, "nailon", 1.0, 0.006, voxel=0.0022, tris=1400)
    for s in (-1, 1):   # sisa: ribete donde sale el brazo
        duro("sisa", F().toro((s * 0.186, -0.004, 1.13), 0.07, 0.008, Euler((0, s * 1.35, 0)), (1, 1.05, 1.15), n=22, m=6), (*hexc(TEAL2), "nailon"), r_torso, liso=True)
    return pt


def jeans():
    bajo = lambda p, n: (*mezcla(JEAN, "#b7c8d6", 0.45 * ss(0.0, 0.07, p.y) * ss(0.25, 0.7, p.z) * ss(0.92, 0.75, p.z)), "tela")   # lavado parejo, más claro al frente del muslo
    class FJ(F):   # piernas separadas: el muslo se aplana por dentro para que el voxel no las funda en un faldón entre las piernas
        def tubo(s, pts, r):
            rs = r if isinstance(r, (list, tuple)) else [r] * len(pts)
            for i in range(len(pts) - 1):
                a, b = Vector(pts[i]), Vector(pts[i + 1]); n = max(2, int((b - a).length / 0.006))
                for k in range(n + 1):
                    t = k / n; c = a.lerp(b, t); rr = rs[i] + (rs[i + 1] - rs[i]) * t; sg = 1 if c.x > 0 else -1
                    if abs(c.x) - rr < 0.009 and c.z > 0.4:
                        rx = (abs(c.x) + rr - 0.009) / 2; s.esf((sg * (0.009 + rx), c.y, c.z), (rx, rr * 1.04, rr * 0.9))
                    else: s.esf(c, rr)
            return s
        def __init__(s, seg=16):
            super().__init__(seg)
            if not getattr(FJ, "hecho", False):   # tela suelta atrás: rellena entre los glúteos para que el jeans no se meta (corte holgado)
                FJ.hecho = True
                s.esf((0, -0.062, 0.805), (0.085, 0.058, 0.072)).esf((0, -0.05, 0.765), (0.06, 0.05, 0.04))
    FJ.hecho = False
    viejo = P.F; P.F = FJ
    try: return P.pantalon(bajo, r=1.22, amp=0.0055, tris=3600, sem=11.0, largo=0.16, gluteo=1.05, cadera=1.12, basta=0.92, mat="tela", doble=True)
    finally: P.F = viejo


def zapatillas():
    def col(p, n):
        x = LX if p.x > 0 else -LX
        lado = abs(p.x - x) > 0.034
        if p.y < -0.035 and p.z > 0.05: return (*hexc(TEAL), "cuero")                                     # talón
        if lado and 0.05 < p.z < 0.115 and abs(p.y - 0.01 - (p.z - 0.05) * 0.4) < 0.03: return (*hexc(TEAL), "cuero")   # franja lateral (sin marca)
        if p.z > 0.145: return (*hexc(TEAL2), "cuero")                                                     # cuello acolchado
        return (*hexc(SN), "cuero")
    P.botas(col, suela="#efece4", cana=0.165, puntera=None, cordones=True, borde=None, mat="cuero")


def cabeza():
    P.cabeza(PIEL, None, ojos=False, cejas=BLANCO_PELO)
    cb = next(p for p in L.PARTES if p.nombre == "cabeza")
    base = cb.color
    def col(p, n):
        c = base(p, n); c = c[:3] if len(c) == 4 else hexc(c)
        if p.z > 1.47 and p.y < 0.075: c = mezcla(c, "#3a2418", 0.35)   # cuero cabelludo entre las trenzas
        if p.z < 1.36 and p.y > -0.03:   # cuello: corona y escritura
            k = _linea(p.z - 1.338 - 0.004 * math.sin(p.x * 600), 0.0012) * (math.sin(p.x * 260) > -0.5) * (abs(p.x) < 0.045)
            c = tinta(c, k, p)
        return (*c, "piel")
    cb.color = col


# ------------------------------------------------------------------ trenzas pegadas blancas
C_CR, R_CR = Vector((0, -0.012, 1.492)), (0.0835, 0.0985, 0.1065)


def _cuero(phi, alfa, mas=0.0):
    d = Vector((math.sin(phi), math.cos(phi) * math.cos(alfa), math.cos(phi) * math.sin(alfa)))
    return Vector((C_CR.x + d.x * (R_CR[0] + mas), C_CR.y + d.y * (R_CR[1] + mas), C_CR.z + d.z * (R_CR[2] + mas)))


def _trenza(f, Q, r, seg_paso=1.15):
    """trenza de tres: lóbulos alternados que se cruzan en diagonal a lo largo de la curva Q"""
    from mathutils import Quaternion
    largo = sum((Q[i + 1] - Q[i]).length for i in range(len(Q) - 1)); paso = r * seg_paso; n = max(2, int(largo / paso)); acc = [0.0]
    for i in range(len(Q) - 1): acc.append(acc[-1] + (Q[i + 1] - Q[i]).length)
    def en(t):
        d = t * largo
        for i in range(len(Q) - 1):
            if acc[i + 1] >= d: k = (d - acc[i]) / max(1e-9, acc[i + 1] - acc[i]); return Q[i].lerp(Q[i + 1], k), (Q[i + 1] - Q[i]).normalized()
        return Q[-1], (Q[-1] - Q[-2]).normalized()
    for k in range(n):
        c, tg = en((k + 0.5) / n); up = (c - C_CR).normalized(); lado = tg.cross(up).normalized(); s = 1 if k % 2 else -1
        q = tg.to_track_quat("Z", "Y"); rot = (q @ Quaternion(Vector((0, 1, 0)), s * 0.6)).to_euler()
        f.esf(c + lado * s * r * 0.3, (r * 0.66, r * 0.6, r * 1.0), rot)


def con_alta(nombre, baja, alta, color, regla, mat=None, prio=1.0, rayo=0.006, voxel=0.0025, tris=6000):
    """pieza con malla liviana continua (pocas islas en la textura) y malla fina aparte para hornear el detalle"""
    bm = L._evalua(baja.bm, [("REMESH", dict(mode="VOXEL", voxel_size=voxel, adaptivity=0.0, use_smooth_shade=True)), ("SMOOTH", dict(factor=0.5, iterations=2))])
    n = len(bm.faces) * 2
    if n > tris: bm = L._evalua(bm, [("DECIMATE", dict(decimate_type="COLLAPSE", ratio=tris / n))])
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update()
    p = L.Parte(nombre, bm, color, regla, True, mat, None, prio)
    if L.TEXTURA:
        a = alta.bm; bmesh.ops.triangulate(a, faces=a.faces[:]); bmesh.ops.recalc_face_normals(a, faces=a.faces); a.normal_update(); p.alta = a; p.rayo = rayo
    L.PARTES.append(p); return p


def trenzas():
    filas = [-0.84, -0.56, -0.28, 0.0, 0.28, 0.56, 0.84]
    alta, baja = F(10), F(6); colgantes = []; r = 0.0084
    for i, phi in enumerate(filas):
        a0 = 0.6 - 0.3 * abs(phi); a1 = PI + 0.45
        Q = [_cuero(phi * (1 - 0.22 * ss(2.2, 3.5, a0 + (a1 - a0) * t)), a0 + (a1 - a0) * t, 0.0042) for t in [k / 26 for k in range(27)]]
        # la trenza sigue suelta por la nuca y cae a la espalda, junta, sobre el cuello del chaleco
        fin = Q[-1]; x = fin.x * 1.15; lg = 0.2 - 0.06 * abs(phi)
        Q += [fin + Vector((x - fin.x, -0.008, -0.03)), Vector((x * 1.12, fin.y - 0.03, fin.z - 0.03 - lg * 0.45)), Vector((x * 1.22, fin.y - 0.06, fin.z - 0.03 - lg * 0.8)), Vector((x * 1.26, fin.y - 0.068, fin.z - 0.03 - lg))]
        Q = [Vector(v) for v in __import__("taller_curva").curva(Q, 3)] if False else Q
        _trenza(alta, Q, r); baja.tubo(Q, [r * 0.82] * (len(Q) - 1) + [r * 0.6])
        colgantes.append((Q[-1], (Q[-1] - Q[-2]).normalized()))
    con_alta("pelo", baja, alta, lambda p, n: (*mezcla(BLANCO_PELO, "#b5afa4", 0.3 * ss(0.2, 0.8, noise.noise(p * 140))), "pelo"), r_fijo("head"), "pelo", 0.9, voxel=0.0026, tris=7000)
    f = F(12)   # anillos dorados en las puntas
    for (c, d) in colgantes:
        f.cil(c - d * 0.006, c + d * 0.014, 0.0098, 0.009).toro(c - d * 0.002, 0.0098, 0.0014, d.to_track_quat("Z", "Y").to_euler(), n=12, m=5).toro(c + d * 0.01, 0.0092, 0.0014, d.to_track_quat("Z", "Y").to_euler(), n=12, m=5)
    rigido("anilloTrenza", f, (*hexc(ORO), "metal"), r_fijo("head"), tris=700, prio=0.5)


def barba():
    """barba blanca grande, en mechones gruesos y peinados hacia abajo (estilizada, como los personajes heroicos): una base que tapa la piel
    y encima mechones que nacen de mejillas y mandíbula y se juntan en punta bajo el mentón. Bajo la máscara queda pegada a la cara."""
    tc = MASC._cabeza_tree()
    def piel(x, z):
        h = tc.ray_cast(Vector((x, 0.3, z)), Vector((0, -1, 0)), 0.45); return h[0].y if h[0] is not None else 0.06
    f = F(12)   # base: rellena entre mechones
    for i in range(15):
        t = -1 + 2 * i / 14; a = t * 1.45
        x = math.sin(a) * 0.07; y = math.cos(a) * 0.072; z = 1.42 - 0.058 * math.cos(a) ** 2; r = 0.012 + 0.014 * math.cos(a) ** 2
        f.esf((x, y, z), (r, r, r * 1.25))
    f.esf((0, 0.064, 1.33), (0.048, 0.04, 0.05))
    for s in (-1, 1): f.esf((s * 0.072, 0.03, 1.425), (0.02, 0.036, 0.034)).esf((s * 0.079, 0.0, 1.46), (0.01, 0.018, 0.03))
    def post(co):
        v = Vector(co)
        if abs(v.x) < 0.058 and 1.37 < v.z < 1.47 and v.y > 0.02: v.y = min(v.y, piel(v.x, v.z) + 0.002)
        return v
    f2 = F(12); f2.bm = f.bm.copy()
    bb = blando("barbaTmp", f2, (*hexc("#c9c3b8"), "pelo"), r_fijo("head"), tris=900, voxel=0.003, suav=3, post=post, mat="pelo", prio=1.2)
    L.PARTES.remove(bb)
    tb = arbol([bb])
    def sobre(x, z, d=(0, 1, 0)):
        d = Vector(d).normalized(); h = tb.ray_cast(Vector((x, 0, z)) + d * 0.3, -d, 0.4); return h[0] if h[0] is not None else Vector((x, piel(x, z) + 0.01, z))
    # mechones: tubos que se afinan, con una curva suave y la punta hacia el centro del mentón
    baja, alta = F(6), F(10); punta = Vector((0, 0.085, 1.235))
    import random
    rnd = random.Random(7); n = 0
    for capa in range(3):
        for i in range(19 - capa * 3):
            t = -1 + 2 * (i + 0.5 * rnd.random()) / (18 - capa * 3); a = t * (1.42 - capa * 0.15)
            z0 = 1.445 - 0.07 * math.cos(a) ** 2 - capa * 0.016
            x0 = math.sin(a) * (0.079 - capa * 0.004)
            if abs(x0) < 0.055 and z0 > 1.365: z0 = 1.362 - capa * 0.01                 # bajo la máscara no nacen: salen por debajo
            p0 = sobre(x0, z0, (math.sin(a), math.cos(a), 0)) + Vector((math.sin(a), math.cos(a), 0)) * (0.002 + capa * 0.004); lg = 0.035 + 0.075 * math.cos(a) ** 2 + 0.012 * rnd.random()
            fin = p0.lerp(punta, min(1.0, lg / max(0.05, (punta - p0).length))) + Vector((0, 0.01 * math.cos(a), -0.012))
            m1 = p0.lerp(fin, 0.4) + Vector((math.sin(a) * 0.012, math.cos(a) * 0.016 + 0.004 * capa, 0)); m2 = p0.lerp(fin, 0.75) + Vector((math.sin(a) * 0.006, 0.014, 0))
            R = (0.0105 + 0.004 * math.cos(a) ** 2) * (1 - 0.15 * capa)
            pts = [p0, m1, m2, fin]; rs = [R, R * 0.92, R * 0.62, R * 0.16]
            f.tubo(pts, rs); n += 1
    def cb(p, nn):
        k = noise.noise(Vector((p.x * 380, p.y * 380, p.z * 60)))
        return (*mezcla("#f4f1ea", "#a8a296", 0.28 * ss(0.0, 0.9, k) + 0.25 * ss(1.4, 1.26, p.z) * 0), "pelo")
    blando("barba", f, cb, r_fijo("head"), tris=4200, voxel=0.0018, suav=2, post=post, mat="pelo", prio=1.35)


def lentes():
    """lentes de sol cuadrados: dos lentes oscuros verdosos, montura negra brillante, barra dorada arriba y patillas con filete dorado"""
    K = "#121314"; Y0, Z0 = 0.0905, 1.4775
    marco, fondo, barra, cris = F(10), F(6), F(8), F(6)
    for s in (-1, 1):
        x = s * 0.037; g = Euler((0, 0, -s * 0.22)); y = Y0 - 0.0035
        marco.caja((x, y - 0.002, Z0), (0.06, 0.009, 0.042), 0.008, rot=g)
        fondo.caja((x, y - 0.0075, Z0 - 0.001), (0.052, 0.002, 0.034), 0.006, rot=g)
        cris.caja((x, y + 0.0028, Z0 - 0.0005), (0.052, 0.0022, 0.034), 0.0066, rot=g)
    barra.tubo([Vector((-0.06, Y0 - 0.012, Z0 + 0.0195)), Vector((-0.03, Y0 + 0.0, Z0 + 0.0215)), Vector((0.0, Y0 + 0.003, Z0 + 0.019)), Vector((0.03, Y0 + 0.0, Z0 + 0.0215)), Vector((0.06, Y0 - 0.012, Z0 + 0.0195))], 0.0021)
    barra.tubo([Vector((-0.009, Y0 - 0.001, Z0 + 0.006)), Vector((0.0, Y0 + 0.0005, Z0 + 0.0075)), Vector((0.009, Y0 - 0.001, Z0 + 0.006))], 0.0026)
    for s in (-1, 1):   # patillas
        pts = [Vector((s * 0.061, Y0 - 0.018, Z0 + 0.008)), Vector((s * 0.084, 0.05, Z0 + 0.007)), Vector((s * 0.0915, 0.012, Z0 + 0.005)), Vector((s * 0.09, -0.03, Z0 + 0.0))]
        marco.loft(pts, [(0.0042, 0.0105), (0.0038, 0.009), (0.0034, 0.0075), (0.003, 0.0068)], 0.0012, arriba=(0, 0, 1))
    def cm(p, n): return (*hexc(ORO), "metal") if (abs(p.z - Z0 - 0.007) < 0.0015 and abs(p.x) > 0.068 and p.y > 0.0) else (*hexc(K), "acetato")
    rigido("marcoG", marco, cm, r_fijo("head"), tris=900, prio=1.7)
    duro("fondoG", fondo, (*hexc("#070808"), "polimero"), r_fijo("head"), liso=True)
    rigido("barraG", barra, (*hexc(ORO), "metal"), r_fijo("head"), tris=300, prio=1.4)
    duro("cristalG", cris, GAF.tinte("#1e2c2a", Z0, 0.016, 0.1, 2.0), r_fijo("head"), liso=True, mat="cristal", prio=0.7)


def mascara():
    MASC.respirador("#1c1e1f", esc=0.94, hocico=0.86, yg=dict(w=0.046, h=0.036, g=0.011, color="#141516"), val=dict(R=0.0145, color="#1a1b1c", lama=ORO),
                    filtros=dict(R=0.023, L=0.02, color="#1a1b1d", barra=ORO, etiqueta=None, pos=(0.05, 0.097, 1.406), dir=(0.8, 0.56, -0.18)), correa="#1a1b1c", lista=ORO)


def _sobre(tree, c, d, sep=0.0):
    d = Vector(d).normalized(); h = tree.ray_cast(Vector(c) + d * 0.4, -d, 0.8)
    return (h[0] + d * sep) if h[0] is not None else Vector(c)


def cadenas(tt):
    """cadena cubana gruesa con una ficha de metro, y otra fina de plata más larga"""
    def recorrido(baja, ancho, n=48):
        out = []
        for i in range(n + 1):
            th = -PI + 2 * PI * i / n; fr = max(0.0, math.cos(th))
            c = Vector((math.sin(th) * ancho, -0.02 + math.cos(th) * 0.06, 1.3 - baja * fr ** 1.6))
            dirr = Vector((math.sin(th), math.cos(th), 0.55 * (1 - fr) + 0.2)).normalized()
            out.append(_sobre(tt, c, dirr, 0.004))
        return out
    Q = P.ro_suave(recorrido(0.13, 0.085)) if hasattr(P, "ro_suave") else recorrido(0.13, 0.085)
    alta = F(10); largo = sum((Q[i + 1] - Q[i]).length for i in range(len(Q) - 1)); n = int(largo / 0.0128)
    acc = [0.0]
    for i in range(len(Q) - 1): acc.append(acc[-1] + (Q[i + 1] - Q[i]).length)
    def en(t):
        d = t * largo
        for i in range(len(Q) - 1):
            if acc[i + 1] >= d: k = (d - acc[i]) / max(1e-9, acc[i + 1] - acc[i]); return Q[i].lerp(Q[i + 1], k), (Q[i + 1] - Q[i]).normalized()
        return Q[-1], (Q[-1] - Q[-2]).normalized()
    for k in range(n):
        c, tg = en(k / n); out = Vector((c.x, c.y + 0.02, 0)).normalized() if c.length else Vector((0, 1, 0)); nrm = (out - tg * out.dot(tg)).normalized()
        q = tg.to_track_quat("X", "Z"); m = Matrix.Translation(c) @ (Matrix((tg, tg.cross(nrm), nrm)).transposed().to_4x4())
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=3, radius1=0.001, radius2=0.001, depth=0.001); bm.free()
        alta.toro((0, 0, 0), 0.0084, 0.0032, None, (1.0, 0.72, 0.45), n=12, m=6)
        vs = alta.bm.verts[-12 * 6:]
        rot = Matrix.Rotation(0.5 if k % 2 else -0.5, 4, "X")
        for v in vs: v.co = m @ (rot @ v.co)
    b = F(8); b.tubo([_sobre(tt, q, Vector((q.x, q.y + 0.02, 0.3)).normalized(), 0.0) for q in Q] if False else Q, 0.0052)
    con_alta("cadena", b, alta, (*hexc(ORO), "metal"), r_fijo("chest"), "metal", 1.0, 0.008, voxel=0.0018, tris=1200)
    # ficha de metro colgando (disco de bronce con agujero y canto)
    fondo = Q[len(Q) // 2]; d = Vector((0, 1, 0.15)).normalized(); c = _sobre(tt, fondo + Vector((0, 0, -0.026)), d, 0.006)
    f = F(24); f.torno([(0.004, -0.0016), (0.0175, -0.0016), (0.0185, 0.0), (0.0175, 0.0016), (0.004, 0.0016)], c, 28, rot=d.to_track_quat("Z", "Y").to_euler())
    f.toro(c + Vector((0, 0, 0.021)), 0.0042, 0.0013, Euler((0, PI / 2, 0)), n=12, m=6)
    def cf(p, n):
        r = (p - c).length
        return (*hexc(mezcla(ORO2, ORO, 0.6 if abs(r - 0.012) > 0.0012 else 0.0)), "metal")
    rigido("ficha", f, cf, r_fijo("chest"), tris=300, prio=1.4)
    # cadena fina de plata, más larga (cordón torcido)
    Q2 = recorrido(0.19, 0.075, 40); g = F(6); g.tubo(Q2, 0.0019); g2 = F(6); g2.tubo(Q2, 0.0019)
    con_alta("cadenaFina", g, g2, (*hexc(PLATA), "metal"), r_fijo("chest"), "metal", 0.6, voxel=0.0012, tris=500)


def munecas():
    """pulsera de eslabones en la derecha, reloj dorado en la izquierda"""
    f = F(10)
    for i in range(16):
        a = 2 * PI * i / 16; c = Vector((AX + math.cos(a) * 0.036, 0.008 + math.sin(a) * 0.034, 0.752)); tg = Vector((-math.sin(a), math.cos(a), 0))
        f.toro(c, 0.0062, 0.002, (tg.to_track_quat("Z", "Y") @ __import__("mathutils").Quaternion(tg, 0.6 if i % 2 else -0.6)).to_euler(), n=10, m=5)
    rigido("pulsera", f, (*hexc(PLATA), "metal"), r_fijo("wrR"), tris=500, prio=0.5)
    f = F(20); x = -AX; f.cil((x, 0.008, 0.744), (x, 0.008, 0.764), 0.037, 0.037)
    f.cil((x - 0.034, 0.008, 0.754), (x - 0.044, 0.008, 0.754), 0.016, 0.015)
    def cr(p, n):
        if p.x < x - 0.038: return (*hexc("#121314"), "vidrio")
        return (*hexc(ORO if p.x < x - 0.03 else "#2b2420"), "metal" if p.x < x - 0.03 else "cuero")
    rigido("reloj", f, cr, r_fijo("wrL"), tris=500)


HUMO = None


def radio_y_banano(tt):
    """banano cruzado (del hombro derecho a la cadera izquierda) y el walkie al pecho, en la correa"""
    P.correa_cruzada(tt, (0.16, -0.01, 1.25), (-0.15, 0.0, 0.86), color="#1d1e20", ancho=0.036, hebilla=None)
    c = _sobre(tt, (-0.13, 0.0, 0.9), (0, 1, 0.1), 0.03)
    f = F(); f.caja(c, (0.2, 0.06, 0.1), 0.026, rot=Euler((0, -0.35, 0.25)))
    f.caja(c + Vector((0, 0.03, 0.035)), (0.16, 0.012, 0.012), 0.004, rot=Euler((0, -0.35, 0.25)))
    blando("banano", f, lambda p, n: (*hexc("#202124" if p.z < c.z + 0.03 else "#2b2c2f"), "nailon"), r_torso, tris=700, voxel=0.004, suav=2,
           pliegue=pliegues(0.002, 30, 10, 3.0))
    # pito en la mano derecha: sale del puño por el lado del meñique, con la brasa encendida (el humo lo pone el juego, extras.humo)
    w = Vector((AX - 0.024, 0.04, 0.63)); a0 = w + Vector((0.004, 0.006, -0.03)); a1 = a0 + Vector((0.006, 0.026, -0.062))
    g = F(10); g.cil(a0, a1, 0.0048, 0.0064); g.esf(a0, 0.0048)
    t = (a1 - a0).normalized()
    def cw(p, n):
        k = (p - a0).dot(t)
        if k < 0.012: return (*hexc("#c9b99a"), "tela")   # boquilla de cartón
        return (*mezcla("#f1eee6", "#cfc6b4", 0.4 * ss(0.3, 0.9, noise.noise(p * 300))), "tela")
    rigido("pito", g, cw, r_fijo("wrR"), tris=200, prio=1.0)
    duro("brasa", F(10).esf(a1 + t * 0.0012, (0.0056, 0.0056, 0.0056)), (*hexc("#ff6a1a"), "luz"), r_fijo("wrR"), liso=True)
    global HUMO; HUMO = a1 + t * 0.003

def ruben():
    cabeza()
    trenzas()
    barba()
    lentes()
    mascara()
    P.manos(piel_mano, estilo="nitrilo", mat="piel")
    P.mangas(piel_brazo, r=(0.064, 0.062, 0.05), hombro=0.064, amp=0.0, tris=1500, puno=0.0, musculo=1.2, muneca=0.86, costura=False)
    # (los brazos de mangas() reciben un color por lado: se arma con el lado de cada pieza)
    for pt in L.PARTES:
        if pt.nombre in ("mangaL", "mangaR"): pt.color = piel_brazo(-1 if pt.nombre == "mangaL" else 1); pt.mat = "piel"; pt.prio = 1.7
    ms = musculosa()
    ch = chaleco()
    jn = jeans()
    zapatillas()
    P.cinturon(arbol([jn]), 0.893, color="#1a1a1b", ancho=0.04, hebilla=ORO)
    for pt in L.PARTES:
        if pt.nombre in ("pantalon", "musculosa", "chaleco"): pt.prio = 1.4
    tt = arbol([ms])
    cadenas(tt)
    munecas()
    radio_y_banano(arbol([ms, ch]))


def _mundo(pose):
    M = {}
    def m(h):
        if h in M: return M[h]
        pa, pos = L.HUESOS[h]; r = pose.get(h); R = Euler(r[:3]).to_matrix().to_4x4() if r else Matrix.Identity(4)
        if r and len(r) > 3: R = Matrix.Translation(r[3:6]) @ R
        loc = Matrix.Translation(Vector(pos) - Vector(L.HUESOS[pa][1] if pa else (0, 0, 0))) @ R
        M[h] = (m(pa) @ loc) if pa else loc
        return M[h]
    return m


def _resuelve(pose, hombro, codo, mano, blanco, codo_pref=None, rango=((-0.6, 1.6), (-0.9, 0.9), (-0.9, 0.9), (0.0, 2.3))):
    """busca los giros del hombro (x, y, z) y del codo (x) que llevan la muñeca al blanco (malla gruesa y luego fina)"""
    import itertools
    mejor = (9e9, None); b = Vector(blanco)
    def costo(a):
        q = dict(pose); q[hombro] = (a[0], a[1], a[2]); q[codo] = (a[3], 0, 0); mm = _mundo(q)
        c = (mm(mano).to_translation() - b).length
        if codo_pref: c += 0.25 * (mm(codo).to_translation() - Vector(codo_pref)).length
        return c
    pasos = [rango]
    for it in range(4):
        rr = pasos[-1]; grid = [[lo + (hi - lo) * k / 6 for k in range(7)] for lo, hi in rr]
        for a in itertools.product(*grid):
            c = costo(a)
            if c < mejor[0]: mejor = (c, a)
        a = mejor[1]; pasos.append([(a[i] - (rr[i][1] - rr[i][0]) / 6, a[i] + (rr[i][1] - rr[i][0]) / 6) for i in range(4)])
    a = mejor[1]; pose[hombro] = (a[0], a[1], a[2]); pose[codo] = (a[3], 0, 0)
    print("   %s→%s error %.3f m" % (hombro, mano, mejor[0])); return pose


def actitud():
    """Rubén de pie, plantado: piernas abiertas y puntas afuera, pecho arriba, mentón alto mirando de lado,
    walkie en la derecha a la altura del pecho (listo para hablar) y la izquierda en la cadera, con el codo afuera"""
    A = 0.15; G = 0.2
    pose = {"hips": (0.0, 0.03, -0.1, 0, 0, -0.006), "spine": (0.04, -0.01, 0.04), "chest": (0.05, -0.02, 0.06), "neck": (0.02, 0.0, 0.05), "head": (0.1, 0.03, 0.22),
            "thL": (0.0, A, G), "anL": (0.0, -A, -0.0), "thR": (0.04, -A + 0.03, -G), "knR": (-0.08, 0, 0), "anR": (0.04, A - 0.03, 0.0)}
    pose = _resuelve(pose, "shR", "elR", "wrR", (0.16, 0.25, 1.12), codo_pref=(0.3, 0.06, 0.95))
    pose = _resuelve(pose, "shL", "elL", "wrL", (-0.23, 0.12, 0.92), codo_pref=(-0.4, -0.05, 1.02))
    pose["wrR"] = (0.3, 0, 0.0); pose["wrL"] = (-0.2, 0.3, 0.6)
    return pose


def posa_glb(ruta_in, ruta_out, datos, pose):
    """escribe el mismo .glb con la malla ya puesta en la postura (estática: los huesos quedan en reposo)"""
    import json, struct
    import numpy as np
    PB = [(p[0], -p[2], p[1]) for p in datos[0]]; NB = [(n[0], -n[2], n[1]) for n in datos[1]]
    PB, NB = L._posa(PB, NB, datos[6], datos[7], pose)
    POS = np.array([(p[0], p[2], -p[1]) for p in PB]); NOR = np.array([(n[0], n[2], -n[1]) for n in NB])
    b = bytearray(open(ruta_in, "rb").read()); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 28 + n
    a0, a1 = j["accessors"][0], j["accessors"][1]; v0, v1 = j["bufferViews"][a0["bufferView"]], j["bufferViews"][a1["bufferView"]]
    lo, hi = POS.min(0), POS.max(0); q = np.round((POS - lo) / np.maximum(hi - lo, 1e-9) * 65535).astype("<u2")
    b[o + v0["byteOffset"]:o + v0["byteOffset"] + q.nbytes] = q.tobytes()
    qn = np.clip(np.round(NOR * 127), -127, 127).astype("i1"); b[o + v1["byteOffset"]:o + v1["byteOffset"] + qn.nbytes] = qn.tobytes()
    a0["min"], a0["max"] = [float(x) for x in lo], [float(x) for x in hi]
    j["meshes"][0].setdefault("extras", {})["postura"] = "actitud"
    if HUMO is not None:   # punta del pito ya en la postura, en coordenadas del glb (y arriba): el juego suelta el humo ahí
        h = _mundo(pose)("wrR") @ _mundo({})("wrR").inverted() @ HUMO; j["meshes"][0]["extras"]["humo"] = [round(h.x, 4), round(h.z, 4), round(-h.y, 4)]
    js = json.dumps(j, separators=(",", ":")).encode(); js += b" " * ((4 - len(js) % 4) % 4); binv = bytes(b[o:])
    with open(ruta_out, "wb") as fh:
        fh.write(struct.pack("<4sII", b"glTF", 2, 12 + 8 + len(js) + 8 + len(binv))); fh.write(struct.pack("<I4s", len(js), b"JSON")); fh.write(js); fh.write(struct.pack("<I4s", len(binv), b"BIN\0")); fh.write(binv)


def foto_cycles(datos, png, vistas=((0.0, "frente"), (PI, "espalda"), (0.7, "tres")), res=(900, 1300), cerca=True, muestras=48, pose=None):
    """render de control con Cycles en CPU (sin GPU): una imagen por vista y acercamientos"""
    POS, NOR, COL, IDX = datos[:4]; UV, imgs = datos[4], datos[5]
    me = bpy.data.meshes.new("foto")
    PB = [(p[0], -p[2], p[1]) for p in POS]; NB = [(n[0], -n[2], n[1]) for n in NOR]
    PB, NB = L._posa(PB, NB, datos[6], datos[7], pose or L.POSE)
    me.from_pydata(PB, [], [tuple(IDX[i:i + 3]) for i in range(0, len(IDX), 3)])
    for pl in me.polygons: pl.use_smooth = True
    uvl = me.uv_layers.new(name="uv")
    for lp in me.loops: uvl.data[lp.index].uv = (UV[lp.vertex_index][0], 1 - UV[lp.vertex_index][1])
    me.normals_split_custom_set_from_vertices(NB)
    mat = bpy.data.materials.new("m"); mat.use_nodes = True; nt = mat.node_tree; b = nt.nodes["Principled BSDF"]; tx = []
    for k, ruta in enumerate(imgs):
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(ruta)
        if k: t.image.colorspace_settings.name = "Non-Color"
        tx.append(t)
    nt.links.new(tx[0].outputs["Color"], b.inputs["Base Color"])
    sp = nt.nodes.new("ShaderNodeSeparateColor"); nt.links.new(tx[2].outputs["Color"], sp.inputs["Color"])
    nt.links.new(sp.outputs["Green"], b.inputs["Roughness"]); nt.links.new(sp.outputs["Blue"], b.inputs["Metallic"])
    if os.environ.get("CV_RELIEVE_FOTO"): nm = nt.nodes.new("ShaderNodeNormalMap"); nm.uv_map = "uv"; nt.links.new(tx[1].outputs["Color"], nm.inputs["Color"]); nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    me.materials.append(mat); sc = bpy.context.scene
    o = bpy.data.objects.new("rub", me); sc.collection.objects.link(o)
    pm = bpy.data.meshes.new("piso"); pm.from_pydata([(-6, -6, 0), (6, -6, 0), (6, 6, 0), (-6, 6, 0)], [], [(0, 1, 2, 3)])
    po = bpy.data.objects.new("piso", pm); sc.collection.objects.link(po); pmat = bpy.data.materials.new("p"); pmat.use_nodes = True
    pmat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.05, 0.05, 0.055, 1); pm.materials.append(pmat)
    for nombre, e, rot, col in (("k", 3.4, (0.85, 0.15, 0.7), (1, 0.94, 0.86)), ("f", 1.1, (1.1, 0, -2.3), (0.7, 0.82, 1)), ("r", 2.2, (1.9, 0, 3.0), (0.9, 0.95, 1))):
        Lz = bpy.data.lights.new(nombre, "SUN"); Lz.energy = e; Lz.color = col; Lz.angle = 0.15; lo = bpy.data.objects.new(nombre, Lz); lo.rotation_euler = rot; sc.collection.objects.link(lo)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.13, 0.135, 0.15, 1)
    cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
    sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = muestras; sc.cycles.use_denoising = True
    try: sc.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception: pass
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast" if "AgX - Medium High Contrast" in [x.identifier for x in sc.view_settings.bl_rna.properties["look"].enum_items] else "None"
    sal = []
    for rz, nom in vistas:
        o.rotation_euler = (0, 0, rz); cam.lens = 60; co.location = (0, 3.5, 0.9); co.rotation_euler = (math.radians(90), 0, math.pi)
        sc.render.resolution_x, sc.render.resolution_y = res; ruta = png % nom; sc.render.filepath = ruta; bpy.ops.render.render(write_still=True); sal.append(ruta)
    if cerca:
        for rz, nom, ojo, mira in ((0.35, "cara", Vector((0.0, 1.25, 1.5)), Vector((0.0, 0.0, 1.38))), (PI + 0.4, "nuca", Vector((0.0, 1.25, 1.5)), Vector((0.0, 0.0, 1.38))),
                                   (0.9, "brazo", Vector((0.0, 1.5, 1.1)), Vector((0.0, 0.0, 1.0)))):
            o.rotation_euler = (0, 0, rz); co.location = ojo; co.rotation_euler = (mira - ojo).to_track_quat("-Z", "Y").to_euler(); cam.lens = 70
            sc.render.resolution_x, sc.render.resolution_y = 1000, 1000; ruta = png % nom; sc.render.filepath = ruta; bpy.ops.render.render(write_still=True); sal.append(ruta)
    return sal


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    sal = os.path.abspath(argv[0] if argv else "modelos"); fotos = os.path.abspath(argv[1]) if len(argv) > 1 else ""
    bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear(); L.TEXTURA = int(os.environ.get("CV_TEXTURA", "2048"))
    P.CAB = float(os.environ.get("CV_CABEZA", "1.1"))
    L.HUESOS, L.ORDEN = P.HUESOS_PERSONA, list(P.HUESOS_PERSONA); L.SEM, L.LADO = (5, 9, 2), 0.3
    ruben()
    L.SIN_SOMBRA = {pt.nombre for pt in L.PARTES if pt.nombre in ('mangaL', 'mangaR', 'manoL', 'manoR', 'pito', 'brasa', 'pulsera', 'reloj', 'correaM')}
    piv = Vector((0, -0.005, 1.335))   # tamaño de la cabeza (lo mismo que personajes.py)
    for pt in L.PARTES:
        if not set(pt.regla(Vector((0, 0, 1.5)))) <= {"head", "hair", "neck"}: continue
        if callable(pt.color): pt.color = (lambda p, n, c=pt.color: c(piv + (p - piv + Vector((0, 0, P.CUE))) / P.CAB if p.z > 1.345 else p, n))
        for bm in (pt.bm, pt.alta):
            if bm is None: continue
            for v in bm.verts:
                t = ss(1.3, 1.36, v.co.z)
                if t > 0: v.co = piv + (v.co - piv) * (1 + (P.CAB - 1) * t) - Vector((0, 0, P.CUE * t))
    os.makedirs(sal, exist_ok=True)
    datos = L.terminar(os.path.join(sal, "npc_ruben_reposo.glb"), mugre=0.0, desgaste=0.02, extras={"agarre": [round(c, 5) for c in P.AG_D], "agarreI": [round(c, 5) for c in P.AG_I], "agarreR": P.AG_R, "npc": "ruben"})
    pose = actitud(); posa_glb(os.path.join(sal, "npc_ruben_reposo.glb"), os.path.join(sal, "npc_ruben.glb"), datos, pose)
    if fotos:
        os.makedirs(fotos, exist_ok=True); foto_cycles(datos, os.path.join(fotos, "ruben-%s.png"), muestras=int(os.environ.get("CV_MUESTRAS", "48")), pose=pose)
