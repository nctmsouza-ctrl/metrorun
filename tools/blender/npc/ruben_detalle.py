# Metrorunners · tools/blender/npc/ruben_detalle.py — Rubén Balacera aprobado (ruben.py) con detalles encima. No toca ruben.py.
# Uso (desde la raíz del repo):
#   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P tools/blender/npc/ruben_detalle.py -- <carpeta .glb>
# Cambios sobre ruben.py (mismo diseño, pose, colores y huesos):
#   - pulsera y reloj pegados a la muñeca (antes quedaban hundidos en el antebrazo y flotando) y tapando la unión mano-brazo
#   - jeans rotos de verdad (el diseño los pide): roturas en rodilla y muslo con hilos blancos y piel debajo
#   - walkie-talkie enganchado en la correa del pecho (es el guía por radio): antena, perilla, botón y luz
import sys, os, math
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI); sys.path.insert(0, os.path.join(AQUI, ".."))
import bpy, bmesh
from mathutils import Vector, Euler, Matrix, noise
import ruben as R
import personaje_lib as L
import personajes as P
from personaje_lib import F, rigido, duro, arbol, ss, mezcla, hexc, AX, LX, r_fijo, r_torso

PI = math.pi


# ------------------------------------------------------------------ muñecas
def _parte(nombre): return next(p for p in L.PARTES if p.nombre == nombre)


def _radios(tree, cx, cy, z, n=24):
    """radio de la superficie del brazo alrededor de (cx, cy) a la altura z, por ángulo"""
    out = []
    for i in range(n):
        a = 2 * PI * i / n; d = Vector((math.cos(a), math.sin(a), 0))
        h = tree.ray_cast(Vector((cx, cy, z)) + d * 0.15, -d, 0.15)
        out.append((a, (h[0] - Vector((cx, cy, z))).length if h[0] is not None else 0.04))
    return out


def munecas():
    """pulsera de eslabones en la derecha y reloj dorado en la izquierda, apoyados en la piel justo donde la mano se une al brazo"""
    for s in (1, -1):
        manga, mano = _parte("mangaR" if s > 0 else "mangaL"), _parte("manoR" if s > 0 else "manoL")
        zc = min(v.co.z for v in manga.bm.verts if v.co.x * s > 0.1) + 0.006     # borde de la manga = unión con la mano
        tree = arbol([manga, mano]); cx, cy = s * AX, 0.008
        rad = _radios(tree, cx, cy, zc)
        if s > 0:
            f = F(10)
            for i in range(18):
                a = 2 * PI * i / 18; r = max(rr for aa, rr in rad if abs(((aa - a + PI) % (2 * PI)) - PI) < 0.45) + 0.0042
                c = Vector((cx + math.cos(a) * r, cy + math.sin(a) * r, zc - 0.002 * math.cos(a))); tg = Vector((-math.sin(a), math.cos(a), 0))
                f.toro(c, 0.0064, 0.0021, (tg.to_track_quat("Z", "Y") @ __import__("mathutils").Quaternion(tg, 0.6 if i % 2 else -0.6)).to_euler(), n=10, m=5)
            rigido("pulsera", f, (*hexc(R.PLATA), "metal"), r_fijo("wrR"), tris=600, prio=0.5)
        else:
            rmax = max(rr for aa, rr in rad) + 0.0035; f = F(24)
            f.cil((cx, cy, zc - 0.008), (cx, cy, zc + 0.008), rmax, rmax)                                      # correa
            f.cil((cx - rmax + 0.004, cy, zc), (cx - rmax - 0.008, cy, zc), 0.017, 0.016)                      # caja del reloj, por fuera
            f.toro((cx - rmax - 0.008, cy, zc), 0.0165, 0.0018, Euler((0, PI / 2, 0)), n=24, m=6)              # bisel
            def cr(p, n, x0=cx - rmax, cy=cy, zc=zc):
                v, w = p.y - cy, p.z - zc; rr = math.hypot(v, w)
                if p.x < x0 - 0.0072 and rr < 0.0142:   # esfera negra con índices y agujas doradas
                    a = math.atan2(w, v); idx = rr > 0.0105 and abs(((a / (2 * PI)) * 12) % 1.0 - 0.5) > 0.42
                    ag = (abs(v * math.sin(1.1) - w * math.cos(1.1)) < 0.0007 and v * math.cos(1.1) + w * math.sin(1.1) > 0 and rr < 0.009) or \
                         (abs(v * math.sin(-0.4) - w * math.cos(-0.4)) < 0.0006 and v * math.cos(-0.4) + w * math.sin(-0.4) > 0 and rr < 0.012)
                    return (*hexc(R.ORO if (idx or ag or rr < 0.0012) else "#0e1012"), "metal" if (idx or ag) else "vidrio")
                if p.x < x0 - 0.002: return (*hexc(R.ORO), "metal")
                return (*hexc("#2b2420"), "cuero")
            rigido("reloj", f, cr, r_fijo("wrL"), tris=600)


