# EL AHOGADO — alguien que el agua se llevó por una alcantarilla de la plaza y que el agua estiró: flaco, largo, blanco de loza, con el pelo mojado hasta el suelo
# y la sábana con que nadie alcanzó a taparlo. La tapa de fierro le cierra la cara; cuando la abre se para detrás de su cabeza como la aureola de un santo, y se ve que duerme.
# En la espalda, la bomba de agua que lo mantiene andando; bajo las costillas, una bolsa de agua con manos adentro.
# Anda sobre las manos. Esqueleto propio (se agranda 3 veces): los mismos puntos que AHO_HUESOS en js/juego/jefe-ahogado-vista.js.
# blender -b -P tools/blender/jefes/ahogado.py -- [foto.png]   y después: node tools/blender/jefes/limpiar.js modelos/trajes/t_ahogado.glb && npm run trajes t_ahogado     (TEX=256: prueba rápida)
import sys, os
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, "..", "pesadillas"))
import comun, caras as CA
from vestir import *
from piezas import _lim
L.MATS.update({"mojada": (0.4, 0.0), "agua": (0.12, 0.225), "pintura": (0.42, 0.225), "bronce": (0.44, 0.52)})
HU = {"hips": (None, (0, -0.25, 0.78)), "spine": ("hips", (0, -0.08, 1.06)), "chest": ("spine", (0, 0.12, 1.26)), "cuello1": ("chest", (0, 0.34, 1.42)), "cuello2": ("cuello1", (0, 0.6, 1.4)), "head": ("cuello2", (0, 0.8, 1.16))}
for s, n in ((1, "R"), (-1, "L")):
    HU["sh" + n] = ("chest", (s * 0.4, 0.18, 1.36)); HU["el" + n] = ("sh" + n, (s * 0.66, 0.36, 0.84)); HU["wr" + n] = ("el" + n, (s * 0.6, 0.62, 0.16))
    HU["th" + n] = ("hips", (s * 0.22, -0.26, 0.7)); HU["kn" + n] = ("th" + n, (s * 0.38, -0.04, 0.42)); HU["an" + n] = ("kn" + n, (s * 0.34, -0.34, 0.09))
PU = {"wrR": (0.62, 0.86, 0.03), "wrL": (-0.62, 0.86, 0.03), "anR": (0.34, -0.12, 0.02), "anL": (-0.34, -0.12, 0.02)}
# la cabeza se arma a tamaño natural y se lleva a la punta del cuello, mirando adelante y abajo
EC = 1.78; M_ = Matrix.Translation((0, 0.77, 1.2)) @ Matrix.Rotation(R_(-34), 4, "X") @ Matrix.Scale(EC, 4); RM = M_.to_3x3().normalized()
NT, UT = RM @ V((0, 1, 0)), RM @ V((0, 0, 1)); CT = M_ @ V((0, 0.145, 0.035)); RT_ = 0.235; GOZ = CT + UT * (RT_ + 0.01)   # tapa: normal, arriba, centro, radio y bisagra
MT = Matrix((V((1, 0, 0)), UT, NT)).transposed()   # (x, arriba, afuera)
if MT.determinant() < 0: MT = Matrix((V((-1, 0, 0)), UT, NT)).transposed()
W = lambda x, y, z=0.0: CT + MT @ V((x, y, z))
t3 = lambda q: tuple(float(c) for c in q)
HU.update({"x_c0": ("head", t3(M_.translation)), "x_m0": ("x_c0", t3(M_ @ V((0, 0.015, 0.015)))), "tapa": ("head", t3(GOZ))})
PU.update({"x_m0": t3(M_ @ V((0, 0.1, -0.05))), "tapa": t3(CT)})
CADENAS = [("head", "mel", [(0, 0.7, 1.28), (0, 0.66, 0.98), (0, 0.63, 0.66), (0, 0.62, 0.3)]), ("spine", "velo", [(0, -0.34, 1.16), (0, -0.56, 0.86), (0, -0.72, 0.48), (0, -0.86, 0.06)])]
for pa, k, pts in CADENAS:
    for i in range(3): HU["%s%d" % (k, i)] = (pa, pts[i]); pa = "%s%d" % (k, i)
    PU[pa] = pts[3]
