# Metrorunners · tools/blender/pesadillas/anatomia.py — cuerpos de verdad para las Pesadillas: la malla humana base (base/humano.npz, CC0) puesta en cualquier
# postura, deformada por individuo, con la piel esculpida (arrugas, venas, poros), y ropa colgada con simulación de tela para que los pliegues sean reales.
# Todo se trabaja en dos mallas: la fina (decenas de miles de caras), que queda para hornear relieve y color, y la liviana que va al juego.
# La cabeza va en caras.py. Medidas: metros de MakeHuman × ESC; suelo en z = 0.
from comun import *
import base_humana as BH
ESC, SUELO = 1.1, 0.8181
D_ = BH._datos(); CARAS = D_["caras"]; NV = len(D_["v_m"])
QUADS = [tuple(dict.fromkeys(int(i) for i in c)) for c in CARAS]


def base(sexo="m"):
    f = lambda a: (a.astype(np.float64) + np.array((0, 0, SUELO))) * ESC
    return f(D_["v_" + sexo]), {n: f(D_["j_" + sexo][i:i + 1])[0] for i, n in enumerate(D_["nombres"])}


def vecinos(n, caras):
    """aristas de la malla como dos arreglos (a, b): para suavizar cualquier dato por vértice"""
    E = set()
    for c in caras:
        for a, b in zip(c, c[1:] + c[:1]): E.add((a, b) if a < b else (b, a))
    E = np.array(sorted(E)); return np.concatenate((E[:, 0], E[:, 1])), np.concatenate((E[:, 1], E[:, 0]))


def alisa(X, ar, veces=1, k=0.5, fijo=None):
    a, b = ar; n = np.bincount(a, minlength=len(X)).clip(1); X = X.copy()
    for _ in range(veces):
        m = np.stack([np.bincount(a, X[b, i], len(X)) for i in range(X.shape[1])], 1) / n[:, None] if X.ndim > 1 else np.bincount(a, X[b], len(X)) / n
        Y = X + (m - X) * k
        if fijo is not None: Y[fijo] = X[fijo]
        X = Y
    return X


ARISTAS = vecinos(NV, QUADS)
DEDOS = {d: ["finger-%d-%d" % (d, k) for k in range(1, 5)] for d in range(1, 6)}


