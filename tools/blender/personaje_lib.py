# Metrorunners · tools/blender/personaje_lib.py — taller de personajes orgánicos hechos por script en Blender (sin abrir la interfaz).
# Lo usa personajes.py. Idea: cada prenda se arma con formas simples, se FUNDE (remallado por vóxel + suavizado), se le
# marcan pliegues, se reduce a pocos triángulos y se pinta por vértice con oclusión y desgaste calculados aquí.
# El resultado es UNA malla con pesos para el esqueleto del juego (los mismos huesos de crearCuerpo, js/juego/personajes.js),
# escrita como .glb válido (malla + esqueleto). Las animaciones siguen siendo las del juego: mueven estos huesos.
# Coordenadas de trabajo (Blender): X = derecha del personaje, Y = frente, Z = arriba, metros. En el .glb: (X, Z, -Y).
import bpy, bmesh, math, struct, json, os
from mathutils import Vector, Matrix, Euler, noise
from mathutils.bvhtree import BVHTree

V = 0.0225
H0 = 35 * V
LX = 3.5 * V
SX = 8.2 * V
AX = 0.205  # x de brazos y manos (el juego pone el arma ahí: PR.MANO)
# huesos: nombre -> (padre, posición en reposo). Igual que ORI en js/juego/personajes-redondos.js (con Y/Z cambiados)
HUESOS = {
    "hips": (None, (0, 0, H0)), "spine": ("hips", (0, 0, H0 + 3 * V)), "chest": ("spine", (0, 0, H0 + 10 * V)),
    "neck": ("chest", (0, 0, H0 + 21 * V)), "head": ("neck", (0, 0, H0 + 24 * V)), "hair": ("head", (0, -5.2 * V, H0 + 34.8 * V)),
    "pack": ("chest", (0, -6 * V, H0 + 16 * V)), "ant": ("pack", (5.5 * V, -10.2 * V, H0 + 21 * V)), "arcoE": ("pack", (0, -6 * V, H0 + 16 * V)),
    "coat": ("hips", (0, -3.5 * V, H0 + V)), "kit": ("hips", (-8.4 * V, 0, H0 - 1.5 * V)),
}
for n, s in (("L", -1), ("R", 1)):
    HUESOS["th" + n] = ("hips", (s * LX, 0, H0)); HUESOS["kn" + n] = ("th" + n, (s * LX, 0, H0 - 16 * V))
    HUESOS["an" + n] = ("kn" + n, (s * LX, 0, H0 - 31 * V)); HUESOS["to" + n] = ("an" + n, (s * LX, 5 * V, H0 - 32 * V))
    HUESOS["sh" + n] = ("chest", (s * SX, 0, H0 + 18.5 * V)); HUESOS["el" + n] = ("sh" + n, (s * SX, 0, H0 + 7.5 * V))
    HUESOS["wr" + n] = ("el" + n, (s * SX, 0, H0 - 3.5 * V))
ORDEN = list(HUESOS)


def RAIZ(): return next(h for h in ORDEN if HUESOS[h][0] is None)


def hexc(c):
    if isinstance(c, str):
        c = c.lstrip("#"); return (int(c[0:2], 16) / 255, int(c[2:4], 16) / 255, int(c[4:6], 16) / 255)
    return c


