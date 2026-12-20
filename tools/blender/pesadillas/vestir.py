# Metrorunners · tools/blender/pesadillas/vestir.py — lo que visten y calzan las Pesadillas de forma humana: cuellos, costuras, telas que cuelgan, zapatos,
# manos con dedos, pesos por parte del cuerpo, cintas, carne viva. Se apoya en anatomia.py (cuerpo, tela simulada) y caras.py (cabezas).
from caras import *
from piezas import _lim
from mathutils.kdtree import KDTree
CALIDAD = float(os.environ.get("FINO", "1"))


def inclina(Q, c, R): return Q if R is None else (Q - np.array(c)) @ np.array(R).T + np.array(c)
def giro_x(a): return np.array(Matrix.Rotation(a, 3, "X"))


def r_zonas(P, Z, mapa, sig=0.045, funde=10):
    """pesos por parte del cuerpo y no por cercanía (así el costado no sigue al brazo que cuelga a su lado). mapa(zona) -> huesos de esa parte.
    Se reparten sobre el cuerpo, se funden caminando por la piel y cada punto de ropa copia al trozo de cuerpo que tapa"""
    G = {z: mapa(z) for z in set(Z)}; B = sorted({b for g in G.values() for b in g}); RG = {z: r_auto(g, sig) if len(g) > 1 else None for z, g in G.items()}; W = np.zeros((len(P), len(B)))
    for i, z in enumerate(Z):
        if RG[z] is None: W[i, B.index(G[z][0])] = 1
        else:
            for h, w in RG[z](Vector(P[i])).items(): W[i, B.index(h)] = w
    W = alisa(W, ARISTAS, funde); W /= W.sum(1)[:, None]; kd = KDTree(len(P))
    for i, p in enumerate(P): kd.insert(Vector(p), i)
    kd.balance()
    def f(p):
        c = kd.find_n(p, 4); o = np.zeros(len(B))
        for q, i, d in c: o += W[i] * math.exp(-(d - c[0][2]) / 0.008)
        o /= o.sum(); return _lim({B[k]: float(w) for k, w in enumerate(o) if w > 0.004})
    return f


def traslada(i0, M, regla=None):
    """mueve, gira y agranda todo lo armado desde la pieza i0: así una cabeza o un cuerpo se hacen a tamaño natural y después se ponen donde van"""
    Mi = M.inverted(); Ri = Mi.to_3x3(); esc = M.to_scale()[0]
    for p in L.PARTES[i0:]:
        for b in {id(b): b for b in (p.bm, p.alta) if b is not None}.values(): bmesh.ops.transform(b, matrix=M, verts=b.verts); b.normal_update()
        p.rayo = p.rayo * esc; r0 = p.regla; p.regla = regla or (lambda q, r0=r0: r0(Mi @ V(q)))
        if callable(p.color): c0 = p.color; p.color = lambda q, n, c0=c0: c0(Mi @ V(q), (Ri @ V(n)).normalized())


def garganta(nom, pts, rs, regla, sem=1, tris=700, n=8, voxel=0.005, **col):
    """cuello suelto de verdad: tendones, tráquea y venas por fuera"""
    f = F(16); Q = [V(p) for p in pts]; f.tubo([tuple(p) for p in Q], [r * 0.82 for r in rs])
    for k in range(n):
        a = k / n * 6.283; t = []
        for i, p in enumerate(Q): d = (Q[min(i + 1, len(Q) - 1)] - Q[max(0, i - 1)]).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); g = a + i * 0.3; t.append(tuple(p + (u * math.cos(g) + w * math.sin(g)) * rs[i] * 0.86))
        f.tubo(t, [r * 0.24 for r in rs])
    bm = funde(f, voxel, 6); Q, N = datos(bm); d, ve, g = piel_esculpe(Q, N, sem, venas=2.2, flaco=2); pon(bm, Q + N * d[:, None]); return parte(nom, bm, tris, np.clip(tinte(piel_color(Q, N, sem, ve, g, **col), "#4a2030", 0.4 * rampa(0.002, -0.003, d)), 0, 1), regla, "carne", 1.2, rayo=0.015)


def solo(peso, pre):
    """los mismos pesos, pero solo de los huesos que empiezan por pre: para piezas que en reposo se tocan (mano y muslo)"""
    def f(p):
        o = {h: w for h, w in peso(p).items() if h.startswith(pre)}; s_ = sum(o.values())
        return {h: w / s_ for h, w in o.items()} if s_ > 1e-3 else None
    def g(p):
        o = f(p)
        if o: return o
        b = min((h for h in H if h.startswith(pre) and not h.startswith("x")), key=lambda h: (V(H[h][1]) - V(p)).length); return {b: 1.0}
    return g


