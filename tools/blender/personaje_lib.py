# Cyber-Vet · tools/blender/personaje_lib.py — taller de personajes orgánicos hechos por script en Blender (sin abrir la interfaz).
# Lo usa personajes.py. Idea: cada prenda se arma con formas simples, se FUNDE (remallado por vóxel + suavizado), se le
# marcan pliegues, se reduce a pocos triángulos y se pinta por vértice con oclusión y desgaste calculados aquí.
# El resultado es UNA malla con pesos para el esqueleto del juego (los mismos huesos de crearCuerpo, js/juego/personajes.js),
# escrita como .glb válido (malla + esqueleto). Las animaciones siguen siendo las del juego: mueven estos huesos.
# Coordenadas de trabajo (Blender): X = derecha del personaje, Y = frente, Z = arriba, metros. En el .glb: (X, Z, -Y).
import bpy, bmesh, math, struct, json
from mathutils import Vector, Matrix, noise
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
class F:
    """acumula formas simples en un bmesh"""
    def __init__(s, seg=16):
        s.bm = bmesh.new(); s.seg = seg

    def esf(s, c, r, rot=None):
        r = (r, r, r) if isinstance(r, (int, float)) else r
        M = Matrix.Translation(c) @ (rot.to_matrix().to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((r[0], r[1], r[2], 1))
        bmesh.ops.create_uvsphere(s.bm, u_segments=s.seg, v_segments=max(6, s.seg * 2 // 3), radius=1, matrix=M); return s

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

    def falda(s, z0, z1, r0, r1, a0, a1, grosor=0.02, ondas=(7, 0.0, 0.03), cy=0.0, n=72, m=10, fase=0.0, perfil=1.0):
        """paño que cuelga: de z1 (arriba, radios r1=(rx,ry)) a z0 (ruedo, r0), entre los ángulos a0..a1 (0 = frente, + hacia la derecha).
        ondas=(cuántas, amplitud arriba, amplitud en el ruedo): caída de la tela."""
        t = bmesh.new(); G = []
        for cara in (0, 1):
            g = []
            for i in range(n + 1):
                a = a0 + (a1 - a0) * i / n; fila = []
                for j in range(m + 1):
                    u = j / m; z = z1 + (z0 - z1) * u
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
        n = noise.noise(q) + fino * noise.noise(q * 2.3 + Vector((7.1, 3.3, 1.7)))
        r = 1 - abs(noise.noise(q * 0.9 + Vector((3.1, 9.2, 5.5)))) * 2.2   # crestas marcadas
        d = amp * (0.75 * n + 0.45 * max(-0.6, r))
        return d * (mascara(p) if mascara else 1.0)
    return f


PARTES = []


class Parte:
    def __init__(s, nombre, bm, color, regla, liso):
        s.nombre, s.bm, s.color, s.regla, s.liso = nombre, bm, color, regla, liso


def blando(nombre, f, color, regla, tris=1500, voxel=0.006, suav=6, pliegue=None, post=None):
    """prenda o cuerpo: funde las formas, suaviza, marca pliegues y reduce a 'tris' triángulos"""
    bm = _evalua(f.bm if isinstance(f, F) else f, [("REMESH", dict(mode="VOXEL", voxel_size=voxel, adaptivity=0.0, use_smooth_shade=True)),
                                                    ("SMOOTH", dict(factor=0.6, iterations=suav))])
    if pliegue or post:
        bm.normal_update()
        for v in bm.verts:
            if pliegue: v.co += v.normal * pliegue(v.co)
            if post: v.co = Vector(post(v.co))
    n = sum(len(fc.verts) - 2 for fc in bm.faces)
    if n > tris: bm = _evalua(bm, [("DECIMATE", dict(decimate_type="COLLAPSE", ratio=tris / n))])
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.normal_update()
    p = Parte(nombre, bm, color, regla, True); PARTES.append(p); return p


def duro(nombre, f, color, regla, liso=False):
    """pieza rígida (casco, tanque, hebilla): se usa tal cual, con cantos marcados"""
    bm = f.bm if isinstance(f, F) else f
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update()
    p = Parte(nombre, bm, color, regla, liso); PARTES.append(p); return p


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
    w = cadena(-p.z, ["sh" + n, ("el" + n, -0.95625, 0.055), ("wr" + n, -0.70875, 0.03)])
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
    """abrigo largo: arriba como el torso; el faldón cuelga del hueso 'coat' y lo empujan los muslos"""
    w = cadena(p.z, TORSO); t = ss(0.86, 0.66, p.z)
    if t > 0:
        hip = w.get("hips", 0) + w.get("spine", 0) * t; w["spine"] = w.get("spine", 0) * (1 - t)
        k = 0.5 * ss(0.84, 0.56, p.z); l = ss(0.07, -0.07, p.x)
        w["hips"] = hip * (1 - t); w["coat"] = hip * t * (1 - k); w["thL"] = hip * t * k * l; w["thR"] = hip * t * k * (1 - l)
    return {h: v for h, v in w.items() if v > 1e-4}


# ---------------------------------------------------------------- pintura y salida
def _dirs(n=20):
    out = []
    for i in range(n):
        z = (i + 0.5) / n; a = i * 2.39996; r = math.sqrt(1 - z * z); out.append((math.cos(a) * r, math.sin(a) * r, z))
    return out


def terminar(salida, extras=None, piel=True, alcance=0.22, desgaste=0.14, mugre=0.0):
    """oclusión + desgaste + pesos, y escribe el .glb (piel=False: objeto rígido sin esqueleto, como un arma)."""
    tree = arbol(); DIRS = _dirs()
    POS, NOR, COL, JNT, WGT, IDX = [], [], [], [], [], []
    cos_lim = math.cos(math.radians(42))
    for p in PARTES:
        bm = p.bm; bm.verts.ensure_lookup_table(); bm.faces.ensure_lookup_table(); bm.normal_update()
        ncol = []; npes = []
        for v in bm.verts:
            n = v.normal if v.normal.length > 0.5 else Vector((0, 0, 1))
            tg = n.orthogonal().normalized(); bt = n.cross(tg); libres = 0.0
            for d in DIRS:
                w = tg * d[0] + bt * d[1] + n * d[2]
                h = tree.ray_cast(v.co + n * min(0.004, alcance * 0.05), w, alcance)
                libres += 1.0 if h[0] is None else min(1.0, h[3] / alcance) * 0.5
            ao = libres / len(DIRS)
            # curvatura: cantos salientes más claros (desgaste), hendiduras más oscuras
            curv = 0.0
            if v.link_edges:
                m = Vector((0, 0, 0))
                for e in v.link_edges: m += e.other_vert(v).co
                m /= len(v.link_edges); L = sum(e.calc_length() for e in v.link_edges) / len(v.link_edges)
                curv = max(-1.0, min(1.0, (v.co - m).dot(n) / max(L, 1e-5) * 2.2))
            base = hexc(p.color(v.co, n) if callable(p.color) else p.color)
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
        mapa = {}
        for fc in bm.faces:
            for v in fc.verts:
                if p.liso: n = v.normal
                else:
                    n = Vector((0, 0, 0))
                    for g in v.link_faces:
                        if g.normal.dot(fc.normal) > cos_lim: n += g.normal * g.calc_area()
                    n = n.normalized() if n.length > 1e-9 else fc.normal
                key = (v.index, round(n.x, 2), round(n.y, 2), round(n.z, 2)) if not p.liso else v.index
                i = mapa.get(key)
                if i is None:
                    i = mapa[key] = len(POS); POS.append((v.co.x, v.co.z, -v.co.y)); NOR.append((n.x, n.z, -n.y))
                    COL.append(ncol[v.index]); JNT.append(npes[v.index][:4]); WGT.append(npes[v.index][4:])
                IDX.append(i)
    nv, nt = len(POS), len(IDX) // 3
    # ---- .glb
    def pad(b, c=b"\0"): return b + c * ((4 - len(b) % 4) % 4)
    bufs = [pad(b"".join(struct.pack("<3f", *p) for p in POS)), pad(b"".join(struct.pack("<3f", *n) for n in NOR)),
            pad(b"".join(struct.pack("<4B", int(c[0] * 255 + 0.5), int(c[1] * 255 + 0.5), int(c[2] * 255 + 0.5), 255) for c in COL)),
            pad(b"".join(struct.pack("<4B", *j) for j in JNT)), pad(b"".join(struct.pack("<4B", *w) for w in WGT)),
            pad(struct.pack("<%d%s" % (len(IDX), "H" if nv < 65536 else "I"), *IDX))]
    ibm = b""
    for h in ORDEN:
        x, y, z = HUESOS[h][1]; ibm += struct.pack("<16f", 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, -z, y, 1)
    bufs.append(ibm)
    vistas, off = [], 0
    for i, b in enumerate(bufs):
        v = {"buffer": 0, "byteOffset": off, "byteLength": len(b)}
        if i < 5: v["target"] = 34962
        elif i == 5: v["target"] = 34963
        vistas.append(v); off += len(b)
    xs = [p[0] for p in POS]; ys = [p[1] for p in POS]; zs = [p[2] for p in POS]
    acc = [{"bufferView": 0, "componentType": 5126, "count": nv, "type": "VEC3", "min": [min(xs), min(ys), min(zs)], "max": [max(xs), max(ys), max(zs)]},
           {"bufferView": 1, "componentType": 5126, "count": nv, "type": "VEC3"},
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
        bin2 = bufs[:3] + [bufs[5]]; vistas, off = [], 0
        for i, b in enumerate(bin2):
            vistas.append({"buffer": 0, "byteOffset": off, "byteLength": len(b), "target": 34963 if i == 3 else 34962}); off += len(b)
        acc = acc[:3] + [dict(acc[5], bufferView=3)]; bufs = bin2
        gltf = {"asset": {"version": "2.0", "generator": "cyber-vet tools/blender"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"name": "objeto", "mesh": 0}],
                "meshes": [{"name": "objeto", "extras": extras or {}, "primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "COLOR_0": 2}, "indices": 3}]}],
                "accessors": acc, "bufferViews": vistas, "buffers": [{"byteLength": off}]}
    else: gltf = {"asset": {"version": "2.0", "generator": "cyber-vet tools/blender/personaje_lib.py"}, "scene": 0,
            "scenes": [{"nodes": [0, 1 + ORDEN.index(RAIZ())]}], "nodes": nodos,
            "meshes": [{"name": "personaje", "extras": dict({"ax": AX}, **(extras or {})),
                        "primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "COLOR_0": 2, "JOINTS_0": 3, "WEIGHTS_0": 4}, "indices": 5}]}],
            "skins": [{"joints": [1 + i for i in range(len(ORDEN))], "inverseBindMatrices": 6, "skeleton": 1 + ORDEN.index(RAIZ())}],
            "accessors": acc, "bufferViews": vistas, "buffers": [{"byteLength": off}]}
    js = pad(json.dumps(gltf, separators=(",", ":")).encode(), b" "); bin_ = b"".join(bufs)
    with open(salida, "wb") as fh:
        fh.write(struct.pack("<4sII", b"glTF", 2, 12 + 8 + len(js) + 8 + len(bin_)))
        fh.write(struct.pack("<I4s", len(js), b"JSON")); fh.write(js); fh.write(struct.pack("<I4s", len(bin_), b"BIN\0")); fh.write(bin_)
    resumen = ", ".join("%s %d" % (p.nombre, len(p.bm.faces)) for p in PARTES)
    print("== %s · %d vértices · %d triángulos · %s" % (salida, nv, nt, resumen))
    return POS, NOR, COL, IDX


def foto(datos, png, res=(1400, 1000), retrato=None):
    """render de control en Blender: el personaje de frente y de espalda, con sus colores por vértice"""
    POS, NOR, COL, IDX = datos
    lin = lambda c: tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)
    me = bpy.data.meshes.new("foto")
    me.from_pydata([(p[0], -p[2], p[1]) for p in POS], [], [tuple(IDX[i:i + 3]) for i in range(0, len(IDX), 3)])
    ca = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    for i, c in enumerate(COL): ca.data[i].color = (*lin(c), 1)
    for pl in me.polygons: pl.use_smooth = True
    mat = bpy.data.materials.new("m"); mat.use_nodes = True; nt = mat.node_tree
    b = nt.nodes["Principled BSDF"]; a = nt.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Col"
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
    if png: bpy.ops.render.render(write_still=True)
    if retrato:   # retrato del HUD: cabeza y hombros del mismo modelo, sobre fondo oscuro
        po.hide_render = True; bpy.data.objects["foto0"].hide_render = True; sc.view_settings.exposure = 0.7
        w.node_tree.nodes["Background"].inputs[0].default_value = (0.012, 0.022, 0.04, 1)
        Lr = bpy.data.lights.new("r", "SUN"); Lr.energy = 1.5; Lr.color = (1, 0.97, 0.93); lr = bpy.data.objects.new("r", Lr); sc.collection.objects.link(lr)
        lr.rotation_euler = Vector((0.15, -1, 0.3)).to_track_quat("-Z", "Y").to_euler()   # relleno desde abajo y al frente: la cara no se pierde bajo el sombrero o la capucha
        ojo, mira = Vector((0.55 - 0.3, 1.45, 1.5)), Vector((0.55, 0.0, 1.44))
        co.location = ojo; co.rotation_euler = (mira - ojo).to_track_quat("-Z", "Y").to_euler(); cam.lens = 85
        sc.render.resolution_x, sc.render.resolution_y = 256, 256; sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 90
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
