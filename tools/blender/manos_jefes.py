# Metrorunners · tools/blender/manos_jefes.py — las manos de los jefes que agarran: Ariete, Ahogado y Sudario. Parten de la misma mano anatómica de manos.py
# (malla base CC0 de MakeHuman) y se deforman hueso por hueso: largo y grosor de cada falange, nudillos, tendones, uñas o garras y lo que les tapa la muñeca.
# Traen los mismos 15 huesos, así que cierran los dedos sobre lo que toman (js/juego/manos-jefes.js, que las cuelga de la muñeca de cada uno).
# Uso: python tools/blender/manos_jefes.py modelos [ariete ahogado sudario]      (y después npm run modelos). TEX=256: prueba rápida
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, random
from mathutils import Vector, noise
from mathutils.kdtree import KDTree
import personaje_lib as L
from personaje_lib import Parte, F, ss, mezcla, hexc
import manos as M

MUN = M.MUN
TRIS = 6000                                # por mano, sin las uñas ni lo que lleva en la muñeca
# largo: por dedo (pulgar a meñique) · grueso: por falange · nudo: cuánto sobresale cada articulación · palma: (ancho, grosor)
JEFES = {
    "ariete": dict(largo=(1.0, 0.98, 0.98, 0.98, 1.0), grueso=(1.42, 1.38, 1.3), nudo=0.0042, palma=(1.12, 1.3), tendon=0.0016, vena=0.0011, flaco=0.0,
                   base="#a5705c", oscuro="#4c2a26", rojo="#7c2b22", punta="#6a3a30", hasta=0.03, una="#b39b6c", garra=0.009, brillo="piel"),
    "ahogado": dict(largo=(1.12, 1.2, 1.2, 1.2, 1.25), grueso=(1.08, 1.0, 0.98), nudo=0.0024, palma=(1.02, 1.0), tendon=0.0013, vena=0.0009, flaco=0.0008,
                    base="#5d6a78", oscuro="#2c3448", rojo="#4a3f5c", punta="#262b3c", hasta=0.075, una="#8b8a68", garra=0.02, brillo="mojada", tela=0.6),
    "sudario": dict(largo=(1.5, 1.85, 1.85, 1.85, 1.9), grueso=(0.92, 0.86, 0.8), nudo=0.0021, palma=(0.92, 0.84), tendon=0.0022, vena=0.0008, flaco=0.0008,
                    base="#6f686b", oscuro="#2e2833", rojo="#4c3843", punta="#131016", hasta=0.15, una="#191519", garra=0.027, brillo="piel"),
}


def estira(bm, JN, regla, S):
    """cada falange crece a lo largo y a lo ancho desde su articulación; devuelve las articulaciones nuevas y los pesos de cada vértice"""
    N = {(d, 1): JN[d, 1].copy() for d in range(1, 6)}; pa, pg = S["palma"]
    palma = lambda p: MUN + Vector(((p.x - MUN.x) * pg, (p.y - MUN.y) * pa, p.z - MUN.z)) if p.z < MUN.z else p.copy()
    for d in range(1, 6): N[d, 1] = palma(JN[d, 1])
    for d in range(1, 6):
        for f in range(1, 4): N[d, f + 1] = N[d, f] + (JN[d, f + 1] - JN[d, f]) * S["largo"][d - 1]
    W = [regla(v.co) for v in bm.verts]
    for v, w in zip(bm.verts, W):
        o = Vector()
        for h, k in w.items():
            if h == "wr": q = palma(v.co)
            else:
                d, f = int(h[1]), int(h[2]); a = JN[d, f]; b = (JN[d, f + 1] - a).normalized(); r = v.co - a; t = r.dot(b); q = N[d, f] + b * t * S["largo"][d - 1] + (r - b * t) * S["grueso"][f - 1]
            o += q * k
        v.co = o
    return N, W