# ------------------------------------------------------------------ jeans rotos
ROTOS = [(1, 0.455, 0.04, 0.016, 1.0), (-1, 0.395, 0.032, 0.012, 2.0), (-1, 0.615, 0.026, 0.008, 3.0), (1, 0.70, 0.018, 0.006, 4.0)]


def rotos(base):
    def c(p, n):
        r = base(p, n)
        if p.y < 0.02: return r
        for sx, z0, w, h, sem in ROTOS:
            if p.x * sx <= 0: continue
            u = (abs(p.x) - LX + 0.004) / w; v = (p.z - z0) / h
            e = u * u + v * v + 0.55 * noise.noise(Vector((p.x * 140, sem, p.z * 190))) + 0.2 * noise.noise(Vector((p.x * 600, sem, p.z * 600)))
            if e < 1.0:
                hilo = math.sin((p.z - z0) * 980 + 1.5 * noise.noise(Vector((p.x * 260, sem, 0))))
                if hilo > -0.45: return (*mezcla("#f2eee4", "#c9c3b5", 0.4 * ss(0.6, -0.35, hilo)), "tela")   # hilos blancos que cruzan la rotura
                return (*mezcla(R.PIEL2, "#1e130d", 0.55), "piel")                                             # piel en sombra entre hilos
            if e < 1.4: return (*mezcla(r[:3], "#eeeae0", 0.7 * ss(1.4, 1.0, e)), "tela")                               # borde deshilachado
        return r
    return c


def jeans():
    orig = P.pantalon
    P.pantalon = lambda col, *a, **k: orig(rotos(col), *a, **k)
    try: return R._jeans_orig()
    finally: P.pantalon = orig


# ------------------------------------------------------------------ walkie en la correa
def radio_y_banano(tt):
    R._radio_orig(tt)
    correa = [p for p in L.PARTES if p.nombre == "correa"][-1]; tc = arbol([correa])
    a, b = Vector((0.16, -0.01, 1.25)), Vector((-0.15, 0.0, 0.86)); m = a.lerp(b, 0.3)
    h = tc.ray_cast(Vector((m.x, 0.5, m.z)), Vector((0, -1, 0)), 0.8)
    if h[0] is None: print("   walkie: no encontré la correa"); return
    q, nn = h[0], h[1].normalized()
    if nn.y < 0: nn = -nn
    up = (Vector((0, 0, 1)) - nn * nn.z).normalized(); ex = nn.cross(up)
    M = Matrix((ex, nn, up)).transposed(); rot = M.to_euler(); c = q + nn * 0.0175
    loc = lambda x, y, z: c + M @ Vector((x, y, z))
    f = F(12)
    f.caja(c, (0.05, 0.028, 0.092), 0.008, rot=rot)                                                  # cuerpo
    f.caja(loc(0, 0.0, 0.048), (0.042, 0.024, 0.008), 0.003, rot=rot)                                # tapa
    f.cil(loc(-0.014, 0, 0.05), loc(-0.016, -0.002, 0.125), 0.0052, 0.0034)                          # antena de goma
    f.esf(loc(-0.016, -0.002, 0.126), 0.0042)
    f.cil(loc(0.012, 0, 0.05), loc(0.012, 0, 0.062), 0.0062, 0.0058)                                 # perilla
    f.caja(loc(-0.0265, 0.0, 0.01), (0.005, 0.012, 0.03), 0.002, rot=rot)                            # botón para hablar
    Mi = M.inverted()
    def cw(p, n):
        l = Mi @ (p - c)
        if l.y > 0.0125 and -0.04 < l.z < 0.0 and abs(l.x) < 0.019:                                 # parlante: ranuras
            return (*hexc("#0c0d0e" if math.sin(l.z * 900) > 0.2 else "#26282b"), "polimero")
        if l.y > 0.0125 and 0.008 < l.z < 0.03 and abs(l.x) < 0.017: return (*hexc("#1d2a24"), "vidrio")   # pantallita
        if l.z > 0.05 and l.x > 0.006: return (*hexc("#3a3c3f"), "metal")
        if l.x < -0.024 and -0.006 < l.z < 0.026: return (*hexc(R.ORO2), "polimero")
        return (*hexc("#1b1c1e"), "polimero")
    rigido("walkie", f, cw, r_torso, tris=500, prio=1.3)
    duro("ledWalkie", F(8).esf(loc(0.012, 0.009, 0.051), 0.0026), (*hexc("#ff3b2a"), "luz"), r_torso, liso=True)


# ------------------------------------------------------------------ materiales nuevos (rugosidad, metal) y su detalle fino al hornear
nz, nvec = noise.noise, noise.noise_vector
L.MATS.update({"zapa": (0.4, 0.0), "plumon": (0.36, 0.0), "denim": (0.88, 0.0), "barba": (0.6, 0.0), "hilo": (0.8, 0.0)})


