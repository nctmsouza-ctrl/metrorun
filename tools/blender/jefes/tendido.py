# EL TENDIDO, lo duro — la cruceta con sus aisladores, los cuernos de arco, el transformador que lleva a la espalda, las mantas de goma y los compañeros envueltos.
# La carne (crucificado, cuerpo y las cuatro extremidades) se esculpe aparte, en tendido-carne/ (LEEME.md). Las dos comparten esqueleto: tendido-huesos.json.
# Los linieros que subieron a devolver la luz y se quedaron arriba: la corriente los fundió en uno. Un crucificado en la cruceta, y debajo el cuerpo que lo carga.
# blender -b -P tools/blender/jefes/tendido.py -- [foto.png]   y después: node tools/blender/jefes/limpiar.js modelos/trajes/t_tendido.glb && npm run trajes t_tendido
# TEX=256: prueba rápida · MIRA=foto.png: solo la malla pintada, sin hornear · PIEZAS=torso,pelo: solo esas partes
import sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, "..", "pesadillas"))
import comun, caras as CA
from vestir import *
from piezas import _lim
L.MATS.update({"madera": (0.8, 0.0), "loza": (0.12, 0.225), "pintura": (0.42, 0.225), "cobre": (0.38, 0.75), "cable": (0.36, 0.225), "manta": (0.62, 0.225), "trafo": (0.5, 0.225)})
t3 = lambda q: tuple(float(c) for c in q)
CEN = V((0, -0.36, 2.23)); B_ = 1.04   # el transformador, a la espalda
HJ = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "tendido-huesos.json")))["hu"]; HU = {k: (q[0], (q[1], -q[3], q[2])) for k, q in HJ.items()}; PU = {}   # el mismo esqueleto de la carne (tendido-carne/rig.py)
EC = 1.5; M_ = Matrix.Translation(HU["cabeza"][1]) @ Euler((R_(-20), 0, R_(7))).to_matrix().to_4x4() @ Matrix.Scale(EC, 4); RM = M_.to_3x3().normalized()   # la cabeza, a tamaño natural y después a su lugar, mirando adelante y abajo
CADENAS = []
for s, n in ((1, "R"), (-1, "L")): CADENAS.append(("pecho", "vel" + n, [HU["vel%s%d" % (n, i)][1] for i in range(3)] + [(s * 0.69, -0.02, 1.88)])); PU["vel%s2" % n] = CADENAS[-1][2][3]
CAPULLOS = [(*HU["cap%d" % i][1], h) for i, h in enumerate((0.36, 0.34, 0.42))]
for i, (x, y, z, h) in enumerate(CAPULLOS): PU["cap%d" % i] = (x, y, z - h - 0.12)
BORNES = [t3(CEN + Euler((R_(-16), 0, 0)).to_matrix() @ V((x, 0.0, 0.52))) for x in (-0.17, 0.0, 0.17)]; print("TEN_BORNES", BORNES)   # puntas de los tres bornes: TEN_BORNES en jefe-tendido.js
PIEL = dict(a="#c4b7a6", b="#927a6c", frio="#75778a", rojo="#94584f", mancha="#5f4a5a", sucio=0.22)


# ------------------------------------------------ colores
def loza(p, n): return mezcla(mezcla(mezcla("#e9e3d3", "#b3a890", 0.5 * ss(0.1, 0.6, nz(p * 16))), "#4e3a2a", 0.6 * ss(0.3, 0.6, nz(p * 9 + V((1, 1, 6))))), "#1a1512", 0.4 * ss(0.014, 0.0, abs(nz(p * 13 + V((4, 2, 2))))))
def cobre(p, n): return mezcla(mezcla("#c07a42", "#6e3d1f", ss(-0.2, 0.4, nz(p * 10))), "#2a1a14", 0.6 * ss(0.15, 0.5, nz(p * 17 + V((3, 3, 1)))))
def cable(p, n): return mezcla("#201d20", "#0b0a0c", 0.5 + 0.7 * nz(p * 14))
def lata(p, n):   # pintura verde gris del transformador, con chorreos de óxido y hollín
    c = mezcla("#6e7a70", "#47514a", ss(-0.3, 0.5, nz(p * 4))); c = mezcla(c, "#6e3a20", 0.85 * ss(0.05, 0.4, nz(V((p.x * 9, p.y * 9, p.z * 1.4)) + V((4, 4, 4))))); return mezcla(c, "#141212", 0.75 * ss(0.1, 0.5, nz(p * 3 + V((1, 9, 9))) + 0.6 * (1.75 - p.z)))
