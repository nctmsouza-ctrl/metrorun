# Metrorunners · tools/blender/pesadillas/caras.py — cabezas distintas de verdad: huesos, edad, carne, dientes, ojos y pelo propios de cada una.
# Parten de la malla humana base y se deforman con rasgos (RASGOS); la mandíbula es un hueso aparte, con su bolsa de la boca, encías y lengua.
# T: las mismas cabezas sin deformar (metros de MakeHuman, cara al frente en Y+): ahí se ubican los rasgos, así calzan en cualquier cara.
from anatomia import *
OJO, BOCA_Z, GOZNE = np.array((0.0293, 0.1304, 0.8216)), 0.7503, np.array((0.0, 0.066, 0.792))
T0 = D_["v_m"].astype(np.float64); DENTRO = np.zeros(NV, bool); DENTRO[521:712] = True
COSTURA = 0.692   # por dónde se une con el cuello del cuerpo (más alto adelante, bajo el mentón, que en la nuca)
def usa_cabeza(T=T0): return T[:, 2] > COSTURA - 0.16 * (T[:, 1] - 0.06) - 0.012 * (np.abs(T[:, 0]) > 0.05)
def usa_cuello(T=T0): return (T[:, 2] < COSTURA + 0.026 - 0.16 * (T[:, 1] - 0.06)) & (T[:, 2] > 0.55) & (np.abs(T[:, 0]) < 0.115)


def bulto(T, c, r, par=True):
    """campana alrededor de c (con su espejo)"""
    r = np.array(r if hasattr(r, "__len__") else (r,) * 3); f = lambda c_: np.exp(-(((T - c_) / r) ** 2).sum(1)); c = np.array(c, float); return f(c) + (f(c * (-1, 1, 1)) if par and abs(c[0]) > 1e-4 else 0)
def lado_(T): return np.sign(T[:, 0]) * np.clip(np.abs(T[:, 0]) / 0.004, 0, 1)


def _labios():
    """a qué lado de la boca está cada vértice, siguiendo la piel: los labios se tocan, así que la altura sola no alcanza. 1 = mandíbula"""
    import heapq
    ar = [[] for _ in range(NV)]
    for c in QUADS:
        for p, q in zip(c, c[1:] + c[:1]): l = float(np.linalg.norm(T0[p] - T0[q])); ar[p].append((q, l)); ar[q].append((p, l))
    def dist(z0, z1):
        D = np.full(NV, 9.0); S = np.nonzero((T0[:, 2] > z0) & (T0[:, 2] < z1) & (np.abs(T0[:, 0]) < 0.019) & (T0[:, 1] > 0.15) & ~DENTRO)[0]; H_ = [(0.0, int(i)) for i in S]; D[S] = 0
        while H_:
            d, i = heapq.heappop(H_)
            if d > D[i] or d > 0.14: continue
            for j, l in ar[i]:
                if d + l < D[j]: D[j] = d + l; heapq.heappush(H_, (d + l, j))
        return D
    return dist(0.7565, 0.763), dist(0.736, 0.7435)
DU, DL = _labios()


def abre(T, V, ang, corre=0.0):
    """baja la mandíbula: gira en el gozne bajo la oreja; las mejillas se estiran"""
    y = T[:, 1]; ax = np.abs(T[:, 0]); linea = np.where(y > 0.143, BOCA_Z, BOCA_Z + (0.143 - y) * 0.42); fuera = np.maximum(np.clip(ax - 0.0235, 0, 1), np.clip(0.143 - y, 0, 1) * 0.9)
    w = rampa(0, 1, 0.5 + (linea - T[:, 2]) / (2 * (0.004 + 0.75 * fuera))); cerca = np.maximum(DENTRO, rampa(0.029, 0.013, ax) * rampa(0.138, 0.144, y) * (np.minimum(DU, DL) < 0.03)); w = w + ((DL < DU) * 1.0 - w) * cerca; w = w * rampa(0.045, 0.085, y) * rampa(0.66, 0.705, T[:, 2] + 0.25 * np.clip(y - 0.1, 0, 1))
    R = np.array(Matrix.Rotation(-ang, 3, "X")); V = V * np.stack([1 - 0.32 * ang * rampa(0.034, 0.02, ax) * rampa(0.13, 0.143, y) * rampa(0.026, 0.008, np.abs(T[:, 2] - BOCA_Z)), 1 + 0 * ax, 1 + 0 * ax], 1); return V + w[:, None] * ((V - GOZNE) @ R.T + GOZNE - V) + w[:, None] * np.array((corre, 0, 0)), w


