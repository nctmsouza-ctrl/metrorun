# Metrorunners · tools/blender/trajes/hoja.py — hoja de comparación: prototipo aprobado | traje final de frente | de espaldas, con la luz del prototipo.
import bpy, math, os
import numpy as np
from mathutils import Euler, Vector, Matrix
import cuerpo as C
import personaje_lib as L
r_ = math.radians
POSE = {"thR": (0, r_(-5), 0), "thL": (0, r_(5), 0), "shR": (0, r_(-9), 0), "shL": (0, r_(9), 0), "elR": (r_(14), 0, 0), "elL": (r_(14), 0, 0)}


def _img(ruta, dato=False):
    i = bpy.data.images.load(ruta); i.colorspace_settings.name = "Non-Color" if dato else "sRGB"; return i


def _malla(nombre, P, N, T, uv, J, W, huesos, pos, imgs, borra=None):
    ORD, HUE = L.ORDEN, L.HUESOS; L.ORDEN = list(huesos); L.HUESOS = pos; PB, NB = L._posa(P, N, J, (W * 255), POSE); L.ORDEN, L.HUESOS = ORD, HUE
    me = bpy.data.meshes.new(nombre); me.from_pydata(PB, [], [tuple(int(i) for i in t) for t in T]); u = me.uv_layers.new(name="uv"); q = np.asarray(uv)[np.asarray(T).ravel()].copy(); q[:, 1] = 1 - q[:, 1]; u.data.foreach_set("uv", q.astype(np.float32).ravel())
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool)); me.normals_split_custom_set_from_vertices(NB); m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    t = [nt.nodes.new("ShaderNodeTexImage") for _ in imgs]
    for a, i in zip(t, imgs): a.image = i
    nt.links.new(t[0].outputs[0], b.inputs["Base Color"])
    if len(t) > 2:
        s = nt.nodes.new("ShaderNodeSeparateColor"); nt.links.new(t[2].outputs[0], s.inputs[0]); nt.links.new(s.outputs[1], b.inputs["Roughness"]); nt.links.new(s.outputs[2], b.inputs["Metallic"])
        em = nt.nodes.new("ShaderNodeMath"); em.operation = "GREATER_THAN"; em.inputs[1].default_value = 0.8; nt.links.new(s.outputs[0], em.inputs[0]); k = nt.nodes.new("ShaderNodeMath"); k.operation = "MULTIPLY"; k.inputs[1].default_value = 8; nt.links.new(em.outputs[0], k.inputs[0]); b.inputs["Emission Color"].default_value = (1, 1, 1, 1); nt.links.new(k.outputs[0], b.inputs["Emission Strength"])
        s2 = nt.nodes.new("ShaderNodeSeparateColor"); nt.links.new(t[1].outputs[0], s2.inputs[0]); inv = nt.nodes.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1; nt.links.new(s2.outputs[1], inv.inputs[1])   # (el relieve está horneado para three.js: verde al revés que en Blender)
        c = nt.nodes.new("ShaderNodeCombineColor"); nt.links.new(s2.outputs[0], c.inputs[0]); nt.links.new(inv.outputs[0], c.inputs[1]); nt.links.new(s2.outputs[2], c.inputs[2]); nm = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(c.outputs[0], nm.inputs["Color"]); nt.links.new(nm.outputs[0], b.inputs["Normal"])
    me.materials.append(m); o = bpy.data.objects.new(nombre, me); bpy.context.scene.collection.objects.link(o); return o


def _tmp(G, k, dato):
    mime, b = G["img"][k]; f = os.path.join(bpy.app.tempdir, "h%d_%d%s" % (id(G) % 99999, k, ".webp" if "webp" in mime else ".jpg")); open(f, "wb").write(b); i = _img(f, dato); i.pack(); return i


def _sueltas(T, P, caja):
    """triángulos de las piezas sueltas que caben enteras en la caja"""
    r = np.arange(len(P)); key = {}; ig = np.array([key.setdefault(tuple(np.round(p, 5)), i) for i, p in enumerate(P)])
    def R(i):
        while r[i] != i: r[i] = r[r[i]]; i = r[i]
        return i
    for a, b, c in ig[T]: x, y, z = R(a), R(b), R(c); r[y] = x; r[R(z)] = R(x)
    raiz = np.array([R(i) for i in ig]); fuera = set(raiz[~((P > np.array(caja[0])) & (P < np.array(caja[1]))).all(1)]); return np.array([raiz[t[0]] not in fuera for t in T])