def _fx_plumon(loc, nh, base, k, rug, met, curv, ao):
    """nailon ripstop de chaleco inflado: cuadrícula fina de refuerzo, brillo satinado en lo inflado y mate en las costuras"""
    gx, gz = (loc.x + loc.y * 0.7) / 0.0042, loc.z / 0.0042
    lin = max(ss(0.12, 0.0, abs(gx - round(gx))), ss(0.12, 0.0, abs(gz - round(gz))))
    k *= 1 - 0.07 * lin + 0.025 * nz(loc * 60.0); rug = rug + 0.1 * lin - 0.12 * max(0.0, curv) + 0.25 * (1 - ao) + 0.06 * nz(loc * 18.0)
    nh = nh + nvec(loc * 900.0) * 0.012 + Vector((0, 0, 0.03 * lin))
    return base, k, rug, met, nh


def _fx_denim(loc, nh, base, k, rug, met, curv, ao):
    """mezclilla: hilos verticales irregulares (slub), sarga diagonal y canto desteñido"""
    slub = nz(Vector((loc.x * 520, loc.y * 520, loc.z * 22))); tw = math.sin((loc.x + loc.y + loc.z * 1.0) / 0.0016 * 2 * PI)
    k *= 1 + 0.09 * slub + 0.035 * tw + 0.05 * nz(loc * 45.0)
    base = mezcla(base, (0.86, 0.9, 0.93), 0.22 * max(0.0, curv * 2 + 0.25 * slub))
    nh = nh + nvec(Vector((loc.x * 520, loc.y * 520, loc.z * 22))) * 0.06 + nvec(loc * 1100.0) * 0.02
    return base, k, rug + 0.05 * slub, met, nh


def _fx_barba(loc, nh, base, k, rug, met, curv, ao):
    """mechones que caen: vetas verticales (de mejilla a punta), más oscuras en el fondo y con brillo en las crestas"""
    w = Vector((loc.x * 230, loc.y * 230, loc.z * 22)); s1 = nz(w); s2 = nz(Vector((loc.x * 700, loc.y * 700, loc.z * 60)))
    k *= 0.86 + 0.16 * s1 + 0.06 * s2 + 0.1 * (ao - 0.5); rug = rug - 0.18 * max(0.0, s1) + 0.12 * (1 - ao)
    nh = nh + nvec(w) * 0.22 + nvec(Vector((loc.x * 700, loc.y * 700, loc.z * 60))) * 0.06
    return base, k, rug, met, nh


def _fx_zapa(loc, nh, base, k, rug, met, curv, ao):
    """cuero sintético de zapatilla nueva: grano fino, sin mugre (impecables), apenas sombra en los pliegues"""
    k = 0.8 + 0.2 * k + 0.02 * nz(loc * 80.0); nh = nh + nvec(loc * 1300.0) * 0.02
    return base, k, rug + 0.05 * nz(loc * 200.0), met, nh


L.MAT_FX.update({"zapa": _fx_zapa, "plumon": _fx_plumon, "denim": _fx_denim, "barba": _fx_barba})


# ------------------------------------------------------------------ jeans: costuras, bolsillos y bragueta (encima de las roturas)
ORO_HILO = "#e2a64c"


def costuras(base):
    def puntada(t, lg=0.0042): return ((t / lg) % 1.0) < 0.62
    def c(p, n):
        r = base(p, n)
        if len(r) == 4 and r[3] == "piel": return r
        col = r[:3] if len(r) >= 3 else hexc(r); mat = "denim"
        s = 1 if p.x > 0 else -1; ax = abs(p.x)
        hilo = lambda: (*hexc(ORO_HILO), "hilo")
        if p.z < 0.86:   # costura de afuera e interior: doble pespunte
            a = math.atan2(n.y, n.x * s)
            for a0, zmax in ((0.0, 0.86), (PI, 0.74)):
                d = abs(((a - a0 + PI) % (2 * PI)) - PI) * 0.075
                if d < 0.0011: col = mezcla(col, "#2c3c4c", 0.5)
                elif abs(d - 0.0034) < 0.0008 and p.z < zmax and puntada(p.z): return hilo()
        if p.y > 0.03 and 0.79 < p.z < 0.89:   # bolsillos delanteros: boca curva con pespunte
            u = (ax - 0.06) / 0.09; zc = 0.885 - 0.075 * math.sin(min(1.0, max(0.0, u)) * PI / 2)
            if 0.0 < u < 1.0:
                if abs(p.z - zc) < 0.0012: col = mezcla(col, "#22303d", 0.6)
                elif abs(p.z - zc + 0.005) < 0.0006 and puntada(ax): return hilo()
        if p.y > 0.05 and 0.775 < p.z < 0.875:   # bragueta en J
            dx = p.x + 0.004; jz = 0.80
            on = (abs(dx - 0.03) < 0.0006 and p.z > jz) or (p.z <= jz and abs(math.hypot(dx, p.z - jz) - 0.03) < 0.0006 and dx > 0)
            if on and puntada(p.z + dx): return hilo()
            if abs(p.x) < 0.0012: col = mezcla(col, "#1f2b37", 0.6)
        if p.y < -0.04 and 0.71 < p.z < 0.835 and 0.035 < ax < 0.118:   # bolsillos de atrás
            dl = min(ax - 0.035, 0.118 - ax, 0.835 - p.z, p.z - 0.71 + 0.02 * math.sin((ax - 0.035) / 0.083 * PI))
            if dl < 0.0012: col = mezcla(col, "#22303d", 0.55)
            elif abs(dl - 0.004) < 0.0006 and puntada(ax + p.z): return hilo()
            if abs(p.z - 0.8) < 0.0006 and puntada(ax): return hilo()
            col = mezcla(col, "#b9cad8", 0.12)
        if 0.835 < p.z < 0.875 and abs(p.z - 0.852) < 0.0006 and puntada(p.x + p.y): return hilo()   # pretina
        return (*col, mat)
    return c