def rasgos(T, V, r):
    g = lambda k, d=0.0: r.get(k, d); s = lado_(T); X = lambda k: np.stack([k * s, 0 * k, 0 * k], 1); Y = lambda k: np.stack([0 * k, k, 0 * k], 1); Z = lambda k: np.stack([0 * k, 0 * k, k], 1)
    nar = bulto(T, (0.0, 0.17, 0.784), (0.02, 0.022, 0.017)); ala = bulto(T, (0.016, 0.158, 0.779), (0.009, 0.014, 0.011)); pu = bulto(T, (0, 0.16, 0.812), (0.013, 0.02, 0.018))
    V = V + X(0.006 * g("nariz_ancha") * ala) + Y(0.012 * g("nariz_larga") * nar + 0.007 * g("caballete") * pu) + Z(-0.010 * g("nariz_cae") * nar)
    pom = bulto(T, (0.048, 0.13, 0.797), (0.018, 0.026, 0.014)); mej = bulto(T, (0.047, 0.118, 0.762), (0.02, 0.034, 0.02)); man = bulto(T, (0.052, 0.085, 0.737), (0.024, 0.034, 0.025)); men = bulto(T, (0, 0.15, 0.725), (0.024, 0.026, 0.017)); sien = bulto(T, (0.066, 0.105, 0.85), (0.016, 0.03, 0.024))
    V = V + X(0.006 * g("pomulo") * pom - 0.011 * g("flaco") * mej + 0.017 * g("gordo") * mej + 0.012 * g("mandibula") * man + 0.014 * g("gordo") * man - 0.007 * g("flaco") * sien) + Y(0.005 * g("pomulo") * pom - 0.007 * g("flaco") * mej + 0.007 * g("gordo") * mej + 0.011 * g("menton") * men) + Z(-0.009 * g("menton_largo") * men - 0.010 * g("gordo") * bulto(T, (0.03, 0.12, 0.715), (0.035, 0.04, 0.016)) - 0.007 * g("cuelga") * man)
    cej = bulto(T, (0.026, 0.155, 0.838), (0.021, 0.02, 0.0085)); cu = bulto(T, (0.0305, 0.16, 0.822), (0.017, 0.028, 0.0125)); V = V + Y(0.0065 * g("ceja") * cej - 0.0055 * g("cuenca") * cu) + Z(-0.004 * g("ceja") * cej)
    ps = bulto(T, (0.03, 0.163, 0.8265), (0.015, 0.016, 0.0034)); pi = bulto(T, (0.03, 0.162, 0.8125), (0.014, 0.016, 0.0042)); V = V + Z(0.0045 * g("abre_ojo") * ps - 0.0042 * g("abre_ojo") * pi)
    lab = bulto(T, (0.0, 0.16, 0.7555), (0.02, 0.02, 0.0055)); V = V + Z(0.006 * g("gruñe") * lab) + Y(0.004 * g("labios") * (lab + bulto(T, (0, 0.16, 0.744), (0.018, 0.02, 0.005))))
    ore = rampa(0.066, 0.074, np.abs(T[:, 0])) * rampa(0.03, 0.045, T[:, 1] + 0.005) * rampa(0.095, 0.08, T[:, 1]) * rampa(0.765, 0.775, T[:, 2]) * rampa(0.85, 0.84, T[:, 2]); c = np.array((0.07, 0.066, 0.805)); V = V + ore[:, None] * ((V - c * np.stack([s, 1 + 0 * s, 1 + 0 * s], 1)) * 0.3 * g("orejas")) + X(0.006 * g("orejas") * ore)
    fr = rampa(0.845, 0.9, T[:, 2]); V = V + Z(0.014 * g("frente") * fr) + X(0.006 * g("craneo") * fr)
    # nada es simétrico: la cara entera se corre un poco con ruido grande
    o = np.array((g("sem"),) * 3); k = g("torcida", 0.6); V = V + k * 0.0042 * np.stack([ruido(T, 14, o), ruido(T, 14, o + 20) * 0.7, ruido(T, 14, o + 40)], 1) * rampa(0.69, 0.73, T[:, 2])[:, None]
    for c, rr, d in r.get("tira", []): V = V + bulto(T, c, rr, False)[:, None] * np.array(d)   # hinchazones y hundimientos propios
    return V