PIEL = dict(a="#bfc5b7", b="#83958f", frio="#50667a", rojo="#75536a", mancha="#3b465f", sucio=0.28)


def bronce(p, n):
    c = mezcla(mezcla("#8a6f3c", "#4c3d24", ss(-0.25, 0.4, nz(p * 9))), "#3f7566", 0.85 * ss(0.02, 0.35, nz(p * 7 + V((2, 1, 5))) + 0.3 * nz(p * 34)))   # bronce de santo con cardenillo
    return mezcla(c, "#171512", 0.5 * ss(0.2, 0.6, nz(p * 18 + V((7, 0, 3)))))
def oro(p, n): return mezcla(mezcla("#c39a4c", "#7a5a28", ss(-0.3, 0.4, nz(p * 12))), "#35574c", 0.7 * ss(0.15, 0.45, nz(p * 8 + V((1, 4, 2))) + 0.25 * nz(p * 40)))


def cuerpo():
    """la malla humana estirada hasta las medidas de un ahogado que anda en cuatro: cintura de junco, costillas y fibra a la vista"""
    art = {"pelvis": (0, -0.27, 0.82), "spine-3": (0, -0.23, 0.94), "spine-2": (0, -0.13, 1.09), "spine-1": (0, 0.03, 1.24), "neck": (0, 0.24, 1.38), "head": (0, 0.42, 1.43)}
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")):
        art.update({l + "-shoulder": (s * 0.37, 0.17, 1.35), l + "-elbow": HU["el" + n][1], l + "-hand": (s * 0.6, 0.6, 0.19), l + "-hand-dir": (s * 0.1, 1, -0.32), l + "-hand-dorso": (0, 0.35, 1), l + "-mano": 1.75, l + "-upper-leg": (s * 0.17, -0.27, 0.77), l + "-knee": HU["kn" + n][1], l + "-ankle": HU["an" + n][1], l + "-pie": (s * 0.15, 1, 0)})
    P, J = postura("m", art, {"l": (0.22, 0.1), "r": (0.22, 0.1)}, grueso=1.0, brazo=1.15, nudo=0.035); Z = J["zona"]; P = P.copy(); t = Z == "t"
    ci = np.exp(-((P[:, 2] - 1.0) / 0.11) ** 2) * t; P[:, 0] *= 1 - 0.22 * ci
    L_ = {"l": "L", "r": "R"}; pa = {"s": ["sh"], "e": ["el"], "m": ["wr"], "d": ["wr"], "u": ["th"], "k": ["kn", "an"]}
    p0 = r_zonas(P, Z, lambda z: ["hips", "spine", "chest", "cuello1"] if z == "t" else [b + L_[z[0]] for b in pa[z[1]]], 0.05, funde=12); cu = r_auto(["chest", "cuello1", "cuello2", "head"], 0.05)
    def peso(p):
        k = ss(0.24, 0.36, p.y) * ss(0.2, 0.13, abs(p.x)) * ss(0.95, 1.05, p.z)
        if k <= 0: return p0(p)
        o = {b: w * (1 - k) for b, w in p0(p).items()}
        for b, w in cu(p).items(): o[b] = o.get(b, 0) + w * k
        return _lim({b: w for b, w in o.items() if w > 0.004})
    f = F(18); C1 = [(0, 0.1, 1.3), (0, 0.24, 1.41), (0, 0.38, 1.455), (0, 0.52, 1.44), (0, 0.65, 1.36), (0, 0.735, 1.25)]; f.tubo(C1, [0.12, 0.095, 0.074, 0.066, 0.064, 0.07])   # cuello de cisne
    for k in range(7):   # tendones que se enroscan en el cuello
        a = k * 0.9; f.tubo([(0.088 * (1 - 0.06 * i) * math.sin(a + i * 0.28), y, z + 0.082 * (1 - 0.06 * i) * math.cos(a + i * 0.28)) for i, (x, y, z) in enumerate(C1)], [0.026, 0.024, 0.018, 0.016, 0.016, 0.018])
    for s in (1, -1):
        f.tubo([(s * 0.05, 0.2, 1.42), (s * 0.2, 0.15, 1.41), (s * 0.37, 0.15, 1.37)], [0.06, 0.05, 0.065]); f.tubo([(s * 0.07, 0.31, 1.34), (s * 0.2, 0.28, 1.33), (s * 0.36, 0.2, 1.36)], [0.022, 0.02, 0.03])   # trapecio y clavícula
        f.tubo([(s * 0.15, -0.02, 1.4), (s * 0.24, -0.03, 1.31), (s * 0.2, -0.12, 1.18)], [0.028, 0.034, 0.018]); f.esf((s * 0.385, 0.17, 1.345), (0.085, 0.085, 0.09))   # paleta y hombro
    vivo = T0[:, 2] < 0.665; br = lambda l: np.isin(Z, [l + q for q in "sem"] + [l + "d%d" % q for q in range(1, 6)])
    pellejo("cuerpo", P, vivo & ~br("l") & ~br("r"), f, 6000, solo(peso, ("hips", "spine", "chest", "cuello", "head", "sh", "th", "kn", "an")), 0.0052)
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")):
        f = F(16); f.esf((s * 0.395, 0.175, 1.33), (0.08, 0.085, 0.09)); sh, el, wr = (V(HU[b + n][1]) for b in ("sh", "el", "wr"))
        f.tubo([(s * 0.29, 0.15, 1.385), (s * 0.4, 0.178, 1.335), t3(sh.lerp(el, 0.2)), t3(sh.lerp(el, 0.42)), t3(sh.lerp(el, 0.64))], [0.06, 0.086, 0.072, 0.056, 0.044])   # deltoides: une la bola del hombro con el brazo, que eran dos trozos sueltos
        for k in range(5): a = k * 1.257; o = V((math.cos(a), math.sin(a), 0)); f.tubo([t3(V((s * 0.34, 0.16, 1.37)) + o * 0.05), t3(sh.lerp(el, 0.18) + o * 0.064), t3(sh.lerp(el, 0.52) + o * 0.032)], [0.016, 0.024, 0.01])   # sus fibras
        for k in range(4): a = k * 1.57 + 0.4; o = V((math.cos(a), math.sin(a), 0)) * 0.034; f.tubo([t3(el + o * 1.2), t3(el.lerp(wr, 0.4) + o * 1.15), t3(wr + o * 0.7 + V((0, -0.02, 0.05)))], [0.014, 0.017, 0.01])   # cuerdas del antebrazo
        for k in range(2, 5):   # membrana entre los dedos
            a, b = (V([float(q) for q in J["%s-finger-%d-1*" % (l, i)]]) for i in (k, k + 1)); c, d = (V([float(q) for q in J["%s-finger-%d-2*" % (l, i)]]) for i in (k, k + 1)); f.tubo([t3(a.lerp(b, 0.5)), t3(c.lerp(d, 0.5))], [0.013, 0.006])
        pellejo("brazo" + n, P, br(l), f, 2300, solo(peso, ("sh" + n, "el" + n, "wr" + n)), 0.0044)