def madera(a, b):
    a, b = V(a), V(b); ax = (b - a).normalized(); r1 = ax.orthogonal().normalized(); r2 = ax.cross(r1)
    def f(p, n):
        q = p - a; t = q.dot(ax); an = math.atan2(q.dot(r2), q.dot(r1)); g = nz(V((math.cos(an) * 2.2, math.sin(an) * 2.2, t * 2.0))) * 0.6 + nz(V((math.cos(an) * 7, math.sin(an) * 7, t * 0.8))) * 0.4
        c = mezcla("#8a745a", "#463628", 0.5 + 0.5 * math.sin(g * 9)); c = mezcla(c, "#1d1611", 0.85 * ss(0.8, 0.97, abs(math.sin(an * 5 + g * 3)))); return mezcla(c, "#a39c8c", 0.4 * ss(0.1, 0.5, nz(p * 5 + V((5, 5, 1)))))
    return f


# ------------------------------------------------ piel
def pellejo(nom, f, tris, peso, vox=0.006, P=None, usa=None, quema=None, post=None, suav=4, rayo=0.025, tinta=None):
    """bultos de f (y, si viene, un trozo de la malla humana), fundidos, esculpidos y pintados. quema(Q) 0..1: cuánto se carbonizó"""
    if P is not None:
        bm, _ = malla(P, QUADS, usa); bmesh.ops.holes_fill(bm, edges=[q for q in bm.edges if q.is_boundary], sides=0); bm = afina(bm, 1); me = bpy.data.meshes.new("u"); bm.to_mesh(me); f.bm.from_mesh(me); bpy.data.meshes.remove(me)
    bm = funde(f, vox, suav); Q, N = datos(bm); S = Q * 1.6; d, ve, g = piel_esculpe(S, N, 3.0, venas=2.2, flaco=2.0); d = d / 1.6; fi = cresta(Q + 0.01 * ruido(Q, 9)[:, None], (28, 28, 9), (2, 2, 1), 2.0, 1.5); d = d + 0.0032 * (fi - 0.3)
    if post: d = d + post(Q, N)
    pon(bm, Q + N * d[:, None])
    C = piel_color(Q * 1.1, N, 3.0, ve, g, **PIEL); C = tinte(C, "#f2ece0", 0.35 * rampa(0.5, 0.95, fi)); C = tinte(C, "#7d4a4c", 0.35 * rampa(0.3, 0.0, fi))
    if quema is not None:   # carbón con grietas donde todavía arde cobrizo
        q = np.clip(quema(Q) + 0.22 * ruido(Q, 10) + 0.1 * ruido(Q, 30), 0, 1); C = tinte(C, "#6d4436", 0.8 * rampa(0.15, 0.4, q)); C = tinte(C, "#17120f", 0.95 * rampa(0.35, 0.65, q)); C = tinte(C, "#b5592c", 0.75 * rampa(0.6, 0.9, q) * rampa(0.8, 0.97, cresta(Q, (17, 17, 9), (7, 1, 3), 3.0, 1)))
    if tinta: C = tinta(C, Q, ve, fi)
    return parte(nom, bm, tris, np.clip(C, 0, 1), peso, "carne", 1.2, rayo=rayo)


