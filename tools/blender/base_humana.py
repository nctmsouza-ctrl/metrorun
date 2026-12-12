# Metrorunners · tools/blender/base_humana.py — base anatómica real para los personajes (v8).
# Usa la malla base humana de MakeHuman (hm08, CC0; ver tools/blender/base/LICENCIA.txt), guardada como derivado compacto en
# tools/blender/base/humano.npz (solo la piel del cuerpo, variantes femenina y masculina, y el centro de cada articulación).
#   cabeza_bm(fem)  -> bmesh de cabeza + orejas + cuello, calzada a las medidas de modelado del juego (las mismas contra las que
#                      se modelan máscaras y gafas: ojos z=1.4735, punta de la nariz (0, 0.0985, 1.447), mentón z≈1.367, coronilla 1.592...)
#   cuerpo_bm(fem)  -> bmesh del cuerpo entero puesto en la postura de armado del juego (brazos colgando rectos, huesos de L.HUESOS)
# Coordenadas: X = derecha del personaje, Y = frente, Z = arriba, metros (igual que personaje_lib.py).
import os, math
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import personaje_lib as L

_D = None
# medidas de modelado de la cabeza del juego (personajes.py: cabeza(), melena(), gafas.py, mascaras.py)
OJO_Z, NARIZ, MENTON_Z, CORONILLA_Z, NUCA_Y, CRANEO_X, CARA_Y = 1.4735, (0.0985, 1.447), 1.367, 1.592, -0.101, 0.0805, 0.086


def _datos():
    global _D
    if _D is None:
        d = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "base", "humano.npz"))
        _D = {k: d[k] for k in d.files}; _D["nombres"] = [str(n) for n in _D["juntas"]]
    return _D


def junta(sexo, nombre):
    D = _datos(); return Vector(D["j_" + sexo][D["nombres"].index(nombre)].tolist())


def _bm(V, caras, elige=None):
    """bmesh con las caras cuyos vértices cumplen 'elige' (máscara por vértice)"""
    bm = bmesh.new(); vs = {}
    for c in caras:
        q = [int(c[0]), int(c[1]), int(c[2])] + ([int(c[3])] if c[3] != c[2] else [])
        if elige is not None and not all(elige[i] for i in q): continue
        for i in q:
            if i not in vs: vs[i] = bm.verts.new(V[i].tolist())
        try: bm.faces.new([vs[i] for i in q])
        except ValueError: pass
    bm.normal_update(); return bm


def _suave(xs, ys, x, ancho=0.008, n=9):
    """mapa por tramos (xs -> ys) con las esquinas redondeadas: promedio del mapa lineal en una ventana"""
    return float(np.mean(np.interp(x + np.linspace(-ancho / 2, ancho / 2, n), xs, ys)))


def _mayor(bm):
    """deja solo el trozo conectado más grande (quita las bolsas internas: boca, cuencas)"""
    bm.verts.ensure_lookup_table(); visto = set(); mejor = []
    for v in bm.verts:
        if v.index in visto: continue
        pila = [v]; grupo = []; visto.add(v.index)
        while pila:
            a = pila.pop(); grupo.append(a)
            for e in a.link_edges:
                b = e.other_vert(a)
                if b.index not in visto: visto.add(b.index); pila.append(b)
        if len(grupo) > len(mejor): mejor = grupo
    q = set(mejor); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v not in q], context="VERTS"); return bm