def pellejo(nom, P, usa, f, tris, peso, vox):
    bm, _ = malla(P, QUADS, usa); bmesh.ops.holes_fill(bm, edges=[q for q in bm.edges if q.is_boundary], sides=0); bm = afina(bm, 1)
    me = bpy.data.meshes.new("u"); bm.to_mesh(me); f.bm.from_mesh(me); bpy.data.meshes.remove(me); bm = funde(f, vox, 4)
    Q, N = datos(bm); S = Q * 1.7; d, ve, g = piel_esculpe(S, N, 7.0, venas=2.2, flaco=2.2); x = np.abs(Q[:, 0]); ej = (Q[:, 1] + 0.23) * 0.72 + (Q[:, 2] - 0.94) * 0.69   # ej: a lo largo del tronco
    to = (nom == "cuerpo") * rampa(0.16, 0.24, ej) * rampa(0.62, 0.52, ej); cos = np.sin((ej + 0.35 * x) * 2 * math.pi / 0.062); co = to * rampa(0.035, 0.09, x) * rampa(0.36, 0.28, x)
    es = (nom == "cuerpo") * np.exp(-(Q[:, 0] / 0.026) ** 2) * (N[:, 2] - N[:, 1] > 0.5) * rampa(0.8, 0.9, Q[:, 2]) * (0.45 + 0.55 * np.sin(ej * 2 * math.pi / 0.056))
    fi = cresta(Q + 0.01 * ruido(Q, 9)[:, None], (30, 30, 8), (2, 2, 1), 2.0, 1.5) * (1 - to); d = d / 1.7 + 0.0095 * co * cos + 0.02 * es + 0.003 * (fi - 0.3); pon(bm, Q + N * d[:, None])
    C = piel_color(Q * 1.1, N, 7.0, ve, g, **PIEL); C = tinte(C, "#53687c", 0.55 * co * rampa(0.1, -0.8, cos)); C = tinte(C, "#eef0e6", 0.45 * np.maximum(co * rampa(0.2, 0.9, cos), rampa(0.6, 1, fi) * 0.6))
    le = rampa(0.62, 0.05, Q[:, 2] + 0.1 * ruido(Q, 6)); C = tinte(C, "#3c4560", 0.75 * le)   # la sangre se le asentó en manos y pies: azul de noche
    C = tinte(C, "#2c3b2c", 0.5 * rampa(0.15, 0.45, ruido(Q, 11, (3, 3, 1))) * rampa(0.5, 0.1, Q[:, 2])); C = tinte(C, "#5d7f74", 0.35 * rampa(0.1, 0.4, ruido(Q, (14, 14, 2.5), (5, 1, 1))))   # chorreos de agua verde
    parte(nom, bm, tris, np.clip(C, 0, 1), peso, "mojada", 1.2, rayo=0.025)