def postura(sexo="m", art=None, dedos=None, grueso=1.0, nudo=0.03, brazo=1.0, deforma=None):
    """malla base llevada a la postura: art = {articulación: punto} de las que se mueven (shoulder, elbow, hand, upper-leg, knee, ankle... con l-/r-).
    Cada tramo gira de su dirección a la nueva y se estira a lo largo. En el juego X+ es la derecha: l- queda en X-. dedos = {"l": (índice..meñique, pulgar)} en radianes de puño.
    grueso: ancho de los miembros; brazo: ancho de brazos. Devuelve (vértices, articulaciones)."""
    P, J = base(sexo); J = {k: v.copy() for k, v in J.items()}; art = {k: np.array(v, float) for k, v in (art or {}).items()}
    if deforma is not None: P = deforma(P, J)
    T = []   # (a, b, M, t, radio de influencia)
    tronco = art.get("tronco", np.zeros(3)); I = np.eye(3); qt = lambda n: art.get(n, J[n] + tronco); espina = any(k in art for k in ("pelvis", "spine-3", "spine-2", "spine-1", "neck", "head"))
    for a, b in (("pelvis", "spine-3"), ("spine-3", "spine-2"), ("spine-2", "spine-1"), ("spine-1", "neck"), ("neck", "head"), ("head", "head-2")):
        if espina: ga = qt(a); T.append((J[a], J[b], *((I, ga - J[a]) if a == "head" and b not in art else _tramo(J[a], J[b], ga, qt(b), 1)), "t"))
        else: T.append((J[a], J[b], I, tronco, "t"))
    Mp, tp_ = T[3][2], T[3][3]   # el pecho: de ahí salen las clavículas
    N = {}
    for s in "lr":
        g = lambda n: J[s + "-" + n]; q = lambda n: art.get(s + "-" + n, J[s + "-" + n] + tronco)
        T.append((g("clavicle"), g("shoulder"), *_tramo(g("clavicle"), g("shoulder"), Mp @ g("clavicle") + tp_, q("shoulder"), 1), "t"))
        for a, b, w in (("shoulder", "elbow", brazo), ("elbow", "hand", brazo), ("upper-leg", "knee", grueso), ("knee", "ankle", grueso)): T.append((g(a), g(b), *_tramo(g(a), g(b), q(a), q(b), w), s + a[0]))
        # la mano sigue al antebrazo salvo que se pida hacia dónde apunta (hand-dir)
        Mo, to = _tramo(g("elbow"), g("hand"), q("elbow"), q("hand"), 1); R0 = _rot(g("hand") - g("elbow"), q("hand") - q("elbow")); d = art.get(s + "-hand-dir"); largo = g("finger-3-1") - g("hand")
        Rm = _rot(R0 @ largo, d) @ R0 if d is not None else R0; dorso = art.get(s + "-hand-dorso")
        pal = np.cross(g("finger-2-1") - g("hand"), g("finger-5-1") - g("hand")); pal /= np.linalg.norm(pal); medio = (g("finger-3-3") - g("finger-3-1")); pal *= np.sign(pal @ medio) or 1   # normal de la palma: los dedos ya vienen algo cerrados hacia ella
        if dorso is not None: Rm = _gira(Rm @ largo, Rm @ -pal, dorso) @ Rm
        Rm = Rm * art.get(s + "-mano", 1.0)
        t0 = q("hand") - Rm @ g("hand"); T.append((g("hand"), g("finger-3-1"), Rm, t0, s + "m")); T.append((g("hand"), g("finger-5-1"), Rm, t0, s + "m")); T.append((g("hand"), g("finger-2-1"), Rm, t0, s + "m"))
        cierra, pulgar = (dedos or {}).get(s, (0.0, 0.0)); lat = np.cross(largo, pal); lat /= np.linalg.norm(lat); N[s] = (Rm, -(Rm @ pal))
        for dd, js in DEDOS.items():
            R, t = Rm.copy(), t0.copy(); c = pulgar if dd == 1 else cierra * (1 + 0.1 * (dd - 3)); pr = 0.55 if dd == 1 else 1
            for k in range(3):
                a, b = g(js[k]), g(js[k + 1]); u = b - a; ej = lat if dd > 1 else np.cross(u, pal * 0.6 + (g("finger-3-1") - a) / np.linalg.norm(g("finger-3-1") - a)); ej = ej / np.linalg.norm(ej); ej = ej if np.cross(ej, u) @ (pal if dd > 1 else pal + largo) > 0 else -ej
                G = np.array(Matrix.Rotation(c * pr * (1, 1.15, 0.75)[k], 3, Vector(ej))); R = R @ G; t = t + (R @ np.linalg.inv(G)) @ a - R @ a; T.append((a, b, R.copy(), t.copy(), s + "d%d" % dd))
                J[s + "-" + js[k] + "*"] = R @ a + t
            J[s + "-" + js[3] + "*"] = R @ g(js[3]) + t
        aT = q("ankle") - g("ankle"); dp = art.get(s + "-pie"); Rp = _rot(np.array((g("foot-2") - g("ankle"))[:2].tolist() + [0]), dp) if dp is not None else I; tp = q("ankle") - Rp @ g("ankle"); T.append((g("ankle"), g("foot-2"), Rp, tp, s + "k"))
    W = np.zeros((len(P), len(T)))
    for i, (a, b, M, t, r) in enumerate(T):
        ab = b - a; u = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1); W[:, i] = np.linalg.norm(P - (a + u[:, None] * ab), axis=1) * (0.62 if r == "t" else 1.0)
    sig = np.where(W.min(1) < 0.03, 0.006, nudo); W = np.exp(-(W - W.min(1)[:, None]) / sig[:, None]); W /= W.sum(1)[:, None]; W = alisa(W, ARISTAS, 9); W /= W.sum(1)[:, None]
    O = np.zeros_like(P)
    for i, (a, b, M, t, r) in enumerate(T): O += W[:, i, None] * (P @ M.T + t)
    JN = {k: (art[k] if k in art else v + tronco) for k, v in J.items() if not k.endswith("*")}; JN.update({k: v for k, v in J.items() if k.endswith("*")}); JN["dorso"] = N
    JN["zona"] = np.array([T[i][4] for i in W.argmax(1)]); return O, JN


def _rot(a, b): return np.array(Vector(a).rotation_difference(Vector(b)).to_matrix())
def _gira(eje, de, a):
    """giro alrededor de eje que lleva 'de' lo más cerca posible de 'a'"""
    e_ = Vector(eje).normalized(); p = Vector(de); q = Vector(a); p = (p - e_ * p.dot(e_)).normalized(); q = (q - e_ * q.dot(e_)).normalized(); an = math.atan2(e_.dot(p.cross(q)), p.dot(q)); return np.array(Matrix.Rotation(an, 3, e_))
