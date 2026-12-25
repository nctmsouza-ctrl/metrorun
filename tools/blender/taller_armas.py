# Metrorunners · tools/blender/taller_armas.py — taller de las armas nuevas: piezas mecanizadas de verdad (cortes, biseles, tornos) y acabado horneado con Cycles.
# Lo usan los módulos de tools/blender/armas_nuevas/. Medidas en metros, como en el juego: empuñadura en el origen, cañón hacia +Y, arriba +Z, derecha +X.
# El .glb lo escribe personaje_lib.terminar(), igual que siempre; aquí se cambia el horneado: el color, el relieve y el material salen de materiales de nodos.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix
import personaje_lib as L

PI = math.pi
LADO = int(os.environ.get("CV_LADO", "2048"))          # lado del color; relieve y material, la mitad: en primera persona la culata queda a un palmo de la cámara
GRABADO = {}         # imagen con las marcas del cajón: {"ruta", "y": (y0, y1), "z": (z0, z1), "x": signo del costado}


# ---------------------------------------------------------------- formas
def _aplica(bm, mods, otros=()):
    """pasa un bmesh por modificadores de Blender"""
    me = bpy.data.meshes.new("t"); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new("t", me); bpy.context.scene.collection.objects.link(ob)
    for tipo, par in mods:
        m = ob.modifiers.new("m", tipo)
        for k, v in par.items(): setattr(m, k, v)
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); r = bmesh.new(); r.from_mesh(ev.to_mesh())
    for o in (ob, *otros): q = o.data; bpy.data.objects.remove(o, do_unlink=True); bpy.data.meshes.remove(q)
    return r


def _objeto(bm):
    me = bpy.data.meshes.new("c"); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new("c", me); bpy.context.scene.collection.objects.link(ob); return ob


def boole(bm, otro, op="DIFFERENCE"):
    """corta (DIFFERENCE), une (UNION) o cruza (INTERSECT) dos sólidos cerrados"""
    for b in (bm, otro): bmesh.ops.recalc_face_normals(b, faces=b.faces)
    o = _objeto(otro); return _aplica(bm, [("BOOLEAN", dict(object=o, operation=op, solver="EXACT"))], (o,))


def bisela(bm, r=0.0008, seg=2, ang=32):
    """canto matado en toda arista más cerrada que 'ang' grados"""
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(1), verts=bm.verts, edges=bm.edges)
    return _aplica(bm, [("BEVEL", dict(width=r, segments=seg, limit_method="ANGLE", angle_limit=math.radians(ang), use_clamp_overlap=True, miter_outer="MITER_ARC"))])