def mano_piel(nom, l, P, J, Z, HU, wr, dedos, peso, tris=1150, sem=1, desde=0.085, prio=1.35, zona=None, **col):
    """mano (y el antebrazo que se vea) con huesos en los dedos: dedos = (falanges, puntas, pulgar) o None si va empuñada y quieta"""
    zm = (np.linalg.norm(P - J[l + "-hand"], axis=1) < desde) | np.isin(Z, [l + "m"] + [l + "d%d" % k for k in range(1, 6)]); zm = zm if zona is None else zm | zona
    dj = np.array([J[l + "-finger-%d-1*" % k] for k in (2, 3, 4, 5)]).mean(0); dm = np.array([J[l + "-finger-%d-2*" % k] for k in (2, 3, 4, 5)]).mean(0); pj = J[l + "-finger-1-1*"]; ej = Vector(dm - dj).normalized(); m0 = Vector(J[l + "-hand"])
    pulg = BVHTree.FromPolygons([tuple(p) for p in P], [c for c in QUADS if Z[c[0]] == l + "d1"]); dj, dm = Vector(dj), Vector(dm); ma = (dj - m0).normalized()
    if dedos:
        for b, q in zip(dedos, (dj, dm, pj)): HU[b] = (HU[b][0], tuple(float(v) for v in q))
        H.update(HU); L.HUESOS.update(H)
    def reg(p):
        we = ss(0.012, -0.03, (p - m0).dot(ma)); o = {h: w * we for h, w in peso(p).items()} if we > 0.01 else {}
        if not dedos: o[wr] = o.get(wr, 0) + 1 - we; return _lim(o)
        if pulg.find_nearest(p)[3] < 0.004: return {dedos[2]: 1.0}
        w1 = ss(-0.008, 0.012, (p - dj).dot(ej)); w2 = ss(-0.006, 0.008, (p - dm).dot(ej))
        for h, w in ((wr, 1 - w1), (dedos[0], w1 * (1 - w2)), (dedos[1], w1 * w2)): o[h] = o.get(h, 0) + w * (1 - we)
        return _lim({h: w for h, w in o.items() if w > 0.003})
    return desnudo(nom, P, zm, tris, reg, sem=sem, prio=prio, n=2, flaco=1.2, post=garras(J, l), **col)


def carne_viva(Q, N, sem, m, a="#a88a7e", b="#84574f", rojo="#82292a"):
    """músculo y pellejo en carne viva: tendones, venas y borde casi negro. m: 0 en el canto, 1 adentro. Devuelve (relieve, color)"""
    d, ve, g = piel_esculpe(Q, N, sem, venas=2.2, flaco=1.5); ten = cresta(Q + 0.015 * ruido(Q, 8)[:, None], (16, 16, 34), (sem, 1, 2), 2.2, 2); d = d + 0.004 * (ten - 0.3) + 0.004 * ruido(Q, 24)
    C = piel_color(Q, N, sem, ve, g, a=a, b=b, rojo=rojo); C = tinte(C, "#5c1516", 0.56 * rampa(0.4, 0.75, 1 - ten)); return d, tinte(C, "#4a0f11", 0.85 * rampa(0.3, 0.06, m))


def funde(f, voxel=0.0046, suav=14):
    """las formas sueltas de f, fundidas en una sola malla fina"""
    return L._evalua(f.bm, [("REMESH", dict(mode="VOXEL", voxel_size=voxel, use_smooth_shade=True)), ("SMOOTH", dict(factor=0.6, iterations=suav))])
def bulto_carne(nom, f, tris, regla, sem=1, voxel=0.0046, **col):
    bm = funde(f, voxel); Q, N = datos(bm); d, C = carne_viva(Q, N, sem, np.ones(len(Q)), **col); pon(bm, Q + N * d[:, None]); return parte(nom, bm, tris, np.clip(C, 0, 1), regla, "carne", 1.1, rayo=0.014)