def rostro():
    i0 = len(L.PARTES)
    CA.cabeza_real(0, dict(sem=51.3, mujer=0.55, edad=0.05, flaco=0.75, boca=0.07, labios=1.2, abre_ojo=-1.25, sin_ojo=(-1, 1), ojera=1.1, cejas=0.35, pelo_c="#1c1a1c", labio="#5a5878", sangre=0.0, piel=dict(a="#dde0d6", b="#aab8b4", frio="#71849a", rojo="#82708a", mancha="#5a6682", sucio=0.05)), (0, 0, 0), tris=2400)
    traslada(i0, M_)


def tapa():
    """por fuera, tapa de alcantarilla; por dentro, aureola: rayos dorados y cuentas. Es lo que se ve cuando la abre"""
    tq = "tapa"; E_ = MT.to_euler(); n = 40; bm = F(n).torno([(0.0, 0.006), (RT_ * 0.94, -0.004), (RT_, -0.012), (RT_ + 0.006, 0.008), (RT_ * 0.97, 0.024), (0.0, 0.03)], c=t3(CT), n=n, rot=E_)
    L.rigido("tapa", bm, lambda p, nn: bronce(p, nn) if nn.dot(NT) > -0.2 else oro(p, nn), r_fijo(tq), tris=560, mat="bronce")
    for r, g, z in ((RT_ * 0.98, 0.013, 0.006), (RT_ * 0.66, 0.0065, 0.032), (RT_ * 0.33, 0.0065, 0.032)): aro(r, g, t3(W(0, 0, z)), bronce, tq, rot=E_, mat="bronce", n=48 if r > 0.1 else 24, m=6)
    for k in range(16):   # afuera: dibujo de fierro fundido
        a = k * math.pi / 8 + 0.1; tubo([t3(W(math.cos(a) * r, math.sin(a) * r, 0.031)) for r in (RT_ * 0.36, RT_ * 0.63)], 0.007, bronce, tq, mat="bronce", n=1, lados=4)
        b = a + 0.2; tubo([t3(W(math.cos(b) * r, math.sin(b) * r, 0.028)) for r in (RT_ * 0.7, RT_ * 0.92)], 0.008, bronce, tq, mat="bronce", n=1, lados=4)
    for k in range(24):   # botones de la fundición, en dos vueltas
        a = k * math.pi / 6 + (0.13 if k < 12 else 0.4); r = RT_ * (0.2 if k < 8 else 0.5 if k < 12 else 0.81); a = a if k >= 12 else k * math.pi / 4 if k < 8 else (k - 8) * math.pi / 2 + 0.3
        pieza(F(6).cil(V(W(math.cos(a) * r, math.sin(a) * r, 0.026)), V(W(math.cos(a) * r, math.sin(a) * r, 0.04)), 0.0125, 0.008), bronce, tq, "bronce", liso=True)
    for k in range(32):   # adentro y hacia afuera del borde: los rayos, uno largo y uno corto
        a = k * math.pi / 16; lar = RT_ * (1.42 if k % 4 == 0 else 1.24 if k % 2 == 0 else 1.12); d = lambda r, z: t3(W(math.cos(a) * r, math.sin(a) * r, z)); pieza(F(5).cil(V(d(RT_ * 0.45, -0.004)), V(d(RT_ * 0.97, -0.014)), 0.004, 0.0085), oro, tq, "bronce", liso=True); pieza(F(5).cil(V(d(RT_ * 0.97, -0.014)), V(d(lar, -0.006)), 0.0085, 0.002), oro, tq, "bronce", liso=True)
    aro(RT_ * 0.45, 0.007, t3(W(0, 0, -0.004)), oro, tq, rot=E_, mat="bronce", n=28, m=5)
    for s in (1, -1): tubo([t3(W(s * 0.09, RT_ * 0.98, 0.004)), t3(W(s * 0.1, RT_ * 1.06, -0.05)), t3(M_ @ V((s * 0.066, 0.06, 0.168))), t3(M_ @ V((s * 0.066, -0.02, 0.19))), t3(M_ @ V((s * 0.06, -0.09, 0.15)))], 0.013, bronce, "head", mat="bronce", n=4, lados=6)   # los rieles por donde la tapa corre hasta la nuca