def hace(v, niveles, carpeta, SAL, RAIZ):
    filas = []
    for n in niveles:
        n = int(n); bpy.ops.wm.read_factory_settings(use_empty=True); G = C.lee(os.path.join(RAIZ, "modelos", "p_%s.glb" % v)); S = C.lee(os.path.join(SAL, "t_%s_%d.glb" % (v, n))); ex = S["extras"]; M = ex["cuerpo"]; P = C.ensancha(G, M); T = G["T"]
        if "borra" in ex: T = T[~_sueltas(T, G["P"], ex["borra"])]
        pos = {}; base = dict(L.HUESOS_BASE)
        for h in S["huesos"]:
            s = -1 if h[-1] == "L" else 1
            if h in base: pa, p = base[h]; d = M["sh"] if h[:2] in ("sh", "el", "wr") else M["lg"] if h[:2] in ("th", "kn", "an", "to") and h[-1] in "LR" else 0; pos[h] = (pa, (p[0] + s * d, p[1], p[2]))
        pos["escL"] = ("elL", pos["elL"][1])
        for c in ex["cuelgan"]:
            pa = c["p"]
            for h, x in zip(c["h"], c["x"]): pos[h] = (pa, (x[0], -x[2], x[1])); pa = h
        _malla("cuerpo", P, G["N"], T, G["uv"], G["J"], G["W"], G["huesos"], pos, [_img(os.path.join(SAL, ex["color"] + ".webp")), _tmp(G, 1, True), _tmp(G, 2, True)]); _malla("piezas", S["P"], S["N"], S["T"], S["uv"], S["J"], S["W"], S["huesos"], pos, [_tmp(S, 0, False), _tmp(S, 1, True), _tmp(S, 2, True)])
        sc = bpy.context.scene; cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = 2.0; co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
        piv = bpy.data.objects.new("giro", None); sc.collection.objects.link(piv)
        def sol(e, rot, col=(1, 1, 1)): l = bpy.data.lights.new("s", "SUN"); l.energy = e; l.color = col; o = bpy.data.objects.new("s", l); o.rotation_euler = [r_(a) for a in rot]; sc.collection.objects.link(o); o.parent = piv
        sol(3.2, (50, 0, 150), (1, .96, .9)); sol(2.4, (60, 0, -30), (.7, .8, 1)); sol(.8, (80, 0, -150)); w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.16, .17, .19, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .9
        sc.render.engine = "CYCLES"; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = int(os.environ.get("CV_HOJA", "1200")); sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
        try: pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "OPTIX"; pr.get_devices(); [setattr(d, "use", True) for d in pr.devices]; sc.cycles.device = "GPU"
        except Exception as x: print("sin GPU:", x)
        fila = [_lee_ref(os.path.join(os.path.dirname(os.path.abspath(__file__)), "prototipo", "referencia", "t%d-%s.webp" % (n, v)))]
        for g in (0, 150, 270) if os.environ.get("CV_LADO") else (0, 150):
            a = r_(g); co.location = (math.sin(a) * 10, math.cos(a) * 10, 0.9); co.rotation_euler = (r_(90), 0, math.pi - a); piv.rotation_euler = (0, 0, -a); f = os.path.join(bpy.app.tempdir, "r.png"); sc.render.filepath = f; bpy.ops.render.render(write_still=True); fila.append(_recorta(f))
        filas.append(np.concatenate(fila, 1))
    H = np.concatenate(filas, 1); h, w = H.shape[:2]; i = bpy.data.images.new("hoja", w, h); i.colorspace_settings.name = "Non-Color"; i.pixels.foreach_set(H.astype(np.float32).ravel()); i.file_format = "JPEG"; os.makedirs(carpeta, exist_ok=True); i.save(filepath=os.path.join(os.path.abspath(carpeta), "hoja-%s.jpg" % v), quality=92); print("== hoja", v)


def _px(f):
    i = bpy.data.images.load(f); i.colorspace_settings.name = "Non-Color"; w, h = i.size; a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(h, w, 4)


def _sobre(a): k = a[..., 3:]; o = np.ones_like(a); o[..., :3] = a[..., :3] * k + np.array((.27, .28, .30)) * (1 - k); return o


def _esc(a, h): n = a.shape[0]; j = (np.arange(h) * n / h).astype(int); i = (np.arange(int(a.shape[1] * h / n)) * n / h).astype(int); return a[j][:, i]


def _lee_ref(f): return _esc(_sobre(_px(f)), 800)


def _recorta(f): a = _sobre(_px(f)); n = a.shape[0]; return _esc(a[int(n * .03):int(n * .97), int(n * .20):int(n * .80)], 800)
