# EL TENDIDO, lo duro — las crucetas que lleva en los codos con sus aisladores, los zunchos y peldaños del poste, los tres bornes del espinazo y los compañeros envueltos.
# La carne (el hombre que cuelga y las cuatro extremidades) se esculpe aparte, en tendido-carne/ (LEEME.md). Las dos comparten esqueleto: tendido-huesos.json. Los cables los tiende el juego (jefe-tendido-cables.js).
# Los linieros que subieron a devolver la luz y se quedaron arriba: la corriente los fundió en uno. Sus antebrazos son dos postes, y él cuelga entre ellos de sus propios tendones.
# blender -b -P tools/blender/jefes/tendido.py -- [foto.png]   y después: node tools/blender/jefes/limpiar.js modelos/trajes/t_tendido.glb && npm run trajes t_tendido
# TEX=256: prueba rápida · MIRA=foto.png: solo la malla pintada, sin hornear · PIEZAS=torso,pelo: solo esas partes
import sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, "..", "pesadillas"))
import comun, caras as CA
from vestir import *
from piezas import _lim
L.MATS.update({"madera": (0.8, 0.0), "loza": (0.12, 0.225), "pintura": (0.42, 0.225), "cobre": (0.38, 0.75), "cable": (0.36, 0.225), "manta": (0.62, 0.225), "trafo": (0.5, 0.225)})
t3 = lambda q: tuple(float(c) for c in q)
DAT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "tendido-huesos.json"))); g_ = lambda q: V((q[0], -q[2], q[1])); HU = {k: (q[0], t3(g_(q[1:]))) for k, q in DAT["hu"].items()}; PU = {}   # el mismo esqueleto de la carne
CZ, EJ = (g_(q) for q in DAT["cruceta"]); CAPULLOS = [(*HU["cap%d" % i][1], h) for i, h in enumerate((0.40, 0.34))]
for i, (x, y, z, h) in enumerate(CAPULLOS): PU["cap%d" % i] = (x, y, z - h - 0.3)
BORNES = [(g_(p), g_(d).normalized()) for p, d in DAT["bornes"]]; print("TEN_BORNES", [[round(c, 3) for c in comun.a_juego(p + d * 0.27)] for p, d in BORNES])   # sus puntas: TEN_BORNES en jefe-tendido.js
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
    """en cada codo, la punta de un poste: dos maderos apernados que atraviesan la carne, tres aisladores y las riostras de fierro"""
    for s, bn in ((1, "t1"), (-1, "t3")):
        m = lambda p: V((s * p[0], p[1], p[2])); c, e_ = m(CZ), m(EJ); an = math.atan2(e_.y, e_.x); up = V((0, 0, 1)); la = V((0, 1, 0)); up = (up - e_ * up.dot(e_)).normalized(); la = up.cross(e_).normalized(); R = Matrix((e_, la, up)).transposed()
        for k in (1, -1):
            q = c + la * 0.062 * k; bm = afina(F(8).caja((0, 0, 0), (1.08, 0.05, 0.1), r=0.009).bm, 3); bmesh.ops.transform(bm, matrix=Matrix.Translation(q) @ R.to_4x4(), verts=bm.verts); bm.normal_update(); L.rigido("cruceta", bm, madera(q - e_ * 0.54, q + e_ * 0.54), r_fijo(bn), tris=200, mat="madera", prio=1.3)
        for x in (-0.47, -0.27, 0.27, 0.47): tubo([t3(c + e_ * x - la * 0.105), t3(c + e_ * x + la * 0.105)], 0.011, fierro, bn, n=1, lados=6)   # pernos
        for x, h in ((-0.42, 0.05), (0.0, 0.17), (0.42, 0.05)):
            p = c + e_ * x + up * h; tubo([t3(p - up * 0.1), t3(p + up * 0.03)], 0.013, fierro, bn, n=1, lados=6); aislador(p, up, 3.4 if x else 3.9, bn, vidriada)
        for k in (1, -1): tubo([t3(c + e_ * 0.33 * k - up * 0.03 + la * 0.09), t3(c + e_ * 0.12 * k - up * 0.27 + la * 0.13)], 0.012, fierro, bn, n=1, lados=5)   # riostras
        # el antebrazo como poste: zunchos y los peldaños por donde subían
        a, b = V(HU[bn][1]), V(HU["m" + bn[1]][1]); d = (b - a).normalized(); l = d.cross(V((0, 1, 0))).normalized(); w = l.cross(d)
        for t, ra in ((0.575, 0.153), (0.61, 0.150), (0.83, 0.124)): aro(ra, 0.0085, t3(a.lerp(b, t)), fierro, bn, rot=tuple(d.to_track_quat("Z", "Y").to_euler()), n=20, m=5, esc=(1, 1, 1.9))
        for k in range(8):
            t = 0.33 + 0.068 * k; g = 1 if k % 2 else -1; ra = float(np.interp(t, [0.3, 0.45, 0.75, 0.95], [0.165, 0.150, 0.112, 0.100])); p = a.lerp(b, t); o = (l * g * 0.93 + w * 0.35).normalized()
            tubo([t3(p + o * ra * 0.6), t3(p + o * (ra + 0.085)), t3(p + o * (ra + 0.09) - d * 0.035)], 0.0095, fierro, bn, n=1, lados=5)