def _tramo(a, b, ga, gb, w):
    R = _rot(b - a, gb - ga); k = np.linalg.norm(gb - ga) / max(1e-6, np.linalg.norm(b - a)); u = (gb - ga) / np.linalg.norm(gb - ga); M = (w * I3 + (k - w) * np.outer(u, u)) @ R; return M, ga - M @ a
I3 = np.eye(3)


# ------------------------------------------------ mallas
def malla(P, caras, usa=None):
    """bmesh con las caras cuyos vértices cumplen usa; devuelve (bmesh, índices originales)"""
    if usa is not None: caras = [c for c in caras if all(usa[i] for i in c)]
    ids = sorted({i for c in caras for i in c}); m = {v: k for k, v in enumerate(ids)}; me = bpy.data.meshes.new("m"); me.from_pydata([tuple(P[i]) for i in ids], [], [tuple(m[i] for i in c) for c in caras]); bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me); bm.normal_update(); return bm, np.array(ids)


def datos(bm):
    bm.verts.ensure_lookup_table(); bm.normal_update(); bm.verts.index_update(); return np.array([v.co[:] for v in bm.verts]), np.array([v.normal[:] for v in bm.verts])
def pon(bm, P):
    for v, p in zip(bm.verts, P): v.co = p
    bm.normal_update()
def afina(bm, n=1): return L._evalua(bm, [("SUBSURF", dict(levels=n, render_levels=n, subdivision_type="CATMULL_CLARK"))])
def aristas(bm):
    bm.verts.index_update(); a = np.array([(e_.verts[0].index, e_.verts[1].index) for e_ in bm.edges]); return np.concatenate((a[:, 0], a[:, 1])), np.concatenate((a[:, 1], a[:, 0]))
def liviana(bm, tris):
    n = sum(len(f.verts) - 2 for f in bm.faces); o = L._evalua(bm.copy(), [("DECIMATE", dict(decimate_type="COLLAPSE", ratio=min(1, tris / n)))]); bmesh.ops.triangulate(o, faces=o.faces[:]); o.normal_update(); return o


def ruido(P, f, o=(0, 0, 0)):
    """ruido por vértice; f: frecuencia (número o por eje)"""
    Q = P * np.array(f) + np.array(o); return np.array([nz(Vector(q)) for q in Q])