def esculpe(T, N, r):
    """relieve fino (m) y máscaras de color. edad: surcos; flaco: pellejo; sem: otra repartición"""
    sem = r.get("sem", 1.0); ed = r.get("edad", 0.5); o = np.array((sem, 2 * sem, 5)); y, z = T[:, 1], T[:, 2]; cara = rampa(0.09, 0.12, y)
    d, ve, gr = piel_esculpe(T * 1.1, N, sem, venas=0.8 + 0.5 * r.get("flaco", 0), flaco=0.15 + 0.5 * ed, poros=1.0); d = d * 0.9
    surco = lambda pts, an, pr, lomo=0.4: (lambda q: -pr * np.exp(-(q / an) ** 2) + lomo * pr * np.exp(-((q - 2.3 * an) / (1.4 * an)) ** 2))(np.minimum(lejos(T, pts), lejos(T, [(-p[0], p[1], p[2]) for p in pts])))
    d = d + ed * surco([(0.018, 0.160, 0.782), (0.029, 0.152, 0.768), (0.0335, 0.144, 0.752), (0.033, 0.14, 0.738)], 0.0022, 0.0030)      # de la nariz a la boca
    d = d + ed * surco([(0.027, 0.146, 0.748), (0.029, 0.142, 0.732), (0.026, 0.139, 0.719)], 0.0018, 0.0022)                        # de la boca al mentón
    d = d + (0.35 + 0.65 * ed) * surco([(0.016, 0.158, 0.812), (0.027, 0.161, 0.8045), (0.041, 0.152, 0.807)], 0.0017, 0.0021, 0.8)     # bolsa del ojo
    d = d + 0.7 * ed * surco([(0.013, 0.157, 0.806), (0.026, 0.157, 0.796), (0.042, 0.146, 0.796)], 0.002, 0.0015, 0.5)
    for k in range(3): d = d + ed * 0.6 * surco([(0.047, 0.145, 0.8195 + 0.001 * k), (0.056, 0.132, 0.8225 + 0.0062 * (k - 1)), (0.063, 0.118, 0.824 + 0.0125 * (k - 1))], 0.0010, 0.0013)
    d = d + 0.8 * ed * surco([(0.0055, 0.158, 0.829), (0.0065, 0.157, 0.842), (0.009, 0.155, 0.852)], 0.0013, 0.0021, 0.6)                   # entrecejo
    fr = rampa(0.842, 0.85, z) * rampa(0.9, 0.885, z) * rampa(0.115, 0.13, y); on = np.sin((z + 0.0035 * ruido(T, (17, 8, 8), o)) * 2 * math.pi / 0.0088); d = d + ed * fr * 0.00115 * (on - 0.4) * (0.55 + 0.45 * ruido(T, (12, 12, 40), o + 3))
    lz = rampa(0.0075, 0.004, np.abs(z - BOCA_Z) - 0.0015) * rampa(0.0275, 0.023, np.abs(T[:, 0])) * rampa(0.142, 0.148, y); d = d - 0.0010 * lz * cresta(T, (330, 60, 25), o)   # labios partidos
    return d, ve, gr, lz, cara


