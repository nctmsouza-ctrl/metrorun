# Metrorunners · tools/blender/pesadillas/comun.py — lo que comparten las Pesadillas: carne, ropa gastada, cabezas, manos, esqueleto, pesos y foto de control.
# Cada criatura es un archivo con H (huesos), PUNTA (dónde termina el último hueso de cada cadena) y arma(); se hacen con hacer.py.
# Medidas reales en metros, en las coordenadas de Blender (X derecha, Y frente, Z arriba). En el juego: (x, z, -y).
import sys, os, math, random
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, "..", "trajes")); sys.path.insert(0, os.path.join(AQUI, ".."))
from piezas import *
from piezas import _lim
import numpy as np
import taller as _T
from mathutils import Vector, Matrix, Euler, noise
nz = noise.noise; V = Vector; R_ = math.radians
L.MATS.update({"carne": (0.5, 0.0), "negra": (0.2, 0.0), "hueso": (0.62, 0.0), "galva": (0.5, 0.15), "alga": (0.4, 0.0), "ceniza": (0.95, 0.0)})


def _fx_carne(p, nh, base, k, rug, met, curv, ao):   # piel: poros, brillo húmedo en las hendiduras y sangre casi negra metida en los rincones
    g = nz(p * 60); h = ss(0.72, 0.3, ao); base = mezcla(base, (0.16, 0.05, 0.06), 0.55 * h)
    return base, (0.55 + 0.45 * k) * (1 + 0.06 * g + 0.04 * nz(p * 180)), rug - 0.22 * h + 0.08 * g, met, nh + L.noise.noise_vector(p * 150) * 0.05


L.MAT_FX["carne"] = _fx_carne
H, PUNTA = {}, {}
P_ = lambda h: V(H[h][1])


def tubo(pts, r, col, bn, n=2, lados=None, **kw): return _T.tube(pts, r, col, bn, n=n, lados=lados or (4 if r < 0.007 else 6 if r < 0.02 else 8), **kw)
def aro(R, r, loc, col, bn, rot=(0, 0, 0), mat=None, n=14, m=5, esc=(1, 1, 1), **k): return pieza(F().toro(loc, R, r, _T._rot(rot), esc, n=n, m=m), col, bn, mat, liso=True, **k)
def hacia(d): return V(d).to_track_quat("Z", "Y").to_euler()   # giro que lleva el eje Z hacia d


def segmentos(nombres):
    hijos = {}
    for h, (pa, p) in H.items():
        if pa: hijos.setdefault(pa, []).append(h)
    S = []
    for h in nombres:
        a = P_(h); bs = [P_(c) for c in hijos.get(h, []) if c in nombres] or [V(PUNTA.get(h, a + V((0, 0, 0.05))))]
        for b in bs: S.append((h, a, b))
    return S


def r_auto(nombres=None, sig=0.04):
    """pesos por cercanía a los huesos nombrados"""
    S = segmentos(nombres or list(H))
    def f(p):
        d = []
        for h, a, b in S:
            ab = b - a; t = max(0.0, min(1.0, (p - a).dot(ab) / max(1e-9, ab.length_squared))); d.append(((a + ab * t - p).length, h))
        d.sort(); o = {}
        for q, h in d[:4]: o[h] = max(o.get(h, 0), math.exp(-(q - d[0][0]) / sig))
        t = sum(o.values()); return _lim({h: w / t for h, w in o.items()})
    return f


# ------------------------------------------------ colores
def carne(a="#b3a399", b="#6d5a5c", lividez="#4c3d52", vena="#3a2233", suelo=0.0, sem=0.0):
    """piel pálida de pesadilla: manchas, venas oscuras, lividez"""
    o = V((sem, sem * 0.7, 1))
    def f(p, n):
        c = mezcla(a, b, ss(-0.25, 0.35, nz(p * 5 + o))); c = mezcla(c, lividez, 0.6 * ss(0.05, 0.4, nz(p * 2.6 + o * 3)))
        v = abs(nz(V((p.x * 22, p.y * 22, p.z * 11)) + o)) + 0.04 * nz(p * 90)
        if v < 0.04: c = mezcla(c, vena, 0.65 * (1 - v / 0.04))
        c = mezcla(c, "#7d3b36", 0.35 * ss(0.3, 0.6, nz(p * 13 + o)))
        return mezcla(c, "#2a2420", 0.7 * ss(suelo, 0.02, p.z) * (0.6 + 0.4 * nz(p * 16))) if suelo else c
    return f