def cabeza_bm(fem=True, cuello_r=0.055, voxel=0.0022, corte=1.318, medidas=None):
    """cabeza real (cráneo, mandíbula, orejas, nariz, labios) + cuello. Los ojos quedan cerrados (cuenca rellena): van bajo las gafas.
    medidas: dict opcional que se llena con los puntos de referencia medidos sobre la malla final."""
    D = _datos(); s = "f" if fem else "m"; V = D["v_" + s].astype(np.float64).copy()
    ojo = (junta(s, "l-eye") + junta(s, "r-eye")) / 2; ojx = abs(junta(s, "l-eye").x)
    ar = V[:, 2] > ojo.z - 0.215
    bm = _bm(V, D["caras"], ar); tr = BVHTree.FromBMesh(bm)
    # perfil del frente (rayos desde adelante por la línea media) para ubicar punta de la nariz y mentón
    perfil = []
    for k in range(-150, 5):
        z = ojo.z + k * 0.001; h = tr.ray_cast(Vector((0.0, 1.0, z)), Vector((0, -1, 0)), 2.0)
        if h[0] is not None: perfil.append((z, h[0].y))
    zn, yn = max(perfil, key=lambda q: q[1])                                    # punta de la nariz
    zm = min(z for z, y in perfil if y > yn - 0.055 and z < zn)                 # mentón: lo más bajo del frente de la cara
    cab = V[ar & (V[:, 2] > ojo.z - 0.06)]
    zc = cab[:, 2].max(); ynu = cab[cab[:, 2] > ojo.z - 0.03][:, 1].min()
    xo = np.abs(cab[cab[:, 2] > ojo.z + 0.025][:, 0]).max()                    # medio ancho del cráneo (sobre las orejas)
    cara = [y for z, y in perfil if (zm + 0.012 < z < zn - 0.022) or (ojo.z + 0.012 < z < ojo.z + 0.022)]; yc = sum(cara) / len(cara)   # plano de la cara: labios, mentón y puente
    zs = [zm - 1.0, zm, zn, ojo.z, zc, zc + 1.0]; zd = [MENTON_Z - 1.0, MENTON_Z, NARIZ[1], OJO_Z, CORONILLA_Z, CORONILLA_Z + 1.0]
    ky = (CARA_Y - NUCA_Y) / (yc - ynu); kx = CRANEO_X / xo; kn = (NARIZ[0] - CARA_Y) / ((yn - yc) * ky)
    def mapa(p):
        y = CARA_Y + (p.y - yc) * ky
        if y > CARA_Y: y = CARA_Y + (y - CARA_Y) * kn    # la nariz sobresale lo que mide la del juego
        x = p.x * kx
        if abs(x) > CRANEO_X - 0.002: x = math.copysign(CRANEO_X - 0.002 + (abs(x) - CRANEO_X + 0.002) * 0.6, x)   # orejas algo más pegadas (van bajo correas y elásticos)
        return Vector((x, y, _suave(zs, zd, p.z)))
    for v in bm.verts: v.co = mapa(v.co)
    # bajo la mandíbula la malla se abre hacia los trapecios: se ciñe a un cuello cilíndrico (lo que queda dentro del cuello de la ropa)
    ax, ay = cuello_r * 1.1, cuello_r * 1.12
    for v in bm.verts:
        w = L.ss(1.395, 1.34, v.co.z)
        if w <= 0: continue
        cyz = -0.016 + 0.01 * (v.co.z - 1.25) / 0.155; e = math.hypot(v.co.x / ax, (v.co.y - cyz) / ay)
        if e > 1 and v.co.y < 0.03 + 0.3 * (v.co.z - 1.3):   # (la papada y el frente de la mandíbula no se tocan)
            k = 1 + (1 / e - 1) * w; v.co.x *= k; v.co.y = cyz + (v.co.y - cyz) * k
    ojo_d = mapa(ojo); ojx *= kx
    # cuello: se corta bajo la mandíbula y sigue como un cilindro hasta dentro del cuello de la ropa
    bm.normal_update(); tr = BVHTree.FromBMesh(bm); ys = []; xs = []
    for a in range(24):
        d = Vector((math.cos(a * math.pi / 12), math.sin(a * math.pi / 12), 0)); h = tr.ray_cast(Vector((0, -0.01, corte)) + d * 0.5, -d, 1.0)
        if h[0] is not None: ys.append(h[0].y); xs.append(h[0].x)
    cy = (max(ys) + min(ys)) / 2 if ys else -0.01; ry = (max(ys) - min(ys)) / 2; rx = (max(xs) - min(xs)) / 2
    g = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, corte), plane_no=(0, 0, -1), clear_outer=True)
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    f = L.F(20); f.bm.free(); f.bm = bm
    # cuello: del ancho real bajo la mandíbula al radio del cuello de la ropa, apenas inclinado hacia adelante como el cuello real
    t = bmesh.new(); bmesh.ops.create_cone(t, cap_ends=True, segments=28, radius1=1, radius2=1, depth=1)
    for v in t.verts:
        u = v.co.z + 0.5; r0 = (cuello_r * 1.04, cuello_r); r1 = (min(rx, cuello_r * 1.16) * 0.985, min(ry, cuello_r * 1.2) * 0.985)
        v.co = Vector((v.co.x * (r0[0] + (r1[0] - r0[0]) * u), -0.016 + (cy + 0.016) * u + v.co.y * (r0[1] + (r1[1] - r0[1]) * u), 1.245 + (corte + 0.012 - 1.245) * u))
    f._une(t)
    for sx in (-1, 1):   # ojo cerrado: la cuenca se rellena con el volumen del globo bajo los párpados
        f.esf((sx * ojx, ojo_d.y + 0.0015, ojo_d.z), (0.0128, 0.0122, 0.0118))
    f.esf((0, ojo_d.y - 0.012, (NARIZ[1] + MENTON_Z) / 2 + 0.004), (0.02, 0.02, 0.024))   # relleno tras los labios (la bolsa de la boca)
    f.esf((0, -0.012, 1.49), (0.06, 0.07, 0.07))                                          # y dentro del cráneo
    out = L._evalua(f.bm, [("REMESH", dict(mode="VOXEL", voxel_size=voxel, adaptivity=0.0, use_smooth_shade=True))])
    _mayor(out); out.normal_update()
    if os.environ.get("CV_PERFIL"):
        tr = BVHTree.FromBMesh(out)
        print("PERFIL", [(round(1.36 + k * 0.002, 3), round((tr.ray_cast(Vector((0, 1, 1.36 + k * 0.002)), Vector((0, -1, 0)), 2)[0] or Vector((0, 0, 0))).y, 4)) for k in range(46)])
    if medidas is not None:
        tr = BVHTree.FromBMesh(out)
        def rayo(o, d):
            h = tr.ray_cast(Vector(o), Vector(d), 2.0); return h[0] if h[0] is not None else Vector((0, 0, 0))
        pf = [(1.34 + k * 0.001, rayo((0, 1, 1.34 + k * 0.001), (0, -1, 0)).y) for k in range(200)]
        zt, yt = max(pf, key=lambda q: q[1])
        medidas.update(nariz=(round(yt, 4), round(zt, 4)), puente_y=round(rayo((0, 1, 1.49), (0, -1, 0)).y, 4), ojo=(round(ojx, 4), round(rayo((ojx, 1, OJO_Z), (0, -1, 0)).y, 4), round(ojo_d.z, 4)),
                       boca_y=round(rayo((0, 1, 1.406), (0, -1, 0)).y, 4), menton_z=round(min(z for z, y in pf if y > yt - 0.05), 4), menton_y=round(max(y for z, y in pf if z < 1.385), 4),
                       coronilla=round(rayo((0, -0.006, 2), (0, 0, -1)).z, 4), nuca=round(rayo((0, -1, 1.49), (0, 1, 0)).y, 4),
                       oreja_x=round(max(rayo((1, -0.05 + 0.004 * k, 1.464 + dz), (-1, 0, 0)).x for k in range(18) for dz in (-0.015, 0, 0.015)), 4), craneo_x=round(max(rayo((1, -0.05 + 0.01 * k, 1.53), (-1, 0, 0)).x for k in range(9)), 4), sien_x=round(rayo((1, 0.03, 1.5), (-1, 0, 0)).x, 4),
                       cuello=(round(rayo((1, -0.012, 1.3), (-1, 0, 0)).x, 4), round(rayo((0, 1, 1.3), (0, -1, 0)).y, 4), round(rayo((0, -1, 1.3), (0, 1, 0)).y, 4)))
    return out