def bomba():
    """corazón de bronce y vidrio atornillado a la espalda: voluta de caracol, ampolla de agua y cañerías como arterias"""
    c, n = V((0, -0.2, 1.4)), V((0, -0.62, 0.78)).normalized(); R = n.to_track_quat("Z", "Y"); RE = R.to_euler(); Q_ = lambda x, y, z: c + R @ V((x, y, z)); P = []; m = 30
    for i in range(m + 1): u = i / m; a = u * 6.9; r = 0.175 - 0.065 * u; P.append((t3(Q_(math.cos(a) * r, math.sin(a) * r, 0.01 + 0.03 * u)), 0.058 * (1 - 0.6 * u) + 0.012))
    f = F(16); f.tubo([p for p, _ in P], [r for _, r in P]); fo = F(); fo.bm.free(); fo.bm = funde(f, 0.006, 6); L.rigido("voluta", fo, bronce, r_fijo("chest"), tris=1000, mat="bronce")
    pieza(F(20).esf(t3(Q_(0, 0, 0.035)), (0.095, 0.095, 0.08), rot=RE), lambda p, nn: mezcla(mezcla("#1b4a48", "#6fae9a", ss(-0.2, 0.5, nz(p * 11) + 0.5 * nn.dot(n) - 0.3)), "#cfe0c8", 0.5 * ss(0.4, 0.7, nz(p * 30))), "chest", "agua", liso=True)
    for k in range(6): a = k * 1.047; tubo([t3(Q_(math.cos(a) * 0.105, math.sin(a) * 0.105, 0.02)), t3(Q_(math.cos(a) * 0.08, math.sin(a) * 0.08, 0.1)), t3(Q_(0, 0, 0.128))], 0.008, bronce, "chest", mat="bronce", n=2, lados=5)   # jaula del vidrio
    for s in (1, -1):   # cañerías en arco, de la bomba a los hombros y a los costados: se leen como alas cortadas
        for (A_, B_, C_, D_), r in ((((0.13, 0.05, 0.02), (0.3, -0.12, 1.62), (0.43, 0.06, 1.55), (0.4, 0.14, 1.4)), 0.024), (((0.15, -0.02, 0.0), (0.34, -0.3, 1.46), (0.43, -0.16, 1.28), (0.26, -0.06, 1.16)), 0.02), (((0.12, -0.1, 0.0), (0.27, -0.42, 1.28), (0.3, -0.36, 1.06), (0.16, -0.24, 0.98)), 0.016)):
            tubo([t3(Q_(s * A_[0], A_[1], A_[2])), (s * B_[0], *B_[1:]), (s * C_[0], *C_[1:]), (s * D_[0], *D_[1:])], r, bronce, "chest", mat="bronce", n=5, lados=8); aro(r * 1.25, r * 0.35, (s * B_[0], *B_[1:]), bronce, "chest", rot=hacia(V((s * C_[0], *C_[1:])) - Q_(s * A_[0], A_[1], A_[2])), mat="bronce", n=10, m=4)