def bulto_tela(nom, f, tris, regla, col, mat="lona", voxel=0.005, post=None, pliegue=0.006, prio=1.0, suav=8, sem=2):
    """bolsos, maletines, cojines: cuerpo blando con pliegues, costuras (post) y desgaste en los cantos"""
    bm = funde(f, voxel, suav); Q, N = datos(bm); d = pliegue * (cresta(Q, (12, 12, 26), (sem, 2, 2)) - 0.35) + pliegue * 0.5 * (cresta(Q, (40, 40, 40), (sem, 1, 1)) - 0.3)
    if post: d = d + post(Q, N)
    Q2 = Q + N * d[:, None]; pon(bm, Q2); Q3, N3 = datos(bm); h = np.clip(((Q3 - alisa(Q3, aristas(bm), 14)) * N3).sum(1) / 0.004, -1, 1); return parte(nom, bm, tris, np.clip(col(Q, N, h), 0, 1), regla, mat, prio)


def carnaza(nom, f, tris, regla, k=2.5, sem=1, voxel=0.03, **col):
    """carne de bicho enorme: se esculpe a tamaño de persona y se agranda k veces, así la fibra, las venas y los pliegues crecen con el cuerpo"""
    n0 = len(L.PARTES); bmesh.ops.transform(f.bm, matrix=Matrix.Scale(1 / k, 4), verts=f.bm.verts); bulto_carne(nom, f, tris, None, sem, voxel / k, **col); traslada(n0, Matrix.Scale(k, 4), regla)


def pasamano(p, n): return mezcla(mezcla("#8b8674", "#55524a", ss(-0.2, 0.4, nz(p * 6))), "#5a3018", 0.85 * ss(0.05, 0.22, nz(p * 9 + V((3, 1, 2)))))


def placa(c, t, col, bn, rot=(0, 0, 0), regla=None, sem=0, tris=60, mat="pintura", abolla=1.0, r=0.025, oxido=0.5, paso=0.035, canal=0.0, prio=1.0):
    """plancha de lata: cantos redondos, abolladuras, canales estampados y pintura que salta en los golpes. canal: cada cuántos metros un nervio"""
    t = np.array(t, float) / 2; r = min(r, t.min() * 0.9); bm = bmesh.new()
    for e_ in range(3):
        a, b = [q for q in range(3) if q != e_]; na, nb = [max(2, min(44, int(2 * t[q] / paso))) for q in (a, b)]
        for s in (-1, 1):
            g = []
            for i in range(na + 1):
                for j in range(nb + 1): p = [0, 0, 0]; p[e_] = s * t[e_]; p[a] = (i / na * 2 - 1) * t[a]; p[b] = (j / nb * 2 - 1) * t[b]; g.append(bm.verts.new(p))
            for i in range(na):
                for j in range(nb): w = [g[i * (nb + 1) + j], g[(i + 1) * (nb + 1) + j], g[(i + 1) * (nb + 1) + j + 1], g[i * (nb + 1) + j + 1]]; bm.faces.new(w)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); Q, _ = datos(bm); ad = np.clip(Q, -(t - r), t - r); d = Q - ad; l = np.linalg.norm(d, axis=1, keepdims=True) + 1e-9; Q = ad + d / l * np.minimum(l, r); pon(bm, Q); Q, N = datos(bm); e_ = int(np.argmin(t)); la = int(np.argmax(t)); o = (sem * 1.7, sem * 0.9, 3.1)
    go = ruido(Q, 3.2, o); hon = abolla * (-0.03 * rampa(0.12, 0.5, go) + 0.012 * ruido(Q, 5.5, o) + 0.004 * ruido(Q, 14, o)); cr = np.abs(Q / t); bo = np.sort(cr, axis=1)[:, 1]
    if canal: hon = hon + 0.014 * np.exp(-(((Q[:, la] / canal) % 1 - 0.5) / 0.13) ** 2) * rampa(0.95, 0.8, cr[:, la])
    n_ = ruido(Q, 7, o) + 0.5 * ruido(Q, 22, o) + 0.25 * ruido(Q, 60, o); C = np.tile(rgb(col), (len(Q), 1)); C = tinte(C, mezcla(col, "#241f16", 0.5), 0.6 * rampa(-0.3, 0.5, ruido(Q, 2.2, o) + 0.2 * n_)); C = C * (1 + 0.12 * ruido(Q, 40, o))[:, None]
    sal = n_ + 0.5 * rampa(0.8, 1.0, bo) + 0.5 * rampa(0.2, 0.5, go) + 0.5 * (oxido - 0.5); pe = rampa(0.42, 0.46, sal); hon = hon - 0.003 * pe; C = tinte(C, "#d8cfae", 0.5 * rampa(0.38, 0.42, sal) * (1 - pe)); C = tinte(C, "#6b3a20", pe); C = tinte(C, "#2b1d16", 0.8 * rampa(0.62, 0.85, sal)); C = tinte(C, "#3a3026", 0.6 * rampa(0.1, 0.5, ruido(Q, (9, 9, 1.4), o)) * (1 - pe))
    Q = Q + N * hon[:, None]; pon(bm, Q); R = Euler(rot).to_matrix().to_4x4() if not isinstance(rot, Matrix) else rot.to_4x4(); n0 = len(L.PARTES); parte("placa", bm, tris, np.clip(C, 0, 1), r_fijo(bn), mat, prio, rayo=0.04); traslada(n0, Matrix.Translation(V(c)) @ R, regla or r_fijo(bn))