def cabeza_real(i, r, orig, tris=1500):
    """arma la cabeza i con el hueso x_c<i> y la mandíbula x_m<i>; orig: dónde queda su articulación (tronco del cráneo) en reposo"""
    bn, bm_ = "x_c%d" % i, "x_m%d" % i; mez = r.get("mujer", 0.0); B = D_["v_m"].astype(np.float64) * (1 - mez); Fm = D_["v_f"].astype(np.float64).copy(); jm, jf = (D_["j_" + s][D_["nombres"].index("head")] for s in "mf"); B = B + (Fm - jf + jm) * mez; B = B.astype(np.float64)
    w0 = rampa(0.0, 0.03, T0[:, 2] - (COSTURA - 0.16 * (T0[:, 1] - 0.06)))[:, None]; B = T0 + (B - T0) * w0; V = rasgos(T0, B, r); V = T0 + (V - T0) * w0; V, wj = abre(T0, V, r.get("boca", 0.4), r.get("corre", 0.0))
    jh = jm.astype(np.float64); a_mundo = lambda Q: (Q - jh) * ESC + np.array(orig); us = usa_cabeza() & (T0[:, 2] > COSTURA + r.get("corta", -1.0) - 0.16 * (T0[:, 1] - 0.06)); bm, ids = malla(V, QUADS, us); bt, _ = malla(T0, QUADS, us); bw, _ = malla(np.stack([wj, DENTRO * 1.0, 0 * wj], 1), QUADS, us)
    bm, bt, bw = (afina(b, 2) for b in (bm, bt, bw)); Q, N = datos(bm); T, _ = datos(bt); W2, _ = datos(bw); wj, de = np.clip(W2[:, 0], 0, 1), np.clip(W2[:, 1], 0, 1); bt.free(); bw.free()
    d, ve, gr, lz, cara = esculpe(T, N, r); d = d * (1 - de); orilla = rampa(0.0, 0.016, T[:, 2] - (COSTURA - 0.16 * (T[:, 1] - 0.06))); d = d * orilla; sem = r.get("sem", 1.0); C = piel_color(T * 1.1, N, sem, ve * orilla, gr, **r.get("piel", {}))
    x, y, z = T.T; o = np.array((sem, 1, 2)); cu = bulto(T, (0.0305, 0.162, 0.819), (0.0165, 0.03, 0.0125)); C = tinte(C, "#3a2030", r.get("ojera", 0.8) * cu); C = tinte(C, "#5e1f1f", 0.75 * bulto(T, (0.03, 0.163, 0.8125), (0.015, 0.02, 0.0035))); C = tinte(C, "#8f4a41", 0.45 * bulto(T, (0, 0.172, 0.782), (0.02, 0.02, 0.014)) + 0.3 * bulto(T, (0.074, 0.06, 0.805), (0.016, 0.03, 0.03)))
    C = tinte(C, r.get("labio", "#5f3038"), 0.85 * lz); C = tinte(C, "#2b0809", 0.97 * rampa(0.15, 0.6, de)); ba = r.get("barba", 0.0)
    if ba: zb = rampa(0.773, 0.757, z - 0.1 * np.clip(0.1 - y, 0, 1)) * rampa(0.055, 0.075, y) * rampa(0.70, 0.712, z + 0.2 * np.clip(y - 0.1, 0, 1)) * (1 - lz); zb = np.maximum(zb, 0.9 * rampa(0.78, 0.772, z) * rampa(0.755, 0.76, z) * rampa(0.03, 0.026, np.abs(x)) * rampa(0.14, 0.15, y)); C = tinte(C, r.get("pelo_c", "#2a211b"), ba * zb * (0.62 + 0.5 * ruido(T, 300, o))); d = d + 0.0007 * ba * zb * ruido(T, (500, 500, 260), o)
    ce = bulto(T, (0.030, 0.155, 0.8375 + 0.0), (0.0165, 0.03, 0.0036)); C = tinte(C, r.get("pelo_c", "#2a211b"), r.get("cejas", 0.8) * 1.5 * ce * (0.65 + 0.55 * ruido(T, (420, 100, 160), o))); d = d + r.get("cejas", 0.8) * 0.0016 * ce * (0.6 + ruido(T, (420, 100, 160), o))
    # sangre y baba que bajan de la boca, y por la nariz
    ch = rampa(0.0, 0.35, ruido(T, (95, 4, 5), o) + 0.25) * rampa(BOCA_Z + 0.002, BOCA_Z - 0.004, z) * rampa(0.695, 0.715, z) * rampa(0.034, 0.02, np.abs(x)) * rampa(0.1, 0.13, y); C = tinte(C, "#24090a", r.get("sangre", 0.7) * 0.95 * ch)
    nb = bulto(T, (0.0065, 0.163, 0.7655), (0.0032, 0.016, 0.009)); C = tinte(C, "#2a0b0b", r.get("sangre", 0.7) * nb)
    Q = Q + N * d[:, None]; her = r.get("herida")   # mejilla rasgada: se ve la dentadura por el hoyo
    P = a_mundo(Q); pon(bm, P); mat = np.where(de > 0.3, "boca", "cara")
    if her:
        (c, rr) = her; q = np.linalg.norm((T - np.array(c)) / np.array(rr), axis=1) + 0.28 * ruido(T, 120, o); q = np.where(de > 0.3, 9, q); C = tinte(C, "#3d0a0c", rampa(1.75, 1.1, q)); Q = P + N * (0.0022 * np.exp(-((q - 1.2) / 0.22) ** 2))[:, None]; pon(bm, Q); bm.verts.ensure_lookup_table(); fu = [bm.verts[k] for k in np.nonzero(q < 1)[0]]; qu = q >= 1
        bmesh.ops.delete(bm, geom=fu, context="VERTS"); C, wj, T, N, mat = C[qu], wj[qu], T[qu], N[qu], mat[qu]
    bm.verts.index_update(); Ws = [{bn: 1 - float(w), bm_: float(w)} if w > 0.01 else {bn: 1.0} for w in wj]; bmesh.ops.triangulate(bm, faces=bm.faces[:]); arb = BVHTree.FromBMesh(bm); DW = Datos(bm, C); PW = np.array([v.co[:] for v in bm.verts]); NW = np.array([v.normal[:] for v in bm.verts]); wj2 = wj
    def regla(p): w = float(DW.en(p, wj2)[0]); return {bn: 1.0} if w < 0.02 else {bn: 1 - w, bm_: w}
    pa = parte("cara%d" % i, bm, tris, np.clip(C, 0, 1), regla, "cara", r.get("prio", 1.7), rayo=0.012, matv=[str(m) for m in mat])
    M = lambda q: V3(a_mundo(np.array(q, float))); RJ = np.array(Matrix.Rotation(-r.get("boca", 0.4), 3, "X")); J_ = lambda q: M(RJ @ (np.array(q, float) - GOZNE) + GOZNE + np.array((r.get("corre", 0), 0, 0)))
    ojos(i, r, M, bn); dientes(i, r, M, J_, bn, bm_); return dict(T=T, P=PW, N=NW, arb=arb, arb_F=DW.F, piel=pa.datos, M=M, J=J_, bn=bn, mand=bm_, r=r, i=i)


