# Metrorunners · la gente de La Hora Punta: personas de verdad en distintas poses y con distintas caras. gente.py las arma como modelo aparte (el juego las repite por
# cientos) y multitud() las estampa en el relieve de la masa de fondo.
from vestir import *
from caras import rasgos, abre, cuero, OJO, BOCA_Z, D_
ROPA = [("#6f8296", "#3d4856"), ("#a2763f", "#5c4226"), ("#5f7d6d", "#33443b"), ("#8f4c44", "#4f2827"), ("#b5aa94", "#6d6453"), ("#4d5680", "#2a2f49"), ("#94928f", "#545250"), ("#75597f", "#3f3145"), ("#c9c3b4", "#7b7468"), ("#3c3f45", "#222428")]
E_ = 1.3   # la gente, un poco más grande que de verdad: a 12 m de alto, si no, no se lee
B0 = D_["v_m"].astype(np.float64); CABE = rampa(0.0, 0.03, T0[:, 2] - 0.655)
PELO = ("#15120f", "#4a3420", "#8d877c", "#1a1a20", "#2c1d14", "#5d4a30")
TONO = [dict(a="#b89a88", b="#86665c"), dict(a="#a3826c", b="#6c4b40", rojo="#8a4538"), dict(a="#8d6c58", b="#573d34", rojo="#7c3a30"), dict(a="#bba79c", b="#8a747a", frio="#656078")]
POZO = {}
def gente(q, i):
    """poses de persona entera, cada una con su cara; se arman una vez y se reparten. q: sale (se estira hacia afuera) o pega (aplastada)"""
    n = 10 if q == "sale" else 9; i = i % n
    if (q, i) in POZO: return POZO[q, i]
    R = random.Random(i * 7 + (q == "sale")); u = R.uniform; sexo = "mf"[i % 2]; r = dict(sem=i * 3.3 + 1, mujer=0.9 * (i % 2), edad=u(0, 1.3), gordo=u(-0.6, 1.3), flaco=u(0, 1.4), nariz_ancha=u(-0.4, 1.2), nariz_larga=u(-0.4, 1.0), orejas=u(0, 1), labios=u(0.2, 1), abre_ojo=u(0.6, 1.8), boca=u(0.35, 1.0))
    def cara(P, J):
        V_ = rasgos(T0, B0.copy(), r); V_, _ = abre(T0, V_, r["boca"], u(-0.3, 0.3)); return P + (V_ - B0) * CABE[:, None] * ESC
    _, J = postura(sexo); art = {}; c = J["neck"]; h = J["head"] - c; h2 = J["head-2"] - J["head"]; ang = u(0.35, 0.8) if q == "sale" else u(-0.3, 0.3); la = u(-0.35, 0.35); RR = np.array((Euler((ang, la, 0)).to_matrix())); R2 = np.array(Euler((ang * 0.5, la * 0.6, 0)).to_matrix()); art["neck"] = c; art["head"] = c + R2 @ h; art["head-2"] = art["head"] + RR @ h2; ded = {}
    for s, l in ((-1, "l"), (1, "r")):
        S = J[l + "-shoulder"]; e0 = np.linalg.norm(J[l + "-elbow"] - S); e1 = np.linalg.norm(J[l + "-hand"] - J[l + "-elbow"])
        if q == "sale": d = np.array((s * u(-0.1, 0.7), u(0.5, 1.0), u(-0.2, 0.9))); f = np.array((s * u(-0.4, 0.3), u(0.5, 1.0), u(0.1, 1.0)))
        else: d = np.array((s * u(0.5, 1.0), u(-0.2, 0.3), u(-0.7, 0.9))); f = np.array((s * u(-0.9, 0.5), u(0.0, 0.5), u(0.2, 1.0)))
        art[l + "-elbow"] = S + d / np.linalg.norm(d) * e0; art[l + "-hand"] = art[l + "-elbow"] + f / np.linalg.norm(f) * e1; ded[l] = (u(0.05, 0.6), u(0, 0.3))
    if q == "pega":   # piernas recogidas o estiradas, cada cual como cayó
        for s, l in ((-1, "l"), (1, "r")):
            a, b, c = J[l + "-upper-leg"], J[l + "-knee"], J[l + "-ankle"]; d = np.array((s * u(0.0, 0.7), u(-0.1, 0.6), -1)); f = np.array((s * u(-0.5, 0.2), u(-0.9, 0.0), -u(0.2, 1))); art[l + "-knee"] = a + d / np.linalg.norm(d) * np.linalg.norm(b - a); art[l + "-ankle"] = art[l + "-knee"] + f / np.linalg.norm(f) * np.linalg.norm(c - b)
    P, J = postura(sexo, art, ded, deforma=cara); POZO[q, i] = P, J, r; return POZO[q, i]