def cruceta():
    """la cruceta del poste cargada a la espalda: aisladores arriba, cadenas de loza en las puntas y los brazos amarrados con alambre"""
    c = V((0, 0.15, 2.53)); a, b = c + V((-1.16, 0, 0.0)), c + V((1.16, 0, 0.0)); bm = afina(F(8).caja(t3(c), (2.32, 0.075, 0.1), r=0.012).bm, 3); L.rigido("cruceta", bm, madera(a, b), r_fijo("pecho"), tris=170, mat="madera", prio=1.2)
    for s in (1, -1):
        for x, e_ in ((0.42, 1.0), (0.76, 1.15), (1.08, 1.0)): aislador((s * x, 0.15, 2.58), V((0, 0, 1)), 1.5 * e_, "pecho")
        for x in (0.5, 0.86):   # amarras
            aro(0.088, 0.007, (s * x, 0.235, 2.49), cobre, "pecho", rot=(0, R_(90), 0), mat="cobre", n=12, m=4, esc=(1, 1.3, 1)); aro(0.09, 0.006, (s * (x + 0.02), 0.235, 2.49), cobre, "pecho", rot=(0.1, R_(84), 0), mat="cobre", n=12, m=4, esc=(1, 1.3, 1))
        q = V((s * 1.12, 0.15, 2.47)); tubo([t3(q + V((0, 0, 0.04))), t3(q + V((0, 0, -0.36)))], 0.007, fierro, "pecho", n=1, lados=4)
        for i in range(5): pieza(F(12).torno([(0.0, -0.014), (0.02, -0.008), (0.05, -0.006), (0.04, 0.004), (0.0, 0.014)], c=t3(q + V((0, 0, -0.03 - 0.045 * i))), n=12), loza, "pecho", "loza", liso=True, prio=1.2)
        tubo([t3(q + V((0, 0, -0.3))), t3(q + V((s * 0.02, -0.02, -0.6))), t3(q + V((s * 0.05, 0.03, -0.95)))], 0.0085, cable, "pecho", mat="cable", n=3, lados=5)
        tubo([(s * 0.03, 0.09, 2.2), (s * 0.3, 0.13, 2.36), (s * 0.62, 0.15, 2.49)], 0.014, fierro, "pecho", n=3, lados=5)   # riostra


def aislador(c, up, s, bn):
    q = up.to_track_quat("Z", "Y").to_euler(); pr = [(0.008, 0), (0.034, 0.003), (0.035, 0.011), (0.014, 0.019), (0.027, 0.027), (0.027, 0.035), (0.012, 0.042), (0.019, 0.049), (0.017, 0.058), (0.0, 0.062)]
    pieza(F(12).torno([(r * s, z * s) for r, z in pr], c=t3(c), n=12, rot=q), loza, bn, "loza", liso=True, prio=1.3)   # torneado directo: al reducirlo desde una malla fina quedaba como plato quebrado


def cuernos():
    """los cuernos de arco: dos varas de cobre que se abren en V desde la cabeza, sobre aisladores"""
    for s in (1, -1):
        b = M_ @ V((s * 0.062, -0.015, 0.16)); aislador(b, V((s * 0.35, -0.1, 1)).normalized(), 1.5, "cabeza")
        tubo([t3(b + V((0, 0, 0.07))), t3(b + V((s * 0.03, -0.01, 0.2))), t3(b + V((s * 0.1, -0.03, 0.34))), t3(b + V((s * 0.21, -0.05, 0.45))), t3(b + V((s * 0.38, -0.07, 0.5)))], 0.017, cobre, "cabeza", mat="cobre", n=5, lados=7)
        pieza(F(8).esf(t3(b + V((s * 0.385, -0.071, 0.501))), 0.025), cobre, "cabeza", "cobre", liso=True)
        tubo([t3(b + V((0, 0, 0.0))), t3(b + V((s * 0.04, -0.12, -0.04))), t3(b + V((s * 0.02, -0.2, -0.22))), (s * 0.05, 0.12, 2.5)], 0.011, cable, "cabeza", mat="cable", n=4, lados=5, regla=r_auto(["cabeza", "cuello", "pecho"], 0.04))


