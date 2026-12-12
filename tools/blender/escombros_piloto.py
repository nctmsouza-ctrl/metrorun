# Metrorunners · tools/blender/escombros_piloto.py
# Piloto: fabrica un montón de escombros con Blender (sin abrir la interfaz) y lo exporta a .glb.
# Uso (desde la raíz del repo):
#   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P tools/blender/escombros_piloto.py -- <salida.glb> [vista.png] [semilla]
# Qué hace:
#   - trozos de hormigón fracturados (cubos cortados por planos al azar + bisel)
#   - losa partida con fierros doblados, ladrillos y gravilla, apilados con raycast sobre un montículo
#   - oclusión ambiental propia (rayos con BVHTree) multiplicada al color por vértice
#   - UV por proyección para que el juego le ponga su textura de hormigón (escala ~3 m)
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "escombro_piloto.glb"
PNG = argv[1] if len(argv) > 1 else ""
SEED = int(argv[2]) if len(argv) > 2 else 7
R = random.Random(SEED)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

CONC = [(0.55, 0.55, 0.57), (0.46, 0.45, 0.43), (0.62, 0.58, 0.52), (0.40, 0.39, 0.38), (0.68, 0.65, 0.60)]
BRICK = [(0.58, 0.30, 0.20), (0.66, 0.36, 0.24), (0.50, 0.27, 0.18)]
RUST = (0.40, 0.22, 0.13)
DIRT = [(0.36, 0.33, 0.29), (0.40, 0.37, 0.33)]  # polvo de hormigón: gris, se separa de la tierra

PIEZAS = []  # (objeto, color)


def nuevo(nombre, bm, color):
    me = bpy.data.meshes.new(nombre)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(nombre, me)
    scene.collection.objects.link(ob)
    PIEZAS.append((ob, color))
    return ob


def fracturar(bm, n, fuerza=0.35):
    """corta el sólido con n planos al azar y descarta el lado de afuera: caras quebradas en ángulo"""
    for _ in range(n):
        nrm = Vector((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-0.6, 1))).normalized()
        co = nrm * R.uniform(0.18, 0.5) * (1 - fuerza * R.random())
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        res = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=co, plane_no=nrm, clear_outer=True)
        edges = [e for e in res["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
        if edges:
            bmesh.ops.edgeloop_fill(bm, edges=edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)


def biselar(ob, ancho):
    m = ob.modifiers.new("bisel", "BEVEL")
    m.width = ancho
    m.segments = 1
    m.limit_method = "ANGLE"
    m.angle_limit = math.radians(35)


def trozo(tam, color, cortes=None):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector((R.uniform(0.9, 1.5), R.uniform(0.7, 1.1), R.uniform(0.28, 0.6))), verts=bm.verts)
    fracturar(bm, cortes if cortes is not None else R.randint(5, 9))
    bmesh.ops.scale(bm, vec=Vector((tam, tam, tam)), verts=bm.verts)
    ob = nuevo("trozo", bm, color)
    biselar(ob, 0.02 * tam)
    return ob


def losa(largo, ancho, grosor, color):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector((largo, ancho, grosor)), verts=bm.verts)
    # borde quebrado en +x: varios cortes casi verticales
    for i in range(4):
        nrm = Vector((1, R.uniform(-0.9, 0.9), R.uniform(-0.3, 0.3))).normalized()
        co = Vector((largo * R.uniform(0.28, 0.45), R.uniform(-ancho, ancho) * 0.4, 0))
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        res = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=co, plane_no=nrm, clear_outer=True)
        edges = [e for e in res["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
        if edges:
            bmesh.ops.edgeloop_fill(bm, edges=edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = nuevo("losa", bm, color)
    biselar(ob, 0.015)
    # fierros que salen del quiebre
    xs = max(v.co.x for v in ob.data.vertices)
    for k in range(R.randint(3, 5)):
        y = (k + 0.5) / 4.5 * ancho - ancho / 2
        a = Vector((xs - 0.15, y, 0))
        b = Vector((xs + R.uniform(0.3, 0.9), y + R.uniform(-0.15, 0.15), R.uniform(-0.05, 0.15)))
        fierro(ob, [a, b, b + Vector((R.uniform(-0.25, 0.25), R.uniform(-0.25, 0.25), -R.uniform(0.15, 0.45)))])
    return ob


def fierro(padre, pts, r=0.014):
    """barra doblada: tramos de cilindro de 6 lados, hijos de la losa (se mueven con ella)"""
    for p, q in zip(pts, pts[1:]):
        d = q - p
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=False, segments=6, radius1=r, radius2=r, depth=d.length)
        rot = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
        bmesh.ops.transform(bm, matrix=Matrix.Translation((p + q) / 2) @ rot, verts=bm.verts)
        ob = nuevo("fierro", bm, RUST)
        ob.parent = padre


def ladrillo(color):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector((0.23, 0.11, 0.07)), verts=bm.verts)
    if R.random() < 0.5:
        fracturar(bm, 1, 0.1)
    ob = nuevo("ladrillo", bm, color)
    biselar(ob, 0.008)
    return ob


def gravilla(tam, color):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=tam)
    for v in bm.verts:
        v.co *= R.uniform(0.75, 1.2)
    bmesh.ops.scale(bm, vec=Vector((1, R.uniform(0.6, 1), R.uniform(0.45, 0.8))), verts=bm.verts)
    return nuevo("grava", bm, color)


