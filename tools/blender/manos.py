# Metrorunners · tools/blender/manos.py — LA mano del juego: anatómica (malla base de MakeHuman, CC0: base/LICENCIA.txt), con 15 huesos y un acabado
# por oficio. Un .glb por acabado (modelos/mano_<estilo>.glb) con la mano derecha; el juego la refleja para la izquierda, la tiñe y la pone en
# todos los cuerpos (js/juego/manos.js), así que cambiarla aquí las cambia todas sin volver a hornear a nadie.
# Uso: python tools/blender/manos.py modelos [estilo ...]      (y después npm run modelos)
# Marco: el de armado del personaje (personaje_lib.py): brazo colgando, muñeca en MUN, dedos hacia -Z, palma hacia -X, índice hacia +Y.
# Huesos: "wr" y f<dedo><falange> (dedo 1 = pulgar … 5 = meñique; falange 1 a 3). extras.ejes: eje de flexión de cada hueso (giro positivo = cerrar).
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix, noise
from mathutils.kdtree import KDTree
import personaje_lib as L
from personaje_lib import Parte, F, ss, mezcla, hexc, AX, H0, V as VX
import base_humana as BH

ESCALA = 0.9                              # la mano base es de un hombre de 1,75 m; el personaje mide 1,6
MUN = Vector((AX, 0.006, H0 - 3.5 * VX))  # centro de la muñeca (la altura es la del hueso wr)
CORTE = 0.052                             # cuánto antebrazo sigue sobre la muñeca: queda dentro de la manga
RAD = {1: (0.0125, 0.0105, 0.0098), 2: (0.0098, 0.0088, 0.0078), 3: (0.0098, 0.009, 0.008), 4: (0.0094, 0.0084, 0.0076), 5: (0.0084, 0.0074, 0.0066)}

# g: grosor del guante (m) · base: color claro y neutro (el juego lo tiñe) · palma/yema: refuerzos (color, material) · nud: protección de nudillos · correa · hilo
ESTILOS = {
    "piel": dict(g=0.0, mat="piel", base="#d9cbc3"),   # no más clara: el tinte solo oscurece, y uñas y palma tienen que quedar más claras que el dorso
    "cuero": dict(g=0.0013, mat="cuero", base="#e8e2da", palma=("#a89a8c", "cuero"), yema=("#a89a8c", "cuero"), nud="acolchado", correa=("#8a7c70", "cuero"), hilo="#fff6dc", arruga=0.0011),
    "obra": dict(g=0.0015, mat="tela", base="#e9e4d8", palma=("#9a8468", "cuero"), yema=("#9a8468", "cuero"), nud="concha", correa=("#4a4c50", "nailon"), hilo="#fff6dc", arruga=0.0010),
    "nitrilo": dict(g=0.0004, mat="nitrilo", base="#e4e8ea", arruga=0.0007),
    "tecnico": dict(g=0.0008, mat="nailon", base="#dcdfe3", palma=("#8d9196", "goma"), yema=("#8d9196", "goma"), nud="costilla", correa=("#6a6e74", "nailon"), hilo="#ffffff", arruga=0.0008),
    "pintor": dict(g=0.0012, mat="tela", base="#e4e4e4", palma=("#8c8f94", "goma"), yema=("#8c8f94", "goma"), nud="acolchado", correa=("#6a6c70", "nailon"), hilo="#ffffff", arruga=0.0011),
    "fino": dict(g=0.0007, mat="cuero", base="#dedcda", nud="costilla", correa=("#8d8a88", "cuero"), hilo="#c9c6c2", arruga=0.0009),
}