def encima(bm, abajo, sep=0.007):
    """la prenda de afuera nunca se hunde en la de adentro (abajo: nombre de una pieza ya hecha)"""
    t = BVHTree.FromBMesh(next(p for p in L.PARTES if p.nombre == abajo).alta); Q, N = datos(bm); e_ = np.zeros(len(Q))
    for i, q in enumerate(Q):
        h = t.find_nearest(Vector(q), 0.07)
        if h[0] is not None: e_[i] = max(0.0, sep - (Vector(q) - h[0]).dot(h[1]))
    ar = aristas(bm); e_ = np.maximum(e_, alisa(e_, ar, 4)); N = alisa(N, ar, 3); N /= np.linalg.norm(N, axis=1)[:, None].clip(1e-6); pon(bm, Q + N * np.minimum(e_, 0.05)[:, None]); return bm


def cinta(nom, pts, anchos, col, regla, mat="tela", tris=160, arriba=(0, 1, 0), grosor=0.005, ondas=0.004, sem=1, prio=1.0):
    """corbata, correa, venda: tira con cuerpo que sigue una curva, arrugada. arriba: hacia dónde mira su cara"""
    Q = curva(pts, 10); f = F(); bm = f.bm; R = []; n = len(Q); wu = np.linspace(0, 1, len(anchos))
    for i, p in enumerate(Q):
        t = (Q[min(i + 1, n - 1)] - Q[max(0, i - 1)]).normalized(); u = Vector(arriba(p) if callable(arriba) else arriba); u = (u - t * u.dot(t)).normalized(); la = t.cross(u); w = float(np.interp(i / (n - 1), wu, anchos)) / 2
        R.append([bm.verts.new(p + la * (w * a) + u * (b * grosor / 2 + (0.0 if abs(a) > 0.9 else 0.001))) for a, b in [(-1, 0.5), (-0.5, 1), (0, 1), (0.5, 1), (1, 0.5), (1, -0.5), (0.5, -1), (0, -1), (-0.5, -1), (-1, -0.5)]])
    for a, b in zip(R, R[1:]):
        for j in range(10): bm.faces.new((a[j], a[(j + 1) % 10], b[(j + 1) % 10], b[j]))
    bm.faces.new(R[0]); bm.faces.new(R[-1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); g = L._evalua(bm, [("SUBSURF", dict(levels=2, render_levels=2))]); f.bm = None; A, N = datos(g)
    s0 = np.array((0.0, 0, sem)); A = A + ondas * np.stack([ruido(A, 13, s0), ruido(A, 13, s0 + 9), 0.3 * ruido(A, 13, s0 + 4)], 1); pon(g, A); A, N = datos(g); h = ruido(A, 38, s0); pon(g, A + N * (0.0012 * h)[:, None])
    return parte(nom, g, tris, np.clip(col(A, N, h), 0, 1), regla, mat, prio, rayo=0.008)


def fila_caras(CARAS_, HU, y=1.25, z=1.76, raiz="hips"):
    """huesos de las cabezas que se sortean: se arman aparte, en fila, y el juego cuelga la que toca"""
    lug = [((i - (len(CARAS_) - 1) / 2) * 0.42, y, z) for i in range(len(CARAS_))]
    for i, c in enumerate(lug): HU["x_c%d" % i] = (raiz, c); HU["x_m%d" % i] = ("x_c%d" % i, (c[0], c[1] + 0.02, c[2] + 0.01))
    return lug


def cuadros(a, b, c, paso=0.07):
    """camisa a cuadros: franjas a lo ancho y a lo alto, con su hilo claro"""
    def f(P, N, C):
        u, v = P[:, 0] / paso, P[:, 2] / paso; fr = lambda t, w: rampa(w + 0.03, w, np.abs((t % 1) - 0.5)); C = tinte(C, b, 0.55 * fr(u, 0.24)); C = tinte(C, b, 0.55 * fr(v, 0.24)); return tinte(C, c, 0.5 * np.maximum(fr(u + 0.5, 0.03), fr(v + 0.5, 0.03)))
    return f


def costura(Q, x0=None, z=(), an=0.0045):
    """tapeta con botones al frente y bastillas"""
    d = np.zeros(len(Q))
    for zz in z: d = d - 0.0022 * np.exp(-((Q[:, 2] - zz) / 0.0022) ** 2)
    if x0 is not None: fr = Q[:, 1] > 0.02; d = d + fr * (0.0024 * rampa(0.019, 0.016, np.abs(Q[:, 0] - x0)) - 0.002 * np.exp(-((np.abs(Q[:, 0] - x0) - 0.0125) / 0.0012) ** 2))
    return d


def cuello_camisa(n, J, col, sem, abre_=0.5, bn=None, gira=None):
    """cuello de camisa con sus dos puntas, levantado y torcido"""
    c = J["neck"]; f = F(); bm = f.bm; R = []; N_ = 22
    for i in range(N_ + 1):
        a = -math.pi + 2 * math.pi * i / N_; fr = math.cos(a); a2 = a * (1 - 0.07 * abs_(a)); r = 0.079 + 0.006 * math.sin(a * 3 + sem); p = Vector((c[0] + math.sin(a2 + math.pi) * -r, c[1] - 0.002 + -math.cos(a2) * -r * 1.0, c[2] - 0.012 - 0.03 * max(0, math.cos(a2)))); u = Vector((p.x - c[0], p.y - c[1], 0)).normalized(); pico = math.exp(-((abs(a) - 0.42) / 0.2) ** 2)
        R.append([bm.verts.new(p + q) for q in (Vector((0, 0, -0.012)), u * 0.004 + Vector((0, 0, 0.03)), u * 0.012 + Vector((0, 0, 0.037)), u * (0.024 + 0.006 * pico) + Vector((0, 0, 0.004 - 0.032 * pico)), u * (0.017 + 0.006 * pico) + Vector((0, 0, 0.003 - 0.032 * pico)), u * 0.007 + Vector((0, 0, 0.024)))])

    for i, (a, b) in enumerate(zip(R, R[1:])):
        if i in (0, N_ - 1) and abre_: continue   # abierto al frente
        for j in range(5): bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); g = L._evalua(bm, [("SUBSURF", dict(levels=2, render_levels=2))]); f.bm = None; Q, N = datos(g); pon(g, inclina(Q + N * (0.0022 * ruido(Q, 42, (sem, 1, 1)))[:, None], c, gira)); Q, N = datos(g); bmesh.ops.recalc_face_normals(g, faces=g.faces); return parte("cuelloR" + n, g, 260, col(Q, N, 0 * Q[:, 0]), r_fijo(bn or "pe" + n), "tela", 1.0)