def viste(nom, pj, i, usa, tris, M, regla, huesos=None, fina=False):
    """de la pose a la pieza: ropa con sus pliegues, piel, pelo, ojos y boca abierta, todo en la malla fina y horneado sobre pocos triángulos"""
    P, J, r = pj; Z = J["zona"]; T = T0; sem = i * 1.7 + 1; lar = i % 3 != 0; ro = (np.isin(Z, ["t", "ls", "rs", "lu", "ru", "lk", "rk"] + (["le", "re"] if lar else [])) & (T[:, 2] < 0.648)).astype(float); ro = alisa(ro[:, None], ARISTAS, 1)[:, 0]; pe = cuero(T, 0.0) * rampa(-0.1, 0.1, math.sin(i * 2.3) + 0.75); pi = np.isin(Z, ["lu", "ru", "lk", "rk"]) | ((Z == "t") & (T[:, 2] < 0.12))
    bm, ids = malla(P, QUADS, usa); ro, pe, pi, T = ro[ids], pe[ids], pi[ids].astype(float), T[ids]
    if fina:   # los atributos acompañan a la malla subdividida
        t = BVHTree.FromBMesh(bm); bm.faces.ensure_lookup_table(); bm.verts.index_update(); F_ = [[v.index for v in f.verts] for f in bm.faces]; Q0 = datos(bm)[0]; A = np.column_stack((ro, pe, pi, T)); bm = afina(bm, 1); B = []
        for q in datos(bm)[0]: ix = F_[t.find_nearest(V(q))[2]]; w = 1 / (np.linalg.norm(Q0[ix] - q, axis=1) + 1e-5) ** 2; B.append((A[ix] * w[:, None]).sum(0) / w.sum())
        B = np.array(B); ro, pe, pi, T = B[:, 0], B[:, 1], B[:, 2], B[:, 3:]
    pi = pi > 0.5; Q, N = datos(bm); k = rampa(0.35, 0.65, ro); d, ve, g = piel_esculpe(Q, N, sem, flaco=1.2); t2 = cresta(np.stack([Q[:, 0] + 0.4 * Q[:, 2], Q[:, 1], Q[:, 2] - 0.4 * Q[:, 0]], 1), (6, 6, 19), (sem, 1, 2), 2, 2.4)
    Q2 = Q + N * (d * (1 - k) + k * (0.012 + 0.016 * (t2 - 0.3)) + 0.011 * pe * (0.7 + 0.6 * cresta(T, (80, 80, 14), (sem, 1, 1), 2, 1)))[:, None]; pon(bm, Q2); C = piel_color(Q, N, sem, ve, g, **TONO[i % 4])
    a, b = ROPA[i % 10]; a2, b2 = ROPA[(i * 3 + 5) % 10]; te = tinte(tinte(np.tile(rgb(a), (len(Q), 1)), b, 0.7 * rampa(-0.3, 0.5, ruido(Q, 4, (sem, 1, 1)))), b, 0.75 * ((i % 5 == 1) * ((Q[:, 2] * 22) % 1 > 0.55) + (i % 5 == 3) * (((Q[:, 0] * 14) % 1 > 0.72) | ((Q[:, 2] * 14) % 1 > 0.72)))); te[pi] = tinte(np.tile(rgb(a2), (len(Q), 1)), b2, 0.8)[pi]
    te = tinte(te, "#1a1513", 0.3 * rampa(0.22, 0.04, t2)); te = tinte(te, "#d8d0bf", 0.1 * rampa(0.55, 0.9, t2)); te = tinte(te, "#3a1210", 0.75 * rampa(0.22, 0.34, ruido(Q, 6, (sem, 5, 1)) + 0.15 * ruido(Q, 30))); C = tinte(C, "#3b0f10", 0.5 * rampa(0.3, 0.45, ruido(Q, 9, (sem, 2, 8)))); C = C * (1 - k[:, None]) + te * k[:, None]; C = tinte(C, PELO[i % 6], 0.95 * rampa(0.3, 0.6, pe))
    for s in (-1, 1): q = T - OJO * (s, 1, 1); C = tinte(C, "#2a1516", 0.6 * rampa(0.026, 0.01, np.hypot(q[:, 0], q[:, 2] * 1.25)) * (T[:, 1] > 0.06))
    C = tinte(C, "#1c0607", 0.9 * rampa(0.034, 0.02, np.hypot(T[:, 0], (T[:, 2] - BOCA_Z) * 1.5)) * (T[:, 1] > 0.09)); C = list(np.clip(C, 0, 1)); mv = ["pelo" if a > 0.5 else "tela" if b > 0.5 else "carne" for a, b in zip(pe, k)]; hay = T[:, 2].max() > 0.8
    if hay:   # ojos blancuzcos al fondo de la cuenca y la boca negra
        tp = [np.argsort(np.linalg.norm(T - p, axis=1))[:8] for p in (OJO * (-1, 1, 1), OJO, np.array((0, 0.13, BOCA_Z - 0.004)))]; fr = np.array(Q2)[np.argmin(np.linalg.norm(T - (0, 0.16, 0.79), axis=1))] - np.array(Q2)[np.argmin(np.linalg.norm(T - (0, -0.05, 0.82), axis=1))]; fr = fr / np.linalg.norm(fr)
        for j, (ix, ra, co) in enumerate(zip(tp, (0.013, 0.013, 0.024), ("#b8ad92", "#b8ad92", "#100405"))): w = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=7, radius=ra, matrix=Matrix.Translation(V(Q2[ix].mean(0) - fr * (0.007 if j < 2 else 0.02)))); C += [rgb(co)] * len(w["verts"]); mv += ["ojo" if j < 2 else "negra"] * len(w["verts"])
    n0 = len(L.PARTES); parte(nom, bm, tris, np.array([np.array(c, float)[:3] for c in C]), huesos, "tela", 1.0, rayo=0.03, matv=mv); traslada(n0, M, None if huesos else regla)