def trafo():
    """el transformador que lleva a la espalda: lata, aletas y arriba los tres bornes de loza; la carne que lo sujeta va en tendido-carne"""
    c = CEN; rot = Euler((R_(-16), 0, 0)); RR = rot.to_matrix(); P = lambda x, y, z: c + RR @ V((x, y, z)) * B_
    L.rigido("trafo", afina(F(32).torno([(0.0, -0.27), (0.2, -0.27), (0.22, -0.25), (0.22, -0.1), (0.225, 0.05), (0.22, 0.2), (0.235, 0.21), (0.235, 0.235), (0.2, 0.25), (0.12, 0.28), (0.0, 0.29)], c=(0, 0, 0), n=36).bm, 1), lambda p, n: lata(P(*p), n), r_fijo("cuerpo"), tris=420, mat="trafo")
    M = Matrix.Translation(c) @ RR.to_4x4() @ Matrix.Scale(B_, 4); p = L.PARTES[-1]
    for b in {id(b): b for b in (p.bm, p.alta) if b is not None}.values(): bmesh.ops.transform(b, matrix=M, verts=b.verts); b.normal_update()
    p.color = lata
    for k in range(20):   # aletas
        a = math.radians(k * 18); r = 0.262; box(t3(P(math.cos(a) * r, math.sin(a) * r, -0.02)), (0.1, 0.011, 0.46), lata, "cuerpo", rot=tuple((RR @ Matrix.Rotation(a, 3, "Z")).to_euler()), bev=0.004, mat="trafo")
    for x, y, z in BORNES:
        q = V((x, y, z)); base_ = q + V((-x * 0.2, 0.06, -0.26)); up = (q - base_).normalized(); e_ = up.to_track_quat("Z", "Y").to_euler(); pr = [(0.0, 0), (0.05, 0.0)]
        for i in range(5): w = 0.066 - 0.007 * i; h = 0.02 + 0.042 * i; pr += [(w * 0.55, h), (w, h + 0.008), (w * 1.02, h + 0.016), (w * 0.55, h + 0.026)]
        L.rigido("borne", F(20).torno(pr + [(0.02, 0.235), (0.0, 0.24)], c=t3(base_), n=20, rot=e_), loza, r_fijo("cuerpo"), tris=260, mat="loza", prio=1.4); cy2(0.015, 0.05, t3(q - up * 0.02), cobre, "cuerpo", rot=tuple(e_), mat="cobre", bev=0.003)
        tubo([t3(q), t3(q + V((x * 0.5, 0.06, 0.05))), (x * 1.7, 0.02, 2.7), (x * 2.3, 0.14, 2.57)], 0.011, cable, "cuerpo", mat="cable", n=4, lados=5, regla=r_auto(["cuerpo", "pecho"], 0.1))