def monticulo(radio, alto):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=36, v_segments=16, radius=1.0)
    for v in bm.verts:
        n = 1 + 0.14 * math.sin(v.co.x * 5.1 + SEED) * math.cos(v.co.y * 4.3) + 0.08 * math.sin(v.co.x * 11 + v.co.y * 9) + R.uniform(-0.03, 0.03)
        v.co = Vector((v.co.x * radio * n, v.co.y * radio * n, v.co.z * alto * n))
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, 0.02), plane_no=(0, 0, -1), clear_outer=True)
    for f in bm.faces:
        f.smooth = True
    ob = nuevo("monticulo", bm, R.choice(DIRT))
    APOYADAS.append(ob)
    return ob


def bvh_escena():
    dg = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    for ob, _ in PIEZAS:
        e = ob.evaluated_get(dg)
        tmp = e.to_mesh()
        tmp.transform(ob.matrix_world)
        bm.from_mesh(tmp)
        e.to_mesh_clear()
    t = BVHTree.FromBMesh(bm)
    bm.free()
    return t


APOYADAS = []  # piezas que ya están en su lugar (más el montículo)


def apoyar(ob, x, y, hundir=0.25):
    """deja caer la pieza sobre lo que ya hay (raycast desde arriba contra las piezas ya apoyadas)"""
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    for o in APOYADAS:
        e = o.evaluated_get(dg)
        tmp = e.to_mesh()
        tmp.transform(o.matrix_world)
        bm.from_mesh(tmp)
        e.to_mesh_clear()
    tree = BVHTree.FromBMesh(bm) if len(bm.verts) else None
    bm.free()
    z = 0.0
    if tree:
        # varios rayos sobre la huella de la pieza: se apoya en el punto más alto
        hw = max(ob.dimensions.x, ob.dimensions.y) * 0.3
        for dx, dy in ((0, 0), (hw, 0), (-hw, 0), (0, hw), (0, -hw)):
            hit = tree.ray_cast(Vector((x + dx, y + dy, 30)), Vector((0, 0, -1)))
            if hit[0] is not None:
                z = max(z, hit[0].z)
    zmin = min((ob.matrix_world @ v.co).z for v in ob.data.vertices) - ob.location.z
    ob.location = (x, y, z - zmin - hundir * ob.dimensions.z)
    APOYADAS.append(ob)
    for h in ob.children:
        APOYADAS.append(h)


def apoyar_losa(ob, x, y):
    """losa inclinada: el extremo bajo toca el suelo/montículo; el alto queda metido en el montón"""
    bpy.context.view_layer.update()
    ob.location = (0, 0, 0)
    bpy.context.view_layer.update()
    low = min((ob.matrix_world @ v.co for v in ob.data.vertices), key=lambda p: p.z)
    dg = bpy.context.evaluated_depsgraph_get()
    e = APOYADAS[0].evaluated_get(dg)  # el montículo
    tmp = e.to_mesh()
    tmp.transform(APOYADAS[0].matrix_world)
    bm = bmesh.new()
    bm.from_mesh(tmp)
    e.to_mesh_clear()
    tree = BVHTree.FromBMesh(bm)
    bm.free()
    hit = tree.ray_cast(Vector((x + low.x, y + low.y, 30)), Vector((0, 0, -1)))
    gz = hit[0].z if hit[0] is not None else 0.0
    ob.location = (x, y, gz - low.z - 0.06)
    APOYADAS.append(ob)
    for h in ob.children:
        APOYADAS.append(h)