def vientre():
    """la bolsa de agua: verde oscuro, tirante, con manos que empujan desde adentro"""
    f = F(18); c = V((0, -0.02, 0.9)); f.esf(t3(c), (0.165, 0.24, 0.165)); f.esf((0, 0.05, 0.84), (0.14, 0.16, 0.14)); f.esf((0, -0.1, 0.98), (0.13, 0.2, 0.12)); bm = funde(f, 0.005, 10)
    g = F(10)
    for a, z, gi in ((0.15, 0.84, 0.3), (1.2, 0.88, 0.9), (-1.25, 0.8, -0.4), (2.6, 0.84, 0.2)):
        p = V((math.sin(a) * 0.15, 0.05 + math.cos(a) * 0.15, z)); nn = V((math.sin(a), math.cos(a), -0.25)).normalized(); up = (V((0, 0, 1)) - nn * nn.z).normalized(); la = nn.cross(up); up, la = up * math.cos(gi) + la * math.sin(gi), la * math.cos(gi) - up * math.sin(gi); g.esf(t3(p), (0.03,) * 3)
        for j in range(5): w = (j - 2) * 0.36; d = up * math.cos(w) + la * math.sin(w); g.tubo([t3(p + d * 0.02), t3(p + d * (0.075 if 0 < j < 4 else 0.055))], [0.0105, 0.0075])
    dedos_ = BVHTree.FromBMesh(g.bm); Q, N = datos(bm); D = np.array([dedos_.find_nearest(V(q))[3] for q in Q]); ma = rampa(0.02, 0.0, D); ve = cresta(Q + 0.015 * ruido(Q, 8)[:, None], (9, 5, 9), (1, 3, 1), 4.5, 1.2); pon(bm, Q + N * (0.016 * ma + 0.003 * ve)[:, None])
    C = np.tile(rgb("#16363a"), (len(Q), 1)); C = tinte(C, "#4f8a7c", rampa(-0.2, 0.5, ruido(Q, 5) + 2.2 * (0.86 - Q[:, 2]))); C = tinte(C, "#7fa596", 0.4 * ma); C = tinte(C, "#2b2740", 0.75 * ve * (1 - ma)); parte("vientre", bm, 1300, np.clip(C, 0, 1), r_auto(["hips", "spine", "chest"], 0.12), "agua", 1.1, rayo=0.015)