def abs_(a): return 1 if abs(a) < 0.35 else 0


def garras(J, l):
    """nudillos, tendones y uñas largas y quebradas"""
    puntas = [(J[l + "-finger-%d-4*" % k], J[l + "-finger-%d-3*" % k]) for k in range(1, 6)]; nud = [J[l + "-finger-%d-%d*" % (k, j)] for k in range(2, 6) for j in (1, 2)]
    def f(Q, N):
        d = np.zeros(len(Q))
        for p in nud: d = d + 0.0026 * np.exp(-(np.linalg.norm(Q - p, axis=1) / 0.0105) ** 2)
        for a, b in puntas: u = (a - b) / np.linalg.norm(a - b); t = (Q - a) @ u; d = d + 0.006 * rampa(-0.004, 0.012, t) * (np.linalg.norm(Q - a, axis=1) < 0.03) - 0.0016 * (np.linalg.norm(Q - (a + b) / 2, axis=1) < 0.016)
        for k in range(2, 6): d = d + 0.0016 * np.exp(-(lejos(Q, [J[l + "-hand"], J[l + "-finger-%d-1*" % k]]) / 0.0075) ** 2)
        return d
    return f


def zapato_real(k, P, Z, l, an, hs, col, bota=False, ancho=1.0):
    """zapato calzado sobre el pie real: capellada, suela con canto, costuras y cordones"""
    an = np.array(an); zn = (Z == l + "k") & (P[:, 2] < 0.16) | (np.linalg.norm(P - an, axis=1) < 0.07); pie = P[zn]; cx, cy = pie[:, 0].mean(), pie[:, 1].mean(); y0, y1 = pie[:, 1].min(), pie[:, 1].max(); f = F(16); L_ = y1 - y0
    an_ = lambda u: np.interp(u, [0, 0.2, 0.45, 0.72, 0.9, 1.0], [0.031, 0.037, 0.035, 0.047, 0.04, 0.022]); al_ = lambda u: np.interp(u, [0, 0.2, 0.42, 0.65, 0.88, 1.0], [0.07, 0.085, 0.085, 0.052, 0.04, 0.03]); R = []; bm = bmesh.new()
    for i in range(19):
        u = i / 18; y = y0 - 0.006 + (L_ + 0.018) * u; w, h = float(an_(u)) * ancho, float(al_(u)) * ancho; e_ = 0.45 if i in (0, 18) else 1; fila = []
        for j in range(16): a = 2 * math.pi * j / 16; c, s_ = math.cos(a), math.sin(a); zz = 0.02 + (h * (max(0, s_) ** 0.8) if s_ > 0 else 0); fila.append(bm.verts.new((cx + w * e_ * 1.12 * math.copysign(abs(c) ** 0.75, c) * (1 - 0.25 * max(0, s_)), y, zz * (e_ if s_ > 0 else 1))))
        R.append(fila)
    for a, b in zip(R, R[1:]):
        for j in range(16): bm.faces.new((a[j], a[(j + 1) % 16], b[(j + 1) % 16], b[j]))
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); f.bm = bm; f.tubo([tuple(an + (0, -0.005, -0.03)), tuple(an + (0, -0.008, 0.02 if not bota else 0.06))], [0.047, 0.05])
    b = L._evalua(f.bm, [("REMESH", dict(mode="VOXEL", voxel_size=0.0042, use_smooth_shade=True)), ("SMOOTH", dict(factor=0.5, iterations=4))]); Q, N = datos(b); u = (Q[:, 1] - y0) / L_; su = Q[:, 2] < 0.022
    d = 0.0035 * su + 0.002 * np.exp(-((Q[:, 2] - 0.021) / 0.002) ** 2) * -1 - 0.0024 * np.exp(-((u - 0.7 + 0.5 * np.abs(Q[:, 0] - cx)) / 0.012) ** 2) + 0.0022 * (cresta(Q, (25, 60, 30), (k, 1, 1)) - 0.3) * rampa(0.9, 0.5, u) - 0.003 * (Q[:, 2] < 0.012) * (np.sin(Q[:, 1] * 320) > 0.3)
    for j in range(5): yy = y0 + L_ * (0.44 + 0.055 * j); d = d + 0.0038 * np.exp(-((Q[:, 1] - yy - 0.12 * np.abs(Q[:, 0] - cx)) / 0.0032) ** 2) * (np.abs(Q[:, 0] - cx) < 0.022) * (N[:, 2] > 0.3)
    Q2 = Q + N * d[:, None]; Q2[:, 2] = np.maximum(Q2[:, 2], 0.0015); pon(b, Q2); C = np.tile(rgb(col), (len(Q), 1)); C = tinte(C, "#0e0c0b", 0.5 * rampa(-0.2, 0.4, ruido(Q, 18, (k, 2, 2)))); C = tinte(C, "#8a7a66", 0.3 * rampa(0.15, 0.5, ruido(Q, 45, (k, 0, 1))) * rampa(0.7, 0.95, u)); C = tinte(C, "#191716" if k != 1 else "#a9a498", su * 0.9)
    C = tinte(C, "#b5ad9c", 0.6 * (d > 0.003) * ~su * (N[:, 2] > 0.3)); C = tinte(C, "#3d3327", 0.75 * rampa(0.05, 0.01, Q[:, 2] + 0.03 * ruido(Q, 25))); parte("zapato%s" % k, b, 460, np.clip(C, 0, 1), r_auto(hs, 0.02) if bota else r_fijo(hs[1]), "cuero", 0.9)