def jeans():
    orig = P.pantalon
    P.pantalon = lambda col, *a, **k: orig(costuras(rotos(col)), *a, **k)
    try: return R._jeans_orig()
    finally: P.pantalon = orig



def barrido(pts, rx, ry, lados=12, tapas=False):
    """tubo barrido a lo largo de pts con sección elíptica (rx hacia afuera de la superficie, ry de lado), liso y sin bultos"""
    bm = bmesh.new(); anillos = []
    for i, p in enumerate(pts):
        tg = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        afuera = Vector((p.x, p.y + 0.05, 0)).normalized(); afuera = (afuera - tg * afuera.dot(tg)).normalized(); lado = tg.cross(afuera)
        anillos.append([bm.verts.new(p + afuera * math.cos(2 * PI * k / lados) * ry + lado * math.sin(2 * PI * k / lados) * rx) for k in range(lados)])
    for a, b in zip(anillos, anillos[1:]):
        for k in range(lados): bm.faces.new((a[k], a[(k + 1) % lados], b[(k + 1) % lados], b[k]))
    if tapas: bm.faces.new(anillos[0][::-1]); bm.faces.new(anillos[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm

# ------------------------------------------------------------------ chaleco: el mismo, con nailon ripstop, pespuntes, vivo liso y cierre
def chaleco():
    TEAL, TEAL2 = R.TEAL, R.TEAL2
    def gajo(p):
        u = ((p.z - 0.86) / 0.054) % 1.0; d = min(u, 1 - u) * 0.054
        puf = 0.0115 * (1 - math.exp(-(d / 0.0075) ** 2)) - 0.0055 + 0.0009 * math.sin(p.x * 90 + p.z * 40) * (1 - math.exp(-(d / 0.012) ** 2))
        puf -= 0.0012 * (1 - math.exp(-(d / 0.02) ** 2)) * max(0.0, math.sin(p.x * 130 + p.z * 23 + math.sin(p.z * 31) * 2))   # arruguitas del plumón comprimido
        lado = math.exp(-(((abs(p.x) - 0.2) if p.y < 0 else 9) / 0.01) ** 2) * 0.004
        return (puf - lado) * ss(0.86, 0.9, p.z) * ss(1.3, 1.25, p.z)
    def ext(f):
        f.esf((0, 0.085, 0.97), (0.205, 0.188, 0.18)).esf((0, 0.055, 0.89), (0.2, 0.162, 0.085)).esf((0, -0.02, 1.02), (0.2, 0.135, 0.15))
        for s in (-1, 1): f.esf((s * 0.12, 0.06, 1.16), (0.1, 0.085, 0.08))
    def col(p, n):
        u = ((p.z - 0.86) / 0.054) % 1.0; d = min(u, 1 - u) * 0.054
        c = mezcla(TEAL, TEAL2, 0.6 * math.exp(-(d / 0.004) ** 2))
        c = mezcla(c, "#7fd0f0", 0.14 * ss(0.012, 0.024, d))                                            # lo inflado, más claro
        if d < 0.0007 and ((p.x * 7 + p.y * 7) / 0.0035) % 1.0 < 0.6 and p.z > 0.875: return (*mezcla(TEAL2, "#0d2c40", 0.4), "hilo")   # pespunte de cada gajo
        if p.y > 0.05 and 1.07 < p.z < 1.105 and 0.085 < p.x < 0.145:
            if min(p.z - 1.07, 1.105 - p.z, p.x - 0.085, 0.145 - p.x) < 0.0018: return (*hexc("#bdb6a4"), "hilo")
            return (*hexc("#e2dccb"), "tela")
        if p.y > 0.04:
            for sg in (-1, 1):
                t = ((p.x * sg - 0.1) * 0.55 + (p.z - 0.93)); w = abs((p.x * sg - 0.1) * 0.85 - (p.z - 0.93) * 0.5)
                if abs(t) < 0.0035 and w < 0.05: return (*hexc("#9aa0a4" if int(w * 900) % 2 else "#1b1d1e"), "metal")
                if abs(t) < 0.007 and w < 0.053: return (*hexc(TEAL2), "plumon")
        if p.y < -0.05 and abs(p.x) < 0.035 and 1.255 < p.z < 1.285:                                    # colgador en la nuca
            return (*hexc("#1b5f8a"), "hilo")
        return (*c, "plumon")
    pt = P.torso(col, sw=0.212, fondo=0.155, bajo=0.875, cuello=0.034, amp=0.0, tris=4600, sem=2.0, extra=ext, plg=gajo, ruedo=0.012, costuras=False, pecho=0.5, cintura=1.3, cadera=1.12, sisa=0, canesu=0, dobladillo=0, nombre="chaleco")
    abre = lambda z: 0.04 + 0.1 * ss(1.3, 0.9, z)
    fina = pt.alta if pt.alta is not None else pt.bm
    borra = [fc for fc in fina.faces if fc.calc_center_median().y > 0.02 and abs(fc.calc_center_median().x) < abre(fc.calc_center_median().z)]
    bmesh.ops.delete(fina, geom=borra, context="FACES"); fina.edges.ensure_lookup_table()
    for _ in range(2):
        for v in {v for e in fina.edges if e.is_boundary for v in e.verts}:
            if v.co.y > 0.0 and v.co.z < 1.33: v.co.x = math.copysign(abre(v.co.z), v.co.x)
    n = sum(len(fc.verts) - 2 for fc in fina.faces)
    pt.bm = L._evalua(fina.copy(), [("DECIMATE", dict(decimate_type="COLLAPSE", ratio=4600 / n))]); bmesh.ops.triangulate(pt.bm, faces=pt.bm.faces[:]); pt.bm.normal_update()
    # vivo: tubo barrido liso (con esferas fundidas salía con bultos) y una cinta de cierre con dientes metálicos en el borde izquierdo
    tv = arbol([pt])
    for s in (-1, 1):
        pts = []
        for i in range(44):
            z = 0.872 + (1.315 - 0.872) * i / 43; x = s * abre(z)
            h = tv.ray_cast(Vector((x + s * 0.004, 0.4, z)), Vector((0, -1, 0)), 0.5)
            if h[0] is not None: pts.append(h[0] + Vector((-s * 0.002, -0.004, 0)))
        for _ in range(6): pts = [pts[0]] + [(pts[i - 1] + pts[i] * 2 + pts[i + 1]) / 4 for i in range(1, len(pts) - 1)] + [pts[-1]]
        if len(pts) < 4: continue
        duro("vivo", barrido(pts, 0.0088, 0.0088, 10, tapas=True), (*hexc(TEAL2), "plumon"), r_torso, liso=True)
        if s < 0:
            cinta = [p + Vector((0.0105, 0.003, 0)) for p in pts]; largo = [0.0]
            for i in range(1, len(cinta)): largo.append(largo[-1] + (cinta[i] - cinta[i - 1]).length)
            z0 = cinta[0].z
            def cz(p, n, z0=z0):
                if abs(n.y) > 0.5 and ((p.z - z0) / 0.0034) % 1.0 < 0.55: return (*hexc("#b3b6b8"), "metal")
                return (*hexc("#0f2a3c"), "hilo")
            duro("cierre", barrido(cinta, 0.0058, 0.0018, 6, tapas=True), cz, r_torso, liso=True)
    for s in (-1, 1):
        duro("sisa", F().toro((s * 0.186, -0.004, 1.13), 0.07, 0.008, Euler((0, s * 1.35, 0)), (1, 1.05, 1.15), n=26, m=8), (*hexc(TEAL2), "plumon"), r_torso, liso=True)
    return pt



def _une(a, b):
    """copia la malla b dentro de a"""
    m = {}
    for v in b.verts: m[v] = a.verts.new(v.co)
    for fc in b.faces:
        try: a.faces.new([m[v] for v in fc.verts])
        except ValueError: pass


def loft(secs, x0, e=3.0, nper=28):
    """sólido barrido: secs = (y, dx, z_abajo, z_arriba, medio ancho); sección superelíptica (e alto = más cuadrada), tapado en los extremos"""
    f = F(); bm = f.bm; anillos = []
    for y, dx, z0, z1, w in secs:
        zc, hh = (z0 + z1) / 2, (z1 - z0) / 2; an = []
        for k in range(nper):
            t = 2 * PI * k / nper; c, sn = math.cos(t), math.sin(t)
            an.append(bm.verts.new((x0 + dx + w * math.copysign(abs(c) ** (2 / e), c), y, zc + hh * math.copysign(abs(sn) ** (2 / e), sn))))
        anillos.append(an)
    for a, b in zip(anillos, anillos[1:]):
        for k in range(nper): bm.faces.new((a[k], a[(k + 1) % nper], b[(k + 1) % nper], b[k]))
    bm.faces.new(anillos[0][::-1]); bm.faces.new(anillos[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return f


# ------------------------------------------------------------------ zapatillas: caña media de básquetbol, impecables (las de ruben.py eran botas blancas)
def zapatillas():
    from personaje_lib import blando, r_bota
    SN, TEAL, TEAL2 = R.SN, R.TEAL, R.TEAL2
    for n, s in P.LADOS:
        x = s * LX
        # entresuela tipo copa: secciones barridas de talón a punta, canto recto y punta levantada
        lev = lambda y: 0.012 * ss(0.11, 0.19, y)
        f = loft([(y, s * 0.003 * ss(0.0, 0.18, y), 0.0 + lev(y), 0.034 + lev(y) * 0.6, w) for y, w in
                  ((-0.082, 0.026), (-0.077, 0.04), (-0.065, 0.047), (-0.03, 0.05), (0.02, 0.05), (0.08, 0.054), (0.13, 0.052), (0.165, 0.044), (0.185, 0.032), (0.193, 0.016))], x, 4.0)
        def cs(p, nn, x=x):
            if p.z < 0.006 or nn.z < -0.6:   # planta de goma gris con dibujo de espiga
                return (*hexc("#bdb9b0" if math.sin((p.y * 0.8 + abs(p.x - x)) * 380) > 0 else "#9e9a92"), "goma")
            if 0.006 < p.z < 0.012: return (*hexc("#dcd9d1"), "goma")                                                                    # canto de goma
            return (*hexc("#efece4"), "zapa")
        blando("suela" + n, f.bm, cs, r_bota, tris=760, voxel=0.0024, suav=4, mat="goma")
        # capellada: horma barrida (talón, empeine, puntera redonda y baja) fundida con la caña, el cuello acolchado y la lengüeta
        sec = [(-0.076, 0.026, 0.07), (-0.07, 0.038, 0.095), (-0.055, 0.044, 0.105), (-0.02, 0.046, 0.11), (0.02, 0.046, 0.104), (0.06, 0.048, 0.088),
               (0.1, 0.049, 0.072), (0.135, 0.046, 0.062), (0.16, 0.04, 0.056), (0.176, 0.03, 0.052), (0.184, 0.016, 0.047)]
        u = loft([(y, s * 0.003 * ss(0.0, 0.18, y), 0.026 + lev(y), h + lev(y) * 0.8, w) for y, w, h in sec], x, 2.6)
        caña = F(20); caña.cil((x, -0.014, 0.07), (x, -0.012, 0.15), 0.046, 0.045); caña.esf((x, -0.012, 0.15), (0.046, 0.046, 0.006))
        caña.toro((x, -0.012, 0.152), 0.046, 0.0105, None, (1.0, 1.08, 1.0), n=28, m=10)
        caña.caja((x, 0.032, 0.142), (0.036, 0.014, 0.075), 0.007, Euler((-0.42, 0, 0)))
        _une(u.bm, caña.bm)
        def cu(p, nn, x=x, s=s):
            dx = p.x - x; lat = dx * s > 0
            if p.z > 0.138 and p.y < 0.025: return (*hexc(TEAL2), "nailon")                                              # cuello
            if p.y < -0.05 and p.z > 0.045: return (*hexc(TEAL), "zapa")                                                # talón
            if p.y > 0.02 and p.z > 0.125 and abs(dx) < 0.02: return (*hexc("#e6e3dc"), "nailon")                        # lengüeta
            band = p.z - (0.05 + (0.06 - p.y) * 0.45)                                                                     # franja lateral curva (sin marca)
            if abs(dx) > 0.03 and -0.04 < p.y < 0.1 and abs(band) < 0.011:
                return (*hexc(TEAL), "zapa")
            dp = p.y - 0.1 + (p.z - 0.05) * 0.4
            if abs(dp) < 0.0014: return (*hexc("#dedad2"), "zapa")                                                       # canto de la puntera
            if 0.0 < p.y < 0.075 and p.z > 0.075 and abs(abs(dx) - 0.021) < 0.0042:                                        # ojetillos
                kk = (p.z - 0.085) / 0.017
                if abs(kk - round(kk)) < 0.22: return (*hexc("#a9adb0"), "metal")
            return (*hexc(SN), "zapa")
        zp = blando("zapa" + n, u.bm, cu, r_bota, tris=1250, voxel=0.0024, suav=7, mat="zapa")
        # cordones que se cruzan apoyados sobre la lengüeta (se buscan con rayos desde arriba), con un lazo arriba
        tz = arbol([zp]); g = F(6)
        def sobre(xx, y):
            h = tz.ray_cast(Vector((xx, y, 0.4)), Vector((0, 0, -1)), 0.5)
            return (h[0] + Vector((0, 0, 0.0028))) if h[0] is not None else Vector((xx, y, 0.1))
        for k in range(4):
            y0 = 0.086 - k * 0.0135; y1 = y0 - 0.009
            for sx in (-1, 1):
                a1, b1 = sobre(x - sx * 0.018, y0), sobre(x + sx * 0.018, y1); m1 = (a1 + b1) / 2 + Vector((0, 0, 0.0015))
                g.cap(a1, m1, 0.0025).cap(m1, b1, 0.0025)
        top = sobre(x, 0.034)
        for sx in (-1, 1): g.tubo([top, top + Vector((sx * 0.014, 0.012, -0.004)), top + Vector((sx * 0.012, 0.022, -0.016))], 0.0024)   # lazo caído hacia adelante
        rigido("cordon" + n, g, (*hexc("#f6f4ef"), "zapa"), r_bota, tris=300)



# ------------------------------------------------------------------ trenzas: las mismas, pero las que caen por los lados van por fuera del cuello del chaleco
def trenzas():
    _cuero, _trenza, PI_ = R._cuero, R._trenza, PI
    filas = [-0.84, -0.56, -0.28, 0.0, 0.28, 0.56, 0.84]
    alta, baja = F(10), F(6); colgantes = []; r = 0.0084
    for i, phi in enumerate(filas):
        a0 = 0.2 - 0.1 * abs(phi); a1 = PI_ + 0.45
        Q = [_cuero(phi * (1 - 0.22 * ss(2.2, 3.5, a0 + (a1 - a0) * t)), a0 + (a1 - a0) * t, 0.0042) for t in [k / 26 for k in range(27)]]
        fin = Q[-1]; x = fin.x * 1.15; lg = 0.2 - 0.06 * abs(phi); atras = 0.012 + 0.05 * abs(phi) ** 1.5
        Q += [fin + Vector((x - fin.x, -0.008 - atras * 0.3, -0.03)), Vector((x * 1.1, fin.y - 0.03 - atras, fin.z - 0.03 - lg * 0.45)),
              Vector((x * 1.16, fin.y - 0.06 - atras, fin.z - 0.03 - lg * 0.8)), Vector((x * 1.18, fin.y - 0.068 - atras, fin.z - 0.03 - lg))]
        _trenza(alta, Q, r); baja.tubo(Q, [r * 0.82] * (len(Q) - 1) + [r * 0.6])
        colgantes.append((Q[-1], (Q[-1] - Q[-2]).normalized()))
    R.con_alta("pelo", baja, alta, lambda p, n: (*mezcla(R.BLANCO_PELO, "#b5afa4", 0.3 * ss(0.2, 0.8, noise.noise(p * 140))), "pelo"), r_fijo("head"), "pelo", 0.9, voxel=0.0026, tris=7000)
    f = F(12)
    for (c, d) in colgantes:
        f.cil(c - d * 0.006, c + d * 0.014, 0.0098, 0.009).toro(c - d * 0.002, 0.0098, 0.0014, d.to_track_quat("Z", "Y").to_euler(), n=12, m=5).toro(c + d * 0.01, 0.0092, 0.0014, d.to_track_quat("Z", "Y").to_euler(), n=12, m=5)
    rigido("anilloTrenza", f, (*hexc(R.ORO), "metal"), r_fijo("head"), tris=700, prio=0.5)


# ------------------------------------------------------------------ retoques después de armar todas las piezas
def _sube(nombre, tris, desde_alta=True):
    """ajusta los triángulos de una pieza: más donde se notaban facetas (manos, desde la malla fina) o menos para el presupuesto"""
    for p in [p for p in L.PARTES if p.nombre == nombre]:
        if desde_alta and p.alta is None: continue
        a = (p.alta if desde_alta else p.bm).copy(); n = sum(len(fc.verts) - 2 for fc in a.faces)
        bm = L._evalua(a, [("DECIMATE", dict(decimate_type="COLLAPSE", ratio=min(1.0, tris / n)))]) if n > tris else a
        bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.normal_update(); p.bm = bm


def retoques():
    for p in L.PARTES:
        if p.nombre == "barba":
            c0 = p.color
            p.color = (lambda q, n, c0=c0: (*(c0(q, n)[:3] if callable(c0) else hexc(c0)), "barba")); p.mat = "barba"
    for p in L.PARTES:
        if p.nombre == "musculosa":   # algodón usado: acanalado marcado, cuello y sisas amarillentos, manchas suaves
            c0 = p.color
            def cm(q, n, c0=c0):
                r = c0(q, n)
                if len(r) == 4 and r[3] == "piel": return r
                col = r[:3]; a = math.atan2(q.x, q.y)
                col = mezcla(col, "#8d8a83", 0.09 * (math.sin(a * 210) > 0.1))
                col = mezcla(col, "#d9cdb0", 0.35 * ss(1.16, 1.25, q.z) + 0.25 * ss(0.1, 0.14, abs(q.x)) * ss(1.02, 1.12, q.z))
                st = max(0.0, nz(q * 22.0 + Vector((3, 1, 7))) - 0.35) * 1.4
                col = mezcla(col, "#c9bc9c", min(0.35, st * ss(1.05, 0.9, q.z)))
                return (*col, "tela")
            p.color = cm
        if p.nombre == "banano":   # cierre de dientes arriba con su tirador, y costura en el canto
            zs = [v.co.z for v in p.bm.verts]; ys = [v.co.y for v in p.bm.verts]; ztop = max(zs); c0 = p.color
            def cb(q, n, c0=c0, ztop=ztop):
                d = ztop - q.z
                if 0.004 < d < 0.011 and n.z > 0.2:
                    return (*hexc("#a4a7aa" if (q.x / 0.0028) % 1.0 < 0.5 else "#141516"), "metal")
                if 0.0115 < d < 0.0135: return (*hexc("#3a3c40"), "hilo")
                return c0(q, n)
            p.color = cb
    _sube("manoL", 1600); _sube("manoR", 1600); _sube("barba", 3600); _sube("pelo", 5800, False); _sube("anilloTrenza", 450); _sube("chaleco", 4300)


# mano derecha de fumador (solo con CV_ANIMADO): la mano de siempre toma una pistola con el índice estirado, y con el caño eso se veía raro.
# Aquí el índice y el medio caen juntos y algo estirados (el caño va entre los dos, a la altura de la segunda falange; ruben-vista.js MANO),
# el anular y el meñique se recogen sueltos y el pulgar descansa junto al índice. La izquierda sigue igual (toma el encendedor).
import guantes as GUA
_dedos_orig = GUA._dedos
def _dedos_fumador(s, g, ag_r):
    D = _dedos_orig(s, g, ag_r)
    if s < 0 or os.environ.get("CV_ANIMADO") != "1": return D
    x = s * AX; V = Vector
    caidas = [((0.004, 0.004, 0.615), (0.008, 0.006, 0.590), (0.012, 0.006, 0.570)),     # índice
              ((0.005, -0.002, 0.613), (0.010, -0.002, 0.587), (0.016, -0.001, 0.566)),  # medio, pegado al índice
              ((0.009, 0.0, 0.619), (0.022, 0.0, 0.603), (0.030, 0.0, 0.611)),           # anular, recogido
              ((0.010, 0.0, 0.623), (0.023, 0.0, 0.611), (0.028, 0.0, 0.619))]           # meñique
    for k in range(4):
        pts, rs, kn = D[k]
        nuevo = [kn] + [V((x - c[0], kn.y + c[1], c[2])) for c in caidas[k]]
        D[k] = (nuevo, rs[:len(nuevo)], kn)
    pul = [V((x - 0.004, 0.046, 0.688)), V((x - 0.018, 0.060, 0.675)), V((x - 0.026, 0.066, 0.658)), V((x - 0.030, 0.066, 0.645))]
    D[4] = (pul, D[4][1], None)
    return D
GUA._dedos = _dedos_fumador


R._jeans_orig, R._radio_orig = R.jeans, R.radio_y_banano
R.munecas, R.jeans, R.radio_y_banano, R.chaleco, R.zapatillas, R.trenzas = munecas, jeans, radio_y_banano, chaleco, zapatillas, trenzas


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    sal = os.path.abspath(argv[0] if argv else "propuestas/ruben-detalle")
    bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear(); L.TEXTURA = int(os.environ.get("CV_TEXTURA", "2048"))
    P.CAB = float(os.environ.get("CV_CABEZA", "1.1"))
    L.HUESOS, L.ORDEN = P.HUESOS_PERSONA, list(P.HUESOS_PERSONA); L.SEM, L.LADO = (5, 9, 2), 0.3
    R.ruben(); retoques()
    ANIMADO = os.environ.get("CV_ANIMADO") == "1"   # Rubén animado en el juego (ruben-vista.js): malla en reposo y el pito va aparte, en la mano
    if ANIMADO: L.PARTES[:] = [pt for pt in L.PARTES if pt.nombre not in ("pito", "brasa")]
    L.SIN_SOMBRA = {pt.nombre for pt in L.PARTES if pt.nombre in ('mangaL', 'mangaR', 'manoL', 'manoR', 'pito', 'brasa', 'pulsera', 'reloj', 'correaM', 'ledWalkie')}
    piv = Vector((0, -0.005, 1.335))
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
    if ANIMADO:
        import shutil; shutil.copy(os.path.join(sal, "npc_ruben_reposo.glb"), os.path.join(sal, "npc_ruben.glb")); sys.exit(0)
    pose = R.actitud(); R.posa_glb(os.path.join(sal, "npc_ruben_reposo.glb"), os.path.join(sal, "npc_ruben.glb"), datos, pose)