# ------------------------------------------------------------------ cuerpo entero en la postura de armado del juego
# hueso del juego -> articulación de MakeHuman en su extremo de arriba (lado izquierdo de MakeHuman = 'l-'; tras el espejo de X queda en -X = izquierda del juego)
_CADENAS = {"L": dict(sh="l-shoulder", el="l-elbow", wr="l-hand", th="l-upper-leg", kn="l-knee", an="l-ankle"),
            "R": dict(sh="r-shoulder", el="r-elbow", wr="r-hand", th="r-upper-leg", kn="r-knee", an="r-ankle")}


def cuerpo_bm(fem=True, cabeza=False):
    """cuerpo real puesto en la postura de armado: cada tramo (brazo, antebrazo, muslo, pierna, tronco) se lleva de su par de articulaciones
    de MakeHuman al par de huesos del juego (giro + estirado a lo largo + traslado), con mezcla suave por distancia a cada tramo.
    Sirve de molde anatómico (brazos desnudos, volumen bajo la ropa). cabeza=False: se corta en la base del cuello."""
    D = _datos(); s = "f" if fem else "m"; V = D["v_" + s].astype(np.float64); H = L.HUESOS
    def J(n): return np.array(junta(s, n))
    def G(n): return np.array(H[n][1], float)
    tramos = []   # (a_mh, b_mh, a_juego, b_juego)
    for n in ("L", "R"):
        c = _CADENAS[n]; sx = -1 if n == "L" else 1
        tramos += [(J(c["sh"]), J(c["el"]), G("sh" + n), G("el" + n)), (J(c["el"]), J(c["wr"]), G("el" + n), G("wr" + n)),
                   (J(c["wr"]), J(c["wr"]) + (J(c["wr"]) - J(c["el"])) * 0.8, G("wr" + n), G("wr" + n) + np.array((0, 0, -0.19))),
                   (J(c["th"]), J(c["kn"]), G("th" + n), G("kn" + n)), (J(c["kn"]), J(c["an"]), G("kn" + n), G("an" + n)),
                   (J(c["an"]), J(c["an"]) + np.array((0, 0, -0.09)), G("an" + n), G("an" + n) + np.array((0, 0, -0.09)))]
    pel = (J("l-upper-leg") + J("r-upper-leg")) / 2; hom = (J("l-shoulder") + J("r-shoulder")) / 2
    tramos += [(pel, hom, G("hips"), np.array((0, 0, H["shL"][1][2]))), (hom, J("head"), np.array((0, 0, H["shL"][1][2])), G("head"))]
    Ms = []; segs = []
    for a, b, ga, gb in tramos:
        d = Vector((b - a).tolist()); gd = Vector((gb - ga).tolist()); R = d.rotation_difference(gd).to_matrix()
        k = gd.length / max(d.length, 1e-6); u = np.array(gd.normalized())
        S = np.eye(3) + (k - 1) * np.outer(u, u)   # estira solo a lo largo del hueso: el grosor no cambia
        M = S @ np.array(R); Ms.append((M, ga - M @ a)); segs.append((a, b))
    W = np.zeros((len(V), len(segs)))
    for i, (a, b) in enumerate(segs):
        ab = b - a; t = np.clip(((V - a) @ ab) / (ab @ ab), 0, 1); dist = np.linalg.norm(V - (a + t[:, None] * ab), axis=1)
        W[:, i] = 1.0 / (dist ** 4 + 1e-8)
    W /= W.sum(1)[:, None]; out = np.zeros_like(V)
    for i, (M, t) in enumerate(Ms): out += W[:, i, None] * (V @ M.T + t)
    elige = None if cabeza else (out[:, 2] < H["neck"][1][2] + 0.05)
    return _bm(out, D["caras"], elige)