def prisma(pts, a, b, eje="x"):
    """polígono estirado entre a y b. eje x: puntos (y, z) · eje y: puntos (x, z) · eje z: puntos (x, y)"""
    P = {"x": lambda u, v, w: (w, u, v), "y": lambda u, v, w: (u, w, v), "z": lambda u, v, w: (u, v, w)}[eje]
    bm = bmesh.new(); A = [bm.verts.new(P(u, v, a)) for u, v in pts]; B = [bm.verts.new(P(u, v, b)) for u, v in pts]; n = len(pts)
    bm.faces.new(A); bm.faces.new(B[::-1])
    for i in range(n): bm.faces.new((A[i], B[i], B[(i + 1) % n], A[(i + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm


def caja(c, t, rot=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(c) @ (rot.to_matrix().to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((*t, 1))); return bm


def cil(a, b, r, n=24, r2=None):
    bm = bmesh.new(); a, b = Vector(a), Vector(b); d = b - a
    bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=d.length, matrix=Matrix.Translation((a + b) / 2) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4()); return bm


def torno(perfil, x=0.0, z=0.0, n=32, eje="y"):
    """pieza torneada alrededor de un eje: perfil = [(posición, radio)...]; radio 0 en las puntas la cierra"""
    bm = bmesh.new(); F = []
    for (y, r) in perfil:
        k = [(0.0, 0.0)] if r < 1e-7 else [(r * math.cos(i * 2 * PI / n), r * math.sin(i * 2 * PI / n)) for i in range(n)]
        F.append([bm.verts.new((x + u, y, z + v) if eje == "y" else (y, x + u, z + v) if eje == "x" else (x + u, z + v, y)) for u, v in k])
    for A, B in zip(F, F[1:]):
        for i in range(n):
            j = (i + 1) % n
            if len(A) == 1 and len(B) == 1: continue
            bm.faces.new([A[0], B[i], B[j]] if len(A) == 1 else [A[i], B[0], A[j]] if len(B) == 1 else [A[i], B[i], B[j], A[j]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm


def toro(c, R, r, eje="y", n=24, m=8, esc=1.0):
    bm = bmesh.new(); V = []
    for i in range(n):
        a = i * 2 * PI / n
        for j in range(m):
            b = j * 2 * PI / m; q = R + r * math.cos(b); u, v, w = q * math.cos(a), q * math.sin(a) * esc, r * math.sin(b)
            V.append(bm.verts.new(Vector(c) + Vector((u, w, v) if eje == "y" else (w, u, v) if eje == "x" else (u, v, w))))
    for i in range(n):
        for j in range(m): bm.faces.new((V[i * m + j], V[((i + 1) % n) * m + j], V[((i + 1) % n) * m + (j + 1) % m], V[i * m + (j + 1) % m]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm


def redondo(w, h, r, cx=0.0, cz=0.0, n=5):
    """rectángulo de esquinas redondas; r = radio o (arriba, abajo)"""
    ra, rb = r if isinstance(r, tuple) else (r, r); P = []
    for (sx, sz, a0, q) in ((1, 1, 0, ra), (-1, 1, 90, ra), (-1, -1, 180, rb), (1, -1, 270, rb)):
        for k in range(n + 1):
            a = math.radians(a0 + 90 * k / n); P.append((cx + sx * (w / 2 - q) + q * math.cos(a), cz + sz * (h / 2 - q) + q * math.sin(a)))
    return P


def curva(pts, paso=0.007, cerrada=True):
    """curva suave por los puntos (Catmull-Rom centrípeta), remuestreada a paso parejo. Un punto con tercer valor 1 es esquina viva"""
    n = len(pts); out = []
    def cr(p0, p1, p2, p3, t):
        a = 0.5; T = [0.0]
        for u, v in ((p0, p1), (p1, p2), (p2, p3)): T.append(T[-1] + max(1e-6, math.dist(u, v)) ** a)
        t = T[1] + (T[2] - T[1]) * t; m = lambda A, B, ta, tb: tuple(((tb - t) * x + (t - ta) * y) / (tb - ta) for x, y in zip(A, B))
        A1, A2, A3 = m(p0, p1, T[0], T[1]), m(p1, p2, T[1], T[2]), m(p2, p3, T[2], T[3]); B1, B2 = m(A1, A2, T[0], T[2]), m(A2, A3, T[1], T[3]); return m(B1, B2, T[1], T[2])
    for i in range(n if cerrada else n - 1):
        p1, p2 = pts[i], pts[(i + 1) % n]; p0, p3 = pts[(i - 1) % n], pts[(i + 2) % n]; v = lambda p: len(p) > 2 and p[2]
        a, b = p1[:2], p2[:2]; p0 = (2 * a[0] - b[0], 2 * a[1] - b[1]) if v(p1) or (not cerrada and i == 0) else p0[:2]; p3 = (2 * b[0] - a[0], 2 * b[1] - a[1]) if v(p2) or (not cerrada and i == n - 2) else p3[:2]
        k = max(1, round(math.dist(a, b) / paso)); out += [cr(p0, a, b, p3, j / k) for j in range(k)]
    return out if cerrada else out + [pts[-1][:2]]


def tallado(borde, ancho, hondo, anillos=5, infla=0.0):
    """pieza de costado parejo y canto ovalado, como una culata: borde = contorno (y, z) ya remuestreado; ancho(y) = grosor total (lineal, para que el costado quede plano);
    hondo = cuánto entra el redondeo desde el borde hacia el centro"""
    n = len(borde); ar = sum(borde[i][0] * borde[(i + 1) % n][1] - borde[(i + 1) % n][0] * borde[i][1] for i in range(n)); P = borde if ar > 0 else borde[::-1]; N = []
    for i in range(n):
        (a, b), (c, d) = P[i - 1], P[(i + 1) % n]; l = math.hypot(c - a, d - b) or 1; N.append(((d - b) / l, -(c - a) / l))   # hacia afuera
    bm = bmesh.new(); F = {}
    for s in (1, -1):
        for k in range(anillos + 1):
            if k == 0 and s < 0: F[(s, 0)] = F[(1, 0)]; continue
            a = k / anillos * PI / 2; d = hondo * (1 - math.cos(a)) - infla; q = math.sin(a) ** 0.85
            F[(s, k)] = [bm.verts.new((s * (ancho(p[0]) / 2 + infla) * q, p[0] - m[0] * d, p[1] - m[1] * d)) for p, m in zip(P, N)]
        for k in range(anillos):
            A, B = F[(s, k)], F[(s, k + 1)]
            for i in range(n): bm.faces.new((A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]))
        bm.faces.new(F[(s, anillos)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm


def tajo(bm, punto, normal, tapa=True, solo=None):
    """corta con un plano y bota lo que queda del lado de la normal. solo = f(vértice): el corte vale nada más que en esa zona de la pieza"""
    V = [v for v in bm.verts if not solo or solo(v.co)]; S = set(V)
    r = bmesh.ops.bisect_plane(bm, geom=V + [x for x in (*bm.edges, *bm.faces) if all(v in S for v in x.verts)], plane_co=punto, plane_no=normal, clear_outer=True, dist=1e-6)
    if tapa:
        es = [e for e in r["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]; bmesh.ops.holes_fill(bm, edges=es, sides=0)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm


def junta(*bms):
    r = bmesh.new()
    for b in bms: me = bpy.data.meshes.new("t"); b.to_mesh(me); b.free(); r.from_mesh(me); bpy.data.meshes.remove(me)
    return r


# ---------------------------------------------------------------- piezas
class Arma:
    def __init__(s): s.mueve = {}; s.gasto = {}
    def pon(s, nombre, bm, mat, prio=1.0, mueve=None):
        """agrega una pieza. mat = nombre en MATERIALES · prio = cuánta textura recibe · mueve = pieza que el juego anima (armas-piezas.js)"""
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-6); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-6)
        if not bm.faces: raise ValueError("la pieza " + nombre + " quedó vacía")
        p = L.duro(nombre, bm, MATERIALES[mat][0], L.r_fijo("arma"), mat="polimero", prio=prio); p.acabado = mat
        if mueve: s.mueve.setdefault(mueve, []).append(p)
        return p


def _centros(p):
    """centro de la caja de cada bulto suelto, en ejes del juego (x, z, -y)"""
    bm = p.bm; ya = set(); C = []; bm.verts.ensure_lookup_table()
    for v in bm.verts:
        if v in ya: continue
        pila = [v]; ya.add(v); P = []
        while pila:
            q = pila.pop(); P.append(q.co)
            for e in q.link_edges:
                o = e.other_vert(q)
                if o not in ya: ya.add(o); pila.append(o)
        a = [[min(c[k] for c in P), max(c[k] for c in P)] for k in range(3)]; x, y, z = (sum(k) / 2 for k in a); C.append([round(x, 4), round(z, 4), round(-y, 4)])
    return C


# ---------------------------------------------------------------- materiales de nodos
class N:
    """atajo para armar nodos: cada método devuelve una salida"""
    def __init__(s, nt): s.nt = nt; s.pos = s.n("ShaderNodeTexCoord").outputs["Object"]
    def n(s, t, ent=None, **p):
        q = s.nt.nodes.new(t)
        for k, v in p.items(): setattr(q, k, v)
        for k, v in (ent or {}).items(): s.pone(q.inputs[k], v)
        return q
    def pone(s, i, v):
        if isinstance(v, bpy.types.NodeSocket): s.nt.links.new(v, i)
        elif isinstance(v, str): i.default_value = (*[((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92 for c in L.hexc(v)], 1)
        else: i.default_value = v
    def m(s, op, a, b=0.0, c=0.0, clamp=False): return s.n("ShaderNodeMath", {0: a, 1: b, 2: c}, operation=op, use_clamp=clamp).outputs[0]
    def rampa(s, v, a, b, c=0.0, d=1.0): return s.n("ShaderNodeMapRange", {"Value": v, "From Min": a, "From Max": b, "To Min": c, "To Max": d}, interpolation_type="SMOOTHSTEP").outputs[0]
    def mezcla(s, f, a, b, modo="MIX"):
        q = s.n("ShaderNodeMix", data_type="RGBA", blend_type=modo); s.pone(q.inputs[0], f); s.pone(q.inputs[6], a); s.pone(q.inputs[7], b); return q.outputs[2]
    def estira(s, e): return s.n("ShaderNodeVectorMath", {0: s.pos, 1: e}, operation="MULTIPLY").outputs[0]
    def ruido(s, esc, det=3.0, e=(1, 1, 1), rug=0.55, dist=0.0): return s.n("ShaderNodeTexNoise", {"Vector": s.estira(e), "Scale": esc, "Detail": det, "Roughness": rug, "Distortion": dist}).outputs[0]
    def eje(s, k): return s.n("ShaderNodeSeparateXYZ", {0: s.pos}).outputs[k]
    def oclus(s, d): return s.n("ShaderNodeAmbientOcclusion", {"Distance": d}, samples=8).outputs["AO"]
    def canto(s, r):
        """0 a 1 en las aristas salientes: el bisel del sombreado se aparta de la normal real; los rincones se descuentan con oclusión corta"""
        b = s.n("ShaderNodeBevel", {"Radius": r}, samples=6).outputs[0]; g = s.n("ShaderNodeNewGeometry").outputs["True Normal"]
        d = s.n("ShaderNodeVectorMath", {0: b, 1: g}, operation="DOT_PRODUCT").outputs["Value"]; return s.m("MULTIPLY", s.rampa(d, 0.995, 0.8), s.rampa(s.oclus(r * 2.5), 0.55, 0.85))


def _pavon(q, base="#33373c", pelado="#b9bdc0", gasto=1.0, rug=0.36, met=0.72):
    """acero fosfatado: gris oscuro y mate, pelado en los cantos, con roce fino, huella de manos y algo de óxido en los rincones"""
    e = q.canto(0.0016); gr = q.ruido(55, 5); fino = q.ruido(900, 2); g = q.ruido(16, 4, dist=0.6)
    w = q.m("MULTIPLY", q.rampa(q.m("ADD", e, q.m("MULTIPLY", q.m("SUBTRACT", gr, 0.5), 1.6)), 0.22, 0.45), gasto, clamp=True)
    roce = q.m("MULTIPLY", q.rampa(q.ruido(70, 2, (6, 0.35, 6), dist=0.3), 0.655, 0.7), q.rampa(g, 0.46, 0.62), clamp=True); w2 = q.m("MAXIMUM", w, q.m("MULTIPLY", roce, 0.5 * gasto))
    c = q.mezcla(q.rampa(g, 0.3, 0.72), base, q.mezcla(0.5, base, "#5a5e63")); c = q.mezcla(q.m("MULTIPLY", fino, 0.22), c, "#14161a"); c = q.mezcla(w2, c, pelado)
    ox = q.m("MULTIPLY", q.rampa(q.oclus(0.007), 0.75, 0.3), q.rampa(q.ruido(90, 4), 0.48, 0.66)); c = q.mezcla(q.m("MULTIPLY", ox, 0.75), c, "#5a3622")
    r = q.m("ADD", q.m("ADD", rug, q.m("MULTIPLY", q.m("SUBTRACT", g, 0.5), 0.5)), q.m("SUBTRACT", q.m("MULTIPLY", ox, 0.35), q.m("MULTIPLY", w2, 0.16)))
    h = q.m("SUBTRACT", q.m("MULTIPLY", fino, 0.00002), q.m("MULTIPLY", w2, 0.00004)); return c, r, q.m("ADD", met, q.m("MULTIPLY", w2, 0.25)), h


def _acero(q, base="#8d9195", rug=0.3): return _pavon(q, base, "#c3c6c8", 0.6, rug, 0.8)


def _madera(q, claro="#5f3d27", oscuro="#291710", barniz=0.36):
    """nogal aceitado: veta larga y pareja, poros, golpes, barniz comido en los cantos y oscuro donde va la mano"""
    tuerce = q.n("ShaderNodeVectorMath", {0: q.estira((1, 1, 1)), 1: q.n("ShaderNodeCombineXYZ", {0: q.m("MULTIPLY", q.ruido(7, 2, (1, 0.5, 1)), 0.03), 2: q.m("MULTIPLY", q.ruido(6, 2, (1, 0.45, 1)), 0.045)}).outputs[0]}, operation="ADD").outputs[0]
    def veta(esc, largo, det): return q.n("ShaderNodeTexNoise", {"Vector": q.n("ShaderNodeVectorMath", {0: tuerce, 1: (1, largo, 1)}, operation="MULTIPLY").outputs[0], "Scale": esc, "Detail": det, "Roughness": 0.6}).outputs[0]
    ancha, fina, poro = veta(42, 0.09, 3), veta(260, 0.035, 3), q.rampa(veta(700, 0.05, 1), 0.63, 0.72)
    c = q.mezcla(q.rampa(ancha, 0.32, 0.68), oscuro, claro); c = q.mezcla(q.rampa(fina, 0.42, 0.68, 0.0, 0.55), c, "#2c180b"); c = q.mezcla(q.m("MULTIPLY", q.rampa(q.ruido(5, 2), 0.4, 0.7), 0.3), c, "#47281a")
    c = q.mezcla(q.m("MULTIPLY", poro, 0.6), c, "#160b05"); e = q.canto(0.0024); gr = q.ruido(60, 4)
    w = q.rampa(q.m("ADD", e, q.m("MULTIPLY", q.m("SUBTRACT", gr, 0.5), 1.4)), 0.42, 0.72); golpe = q.rampa(q.ruido(34, 2, dist=1.2), 0.69, 0.75); w = q.m("MAXIMUM", w, q.m("MULTIPLY", golpe, 0.5))
    c = q.mezcla(q.m("MULTIPLY", w, 0.55), c, "#94704c"); mugre = q.m("MULTIPLY", q.rampa(q.oclus(0.02), 0.9, 0.35), 0.8); c = q.mezcla(mugre, c, "#170d07")
    r = q.m("ADD", q.m("ADD", barniz, q.m("MULTIPLY", q.m("SUBTRACT", q.ruido(20, 4), 0.5), 0.45)), q.m("ADD", q.m("MULTIPLY", w, 0.25), q.m("MULTIPLY", poro, 0.15)))
    h = q.m("SUBTRACT", q.m("MULTIPLY", fina, -0.00004), q.m("ADD", q.m("MULTIPLY", poro, 0.00006), q.m("MULTIPLY", golpe, 0.0003))); return c, r, 0.0, h


def _goma(q, base="#1b1c1e", rug=0.72):
    e = q.canto(0.0014); gr = q.ruido(45, 4); w = q.rampa(q.m("ADD", e, q.m("MULTIPLY", q.m("SUBTRACT", gr, 0.5), 1.2)), 0.45, 0.8); f = q.ruido(700, 2)
    c = q.mezcla(q.m("MULTIPLY", w, 0.5), q.mezcla(q.rampa(gr, 0.4, 0.75), base, "#2c2c2b"), "#5c5a56"); polvo = q.m("MULTIPLY", q.rampa(q.oclus(0.008), 0.8, 0.35), 0.45)
    return q.mezcla(polvo, c, "#5b5145"), q.m("ADD", rug, q.m("MULTIPLY", f, 0.15)), 0.0, q.m("MULTIPLY", f, 0.00006)


def _polimero(q, base="#26282b"):
    c, r, m, h = _goma(q, base, 0.5); return c, r, m, q.m("MULTIPLY", q.ruido(1100, 1), 0.00005)


def _laton(q): return _pavon(q, "#a37c36", "#d9b768", 0.8, 0.34, 0.8)


def _cartucho(q):
    """vaina plástica de cartucho: roja, estriada a lo largo, rozada por el uso"""
    f = q.ruido(260, 2, (1, 1, 0.05)); g = q.ruido(60, 4); w = q.rampa(q.m("ADD", q.canto(0.0012), q.m("MULTIPLY", q.m("SUBTRACT", g, 0.5), 1.3)), 0.5, 0.85)
    return q.mezcla(q.m("MULTIPLY", w, 0.5), q.mezcla(q.rampa(g, 0.35, 0.75), "#8e1f18", "#6b1410"), "#b8584a"), q.m("ADD", 0.36, q.m("MULTIPLY", g, 0.25)), 0.0, q.m("MULTIPLY", f, 0.00012)


def _lona(q, base="#2f322c"):
    """tela gruesa: trama cruzada, orillas deshilachadas y polvo"""
    x, y, z = q.eje(0), q.eje(1), q.eje(2); on = lambda a, b: q.m("SINE", q.m("ADD", q.m("MULTIPLY", a, 5200.0), b)); t = q.m("MULTIPLY", on(z, 0.0), on(q.m("ADD", x, y), 0.0)); g = q.ruido(50, 4)
    c = q.mezcla(q.rampa(t, -0.6, 0.8), q.mezcla(0.5, base, "#101110"), q.mezcla(q.rampa(g, 0.35, 0.7), base, "#4a4a40")); return q.mezcla(q.m("MULTIPLY", q.canto(0.0012), 0.5), c, "#77756a"), 0.92, 0.0, q.m("MULTIPLY", t, 0.00016)


def _oliva(q, base="#3b4030"):
    """pintura verde militar sobre metal: mate, saltada en los cantos hasta el acero"""
    c, r, m, h = _pavon(q, base, "#8f9294", 0.75, 0.62, 0.04); return c, r, m, h


def _cinta(q, base="#8a7f66"):
    """cinta de tela pegada: trama fina, orillas sucias"""
    c, r, m, h = _lona(q, base); return q.mezcla(q.m("MULTIPLY", q.rampa(q.ruido(38, 4), 0.42, 0.7), 0.5), c, "#4b4335"), 0.8, m, q.m("MULTIPLY", h, 0.6)


def _rauli(q): return _madera(q, "#7a4a30", "#3d2015", 0.4)


def _venda(q): return _cinta(q, "#b3ab98")


def _vidrio(q):
    """lente con capa azulada, con polvo y huellas en la orilla"""
    g = q.ruido(30, 4); return q.mezcla(q.rampa(g, 0.4, 0.75), "#0b1722", "#1c2c38"), q.m("ADD", 0.12, q.m("MULTIPLY", q.rampa(g, 0.55, 0.8), 0.25)), 0.55, q.m("MULTIPLY", g, 0.0)


def _pintura(base):
    """pintura de herramienta sobre plástico duro: saltada en los cantos, con grasa y polvo"""
    def f(q):
        c, r, m, h = _pavon(q, base, "#3a3b3c", 0.8, 0.5, 0.0); g = q.ruido(24, 4, dist=0.8)
        return q.mezcla(q.m("MULTIPLY", q.rampa(g, 0.5, 0.74), 0.5), c, "#2a2418"), r, 0.02, h
    return f


def _oxido(q, base="#6d6a66"):
    """fierro galvanizado viejo: gris con costras de óxido"""
    c, r, m, h = _pavon(q, base, "#9a9c9d", 0.7, 0.42, 0.55); g = q.ruido(26, 6, dist=0.7); f = q.ruido(180, 4); w = q.m("MULTIPLY", q.rampa(g, 0.47, 0.6), q.rampa(f, 0.3, 0.55)); o = q.mezcla(q.rampa(f, 0.35, 0.7), "#4a2615", "#7a4322")
    return q.mezcla(w, c, o), q.m("ADD", r, q.m("MULTIPLY", w, 0.4)), q.m("SUBTRACT", m, q.m("MULTIPLY", w, 0.5)), q.m("ADD", h, q.m("MULTIPLY", q.m("MULTIPLY", w, f), 0.00025))


def _tela(q): return _cinta(q, "#a89c80")


def _vidrioVerde(q):
    """botella llena: vidrio verde, más oscuro donde llega el combustible"""
    g = q.ruido(18, 3); c = q.mezcla(q.rampa(q.eje(1), 0.03, 0.045), "#241a0c", "#2f4528"); return q.mezcla(q.m("MULTIPLY", q.rampa(g, 0.5, 0.75), 0.35), c, "#5a6a4a"), q.m("ADD", 0.13, q.m("MULTIPLY", q.rampa(g, 0.5, 0.75), 0.3)), 0.1, q.m("MULTIPLY", g, 0.0)


def _papel(q):
    """etiqueta vieja: papel amarillento, manchado y raspado"""
    g = q.ruido(45, 4, dist=0.5); return q.mezcla(q.rampa(g, 0.45, 0.72), "#a89a76", "#5f5137"), 0.85, 0.0, q.m("MULTIPLY", g, 0.0001)


def _fundido(q): return _oxido(q, "#4b4947")


def _reflejo(q):
    """cinta reflectante gastada: gris claro con trama de panal"""
    c, r, m, h = _venda(q); t = q.n("ShaderNodeTexVoronoi", {"Vector": q.pos, "Scale": 420.0}, feature="DISTANCE_TO_EDGE").outputs[0]; return q.mezcla(q.rampa(t, 0.02, 0.09), "#8d9094", "#c4c6c4"), 0.4, 0.1, q.m("MULTIPLY", t, 0.0001)


def _raspador(q):
    g = q.ruido(900, 2); return q.mezcla(q.rampa(g, 0.4, 0.62), "#2b1613", "#5e2a22"), 0.9, 0.0, q.m("MULTIPLY", g, 0.0002)


def _aviso(q):
    """franjas de advertencia negras y amarillas, comidas"""
    c, r, m, h = _pintura("#b58a1f")(q); d = q.m("SINE", q.m("MULTIPLY", q.m("ADD", q.eje(1), q.m("ADD", q.eje(2), q.eje(0))), 2 * PI / 0.014)); g = q.ruido(140, 3)
    return q.mezcla(q.m("MULTIPLY", q.rampa(d, -0.12, 0.12), q.rampa(g, 0.68, 0.6)), c, "#131313"), r, m, h


def _cuero(q):
    """cuero aceitado: grano fino, cantos claros por el uso"""
    g = q.ruido(420, 3); m = q.ruido(30, 4); w = q.rampa(q.m("ADD", q.canto(0.0014), q.m("MULTIPLY", q.m("SUBTRACT", m, 0.5), 1.2)), 0.45, 0.8)
    return q.mezcla(q.m("MULTIPLY", w, 0.6), q.mezcla(q.rampa(m, 0.3, 0.75), "#4e2c1a", "#2f1a10"), "#8a6242"), q.m("ADD", 0.52, q.m("MULTIPLY", g, 0.2)), 0.0, q.m("MULTIPLY", g, 0.00012)


def _hoyo(q): return q.mezcla(0.0, "#050506", "#050506"), 0.9, 0.0, q.m("MULTIPLY", q.ruido(50), 0.0)


# nombre -> (color plano mientras cargan las texturas, nodos)
MATERIALES = {"pavon": ("#3b3f45", _pavon), "acero": ("#8d9195", _acero), "madera": ("#6b4024", _madera), "goma": ("#1b1c1e", _goma), "polimero": ("#26282b", _polimero),
              "laton": ("#a37c36", _laton), "cobre": ("#8a5232", lambda q: _pavon(q, "#8a5232", "#c08058", 0.6, 0.34, 0.8)), "cartucho": ("#8e1f18", _cartucho), "lona": ("#2f322c", _lona), "oliva": ("#3b4030", _oliva), "cinta": ("#8a7f66", _cinta), "hoyo": ("#050506", _hoyo),
              "rauli": ("#6b3f29", _rauli), "venda": ("#b3ab98", _venda), "amarillo": ("#a87a1e", _pintura("#a87a1e")), "naranja": ("#a8481c", _pintura("#a8481c")), "aviso": ("#7a5d1a", _aviso), "oxido": ("#6d6a66", _oxido), "pala": ("#26282b", _polimero), "chapa": ("#a37c36", _laton), "tela": ("#a89c80", _tela), "botella": ("#2f4528", _vidrioVerde), "papel": ("#a89a76", _papel), "fundido": ("#4b4947", _fundido), "reflejo": ("#b0b2b0", _reflejo), "raspador": ("#5e2a22", _raspador), "hoja": ("#2b2d30", lambda q: _pavon(q, "#2b2d30", "#8d9194", 0.8, 0.42, 0.55)),
              "cabeza": ("#8a2a20", _pintura("#8a2a20")), "fresno": ("#a27a48", lambda q: _madera(q, "#a27a48", "#6e4a28", 0.45)), "rojo": ("#8a2a20", _pintura("#8a2a20")), "cuero": ("#4e2c1a", _cuero), "vidrio": ("#0f1c27", _vidrio)}
DETALLES = {}   # (material) -> f(q, color, rug, met, alto) que agrega lo propio de un arma: picado de la empuñadura, estrías, grabados


def grabado(q, c, h, img, eje, signo, y, z, hondo=0.00016, tinta="#0d0e10"):
    """marcas del cajón: una imagen en blanco y negro puesta sobre un costado"""
    ty = q.rampa(0, 0, 1); lin = lambda v, a, b: q.n("ShaderNodeMapRange", {"Value": v, "From Min": a, "From Max": b, "To Min": 0.0, "To Max": 1.0}, clamp=False).outputs[0]
    uv = q.n("ShaderNodeCombineXYZ", {0: lin(q.eje(1), *(y if signo > 0 else y[::-1])), 1: lin(q.eje(2), *z)}).outputs[0]
    t = q.n("ShaderNodeTexImage", {"Vector": uv}, image=img, extension="CLIP"); nx = q.n("ShaderNodeSeparateXYZ", {0: q.n("ShaderNodeNewGeometry").outputs["True Normal"]}).outputs[eje]
    k = q.m("MULTIPLY", t.outputs[0], q.rampa(q.m("MULTIPLY", nx, signo), 0.8, 0.95)); return q.mezcla(q.m("MULTIPLY", k, 0.8), c, tinta), q.m("SUBTRACT", h, q.m("MULTIPLY", k, hondo))


def _desenvuelve(partes):
    """coordenadas de textura con la proyección inteligente de Blender: en piezas mecanizadas da cartas limpias y nunca deja una sin resolver"""
    vs, fs = [], []
    for p in partes:
        p.bm.verts.index_update(); b = len(vs); c = sum((v.co for v in p.bm.verts), Vector()) / len(p.bm.verts)
        vs += [tuple(c + (v.co - c) * p.prio) for v in p.bm.verts]; fs += [tuple(b + v.index for v in fc.verts) for fc in p.bm.faces]
    me = bpy.data.meshes.new("uv"); me.from_pydata(vs, [], fs); me.uv_layers.new(name="u"); ob = bpy.data.objects.new("uv", me); bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.0, area_weight=0.3, correct_aspect=True, scale_to_bounds=False); bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin=0.0028, shape_method="CONCAVE"); bpy.ops.object.mode_set(mode="OBJECT")
    d = me.uv_layers.active.data; out, k = [], 0
    for p in partes:
        q = []
        for fc in p.bm.faces: q.append(tuple((d[k + i].uv[0], d[k + i].uv[1]) for i in range(3))); k += 3
        out.append(q)
    bpy.data.objects.remove(ob, do_unlink=True); bpy.data.meshes.remove(me); return out


def _material(nombre):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); q = N(nt); c, r, me, h = MATERIALES[nombre][1](q)
    if nombre in DETALLES: c, r, me, h = DETALLES[nombre](q, c, r, me, h)
    sal = nt.nodes.new("ShaderNodeOutputMaterial"); em = nt.nodes.new("ShaderNodeEmission")
    # sombra de contacto metida en el color: el juego no calcula la oclusión de piezas tan chicas
    ao = q.m("MULTIPLY", q.rampa(q.oclus(0.03), 0.0, 1.0, 0.3, 1.0), q.rampa(q.oclus(0.005), 0.0, 0.9, 0.55, 1.0)); col = q.mezcla(1.0, c, q.n("ShaderNodeCombineColor", {0: ao, 1: ao, 2: ao}).outputs[0], "MULTIPLY")
    orm = q.n("ShaderNodeCombineColor", {0: 0.0, 1: q.m("MAXIMUM", q.m("MINIMUM", r, 1.0), 0.12), 2: q.m("MINIMUM", me, 1.0)}).outputs[0]
    b = q.n("ShaderNodeBevel", {"Radius": 0.0009}, samples=8).outputs[0]; bu = q.n("ShaderNodeBump", {"Strength": 1.0, "Distance": 1.0, "Height": h, "Normal": b}).outputs[0]
    di = q.n("ShaderNodeBsdfDiffuse", {"Normal": bu}).outputs[0]; im = nt.nodes.new("ShaderNodeTexImage"); nt.nodes.active = im
    def paso(cual, img):
        im.image = img; nt.links.new(di if cual == "relieve" else em.outputs[0], sal.inputs[0])
        if cual != "relieve": nt.links.new(col if cual == "color" else orm, em.inputs[0])
    m["_"] = 1; return m, paso


def _hornea(partes, uvs, R, desgaste, mugre, salida):
    """reemplaza el horneado por texel de personaje_lib: junta las piezas con sus mismas normales y hornea con Cycles"""
    V, Fa, Mi, U, Nr, noms = [], [], [], [], [], []; lim = math.cos(math.radians(42))
    for p, puv in zip(partes, uvs):
        bm = p.bm; bm.verts.index_update(); b = len(V); V += [tuple(v.co) for v in bm.verts]
        if p.acabado not in noms: noms.append(p.acabado)
        for fc, t in zip(bm.faces, puv):
            Fa.append(tuple(b + v.index for v in fc.verts)); Mi.append(noms.index(p.acabado)); U += [t[0], t[1], t[2]]
            for v in fc.verts:   # la misma normal que escribe terminar()
                n = Vector((0, 0, 0))
                for g in v.link_faces:
                    if g.normal.dot(fc.normal) > lim: n += g.normal * g.calc_area()
                Nr.append(tuple(n.normalized() if n.length > 1e-9 else fc.normal))
    me = bpy.data.meshes.new("h"); me.from_pydata(V, [], Fa); me.uv_layers.new(name="u").data.foreach_set("uv", np.array(U, np.float32).ravel()); me.polygons.foreach_set("material_index", Mi)
    pasos = []
    for k in noms: m, f = _material(k); me.materials.append(m); pasos.append(f)
    me.polygons.foreach_set("use_smooth", [True] * len(Fa)); me.update(); me.normals_split_custom_set(Nr); ob = bpy.data.objects.new("h", me); sc = bpy.context.scene; sc.collection.objects.link(ob)
    bpy.ops.object.select_all(action="DESELECT"); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.use_denoising = False; sc.render.bake.margin = 6; sc.render.bake.use_clear = True; sc.render.bake.normal_g = "POS_Y"; rutas = []
    muestras = int(os.environ.get("CV_MUESTRAS", "24"))
    for cual, tipo, lado, ext in (("color", "EMIT", LADO, ".webp"), ("relieve", "NORMAL", LADO // 2, ".jpg"), ("material", "EMIT", LADO // 2, ".jpg")):
        img = bpy.data.images.new("h_" + cual, lado, lado, alpha=False, float_buffer=False); img.colorspace_settings.name = "sRGB" if cual == "color" else "Non-Color"
        for f in pasos: f(cual, img)
        sc.cycles.samples = muestras; bpy.ops.object.bake(type=tipo)
        ruta = salida[:-4] + "_" + cual + ext; img.file_format = "WEBP" if ext == ".webp" else "JPEG"; img.save(filepath=ruta, quality=93 if cual == "color" else 92 if cual == "relieve" else 85); rutas.append(ruta)
    return rutas


def construye(nombre, fn, sal):
    """hace un arma: fn(A) pone las piezas; sale modelos/a_<nombre>.glb"""
    bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear(); DETALLES.clear(); L.TEXTURA = LADO; L._hornea = _hornea; L._desenvuelve = _desenvuelve; L.HUESOS, L.ORDEN = {"arma": (None, (0, 0, 0))}, ["arma"]
    A = Arma(); fn(A)
    ex = {"taller": 1, "piezas": {k: [c for p in ps for c in _centros(p)] for k, ps in A.mueve.items()}}
    d = L.terminar(os.path.join(sal, "a_" + nombre + ".glb"), extras=ex, alcance=0.05, desgaste=0.1); print("piezas", ex); return d