def cuello_tejido(n, J, col, r=0.073, alto=0.034, bn=None, gira=None):
    """cuello de la prenda: rollo con canalé que sigue el cuello"""
    c = J["neck"]; f = F(); bm = f.bm; R = []; N_ = 40
    for i in range(N_):
        a = 2 * math.pi * i / N_; u = Vector((math.sin(a), math.cos(a) * 1.02, 0)); base_ = Vector((c[0], c[1] + 0.004, c[2] - 0.03 - 0.034 * math.cos(a) + 0.006 * math.sin(3 * a + ord(n)))); R.append([bm.verts.new(base_ + u * (r + dr) + Vector((0, 0, dz))) for dr, dz in ((0.030, -0.016), (0.020, 0.002), (0.012, alto * 0.75), (0.006, alto), (0.0, alto * 0.8), (0.0, 0.0))])
    for i in range(N_):
        a, b = R[i], R[(i + 1) % N_]
        for j in range(5): bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); g = L._evalua(bm, [("SUBSURF", dict(levels=2, render_levels=2))]); f.bm = None; Q, N = datos(g)
    if N[0] @ (Q[0] - np.array(c)) < 0: bmesh.ops.reverse_faces(g, faces=g.faces[:]); Q, N = datos(g)
    an = np.arctan2(Q[:, 0] - c[0], Q[:, 1] - c[1]); pon(g, inclina(Q + N * (0.0016 * np.sin(an * 64) + 0.004 * ruido(Q, 16))[:, None], c, gira)); Q, N = datos(g); return parte("cuelloR" + n, g, 320, col(Q, N, np.sin(an * 64) * 0.5), r_fijo(bn or "pe" + n), "lana", 0.9)