def V3(q): return Vector([float(c) for c in q])


def ojos(i, r, M, bn):
    for s in (-1, 1):
        if s in r.get("sin_ojo", ()): continue
        c = M(OJO * (s, 1, 1) + np.array((0, r.get("ojo_y", 0.0046) - 0.0033 * r.get("cuenca", 0), 0))); m = Vector(r.get("mira", (0.0, 0.0))); f = F(10).esf(tuple(c), (0.0138 * ESC,) * 3); cl = r.get("ojo", "#b9b4a0"); ir = r.get("iris", "#5b5a4c"); d = Vector((m.x + 0.06 * s * r.get("bizco", 0), 1, m.y)).normalized()
        def col(p, n, c=c, d=d):
            q = (p - c).normalized(); a = math.acos(max(-1, min(1, q.dot(d)))); b = mezcla(cl, "#7c2b26", 0.75 * ss(0.5, 1.15, a) + 0.5 * ss(0.05, 0.0, abs(nz(q * 5 + c * 9))) * ss(0.25, 0.7, a)); b = mezcla(b, mezcla(ir, "#15120f", 0.6 * ss(0.3, 0.46, a)), ss(0.5, 0.42, a)); b = mezcla(b, "#0c0a09", r.get("pupila", 0.95) * ss(0.2, 0.14, a)); return mezcla(b, "#1a0c0c", 0.75 * ss(0.15, 0.85, q.z) + 0.35 * ss(0.5, 1.0, -q.z))
        pieza(f, col, bn, "ojo", liso=True, prio=1.5)