def _marco():
    """pasa puntos de humano.npz al marco del personaje, con la mano derecha colgando"""
    J = lambda k: np.array(BH.junta("m", k))
    w = J("r-hand"); a = J("r-finger-3-1") * 0.6 + J("r-finger-4-1") * 0.4 - w; a /= np.linalg.norm(a)
    l = J("r-finger-2-1") - J("r-finger-5-1"); l -= a * (l @ a); l /= np.linalg.norm(l)
    M = np.stack([np.cross(a, l), l, -a])                       # filas: hacia el dorso (+X), índice (+Y), codo (+Z)
    return lambda P: (np.asarray(P) - w) @ M.T * ESCALA + np.array(MUN)


def mano_base():
    """malla y articulaciones de la mano derecha en el marco del personaje"""
    D = BH._datos(); V = D["v_m"].astype(np.float64); J = lambda k: np.array(BH.junta("m", k))
    w = J("r-hand"); pone = _marco()
    P = pone(V); cerca = (np.linalg.norm(V - w, axis=1) < 0.3) & (P[:, 2] < MUN.z + CORTE)
    bm = BH._bm(P, D["caras"], cerca); bm.verts.index_update(); bm = BH._mayor(bm); bm.verts.index_update()
    JN = {(d, f): Vector(pone(J("r-finger-%d-%d" % (d, f)))) for d in range(1, 6) for f in range(1, 5)}
    return bm, JN


def ejes(JN):
    """eje de flexión de cada falange: girar en positivo cierra el dedo"""
    E = {}
    for d in range(1, 6):
        for f in range(1, 4):
            b = (JN[d, f + 1] - JN[d, f]).normalized()
            if d == 1: p = (JN[1, 4] - JN[1, 3]).normalized() - (JN[1, 3] - JN[1, 2]).normalized() + Vector((-0.12, -0.1, 0))   # la yema del pulgar mira hacia donde ya viene doblado
            else: p = Vector((-1, (0, 0, -0.1, 0.0, 0.1, 0.2)[d], 0))                                                          # los dedos convergen hacia la base del pulgar
            E[d, f] = b.cross((p - b * p.dot(b)).normalized()).normalized()
    return E


def pesos(bm, JN):
    """pesos por calor (Blender) con el esqueleto de la mano, alisados; devuelve una función punto -> {hueso: peso}"""
    me = bpy.data.meshes.new("m"); bm.to_mesh(me); ob = bpy.data.objects.new("m", me); esc = bpy.context.scene.collection; esc.objects.link(ob)
    ar = bpy.data.armatures.new("a"); ao = bpy.data.objects.new("a", ar); esc.objects.link(ao)
    K = 10.0                                                     # el reparto por calor falla en mallas muy chicas: se agranda
    ob.data.transform(Matrix.Scale(K, 4)); bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode="EDIT")
    def h(n, a, b): e = ar.edit_bones.new(n); e.head = a * K; e.tail = b * K
    h("wr", MUN + Vector((0, 0, CORTE)), MUN)
    for d in range(1, 6):
        if d > 1: h("wr%d" % d, MUN * 0.8 + JN[d, 1] * 0.2, JN[d, 1])     # metacarpos: se suman a la muñeca
        for f in range(1, 4): h("f%d%d" % (d, f), JN[d, f], JN[d, f + 1])
    bpy.ops.object.mode_set(mode="OBJECT"); ob.select_set(True); ao.select_set(True); bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    nom = [g.name for g in ob.vertex_groups]; n = len(me.vertices); W = np.zeros((n, len(L.ORDEN)))
    for v in me.vertices:
        for g in v.groups: q = nom[g.group]; W[v.index, L.ORDEN.index("wr" if q.startswith("wr") else q)] += g.weight
    if (W.sum(1) < 1e-4).any(): raise RuntimeError("el reparto de pesos dejó vértices sueltos: %d" % (W.sum(1) < 1e-4).sum())
    W /= W.sum(1)[:, None]; bm.verts.ensure_lookup_table(); vec = [[e.other_vert(v).index for e in v.link_edges] for v in bm.verts]
    for _ in range(2): W = np.array([W[i] * 0.5 + W[vec[i]].mean(0) * 0.5 for i in range(n)])
    kd = KDTree(n)
    for v in bm.verts: kd.insert(v.co, v.index)
    kd.balance(); bpy.data.objects.remove(ob); bpy.data.objects.remove(ao)
    def regla(p):
        q = kd.find_n(p, 3); s = [1 / (x[2] + 1e-5) for x in q]; w = sum(W[x[1]] * k for x, k in zip(q, s)) / sum(s)
        return {L.ORDEN[i]: float(w[i]) for i in np.argsort(-w)[:4] if w[i] > 0.01} or {"wr": 1.0}
    return regla