def brazo_bm(fem, s, hombro=None, codo=None, muneca=None, grosor=1.0, corte=0.742):
    """brazo real de un lado (s = -1 izquierdo, 1 derecho) puesto como lo espera mangas(): colgando recto, del hombro al puño del guante.
    Cada tramo (hombro-codo, codo-muñeca) se gira y se estira a lo largo hasta los puntos del juego, con mezcla suave en el codo.
    grosor: factor del grosor del brazo (1 = el de la malla base)."""
    D = _datos(); k = "f" if fem else "m"; V = D["v_" + k].astype(np.float64); n = "r" if s > 0 else "l"; AX = L.AX
    S, E, W = (np.array(junta(k, n + "-" + j)) for j in ("shoulder", "elbow", "hand"))
    gS = np.array(hombro or (s * 0.188, -0.002, 1.2)); gE = np.array(codo or (s * 0.204, -0.006, 0.958)); gW = np.array(muneca or (s * AX, 0.006, 0.722))
    bm = _bm(V, D["caras"], (V[:, 0] * s > S[0] * s - 0.05) & (V[:, 2] > W[2] - 0.06))
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(float(S[0]) - s * 0.03, 0, 0), plane_no=(-s, 0, 0), clear_outer=True)
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    def tramo(a, b, ga, gb):
        d = Vector((b - a).tolist()); gd = Vector((gb - ga).tolist()); R = np.array(d.rotation_difference(gd).to_matrix())
        u = np.array(gd.normalized()); St = grosor * np.eye(3) + (gd.length / d.length - grosor) * np.outer(u, u); M = St @ R
        return M, ga - M @ a
    (M1, t1), (M2, t2) = tramo(S, E, gS, gE), tramo(E, W, gE, gW)
    eje = (E - S) / np.linalg.norm(E - S) + (W - E) / np.linalg.norm(W - E); eje /= np.linalg.norm(eje)
    for v in bm.verts:
        p = np.array(v.co); w = L.ss(-0.035, 0.035, float((p - E) @ eje)); q = (M1 @ p + t1) * (1 - w) + (M2 @ p + t2) * w
        # lo que queda hacia el torso (axila, borde del pecho y de la espalda) se recoge dentro de la sisa: no debe asomar a través de la prenda
        m = L.ss(0.178, 0.15, s * q[0])
        if m > 0: q[1] = gS[1] + (q[1] - gS[1]) * (1 - 0.6 * m); q[0] = s * max(s * q[0], 0.138); q[2] = q[2] + (max(q[2], 1.13) - q[2]) * m
        v.co = Vector(q.tolist())
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, corte), plane_no=(0, 0, -1), clear_outer=True)
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    bm.normal_update(); return bm