def tela(a, b=None, mancha="#1c0d0e", cuanto=0.5, raya=None, suelo=0.5, sem=0.0):
    """ropa usada: desteñida, con mugre desde abajo y manchas casi negras de sangre vieja"""
    b = b or mezcla(a, "#1a1a1c", 0.5); o = V((sem * 1.3, 4 + sem, sem))
    def f(p, n):
        c = mezcla(a, b, ss(-0.3, 0.45, nz(p * 4 + o)))
        if raya: c = raya(p, n, c)
        c = mezcla(c, mancha, cuanto * ss(0.16, 0.3, nz(p * 3.4 + o * 2) + 0.12 * nz(p * 30)))
        return mezcla(c, "#2b2621", 0.65 * ss(suelo, 0.05, p.z) * (0.6 + 0.5 * nz(p * 9)))
    return f


def hueso(p, n): return mezcla(mezcla("#cdbf9f", "#8a7656", ss(-0.2, 0.5, nz(p * 12))), "#3b2018", 0.55 * ss(0.1, 0.5, nz(p * 7 + V((3, 1, 2)))))
def negra(p, n): return mezcla("#25090c", "#0c0405", 0.5 + 0.5 * nz(p * 25))
def fierro(p, n):
    c = mezcla("#4a4642", "#2a2826", 0.5 + 0.5 * nz(p * 18)); return mezcla(mezcla(c, "#7a4526", 0.7 * ss(0.2, 0.6, nz(p * 7 + V((2, 1, 5))))), "#a06a3a", 0.3 * ss(0.6, 0.8, nz(p * 40)))
def tubo_metro(p, n): return mezcla(mezcla("#b9bcbd", "#74787a", ss(-0.2, 0.5, nz(p * 8))), "#3a1d18", 0.6 * ss(0.2, 0.5, nz(p * 5 + V((8, 2, 1)))))