def vidriada(p, n): return mezcla(mezcla(mezcla("#7a3517", "#3c170b", ss(-0.3, 0.5, nz(p * 9))), "#c98a52", 0.35 * ss(0.35, 0.6, nz(p * 15 + V((2, 7, 1))))), "#120b08", 0.7 * ss(0.1, 0.5, nz(p * 6 + V((5, 1, 3)))))


def aislador(c, up, s, bn, col=loza):
    q = up.to_track_quat("Z", "Y").to_euler(); pr = [(0.008, 0), (0.034, 0.003), (0.035, 0.011), (0.014, 0.019), (0.027, 0.027), (0.027, 0.035), (0.012, 0.042), (0.019, 0.049), (0.017, 0.058), (0.0, 0.062)]
    pieza(F(18).torno([(r * s, z * s) for r, z in pr], c=t3(c), n=18, rot=q), col, bn, "loza", liso=True, prio=1.3)   # torneado directo: al reducirlo desde una malla fina quedaba como plato quebrado


def bornes():
    """los tres bornes de loza blanca que le salen de las vértebras, con la punta de cobre"""
    for p, up in BORNES:
        e_ = up.to_track_quat("Z", "Y").to_euler(); pr = [(0.0, 0), (0.06, 0.0)]
        for i in range(5): w = 0.078 - 0.008 * i; h = 0.02 + 0.042 * i; pr += [(w * 0.55, h), (w, h + 0.008), (w * 1.02, h + 0.016), (w * 0.55, h + 0.026)]
        L.rigido("borne", F(20).torno(pr + [(0.024, 0.235), (0.0, 0.24)], c=t3(p), n=20, rot=e_), loza, r_fijo("de" if p.y > 0 else "cuerpo"), tris=260, mat="loza", prio=1.4); cy2(0.018, 0.06, t3(p + up * 0.25), cobre, "de" if p.y > 0 else "cuerpo", rot=tuple(e_), mat="cobre", bev=0.003)


def capullos():
    """los compañeros: envueltos en cable, colgando de la punta de cada cruceta por una cadena de loza"""
    for i, (x, y, z0, h) in enumerate(CAPULLOS):
        bn = "cap%d" % i; z = z0 - 0.22; tubo([(x, y, z0 + 0.05), (x, y, z + 0.02)], 0.009, fierro, bn, n=1, lados=5)
        for k in range(4): pieza(F(14).torno([(0.0, -0.014), (0.022, -0.008), (0.058, -0.006), (0.044, 0.006), (0.0, 0.016)], c=(x, y, z0 - 0.03 - 0.048 * k), n=14), vidriada, bn, "loza", liso=True, prio=1.2)
        # cuelgan de los pies: piernas juntas, caderas, hombros, cabeza y un brazo que se les soltó
        w = lambda u, dx=0.0, dy=0.0: (x + dx, y + dy, z - 0.08 - h * u); f = F(12); f.tubo([w(0.0, 0, 0.03), w(0.05), w(0.28), w(0.46), w(0.58), w(0.72)], [0.018, 0.028, 0.04, 0.055, 0.047, 0.06]); f.tubo([w(0.75, -0.055), w(0.75, 0.055)], 0.034); f.tubo([w(0.78), w(0.86)], 0.024); f.esf(w(0.93, 0, 0.012), (0.036, 0.042, 0.048))
        bm = funde(f, 0.005, 4); Q, N = datos(bm); a = np.arctan2(Q[:, 1] - y, Q[:, 0] - x); ve = np.sin(a + Q[:, 2] * 2 * math.pi / 0.026 + 3 * ruido(Q, 11)); pon(bm, Q + N * (0.0012 * ve + 0.005 * ruido(Q, 18))[:, None]); C = np.tile(rgb("#d6ccb8"), (len(Q), 1)); C = tinte(C, "#6b5848", rampa(0.1, -0.9, ve)); C = tinte(C, "#6a4232", 0.5 * rampa(0.1, 0.4, ruido(Q, 7))); C = tinte(C, "#1b1412", 0.9 * rampa(-0.02, -0.2, Q[:, 2] - z + 0.08 * ruido(Q, 9) + 0.02) * 0 + 0.9 * rampa(0.18, 0.0, z - Q[:, 2] + 0.08 * ruido(Q, 9))); parte("capullo%d" % i, bm, 460, np.clip(C, 0, 1), r_fijo(bn), "manta", 1.0)
        s = 1 if i % 2 else -1; f = F(10); f.tubo([w(0.77, s * 0.07), w(0.95, s * 0.09, 0.02), w(1.12, s * 0.08, 0.03)], [0.02, 0.015, 0.011]); mano(f, w(1.12, s * 0.08, 0.03), (0, 0.1, -1), (s, 0, 0), s, 0.62); pellejo("suelto%d" % i, f, 240, r_fijo(bn), 0.0045, suav=2, quema=lambda Q: rampa(0.05, -0.1, Q[:, 2] - z + h * 1.1))
        P = []
        for q in range(20): u = q / 19; a = u * 4.5 * 2 * math.pi; r = float(np.interp(u, [0, 0.3, 0.55, 0.75, 1], [0.034, 0.05, 0.064, 0.057, 0.072])); P.append(w(0.04 + 0.7 * u, math.cos(a) * r, math.sin(a) * r))
        tubo(P, 0.0065, cable, bn, mat="cable", n=1, lados=3); tubo([(x, y, z + 0.03), (x, y, z - 0.03), w(0.06)], 0.012, cable, bn, mat="cable", n=2, lados=4)


TODO = dict(cruceta=cruceta, bornes=bornes, capullos=capullos)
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