def cresta(P, f, o=(0, 0, 0), k=2.2, e_=2.0): return np.clip(1 - np.abs(ruido(P, f, o)) * k, 0, 1) ** e_
def rampa(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def rgb(c): return np.array(hexc(c)[:3]) if isinstance(c, str) else np.array(c)
def tinte(C, c, k): return C + (rgb(c) - C) * np.broadcast_to(np.clip(k, 0, 1), len(C))[:, None]


def lejos(P, pts, n=8):
    """distancia de cada punto a una curva"""
    Q = np.array([q[:] for q in curva([tuple(p) for p in pts], n)]); d = np.full(len(P), 9.0)
    for a, b in zip(Q, Q[1:]):
        ab = b - a; t = np.clip(((P - a) @ ab) / max(1e-12, ab @ ab), 0, 1); d = np.minimum(d, np.linalg.norm(P - (a + t[:, None] * ab), axis=1))
    return d


class Datos:
    """color, material y pesos por vértice de la malla fina, que se leen después en cualquier punto (al hornear y al pesar la liviana)"""
    def __init__(s, bm, C, pesos=None, mat=None):
        bm.faces.ensure_lookup_table(); s.t = BVHTree.FromBMesh(bm); s.F = [tuple(v.index for v in f.verts) for f in bm.faces]; s.V = [v.co.copy() for v in bm.verts]; s.C, s.W, s.M = C, pesos, mat
    def en(s, p, A):
        h = s.t.find_nearest(p); f = s.F[h[2]]; w = [1 / ((s.V[i] - h[0]).length + 1e-5) ** 2 for i in f]; t = sum(w); return sum(A[i] * (q / t) for i, q in zip(f, w)), f[max(range(len(f)), key=lambda k: w[k])]
    def color(s, p, n):
        c, i = s.en(p, s.C); c = (float(c[0]), float(c[1]), float(c[2])); return c if s.M is None else (*c, s.M[i])
    def regla(s, p): return {h: float(w) for h, w in s.en(p, s.W)[0].items()} if isinstance(s.W, list) else None


def parte(nom, alta, tris, C, regla, mat="carne", prio=1.0, rayo=0.02, matv=None):
    """registra una pieza: la malla fina se hornea sobre su versión de 'tris' triángulos"""
    bmesh.ops.triangulate(alta, faces=alta.faces[:]); alta.verts.index_update(); alta.faces.index_update(); d = Datos(alta, C, mat=matv); p = L.Parte(nom, liviana(alta, tris), d.color, regla, True, mat, alta, prio); p.rayo = rayo; p.datos = d; L.PARTES.append(p); return p


# ------------------------------------------------ piel
def piel_esculpe(P, N, sem=0.0, venas=1.0, flaco=0.0, poros=1.0):
    """relieve fino de la piel (m): venas hinchadas, poros, granos y pellejo arrugado"""
    o = np.array((sem, sem * 0.7, sem * 1.3)); w = P + 0.012 * np.stack([ruido(P, 24, o + k) for k in (1, 5, 9)], 1)
    ve = np.clip(1 - np.abs(ruido(w, (13, 13, 7), o)) / 0.055, 0, 1) ** 1.5 * rampa(-0.15, 0.2, ruido(P, 6, o + 3)) + 0.6 * np.clip(1 - np.abs(ruido(w, (27, 27, 17), o + 7)) / 0.06, 0, 1) ** 1.5 * rampa(0, 0.3, ruido(P, 7, o + 5))
    d = 0.0011 * venas * ve + 0.00035 * poros * ruido(P, 420, o) + 0.0005 * poros * ruido(P, 190, o) + 0.0011 * ruido(P, 60, o)
    g = rampa(0.42, 0.6, ruido(P, 75, o + 11)) * rampa(0.0, 0.25, ruido(P, 9, o + 2)); d += 0.0016 * g; pl = cresta(P, (45, 45, 130), o); d += 0.0011 * flaco * (pl - 0.4); return d, ve, g


def piel_color(P, N, sem, ve, g, a="#b9a698", b="#8c7468", frio="#6c6a72", rojo="#8a4038", mancha="#4a3a44", sucio=0.5):
    o = np.array((sem * 1.7, sem, 3.0)); C = np.tile(rgb(a), (len(P), 1)); n1, n2, n3 = ruido(P, 9, o), ruido(P, 4, o * 2), ruido(P, 34, o)
    C = tinte(C, b, 0.75 * rampa(-0.2, 0.45, n1)); C = tinte(C, frio, 0.6 * rampa(-0.05, 0.45, n2)); C = tinte(C, rojo, 0.5 * rampa(0.12, 0.5, ruido(P, 17, o + 4)) + 0.12 * rampa(0, .6, n3)); C = tinte(C, mancha, 0.65 * rampa(0.3, 0.45, ruido(P, 11, o + 9) + 0.15 * n3))
    C = tinte(C, "#3f3350", 0.5 * ve); C = tinte(C, "#7a2f2a", 0.7 * g); C = C * (1 + 0.16 * ruido(P, 130, o) + 0.1 * ruido(P, 300, o))[:, None]; return tinte(C, "#2a241f", sucio * rampa(0.2, 0.5, ruido(P, 6, o + 12) + 0.25 * n3))


def desnudo(nom, P, zona, tris, regla, sem=0.0, n=2, prio=1.0, flaco=0.5, post=None, **col):
    """trozo de cuerpo a la vista (manos, cuello, panza por los rotos)"""
    bm, ids = malla(P, QUADS, zona); bm = afina(bm, n); Q, N = datos(bm); d, ve, g = piel_esculpe(Q, N, sem, flaco=flaco)
    if post: d = d + post(Q, N)
    pon(bm, Q + N * d[:, None]); return parte(nom, bm, tris, np.clip(piel_color(Q, N, sem, ve, g, **col), 0, 1), regla, "carne", prio)


# ------------------------------------------------ ropa: la tela se deja caer sobre el cuerpo
def cuelga_ropa(P, caras, zona, aire=0.012, holgura=0.06, fijo=None, n=1, pasos=45, rigidez=8.0, dobla=0.15, masa=0.35, cuerpo=None, extra=None, roce=8.0, previo=None, gravedad=-9.8):
    """prenda: la piel de la zona, separada 'aire' y con 'holgura' de tela de más, que se simula como tela sobre el cuerpo. fijo(P) -> 0..1 dónde queda sujeta.
    cuerpo: (vértices, caras) contra los que choca · extra(bm): agrega tela (faldones) antes de simular. Devuelve el bmesh arrugado."""
    bm, ids = malla(P, caras, zona); Q, N = datos(bm); orilla(bm, 12); Q, N = datos(bm); N = alisa(N, aristas(bm), 8); N /= np.linalg.norm(N, axis=1)[:, None].clip(1e-6); A = aire(Q) if callable(aire) else aire; Q = alisa(Q, aristas(bm), 3) + N * (A[:, None] if isinstance(A, np.ndarray) else A); pon(bm, Q)
    if extra: extra(bm)
    if n: bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=n, use_grid_fill=True, smooth=0)
    Q, N = datos(bm); pon(bm, Q + N * (0.003 * ruido(Q, 26, (3, 1, 2)))[:, None])
    if previo: Q, N = datos(bm); pon(bm, previo(Q, N))
    Q, N = datos(bm); F_ = fijo(Q) if fijo else np.zeros(len(Q)); sc = bpy.context.scene; sc.gravity = (0, 0, gravedad)
    me = bpy.data.meshes.new("tela"); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new("tela", me); sc.collection.objects.link(ob); CP, CC = cuerpo or (P, [c for c in caras])
    mc = bpy.data.meshes.new("c"); mc.from_pydata([tuple(p) for p in CP], [], CC); oc = bpy.data.objects.new("c", mc); sc.collection.objects.link(oc); m = oc.modifiers.new("col", "COLLISION"); oc.collision.thickness_outer = 0.004; oc.collision.cloth_friction = roce
    g = ob.vertex_groups.new(name="fijo")
    for i, w in enumerate(F_):
        if w > 0.01: g.add([i], float(w), "REPLACE")
    c = ob.modifiers.new("tela", "CLOTH"); s = c.settings; s.quality = 7; s.mass = masa; s.tension_stiffness = rigidez; s.compression_stiffness = rigidez * 0.6; s.shear_stiffness = rigidez * 0.4; s.bending_stiffness = dobla; s.shrink_min = -holgura; s.air_damping = 2; s.tension_damping = 8; s.compression_damping = 8
    if F_.max() > 0: s.vertex_group_mass = "fijo"; s.pin_stiffness = 1
    k = c.collision_settings; k.collision_quality = 3; k.distance_min = 0.004; c.point_cache.frame_start = 1; c.point_cache.frame_end = pasos + 2
    for f in range(1, pasos + 1): sc.frame_set(f)
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); t = ev.to_mesh(); o = bmesh.new(); o.from_mesh(t); ev.to_mesh_clear(); sc.frame_set(1)
    for q in (ob, oc): d = q.data; bpy.data.objects.remove(q, do_unlink=True); bpy.data.meshes.remove(d)
    o.normal_update(); return o