# ------------------------------------------------ partes del cuerpo
def cabeza(nom, bn, c, rot=(0, 0, 0), esc=1.0, col=None, pelo=None, boca=0.5, tris=1300, dientes=True, cuenca="#120a0c", ojo=None, largo=1.0):
    """cabeza humana deformada: cuencas y boca hundidas de verdad en la malla. boca: cuánto abre (0..1) · ojo: color del punto de adentro o None"""
    col = col or carne(); Q = Euler(rot).to_matrix(); c = V(c); W = lambda x, y, z: c + Q @ (V((x, y, z * largo)) * esc); Qi = Q.inverted(); ab = boca
    f = F(16); er = Euler(rot)
    f.esf(W(0, -0.015, 0.045), tuple(q * esc for q in (0.083, 0.1, 0.088)), er); f.esf(W(0, 0.035, 0.0), tuple(q * esc for q in (0.068, 0.066, 0.07)), er)
    f.esf(W(0, 0.045 - 0.02 * ab, -0.075 - 0.04 * ab), tuple(q * esc for q in (0.048, 0.05, 0.034)), er)
    for s in (1, -1):
        f.tubo([W(s * 0.062, 0.02, -0.02), W(s * 0.055, 0.02, -0.06 - 0.03 * ab), W(s * 0.02, 0.07 - 0.02 * ab, -0.09 - 0.045 * ab)], [0.022 * esc, 0.02 * esc, 0.018 * esc])
        f.tubo([W(s * 0.06, 0.06, 0.0), W(s * 0.03, 0.092, 0.005)], 0.017 * esc); f.tubo([W(s * 0.062, 0.062, 0.05), W(s * 0.012, 0.094, 0.044)], 0.016 * esc)
        f.esf(W(s * 0.085, -0.01, 0.005), tuple(q * esc for q in (0.012, 0.022, 0.032)), er)
    f.tubo([W(0, 0.09, 0.035), W(0, 0.112, -0.012)], [0.012 * esc, 0.017 * esc])
    OJ = [(s * 0.034, 0.1, 0.022, 0.026) for s in (1, -1)]; BO = (0, 0.1, -0.058 - 0.022 * ab, 0.03 + 0.012 * ab)
    def hund(p):
        q = Qi @ (p - c) / esc; q.z /= largo; d = V((0, 0, 0))
        for (x, y, z, r) in OJ: k = math.exp(-(((q.x - x) / r) ** 2 + ((q.z - z) / (r * 0.8)) ** 2)) * (q.y > 0.02); d.y -= 0.036 * k
        k = math.exp(-((q.x / 0.032) ** 4 + ((q.z - BO[2]) / BO[3]) ** 4)) * (q.y > 0.02) * ab; d.y -= 0.07 * k
        return p + Q @ d * esc
    def pinta(p, n):
        q = Qi @ (p - c) / esc; q.z /= largo; b = col(p, n)
        for (x, y, z, r) in OJ: b = mezcla(b, cuenca, 0.95 * ss(1.15, 0.6, math.hypot((q.x - x) / r, (q.z - z) / (r * 0.85))) * (q.y > 0.02))
        return mezcla(b, "#1a0609", 0.95 * ss(1.1, 0.75, math.hypot(q.x / 0.034, (q.z - BO[2]) / BO[3])) * (q.y > 0.02) * (ab > 0.1))
    L.blando(nom, f, pinta, r_fijo(bn), tris=tris, voxel=0.0055 * esc, suav=3, post=hund, pliegue=L.pliegues(0.0015 * esc, 30, 12), mat="carne", prio=1.5)
    if dientes and ab > 0.2:
        for k in range(5):
            x = (k - 2) * 0.0115
            for z, s in ((BO[2] + 0.02 + 0.01 * ab, -1), (BO[2] - 0.022 - 0.01 * ab, 1)): pieza(F(4).cil(W(x, 0.062 - 26 * x * x, z + s * -0.006), W(x, 0.066 - 26 * x * x, z + s * 0.014), 0.0042 * esc, 0.003 * esc), "#b7a680" if k % 3 else "#6f5c3c", bn, "hueso", liso=True)
    if ojo:
        for (x, y, z, r) in OJ: pieza(F(8).esf(W(x, 0.066, z), 0.008 * esc), ojo, bn, "luz", liso=True, prio=0.6)
    if pelo:
        g = F(14); random.seed(hash(nom) % 999 if False else len(nom) * 7)
        g.esf(W(0, -0.03, 0.062), tuple(q * esc for q in (0.09, 0.1, 0.084)), er)
        for k in range(16):
            a = k * 2 * math.pi / 16; x, y = math.sin(a) * 0.086, -0.03 + math.cos(a) * 0.09
            if y > 0.035: g.tubo([W(x * 0.8, y * 0.9, 0.1), W(x * 0.95, y + 0.012, 0.07)], [0.02 * esc, 0.008 * esc]); continue
            g.tubo([W(x, y, 0.07), W(x * 1.06, y - 0.01, 0.0), W(x * 1.0, y - 0.012, -0.03 - 0.05 * random.random())], [0.022 * esc, 0.016 * esc, 0.005 * esc])
        L.blando(nom + "pelo", g, lambda p, n: mezcla(pelo, "#0d0c0c", 0.5 + 0.5 * nz(V((p.x * 60, p.y * 60, p.z * 8)))), r_fijo(bn), tris=tris // 3, voxel=0.007 * esc, suav=2, mat="pelo")
    return W


def mano(f, wr, d, arriba, s, esc=1.0, dedos=1.0, cierra=0.3, garra=False, n=4):
    """agrega a f una mano con dedos largos: wr muñeca, d hacia dónde apunta, arriba = dorso, s lado del pulgar"""
    wr, d, u = V(wr), V(d).normalized(), V(arriba).normalized(); u = (u - d * u.dot(d)).normalized(); l = d.cross(u) * s
    f.esf(wr + d * 0.045 * esc, 0.034 * esc); f.esf(wr + d * 0.07 * esc, 0.032 * esc); f.esf(wr + d * 0.065 * esc + l * 0.022 * esc, 0.026 * esc); f.esf(wr + d * 0.065 * esc - l * 0.022 * esc, 0.026 * esc)
    for j in range(n):
        x = (j / max(1, n - 1) - 0.5) * 0.072 * esc; a = wr + d * 0.085 * esc + l * x; q = d * (1 - 0.3 * cierra) - u * cierra * 0.6 + l * x * 3
        b = a + q.normalized() * 0.045 * esc * dedos; q2 = d * (1 - cierra) - u * cierra * 1.3; c = b + q2.normalized() * 0.04 * esc * dedos; q3 = d * (0.8 - cierra * 1.5) - u * (cierra * 1.6 + 0.1); e_ = c + q3.normalized() * 0.035 * esc * dedos
        f.tubo([a, b, c, e_], [0.0125 * esc, 0.0115 * esc, 0.01 * esc, 0.004 * esc if garra else 0.008 * esc])
    a = wr + d * 0.035 * esc + l * 0.036 * esc; b = a + (d * 0.6 + l * 0.8 - u * 0.2) * 0.035 * esc; f.tubo([a, b, b + (d - u * cierra) * 0.03 * esc * dedos], [0.014 * esc, 0.012 * esc, 0.008 * esc]); return f


def zapato(bn, an, s=1, col="#241d19", esc=1.0, d=(0, 1, 0)):
    an = V(an); d = V(d).normalized(); pi = an.z; f = F(12)
    f.tubo([an + V((0, 0, 0.0)), V((an.x, an.y, pi * 0.6)) - d * 0.02], [0.05 * esc, 0.05 * esc]); f.tubo([V((an.x, an.y, 0.045)) - d * 0.05 * esc, V((an.x, an.y, 0.05)) + d * 0.08 * esc, V((an.x, an.y, 0.04)) + d * 0.16 * esc], [0.042 * esc, 0.048 * esc, 0.04 * esc])
    L.blando("zapato" + bn, f, lambda p, n: mezcla(mezcla(col, "#0f0d0c", 0.5 + 0.5 * nz(p * 14)), "#15110f", ss(0.025, 0.012, p.z)), r_fijo(bn), tris=260, voxel=0.007, suav=2, mat="cuero", post=lambda p: V((p.x, p.y, max(p.z, 0.002))))


def jirones(nom, pts, largo, col, bn, ancho=0.05, n=8, mat="lona", sem=1, regla=None, afuera=0.02):
    """tiras de tela rota que cuelgan a lo largo de una línea"""
    random.seed(sem); Q = curva(pts, 8)
    for k in range(n):
        a = Q[int((k + 0.5) / n * (len(Q) - 1))]; ln = largo * random.uniform(0.5, 1.15); w = ancho * random.uniform(0.6, 1.2); o = random.uniform(-1, 1)
        t = (Q[min(len(Q) - 1, int((k + 0.5) / n * (len(Q) - 1)) + 1)] - a); t = t.normalized() if t.length > 1e-6 else V((1, 0, 0)); fu = V((0, 0, 1)).cross(t).normalized()
        P = [a + V((0, 0, 0.02)), a + fu * afuera + V((0, 0, -ln * 0.4)) + t * 0.01 * o, a + fu * afuera * 1.4 * (0.5 + 0.5 * o) + V((0, 0, -ln)) + t * 0.03 * o]
        pieza(F().loft(P, [(w, 0.007), (w * 0.85, 0.006), (w * 0.3, 0.004)], 0.001, arriba=tuple(fu)), col, bn, mat, liso=True, regla=regla, prio=0.7)


# ------------------------------------------------ armado y foto
def a_juego(p): return [round(p[0], 4), round(p[2], 4), round(-p[1], 4)]
_BL = L.blando
def hacer(nombre, arma, tex=1024, tris=1.0, sal=None, huesos=None, punta=None, foto=None, mugre=0.25, relieve=None, extras=None):
    """arma(): agrega las piezas. Escribe modelos/trajes/t_p_<nombre>.glb (o sal). extras: lo que viaja en el glb si no son los huesos de una Pesadilla"""
    bpy.ops.wm.read_factory_settings(use_empty=True); H.clear(); H.update(huesos); PUNTA.clear(); PUNTA.update(punta or {}); tex = int(os.environ.get("TEX", tex))
    L.blando = lambda *a, **k: _BL(*a, **{**k, "tris": int(k.get("tris", 1500) * tris)})
    L.PARTES.clear(); L.HUESOS.clear(); L.HUESOS.update(H); L.ORDEN[:] = list(H); L.HUESOS_BASE = dict(H)
    e.cuelgan = []; e.voc, e.nivel = nombre, 4; e.P = np.zeros((3, 3)); e.T = np.array([[0, 1, 2]])
    L.TEXTURA = tex; L.LADOS = {"color": tex, "relieve": relieve or tex, "material": tex // 2}; L.SEM, L.LADO = (3.0, 1.0, 7.0), 0.0; random.seed(5); arma()
    os.environ["CV_GUARDA_TEXTURAS"] = "1"; sal = sal or os.path.join(AQUI, "..", "..", "..", "modelos", "trajes", "t_p_%s.glb" % nombre)
    d = L.terminar(sal, extras=extras or {"cuelgan": [], "hu": {h: [pa, *a_juego(p)] for h, (pa, p) in H.items()}, "pu": {h: a_juego(p) for h, p in PUNTA.items()}}, mugre=mugre)
    if foto: vista(d, foto)
    for r in d[5]: os.remove(r)
    return d


def vista(d, png, res=(1500, 1000)):
    """tres cuartos de frente, tres cuartos de espalda y de lado, con la textura horneada"""
    POS, NOR, COL, IDX, UV, imgs = d[:6]; me = bpy.data.meshes.new("foto"); PB = [(p[0], -p[2], p[1]) for p in POS]
    me.from_pydata(PB, [], [tuple(IDX[i:i + 3]) for i in range(0, len(IDX), 3)]); uvl = me.uv_layers.new(name="uv")
    for lp in me.loops: uvl.data[lp.index].uv = (UV[lp.vertex_index][0], 1 - UV[lp.vertex_index][1])
    for pl in me.polygons: pl.use_smooth = True
    me.normals_split_custom_set_from_vertices([(n[0], -n[2], n[1]) for n in NOR])
    m = bpy.data.materials.new("m"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; tx = []
    for k, r in enumerate(imgs):
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(r); tx.append(t)
        if k: t.image.colorspace_settings.name = "Non-Color"
    nt.links.new(tx[0].outputs["Color"], b.inputs["Base Color"]); sp = nt.nodes.new("ShaderNodeSeparateColor"); nt.links.new(tx[2].outputs["Color"], sp.inputs["Color"])
    nt.links.new(sp.outputs["Green"], b.inputs["Roughness"]); nt.links.new(sp.outputs["Blue"], b.inputs["Metallic"]); me.materials.append(m); sc = bpy.context.scene
    A = np.array(PB); r = max(0.35, np.hypot(A[:, 0], A[:, 1]).max()); z1 = A[:, 2].max(); an = 2.15 * r
    for k, g in enumerate((math.pi + 0.55, 0.6, math.pi / 2)):
        o = bpy.data.objects.new("f%d" % k, me); o.location = ((k - 1) * an, 0, 0); o.rotation_euler = (0, 0, g); sc.collection.objects.link(o)
    pm = bpy.data.meshes.new("piso"); pm.from_pydata([(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [], [(0, 1, 2, 3)]); sc.collection.objects.link(bpy.data.objects.new("piso", pm))
    for nom, en, rot, col in (("k", 2.6, (0.85, 0, 0.6), (1, 0.95, 0.88)), ("f", 0.9, (1.1, 0, -1.0), (0.75, 0.85, 1)), ("c", 1.4, (-1.2, 0, 0.3), (0.7, 0.8, 1))):
        q = bpy.data.lights.new(nom, "SUN"); q.energy = en; q.color = col; lo = bpy.data.objects.new(nom, q); lo.rotation_euler = rot; sc.collection.objects.link(lo)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.06, 0.07, 0.09, 1)
    cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = max(an * 3.05, (z1 + 0.25) * res[0] / res[1]); co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co)
    co.location = (0, -12, z1 / 2 + 2.2); co.rotation_euler = (math.pi / 2 - 0.18, 0, 0); sc.camera = co; sc.render.resolution_x, sc.render.resolution_y = res; sc.render.filepath = png; sc.render.engine = "BLENDER_EEVEE"
    sc.view_settings.view_transform = "Standard"; bpy.ops.render.render(write_still=True)