def dientes(i, r, M, J, bn, bm_):
    """dos arcadas con encía: cada diente con su forma; la liviana es una sola tira por arcada y el relieve devuelve los dientes"""
    random.seed(17 * i + 3); amar = r.get("diente", "#b6a57c"); falta = r.get("falta", 0.12)
    for arriba in (1, 0):
        W = M if arriba else J; f = F(8); n = 12; z0 = BOCA_Z + (0.0052 if arriba else -0.0042); s = -1 if arriba else 1; enc = []
        for k in range(n):
            u = (k + 0.5) / n * 2 - 1; th = u * 1.32; x, y = 0.0232 * math.sin(th), 0.1185 + 0.0312 * math.cos(th) - (0 if arriba else 0.0048); enc.append((x, y - 0.0015, z0 + 0.004 * -s))
            if random.random() < falta and k not in (5,): continue
            an = (0.0046, 0.0036, 0.0042, 0.0038, 0.0044, 0.005)[min(5, int(abs(k - 5.5)))] * 0.98; la = (0.0105, 0.0098, 0.0122, 0.0095, 0.0085, 0.008)[min(5, int(abs(k - 5.5)))] * random.uniform(0.82, 1.12); t = bmesh.new(); bmesh.ops.create_cube(t, size=2)
            bmesh.ops.subdivide_edges(t, edges=t.edges[:], cuts=2, use_grid_fill=True); Rz = Matrix.Rotation(-th, 3, "Z") @ Matrix.Rotation(random.uniform(-0.16, 0.16), 3, "Y")
            for v in t.verts:
                q = v.co; e_ = 0.62 + 0.38 * ss(-1, 0.3, q.z * -s * -1); l = (abs(q.x) ** 3 + abs(q.y) ** 3) ** (1 / 3) or 1; p = Vector((q.x / max(1, l) * an * e_, q.y / max(1, l) * 0.0032 * (1 - 0.45 * max(0, q.z * s)), q.z * la / 2)); p = Rz @ p; v.co = W((x + p.x, y + p.y, z0 + s * la * 0.2 + p.z))
            f._une(t)
        f.tubo([tuple(W(q)) for q in enc], 0.0052 * ESC)
        zr = W((0, 0.14, z0 + 0.0005 * -s)).z; bb = [W(q) for q in enc]
        def col(p, nrm, bb=bb, s=s):
            d = min((p - b).length for b in bb); e_ = ss(0.0072 * ESC, 0.0054 * ESC, d); return mezcla(mezcla(mezcla(amar, "#5a4426", 0.5 + 0.6 * nz(p * 170)), "#2a1a10", 0.7 * ss(0.011, 0.0065, d)), "#5d1f22", e_)
        L.rigido("dientes", f, col, r_fijo(bn if arriba else bm_), tris=150, mat="hueso", prio=1.5, rayo=0.01)
    pieza(F(12).esf(tuple(M((0, 0.1, 0.749))), (0.027 * ESC, 0.036 * ESC, 0.026 * ESC)), "#140405", bn, "boca", liso=True, prio=0.4)   # garganta oscura: por la boca abierta o la mejilla rota no se ve para el otro lado
    t = F(14); le = r.get("lengua", 0.0); t.tubo([tuple(J((0, 0.085, 0.737))), tuple(J((0, 0.115, 0.744))), tuple(J((0.002, 0.137 + 0.004 * le, 0.7445))), tuple(J((0.004, 0.147 + 0.016 * le, 0.742 - 0.02 * le)))], [0.013, 0.014, 0.012, 0.007]); L.blando("lengua%d" % i, t, lambda p, n: mezcla("#5a2a30", "#2c1014", 0.5 + 0.5 * nz(p * 90)), r_fijo(bm_), tris=70, voxel=0.004, suav=2, mat="negra")