def pelos():
    """el pelo: cae de la cabeza hasta casi tocar el suelo, en mechones pesados de agua"""
    col = lambda p, n: mezcla("#23262a", "#08090b", 0.5 + 0.9 * nz(V((p.x * 150, p.y * 150, p.z * 7)))); random.seed(8); cr = next(p for p in L.PARTES if p.nombre == "cara0").datos.t; ra = []
    for k in range(250):
        a = random.uniform(0.95, 2 * math.pi - 0.95); z = random.uniform(0.07, 0.2); h = cr.find_nearest(V((math.sin(a) * 0.09, 0.03 + math.cos(a) * 0.1, z))); ra.append((M_ @ h[0], RM @ h[1]))
    for k in range(52): a = (k - 25.5) / 25.5 * 1.1; h = cr.find_nearest(V((math.sin(a) * 0.08, 0.03 + math.cos(a) * 0.1, random.uniform(0.155, 0.2)))); ra.append((M_ @ h[0], RM @ h[1]))   # el nacimiento del pelo, partido al medio
    def regla(p): t = max(0.0, min(2.999, (1.28 - p.z) / 0.32)); i = int(t); u = ss(0.5, 1.0, t - i); o = {"mel%d" % i: 1 - u}; o["mel%d" % min(2, i + 1)] = o.get("mel%d" % min(2, i + 1), 0) + u; k = ss(1.2, 1.32, p.z); o = {b: w * (1 - k) for b, w in o.items()}; o["head"] = k; return _lim({b: w for b, w in o.items() if w > 0.003})
    mechas("melena", ra, lambda p: (p.x * 1.1 + (0.75 if p.x > 0 else -0.75) * ss(0.78, 0.9, p.y), -0.3, -0.8 + 0.4 * ss(0.78, 0.9, p.y)), lambda p: 0.98, 0.023, col, regla, cae=1.5, abre_=0.16, sem=4, tramos=7, grosor=0.009, desorden=0.19, mat="pelo")
    despeja(L.PARTES[-1])