def garra(JN, E, d, S):
    """uña larga: sale de la yema por el dorso, sigue al dedo y se curva hacia la palma"""
    a, b = JN[d, 3], JN[d, 4]; ej = (b - a).normalized(); pal = E[d, 3].cross(ej).normalized(); lat = E[d, 3]; r = M.RAD[d][2] * S["grueso"][2]; lar = S["garra"] * (1.0 if d > 1 else 0.8); bm = bmesh.new(); an = []
    corta = lar < 0.012; n, m = 7, 8; rnd = random.Random(d * 7)
    for i in range(n + 1):
        t = i / n; c = b - ej * (0.011 * (1 - t) - lar * t) - pal * (r * 0.72 * (1 - 0.45 * t)) + pal * (0.45 * lar * t * t if not corta else 0); w = r * (0.78 if corta else 0.62) * (1 - (0.12 if corta else 0.93) * t ** 1.6); h = r * 0.24 * (1 - 0.6 * t)
        if corta and i == n: c += ej * rnd.uniform(-0.002, 0.001)
        an.append([bm.verts.new(c + lat * (w * math.cos(k * math.tau / m)) - pal * (h * math.sin(k * math.tau / m) + (0.35 * w * (1 - math.cos(k * math.tau / m) ** 2) if math.sin(k * math.tau / m) > 0 else 0))) for k in range(m)])
    for A, B in zip(an, an[1:]):
        for k in range(m): bm.faces.new((A[k], A[(k + 1) % m], B[(k + 1) % m], B[k]))
    bm.faces.new(an[0][::-1]); bm.faces.new(an[-1]); return bm


def barre(pts, r, m=6):
    """tubo barrido por los puntos, con pocas caras"""
    bm = bmesh.new(); P = [Vector(p) for p in pts]; rs = r if isinstance(r, list) else [r] * len(P); an = []; u = None
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = (t.orthogonal() if u is None else u - t * u.dot(t)).normalized(); w = t.cross(u)
        an.append([bm.verts.new(p + (u * math.cos(k * math.tau / m) + w * math.sin(k * math.tau / m)) * rs[i]) for k in range(m)])
    for A, B in zip(an, an[1:]):
        for k in range(m): bm.faces.new((A[k], A[(k + 1) % m], B[(k + 1) % m], B[k]))
    bm.faces.new(an[0][::-1]); bm.faces.new(an[-1]); return bm