def orilla(bm, veces=14):
    """empareja el canto serruchado que queda al recortar una malla"""
    for _ in range(veces):
        N_ = [(v, sum((e_.other_vert(v).co for e_ in v.link_edges if e_.is_boundary), Vector()) / 2) for v in bm.verts if sum(e_.is_boundary for e_ in v.link_edges) == 2]
        for v, c in N_: v.co = v.co.lerp(c, 0.5)
    bm.normal_update()


def rompe(bm, agujero, deshila=0.0):
    """abre los rotos: borra donde agujero(P) > 0 y deja el canto deshilachado hacia adentro"""
    P, _ = datos(bm); q = agujero(P); bmesh.ops.delete(bm, geom=[v for v, k in zip(bm.verts, q) if k > 0], context="VERTS"); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    trozos = []; visto = set(); bm.verts.ensure_lookup_table()
    for v in bm.verts:
        if v in visto: continue
        pila, gr = [v], []; visto.add(v)
        while pila:
            a = pila.pop(); gr.append(a)
            for e_ in a.link_edges:
                b = e_.other_vert(a)
                if b not in visto: visto.add(b); pila.append(b)
        trozos.append(gr)
    for gr in trozos:
        if len(gr) < 0.04 * len(visto): bmesh.ops.delete(bm, geom=gr, context="VERTS")
    bm.normal_update(); return bm