def rot_azar(ob, inclinacion=0.5):
    ob.rotation_euler = (R.uniform(-inclinacion, inclinacion), R.uniform(-inclinacion, inclinacion), R.uniform(0, 6.283))


# ---------------- armado del montón ----------------
RAD = 3.2
monticulo(RAD * 0.95, 0.7)
# núcleo: trozos grandes cerca del centro
for i in range(6):
    ob = trozo(R.uniform(0.6, 1.1), R.choice(CONC))
    rot_azar(ob, 0.6)
    a, d = R.uniform(0, 6.283), math.sqrt(R.random()) * RAD * 0.45
    apoyar(ob, math.cos(a) * d, math.sin(a) * d, 0.3)
# losas partidas apoyadas contra el montón, con fierros
for i in range(2):
    a = R.uniform(0, 6.283) + i * 3.0
    ob = losa(R.uniform(1.8, 2.6), R.uniform(1.1, 1.6), R.uniform(0.16, 0.22), R.choice(CONC))
    ob.rotation_euler = (R.uniform(-0.15, 0.15), -R.uniform(0.35, 0.6), a + math.pi)
    apoyar_losa(ob, math.cos(a) * RAD * 0.6, math.sin(a) * RAD * 0.6)
# trozos medianos
for i in range(28):
    ob = trozo(R.uniform(0.18, 0.55), R.choice(CONC))
    rot_azar(ob, 1.2)
    a, d = R.uniform(0, 6.283), math.sqrt(R.random()) * RAD
    apoyar(ob, math.cos(a) * d, math.sin(a) * d, 0.2)
# ladrillos sueltos
for i in range(16):
    ob = ladrillo(R.choice(BRICK))
    rot_azar(ob, 1.5)
    a, d = R.uniform(0, 6.283), math.sqrt(R.random()) * RAD * 1.1
    apoyar(ob, math.cos(a) * d, math.sin(a) * d, 0.1)
# gravilla
for i in range(140):
    ob = gravilla(R.uniform(0.025, 0.09), R.choice(CONC))
    rot_azar(ob, 3)
    a, d = R.uniform(0, 6.283), math.sqrt(R.random()) * RAD * 1.25
    apoyar(ob, math.cos(a) * d, math.sin(a) * d, 0.15)

# ---------------- unir, color por vértice y oclusión ----------------
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
bm = bmesh.new()
lc = bm.loops.layers.float_color.new("Col")
for ob, col in PIEZAS:
    e = ob.evaluated_get(dg)
    tmp = e.to_mesh()
    tmp.transform(ob.matrix_world)
    n0 = len(bm.faces)
    bm.from_mesh(tmp)
    e.to_mesh_clear()
    lc = bm.loops.layers.float_color.get("Col")
    bm.faces.ensure_lookup_table()
    var = R.uniform(0.88, 1.12)
    c = (col[0] * var, col[1] * var, col[2] * var, 1.0)
    for f in bm.faces[n0:]:
        for l in f.loops:
            l[lc] = c
bmesh.ops.triangulate(bm, faces=bm.faces[:])  # conserva los colores por esquina
bm.normal_update()
lc = bm.loops.layers.float_color.get("Col")
tree = BVHTree.FromBMesh(bm)

# oclusión por vértice: fracción de rayos del hemisferio que escapan (sin piso: el suelo cuenta como bloqueo)
DIRS = []
for i in range(24):
    z = (i + 0.5) / 24
    a = i * 2.39996
    r = math.sqrt(1 - z * z)
    DIRS.append(Vector((math.cos(a) * r, math.sin(a) * r, z)))