def hacer(jefe, salida):
    bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear(); L.TEXTURA = int(os.environ.get("TEX", 1024)); L.MATS.update({"mojada": (0.3, 0.0), "fierro": (0.62, 0.7), "plasticoS": (0.3, 0.0), "una": (0.34, 0.0)})
    S = JEFES[jefe]; bm, J0 = M.mano_base(); E = M.ejes(J0)
    L.HUESOS = {"wr": (None, tuple(MUN))}
    for d in range(1, 6):
        for f in range(1, 4): L.HUESOS["f%d%d" % (d, f)] = ("wr" if f == 1 else "f%d%d" % (d, f - 1), tuple(J0[d, f]))
    L.ORDEN = list(L.HUESOS); regla0 = M.pesos(bm, J0); bm.verts.ensure_lookup_table(); JN, W = estira(bm, J0, regla0, S)
    for d in range(1, 6):
        for f in range(1, 4): L.HUESOS["f%d%d" % (d, f)] = (L.HUESOS["f%d%d" % (d, f)][0], tuple(JN[d, f]))
    kd = KDTree(len(bm.verts))
    for v in bm.verts: kd.insert(v.co, v.index)
    kd.balance()
    def regla(p):
        o = {}
        for _, i, dist in kd.find_n(p, 3):
            k = 1 / (dist + 2e-4)
            for h, w in W[i].items(): o[h] = o.get(h, 0) + w * k
        t = sum(o.values()); return {h: w / t for h, w in o.items() if w / t > 0.01}
    Z = M.Zonas(JN, E); zm = MUN.z; nz = noise.noise
    # la malla del juego: una subdivisión, y en ella las formas grandes (nudillos, huesos, membrana)
    bm = L._evalua(bm, [("SUBSURF", dict(levels=1, render_levels=1))]); bm.normal_update()
    def zona(p, n):
        d, f, res, u, lat, e = Z.dedo(p); e /= S["grueso"][min(2, int(f))]; enD = e < 1.9 and p.z < Z.nud[3].z - 0.002 or d == 1 and e < 1.6 and f > 0.6
        return d, f, res, u, lat, e, enD
    def forma(p, n):
        d, f, res, u, lat, e, enD = zona(p, n); k = 0.0
        if enD:
            j = round(f)
            if 1 <= j <= 2: k += S["nudo"] * math.exp(-((f - j) / 0.17) ** 2) * (1.0 if u < 0.2 else 0.3)
            m = f - int(f); k -= S["flaco"] * math.sin(math.pi * m)                                             # entre nudo y nudo se le pega la piel al hueso
            if u > 0.2 and f > 2.2: k += 0.0012 * math.exp(-((f - 2.62) / 0.2) ** 2)                              # yema
        elif n.x > 0.1:
            for q in range(2, 6):
                c = Z.nud[q]; k += S["nudo"] * 1.25 * math.exp(-((p.y - c.y) / 0.0075) ** 2 - ((p.z - c.z) / 0.011) ** 2)
                t = max(0, min(1, (p.z - c.z) / (zm - 0.012 - c.z))); y = c.y + (MUN.y * 0.6 + c.y * 0.4 - c.y) * t; k += S["tendon"] * math.exp(-((p.y - y) / 0.0036) ** 2) * ss(-0.05, 0.12, t) * ss(1.0, 0.7, t)   # tendones en abanico
                k -= S["tendon"] * 0.9 * math.exp(-((p.y - y - 0.0095) / 0.0042) ** 2) * ss(0.0, 0.2, t) * ss(0.95, 0.6, t)
        return k
    D = [(v, v.normal * forma(v.co, v.normal)) for v in bm.verts]
    for v, q in D: v.co += q
    if S.get("tela"):   # membrana entre los dedos: los costados se juntan cerca de la base
        for v in bm.verts:
            d, f, res, u, lat, e, enD = zona(v.co, v.normal)
            if enD and d > 1 and f < 0.95 and abs(lat) > 0.55:
                o = d - 1 if lat * E[d, 1].y > 0 else d + 1; o = o if 2 <= o <= 5 else None
                if o:
                    a = JN[o, 1].lerp(JN[o, 2], min(1, f)); v.co = v.co.lerp(Vector((v.co.x, (a.y + JN[d, 1].lerp(JN[d, 2], min(1, f)).y) / 2, v.co.z)), S["tela"] * ss(0.95, 0.15, f) * ss(0.55, 0.85, abs(lat)))
    bm.normal_update()
    alta = L._evalua(bm.copy(), [("SUBSURF", dict(levels=2, render_levels=2))]); alta.normal_update()
    arr = {"ariete": 0.8, "ahogado": 1.7, "sudario": 1.1}[jefe]
    def vena(p): return max(0.0, 1 - abs(nz(Vector((p.y * 55, p.z * 26, p.x * 20 + 3))) ) / 0.07)
    def relieve(p, n):
        d, f, res, u, lat, e, enD = zona(p, n); k = 0.0; dorso = u < -0.1 if enD else n.x > 0.1
        if enD:
            j = round(f); w = math.exp(-((f - j) / 0.17) ** 2) if 1 <= j <= 2 else 0.0
            if dorso: k -= arr * 0.0007 * w * (0.5 + 0.5 * math.sin((f - j) * 70 + 3 * nz(p * 120)))
            else: k -= arr * 0.0011 * sum(math.exp(-((f - j - o) / 0.02) ** 2) for o in (-0.05, 0.0, 0.06)) if 1 <= j <= 2 else 0.0
            if jefe == "ahogado": k -= 0.0006 * max(0, math.sin((lat * 9 + 2.5 * nz(p * 90)) )) * (0.4 + 0.6 * ss(0.05, 0.01, res))   # dedos de haber estado mucho rato en el agua
        else:
            k -= arr * 0.0005 * abs(nz(Vector((p.x * 60, p.y * 170, p.z * 55))))
            if not dorso:
                for a, b, c in ((0.62, 0.25, 0.0), (0.42, -0.2, 0.01), (0.2, 0.5, 0.02)): k -= 0.0011 * math.exp(-(((p.z - zm) / (Z.nud[3].z - zm) - a - b * (p.y - MUN.y) / 0.04 - 0.05 * nz(p * 40)) / 0.018) ** 2)    # líneas de la palma
        if dorso: k += S["vena"] * vena(p) * (0.4 if enD else 1.0)
        if jefe == "ariete": c = nz(p * 34 + Vector((9, 2, 5))); k -= 0.0016 * ss(0.38, 0.46, c); k += 0.0007 * math.exp(-((c - 0.36) / 0.03) ** 2)                       # cortes y costras
        return k + 0.00022 * nz(p * 420) + 0.0003 * nz(p * 170)
    for v in alta.verts: v.co += v.normal * relieve(v.co, v.normal)
    bmesh.ops.triangulate(alta, faces=alta.faces[:]); alta.normal_update()
    def color(p, n):
        d, f, res, u, lat, e, enD = zona(p, n); c = hexc(S["base"]); dorso = u < -0.1 if enD else n.x > 0.1; m = S["brillo"]
        c = mezcla(c, S["oscuro"], 0.55 * ss(-0.1, 0.55, nz(p * 26 + Vector((4, 1, 7)))) + 0.12); c = mezcla(c, S["rojo"], 0.5 * ss(0.05, 0.5, nz(p * 31 + Vector((1, 8, 2)))))
        if enD:
            j = round(f); w = math.exp(-((f - j) / 0.15) ** 2) if 1 <= j <= 2 else 0
            c = mezcla(c, S["rojo"], 0.55 * w); c = mezcla(c, S["punta"], 0.92 * ss(S["hasta"], S["hasta"] * 0.25, res + 0.012 * nz(p * 60)))
        else: c = mezcla(c, S["rojo"], 0.5 * max(math.exp(-((p.y - Z.nud[q].y) / 0.008) ** 2 - ((p.z - Z.nud[q].z) / 0.012) ** 2) for q in range(2, 6)))
        if dorso: c = mezcla(c, {"ariete": "#3c1a22", "ahogado": "#1d2338", "sudario": "#1f1a28"}[jefe], 0.4 * vena(p) * (0.5 if enD else 1))
        if not dorso and not enD: c = mezcla(c, S["base"], 0.35)
        if jefe == "ariete":
            q = nz(p * 34 + Vector((9, 2, 5))); c = mezcla(c, "#4a0f0c", 0.85 * ss(0.34, 0.44, q)); c = mezcla(c, "#241d19", 0.5 * ss(0.1, 0.5, nz(p * 15 + Vector((2, 7, 1)))))
        return (*c[:3], m)
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm = L._evalua(bm, [("DECIMATE", dict(ratio=TRIS / len(bm.faces)))]); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.normal_update()
    pt = Parte("mano", bm, color, regla, True, S["brillo"], alta, 1.0); pt.rayo = 0.008; L.PARTES.append(pt)
    for d in range(1, 6):
        cu = lambda p, n, d=d: (*mezcla(mezcla(S["una"], S["oscuro"], 0.35 + 0.5 * nz(p * 90)), "#120d0c", 0.6 * ss(0.3, 0.6, nz(p * 45 + Vector((d, 0, 0)))))[:3], "una")
        q = L.duro("garra%d" % d, garra(JN, E, d, S), cu, L.r_fijo("f%d3" % d), liso=True, mat="una", prio=0.8)
    # lo que le tapa la muñeca, donde la mano nueva entra en el brazo
    ver = [v.co for v in bm.verts if abs(v.co.z - zm - 0.02) < 0.008]; cx = sum(v.x for v in ver) / len(ver); cy = sum(v.y for v in ver) / len(ver); rx = max(abs(v.x - cx) for v in ver); ry = max(abs(v.y - cy) for v in ver)
    fijo = L.r_fijo("wr"); rnd = random.Random(4)
    def vuelta(z, sube, gr, n=26, giros=1.0, r=0.0, fa=0.0):
        return [(cx + (rx + r + gr * 0.5) * math.cos(a), cy + (ry + r + gr * 0.5) * math.sin(a), z + sube * a / math.tau + 0.0015 * math.sin(a * 3 + fa)) for a in (fa + i / n * math.tau for i in range(int(n * giros) + 1))]
    if jefe == "ariete":     # un pasamanos doblado a la fuerza, oxidado
        L.duro("fierro", barre(vuelta(zm + 0.016, 0.012, 0.0062, giros=2.3), 0.0062, 8), lambda p, n: mezcla(mezcla("#6b655c", "#34302c", 0.5 + 0.5 * nz(p * 60)), "#74401f", 0.9 * ss(-0.1, 0.25, nz(p * 45))), fijo, liso=True, mat="fierro", prio=0.6)
    elif jefe == "ahogado":  # cordel de pesca y huiros
        L.duro("cordel", barre(vuelta(zm + 0.012, 0.0052, 0.0024, n=18, giros=5.4), 0.0024, 5), lambda p, n: mezcla("#5a5a44", "#1f2a22", 0.5 + 0.5 * nz(p * 80)), fijo, liso=True, mat="mojada", prio=0.6)
        for k in range(7):
            a = k * 0.92; o = Vector((cx + (rx + 0.004) * math.cos(a), cy + (ry + 0.004) * math.sin(a), zm + 0.02)); la = rnd.uniform(0.03, 0.06)
            L.duro("huiro%d" % k, barre([tuple(o + Vector((0.004 * math.cos(a) * i * 0.6, 0.004 * math.sin(a) * i * 0.6 + 0.002 * math.sin(i * 1.4 + k), -la * i / 4))) for i in range(5)], [0.0026, 0.0024, 0.002, 0.0015, 0.0006], 4), "#26331f", fijo, liso=True, mat="mojada", prio=0.3)
    else:                    # cinta y plástico de la cuarentena, dando vueltas
        q = bmesh.new(); n = 30; an = []; giros = 3.4
        for i in range(int(n * giros) + 1):
            a = i / n * math.tau; z = zm + 0.008 + 0.0125 * i / n + 0.0022 * math.sin(a * 2.3); r = 0.0022 + 0.001 * math.sin(a * 5 + 1) + 0.0007 * (i // n)
            an.append([q.verts.new((cx + (rx + r + g) * math.cos(a), cy + (ry + r + g) * math.sin(a), z + h)) for g, h in ((0, -0.008), (0.0016, -0.0075), (0.0019, 0), (0.0016, 0.0075), (0, 0.008))])
        for A, B in zip(an, an[1:]):
            for k in range(5): q.faces.new((A[k], A[(k + 1) % 5], B[(k + 1) % 5], B[k]))
        q.faces.new(an[0]); q.faces.new(an[-1][::-1])
        L.duro("cinta", q, lambda p, n: mezcla(mezcla("#8d8f7e", "#4c4a40", 0.5 + 0.5 * nz(p * 50)), "#2c2620", 0.7 * ss(0.1, 0.5, nz(p * 28))), fijo, liso=True, mat="plasticoS", prio=0.8)
    g3 = lambda v: [round(v.x, 5), round(v.z, 5), round(-v.y, 5)]
    ex = {"mun": list(MUN), "ejes": {k: g3(E[int(k[1]), int(k[2])]) for k in L.ORDEN if k != "wr"}, "huesos": {k: g3(Vector(L.HUESOS[k][1])) for k in L.ORDEN},
          "puntas": {str(d): g3(JN[d, 4] + (JN[d, 4] - JN[d, 3]).normalized() * S["garra"] * 0.6) for d in range(1, 6)}, "radio": [round(M.RAD[3][f] * S["grueso"][f], 5) for f in range(3)], "muneca": [round(rx, 5), round(ry, 5)]}
    L.LADOS = {"color": 1024, "relieve": 1024, "material": 512}
    r = L.terminar(os.path.join(salida, "mano_%s.glb" % jefe), extras=ex, alcance=0.05, desgaste=0.12)
    if os.environ.get("BLEND"): bpy.ops.wm.save_as_mainfile(filepath=os.environ["BLEND"] % jefe)
    return r


if __name__ == "__main__":
    a = sys.argv[1:]
    for e in a[1:] or JEFES: hacer(e, os.path.abspath(a[0]))