def mantas():
    """mantas de goma naranja de los linieros, colgadas de la cruceta como alas: chamuscadas y en tiras abajo"""
    for s, n in ((1, "R"), (-1, "L")):
        C = [V(p) for p in next(c[2] for c in CADENAS if c[1] == "vel" + n)]; G = []; nu, nv = 64, 62
        for j in range(nv + 1):
            v = j / nv; i = min(2, int(v * 3)); c = C[i].lerp(C[i + 1], v * 3 - i)
            for k in range(nu + 1):
                u = k / nu; x = 0.2 + 0.88 * u; cae = 0.045 * abs(math.sin(u * math.pi * 3)) * (1 - v); pl = (0.012 + 0.05 * v) * math.sin(u * 22 + 1.5 * v) + 0.014 * math.sin(u * 51 + 2); G.append((s * (x + 0.1 * v * (u - 0.35)), c.y - 0.03 + pl - 0.07 * math.sin(v * 3.1) * math.sin(u * 3.1), 2.5 + (c.z - C[0].z) - cae - 0.05 * v * math.cos(u * 4)))
        me = bpy.data.meshes.new("v"); me.from_pydata(G, [], [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i)[::-s] for j in range(nv) for i in range(nu)]); bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me); bm = afina(bm, 1)
        def roto(Q, s=s): x = np.abs(Q[:, 0]); c = np.stack([x, 0 * x + s, 0 * x], 1); la = 2.0 + 0.16 * ruido(c, 7, (3, 1, 1)) + 0.12 * ruido(c, 31, (1, 2, 1)) + 0.2 * np.abs(x - 0.62); ra = cresta(c + 0.02 * ruido(Q, 7)[:, None], (11, 1, 1), (6, 2, 1), 6, 1) - 0.3 - rampa(2.0, 2.35, Q[:, 2] + 0.2 * ruido(c, 10)); return np.max([la - Q[:, 2], ra * 0.2, 0.16 * ruido(Q, 8, (3, 1, 8)) - 0.075], 0)
        rompe(bm, roto); orilla(bm, 4); dobladillo(bm, 0.008); base_ = tela_usada("#ee7d1c", "#b04c14", 4.0 + s, 0.0, barro=0.2, gasta="#ffb060")
        def color(P, N, h, base_=base_): C = base_(P, N, h); q = rampa(2.4, 1.95, P[:, 2] + 0.22 * ruido(P, 6)); C = tinte(C, "#4a2a1c", 0.8 * rampa(0.2, 0.6, q)); return tinte(C, "#120e0d", 0.95 * rampa(0.6, 0.95, q))
        prenda("manta" + n, bm, 850, color, r_auto(["pecho", "vel%s0" % n, "vel%s1" % n, "vel%s2" % n], 0.07), "manta", 1.1, n=0, sem=9 + s, trama=0.7)


def capullos():
    """los compañeros: envueltos en cable, colgando de la panza"""
    for i, (x, y, z, h) in enumerate(CAPULLOS):   # cuelgan de los pies: piernas juntas, caderas, hombros, cabeza y un brazo que se les soltó
        bn = "cap%d" % i; w = lambda u, dx=0.0, dy=0.0: (x + dx, y + dy, z - 0.08 - h * u); f = F(12); f.tubo([w(0.0, 0, 0.03), w(0.05), w(0.28), w(0.46), w(0.58), w(0.72)], [0.018, 0.028, 0.04, 0.055, 0.047, 0.06]); f.tubo([w(0.75, -0.055), w(0.75, 0.055)], 0.034); f.tubo([w(0.78), w(0.86)], 0.024); f.esf(w(0.93, 0, 0.012), (0.036, 0.042, 0.048))
        bm = funde(f, 0.005, 4); Q, N = datos(bm); a = np.arctan2(Q[:, 1] - y, Q[:, 0] - x); ve = np.sin(a + Q[:, 2] * 2 * math.pi / 0.026 + 3 * ruido(Q, 11)); pon(bm, Q + N * (0.0012 * ve + 0.005 * ruido(Q, 18))[:, None]); C = np.tile(rgb("#d6ccb8"), (len(Q), 1)); C = tinte(C, "#6b5848", rampa(0.1, -0.9, ve)); C = tinte(C, "#6a4232", 0.5 * rampa(0.1, 0.4, ruido(Q, 7))); C = tinte(C, "#1b1412", 0.9 * rampa(-0.02, -0.2, Q[:, 2] - z + 0.08 * ruido(Q, 9) + 0.02) * 0 + 0.9 * rampa(0.18, 0.0, z - Q[:, 2] + 0.08 * ruido(Q, 9))); parte("capullo%d" % i, bm, 460, np.clip(C, 0, 1), r_fijo(bn), "manta", 1.0)
        s = 1 if i % 2 else -1; f = F(10); f.tubo([w(0.77, s * 0.07), w(0.95, s * 0.09, 0.02), w(1.12, s * 0.08, 0.03)], [0.02, 0.015, 0.011]); mano(f, w(1.12, s * 0.08, 0.03), (0, 0.1, -1), (s, 0, 0), s, 0.62); pellejo("suelto%d" % i, f, 240, r_fijo(bn), 0.0045, suav=2, quema=lambda Q: rampa(0.05, -0.1, Q[:, 2] - z + h * 1.1))
        P = []
        for q in range(20): u = q / 19; a = u * 4.5 * 2 * math.pi; r = float(np.interp(u, [0, 0.3, 0.55, 0.75, 1], [0.034, 0.05, 0.064, 0.057, 0.072])); P.append(w(0.04 + 0.7 * u, math.cos(a) * r, math.sin(a) * r))
        tubo(P, 0.0065, cable, bn, mat="cable", n=1, lados=3); tubo([(x * 0.7, y * 0.8, z + 0.04), (x, y, z - 0.03), w(0.06)], 0.012, cable, bn, mat="cable", n=2, lados=4)


