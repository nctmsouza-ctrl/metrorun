# Metrorunners · tools/blender/armas_nuevas/icono.py — íconos de la mochila (img/objetos/<id>.webp) con los modelos de verdad del juego
# Uso: python tools/blender/armas_nuevas/icono.py bombeo medkit [otro ...]   (lee modelos/a_<id>.glb, 512×256, o modelos/botin/o_<id>.glb, 256×256; sin fondo y recortado al borde. Pide bpy y pillow)
import sys, os
import bpy
from mathutils import Vector
from PIL import Image
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")


def metros(g):
    """tamaño real del arma: el .glb trae las posiciones de 0 a 1 y Blender no siempre las devuelve a metros"""
    import json, struct
    b = open(g, "rb").read(); l = struct.unpack_from("<I", b, 12)[0]; j = json.loads(b[20:20 + l])
    a = j["accessors"][j["meshes"][0]["primitives"][0]["attributes"]["POSITION"]]
    return a["min"], a["max"]


def icono(arma, margen=1.06):
    g = os.path.join(RAIZ, "modelos", "a_" + arma + ".glb"); es = os.path.exists(g); res, desde = ((512, 256), (1.0, -0.3, 0.35)) if es else ((256, 256), (0.62, -1.0, 0.62))
    if not es: g = os.path.join(RAIZ, "modelos", "botin", "o_" + arma + ".glb")
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=g)
    sc = bpy.context.scene; o = max((o for o in sc.objects if o.type == "MESH"), key=lambda o: len(o.data.vertices))
    # juego (x, y, z) → Blender (x, −z, y), estirado a su medida real
    lo, hi = metros(g); A, B = Vector((lo[0], -hi[2], lo[1])), Vector((hi[0], -lo[2], hi[1])); V = [v.co.copy() for v in o.data.vertices]
    m = [min(v[k] for v in V) for k in range(3)]; M = [max(v[k] for v in V) for k in range(3)]
    for v in o.data.vertices: v.co = [A[k] + (v.co[k] - m[k]) / (M[k] - m[k]) * (B[k] - A[k]) for k in range(3)]
    for mat in o.data.materials:   # el color va directo: en el juego los vértices no tiñen
        nt = mat.node_tree; bs = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); im = [n for n in nt.nodes if n.type == "TEX_IMAGE" and n.image and n.image.colorspace_settings.name == "sRGB"]
        if im: nt.links.new(im[0].outputs[0], bs.inputs["Base Color"])
    P = [v.co for v in o.data.vertices]; d = Vector(desde).normalized(); q = (-d).to_track_quat("-Z", "Y"); der, arr = q @ Vector((1, 0, 0)), q @ Vector((0, 1, 0))
    ex = [(min(p.dot(e) for p in P), max(p.dot(e) for p in P)) for e in (der, arr, d)]; c = sum((e * (a + b) / 2 for e, (a, b) in zip((der, arr, d), ex)), Vector())
    cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = max(ex[0][1] - ex[0][0], (ex[1][1] - ex[1][0]) * res[0] / res[1]) * margen
    co = bpy.data.objects.new("c", cam); co.location = c + d * 5; co.rotation_euler = q.to_euler(); sc.collection.objects.link(co); sc.camera = co
    for e, dl, col in ((4.6, d + arr * 0.9 + der * -0.6, (1, 0.96, 0.9)), (1.8, d - arr * 0.3 + der * 1.2, (0.8, 0.88, 1)), (3, -d + arr * 1.1, (0.9, 0.95, 1))):
        L = bpy.data.lights.new("l", "SUN"); L.energy = e; L.color = col; L.angle = 0.5; lo_ = bpy.data.objects.new("l", L); lo_.rotation_euler = (-Vector(dl)).to_track_quat("-Z", "Y").to_euler(); sc.collection.objects.link(lo_)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.42, 0.44, 0.48, 1)
    sc.render.engine = "CYCLES"; sc.cycles.samples = 64; sc.cycles.max_bounces = 3; sc.render.film_transparent = True; sc.view_settings.view_transform = "Standard"
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
    tmp = sc.render.filepath = os.path.join(bpy.app.tempdir, arma + ".png"); bpy.ops.render.render(write_still=True)
    im = Image.open(tmp); b = im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    im.crop((max(0, b[0] - 2), max(0, b[1] - 2), min(im.width, b[2] + 2), min(im.height, b[3] + 2))).save(os.path.join(RAIZ, "img", "objetos", arma + ".webp"), quality=90, method=6); print("ícono", arma)


for a in sys.argv[1:]: icono(a)