ao = {}
for v in bm.verts:
    n = v.normal
    if n.length < 0.5:
        ao[v.index] = 1.0
        continue
    tng = n.orthogonal().normalized()
    btg = n.cross(tng)
    libres = 0
    for d in DIRS:
        w = tng * d.x + btg * d.y + n * d.z
        hit = tree.ray_cast(v.co + n * 0.01, w, 1.2)
        if hit[0] is None and (w.z > -0.2 or v.co.z > 0.3):
            libres += 1
    ao[v.index] = 0.38 + 0.62 * (libres / len(DIRS)) ** 0.85
bm.verts.index_update()

# UV planar por eje dominante, 3 m por repetición (misma escala que TX_CONC en el juego)
uvl = bm.loops.layers.uv.new("UVMap")
for f in bm.faces:
    n = f.normal
    ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
    for l in f.loops:
        co = l.vert.co
        if az >= ax and az >= ay:
            l[uvl].uv = (co.x / 3, co.y / 3)
        elif ax >= ay:
            l[uvl].uv = (co.y / 3, co.z / 3)
        else:
            l[uvl].uv = (co.x / 3, co.z / 3)
        k = ao[l.vert.index]
        c = l[lc]
        l[lc] = (c[0] * k, c[1] * k, c[2] * k, 1.0)

ntri = len(bm.faces)
me = bpy.data.meshes.new("escombro_piloto")
bm.to_mesh(me)
bm.free()
for o, _ in PIEZAS:
    bpy.data.objects.remove(o, do_unlink=True)
ob = bpy.data.objects.new("escombro_piloto", me)
scene.collection.objects.link(ob)
# una sola capa de color (8 bits por canal): el exportador escribe todas las capas y el juego usa la primera
src = me.color_attributes["Col"]
vals = [tuple(d.color) for d in src.data]
for ca in list(me.color_attributes):
    me.color_attributes.remove(ca)
dst = me.color_attributes.new("Col", "BYTE_COLOR", "CORNER")
for d, c in zip(dst.data, vals):
    d.color = c
me.color_attributes.active_color = dst
me.color_attributes.render_color_index = 0
print("CAPAS_COLOR", [c.name + ":" + c.data_type for c in me.color_attributes])
# material que usa el color por vértice (así el exportador incluye COLOR_0)
mat = bpy.data.materials.new("escombro")
mat.use_nodes = True
nt = mat.node_tree
bsdf = nt.nodes.get("Principled BSDF")
attr = nt.nodes.new("ShaderNodeVertexColor")
attr.layer_name = "Col"
nt.links.new(attr.outputs["Color"], bsdf.inputs["Base Color"])
bsdf.inputs["Roughness"].default_value = 0.95
me.materials.append(mat)
print("TRIANGULOS", ntri, "DIM", tuple(round(d, 2) for d in ob.dimensions))

for o in bpy.data.objects:
    o.select_set(o == ob)
bpy.context.view_layer.objects.active = ob
kw = dict(filepath=OUT, export_format="GLB", use_selection=True, export_apply=True)
try:
    bpy.ops.export_scene.gltf(export_vertex_color="ACTIVE", **kw)
except TypeError:
    bpy.ops.export_scene.gltf(**kw)
print("EXPORTADO", OUT)

# ---------------- foto de revisión ----------------
if PNG:
    bpy.ops.mesh.primitive_plane_add(size=14, location=(0, 0, 0))
    piso = bpy.context.active_object
    pm = bpy.data.materials.new("piso")
    pm.use_nodes = True
    pm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.12, 0.11, 0.1, 1)
    piso.data.materials.append(pm)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    scene.collection.objects.link(cam)
    cam.location = (6.2, -6.2, 3.6)
    cam.rotation_euler = (math.radians(68), 0, math.radians(45))
    scene.camera = cam
    sol = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
    sol.data.energy = 3.5
    sol.rotation_euler = (math.radians(50), math.radians(10), math.radians(-30))
    scene.collection.objects.link(sol)
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.05, 0.06, 0.08, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.6
    scene.world = w
    scene.render.engine = "BLENDER_EEVEE" if "BLENDER_EEVEE" in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items] else "BLENDER_WORKBENCH"
    scene.render.resolution_x, scene.render.resolution_y = 1280, 720
    scene.render.filepath = PNG
    bpy.ops.render.render(write_still=True)
    print("FOTO", PNG)