def faldon(nom, pts, largo, hs, col, sem, mat, tris, ondas=3, vuelo=0.05, fijo_z=0.03):
    """tela que cuelga de una línea, con su caída simulada y el ruedo hecho tiras. hs: huesos que la mueven, de arriba abajo"""
    Q = [Vector(q) for q in curva(pts, 10)]; nx, nz_ = len(Q), max(6, int(largo / 0.018)); c = sum(Q, Vector()) / nx; c.y = 0 if abs(c.y) > 0.08 else c.y; me = bpy.data.meshes.new("f"); vs = []; random.seed(sem)
    for j in range(nz_ + 1):
        for i, q in enumerate(Q): u = Vector((0, 1 if q.y >= 0 else -1, 0)); vs.append(tuple(q + Vector((0, 0, -largo * j / nz_)) + u * (0.006 + vuelo * j / nz_ + 0.012 * math.sin(i / nx * ondas * 6.28 + sem) * j / nz_)))
    FA = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(nz_) for i in range(nx - 1)]; top = Q[0].z
    P = np.array(vs); bm = cuelga_ropa(P, FA, np.ones(len(P), bool), aire=0.0, holgura=0.12, rigidez=5, dobla=0.08, pasos=int(40 * CALIDAD), fijo=lambda R: rampa(-fijo_z, -0.004, R[:, 2] - np.interp(R[:, 0], [q.x for q in sorted(Q, key=lambda q: q.x)], [q.z for q in sorted(Q, key=lambda q: q.x)])), n=1, cuerpo=(np.array([(-9, -9, -9), (-9, -8, -9), (-8, -9, -9)], float), [(0, 1, 2)]))
    tira = lambda R: (top - largo * (0.62 + 0.3 * ruido(np.stack([R[:, 0] * 1.0, 0 * R[:, 0], 0 * R[:, 0] + sem], 1), 21) + 0.22 * ruido(np.stack([R[:, 0], 0 * R[:, 0], 0 * R[:, 0] + sem], 1), 60))) - R[:, 2]
    rompe(bm, tira); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm = L._evalua(bm, [("SOLIDIFY", dict(thickness=0.006, offset=0))]); z0 = top
    def reg(p):
        t = (z0 - p.z) / 0.2; n = len(hs) - 1; t = max(0, min(n, t * 1.0 if n > 1 else (z0 - p.z) / 0.1)); i = min(n - 1, int(t)); return _lim({hs[i]: 1 - (t - i), hs[i + 1]: t - i})
    return prenda(nom, bm, tris, lambda R, N, h: tinte(col(R, N, h), "#0f0c0a", 0.4 * rampa(0.05, 0.0, -tira(R))), reg, mat, 0.85, n=0, sem=sem, rayo=0.008)