def mezcla(a, b, t):
    a, b = hexc(a), hexc(b); return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def ss(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- formas
SIN_SOMBRA = set()   # piezas que en reposo tocan otras y en la pose final no (brazos de un NPC posado): no oscurecen a las demás


class F:
    """acumula formas simples en un bmesh"""
    def __init__(s, seg=16):
        s.bm = bmesh.new(); s.seg = seg

    def esf(s, c, r, rot=None):
        r = (r, r, r) if isinstance(r, (int, float)) else r
        M = Matrix.Translation(c) @ (rot.to_matrix().to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((r[0], r[1], r[2], 1))
        bmesh.ops.create_uvsphere(s.bm, u_segments=s.seg, v_segments=max(6, s.seg * 2 // 3), radius=1, matrix=M); return s

    def casquete(s, c, r, z0=None, z1=None, rot=None):
        """trozo de elipsoide (cáscara abierta): solo lo que queda entre las alturas z0 y z1, medidas desde el centro en radios (-1..1)"""
        t = bmesh.new(); bmesh.ops.create_uvsphere(t, u_segments=s.seg, v_segments=max(8, s.seg), radius=1)
        bmesh.ops.delete(t, geom=[v for v in t.verts if (z0 is not None and v.co.z < z0) or (z1 is not None and v.co.z > z1)], context="VERTS")
        M = Matrix.Translation(c) @ (rot.to_matrix().to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((r[0], r[1], r[2], 1))
        bmesh.ops.transform(t, matrix=M, verts=t.verts); s._une(t); return s

    def cil(s, a, b, ra, rb=None, tapas=True):
        a, b = Vector(a), Vector(b); d = b - a; rb = ra if rb is None else rb
        M = Matrix.Translation((a + b) / 2) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4()
        bmesh.ops.create_cone(s.bm, cap_ends=tapas, cap_tris=False, segments=s.seg, radius1=ra, radius2=rb, depth=d.length, matrix=M); return s

    def cap(s, a, b, ra, rb=None):
        rb = ra if rb is None else rb
        return s.cil(a, b, ra, rb).esf(a, ra).esf(b, rb)

    def tubo(s, pts, r):
        rs = r if isinstance(r, (list, tuple)) else [r] * len(pts)
        for i in range(len(pts) - 1): s.cap(pts[i], pts[i + 1], rs[i], rs[i + 1])
        return s

    def caja(s, c, tam, r=None, rot=None, seg=2):
        t = bmesh.new(); bmesh.ops.create_cube(t, size=1)
        bmesh.ops.scale(t, vec=Vector(tam), verts=t.verts)
        r = min(tam) * 0.25 if r is None else min(r, min(tam) * 0.49)
        if r > 0: bmesh.ops.bevel(t, geom=t.edges[:], offset=r, segments=seg, profile=0.5, affect="EDGES")
        M = Matrix.Translation(c) @ (rot.to_matrix().to_4x4() if rot else Matrix.Identity(4))
        bmesh.ops.transform(t, matrix=M, verts=t.verts); s._une(t); return s

    def toro(s, c, R, r, rot=None, esc=(1, 1, 1), n=24, m=8):
        t = bmesh.new(); vs = []
        for i in range(n):
            a = i * 2 * math.pi / n
            for j in range(m):
                b = j * 2 * math.pi / m; q = R + r * math.cos(b)
                vs.append(t.verts.new((q * math.cos(a), q * math.sin(a), r * math.sin(b))))
        for i in range(n):
            for j in range(m):
                t.faces.new((vs[i * m + j], vs[((i + 1) % n) * m + j], vs[((i + 1) % n) * m + (j + 1) % m], vs[i * m + (j + 1) % m]))
        M = Matrix.Translation(c) @ (rot.to_matrix().to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((esc[0], esc[1], esc[2], 1))
        bmesh.ops.transform(t, matrix=M, verts=t.verts); s._une(t); return s

    def torno(s, perfil, c=(0, 0, 0), n=24, esc=(1, 1), rot=None, deforma=None):
        """sólido de revolución alrededor de Z: perfil = [(radio, z)...] de abajo hacia arriba (radio 0 en las puntas lo cierra)"""
        t = bmesh.new(); filas = []
        for (r, z) in perfil:
            if r <= 1e-6: filas.append([t.verts.new((0, 0, z))])
            else: filas.append([t.verts.new((r * math.cos(i * 2 * math.pi / n) * esc[0], r * math.sin(i * 2 * math.pi / n) * esc[1], z)) for i in range(n)])
        for k in range(len(filas) - 1):
            A, B = filas[k], filas[k + 1]
            for i in range(n):
                j = (i + 1) % n
                if len(A) == 1 and len(B) == 1: continue
                if len(A) == 1: t.faces.new((A[0], B[j], B[i]))
                elif len(B) == 1: t.faces.new((A[i], A[j], B[0]))
                else: t.faces.new((A[i], A[j], B[j], B[i]))
        if deforma:
            for v in t.verts: v.co = Vector(deforma(v.co))
        M = Matrix.Translation(c) @ (rot.to_matrix().to_4x4() if rot else Matrix.Identity(4))
        bmesh.ops.transform(t, matrix=M, verts=t.verts); s._une(t); return s

    def falda(s, z0, z1, r0, r1, a0, a1, grosor=0.02, ondas=(7, 0.0, 0.03), cy=0.0, n=72, m=10, fase=0.0, perfil=1.0, irreg=0.014):
        """paño que cuelga: de z1 (arriba, radios r1=(rx,ry)) a z0 (ruedo, r0), entre los ángulos a0..a1 (0 = frente, + hacia la derecha).
        ondas=(cuántas, amplitud arriba, amplitud en el ruedo): caída de la tela."""
        t = bmesh.new(); G = []
        for cara in (0, 1):
            g = []
            for i in range(n + 1):
                a = a0 + (a1 - a0) * i / n; fila = []
                for j in range(m + 1):
                    u = j / m; z = z1 + (z0 + irreg * (math.sin(a * 3 + fase * 1.7) + 0.6 * math.sin(a * 7 + fase)) - z1) * u   # el ruedo no es una línea recta
                    ur = u ** perfil; rx = r1[0] + (r0[0] - r1[0]) * ur; ry = r1[1] + (r0[1] - r1[1]) * ur
                    k = 1 + (ondas[1] + (ondas[2] - ondas[1]) * u * u) * math.sin(a * ondas[0] + fase + 1.3 * math.sin(a * 2.3)) / max(rx, 1e-3)
                    k += (grosor / max(rx, 1e-3)) * (0.5 if cara else -0.5)
                    fila.append(t.verts.new((math.sin(a) * rx * k, cy + math.cos(a) * ry * k, z)))
                g.append(fila)
            G.append(g)
        for cara in (0, 1):
            g = G[cara]
            for i in range(n):
                for j in range(m):
                    q = (g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]); t.faces.new(q if cara else q[::-1])
        I, O = G
        for i in range(n):
            t.faces.new((I[i][0], I[i + 1][0], O[i + 1][0], O[i][0])); t.faces.new((O[i][m], O[i + 1][m], I[i + 1][m], I[i][m]))
        cerrado = abs(abs(a1 - a0) - 2 * math.pi) < 1e-4
        if not cerrado:
            for j in range(m):
                t.faces.new((O[0][j], O[0][j + 1], I[0][j + 1], I[0][j])); t.faces.new((I[n][j], I[n][j + 1], O[n][j + 1], O[n][j]))
        bmesh.ops.remove_doubles(t, verts=t.verts, dist=1e-5)
        bmesh.ops.recalc_face_normals(t, faces=t.faces); s._une(t); return s

    def loft(s, pts, tam, r=0.004, arriba=(0, 0, 1), tapa=True):
        """viga de sección rectangular de cantos redondos que sigue los puntos; tam=(ancho, alto) o una lista por punto.
        'alto' queda hacia 'arriba' (para piezas verticales pasar arriba=(0,1,0): alto = fondo)."""
        pts = [Vector(p) for p in pts]; n = len(pts); tams = tam if isinstance(tam[0], (list, tuple)) else [tam] * n
        t = bmesh.new(); rings = []
        for i, p in enumerate(pts):
            tg = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized(); u = Vector(arriba).cross(tg)
            if u.length < 1e-4: u = Vector((1, 0, 0))
            u.normalize(); v = tg.cross(u); w, h = tams[i]; rr = min(r, w * 0.49, h * 0.49); ring = []
            for (cx, cy, a0) in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
                for k in range(3):
                    a = math.radians(a0 + k * 45); ring.append(t.verts.new(p + u * (cx * (w / 2 - rr) + rr * math.cos(a)) + v * (cy * (h / 2 - rr) + rr * math.sin(a))))
            rings.append(ring)
        for i in range(n - 1):
            for k in range(12): t.faces.new((rings[i][k], rings[i][(k + 1) % 12], rings[i + 1][(k + 1) % 12], rings[i + 1][k]))
        if tapa: t.faces.new(rings[0][::-1]); t.faces.new(rings[-1])
        bmesh.ops.recalc_face_normals(t, faces=t.faces); s._une(t); return s

    def _une(s, t):
        me = bpy.data.meshes.new("t"); t.to_mesh(me); t.free(); s.bm.from_mesh(me); bpy.data.meshes.remove(me)


def _evalua(bm, mods):
    me = bpy.data.meshes.new("e"); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new("e", me); bpy.context.scene.collection.objects.link(ob)
    for tipo, props in mods:
        m = ob.modifiers.new(tipo, tipo)
        for k, v in props.items(): setattr(m, k, v)
    bpy.context.view_layer.update()
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    out = bmesh.new(); tmp = e.to_mesh(); out.from_mesh(tmp); e.to_mesh_clear()
    bpy.data.objects.remove(ob, do_unlink=True); bpy.data.meshes.remove(me)
    return out


# ---------------------------------------------------------------- pliegues
def pliegues(amp=0.005, fz=24, fxy=6, sem=0.0, giro=0.0, mascara=None, fino=0.35):
    """arrugas de tela: ruido estirado (crestas largas a lo ancho, cortas a lo alto). giro inclina las arrugas."""
    cg, sg = math.cos(giro), math.sin(giro)
    def f(p):
        x = p.x * cg + p.z * sg; z = -p.x * sg + p.z * cg
        q = Vector((x * fxy + sem, p.y * fxy + sem * 0.7, z * fz))
        n = noise.noise(q)
        r = max(0.0, 1 - abs(noise.noise(q * 1.1 + Vector((3.1, 9.2, 5.5)))) * 2.2) ** 2.0     # crestas largas: el pliegue de la tela
        r2 = max(0.0, 1 - abs(noise.noise(q * 2.3 + Vector((7.1, 3.3, 1.7)))) * 2.4) ** 2.5
        d = amp * (0.45 * n + 0.85 * r + fino * 0.8 * r2 - 0.3)
        return d * (mascara(p) if mascara else 1.0)
    return f


PARTES = []
CLASE = {}   # material -> marca en el canal de metal, para el juego (solo la gente del lore: npc/gente.py)
SEM, LADO = (3.0, 1.0, 7.0), 0.0   # suciedad de cada personaje: semilla de los manchones y lado que va más embarrado (-1 izquierda, 1 derecha)
BISEL = 0.0028   # ancho (m) del bisel pintado en el relieve de las piezas rígidas y de su canto gastado
LADOS = None     # lado final de cada imagen {"color", "relieve", "material"}; None = los de los personajes
CALIDAD = 90  # calidad WebP de la textura de color (los muebles de la base bajan a 82: son muchos)
TEXTURA = 0   # lado de la textura horneada (0 = sin textura: solo color por vértice, como las armas)
# material -> (rugosidad, metal). Se hornea en la textura ORM; el color y el relieve fino también dependen de él.
MATS = {"tela": (0.95, 0.0), "cuero": (0.42, 0.0), "metal": (0.28, 0.9), "piel": (0.58, 0.0), "goma": (0.62, 0.0), "plastico": (0.3, 0.0), "nailon": (0.46, 0.0),
        "vidrio": (0.12, 0.0), "lente": (0.16, 0.6), "ojo": (0.42, 0.0), "pano": (0.9, 0.0), "madera": (0.6, 0.0), "pavon": (0.5, 0.6), "polimero": (0.55, 0.0), "pelo": (0.5, 0.0), "luz": (0.3, 0.0), "pelaje": (0.8, 0.0), "reflejo": (0.5, 0.0),
        "cristal": (0.06, 0.0), "silicona": (0.48, 0.0), "acero": (0.3, 1.0), "aluminio": (0.4, 0.95), "laton": (0.34, 1.0), "tejido": (0.92, 0.0)}
# efectos propios de un material al hornear: nombre -> f(loc, nh, base, k, rug, met, curv, ao) que devuelve (base, k, rug, met, nh). Cada módulo registra los suyos.
MAT_FX = {}
# brillo propio (canal rojo de la textura de material): la cinta reflectante y las luces blancas se leen de lejos en la noche
BRILLO = {"luz": 1.0, "reflejo": 0.55}
_MAT_NOMBRE = (("metal", "hebilla filtros martillo llave silbato mosqueton poleas rejilla asa camillaPalo antena cierre microfono pistola tanque oxigeno boton cascoAro carcajAro remache cremallera argolla"),
               ("cuero", "cinturon correa tirante bolso tapa amarras mordida carcaj bolsas bolsito bota cinto mano puno funda"),
               ("piel", "cabeza oreja"), ("vidrio", "vidrios ojos iris"), ("luz", "focoLuz luz luzP"), ("reflejo", "cinta tobillera reflejo reflejoP"),
               ("plastico", "casco foco antiparras auriculares auricularDisco parlante parlanteFrente parlanteLado conos latas latasTapa botiquin botiquinCruz cajon cajonBorde cajonTapa linterna valvula antBase"),
               ("goma", "mascara elastico elastico2 manguera cable suela rodilleras"), ("pelo", "pelo cola mono mechon cejas pompon"))


def _mat_de(nombre):
    for m, ns in _MAT_NOMBRE:
        for n in ns.split():
            if nombre == n or (nombre.startswith(n) and len(nombre) <= len(n) + 1): return m
    return "tela"


class Parte:
    def __init__(s, nombre, bm, color, regla, liso, mat=None, alta=None, prio=1.0):
        s.nombre, s.bm, s.color, s.regla, s.liso = nombre, bm, color, regla, liso
        s.mat, s.alta, s.prio = mat or _mat_de(nombre), alta, prio
        s.cantos = False   # True: la malla fina es de cantos vivos (pieza rígida): su normal no se suaviza a través de las aristas marcadas
        s.rayo = 0.02      # desde cuán afuera se busca la malla fina al hornear


def blando(nombre, f, color, regla, tris=1500, voxel=0.006, suav=6, pliegue=None, post=None, mat=None, prio=1.0):
    """prenda o cuerpo: funde las formas, suaviza, marca pliegues y reduce a 'tris' triángulos"""
    bm = _evalua(f.bm if isinstance(f, F) else f, [("REMESH", dict(mode="VOXEL", voxel_size=voxel, adaptivity=0.0, use_smooth_shade=True)),
                                                    ("SMOOTH", dict(factor=0.6, iterations=suav))])
    if pliegue or post:
        bm.normal_update()
        for v in bm.verts:
            if pliegue: v.co += v.normal * pliegue(v.co)
            if post: v.co = Vector(post(v.co))
    n = sum(len(fc.verts) - 2 for fc in bm.faces)
    alta = bm.copy() if TEXTURA else None   # la malla fina queda para hornear su relieve en la textura
    if n > tris: bm = _evalua(bm, [("DECIMATE", dict(decimate_type="COLLAPSE", ratio=tris / n))])
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.normal_update()
    p = Parte(nombre, bm, color, regla, True, mat, alta, prio); PARTES.append(p); return p


def duro(nombre, f, color, regla, liso=False, mat=None, prio=1.0):
    """pieza rígida (casco, tanque, hebilla): se usa tal cual, con cantos marcados"""
    bm = f.bm if isinstance(f, F) else f
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update()
    p = Parte(nombre, bm, color, regla, liso, mat, None, prio); PARTES.append(p); return p


def rigido(nombre, f, color, regla, tris=600, mat=None, prio=1.0, rayo=0.008):
    """pieza rígida con detalle fino (roscas, estrías, tornillos, rejillas, biseles): se modela con todo el detalle; esa malla queda para hornear
    relieve, desgaste de cantos y mugre de rincones en la textura, y al juego va reducida a 'tris' triángulos con sombreado liso
    (el relieve horneado devuelve los cantos vivos). Sin textura (TEXTURA = 0) se comporta como duro()."""
    bm = f.bm if isinstance(f, F) else f
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update()
    alta = bm.copy() if TEXTURA else None
    n = len(bm.faces)
    if n > tris:
        bm = _evalua(bm, [("DECIMATE", dict(decimate_type="COLLAPSE", ratio=tris / n))])
        bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.normal_update()
    p = Parte(nombre, bm, color, regla, bool(TEXTURA), mat, alta, prio); p.cantos = True; p.rayo = rayo; PARTES.append(p); return p


def arbol(partes=None):
    vs, ts = [], []
    for p in (partes or PARTES):
        b = len(vs); vs.extend(v.co.copy() for v in p.bm.verts)
        ts.extend(tuple(b + v.index for v in fc.verts) for fc in p.bm.faces)
    return BVHTree.FromPolygons(vs, ts, all_triangles=True)


def banda(tree, c, eje, ref, a0, a1, ancho, grosor=0.006, sep=0.003, n=40, rmax=0.5, rmin=0.0, alisa=2):
    """correa/cinta que sigue la superficie: barre rayos en el plano perpendicular a 'eje' por el punto c, de a0 a a1 (rad) desde 'ref'.
    Devuelve un F con la cinta (ancho a lo largo del eje)."""
    c, eje, ref = Vector(c), Vector(eje).normalized(), Vector(ref).normalized()
    cerrado = abs(abs(a1 - a0) - 2 * math.pi) < 1e-4; N = n if cerrado else n + 1; dirs, rad = [], []
    for i in range(N):
        d = Matrix.Rotation(a0 + (a1 - a0) * i / n, 3, eje) @ ref; r = rmin
        for o in (-0.5, -0.25, 0, 0.25, 0.5):
            h = tree.ray_cast(c + eje * (o * ancho) + d * rmax, -d, rmax)
            if h[0] is not None: r = max(r, rmax - h[3])
        dirs.append(d); rad.append(r)
    for _ in range(alisa):
        q = rad[:]
        for i in range(N):
            a, b = (i - 1) % N if cerrado else max(0, i - 1), (i + 1) % N if cerrado else min(N - 1, i + 1)
            rad[i] = max(q[i], (q[a] + q[i] + q[b]) / 3)
    f = F(); bm = f.bm; R = []
    for d, r in zip(dirs, rad):
        p = c + d * (r + sep)
        R.append([bm.verts.new(p - eje * ancho / 2), bm.verts.new(p + eje * ancho / 2), bm.verts.new(p + eje * ancho / 2 + d * grosor), bm.verts.new(p - eje * ancho / 2 + d * grosor)])
    for i in range(N if cerrado else N - 1):
        A, B = R[i], R[(i + 1) % N]
        for k in range(4): bm.faces.new((A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k]))
    if not cerrado: bm.faces.new(R[0][::-1]); bm.faces.new(R[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return f


def parche(tree, c, d, w, h, grosor=0.004, sep=0.002, n=6, m=6, redondo=False, arriba=(0, 0, 1), giro=0.0):
    """parche/emblema pegado a la superficie: desde el punto c se mira en dirección -d (d apunta hacia afuera)."""
    c, d = Vector(c), Vector(d).normalized(); u = Vector(arriba).cross(d).normalized(); v = d.cross(u)
    if giro: R = Matrix.Rotation(giro, 3, d); u, v = R @ u, R @ v
    f = F(); bm = f.bm; G = []
    for i in range(n + 1):
        fila = []
        for j in range(m + 1):
            a, b = i / n - 0.5, j / m - 0.5
            if redondo:  # cuadrado -> disco
                a, b = a * math.sqrt(max(0, 1 - 2 * b * b)), b * math.sqrt(max(0, 1 - 2 * a * a))
            p = c + u * (a * w) + v * (b * h); hit = tree.ray_cast(p + d * 0.3, -d, 0.6)
            q = hit[0] if hit[0] is not None else p
            fila.append((q, bm.verts.new(q + d * (sep + grosor))))
        G.append(fila)
    for i in range(n):
        for j in range(m): bm.faces.new((G[i][j][1], G[i + 1][j][1], G[i + 1][j + 1][1], G[i][j + 1][1]))
    borde = [G[i][0] for i in range(n)] + [G[n][j] for j in range(m)] + [G[i][m] for i in range(n, 0, -1)] + [G[0][j] for j in range(m, 0, -1)]
    bajo = [bm.verts.new(q + d * (sep - 0.004)) for q, _ in borde]
    for k in range(len(borde)):
        k2 = (k + 1) % len(borde); bm.faces.new((borde[k][1], bajo[k], bajo[k2], borde[k2][1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return f


# ---------------------------------------------------------------- pesos
def cadena(z, cad):
    """cad = [hueso0, (hueso1, z_union, medio_ancho), ...] de abajo hacia arriba: mezcla suave en cada unión"""
    w = {}; t_prev = 1.0
    for i in range(len(cad)):
        nombre = cad[i] if i == 0 else cad[i][0]
        t_sig = ss(cad[i + 1][1] - cad[i + 1][2], cad[i + 1][1] + cad[i + 1][2], z) if i + 1 < len(cad) else 0.0
        k = t_prev * (1 - t_sig)
        if k > 1e-4: w[nombre] = k
        t_prev = t_sig if i + 1 < len(cad) else 0
        if i + 1 < len(cad) and t_sig <= 0: break
    return w


TORSO = ["hips", ("spine", 0.855, 0.06), ("chest", 1.0125, 0.07), ("neck", 1.275, 0.03), ("head", 1.335, 0.03)]


def r_fijo(h): return lambda p: {h: 1.0}


def r_torso(p): return cadena(p.z, TORSO)


def r_piernas(p):
    n = "L" if p.x < 0 else "R"
    return cadena(p.z, ["an" + n, ("kn" + n, 0.105, 0.04), ("th" + n, 0.4275, 0.075), ("hips", 0.77 + 0.5 * max(0, 0.05 - abs(p.x)), 0.075), ("spine", 0.875, 0.05)])


def r_bota(p):
    n = "L" if p.x < 0 else "R"; w = cadena(p.z, ["an" + n, ("kn" + n, 0.125, 0.04)])
    t = ss(0.07, 0.125, p.y) * ss(0.13, 0.07, p.z)
    if t > 0:
        a = w.get("an" + n, 0); w["an" + n] = a * (1 - t); w["to" + n] = a * t
    return w


def r_brazo(p):
    n = "L" if p.x < 0 else "R"
    w = cadena(-p.z, ["sh" + n, ("el" + n, -0.95625, 0.055), ("wr" + n, -0.70875, 0.05)])   # unión ancha en la muñeca: al girar la mano (para tomar el arma) el giro se reparte por el antebrazo
    t = ss(0.185, 0.14, abs(p.x)) * ss(1.1, 1.2, p.z) * 0.6   # la parte del hombro metida en el torso sigue un poco al pecho
    if t > 0:
        a = w.get("sh" + n, 0); w["sh" + n] = a * (1 - t); w["chest"] = a * t
    return w


def r_poncho(p):
    """capa corta sobre los hombros: sigue al pecho y, hacia los lados, un poco a cada brazo"""
    n = "L" if p.x < 0 else "R"; k = 0.3 * ss(0.17, 0.27, abs(p.x)) * ss(1.26, 1.12, p.z)
    w = cadena(p.z, TORSO); c = w.get("chest", 0); w["chest"] = c * (1 - k); w["sh" + n] = c * k
    return {h: v for h, v in w.items() if v > 1e-4}


def r_abrigo(p):
    """abrigo largo: arriba como el torso; cada mitad del faldón sigue a su muslo (como un abrigo de montar, abierto atrás):
    al correr la tela acompaña a la pierna en vez de dejar que la atraviese. El hueso 'coat' le da el vaivén."""
    w = cadena(p.z, TORSO); t = ss(0.9, 0.7, p.z)
    if t > 0:
        hip = w.get("hips", 0) + w.get("spine", 0) * t; w["spine"] = w.get("spine", 0) * (1 - t)
        k = 0.88 * ss(0.86, 0.62, p.z); l = ss(0.03, -0.03, p.x)
        w["hips"] = hip * (1 - t); w["coat"] = hip * t * (1 - k); w["thL"] = hip * t * k * l; w["thR"] = hip * t * k * (1 - l)
    return {h: v for h, v in w.items() if v > 1e-4}


# ---------------------------------------------------------------- pintura y salida
def _dirs(n=20):
    out = []
    for i in range(n):
        z = (i + 0.5) / n; a = i * 2.39996; r = math.sqrt(1 - z * z); out.append((math.cos(a) * r, math.sin(a) * r, z))
    return out


def terminar(salida, extras=None, piel=True, alcance=0.22, desgaste=0.14, mugre=0.0):
    """oclusión + desgaste + pesos, y escribe el .glb (piel=False: objeto rígido sin esqueleto, como un arma).
    Con TEXTURA > 0 además desenvuelve la malla y hornea color, relieve y material en tres imágenes dentro del .glb."""
    PARTES.sort(key=lambda p: p.mat == "cristal")   # los lentes van al final: el juego los dibuja aparte, como vidrio transparente (extras.cristal = primer índice)
    tree0 = arbol(); DIRS = _dirs(); i_cristal = None
    tree1 = arbol([q for q in PARTES if q.nombre not in SIN_SOMBRA]) if SIN_SOMBRA else tree0
    POS, NOR, COL, JNT, WGT, IDX, UV = [], [], [], [], [], [], []
    uvs = _desenvuelve(PARTES) if TEXTURA else None
    cos_lim = math.cos(math.radians(42))
    for p in PARTES:
        tree = tree0 if p.nombre in SIN_SOMBRA else tree1
        bm = p.bm; bm.verts.ensure_lookup_table(); bm.faces.ensure_lookup_table(); bm.normal_update()
        ncol = []; npes = []; p.ao = []; p.cv = []
        for v in bm.verts:
            n = v.normal if v.normal.length > 0.5 else Vector((0, 0, 1))
            tg = n.orthogonal().normalized(); bt = n.cross(tg); libres = 0.0
            for d in DIRS:
                w = tg * d[0] + bt * d[1] + n * d[2]
                h = tree.ray_cast(v.co + n * min(0.004, alcance * 0.05), w, alcance)
                libres += 1.0 if h[0] is None else min(1.0, h[3] / alcance) * 0.5
            ao = libres / len(DIRS); p.ao.append(ao)
            # curvatura: cantos salientes más claros (desgaste), hendiduras más oscuras
            curv = 0.0
            if v.link_edges:
                m = Vector((0, 0, 0))
                for e in v.link_edges: m += e.other_vert(v).co
                m /= len(v.link_edges); L = sum(e.calc_length() for e in v.link_edges) / len(v.link_edges)
                curv = max(-1.0, min(1.0, (v.co - m).dot(n) / max(L, 1e-5) * 2.2))
            p.cv.append(curv)
            base = hexc(p.color(v.co, n) if callable(p.color) else p.color)
            base = base[:3]   # (una función de color puede traer el material en un cuarto valor: solo sirve a la textura)
            var = 1 + 0.05 * noise.noise(v.co * 23.0) + 0.04 * noise.noise(v.co * 61.0)
            k = (0.42 + 0.58 * ao ** 1.1) * (1 + desgaste * curv) * var * (0.9 + 0.1 * (n.z * 0.5 + 0.5))
            if mugre:   # ropa usada: color algo apagado, manchones grandes y barro desde las botas hacia arriba
                gris = base[0] * 0.3 + base[1] * 0.59 + base[2] * 0.11
                if max(base) - min(base) > 0.25: base = tuple(c + (gris - c) * 0.14 for c in base)
                k *= 1 + 0.08 * noise.noise(v.co * 6.5 + Vector((3.0, 1.0, 7.0)))
                b = mugre * ss(0.55, 0.02, v.co.z) * (0.55 + 0.45 * noise.noise(v.co * 11.0))
                if b > 0: base = mezcla(base, (0.2, 0.17, 0.14), min(0.6, b))
            ncol.append(tuple(max(0.0, min(1.0, c * k)) for c in base))
            w = sorted(p.regla(v.co).items(), key=lambda x: -x[1])[:4] if piel else [("hips", 1.0)]; t = sum(x[1] for x in w) or 1.0
            q = [int(round(x[1] / t * 255)) for x in w]; q[0] += 255 - sum(q)
            npes.append(([ORDEN.index(x[0]) for x in w] + [0, 0, 0])[:4] + (q + [0, 0, 0])[:4])
        if p.mat == "cristal" and i_cristal is None: i_cristal = len(IDX)
        mapa = {}; puv = uvs[PARTES.index(p)] if uvs else None
        for fi, fc in enumerate(bm.faces):
            for ci, v in enumerate(fc.verts):
                if p.liso: n = v.normal
                else:
                    n = Vector((0, 0, 0))
                    for g in v.link_faces:
                        if g.normal.dot(fc.normal) > cos_lim: n += g.normal * g.calc_area()
                    n = n.normalized() if n.length > 1e-9 else fc.normal
                key = (v.index, round(n.x, 2), round(n.y, 2), round(n.z, 2)) if not p.liso else v.index
                if puv: uv = puv[fi][ci]; key = (key, round(uv[0], 5), round(uv[1], 5))
                i = mapa.get(key)
                if i is None:
                    i = mapa[key] = len(POS); POS.append((v.co.x, v.co.z, -v.co.y)); NOR.append((n.x, n.z, -n.y))
                    if puv: UV.append((uv[0], 1 - uv[1]))
                    COL.append(ncol[v.index]); JNT.append(npes[v.index][:4]); WGT.append(npes[v.index][4:])
                IDX.append(i)
    nv, nt = len(POS), len(IDX) // 3
    if i_cristal is not None and piel: extras = dict(extras or {}, cristal=i_cristal)
    # ---- .glb
    def pad(b, c=b"\0"): return b + c * ((4 - len(b) % 4) % 4)
    xs = [p[0] for p in POS]; ys = [p[1] for p in POS]; zs = [p[2] for p in POS]; lo = (min(xs), min(ys), min(zs)); an = tuple(max(1e-9, m - l) for m, l in zip((max(xs), max(ys), max(zs)), lo))
    # posiciones en 2 bytes por eje, repartidas entre el mínimo y el máximo del modelo (glbGeometry las devuelve a metros): la mitad de peso, error bajo 0,05 mm
    bufs = [pad(b"".join(struct.pack("<3H", *(int(round((p[k] - lo[k]) / an[k] * 65535)) for k in range(3))) for p in POS)), pad(b"".join(struct.pack("<3b", *(max(-127, min(127, int(round(c * 127)))) for c in n)) for n in NOR)),
            pad(b"".join(struct.pack("<4B", int(c[0] * 255 + 0.5), int(c[1] * 255 + 0.5), int(c[2] * 255 + 0.5), 255) for c in COL)),
            pad(b"".join(struct.pack("<4B", *j) for j in JNT)), pad(b"".join(struct.pack("<4B", *w) for w in WGT)),
            pad(struct.pack("<%d%s" % (len(IDX), "H" if nv < 65536 else "I"), *IDX))]
    ibm = b""
    for h in ORDEN:
        x, y, z = HUESOS[h][1]; ibm += struct.pack("<16f", 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, -z, y, 1)
    bufs.append(ibm)
    imgs = []
    if TEXTURA:
        imgs = _hornea(PARTES, uvs, TEXTURA, desgaste, mugre, salida)
        bufs.append(pad(b"".join(struct.pack("<2H", *(max(0, min(65535, int(round(c * 65535)))) for c in u)) for u in UV)))
        for ruta in imgs:
            with open(ruta, "rb") as fh: bufs.append(pad(fh.read()))
            if not os.environ.get("CV_GUARDA_TEXTURAS"): os.remove(ruta)   # la imagen ya va dentro del .glb
    vistas, off = [], 0
    for i, b in enumerate(bufs):
        v = {"buffer": 0, "byteOffset": off, "byteLength": len(b)}
        if i < 5 or i == 7: v["target"] = 34962
        elif i == 5: v["target"] = 34963
        vistas.append(v); off += len(b)
    acc = [{"bufferView": 0, "componentType": 5123, "normalized": True, "count": nv, "type": "VEC3", "min": [min(xs), min(ys), min(zs)], "max": [max(xs), max(ys), max(zs)]},
           {"bufferView": 1, "componentType": 5120, "normalized": True, "count": nv, "type": "VEC3"},
           {"bufferView": 2, "componentType": 5121, "normalized": True, "count": nv, "type": "VEC4"},
           {"bufferView": 3, "componentType": 5121, "count": nv, "type": "VEC4"},
           {"bufferView": 4, "componentType": 5121, "normalized": True, "count": nv, "type": "VEC4"},
           {"bufferView": 5, "componentType": 5123 if nv < 65536 else 5125, "count": len(IDX), "type": "SCALAR"},
           {"bufferView": 6, "componentType": 5126, "count": len(ORDEN), "type": "MAT4"}]
    nodos = [{"name": "personaje", "mesh": 0, "skin": 0}]
    for h in ORDEN:
        pa, (x, y, z) = HUESOS[h]; px, py, pz = HUESOS[pa][1] if pa else (0, 0, 0)
        nd = {"name": h, "translation": [x - px, z - pz, -(y - py)]}
        hijos = [1 + ORDEN.index(c) for c in ORDEN if HUESOS[c][0] == h]
        if hijos: nd["children"] = hijos
        nodos.append(nd)
    if not piel:   # sin esqueleto: se quitan pesos, huesos y sus datos
        bin2 = bufs[:3] + [bufs[5]] + bufs[7:]; vistas, off = [], 0   # (con textura siguen las coordenadas y las imágenes)
        for i, b in enumerate(bin2):
            vistas.append(dict({"buffer": 0, "byteOffset": off, "byteLength": len(b)}, **({"target": 34963 if i == 3 else 34962} if i < 5 else {}))); off += len(b)
        acc = acc[:3] + [dict(acc[5], bufferView=3)]; bufs = bin2
        gltf = {"asset": {"version": "2.0", "generator": "metrorunners tools/blender"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"name": "objeto", "mesh": 0}],
                "meshes": [{"name": "objeto", "extras": extras or {}, "primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "COLOR_0": 2}, "indices": 3}]}],
                "accessors": acc, "bufferViews": vistas, "buffers": [{"byteLength": off}]}
    else: gltf = {"asset": {"version": "2.0", "generator": "metrorunners tools/blender/personaje_lib.py"}, "scene": 0,
            "scenes": [{"nodes": [0, 1 + ORDEN.index(RAIZ())]}], "nodes": nodos,
            "meshes": [{"name": "personaje", "extras": dict({"ax": AX}, **(extras or {})),
                        "primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "COLOR_0": 2, "JOINTS_0": 3, "WEIGHTS_0": 4}, "indices": 5}]}],
            "skins": [{"joints": [1 + i for i in range(len(ORDEN))], "inverseBindMatrices": 6, "skeleton": 1 + ORDEN.index(RAIZ())}],
            "accessors": acc, "bufferViews": vistas, "buffers": [{"byteLength": off}]}
    if imgs:   # textura horneada: color, relieve (normal) y material (G rugosidad, B metal)
        v0 = 7 if piel else 4; acc.append({"bufferView": v0, "componentType": 5123, "normalized": True, "count": nv, "type": "VEC2"})
        gltf["meshes"][0]["primitives"][0]["attributes"]["TEXCOORD_0"] = len(acc) - 1; gltf["meshes"][0]["primitives"][0]["material"] = 0
        gltf["images"] = [{"bufferView": v0 + 1 + k, "mimeType": "image/webp" if imgs[k].endswith(".webp") else "image/jpeg"} for k in range(3)]; gltf["textures"] = [{"source": k} for k in range(3)]
        gltf["materials"] = [{"name": "horneado", "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicRoughnessTexture": {"index": 2}}, "normalTexture": {"index": 1}}]
    js = pad(json.dumps(gltf, separators=(",", ":")).encode(), b" "); bin_ = b"".join(bufs)
    with open(salida, "wb") as fh:
        fh.write(struct.pack("<4sII", b"glTF", 2, 12 + 8 + len(js) + 8 + len(bin_)))
        fh.write(struct.pack("<I4s", len(js), b"JSON")); fh.write(js); fh.write(struct.pack("<I4s", len(bin_), b"BIN\0")); fh.write(bin_)
    resumen = ", ".join("%s %d" % (p.nombre, len(p.bm.faces)) for p in PARTES)
    print("== %s · %d vértices · %d triángulos · %s" % (salida, nv, nt, resumen))
    return (POS, NOR, COL, IDX, UV, imgs, JNT, WGT) if imgs else (POS, NOR, COL, IDX)


def _desenvuelve(partes):
    """coordenadas de textura: une las partes en una malla temporal y la desenvuelve sola (proyección inteligente de Blender).
    Cada parte se agranda según su prioridad (la cara recibe más píxeles). Devuelve por parte, por cara, sus 3 (u, v)."""
    vs, fs = [], []
    for p in partes:
        p.bm.verts.index_update(); p.bm.faces.index_update(); b = len(vs); n = max(1, len(p.bm.verts))
        c = sum((v.co for v in p.bm.verts), Vector((0, 0, 0))) / n
        vs.extend(tuple(c + (v.co - c) * p.prio) for v in p.bm.verts)
        fs.extend(tuple(b + v.index for v in fc.verts) for fc in p.bm.faces)
    me = bpy.data.meshes.new("uv"); me.from_pydata(vs, [], fs); me.update()
    ob = bpy.data.objects.new("uv", me); bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    # Cartas grandes: cada cara se asigna al eje (±X, ±Y, ±Z) hacia el que mira su normal SUAVIZADA, la etiqueta se alisa por mayoría entre vecinas
    # y los retazos chicos se funden con la carta de al lado. Las fronteras entre cartas son las costuras y cada carta se aplana conservando ángulos.
    # (La proyección inteligente de Blender partía la ropa arrugada en miles de islas de uno o dos triángulos: la textura se desperdiciaba
    # y cada triángulo tomaba un tono distinto: de ahí el aspecto facetado.)
    bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bm.normal_update()
    nf = len(bm.faces); ar = [fc.calc_area() for fc in bm.faces]; nor = [fc.normal * ar[fc.index] for fc in bm.faces]
    vec = [[] for _ in range(nf)]
    for e in bm.edges:
        if len(e.link_faces) == 2:
            a, b2 = e.link_faces[0].index, e.link_faces[1].index; L2 = e.calc_length(); vec[a].append((b2, L2)); vec[b2].append((a, L2))
    for _ in range(3):
        nor = [nor[i] + sum((nor[j] for j, _l in vec[i]), Vector((0, 0, 0))) * 0.5 for i in range(nf)]
    EJES = [Vector(v) for v in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))]
    lab = []
    for i in range(nf):
        n = nor[i]; lab.append(max(range(6), key=lambda k2: n.dot(EJES[k2])))
    for _ in range(4):   # mayoría entre vecinas (pesada por el largo de la arista compartida)
        nl = lab[:]
        for i in range(nf):
            if not vec[i]: continue
            w = [0.0] * 6; w[lab[i]] += 0.34 * sum(l for _j, l in vec[i])
            for j, l in vec[i]: w[lab[j]] += l
            nl[i] = max(range(6), key=lambda k2: w[k2])
        lab = nl
    for _ in range(3):   # retazos chicos: se funden con la carta vecina con la que comparten más borde
        comp = [-1] * nf; comps = []
        for i in range(nf):
            if comp[i] >= 0: continue
            c = len(comps); pila = [i]; comp[i] = c; caras = []
            while pila:
                q = pila.pop(); caras.append(q)
                for j, _l in vec[q]:
                    if comp[j] < 0 and lab[j] == lab[q]: comp[j] = c; pila.append(j)
            comps.append(caras)
        cambio = False
        for caras in comps:
            if len(caras) > 14 and sum(ar[q] for q in caras) > 2.5e-4: continue
            w = {}
            for q in caras:
                for j, l in vec[q]:
                    if comp[j] != comp[q]: w[lab[j]] = w.get(lab[j], 0.0) + l
            if w:
                nlab = max(w, key=w.get)
                for q in caras: lab[q] = nlab
                cambio = True
        if not cambio: break
    if os.environ.get("CV_DIAG_UV"):
        import collections
        dueno = []
        for pi, p in enumerate(partes): dueno += [pi] * len(p.bm.faces)
        comp = [-1] * nf; tam = []
        for i in range(nf):
            if comp[i] >= 0: continue
            c = len(tam); pila = [i]; comp[i] = c; k = 0
            while pila:
                q = pila.pop(); k += 1
                for j, _l in vec[q]:
                    if comp[j] < 0 and lab[j] == lab[q]: comp[j] = c; pila.append(j)
            tam.append(k)
        chic = collections.Counter(); tot = collections.Counter()
        for c0 in range(len(tam)):
            pass
        vis = set()
        for i in range(nf):
            c = comp[i]
            if c in vis: continue
            vis.add(c); tot[partes[dueno[i]].nombre] += 1
            if tam[c] <= 4: chic[partes[dueno[i]].nombre] += 1
        print("DIAG_UV", sorted(tot.items(), key=lambda t: -t[1])[:25]); print("DIAG_CHICAS", sorted(chic.items(), key=lambda t: -t[1])[:25])
    for e in bm.edges: e.seam = len(e.link_faces) != 2 or lab[e.link_faces[0].index] != lab[e.link_faces[1].index]
    bm.to_mesh(me); bm.free()
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.unwrap(method="ANGLE_BASED", margin=0.001)
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.average_islands_scale()
    try: bpy.ops.uv.pack_islands(rotate=True, margin=0.0025, shape_method="CONCAVE")
    except TypeError: bpy.ops.uv.pack_islands(rotate=True, margin=0.0025)
    bpy.ops.object.mode_set(mode="OBJECT")
    d = me.uv_layers.active.data; out = []; k = 0
    for p in partes:
        q = []
        for fc in p.bm.faces:
            q.append(tuple((d[k + i].uv[0], d[k + i].uv[1]) for i in range(3))); k += 3
        out.append(q)
    bpy.data.objects.remove(ob, do_unlink=True); bpy.data.meshes.remove(me)
    return out


def _hornea(partes, uvs, R, desgaste, mugre, salida):
    """pinta la textura texel a texel: cada punto de la malla liviana busca su punto en la malla fina de la misma parte y toma de ahí
    el relieve (mapa de normales), el color exacto (límites nítidos, costuras), la oclusión, el desgaste de cantos y el material."""
    import numpy as np
    from mathutils.interpolate import poly_3d_calc
    C = np.zeros((R, R, 3), np.float32); NM = np.zeros((R, R, 3), np.float32); OR = np.zeros((R, R, 3), np.float32); OK = np.zeros((R, R), bool)
    nz, nvec = noise.noise, noise.noise_vector
    arb0 = arbol(partes); arb1 = arbol([q for q in partes if q.nombre not in SIN_SOMBRA]) if SIN_SOMBRA else arb0; D12 = _dirs(12)   # oclusión fina: se mide en la malla fina de cada prenda (medida solo en los vértices de la malla liviana dejaba manchas con forma de triángulo)
    for p, puv in zip(partes, uvs):
        arb = arb0 if p.nombre in SIN_SOMBRA else arb1
        bm = p.bm; alta = p.alta; rug0, met0 = MATS[p.mat]; mat = p.mat
        colf = p.color if callable(p.color) else None; base0 = None if colf else hexc(p.color)
        if alta:
            alta.verts.ensure_lookup_table(); alta.faces.ensure_lookup_table(); alta.verts.index_update(); alta.normal_update()
            th = BVHTree.FromBMesh(alta); cv = []
            for v in alta.verts:
                es = v.link_edges
                if not es: cv.append(0.0); continue
                m = Vector((0, 0, 0)); Ls = 0.0
                for e in es: m += e.other_vert(v).co; Ls += e.calc_length()
                cv.append(max(-1.0, min(1.0, (v.co - m / len(es)).dot(v.normal) / max(Ls / len(es), 1e-5) * 2.2)))
            cv2 = []
            for v in alta.verts:   # un pase de suavizado: quita el grano del remallado
                es = v.link_edges; cv2.append((cv[v.index] + sum(cv[e.other_vert(v).index] for e in es)) / (1 + len(es)))
            cache = {}; AF = alta.faces; aoc = {}
            def ao_fina(v):
                r = aoc.get(v.index)
                if r is None:
                    n = v.normal; tg = n.orthogonal().normalized(); bt = n.cross(tg); o = v.co + n * 0.007; lib = 0.0
                    for dd in D12:
                        hh = arb.ray_cast(o, tg * dd[0] + bt * dd[1] + n * dd[2], 0.22); lib += 1.0 if hh[0] is None else min(1.0, hh[3] / 0.22) * 0.5
                    r = aoc[v.index] = lib / 12
                return r
        ED = None
        if not alta and not p.liso:   # pieza rígida de cantos vivos: por cara, sus aristas marcadas (distancia, ángulo con signo, normal de la cara vecina)
            ED = {}
            for fc in bm.faces:
                vs = fc.verts; A2 = fc.calc_area() * 2; lst = [None, None, None]
                for e in fc.edges:
                    if len(e.link_faces) != 2: continue
                    ang = e.calc_face_angle_signed(0.0)
                    if abs(ang) < 0.5: continue
                    o = e.link_faces[0] if e.link_faces[1] is fc else e.link_faces[1]
                    lst[next(i for i in range(3) if vs[i] not in e.verts)] = (A2 / max(e.calc_length(), 1e-9), ang, o.normal.copy())
                if lst[0] or lst[1] or lst[2]: ED[fc.index] = lst
        for fc, tuv in zip(bm.faces, puv):
            a, b, c = fc.verts; pa, pb, pc = a.co, b.co, c.co; ed = ED.get(fc.index) if ED is not None else None
            x0, y0 = tuv[0][0] * R, tuv[0][1] * R; x1, y1 = tuv[1][0] * R, tuv[1][1] * R; x2, y2 = tuv[2][0] * R, tuv[2][1] * R
            det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
            if abs(det) < 1e-9: continue
            ix0, ix1 = max(0, int(min(x0, x1, x2) - 1)), min(R - 1, int(max(x0, x1, x2) + 1)); iy0, iy1 = max(0, int(min(y0, y1, y2) - 1)), min(R - 1, int(max(y0, y1, y2) + 1))
            gx, gy = np.meshgrid(np.arange(ix0, ix1 + 1) + 0.5, np.arange(iy0, iy1 + 1) + 0.5)
            w1 = ((gx - x0) * (y2 - y0) - (x2 - x0) * (gy - y0)) / det; w2 = ((x1 - x0) * (gy - y0) - (gx - x0) * (y1 - y0)) / det; w0 = 1 - w1 - w2
            A2 = abs(det); h0 = A2 / math.hypot(x2 - x1, y2 - y1); h1 = A2 / math.hypot(x2 - x0, y2 - y0); h2 = A2 / math.hypot(x1 - x0, y1 - y0)
            dentro = (w0 * h0 > -0.75) & (w1 * h1 > -0.75) & (w2 * h2 > -0.75)
            jj, ii = np.nonzero(dentro)
            if not len(jj): continue
            # marco tangente como lo arma three.js: S = dP/du, T = dP/dv (v de glTF = 1 - v de Blender)
            e1, e2 = pb - pa, pc - pa; S = (e1 * (y2 - y0) - e2 * (y1 - y0)) / det; T = -(e2 * (x1 - x0) - e1 * (x2 - x0)) / det
            if S.length < 1e-12 or T.length < 1e-12: continue
            S0, T0, E12 = S.copy(), T.copy(), e1.cross(e2); du1, du2, dv1, dv2 = x1 - x0, x2 - x0, y0 - y1, y0 - y2
            S.normalize(); T.normalize(); na, nb, nc = a.normal, b.normal, c.normal; fn = fc.normal; ST = S.cross(T)
            aa, ab, ac = p.ao[a.index], p.ao[b.index], p.ao[c.index]; ca, cb, cc = p.cv[a.index], p.cv[b.index], p.cv[c.index]
            W0 = np.clip(w0[jj, ii], 0, 1).tolist(); W1 = np.clip(w1[jj, ii], 0, 1).tolist(); W2 = np.clip(w2[jj, ii], 0, 1).tolist()
            for t in range(len(W0)):
                u0, u1, u2 = W0[t], W1[t], W2[t]; q = u0 + u1 + u2; u0 /= q; u1 /= q; u2 /= q
                P = pa * u0 + pb * u1 + pc * u2; curv = 0.0
                if alta:
                    N = (na * u0 + nb * u1 + nc * u2).normalized(); h = th.ray_cast(P + N * p.rayo, -N, p.rayo + 0.025)
                    if h[0] is None: h = th.find_nearest(P)
                    loc = h[0]; d = cache.get(h[2])
                    if d is None:
                        f2 = AF[h[2]]
                        if p.cantos:   # normal de cada esquina: promedio de las caras vecinas que no están al otro lado de un canto vivo
                            ns = []
                            for v in f2.verts:
                                q2 = Vector((0, 0, 0))
                                for g3 in v.link_faces:
                                    if g3.normal.dot(f2.normal) > 0.8: q2 += g3.normal * g3.calc_area()
                                ns.append(q2.normalized() if q2.length > 1e-12 else f2.normal.copy())
                        else: ns = [v.normal for v in f2.verts]
                        d = cache[h[2]] = ([v.co for v in f2.verts], ns, [cv2[v.index] for v in f2.verts], None if p.cantos else [ao_fina(v) for v in f2.verts])
                    ww = poly_3d_calc(d[0], loc); nh = Vector((0, 0, 0))
                    for k2 in range(len(ww)): nh += d[1][k2] * ww[k2]; curv += d[2][k2] * ww[k2]
                    if nh.length < 1e-6: nh = h[1]
                else:
                    N = fn; loc = P; nh = fn.copy(); curv = (ca * u0 + cb * u1 + cc * u2) * 0.8   # piezas rígidas: el canto sale de la propia malla
                    if ED is not None:   # cantos vivos: bisel redondeado en el relieve, metal pelado a lo largo del canto (irregular) y mugre en los rincones
                        curv *= 0.25
                        if ed:
                            for uu, e3 in ((u0, ed[0]), (u1, ed[1]), (u2, ed[2])):
                                if e3 is None: continue
                                dd = uu * e3[0]
                                if e3[1] > 0:
                                    tb = 1 - dd / BISEL
                                    if tb > 0: nh = nh + (e3[2] - fn) * (0.5 * tb)
                                    tb = 1 - dd / (BISEL * (0.7 + 1.5 * max(0.0, nz(loc * 55.0 + Vector((2, 7, 1))) + 0.25)))
                                    if tb > curv: curv = tb
                                else:
                                    tb = 1 - dd / (BISEL * 1.8)
                                    if tb > 0 and curv < 0.3: curv = min(curv, -0.45 * tb)
                ao = aa * u0 + ab * u1 + ac * u2
                if alta and d[3]: ao = 0.3 * ao + 0.7 * sum(d[3][k2] * ww[k2] for k2 in range(len(ww)))
                base = hexc(colf(loc, nh)) if colf else base0; m = mat
                if len(base) == 4: m = base[3]; base = base[:3]   # una función de color puede devolver (r, g, b, "material")
                rug, met = MATS[m] if m is not mat else (rug0, met0)
                g1 = nz(loc * 37.0); g2 = nz(loc * 310.0)
                cav = max(0.0, -curv)
                k = (0.27 + 0.76 * ao ** 1.5) * (1 + desgaste * (2.2 * max(0.0, curv) - 4.2 * cav)) * (0.9 + 0.1 * (nh.z * 0.5 + 0.5)) * (0.9 + 0.1 * ss(0.0, 1.5, loc.z))
                if m != "piel" and m != "luz":   # color menos de juguete: algo apagado y con sombras frías
                    gr = base[0] * 0.3 + base[1] * 0.59 + base[2] * 0.11; t2 = 0.1 + 0.25 * min(1.0, cav * 2 + (1 - ao) * 0.6)
                    base = (base[0] + (gr * 0.9 - base[0]) * t2, base[1] + (gr * 0.95 - base[1]) * t2, base[2] + (gr * 1.06 - base[2]) * t2)
                if m == "tela":
                    k *= 1 + 0.07 * g1 + 0.045 * g2; nh = nh + nvec(loc * 270.0) * 0.055
                    if curv > 0.1: base = mezcla(base, (0.82, 0.82, 0.8), min(0.2, (curv - 0.1) * 0.5))   # tela gastada en los cantos
                elif m == "cuero":
                    w = ss(0.1, 0.5, curv) * (0.6 + 0.4 * g1) + max(0.0, nz(loc * 21.0 + Vector((5, 1, 2))) - 0.42) * 0.6
                    base = mezcla(base, mezcla(base, (0.85, 0.74, 0.6), 0.5), min(0.6, w)); k *= 1 + 0.09 * g1 + 0.04 * g2
                    rug = rug + 0.2 * w + 0.1 * g1; nh = nh + nvec(loc * 190.0) * 0.07
                elif m == "metal":
                    w = ss(0.08, 0.4, curv); r = nz(Vector((loc.x * 45, loc.y * 45, loc.z * 420)))
                    base = mezcla(base, (0.86, 0.87, 0.86), 0.5 * w); k *= 1 + 0.08 * r + 0.06 * g1; rug = rug + 0.25 * max(0.0, g1) - 0.12 * w
                    if ao < 0.75: base = mezcla(base, (0.24, 0.17, 0.12), min(0.4, (0.75 - ao) * 0.9 * (0.6 + 0.4 * g1)))   # óxido y mugre en los rincones
                elif m == "pavon":   # acero pavonado: oscuro, con el canto pelado hasta el metal y rayas finas a lo largo
                    w = ss(0.1, 0.6, curv) * (0.55 + 0.45 * g1); ry = max(0.0, nz(Vector((loc.x * 420, loc.y * 14, loc.z * 420))) - 0.5) * 1.6
                    base = mezcla(base, (0.78, 0.79, 0.8), min(0.9, 0.95 * w + 0.25 * ry)); k *= 1.3 * (1 + 0.07 * g1 + 0.1 * nz(loc * 9.0)); rug = rug - 0.14 * w + 0.12 * max(0.0, g1); met = min(1.0, met + 0.15 * w)
                    if ao < 0.7: base = mezcla(base, (0.2, 0.15, 0.11), min(0.3, (0.7 - ao) * 0.7))
                elif m == "madera":   # veta a lo largo (el eje Y de las armas) y barniz gastado en los cantos
                    v1 = nz(Vector((loc.x * 70, loc.y * 7, loc.z * 70))); v2 = nz(Vector((loc.x * 300, loc.y * 12, loc.z * 300)))
                    k *= 1 + 0.2 * v1 + 0.09 * v2; w = ss(0.1, 0.6, curv)
                    base = mezcla(base, (0.78, 0.62, 0.42), 0.4 * w); rug = rug + 0.2 * w - 0.1 * max(0.0, v1); nh = nh + nvec(Vector((loc.x * 300, loc.y * 12, loc.z * 300))) * 0.05
                elif m == "polimero":   # polímero mate de grano fino, con el canto blanqueado
                    w = ss(0.15, 0.6, curv); base = mezcla(base, (0.7, 0.7, 0.68), 0.25 * w); k *= 1 + 0.04 * g1; nh = nh + nvec(loc * 520.0) * 0.045; rug = rug + 0.1 * g2
                elif m == "pelo" or m == "pelaje":
                    r = nz(Vector((loc.x * 150, loc.y * 150, loc.z * 11))); k *= 1 + 0.24 * r + 0.08 * g1; nh = nh + nvec(Vector((loc.x * 150, loc.y * 150, loc.z * 11))) * 0.1
                elif m == "piel": k = (0.7 + 0.3 * k) * (1 + 0.012 * g1); rug = rug + 0.06 * g2
                elif m == "lente": k = 0.75 + 0.25 * k   # el lente no se ensucia ni se oscurece en los rincones: tiene que brillar   # la piel no lleva sombras tan duras como la ropa
                elif m == "pano": k = (0.45 + 0.55 * k) * (1 + 0.03 * g2); nh = nh + nvec(loc * 270.0) * 0.04   # paño liso (pañuelo): sin cantos gastados ni manchones
                elif m == "nailon": k *= 1 + 0.03 * g1; rug = rug + 0.12 * max(0.0, nz(loc * 30.0)); nh = nh + nvec(loc * 300.0) * 0.015
                elif m == "plastico" or m == "goma":
                    w = ss(0.15, 0.5, curv); base = mezcla(base, (0.8, 0.8, 0.78), 0.22 * w); k *= 1 + 0.05 * g1; rug = rug + 0.2 * max(0.0, nz(loc * 14.0)); nh = nh + nvec(loc * 240.0) * 0.02
                if m in MAT_FX: base, k, rug, met, nh = MAT_FX[m](loc, nh, base, k, rug, met, curv, ao)
                if mugre and m != "piel" and m != "luz" and m != "vidrio" and m != "ojo" and m != "lente" and m != "cristal":
                    gris = base[0] * 0.3 + base[1] * 0.59 + base[2] * 0.11
                    if max(base) - min(base) > 0.25: base = tuple(x + (gris - x) * 0.14 for x in base)
                    sv = Vector(SEM); lado = 1 + 0.75 * LADO * max(-1.0, min(1.0, loc.x / 0.08))   # una pierna y un faldón más embarrados que los otros
                    k *= 1 + 0.08 * nz(loc * 6.5 + sv)
                    bz = mugre * lado * ss(0.55, 0.02, loc.z) * (0.55 + 0.45 * nz(loc * 11.0 + sv)) + 0.3 * mugre * max(0.0, nz(loc * 4.3 + sv * 1.7) - 0.25)
                    if bz > 0: base = mezcla(base, (0.2, 0.17, 0.14), min(0.6, bz)); rug = min(1.0, rug + 0.3 * bz)
                if m == "luz": k = 1.0
                elif m == "reflejo":   # cinta retrorreflectante: plata con su trama de rombos y el canto cosido, no un bloque blanco
                    k = max(k, 0.86); u2 = (loc.x + loc.y + loc.z) / 0.0045; v2 = (loc.x + loc.y - loc.z) / 0.0045
                    if min(abs(u2 - round(u2)), abs(v2 - round(v2))) < 0.11: k *= 0.8
                    rug = 0.38
                j, i = jj[t] + iy0, ii[t] + ix0
                C[j, i, 0] = base[0] * k; C[j, i, 1] = base[1] * k; C[j, i, 2] = base[2] * k
                # el juego rearma la normal como x·S + y·T + z·N, y S, T, N no son perpendiculares entre sí (N va suavizada entre vértices):
                # hay que despejar x, y, z de ese sistema. Proyectar sobre cada eje (como antes) dejaba un quiebre de luz en cada arista de la malla liviana.
                # Marco de three.js r128 (perturbNormal2Arb): T y B son los gradientes de u y de v sobre la superficie, perpendiculares a N, y los dos
                # se dividen por el largo del MAYOR (no cada uno por el suyo). Con las UV estiradas (proyección plana sobre una curva) eso no es dP/du:
                # asumirlo dejaba cada triángulo de la malla liviana con una luz distinta (la tela se veía facetada).
                D3 = N.dot(E12); TN = T.cross(N); dt3 = S.dot(TN)
                if abs(D3) > 1e-12 * 1.0 and abs(dt3) > 0.05:
                    e2N, Ne1 = e2.cross(N), N.cross(e1)
                    gm = max(((e2N * du1 + Ne1 * du2) / D3).length, ((e2N * dv1 + Ne1 * dv2) / D3).length)
                    z = nh.dot(N); x = gm * (nh.dot(S0) - z * N.dot(S0)); y = gm * (nh.dot(T0) - z * N.dot(T0)); z = max(0.05, z)
                elif abs(dt3) > 0.25: x, y, z = nh.dot(TN) / dt3, nh.dot(N.cross(S)) / dt3, max(0.05, nh.dot(ST) / dt3)
                else: x, y, z = nh.dot(S), nh.dot(T), max(0.05, nh.dot(N))
                q = 0.5 / math.sqrt(x * x + y * y + z * z)
                NM[j, i, 0] = x * q + 0.5; NM[j, i, 1] = y * q + 0.5; NM[j, i, 2] = z * q + 0.5
                OR[j, i, 0] = BRILLO.get(m, 0.0); OR[j, i, 1] = rug; OR[j, i, 2] = met if met >= 0.6 else CLASE.get(m, met); OK[j, i] = True
        if alta: alta.free(); p.alta = None
    # los bordes de cada isla se extienden hacia afuera (sin esto, el filtrado de la textura deja rayas en las costuras)
    for _ in range(8):
        falta = ~OK
        if not falta.any(): break
        acc = [np.zeros_like(a) for a in (C, NM, OR)]; cnt = np.zeros((R, R), np.float32)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            mk = np.roll(np.roll(OK, dy, 0), dx, 1); cnt += mk
            for a, s2 in zip(acc, (C, NM, OR)): a += np.roll(np.roll(s2, dy, 0), dx, 1) * mk[..., None]
        nuevo = falta & (cnt > 0)
        for a, s2 in zip(acc, (C, NM, OR)): s2[nuevo] = a[nuevo] / cnt[nuevo][..., None]
        OK = OK | nuevo
    NM[~OK] = (0.5, 0.5, 1.0); OR[~OK] = (0, 1, 0)
    rutas = []
    for nombre, a in (("color", C), ("relieve", NM), ("material", OR)):
        img = bpy.data.images.new("h_" + nombre, R, R, alpha=False); img.colorspace_settings.name = "Non-Color" if nombre != "color" else "sRGB"
        rgba = np.ones((R, R, 4), np.float32); rgba[..., :3] = np.clip(a, 0, 1)
        img.pixels.foreach_set(rgba.ravel()); ruta = salida[:-4] + "_" + nombre + (".webp" if nombre == "color" else ".jpg")   # el color va en WebP: la mitad de peso que JPEG sin diferencia a la vista
        lado = min(R, (LADOS or {"color": int(os.environ.get("CV_COLOR", "2048")), "relieve": int(os.environ.get("CV_RELIEVE", "2048")), "material": 1024})[nombre])   # el color es lo que más luce de cerca; relieve y material aguantan menos píxeles
        if lado < R: img.scale(lado, lado)
        img.file_format = "WEBP" if nombre == "color" else "JPEG"; img.save(filepath=ruta, quality=CALIDAD if nombre == "color" else 84 if nombre == "relieve" else 78); rutas.append(ruta)
    print("   textura %d px · %d%% ocupado" % (R, 100 * OK.mean()))
    return rutas


# postura de descanso para la foto de control (giros en radianes sobre X, Y, Z de Blender y, opcional, un traslado): peso en la pierna izquierda,
# cadera y hombros contrarios, codos algo doblados y cabeza girada. En el juego la postura la pone js/juego/personajes-anim.js.
POSE = {"hips": (0, 0.075, 0.06, -0.03, 0, -0.006), "spine": (0, -0.05, 0), "chest": (0.02, -0.075, 0.12), "neck": (0, 0.02, 0.07), "head": (0.03, 0.03, 0.22),
        "thL": (0, -0.125, 0), "anL": (0, 0.05, 0), "thR": (0.24, -0.02, -0.16), "knR": (-0.42, 0, 0), "anR": (0.18, 0, 0),
        "shR": (0.1, -0.1, 0), "elR": (0.36, 0, 0), "wrR": (0.1, 0, 0), "shL": (-0.08, 0.16, 0), "elL": (0.5, 0, 0), "wrL": (0.08, 0, 0)}


def _posa(P, N, JNT, WGT, pose):
    """mueve la malla con sus pesos (mezcla lineal de huesos), igual que el juego"""
    import numpy as np
    M = {}
    def mundo(h):
        if h in M: return M[h]
        pa, pos = HUESOS[h]; r = pose.get(h); R = Euler(r[:3]).to_matrix().to_4x4() if r else Matrix.Identity(4)
        if r and len(r) > 3: R = Matrix.Translation(r[3:6]) @ R
        loc = Matrix.Translation(Vector(pos) - Vector(HUESOS[pa][1] if pa else (0, 0, 0))) @ R
        M[h] = (mundo(pa) @ loc) if pa else loc
        return M[h]
    S = np.array([np.array(mundo(h) @ Matrix.Translation(-Vector(HUESOS[h][1]))) for h in ORDEN])
    P4 = np.c_[np.array(P), np.ones(len(P))]; Nn = np.array(N, float); J = np.array(JNT); W = np.array(WGT) / 255.0
    out = np.zeros((len(P), 3)); outn = np.zeros((len(P), 3))
    for k in range(4):
        Sk = S[J[:, k]]
        out += W[:, k, None] * np.einsum("nij,nj->ni", Sk, P4)[:, :3]; outn += W[:, k, None] * np.einsum("nij,nj->ni", Sk[:, :3, :3], Nn)
    outn /= np.maximum(1e-9, np.linalg.norm(outn, axis=1))[:, None]
    return [tuple(p) for p in out], [tuple(n) for n in outn]


def foto(datos, png, res=(2000, 1400), retrato=None):
    """render de control en Blender: el personaje de frente y de espalda, con sus colores por vértice"""
    POS, NOR, COL, IDX = datos[:4]; UV, imgs = (datos[4], datos[5]) if len(datos) > 4 else (None, None)
    lin = lambda c: tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)
    me = bpy.data.meshes.new("foto")
    PB = [(p[0], -p[2], p[1]) for p in POS]; NB = [(n[0], -n[2], n[1]) for n in NOR]
    if len(datos) > 6 and "thL" in HUESOS and not os.environ.get("CV_SIN_POSE"): PB, NB = _posa(PB, NB, datos[6], datos[7], POSE)   # la foto de control sale en postura de descanso, no en la de armado
    me.from_pydata(PB, [], [tuple(IDX[i:i + 3]) for i in range(0, len(IDX), 3)])
    ca = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    for i, c in enumerate(COL): ca.data[i].color = (*lin(c), 1)
    for pl in me.polygons: pl.use_smooth = True
    mat = bpy.data.materials.new("m"); mat.use_nodes = True; nt = mat.node_tree
    b = nt.nodes["Principled BSDF"]
    if imgs:   # con la textura horneada: color, relieve y material, como en el juego
        uvl = me.uv_layers.new(name="uv")
        for lp in me.loops: uvl.data[lp.index].uv = (UV[lp.vertex_index][0], 1 - UV[lp.vertex_index][1])
        tx = []
        for k, ruta in enumerate(imgs):
            t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(ruta)
            if k: t.image.colorspace_settings.name = "Non-Color"
            tx.append(t)
        nt.links.new(tx[0].outputs["Color"], b.inputs["Base Color"])
        # (el relieve está horneado para el marco tangente de three.js, distinto al de Blender: aquí no se usa)
        me.normals_split_custom_set_from_vertices(NB)
        sp = nt.nodes.new("ShaderNodeSeparateColor"); nt.links.new(tx[2].outputs["Color"], sp.inputs["Color"])
        nt.links.new(sp.outputs["Green"], b.inputs["Roughness"]); nt.links.new(sp.outputs["Blue"], b.inputs["Metallic"])
    else:
        a = nt.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Col"
        nt.links.new(a.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.85
    me.materials.append(mat); sc = bpy.context.scene
    for k, (x, rz) in enumerate(((-0.55, 0.5), (0.55, math.pi + 0.5))):
        o = bpy.data.objects.new("foto%d" % k, me); o.location = (x, 0, 0); o.rotation_euler = (0, 0, rz + math.pi); sc.collection.objects.link(o)
    pm = bpy.data.meshes.new("piso"); pm.from_pydata([(-6, -6, 0), (6, -6, 0), (6, 6, 0), (-6, 6, 0)], [], [(0, 1, 2, 3)])
    po = bpy.data.objects.new("piso", pm); sc.collection.objects.link(po)
    pmat = bpy.data.materials.new("p"); pmat.diffuse_color = (0.18, 0.19, 0.2, 1); pm.materials.append(pmat)
    for nombre, e, rot, col in (("k", 3.2, (0.9, 0, 0.6), (1, 0.95, 0.88)), ("f", 1.2, (1.1, 0, -2.2), (0.75, 0.85, 1))):
        L = bpy.data.lights.new(nombre, "SUN"); L.energy = e; L.color = col; lo = bpy.data.objects.new(nombre, L); lo.rotation_euler = rot; sc.collection.objects.link(lo)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.2, 0.22, 0.25, 1)
    cam = bpy.data.cameras.new("c"); cam.lens = 70; co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co)
    co.location = (0, 5.5, 0.93); co.rotation_euler = (math.radians(90), 0, math.pi); sc.camera = co
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.filepath = png
    for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT", "BLENDER_WORKBENCH"):
        try: sc.render.engine = eng; break
        except Exception: pass
    sc.view_settings.view_transform = "Standard"
    if png:
        bpy.ops.render.render(write_still=True)
        ojo, mira = Vector((0.55 - 0.3, 2.3, 1.42)), Vector((0.55, 0.0, 1.2)); loc0, rot0, lens0 = co.location.copy(), co.rotation_euler.copy(), cam.lens   # de cerca: cara, hombros y pecho
        co.location = ojo; co.rotation_euler = (mira - ojo).to_track_quat("-Z", "Y").to_euler(); cam.lens = 85
        sc.render.resolution_x, sc.render.resolution_y = 1100, 1100; sc.render.filepath = png[:-4] + "-cara.png"; bpy.ops.render.render(write_still=True)
        co.location, co.rotation_euler, cam.lens = loc0, rot0, lens0
    if retrato:   # retrato del HUD: cabeza y hombros del mismo modelo, sobre fondo oscuro
        po.hide_render = True; bpy.data.objects["foto0"].hide_render = True; sc.view_settings.exposure = 0.7
        w.node_tree.nodes["Background"].inputs[0].default_value = (0.012, 0.022, 0.04, 1)
        Lr = bpy.data.lights.new("r", "SUN"); Lr.energy = 1.5; Lr.color = (1, 0.97, 0.93); lr = bpy.data.objects.new("r", Lr); sc.collection.objects.link(lr)
        lr.rotation_euler = Vector((0.15, -1, 0.3)).to_track_quat("-Z", "Y").to_euler()   # relleno desde abajo y al frente: la cara no se pierde bajo el sombrero o la capucha
        ojo, mira = Vector((0.55 - 0.3, 1.45, 1.5)), Vector((0.55, 0.0, 1.44))
        co.location = ojo; co.rotation_euler = (mira - ojo).to_track_quat("-Z", "Y").to_euler(); cam.lens = 85
        sc.render.resolution_x, sc.render.resolution_y = (int(os.environ.get("CV_RETRATO", "256")),) * 2; sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 90
        sc.render.filepath = retrato; bpy.ops.render.render(write_still=True)


def icono(datos, png, res=(256, 128), desde=(1.0, -0.3, 0.35), margen=1.1):
    """ícono para la mochila: el objeto solo, sobre fondo transparente, con cámara sin perspectiva que lo encuadra justo.
    'desde' es hacia dónde queda la cámara vista desde el objeto (por defecto de lado: el cañón apunta a la derecha)."""
    POS, NOR, COL, IDX = datos
    lin = lambda c: tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)
    me = bpy.data.meshes.new("icono"); P = [Vector((p[0], -p[2], p[1])) for p in POS]
    me.from_pydata(P, [], [tuple(IDX[i:i + 3]) for i in range(0, len(IDX), 3)])
    ca = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    for i, c in enumerate(COL): ca.data[i].color = (*lin(c), 1)
    me.normals_split_custom_set_from_vertices([(n[0], -n[2], n[1]) for n in NOR])
    mat = bpy.data.materials.new("m"); mat.use_nodes = True; nt = mat.node_tree
    b = nt.nodes["Principled BSDF"]; a = nt.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Col"
    nt.links.new(a.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.6
    me.materials.append(mat); sc = bpy.context.scene
    sc.collection.objects.link(bpy.data.objects.new("icono", me))
    d = Vector(desde).normalized(); q = (-d).to_track_quat("-Z", "Y"); der, arr = q @ Vector((1, 0, 0)), q @ Vector((0, 1, 0))
    xs = [p.dot(der) for p in P]; ys = [p.dot(arr) for p in P]; zs = [p.dot(d) for p in P]
    c = der * ((min(xs) + max(xs)) / 2) + arr * ((min(ys) + max(ys)) / 2) + d * ((min(zs) + max(zs)) / 2)
    cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = max(max(xs) - min(xs), (max(ys) - min(ys)) * res[0] / res[1]) * margen
    co = bpy.data.objects.new("c", cam); co.location = c + d * 5; co.rotation_euler = q.to_euler(); sc.collection.objects.link(co); sc.camera = co
    for nombre, e, dl, col in (("k", 3.4, d + arr * 0.9 + der * -0.6, (1, 0.96, 0.9)), ("f", 1.3, d - arr * 0.3 + der * 1.2, (0.8, 0.88, 1)), ("r", 1.6, -d + arr * 0.8, (0.9, 0.95, 1))):
        Lz = bpy.data.lights.new(nombre, "SUN"); Lz.energy = e; Lz.color = col; lo = bpy.data.objects.new(nombre, Lz)
        lo.rotation_euler = (-Vector(dl)).to_track_quat("-Z", "Y").to_euler(); sc.collection.objects.link(lo)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.25, 0.27, 0.3, 1)
    sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"; sc.render.filepath = png
    for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT", "BLENDER_WORKBENCH"):
        try: sc.render.engine = eng; break
        except Exception: pass
    sc.view_settings.view_transform = "Standard"
    bpy.ops.render.render(write_still=True)