def dobladillo(bm, w=0.011):
    """canto con cuerpo: cada borde libre se dobla hacia adentro para que la tela no se vea de papel"""
    P, N = datos(bm); r = bmesh.ops.extrude_edge_only(bm, edges=[e_ for e_ in bm.edges if e_.is_boundary]); nu = [v for v in r["geom"] if isinstance(v, bmesh.types.BMVert)]
    t = {}
    for v in nu:
        o = [e_.other_vert(v) for e_ in v.link_edges if e_.other_vert(v) not in r["geom"] and e_.other_vert(v).index >= 0 and e_.other_vert(v).index < len(P)]
        if o: v.co = v.co - Vector(N[o[0].index]) * w
    bm.normal_update(); return bm


def prenda(nom, bm, tris, color, regla, mat="tela", prio=1.0, n=1, trama=1.0, suelto=0.0, sem=0.0, post=None, rayo=0.02):
    """de la tela simulada a la pieza: se afina, gana arrugas chicas y costuras, y se pinta (color(P, N, hundido) -> RGB por vértice)"""
    bm = afina(bm, n); ar = aristas(bm); Q, N = datos(bm); q_ = np.stack([Q[:, 0] + 0.35 * Q[:, 2], Q[:, 1], Q[:, 2] - 0.35 * Q[:, 0]], 1) + 0.02 * ruido(Q, 9, (sem, 1, 4))[:, None]; d = 0.0038 * (cresta(q_, (6, 6, 20), (sem, 2, 1), 2.2, 2.6) - 0.25) * trama + 0.0016 * (cresta(q_, (14, 14, 44), (sem, 7, 1), 2.0, 2) - 0.35) * trama + 0.0012 * (cresta(Q, (60, 60, 44), (4, sem, 1)) - 0.35) * trama
    if post: d = d + post(Q, N)
    Q2 = Q + N * d[:, None]; gr = alisa(Q, ar, 2); h = ((gr - alisa(gr, ar, 40)) * N).sum(1); h = np.clip(h / max(1e-5, np.percentile(np.abs(h), 94)), -1, 1); pon(bm, Q2); Q3, N3 = datos(bm)   # h: lomo (+) o surco (-) de los pliegues grandes
    return parte(nom, bm, tris, np.clip(color(Q3, N3, h), 0, 1), regla, mat, prio, rayo)


def tela_usada(a, b=None, sem=0.0, sangre=0.5, barro=0.45, dibujo=None, gasta="#b9b2a4"):
    """color de ropa vieja: desteñida en los lomos de los pliegues, mugre en los surcos, chorreos, sangre seca con su borde"""
    def f(P, N, h):
        o = np.array((sem, sem * 1.3, 5)); C = np.tile(rgb(a), (len(P), 1)); C = tinte(C, b or mezcla(a, "#17171a", 0.55), 0.55 * rampa(-0.3, 0.6, ruido(P, 3.2, o)) + 0.12 * ruido(P, 14, o))
        if dibujo: C = dibujo(P, N, C)
        C = tinte(C, gasta, 0.2 * np.clip(h, 0, 1) ** 1.4 + 0.1 * rampa(0.2, 0.6, ruido(P, 8, o + 3))); C = tinte(C, "#100d0b", 0.5 * np.clip(-h, 0, 1)); n3 = ruido(P, 40, o)
        C = tinte(C, "#2b241c", 0.5 * rampa(0.25, 0.6, ruido(P, (30, 30, 5), o + 8) + 0.2 * n3)); s = ruido(P, (11, 11, 5.5), o + 2) + 0.16 * n3 + 0.08 * ruido(P, 95, o) + 0.3 * (sangre - 0.5); C = tinte(C, "#4a1a14", 0.5 * rampa(0.27, 0.36, s)); C = tinte(C, "#260c0a", 0.6 * rampa(0.37, 0.46, s)); go = rampa(0.5, 0.62, ruido(P, (48, 48, 5), o + 6)) * rampa(0.0, 0.3, ruido(P, 5, o + 1)); C = tinte(C, "#2c0e0c", 0.75 * go * (sangre + 0.2))
        C = tinte(C, "#3a3126", 0.8 * rampa(barro, 0.04, P[:, 2] + 0.1 * ruido(P, 9, o))); return C * (1 + 0.1 * ruido(P, 110, o))[:, None]
    return f
L.MATS["pelo"] = (0.72, 0.0)
L.BRILLO.update({"carne": 0.15, "cara": 0.15, "boca": 0.15})   # marca de piel en el canal rojo: el juego le da el tono de la persona y no el de la ropa (pesadillas-pinta.js)