def despeja(p):
    """corre a los lados los mechones que pasan por delante de la tapa: cada mechón entero se va para su lado, como cortina que se abre"""
    for bm in {id(b): b for b in (p.bm, p.alta) if b is not None}.values():
        visto = set(); fuera = []; bm.verts.index_update()
        for v in bm.verts:
            if v in visto: continue
            pila, gr = [v], []; visto.add(v)
            while pila:
                a = pila.pop(); gr.append(a)
                for e_ in a.link_edges:
                    b = e_.other_vert(a)
                    if b not in visto: visto.add(b); pila.append(b)
            gr.sort(key=lambda q: q.index); R = [gr[i:i + 3] for i in range(0, len(gr), 3)]; s = 1 if sum(q.co.x for q in gr) >= 0 else -1; j = 0.05 * (0.5 + nz(gr[0].co * 40)); D = []
            for r in R:   # cuánto se corre cada tramo, entero: punto por punto el mechón se estiraba como una lámina
                c = sum((q.co for q in r), V()) / len(r); w = MT.transposed() @ (c - CT); y = w.y / RT_; an = 1.2 * math.sqrt(max(0.0, 1 - min(1.0, y / 1.35) ** 2)) if y > 0 else 1.2 - 0.3 * ss(-1.2, -4.0, y)
                D.append(max(0.0, an * RT_ + j - s * c.x) * ss(-0.12, -0.04, w.z) if y < 1.35 else 0.0)
            for i in range(1, len(D)): D[i] = max(D[i], D[i - 1] * 0.85)   # de ahí a la punta sigue corrido
            for i in range(len(D) - 2, 0, -1): D[i] = max(D[i], D[i + 1] * 0.6)   # y hacia la raíz se va doblando
            if max(D) > 0.09: fuera += gr; continue   # los que nacen justo al centro quedaban doblados en codo: se sacan
            for _ in range(3): D = [D[0]] + [max(D[i], (D[i - 1] + 2 * D[i] + D[i + 1]) / 4) if i < len(D) - 1 else D[i] for i in range(1, len(D))]   # sin codos: el mechón se abre en curva
            for r, d in zip(R, D):
                for q in r: q.co.x += s * d
        print("== mechones fuera", len(fuera) // 24); bmesh.ops.delete(bm, geom=fuera, context="VERTS"); bm.normal_update()


def velo():
    """la sábana: pegada a las caderas, rota, y después arrastra detrás como cola"""
    G = []; nu, nv = 46, 60; EJ = [V(p) for p in CADENAS[1][2]]; EJ = [V((0, -0.22, 1.2))] + EJ[1:]
    for j in range(nv + 1):
        v = j / nv; t = v * 3; i = min(2, int(t)); u = t - i; a, b = EJ[i], EJ[i + 1]; c = a.lerp(b, u); w = 0.23 + 0.17 * math.sin(min(1, v * 1.6) * 1.57) + 0.12 * v
        for k in range(nu + 1):
            q = k / nu * 2 - 1; an = q * (1.75 - 0.55 * v); pl = 0.02 * (0.2 + v) * math.sin(q * 17 + 2 * v) + 0.011 * math.sin(q * 37 + 1.3); G.append((math.sin(an) * (w + pl), c.y - 0.03 + (1 - math.cos(an)) * (0.2 + 0.05 * v) - pl, max(0.012, c.z + (math.cos(an) - 1) * 0.13 * (1 - v) + pl * 0.5)))
    me = bpy.data.meshes.new("v"); me.from_pydata(G, [], [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]); bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me)
    if sum(q.normal.y for q in bm.faces) > 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm = afina(bm, 1)
    def roto(Q): x = Q[:, 0]; c = np.stack([x, 0 * x, 0 * x], 1); la = 0.1 + 0.3 * ruido(c, 8, (3, 1, 1)) + 0.1 * ruido(c, 33, (1, 2, 1)) + 0.55 * np.abs(x) ** 1.4; ra = cresta(c + 0.02 * ruido(Q, 7)[:, None], (12, 1, 1), (6, 2, 1), 6, 1) - 0.4 - rampa(0.45, 0.8, Q[:, 2] + 0.14 * ruido(c, 10)); return np.max([la - Q[:, 2], ra * 0.2, 0.16 * ruido(Q, 7, (3, 1, 8)) - 0.075], 0)
    rompe(bm, roto); dobladillo(bm, 0.007); pesos = r_auto(["hips", "velo0", "velo1", "velo2"], 0.07); base_ = tela_usada("#b4c0b4", "#54696a", 8.0, 0.0, barro=0.35, gasta="#e2e6da")
    def color(P, N, h): C = base_(P, N, h); C = tinte(C, "#26382c", 0.85 * rampa(0.42, 0.05, P[:, 2] + 0.12 * ruido(P, 7))); return tinte(C, "#6f8f7c", 0.5 * rampa(0.05, 0.35, ruido(P, (13, 13, 3), (1, 1, 4))))
    prenda("velo", bm, 2600, color, pesos, "mojada", 1.0, n=1, sem=9, trama=0.8)
    al = lambda p, n: mezcla("#33452a", "#141c12", 0.5 + 0.8 * nz(p * 30)); random.seed(3); ra = []
    for s in (1, -1):
        for k in range(13): q = V(HU["sh" + ("R" if s > 0 else "L")][1]).lerp(V(HU["el" + ("R" if s > 0 else "L")][1]), random.random()); ra.append((q + V((0, -0.035, -0.02)), V((0, -0.6, -0.4)).normalized()))
    mechas("algas", ra, lambda p: (0, -0.1, -1), lambda p: 0.36, 0.026, al, r_auto(["shL", "elL", "shR", "elR"], 0.03), cae=1.2, abre_=0.1, sem=6, tramos=4, grosor=0.006, desorden=0.2, mat="alga")


def arma():
    cuerpo(); vientre(); rostro(); tapa(); bomba(); pelos(); velo()
    if os.environ.get("ABRE"):   # solo para la foto: la tapa arriba, como aureola
        for p in L.PARTES:
            q = p.regla(p.bm.verts[:][0].co) if p.regla else {}
            if "tapa" in q:
                for b in {id(b): b for b in (p.bm, p.alta) if b is not None}.values(): M = Matrix.Translation(GOZ) @ Matrix.Rotation(R_(200), 4, "X") @ Matrix.Translation(-GOZ); bmesh.ops.transform(b, matrix=M, verts=b.verts); b.normal_update()
    for p in L.PARTES: print("%-12s %5d" % (p.nombre, sum(len(q.verts) - 2 for q in p.bm.faces)))


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    print("AHO_HUESOS", {h: [pa, *[round(c, 3) for c in comun.a_juego(p)]] for h, (pa, p) in HU.items()})
    comun.hacer("ahogado", arma, tex=2048, huesos=HU, punta=PU, foto=a[0] if a else None, sal=os.environ.get("SAL") or os.path.join(AQUI, "..", "..", "..", "modelos", "trajes", "t_ahogado.glb"), extras={"cuelgan": [], "jefe": "ahogado"})