def foto_piel():
    """la piel de una mano de verdad (base/mano_foto.npz): función punto -> color partido por el del dorso"""
    from mathutils.bvhtree import BVHTree
    D = BH._datos(); M = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "base", "mano_foto.npz")); uv, im = M["uv"], M["img"].astype(np.float32) / 255; H, W = im.shape[:2]
    es = np.flatnonzero(~np.isnan(uv[:, 0, 0])); C = D["caras"][es]; T = np.concatenate([C[:, [0, 1, 2]], C[:, [0, 2, 3]]]); U = np.concatenate([uv[es][:, [0, 1, 2]], uv[es][:, [0, 2, 3]]])
    bien = T[:, 1] != T[:, 2]; T, U = T[bien], U[bien]; P = _marco()(D["v_m"].astype(np.float64)); arbol = BVHTree.FromPolygons([tuple(p) for p in P], [tuple(map(int, t)) for t in T]); dor = np.array([0.745, 0.500, 0.361])
    def f(p):
        q, _, i, _ = arbol.find_nearest(p); a, b, c = (P[k] for k in T[i]); x, y, z = b - a, c - a, np.array(q) - a
        A, B, G, d, e = x @ x, x @ y, y @ y, z @ x, z @ y; n = A * G - B * B or 1e-12; v, w = (G * d - B * e) / n, (A * e - B * d) / n
        s = U[i][0] * (1 - v - w) + U[i][1] * v + U[i][2] * w; X, Y = min(max(s[0] * W - 0.5, 0), W - 1.001), min(max(s[1] * H - 0.5, 0), H - 1.001); j, k = int(X), int(Y); X -= j; Y -= k
        return ((im[k, j] * (1 - X) + im[k, j + 1] * X) * (1 - Y) + (im[k + 1, j] * (1 - X) + im[k + 1, j + 1] * X) * Y) / dor
    return f


class Zonas:
    """qué hay en cada punto de la mano: dedo, distancia a la punta, costado, dorso o palma"""
    def __init__(s, JN, E):
        s.JN, s.E = JN, E; s.nud = {d: JN[d, 1] for d in range(2, 6)}
        s.lar = {d: [(JN[d, f + 1] - JN[d, f]).length for f in range(1, 4)] for d in range(1, 6)}
    def dedo(s, p):
        """(dedo, falange 0-2.99, metros hasta la punta, u: hacia la palma +1 / dorso -1, lat: costado -1..1, distancia al eje en radios)"""
        m = None
        for d in range(1, 6):
            for f in range(1, 4):
                a, b = s.JN[d, f], s.JN[d, f + 1]; ab = b - a; t = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared)); q = p - a - ab * t; e = q.length / RAD[d][f - 1]
                if m is None or e < m[0]: m = (e, d, f, t, q, ab)
        e, d, f, t, q, ab = m; ab = ab.normalized(); pal = s.E[d, f].cross(ab); n = max(q.length, 1e-6)
        resta = s.lar[d][f - 1] * (1 - t) + sum(s.lar[d][f:]) + (0.0 if f < 3 or t < 1 else -max(0.0, q.dot(ab)))
        k = f - 1 + min(t, 0.999); j = round(k)
        if 1 <= j <= 2:   # por fuera del codo de un dedo doblado, el punto más cercano es siempre la articulación: ahí se mide a lo largo de la bisectriz, o el pliegue sale como una franja pareja de borde duro
            J = s.JN[d, j + 1]; u = (J - s.JN[d, j]).normalized(); v = (s.JN[d, j + 2] - J).normalized(); k += (j + (p - J).dot((u + v).normalized()) / s.lar[d][f - 1] - k) * (1 - ss(0.2, 0.4, abs(k - j)))
        return d, k, resta, q.dot(pal) / n, q.dot(s.E[d, f]) / n, e