TODO = dict(cruceta=cruceta, cuernos=cuernos, trafo=trafo, mantas=mantas, capullos=capullos)
def arma():
    for n in os.environ.get("PIEZAS", ",".join(TODO)).split(","): TODO[n]()
    c = {}
    for p in L.PARTES: c[p.nombre] = c.get(p.nombre, 0) + sum(len(q.verts) - 2 for q in p.bm.faces)
    print("TRIS", sum(c.values()), c)
    if os.environ.get("MIRA"): mira(os.environ["MIRA"]); sys.stdout.flush(); os._exit(0)


def mira(png):
    """foto rápida de la malla fina con su color por vértice"""
    sc = bpy.context.scene; mat = bpy.data.materials.new("m"); mat.use_nodes = True; nt = mat.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); at = nt.nodes.new("ShaderNodeVertexColor"); at.layer_name = "c"; nt.links.new(at.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.5; G = []
    for p in L.PARTES:
        bm = p.alta or p.bm; me = bpy.data.meshes.new("p"); bm.normal_update(); bm.to_mesh(me); ca = me.color_attributes.new("c", "FLOAT_COLOR", "POINT"); co = p.color
        for v in me.vertices: q = co(v.co, v.normal) if callable(co) else hexc(co); ca.data[v.index].color = (*[float(x) ** 2.2 for x in q[:3]], 1)
        me.materials.append(mat)
        for q in me.polygons: q.use_smooth = True
        G.append(me)
    for nom, en, rot, col in (("k", 3.0, (0.85, 0, 0.6), (1, 0.95, 0.88)), ("f", 1.0, (1.1, 0, -1.0), (0.75, 0.85, 1)), ("c", 2.0, (-1.2, 0, 0.3), (0.7, 0.8, 1))): q = bpy.data.lights.new(nom, "SUN"); q.energy = en; q.color = col; lo = bpy.data.objects.new(nom, q); lo.rotation_euler = rot; sc.collection.objects.link(lo)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; next(n for n in w.node_tree.nodes if n.type == "BACKGROUND").inputs[0].default_value = (0.1, 0.11, 0.14, 1)
    an = float(os.environ.get("ANCHO", "4.4"))
    for k, g in enumerate((math.pi + 0.45, 0.6)):
        for me in G: o = bpy.data.objects.new("o", me); o.location = ((k - 0.5) * an, 0, 0); o.rotation_euler = (0, 0, g); sc.collection.objects.link(o)
    cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = an * 2; co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); co.location = (0, -12, float(os.environ.get("ALTO", "1.45")) + 1.2); co.rotation_euler = (math.pi / 2 - 0.1, 0, 0); sc.camera = co
    sc.render.resolution_x, sc.render.resolution_y = 1700, 800; sc.render.filepath = png; sc.render.engine = "BLENDER_EEVEE"; sc.view_settings.view_transform = "Standard"; bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    print("TEN_HUESOS", {h: [pa, *[round(c, 3) for c in comun.a_juego(p)]] for h, (pa, p) in HU.items()})
    comun.hacer("tendido", arma, tex=2048, huesos=HU, punta=PU, foto=a[0] if a else None, sal=os.environ.get("SAL") or os.path.join(AQUI, "..", "..", "..", "modelos", "trajes", "t_tendido.glb"), extras={"cuelgan": [], "jefe": "tendido"})