def ejes(arriba, frente): z = V(arriba).normalized(); y = V(frente); y = (y - z * y.dot(z)).normalized(); return y.cross(z), y, z


MOLDE = {}
def molde(i):
    """persona aplastada ya pintada y aliviada, para estampar por cientos en la masa"""
    if i not in MOLDE:
        pj = gente("pega", i); viste("m", pj, i, np.ones(len(T0), bool), 2600, Matrix(), None); p = L.PARTES.pop(); Q, N = datos(p.bm); C = np.array([p.color(V(q), V(n))[:3] for q, n in zip(Q, N)]); MOLDE[i] = Q - pj[1]["spine-3"], C, [tuple(v.index for v in f.verts) for f in p.bm.faces]; p.alta.free()
    return MOLDE[i]


def multitud(nom, bm, tris, regla, sep=0.8, k=1.3, salta=lambda p: False, sem=1, hunde=0.02, tinta=None):
    """la masa: la malla del juego es lisa y liviana, pero en su relieve y su color van estampadas cientos de personas de verdad, una al lado de otra"""
    R = random.Random(sem); Q, N = datos(bm); t = BVHTree.FromBMesh(bm); li = liviana(bm, tris); orden = list(range(len(Q))); R.shuffle(orden); pts = np.zeros((0, 3)); VS, CS, FS, b = [Q - N * 0.05], [tinte(np.tile(rgb("#4a3a36"), (len(Q), 1)), "#1c1112", rampa(-0.2, 0.3, ruido(Q, 2.4))) * (1 + 0.5 * ruido(Q, 9))[:, None]], [tuple(v.index for v in f.verts) for f in bm.faces], len(Q)
    for j in orden:
        p = Q[j]
        if p[2] < 0.2 or salta(p) or (len(pts) and np.linalg.norm(pts - p, axis=1).min() < sep): continue
        pts = np.vstack((pts, p)); n = V(N[j]); u = V((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-0.2, 1))); x, y, z = ejes((u - n * u.dot(n)), n if R.random() < 0.68 else -n); MQ, MC, MF = molde(len(pts) * 5 % 27); P = MQ @ np.array((x, y, z)) * k
        # cada cuerpo se amolda a la curva: lo que era plano sigue la superficie
        h = P @ np.array(n); S = p + P - h[:, None] * np.array(n); O = np.zeros_like(S)
        for a, s in enumerate(S): q = t.find_nearest(V(s)); O[a] = np.array(q[0]) + np.array(q[1]) * (h[a] * 0.8 + hunde)
        VS.append(O); CS.append(MC * (0.3 + 0.7 * rampa(-0.12, 0.14, h))[:, None]); FS += [tuple(b + c for c in f) for f in MF]; b += len(O)
    me = bpy.data.meshes.new("mu"); me.from_pydata([tuple(v) for v in np.vstack(VS)], [], FS); al = bmesh.new(); al.from_mesh(me); bpy.data.meshes.remove(me); bmesh.ops.triangulate(al, faces=al.faces[:]); al.normal_update(); al.verts.index_update(); CS = np.vstack(CS); CS = tinta(CS, np.vstack(VS)) if tinta else CS; d = Datos(al, np.clip(CS, 0, 1)); p = L.Parte(nom, li, d.color, regla, True, "tela", al, 1.15); p.rayo = 0.32 * k; p.datos = d; L.PARTES.append(p); print(nom, len(pts), "personas")


def amolda(f, voxel, suav=8, post=None):
    bm = funde(f, voxel, suav)
    if post:
        for v in bm.verts: v.co = post(v.co)
        bm.normal_update()
    return bm