def hacer(estilo, salida):
    bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear(); L.TEXTURA = 1024
    L.MATS.setdefault("nitrilo", (0.36, 0.0)); import guantes  # noqa: F401  (registra el nitrilo y el velcro)
    S = ESTILOS[estilo]; bm, JN = mano_base(); E = ejes(JN); Z = Zonas(JN, E)
    L.HUESOS = {"wr": (None, tuple(MUN))}
    for d in range(1, 6):
        for f in range(1, 4): L.HUESOS["f%d%d" % (d, f)] = ("wr" if f == 1 else "f%d%d" % (d, f - 1), tuple(JN[d, f]))
    L.ORDEN = list(L.HUESOS); regla = pesos(bm, JN); g = S["g"]; piel = estilo == "piel"; hilo = S.get("hilo"); ar = S.get("arruga", 0)
    zm = MUN.z
    def protec(p):   # protección de cada nudillo: 0 lejos, 1 en el centro
        r = 0.0
        for d in range(2, 6):
            c = Z.nud[d] + Vector((0.010 + g, 0, 0.001)); k = math.sqrt(((p.x - c.x) / 0.016) ** 2 + ((p.y - c.y) / 0.0092) ** 2 + ((p.z - c.z) / 0.0135) ** 2); r = max(r, 1 - k)
        return r
    if g:   # el guante engruesa la mano y borra uñas y tendones
        bm.normal_update(); d0 = {v: v.normal.copy() for v in bm.verts}
        for v in bm.verts:
            v.co += d0[v] * g
        for _ in range(3 if g > 0.0006 else 1):
            q = {v: sum((e.other_vert(v).co for e in v.link_edges), Vector()) / len(v.link_edges) for v in bm.verts if not v.is_boundary}
            for v, c in q.items(): v.co = v.co.lerp(c, 0.35)
        for v in bm.verts: v.co += d0[v] * g * 0.5
    if S.get("nud") in ("acolchado", "concha"):
        bm.normal_update()
        for v in bm.verts:
            if v.normal.x > 0.2: v.co += Vector((1, 0, 0)) * 0.0034 * ss(0.0, 0.45, protec(v.co))
    # malla fina: subdividida, con pliegues, costuras y refuerzos en relieve
    alta = L._evalua(bm.copy(), [("SUBSURF", dict(levels=3, render_levels=3))]); alta.normal_update()
    def una(res, u, lat):   # uña: 1 al centro, 0 en el borde, negativo afuera
        a = max(abs(res - 0.0068) / 0.0066, abs(lat) / 0.74); return 1 - a if u < -0.35 else -1
    def pliegue(p):   # quiebres del guante: angostos, en diagonal, que nacen y mueren
        w = p.z * 120 + p.y * 46 * noise.noise(p * 14)   # atraviesan la mano, con algo de caída hacia un lado
        q = Vector((p.x * 14, p.y * 17, w)); a = max(0.0, 1 - abs(noise.noise(q)) * 4.0); hay = ss(-0.05, 0.4, noise.noise(p * 30 + Vector((9, 2, 4))))
        return ar * -0.9 * a * a * hay
    def vena(p):
        z = (zm - p.z); m = 0.0
        for y0, a, s in ((0.004, 0.006, 1.0), (-0.012, 0.005, 2.6), (0.018, 0.004, 4.1)):
            y = MUN.y + y0 * (1 + z * 6) + a * math.sin(z * 75 + s) + 0.002 * noise.noise(Vector((z * 60, s, 0))); m = max(m, math.exp(-((p.y - y) / 0.0013) ** 2) * ss(-0.03, 0.0, z) * ss(0.075, 0.055, z))
        return m
    def relieve(p, n):
        d, f, res, u, lat, e = Z.dedo(p); k = 0.0; enD = e < 1.9 and p.z < Z.nud[3].z - 0.004 or d == 1 and e < 1.5 and f > 0.6
        dorso = u < -0.2 if enD else n.x > 0.2
        if enD:
            j = round(f); w = math.exp(-((f - j) / 0.15) ** 2) if 1 <= j <= 2 else 0.0
            if piel:
                if dorso: k += 0.0005 * w - 0.00085 * w * (0.5 + 0.5 * math.sin((f - j) * 62 + 2.5 * noise.noise(p * 150))) ** 2       # arrugas del dorso del dedo
                else: k -= 0.0009 * sum(math.exp(-((f - j - o) / 0.022) ** 2) for o in (-0.035, 0.045)) if 1 <= j <= 2 else 0.0   # pliegues de la palma
            else:
                k += ar * w * math.sin((f - j) * 48 + 2.2 * noise.noise(p * 110)) * (0.55 if dorso else 1.0)
                if hilo: k -= 0.0005 * math.exp(-((abs(lat) - 0.86) / 0.06) ** 2) * (d > 1)                             # costura por los costados
                if S.get("yema"): k -= 0.0005 * math.exp(-((res - 0.019) / 0.0011) ** 2) - 0.0002 * (res < 0.019)
                un = una(res, u, lat)
                if un > 0: k += 0.00045 * ss(0.0, 0.35, un)                                                         # la uña sobresale y tiene su surco alrededor
                elif un > -0.28: k -= 0.0005 * ss(-0.28, -0.06, un)
        else:
            if piel and n.x > 0.05:   # dorso: tendones hacia cada nudillo, venas que serpentean entre ellos y piel floja
                q = ss(0.05, 0.4, n.x); k -= 0.0002 * abs(noise.noise(Vector((p.x * 60, p.y * 260, p.z * 70))))
                for d2 in range(2, 6):
                    c = Z.nud[d2]; t = (zm - p.z) / (zm - c.z)
                    if -0.1 < t < 1.1: k += q * 0.0008 * math.exp(-((p.y - (MUN.y + (c.y - MUN.y) * (0.25 + 0.75 * t))) / 0.0021) ** 2) * ss(-0.1, 0.25, t) * ss(1.1, 0.8, t)
                    k += q * 0.0008 * math.exp(-((p.y - c.y) / 0.006) ** 2 - ((p.z - c.z) / 0.006) ** 2)
                k += q * 0.00055 * vena(p)
            elif not piel:
                k += ar * 0.7 * noise.noise(Vector((p.x * 40, p.y * 50, p.z * 170))) + pliegue(p)
                if estilo in ("nitrilo", "fino") and n.x > 0.05:   # guante delgado: se marcan los tendones
                    for d2 in range(2, 6):
                        c = Z.nud[d2]; t = (zm - p.z) / (zm - c.z); k += 0.0005 * math.exp(-((p.y - (MUN.y + (c.y - MUN.y) * (0.25 + 0.75 * t))) / 0.0024) ** 2) * ss(0.05, 0.3, t) * ss(1.1, 0.8, t)
            if hilo and n.x > 0.2:
                for dy in (-0.5, 0.5): k -= 0.0005 * math.exp(-((p.y - (Z.nud[3].y + Z.nud[4].y) / 2 - dy * 0.028) / 0.0011) ** 2) * ss(zm - 0.02, zm - 0.035, p.z)   # nervaduras del dorso
        if S.get("nud") in ("acolchado", "concha"): k -= 0.0007 * math.exp(-((protec(p) - 0.08) / 0.05) ** 2) * (n.x > 0)
        if S.get("nud") == "costilla" and n.x > 0.1:
            for d2 in range(2, 6):
                c = Z.nud[d2]; k += 0.0013 * math.exp(-((p.y - c.y - (c.y - 0.01) * 0.0) / 0.0028) ** 2) * ss(c.z - 0.006, c.z + 0.002, p.z) * ss(c.z + 0.045, c.z + 0.03, p.z)
        if not piel: k += ar * 1.6 * math.sin(p.z * 560 + 3 * noise.noise(p * 60)) * ss(zm - 0.018, zm - 0.006, p.z) * ss(zm + 0.018, zm + 0.006, p.z)   # la muñeca se arruga
        return k + (0.00006 if piel else 0.0001) * noise.noise(p * 620)
    for v in alta.verts: v.co += v.normal * relieve(v.co, v.normal)
    bmesh.ops.triangulate(alta, faces=alta.faces[:]); alta.normal_update()
    base = hexc(S["base"]); foto = foto_piel() if piel else None
    def color(p, n):
        d, f, res, u, lat, e = Z.dedo(p); enD = e < 1.9 and p.z < Z.nud[3].z - 0.004 or d == 1 and e < 1.5 and f > 0.6; c, m = base, S["mat"]
        if piel:
            j = round(f); r = 0.0
            if enD: r = 0.45 * ss(0.016, 0.004, res) + (0.8 * math.exp(-((f - j) / 0.13) ** 2) if 1 <= j <= 2 and u < 0.2 else 0)
            r = max(r, 0.75 * ss(0.0, 0.5, protec(p))); pal = ss(-0.1, 0.5, u) if enD else ss(0.1, -0.5, n.x)
            c = [min(1.0, x * min(1.45, max(0.3, float(y))) ** 0.85) for x, y in zip(base[:3], foto(p))]; c = mezcla(c, "#b9705c", 0.22 * r); c = mezcla(c, "#f6dccd", 0.30 * pal)
            if enD and 1 <= j <= 2 and u < 0: c = mezcla(c, "#7a4a3c", 0.4 * math.exp(-((f - j) / 0.1) ** 2) * (0.5 + 0.5 * math.sin((f - j) * 62 + 2.5 * noise.noise(p * 150))) ** 2)
            if not enD and n.x > 0.1: c = mezcla(c, "#8a8290", 0.38 * vena(p))                                          # sangre azulada bajo la piel
            c = mezcla(c, "#5a4a3c", 0.28 * ss(0.15, 0.6, noise.noise(p * 24 + Vector((4, 1, 7)))) + 0.03)                 # mugre
            un = una(res, u, lat) if enD else -1
            if un > 0:                                                                                                # uña, con la punta más clara y tierra en el borde
                c = mezcla("#ffe6da", "#f7ead8", ss(0.0026, 0.0016, res)); c = mezcla(c, "#6b5a4a", 0.7 * ss(0.0011, 0.0003, res)); c = mezcla(c, "#fff4ea", 0.6 * ss(0.0108, 0.0122, res)); m = "silicona"
            elif un > -0.2: c = mezcla(c, "#7a4236", 0.65)
            return (*c[:3], m)
        punt = math.sin((res if enD else p.y + p.z) * 2100) > -0.2
        if enD:
            if S.get("yema") and (res < 0.019 or (u > 0.25 and S["palma"])): c, m = hexc(S["yema"][0]), S["yema"][1]
            if hilo:
                if abs(abs(lat) - 0.86) < 0.035: c = mezcla(c, "#000000", 0.45)
                elif abs(abs(lat) - 0.74) < 0.035 and punt and u < 0 and d > 1: c = hexc(hilo)
            j = round(f)
            if 1 <= j <= 2: c = mezcla(c, "#1a1512", 0.25 * math.exp(-((f - j) / 0.05) ** 2))
        elif S.get("palma") and n.x < -0.25 and p.z < zm - 0.02: c, m = hexc(S["palma"][0]), S["palma"][1]
        q = protec(p) if n.x > 0 else 0
        if S.get("nud") == "concha" and q > 0.12: c, m = hexc("#3a3d42"), "goma"
        elif S.get("nud") == "acolchado" and q > 0.1: c = mezcla(c, "#000000", 0.12)
        if S.get("nud") in ("concha", "acolchado") and 0.03 < q < 0.12: c = mezcla(c, "#000000", 0.4)
        elif hilo and S.get("nud") == "acolchado" and 0.15 < q < 0.2 and punt: c = hexc(hilo)
        roce = max(ss(0.12, 0.6, protec(p)) if n.x > 0.2 else 0.0, 0.8 * math.exp(-((f - round(f)) / 0.12) ** 2) if enD and 1 <= round(f) <= 2 and u < -0.3 else 0.0)
        if m not in ("goma", "metal"): c = mezcla(c, "#ffffff" if estilo != "nitrilo" else "#ffe2d2", (0.3 + 0.25 * noise.noise(p * 160)) * roce)   # nudillos rozados; en el de nitrilo, estirado, se adivina la piel
        c = mezcla(c, "#2a241e", min(0.22, 200 * max(0.0, -pliegue(p))) if not enD else 0.0)                              # tierra en los quiebres
        c = mezcla(c, "#4a4038", 0.42 * ss(0.05, 0.55, noise.noise(p * 21 + Vector((1, 5, 3)))) + 0.25 * ss(0.02, 0.0, res) * enD)   # mugre y yemas usadas
        return (*c[:3], m)
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.normal_update()
    pt = Parte("mano", bm, color, regla, True, S["mat"], alta, 1.0); pt.rayo = 0.006; L.PARTES.append(pt)
    fijo = L.r_fijo("wr"); r = 0.031 + g
    if not piel:   # puño: borde vuelto dentro de la manga y correa con su cierre
        ver = [v.co for v in bm.verts if abs(v.co.z - zm - 0.012) < 0.006]; cx = sum(v.x for v in ver) / len(ver); cy = sum(v.y for v in ver) / len(ver)
        rx = max(abs(v.x - cx) for v in ver); ry = max(abs(v.y - cy) for v in ver)
        if S.get("correa"):
            co, cm = S["correa"]; q = F(10)
            q.toro((0, 0, 0), 0.03, 0.0019, None, (1, 1, 4.2), n=30, m=6)
            for v in q.bm.verts: v.co = Vector((cx + v.co.x * (rx + 0.0016) / 0.03, cy + v.co.y * (ry + 0.0016) / 0.03, zm + 0.012 + v.co.z))
            L.duro("correa", q, co, fijo, liso=True, mat=cm)
            L.duro("lengua", F(8).caja((cx + rx + 0.0036, cy + 0.003, zm + 0.012), (0.0034, 0.026, 0.0165), 0.0014), mezcla(co, "#ffffff", 0.1), fijo, mat="nailon" if cm == "nailon" else cm)
    ex = {"mun": list(MUN), "ejes": {k: [round(c, 4) for c in (E[int(k[1]), int(k[2])].x, E[int(k[1]), int(k[2])].z, -E[int(k[1]), int(k[2])].y)] for k in L.ORDEN if k != "wr"},
          "huesos": {k: [round(c, 5) for c in (L.HUESOS[k][1][0], L.HUESOS[k][1][2], -L.HUESOS[k][1][1])] for k in L.ORDEN},
          "puntas": {str(d): [round(c, 5) for c in (JN[d, 4].x, JN[d, 4].z, -JN[d, 4].y)] for d in range(1, 6)}}
    L.LADOS = {"color": 1024, "relieve": 1024, "material": 512}
    return L.terminar(os.path.join(salida, "mano_%s.glb" % estilo), extras=ex, alcance=0.05, desgaste=0.12)


if __name__ == "__main__":
    a = sys.argv[1:]
    for e in a[1:] or ESTILOS: hacer(e, os.path.abspath(a[0]))
