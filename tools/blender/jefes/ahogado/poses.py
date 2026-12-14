exec(open("/home/user/tendido/vistas.py").read().replace('if __name__ == "__main__" and args and args[0] != "lib":', 'if False:'))
R = r_
POSES = {
 "galope": {"hips": (R(10), 0, R(-6), 0, 0.12, -0.04), "spine": (R(6), 0, R(4)), "chest": (R(4), R(6), 0), "cuello1": (R(-12), 0, 0), "cuello2": (R(-8), 0, R(-6)), "head": (R(-10), 0, 0),
            "shR": (R(-55), 0, R(-8)), "elR": (R(-10), 0, 0), "wrR": (R(30), 0, 0), "shL": (R(38), 0, R(6)), "elL": (R(30), 0, 0), "wrL": (R(-20), 0, 0),
            "thR": (R(-30), 0, 0), "knR": (R(40), 0, 0), "anR": (R(-20), 0, 0), "thL": (R(25), 0, 0), "knL": (R(-10), 0, 0), "anL": (R(10), 0, 0), "tapa": (R(-25), 0, 0)},
 "rugido": {"hips": (R(38), 0, 0, 0, -0.18, 0.06), "spine": (R(10), 0, 0), "chest": (R(8), 0, 0), "cuello1": (R(-10), 0, 0), "cuello2": (R(5), 0, 0), "head": (R(10), 0, 0),
            "shR": (R(-20), R(-75), 0), "elR": (R(45), 0, 0), "wrR": (R(-30), 0, 0), "shL": (R(-20), R(75), 0), "elL": (R(45), 0, 0), "wrL": (R(-30), 0, 0),
            "thR": (R(-38), 0, R(8)), "knR": (R(10), 0, 0), "anR": (R(-8), 0, 0), "thL": (R(-38), 0, R(-8)), "knL": (R(10), 0, 0), "anL": (R(-8), 0, 0), "tapa": (R(-95), 0, 0)},
 "alcantarilla": {"hips": (R(50), 0, 0, 0, 0.35, -1.0), "spine": (R(4), 0, 0), "chest": (R(-6), 0, 0), "cuello1": (R(-20), 0, 0), "cuello2": (R(20), 0, R(12)), "head": (R(18), 0, 0),
            "shR": (R(10), R(-40), R(-20)), "elR": (R(20), 0, 0), "wrR": (R(-50), 0, 0), "shL": (R(25), R(35), R(25)), "elL": (R(15), 0, 0), "wrL": (R(-50), 0, 0), "tapa": (R(-60), 0, 0)},
}
def plano(z=0.0, hueco=None):
    bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, z)); o = bpy.context.object
    m = bpy.data.materials.new("p"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (0.2, 0.2, 0.2, 1); b.inputs["Roughness"].default_value = 0.35; o.data.materials.append(m)
    if hueco:
        bpy.ops.mesh.primitive_cylinder_add(radius=hueco, depth=0.02, location=(0, 0.25, z + 0.004)); h = bpy.context.object
        mh = bpy.data.materials.new("h"); mh.use_nodes = True; mh.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.005, 0.005, 0.005, 1); h.data.materials.append(mh)
        bpy.ops.mesh.primitive_torus_add(major_radius=hueco + 0.03, minor_radius=0.03, location=(0, 0.25, z + 0.01)); t = bpy.context.object
        mt = bpy.data.materials.new("t"); mt.use_nodes = True; mt.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.06, 0.05, 0.045, 1); t.data.materials.append(mt)
if __name__ == "__main__":
    q = args[0]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = escena((1300, 1000), int(os.environ.get("SMP", "20")))
    carga_t(POSES[q])
    if q == "alcantarilla": plano(0.0, 0.7)
    else: plano(0.0)
    g = {"galope": 50, "rugido": 25, "alcantarilla": 20}[q]
    luces(sc, r_(g) * 0.3); camara(sc, g, 12, float(os.environ.get("ALT", "2.5")), (0, 0.2, 1.0 if q != "rugido" else 1.25), orto=3.2 if q != "rugido" else 3.4); foto(sc, "%s/pose_%s.png" % (O, q))