def mechas(nom, raices, dir_, largo, ancho, col, regla, cae=0.5, abre_=0.35, sem=1, tramos=3, grosor=0.004, desorden=0.25, mat="pelaje"):
    """mechones de pelo que salen de la piel: raices = [(punto, normal)], dir_(p) = hacia dónde crece"""
    f = F(); bm = f.bm; random.seed(sem)
    for p, nn in raices:
        p, nn = Vector(p), Vector(nn); d = Vector(dir_(p)) + Vector([random.uniform(-1, 1) for _ in range(3)]) * desorden; d = (d - nn * d.dot(nn)).normalized() + nn * abre_; ln = (largo(p) if callable(largo) else largo) * random.uniform(0.6, 1.3); w0 = ancho * random.uniform(0.6, 1.2); q = p - nn * 0.004; R = []
        for k in range(tramos + 1):
            u = k / tramos; t = d.normalized(); lat = t.cross(nn); lat = lat.normalized() if lat.length > 1e-4 else t.orthogonal().normalized(); up = lat.cross(t).normalized(); w = w0 * (1 - u ** 1.6) + 0.0008
            R.append((bm.verts.new(q - lat * w / 2), bm.verts.new(q + up * grosor * (1 - u * 0.8)), bm.verts.new(q + lat * w / 2))); d = t + Vector((0, 0, -1)) * cae * 0.4; q = q + t * ln / tramos
        for a, b in zip(R, R[1:]):
            for j in range(3): bm.faces.new((a[j], b[j], b[(j + 1) % 3], a[(j + 1) % 3]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return pieza(f, col, None, mat, liso=True, prio=0.8, regla=regla)


def hebras(H_, col, regla, mat="pelo", m=4, punta=3.0, prio=0.8):
    """pelo o cables que siguen una curva y terminan en punta. H_ = [(puntos, ancho, grosor, tramos por punto, hacia afuera)]"""
    f = F(); bm = f.bm
    for pts, w, g, n, af in H_:
        Q = curva(pts, n); R = []; af = Vector(af); fin = len(Q) - 1
        for i, p in enumerate(Q):
            t = (Q[min(i + 1, fin)] - Q[max(0, i - 1)]).normalized(); la = t.cross(af); la = la.normalized() if la.length > 1e-4 else t.orthogonal().normalized(); up = la.cross(t).normalized(); k = max(0.06, 1 - (i / fin) ** punta)
            R.append([bm.verts.new(p + la * math.cos(a) * w * k + up * math.sin(a) * g * k) for a in (q * 2 * math.pi / m for q in range(m))])
        for a, b in zip(R, R[1:]):
            for q in range(m): bm.faces.new((a[q], a[(q + 1) % m], b[(q + 1) % m], b[q]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return pieza(f, col, None, mat, liso=True, prio=prio, regla=regla)


def tiranta(pts, w, col, bn="peC"):
    Q = curva(pts, 4); f = F(); bm = f.bm; R = []
    for i, p in enumerate(Q): t = (Q[min(i + 1, len(Q) - 1)] - Q[max(0, i - 1)]).normalized(); l = Vector((1, 0, 0)); l = (l - t * l.dot(t)).normalized(); u = l.cross(t); R.append([bm.verts.new(p + l * w / 2 * a + u * b) for a, b in ((-1, -0.002), (1, -0.002), (1, 0.002), (0, 0.0035), (-1, 0.002))])
    for a, b in zip(R, R[1:]):
        for j in range(5): bm.faces.new((a[j], a[(j + 1) % 5], b[(j + 1) % 5], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return pieza(f, lambda p, n: mezcla(col, "#4d4a44", 0.5 * ss(0.1, 0.5, nz(p * 30))), bn, "nailon", liso=True, prio=0.9)


def _fx_parka(p, nh, base, k, rug, met, curv, ao): return mezcla(base, (0.62, 0.55, 0.43), 0.2 * ss(0.1, 0.5, curv)), k * (1 + 0.07 * nz(p * 45)), rug + 0.15 * max(0, nz(p * 20)), met, nh + L.noise.noise_vector(p * 420) * 0.03
def _fx_lana(p, nh, base, k, rug, met, curv, ao): return base, k * (0.94 + 0.2 * abs(math.sin(p.z * 900)) * abs(math.sin((p.x + p.y) * 700)) + 0.08 * nz(p * 200)), rug, met, nh + L.noise.noise_vector(p * 330) * 0.16
def _fx_mezclilla(p, nh, base, k, rug, met, curv, ao): return mezcla(base, (0.62, 0.66, 0.7), 0.3 * ss(0.1, 0.6, curv)), k * (1 + 0.08 * math.sin((p.x + p.z * 1.6) * 2400) + 0.07 * nz(p * 160)), rug, met, nh + L.noise.noise_vector(p * 380) * 0.07
L.MATS["pelaje"] = (0.82, 0.0)
L.MATS.update({"parka": (0.62, 0.0), "lana": (0.95, 0.0), "mezclilla": (0.85, 0.0)}); L.MAT_FX.update({"parka": _fx_parka, "lana": _fx_lana, "mezclilla": _fx_mezclilla})