# ------------------------------------------------ pelo
def cuero(T, alto=0.0, lados=1.0):
    """1 donde crece pelo: línea de la frente, sienes y nuca"""
    x, y, z = np.abs(T[:, 0]), T[:, 1], T[:, 2]; li = np.interp(y, [-0.05, 0.02, 0.045, 0.062, 0.085, 0.1, 0.125, 0.16], [0.742, 0.752, 0.775, 0.822, 0.826, 0.848, 0.882, 0.892]); return rampa(0.0, 0.006, z - li - alto * rampa(0.03, 0.12, y)) * np.where((x > 0.068) & (y > 0.036) & (y < 0.085) & (z < 0.842), 0, 1)


def pelo(K, col="#1d1815", largo=0.05, n=70, ancho=0.02, peina=(0, -1, -0.3), cae=1.0, alto=0.0, mascara=None, riza=0.0, casco=260, desorden=0.35, sem=1, grosor=0.006, vuela=0.006, tramos=5):
    """casquete pegado al cuero cabelludo, con hebras en el relieve, y mechones sueltos encima. mascara(T): dónde sí"""
    T, P, N, arb = K["T"], K["P"], K["N"], K["arb"]; m = cuero(T, alto); m = m * mascara(T) if mascara else m; bn = K["bn"]; random.seed(sem); cc = lambda p, n: mezcla(col, mezcla(col, "#060505", 0.75), 0.45 + 0.75 * nz(V((p.x * 330, p.y * 330, p.z * 40))) + 0.2 * nz(p * 40))
    K["piel"].C[:] = tinte(K["piel"].C, mezcla(col, "#1a1411", 0.4), 0.93 * m * rampa(-0.5, 0.1, ruido(T, 260) + 1.6 * (m - 0.6)))   # bajo el pelo la piel va oscura: la línea de la frente no se corta en seco
    if casco:
        ids = np.nonzero(m > 0.35)[0]; q = -np.ones(len(T), int); q[ids] = np.arange(len(ids)); FA = [tuple(int(q[a]) for a in f) for f in K["arb_F"] if all(q[a] >= 0 for a in f)]; hb = 0.0022 * cresta(T[ids], (210, 210, 34), (sem, 1, 2), 1.6, 1) + 0.0028 * cresta(T[ids], (70, 70, 14), (sem, 4, 2), 1.6, 1)
        me = bpy.data.meshes.new("p"); Q = P[ids] + N[ids] * (0.0005 + (0.0035 + hb) * rampa(0.35, 0.9, m[ids]))[:, None]; me.from_pydata([tuple(a) for a in Q], [], FA); b = bmesh.new(); b.from_mesh(me); bpy.data.meshes.remove(me); bmesh.ops.delete(b, geom=[v for v in b.verts if not v.link_faces], context="VERTS"); orilla(b); bmesh.ops.triangulate(b, faces=b.faces[:]); b.normal_update()
        pa = L.Parte("pelo", liviana(b, casco), cc, r_fijo(bn), True, "pelo", b, 1.1); pa.rayo = 0.012; L.PARTES.append(pa)
    f = F(); bm = f.bm; cand = np.nonzero(m > 0.6)[0]; pu = []
    for _ in range(n * 40):   # raíces repartidas parejo
        k = int(random.choice(cand)); p = Vector(P[k])
        if all((p - a[0]).length > 0.2 / math.sqrt(n) * 0.62 for a in pu): pu.append((p, Vector(N[k])))
        if len(pu) >= n: break
    for p, nn in pu:
        d0 = Vector(peina(p, nn) if callable(peina) else peina).normalized(); d0 = d0 + Vector([random.uniform(-1, 1) for _ in range(3)]) * desorden; ln = largo * random.uniform(0.6, 1.25); sg = tramos; q = p + nn * 0.002; d = (d0 - nn * d0.dot(nn)).normalized() + nn * 0.35; R = []; w0 = ancho * random.uniform(0.6, 1.15); fase = random.uniform(0, 6.28)
        for k in range(sg + 1):
            u = k / sg; h = arb.find_nearest(q); sep = vuela * (0.6 + u)
            if h[0] is not None and (q - h[0]).dot(h[1]) < sep: q = h[0] + h[1] * sep
            nr = h[1] if h[0] is not None else nn; t = d.normalized(); lat = t.cross(nr); lat = lat.normalized() if lat.length > 1e-4 else t.orthogonal().normalized(); up = lat.cross(t).normalized(); w = w0 * (0.55 + 0.6 * math.sin(min(1, u * 1.35) * 2.2)) * (1 - u ** 3) + 0.0006
            R.append((bm.verts.new(q - lat * w / 2), bm.verts.new(q + up * grosor * (1 - u * 0.8)), bm.verts.new(q + lat * w / 2))); t = (t + Vector((0, 0, -1)) * cae * 0.32 + (lat * math.sin(fase + u * 9) + up * math.cos(fase + u * 9)) * riza).normalized(); d = t; q = q + t * ln / sg
        for a, b in zip(R, R[1:]):
            for j in range(3): bm.faces.new((a[j], b[j], b[(j + 1) % 3], a[(j + 1) % 3]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return pieza(f, cc, bn, "pelo", liso=True, prio=0.95)


def casco_de(K, nom, mascara, aire, col, tris, mat="tejido", post=None, prio=1.0):
    """gorro, capucha o venda: la superficie de la cabeza separada 'aire' donde mascara(T) > 0.5"""
    T, P, N = K["T"], K["P"], K["N"]; m = mascara(T); ids = np.nonzero(m > 0.5)[0]; q = -np.ones(len(T), int); q[ids] = np.arange(len(ids)); FA = [tuple(int(q[a]) for a in f) for f in K["arb_F"] if all(q[a] >= 0 for a in f)]; A = aire(T[ids]) if callable(aire) else aire; Q = P[ids] + N[ids] * np.reshape(A, (-1, 1) if hasattr(A, "__len__") else ())
    me = bpy.data.meshes.new("g"); me.from_pydata([tuple(a) for a in Q], [], FA); b = bmesh.new(); b.from_mesh(me); bpy.data.meshes.remove(me); T2 = T[ids]; orilla(b, 30); ar = aristas(b); Q2, N2 = datos(b); Q2 = alisa(Q2, ar, 12); pon(b, Q2); Q2, N2 = datos(b)
    if post: pon(b, Q2 + N2 * post(T2)[:, None])
    Q3, N3 = datos(b); C = col(T2) if callable(col) else np.tile(rgb(col), (len(T2), 1)); C = C * (1 + 0.15 * ruido(T2, 200))[:, None]; dobladillo(b, 0.008); C = np.concatenate((C, np.tile(C.mean(0) * 0.6, (len(b.verts) - len(C), 1)))); bmesh.ops.delete(b, geom=[v for v in b.verts if not v.link_faces], context="VERTS") if any(not v.link_faces for v in b.verts) else None
    return parte(nom, b, tris, np.clip(C, 0, 1), r_fijo(K["bn"]), mat, prio, rayo=0.012)


def _fx_cara(p, nh, base, k, rug, met, curv, ao):   # piel de la cara: cuencas y boca hundidas, sudor en nariz y frente
    h = ss(0.6, 0.25, ao); base = mezcla(base, (0.10, 0.03, 0.035), 0.5 * h); return base, (0.5 + 0.5 * k) * (1 + 0.25 * max(-0.4, min(0.4, curv))), rug + 0.14 * nz(p * 70) - 0.12 * ss(0.3, 0.6, nz(p * 22)), met, nh
L.MATS.update({"cara": (0.52, 0.0)}); L.MAT_FX["cara"] = _fx_cara; L.MATS["ojo"] = (0.16, 0.0); L.MATS["boca"] = (0.85, 0.0)
